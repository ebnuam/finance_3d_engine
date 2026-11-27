/**
 * Deterministic pure pose & viseme evaluator for 7-pivot blocky characters.
 * Evaluates exact joint rotations, lip-sync mouth shape, brow/eye expression, and blink state at timeSec.
 */

const VISEME_SHAPE = {
  rest: { width: 0.10, height: 0.018, round: 0.0 },
  M_B_P: { width: 0.11, height: 0.014, round: 0.0 },
  F_V: { width: 0.115, height: 0.032, round: 0.15 },
  L_N_T: { width: 0.11, height: 0.048, round: 0.25 },
  I: { width: 0.145, height: 0.052, round: 0.15 },
  E: { width: 0.135, height: 0.072, round: 0.25 },
  A: { width: 0.125, height: 0.105, round: 0.4 },
  O: { width: 0.088, height: 0.095, round: 0.9 },
  U: { width: 0.068, height: 0.068, round: 1.0 },
};

export function sampleVisemeAtTime(visemes, localTimeSec) {
  if (!Array.isArray(visemes) || visemes.length === 0 || localTimeSec < 0) {
    return { viseme: 'rest', openness: 0, ...VISEME_SHAPE.rest };
  }
  for (let i = 0; i < visemes.length; i++) {
    const v = visemes[i];
    if (localTimeSec >= v.tStart && localTimeSec <= v.tEnd) {
      const base = VISEME_SHAPE[v.viseme] || VISEME_SHAPE.rest;
      const open = Math.max(0, Math.min(1, Number(v.openness ?? 0)));
      const height = v.viseme === 'rest' ? base.height : Math.max(0.018, base.height * (0.42 + open * 0.68));
      return {
        viseme: v.viseme,
        openness: open,
        width: base.width,
        height,
        round: base.round,
      };
    }
  }
  return { viseme: 'rest', openness: 0, ...VISEME_SHAPE.rest };
}

