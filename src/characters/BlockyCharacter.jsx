import React, { useMemo } from 'react';
import { getCastMember } from './castRegistry.js';
import { evaluateCharacterPose } from './poseEvaluator.js';

/**
 * 12-part / 7-pivot Expressive Blocky Toy Character.
 * Segments: head, neck, torso, shoulders, upper_arms, forearms, hands, waist, upper_legs, lower_legs, feet.
 * Pivots: neck, shoulders, elbows, wrists, hips, knees, ankles.
 */
export function BlockyCharacter({
  name = 'Alex',
  position = [0, 0, 0],
  rotationY = 0,
  timeSec = 0,
  pose = 'idle',
  emotion = 'neutral',
  isSpeaking = false,
  visemeSample = null,
  gazeYaw = 0,
  gazePitch = 0,
}) {
  const profile = useMemo(() => getCastMember(name), [name]);
  const seedOffset = name === 'Alex' ? 0.2 : name === 'Claire' ? 1.7 : 3.1;

  const evalState = useMemo(
    () =>
      evaluateCharacterPose({
        timeSec,
        pose,
        emotion,
        isSpeaking,
        visemeSample,
        gazeYaw,
        gazePitch,
        seedOffset,
      }),
    [timeSec, pose, emotion, isSpeaking, visemeSample, gazeYaw, gazePitch, seedOffset]
  );

  const { joints, face } = evalState;
  const p = profile.palette;
  const b = profile.build;

  // Material presets matching stylized toy PBR separation
  const skinMat = { color: p.skin, roughness: 0.45, metalness: 0.02 };
  const hairMat = { color: p.hair, roughness: 0.62, metalness: 0.04 };
  const jacketMat = { color: p.jacket, roughness: 0.72, metalness: 0.03 };
  const shirtMat = { color: p.shirt, roughness: 0.74, metalness: 0.02 };
  const pantsMat = { color: p.pants, roughness: 0.76, metalness: 0.02 };
  const shoeUpperMat = { color: p.shoeUpper, roughness: 0.52, metalness: 0.05 };
  const shoeSoleMat = { color: p.shoeSole, roughness: 0.85, metalness: 0.0 };
  const accentMat = { color: p.accent, roughness: 0.58, metalness: 0.06 };

  const legLenUpper = 0.36;
  const legLenLower = 0.36;
  const footHeight = 0.09;
  const hipY = legLenUpper + legLenLower + footHeight; // 0.81m
  const waistHeight = 0.11;
  const torsoHeight = 0.45;
  const neckHeight = 0.07;
  const headSize = 0.38;

  const armUpperLen = 0.25;
  const armForeLen = 0.23;
  const shoulderX = b.torsoWidth * 0.5 + 0.075;
  const isRolledSleeves = profile.wardrobe === 'blazer_rolled';

  return (
    <group
      name={`character_${profile.id}`}
      position={[position[0], position[1] + joints.rootYOffset, position[2]]}
      rotation={[0, rotationY, 0]}
      scale={[profile.scale, profile.scale, profile.scale]}
    >
      {/* WAIST + HIPS ROOT */}
      <group name="waist" position={[0, hipY, 0]}>
        <mesh position={[0, waistHeight * 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[b.torsoWidth * 0.96, waistHeight, b.torsoDepth * 0.96]} />
          <meshStandardMaterial {...pantsMat} />
        </mesh>

        {/* Belt / Waistband detail */}
        <mesh position={[0, waistHeight * 0.78, 0]} castShadow>
          <boxGeometry args={[b.torsoWidth * 1.0, 0.035, b.torsoDepth * 1.02]} />
          <meshStandardMaterial {...accentMat} />
        </mesh>

        {/* Flared A-line skirt for Claire (tapered cylinder frustum, never a rigid box) */}
        {profile.lowerGarment === 'aline_skirt' && (
          <group position={[0, -0.14, 0]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[b.torsoWidth * 0.53, b.torsoWidth * 0.74, 0.42, 16]} />
              <meshStandardMaterial {...pantsMat} />
            </mesh>
            <mesh position={[0, -0.19, 0]} castShadow>
              <cylinderGeometry args={[b.torsoWidth * 0.73, b.torsoWidth * 0.75, 0.04, 16]} />
              <meshStandardMaterial {...accentMat} />
            </mesh>
          </group>
        )}

        {/* LEFT LEG (Hip -> Upper Leg -> Knee -> Lower Leg -> Ankle -> Foot) */}
        <group name="pivot_hip_L" position={[-0.105, 0, 0]} rotation={joints.hipL}>
          <mesh name="upper_leg_L" position={[0, -legLenUpper * 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.155, legLenUpper, 0.165]} />
            <meshStandardMaterial {...(profile.lowerGarment === 'aline_skirt' ? skinMat : pantsMat)} />
          </mesh>
          <group name="pivot_knee_L" position={[0, -legLenUpper, 0]} rotation={[joints.kneeL, 0, 0]}>
            <mesh name="lower_leg_L" position={[0, -legLenLower * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.14, legLenLower, 0.15]} />
              <meshStandardMaterial {...(profile.lowerGarment === 'aline_skirt' ? skinMat : pantsMat)} />
            </mesh>
            <group name="pivot_ankle_L" position={[0, -legLenLower, 0]} rotation={[joints.ankleL, 0, 0]}>
              <group name="foot_L" position={[0, -footHeight * 0.5, 0.04]}>
                <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.155, footHeight * 0.65, 0.24]} />
                  <meshStandardMaterial {...shoeUpperMat} />
                </mesh>
                <mesh position={[0, -0.028, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.162, footHeight * 0.35, 0.25]} />
                  <meshStandardMaterial {...shoeSoleMat} />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* RIGHT LEG */}
        <group name="pivot_hip_R" position={[0.105, 0, 0]} rotation={joints.hipR}>
          <mesh name="upper_leg_R" position={[0, -legLenUpper * 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.155, legLenUpper, 0.165]} />
            <meshStandardMaterial {...(profile.lowerGarment === 'aline_skirt' ? skinMat : pantsMat)} />
          </mesh>
          <group name="pivot_knee_R" position={[0, -legLenUpper, 0]} rotation={[joints.kneeR, 0, 0]}>
            <mesh name="lower_leg_R" position={[0, -legLenLower * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.14, legLenLower, 0.15]} />
              <meshStandardMaterial {...(profile.lowerGarment === 'aline_skirt' ? skinMat : pantsMat)} />
            </mesh>
            <group name="pivot_ankle_R" position={[0, -legLenLower, 0]} rotation={[joints.ankleR, 0, 0]}>
              <group name="foot_R" position={[0, -footHeight * 0.5, 0.04]}>
                <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.155, footHeight * 0.65, 0.24]} />
                  <meshStandardMaterial {...shoeUpperMat} />
                </mesh>
                <mesh position={[0, -0.028, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.162, footHeight * 0.35, 0.25]} />
                  <meshStandardMaterial {...shoeSoleMat} />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* TORSO & UPPER BODY */}
        <group
          name="torso"
          position={[0, waistHeight, 0]}
          rotation={[joints.torsoPitch, joints.torsoYaw, 0]}
        >
          {/* Main jacket / hoodie body */}
          <mesh position={[0, torsoHeight * 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[b.torsoWidth, torsoHeight, b.torsoDepth]} />
            <meshStandardMaterial {...jacketMat} />
          </mesh>

          {/* Shirt front V-panel / placket */}
          <mesh position={[0, torsoHeight * 0.54, b.torsoDepth * 0.5 + 0.006]} castShadow>
            <boxGeometry args={[b.torsoWidth * 0.34, torsoHeight * 0.86, 0.015]} />
            <meshStandardMaterial {...shirtMat} />
          </mesh>

          {/* Collar & tie/scarf/hoodie detail */}
          <mesh position={[0, torsoHeight - 0.02, 0]} castShadow>
            <boxGeometry args={[b.torsoWidth * 0.46, 0.06, b.torsoDepth * 0.72]} />
            <meshStandardMaterial {...shirtMat} />
          </mesh>

          {/* Varsity/Blazer accent lapels or hoodie pocket */}
          {profile.wardrobe === 'varsity_hoodie' ? (
            <>
              <mesh position={[0, torsoHeight * 0.24, b.torsoDepth * 0.5 + 0.012]} castShadow>
                <boxGeometry args={[b.torsoWidth * 0.62, 0.14, 0.025]} />
                <meshStandardMaterial {...accentMat} />
              </mesh>
              {/* Folded rear hood */}
              <mesh position={[0, torsoHeight - 0.04, -b.torsoDepth * 0.5 - 0.04]} rotation={[0.25, 0, 0]} castShadow>
                <boxGeometry args={[b.torsoWidth * 0.58, 0.14, 0.11]} />
                <meshStandardMaterial {...jacketMat} />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[-b.torsoWidth * 0.17, torsoHeight * 0.62, b.torsoDepth * 0.5 + 0.01]} rotation={[0, 0, -0.18]} castShadow>
                <boxGeometry args={[0.065, 0.28, 0.016]} />
                <meshStandardMaterial {...jacketMat} />
              </mesh>
              <mesh position={[b.torsoWidth * 0.17, torsoHeight * 0.62, b.torsoDepth * 0.5 + 0.01]} rotation={[0, 0, 0.18]} castShadow>
                <boxGeometry args={[0.065, 0.28, 0.016]} />
                <meshStandardMaterial {...jacketMat} />
              </mesh>
            </>
          )}

          {/* LEFT ARM (Shoulder -> Upper Arm -> Elbow -> Forearm -> Wrist -> Hand) */}
          <group name="pivot_shoulder_L" position={[-shoulderX, torsoHeight - 0.06, 0]} rotation={joints.shoulderL}>
            <mesh name="shoulder_cap_L" position={[0, 0, 0]} castShadow>
              <sphereGeometry args={[0.078, 12, 12]} />
              <meshStandardMaterial {...jacketMat} />
            </mesh>
            <mesh name="upper_arm_L" position={[0, -armUpperLen * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.13, armUpperLen, 0.13]} />
              <meshStandardMaterial {...jacketMat} />
            </mesh>
            <group name="pivot_elbow_L" position={[0, -armUpperLen, 0]} rotation={[joints.elbowL, 0, 0]}>
              <mesh name="forearm_L" position={[0, -armForeLen * 0.5, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.115, armForeLen, 0.115]} />
                <meshStandardMaterial {...(isRolledSleeves ? skinMat : jacketMat)} />
              </mesh>
              {!isRolledSleeves && (
                <mesh position={[0, -armForeLen + 0.025, 0]} castShadow>
                  <boxGeometry args={[0.122, 0.04, 0.122]} />
                  <meshStandardMaterial {...accentMat} />
                </mesh>
              )}
              <group name="pivot_wrist_L" position={[0, -armForeLen, 0]} rotation={[0, joints.wristL, 0]}>
                <mesh name="hand_L" position={[0, -0.045, 0]} castShadow>
                  <boxGeometry args={[0.105, 0.095, 0.105]} />
                  <meshStandardMaterial {...skinMat} />
                </mesh>
              </group>
            </group>
          </group>

          {/* RIGHT ARM */}
          <group name="pivot_shoulder_R" position={[shoulderX, torsoHeight - 0.06, 0]} rotation={joints.shoulderR}>
            <mesh name="shoulder_cap_R" position={[0, 0, 0]} castShadow>
              <sphereGeometry args={[0.078, 12, 12]} />
              <meshStandardMaterial {...jacketMat} />
            </mesh>
            <mesh name="upper_arm_R" position={[0, -armUpperLen * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.13, armUpperLen, 0.13]} />
              <meshStandardMaterial {...jacketMat} />
            </mesh>
            <group name="pivot_elbow_R" position={[0, -armUpperLen, 0]} rotation={[joints.elbowR, 0, 0]}>
              <mesh name="forearm_R" position={[0, -armForeLen * 0.5, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.115, armForeLen, 0.115]} />
                <meshStandardMaterial {...(isRolledSleeves ? skinMat : jacketMat)} />
              </mesh>
              {!isRolledSleeves && (
                <mesh position={[0, -armForeLen + 0.025, 0]} castShadow>
                  <boxGeometry args={[0.122, 0.04, 0.122]} />
                  <meshStandardMaterial {...accentMat} />
                </mesh>
              )}
              <group name="pivot_wrist_R" position={[0, -armForeLen, 0]} rotation={[0, joints.wristR, 0]}>
                <mesh name="hand_R" position={[0, -0.045, 0]} castShadow>
                  <boxGeometry args={[0.105, 0.095, 0.105]} />
                  <meshStandardMaterial {...skinMat} />
                </mesh>
              </group>
            </group>
          </group>

          {/* NECK & HEAD PIVOT */}
          <group
            name="pivot_neck"
            position={[0, torsoHeight, 0]}
            rotation={[joints.neckPitch, joints.neckYaw, 0]}
          >
            <mesh name="neck" position={[0, neckHeight * 0.5, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.085, neckHeight, 12]} />
              <meshStandardMaterial {...skinMat} />
            </mesh>

            <group name="head" position={[0, neckHeight + headSize * 0.5, 0]}>
              {/* Chunky beveled-feel toy head */}
              <mesh castShadow receiveShadow>
                <boxGeometry args={[headSize, headSize, headSize * 0.94]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>
              {/* Symmetric ears */}
              <mesh position={[-headSize * 0.5 - 0.015, -0.01, 0]} castShadow>
                <boxGeometry args={[0.04, 0.09, 0.06]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>
              <mesh position={[headSize * 0.5 + 0.015, -0.01, 0]} castShadow>
                <boxGeometry args={[0.04, 0.09, 0.06]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>

              {/* FACE FEATURES (Front Z+) */}
              <group position={[0, 0, headSize * 0.475]}>
                {/* Eyes + white catchlights */}
                <group position={[-0.085 + face.eyeLookX, 0.025 + face.eyeLookY, 0]} scale={[1, face.eyeScaleY, 1]}>
                  <mesh>
                    <sphereGeometry args={[0.032, 12, 12]} />
                    <meshStandardMaterial color="#18181B" roughness={0.25} />
                  </mesh>
                  <mesh position={[0.01, 0.012, 0.025]}>
                    <sphereGeometry args={[0.009, 8, 8]} />
                    <meshBasicMaterial color="#FFFFFF" />
                  </mesh>
                </group>
                <group position={[0.085 + face.eyeLookX, 0.025 + face.eyeLookY, 0]} scale={[1, face.eyeScaleY, 1]}>
                  <mesh>
                    <sphereGeometry args={[0.032, 12, 12]} />
                    <meshStandardMaterial color="#18181B" roughness={0.25} />
                  </mesh>
                  <mesh position={[0.01, 0.012, 0.025]}>
                    <sphereGeometry args={[0.009, 8, 8]} />
                    <meshBasicMaterial color="#FFFFFF" />
                  </mesh>
                </group>

                {/* Expressive Eyebrows */}
                <mesh position={[-0.085, 0.078 + face.browOffsetL, 0.006]} rotation={[0, 0, face.browTiltL]}>
                  <boxGeometry args={[0.075, 0.02, 0.018]} />
                  <meshStandardMaterial {...hairMat} />
                </mesh>
                <mesh position={[0.085, 0.078 + face.browOffsetR, 0.006]} rotation={[0, 0, face.browTiltR]}>
                  <boxGeometry args={[0.075, 0.02, 0.018]} />
                  <meshStandardMaterial {...hairMat} />
                </mesh>

                {/* Soft rosy cheek blush */}
                <mesh position={[-0.115, -0.035, 0.002]}>
                  <boxGeometry args={[0.05, 0.022, 0.008]} />
                  <meshStandardMaterial color={p.blush} roughness={0.8} transparent opacity={0.55} />
                </mesh>
                <mesh position={[0.115, -0.035, 0.002]}>
                  <boxGeometry args={[0.05, 0.022, 0.008]} />
                  <meshStandardMaterial color={p.blush} roughness={0.8} transparent opacity={0.55} />
                </mesh>

                {/* 9-Viseme Lip-Sync Mouth */}
                <group position={[0, -0.075 + face.smileCurve, 0.008]}>
                  <mesh>
                    <boxGeometry args={[face.mouth.width, face.mouth.height, 0.016]} />
                    <meshStandardMaterial color="#3B1518" roughness={0.5} />
                  </mesh>
                  {face.mouth.height > 0.04 && (
                    <mesh position={[0, face.mouth.height * 0.25, 0.005]}>
                      <boxGeometry args={[face.mouth.width * 0.72, 0.016, 0.008]} />
                      <meshStandardMaterial color="#F8FAFC" roughness={0.3} />
                    </mesh>
                  )}
                </group>

                {/* Claire's Glasses */}
                {profile.accessories.glasses && (
                  <group position={[0, 0.025, 0.03]}>
                    <mesh position={[-0.085, 0, 0]}>
                      <boxGeometry args={[0.105, 0.075, 0.012]} />
                      <meshStandardMaterial color="#1F2937" roughness={0.35} transparent opacity={0.28} />
                    </mesh>
                    <mesh position={[-0.085, 0.036, 0.004]}>
                      <boxGeometry args={[0.112, 0.014, 0.016]} />
                      <meshStandardMaterial color="#111827" roughness={0.3} />
                    </mesh>
                    <mesh position={[0.085, 0, 0]}>
                      <boxGeometry args={[0.105, 0.075, 0.012]} />
                      <meshStandardMaterial color="#1F2937" roughness={0.35} transparent opacity={0.28} />
                    </mesh>
                    <mesh position={[0.085, 0.036, 0.004]}>
                      <boxGeometry args={[0.112, 0.014, 0.016]} />
                      <meshStandardMaterial color="#111827" roughness={0.3} />
                    </mesh>
                    <mesh position={[0, 0.032, 0.004]}>
                      <boxGeometry args={[0.065, 0.012, 0.014]} />
                      <meshStandardMaterial color="#111827" roughness={0.3} />
                    </mesh>
                  </group>
                )}
              </group>

              {/* HAIRSTYLES & HEADWEAR (360° Readable) */}
              {profile.hairStyle === 'swept_side_part' && (
                <group name="hair_alex">
                  <mesh position={[0, headSize * 0.5 + 0.035, -0.01]} castShadow>
                    <boxGeometry args={[headSize * 1.04, 0.085, headSize * 1.02]} />
                    <meshStandardMaterial {...hairMat} />
                  </mesh>
                  <mesh position={[0.05, headSize * 0.5 + 0.055, 0.08]} rotation={[0.12, -0.18, -0.1]} castShadow>
                    <boxGeometry args={[headSize * 0.72, 0.07, 0.16]} />
                    <meshStandardMaterial {...hairMat} />
                  </mesh>
                  <mesh position={[0, 0.03, -headSize * 0.48 - 0.02]} castShadow>
                    <boxGeometry args={[headSize * 1.02, headSize * 0.78, 0.055]} />
                    <meshStandardMaterial {...hairMat} />
                  </mesh>
                  <mesh position={[-headSize * 0.49, 0.10, -0.02]} castShadow>
                    <boxGeometry args={[0.04, 0.18, headSize * 0.78]} />
                    <meshStandardMaterial {...hairMat} />
                  </mesh>
                  <mesh position={[headSize * 0.49, 0.10, -0.02]} castShadow>
                    <boxGeometry args={[0.04, 0.18, headSize * 0.78]} />
                    <meshStandardMaterial {...hairMat} />
                  </mesh>
                </group>
              )}

              {profile.hairStyle === 'shoulder_waves' && (
                <group name="hair_claire">
                  <mesh position={[0, headSize * 0.5 + 0.035, -0.01]} castShadow>
                    <boxGeometry args={[headSize * 1.06, 0.085, headSize * 1.04]} />
                    <meshStandardMaterial {...hairMat} />
                  </mesh>
                  <mesh position={[-0.08, headSize * 0.42, 0.14]} rotation={[0.15, 0, 0.22]} castShadow>
                    <boxGeometry args={[0.18, 0.06, 0.09]} />
                    <meshStandardMaterial {...hairMat} />
                  </mesh>
                  {/* Long shoulder-draping hair back & sides */}
                  <mesh position={[0, -0.08, -headSize * 0.48 - 0.03]} castShadow>
                    <boxGeometry args={[headSize * 1.12, headSize * 1.25, 0.08]} />
                    <meshStandardMaterial {...hairMat} />
                  </mesh>
                  <mesh position={[-headSize * 0.51, -0.05, -0.04]} castShadow>
                    <boxGeometry args={[0.06, headSize * 1.08, headSize * 0.55]} />
                    <meshStandardMaterial {...hairMat} />
                  </mesh>
                  <mesh position={[headSize * 0.51, -0.05, -0.04]} castShadow>
                    <boxGeometry args={[0.06, headSize * 1.08, headSize * 0.55]} />
                    <meshStandardMaterial {...hairMat} />
                  </mesh>
                </group>
              )}

              {profile.hairStyle === 'curly_cap' && (
                <group name="hair_max">
                  {/* Curly hair peeking beneath cap */}
                  <mesh position={[0, headSize * 0.36, -0.02]} castShadow>
                    <boxGeometry args={[headSize * 1.05, 0.10, headSize * 0.98]} />
                    <meshStandardMaterial {...hairMat} />
                  </mesh>
                  <mesh position={[0, 0.04, -headSize * 0.48 - 0.02]} castShadow>
                    <boxGeometry args={[headSize * 1.02, 0.24, 0.05]} />
                    <meshStandardMaterial {...hairMat} />
                  </mesh>
                  {/* Snug baseball cap */}
                  <mesh position={[0, headSize * 0.5 + 0.045, -0.01]} castShadow>
                    <boxGeometry args={[headSize * 1.06, 0.11, headSize * 1.04]} />
                    <meshStandardMaterial color="#1E293B" roughness={0.68} />
                  </mesh>
                  <mesh position={[0, headSize * 0.5 + 0.005, headSize * 0.5 + 0.09]} rotation={[0.08, 0, 0]} castShadow>
                    <boxGeometry args={[headSize * 0.94, 0.022, 0.18]} />
                    <meshStandardMaterial color="#E76F51" roughness={0.65} />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
