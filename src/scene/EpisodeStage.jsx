import React, { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BlockyCharacter } from '../characters/BlockyCharacter.jsx';
import { sampleVisemeAtTime } from '../characters/poseEvaluator.js';
import { LocationPreset } from '../environments/Locations.jsx';
import { FinanceProp } from '../props/FinanceProps.jsx';

const CAMERA_PRESETS_PORTRAIT = {
  two_shot: { position: [0, 1.48, 4.35], target: [0, 1.12, 0.15], fov: 43 },
  wide: { position: [0, 1.70, 4.95], target: [0, 1.10, 0.0], fov: 44 },
  speaker_closeup_left: { position: [-0.50, 1.48, 2.55], target: [-0.50, 1.26, 0.30], fov: 36 },
  speaker_closeup_right: { position: [0.50, 1.48, 2.55], target: [0.50, 1.26, 0.30], fov: 36 },
  speaker_closeup_center: { position: [0, 1.48, 2.55], target: [0, 1.26, 0.2], fov: 36 },
  prop_focus: { position: [0, 1.46, 4.35], target: [0, 1.12, 0.0], fov: 43 },
};

const CAMERA_PRESETS_LANDSCAPE = {
  two_shot: { position: [0, 1.48, 3.15], target: [0, 1.12, 0.15], fov: 36 },
  wide: { position: [0, 1.68, 3.85], target: [0, 1.10, 0.0], fov: 38 },
  speaker_closeup_left: { position: [-0.55, 1.46, 1.95], target: [-0.62, 1.26, 0.28], fov: 32 },
  speaker_closeup_right: { position: [0.55, 1.46, 1.95], target: [0.62, 1.26, 0.28], fov: 32 },
  speaker_closeup_center: { position: [0, 1.46, 1.95], target: [0, 1.26, 0.2], fov: 32 },
  prop_focus: { position: [0.15, 1.45, 2.55], target: [0, 1.20, -0.05], fov: 35 },
};

function resolveCamera(scene, aspect, localTimeSec, sceneDuration) {
  const presets = aspect === '16:9' ? CAMERA_PRESETS_LANDSCAPE : CAMERA_PRESETS_PORTRAIT;
  const camCfg = scene.camera || {};
  const preset = presets[camCfg.preset] || presets.two_shot;
  const basePos = camCfg.position || preset.position;
  const target = camCfg.target || preset.target;
  const fov = camCfg.fov || preset.fov;

  // Subtle motivated zoomPush along view vector
  const push = Number(camCfg.zoomPush || 0);
  const progress = sceneDuration > 0 ? Math.min(1, Math.max(0, localTimeSec / sceneDuration)) : 0;
  const dir = new THREE.Vector3(target[0] - basePos[0], target[1] - basePos[1], target[2] - basePos[2]).normalize();
  const pos = [
    basePos[0] + dir.x * push * progress,
    basePos[1] + dir.y * push * progress,
    basePos[2] + dir.z * push * progress,
  ];
  return { pos, target, fov };
}

function computeGazeYaw(actor, allActors, activeSpeaker) {
  const myPos = actor.position || [0, 0, 0];
  let targetPos = null;
  if (typeof actor.gazeAt === 'string') {
    if (actor.gazeAt === 'camera') {
      return -(actor.rotationY || 0) * 0.5;
    }
    const targetActor = allActors.find((a) => a.name === actor.gazeAt);
    if (targetActor) targetPos = targetActor.position;
  } else if (Array.isArray(actor.gazeAt)) {
    targetPos = actor.gazeAt;
  } else if (activeSpeaker && activeSpeaker !== actor.name) {
    const sp = allActors.find((a) => a.name === activeSpeaker);
    if (sp) targetPos = sp.position;
  }
  if (!targetPos) return 0;
  const dx = targetPos[0] - myPos[0];
  const dz = targetPos[2] - myPos[2];
  const worldAngle = Math.atan2(dx, dz);
  const rel = worldAngle - (actor.rotationY || 0);
  return Math.max(-0.55, Math.min(0.55, rel));
}

export function EpisodeStage({ timeline, timeSec, frameIdx }) {
  const { camera, invalidate, gl, scene: threeScene } = useThree();

  const { activeScene, activeLine } = useMemo(() => {
    const scenes = timeline?.scenes || [];
    if (scenes.length === 0) return { activeScene: null, activeLine: null };

    let chosenScene = scenes[0];
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i];
      if (timeSec >= s.startSec && timeSec < s.endSec) {
        chosenScene = s;
        break;
      }
      if (timeSec >= s.endSec) {
        chosenScene = s;
      }
    }

    let chosenLine = null;
    const lines = chosenScene.lines || [];
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      if (timeSec >= ln.startSec && timeSec <= ln.endSec) {
        chosenLine = ln;
        break;
      }
    }
    return { activeScene: chosenScene, activeLine: chosenLine };
  }, [timeline, timeSec]);

  const aspect = timeline?.meta?.aspect || '9:16';

  const camState = useMemo(() => {
    if (!activeScene) {
      return { pos: [0, 1.5, 3.6], target: [0, 1.15, 0], fov: 40 };
    }
    const dur = Math.max(0.1, (activeScene.endSec || 1) - (activeScene.startSec || 0));
    const localT = Math.max(0, timeSec - (activeScene.startSec || 0));
    return resolveCamera(activeScene, aspect, localT, dur);
  }, [activeScene, aspect, timeSec]);

  useEffect(() => {
    camera.position.set(camState.pos[0], camState.pos[1], camState.pos[2]);
    if (camera.fov !== camState.fov) {
      camera.fov = camState.fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(camState.target[0], camState.target[1], camState.target[2]);
    camera.updateMatrixWorld();
    invalidate();
  }, [camera, camState, invalidate, frameIdx, threeScene, gl]);

  if (!activeScene) return null;

  const actors = activeScene.actors || [];
  const propsList = activeScene.props || [];
  const activeSpeaker = activeLine?.speaker || null;

  return (
    <>
      <LocationPreset name={activeScene.location || 'ModernAccountingOffice'} />

      {actors.map((actor) => {
        const isSpeaking = Boolean(activeLine && activeLine.speaker === actor.name && activeLine.speaker !== 'Narrator');
        const visemeSample = isSpeaking
          ? sampleVisemeAtTime(activeLine.visemes, timeSec - activeLine.startSec)
          : null;
        const effectivePose = isSpeaking && activeLine.pose ? activeLine.pose : actor.pose || (isSpeaking ? 'talking' : 'idle');
        const effectiveEmotion = isSpeaking && activeLine.emotion ? activeLine.emotion : actor.emotion || 'neutral';
        const gazeYaw = computeGazeYaw(actor, actors, activeSpeaker);

        return (
          <BlockyCharacter
            key={actor.name}
            name={actor.name}
            position={actor.position || [0, 0, 0.25]}
            rotationY={actor.rotationY ?? 0}
            timeSec={timeSec}
            pose={effectivePose}
            emotion={effectiveEmotion}
            isSpeaking={isSpeaking}
            visemeSample={visemeSample}
            gazeYaw={gazeYaw}
          />
        );
      })}

      {propsList.map((prop, idx) => (
        <FinanceProp
          key={`${activeScene.id}_prop_${idx}`}
          prop={prop}
          timeSec={timeSec}
          startSec={activeScene.startSec || 0}
        />
      ))}
    </>
  );
}
