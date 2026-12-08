import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { EpisodeStage } from './scene/EpisodeStage.jsx';
import { FinanceHudOverlay } from './ui/FinanceHudOverlay.jsx';

const DEFAULT_PREVIEW_TIMELINE = {
  meta: {
    id: 'preview',
    title: 'Why Rich People Dont Buy Cars With Cash',
    aspect: '9:16',
    fps: 24,
    durationSec: 6,
  },
  scenes: [
    {
      id: 'preview_scene',
      location: 'MinimalistStageWith3DChart',
      startSec: 0,
      endSec: 6,
      headline: 'NEVER BUY A $65K CAR WITH CASH?',
      subheadline: 'SECTION 179 TAX BREAKDOWN',
      callout: { value: '-$22,750', label: 'ESTIMATED TAX SAVED', tone: 'emerald' },
      camera: { preset: 'two_shot', zoomPush: 0.15 },
      actors: [
        { name: 'Max', position: [-0.68, 0, 0.35], rotationY: 0.35, pose: 'shocked', emotion: 'shocked' },
        { name: 'Claire', position: [0.68, 0, 0.35], rotationY: -0.35, pose: 'explaining', emotion: 'confident' },
      ],
      props: [
        { type: 'Floating3DBarChart', position: [0, 1.38, -0.45], scale: 0.85 },
      ],
      lines: [
        {
          speaker: 'Claire',
          text: 'Paying sixty-five thousand in cash costs you twenty-two thousand in lost tax deductions.',
          startSec: 0.2,
          endSec: 5.5,
          visemes: [{ tStart: 0.1, tEnd: 5.0, viseme: 'A', openness: 0.7 }],
        },
      ],
    },
  ],
};

export function App() {
  const [timeline, setTimeline] = useState(DEFAULT_PREVIEW_TIMELINE);
  const [frameIdx, setFrameIdx] = useState(0);
  const glRef = useRef(null);

  const fps = timeline?.meta?.fps || 24;
  const aspect = timeline?.meta?.aspect || '9:16';
  const timeSec = frameIdx / fps;

  // Locate active scene & active line for 2D HUD overlay
  const { activeScene, activeLine } = useMemo(() => {
    const scenes = timeline?.scenes || [];
    let chosenScene = scenes[0] || null;
    for (const s of scenes) {
      if (timeSec >= s.startSec && timeSec < s.endSec) {
        chosenScene = s;
        break;
      }
      if (timeSec >= s.endSec) {
        chosenScene = s;
      }
    }
    let chosenLine = null;
    for (const ln of chosenScene?.lines || []) {
      if (timeSec >= ln.startSec && timeSec <= ln.endSec) {
        chosenLine = ln;
        break;
      }
    }
    return { activeScene: chosenScene, activeLine: chosenLine };
  }, [timeline, timeSec]);

  const waitRenderSettled = useCallback(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setTimeout(resolve, 4);
          });
        });
      }),
    []
  );

  useEffect(() => {
    window.__SET_EPISODE__ = async (nextTimeline) => {
      setTimeline(nextTimeline);
      setFrameIdx(0);
      await waitRenderSettled();
      return true;
    };
    window.__SET_FRAME__ = async (nextFrame) => {
      const f = Math.max(0, Math.floor(Number(nextFrame) || 0));
      setFrameIdx(f);
      await waitRenderSettled();
      return f;
    };
    window.__ENGINE_READY__ = true;
  }, [waitRenderSettled]);

  // Allow direct preview via query string (?episodeUrl=...&frame=0)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const epUrl = params.get('episodeUrl');
    const qFrame = params.get('frame');
    if (epUrl) {
      fetch(epUrl)
        .then((r) => r.json())
        .then((data) => {
          setTimeline(data);
          if (qFrame != null) setFrameIdx(Number(qFrame) || 0);
        })
        .catch((err) => console.error('Failed to load episodeUrl:', err));
    } else if (qFrame != null) {
      setFrameIdx(Number(qFrame) || 0);
    }
  }, []);

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: '#0B1120' }}>
      <Canvas
        frameloop="demand"
        shadows
        dpr={1}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        camera={{ position: [0, 1.5, 3.6], fov: 40, near: 0.1, far: 60 }}
        onCreated={({ gl }) => {
          glRef.current = gl;
        }}
      >
        <EpisodeStage timeline={timeline} timeSec={timeSec} frameIdx={frameIdx} />
      </Canvas>

      <FinanceHudOverlay
        aspect={aspect}
        headline={activeScene?.headline || ''}
        subheadline={activeScene?.subheadline || ''}
        callout={activeScene?.callout || null}
        activeLine={activeLine}
        captionMode={timeline?.meta?.captionMode || 'off'}
      />
    </div>
  );
}

export default App;