export function evaluateCharacterPose({
  timeSec = 0,
  pose = 'idle',
  emotion = 'neutral',
  isSpeaking = false,
  visemeSample = null,
  gazeYaw = 0,
  gazePitch = 0,
  seedOffset = 0,
}) {
  const t = timeSec + seedOffset * 1.37;
  const breath = Math.sin(t * 2.1) * 0.012;
  const idleSway = Math.sin(t * 1.15) * 0.025;

  // Deterministic eye blink (~0.14s blink every 3.6s)
  const blinkCycle = (t + seedOffset * 0.9) % 3.6;
  const eyeScaleY = blinkCycle > 3.46 ? 0.12 : 1.0;

  // Base 7 pivots
  const joints = {
    torsoPitch: breath * 0.6,
    torsoYaw: idleSway * 0.5,
    neckPitch: gazePitch * 0.45 + (isSpeaking ? Math.sin(t * 5.2) * 0.04 : 0),
    neckYaw: gazeYaw * 0.7 + (isSpeaking ? Math.sin(t * 2.9) * 0.06 : idleSway),
    shoulderL: [0.06 + breath, 0, 0.09],
    shoulderR: [0.06 + breath, 0, -0.09],
    elbowL: -0.18,
    elbowR: -0.18,
    wristL: 0,
    wristR: 0,
    hipL: [0, 0, 0],
    hipR: [0, 0, 0],
    kneeL: 0,
    kneeR: 0,
    ankleL: 0,
    ankleR: 0,
    rootYOffset: 0,
  };

  if (pose === 'explaining' || (isSpeaking && pose === 'talking')) {
    const g = Math.sin(t * 4.2);
    const g2 = Math.cos(t * 3.1);
    joints.shoulderL = [-0.42 + g * 0.14, 0.12, 0.22 + g2 * 0.06];
    joints.shoulderR = [-0.54 - g * 0.18, -0.14, -0.24 - g2 * 0.06];
    joints.elbowL = -0.82 + g * 0.18;
    joints.elbowR = -0.95 - g * 0.22;
    joints.wristL = g2 * 0.15;
    joints.wristR = -g2 * 0.18;
    joints.torsoPitch += 0.035;
  } else if (pose === 'pointing') {
    joints.shoulderR = [-1.15 + Math.sin(t * 3.5) * 0.06, -0.12, -0.18];
    joints.elbowR = -0.22;
    joints.shoulderL = [0.08, 0, 0.12];
    joints.elbowL = -0.35;
    joints.torsoYaw -= 0.12;
  } else if (pose === 'shocked') {
    joints.shoulderL = [-0.72, 0.24, 0.35];
    joints.shoulderR = [-0.72, -0.24, -0.35];
    joints.elbowL = -1.22;
    joints.elbowR = -1.22;
    joints.torsoPitch = -0.08;
    joints.neckPitch = -0.09;
    joints.kneeL = 0.08;
    joints.kneeR = 0.08;
    joints.rootYOffset = -0.015;
  } else if (pose === 'confident') {
    joints.shoulderL = [0.14, 0.15, 0.32];
    joints.shoulderR = [0.14, -0.15, -0.32];
    joints.elbowL = -1.05;
    joints.elbowR = -1.05;
    joints.torsoPitch = -0.04;
  } else if (pose === 'skeptical' || pose === 'thinking') {
    joints.shoulderR = [-0.92, -0.32, -0.10];
    joints.elbowR = -1.45;
    joints.shoulderL = [0.12, 0.1, 0.14];
    joints.elbowL = -0.75;
    joints.neckPitch = 0.08;
    joints.neckYaw += 0.14;
  } else if (pose === 'facepalm') {
    joints.shoulderR = [-1.42, -0.25, -0.05];
    joints.elbowR = -1.65;
    joints.neckPitch = 0.22;
    joints.torsoPitch = 0.08;
  } else if (pose === 'walking') {
    const stride = Math.sin(t * 5.8);
    const liftL = Math.max(0, Math.cos(t * 5.8));
    const liftR = Math.max(0, -Math.cos(t * 5.8));
    joints.hipL = [stride * 0.48, 0, 0];
    joints.hipR = [-stride * 0.48, 0, 0];
    joints.kneeL = liftL * 0.58;
    joints.kneeR = liftR * 0.58;
    joints.ankleL = -liftL * 0.22;
    joints.ankleR = -liftR * 0.22;
    joints.shoulderL = [-stride * 0.36, 0, 0.10];
    joints.shoulderR = [stride * 0.36, 0, -0.10];
    joints.elbowL = -0.28;
    joints.elbowR = -0.28;
    joints.rootYOffset = Math.abs(Math.sin(t * 5.8)) * 0.025;
  }

  // Facial brow & eye expression
  let browOffsetL = 0;
  let browOffsetR = 0;
  let browTiltL = 0;
  let browTiltR = 0;

  if (emotion === 'shocked') {
    browOffsetL = 0.026;
    browOffsetR = 0.026;
    browTiltL = 0.18;
    browTiltR = -0.18;
  } else if (emotion === 'skeptical') {
    browOffsetL = -0.01;
    browOffsetR = 0.022;
    browTiltL = -0.18;
    browTiltR = 0.14;
  } else if (emotion === 'confident' || emotion === 'happy') {
    browOffsetL = 0.012;
    browOffsetR = 0.012;
    browTiltL = 0.08;
    browTiltR = -0.08;
  } else if (emotion === 'curious') {
    browOffsetL = 0.016;
    browOffsetR = 0.008;
    browTiltL = 0.10;
    browTiltR = -0.04;
  }

  const mouth = isSpeaking && visemeSample
    ? visemeSample
    : { viseme: 'rest', openness: 0, ...VISEME_SHAPE.rest };

  return {
    joints,
    face: {
      eyeScaleY,
      eyeLookX: Math.max(-0.018, Math.min(0.018, gazeYaw * 0.022)),
      eyeLookY: Math.max(-0.012, Math.min(0.012, -gazePitch * 0.015)),
      browOffsetL,
      browOffsetR,
      browTiltL,
      browTiltR,
      mouth,
      smileCurve: emotion === 'happy' || emotion === 'confident' ? 0.015 : 0,
    },
  };
}
