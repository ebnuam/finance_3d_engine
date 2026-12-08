import React, { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { getCastMember } from './castRegistry.js';
import { evaluateCharacterPose } from './poseEvaluator.js';

/**
 * Polished Designer Vinyl-Toy 12-part / 7-pivot Expressive Character.
 * Uses beveled RoundedBox forms, clearcoated studio-lit PBR materials,
 * subtle nose/glasses/watch/lapel details, and soft contact shadow disc.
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

  // Upgraded tactile vinyl/fabric PBR separation
  const skinMat = { color: p.skin, roughness: 0.38, metalness: 0.02 };
  const hairMat = { color: p.hair, roughness: 0.52, metalness: 0.06 };
  const jacketMat = { color: p.jacket, roughness: 0.64, metalness: 0.04 };
  const shirtMat = { color: p.shirt, roughness: 0.68, metalness: 0.02 };
  const pantsMat = { color: p.pants, roughness: 0.72, metalness: 0.02 };
  const shoeUpperMat = { color: p.shoeUpper, roughness: 0.36, metalness: 0.08 };
  const shoeSoleMat = { color: p.shoeSole, roughness: 0.82, metalness: 0.02 };
  const accentMat = { color: p.accent, roughness: 0.44, metalness: 0.14 };
  const goldMat = { color: '#F5C451', roughness: 0.24, metalness: 0.85 };

  const legLenUpper = 0.36;
  const legLenLower = 0.36;
  const footHeight = 0.095;
  const hipY = legLenUpper + legLenLower + footHeight; // 0.815m
  const waistHeight = 0.11;
  const torsoHeight = 0.45;
  const neckHeight = 0.07;
  const headSize = 0.39;

  const armUpperLen = 0.25;
  const armForeLen = 0.23;
  const shoulderX = b.torsoWidth * 0.5 + 0.078;
  const isRolledSleeves = profile.wardrobe === 'blazer_rolled';

  return (
    <group
      name={`character_${profile.id}`}
      position={[position[0], position[1] + joints.rootYOffset, position[2]]}
      rotation={[0, rotationY, 0]}
      scale={[profile.scale, profile.scale, profile.scale]}
    >
      {/* Grounding contact shadow disc so character sits firmly on floor */}
      <mesh position={[0, 0.008 - joints.rootYOffset, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.34, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      {/* WAIST + HIPS ROOT */}
      <group name="waist" position={[0, hipY, 0]}>
        <RoundedBox
          args={[b.torsoWidth * 0.96, waistHeight, b.torsoDepth * 0.96]}
          radius={0.03}
          smoothness={3}
          position={[0, waistHeight * 0.5, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial {...pantsMat} />
        </RoundedBox>

        {/* Belt + Metallic Buckle */}
        <RoundedBox
          args={[b.torsoWidth * 1.01, 0.036, b.torsoDepth * 1.03]}
          radius={0.012}
          smoothness={2}
          position={[0, waistHeight * 0.78, 0]}
          castShadow
        >
          <meshStandardMaterial {...accentMat} />
        </RoundedBox>
        <mesh position={[0, waistHeight * 0.78, b.torsoDepth * 0.525]} castShadow>
          <boxGeometry args={[0.052, 0.04, 0.016]} />
          <meshStandardMaterial {...goldMat} />
        </mesh>

        {/* Flared A-line skirt for Claire */}
        {profile.lowerGarment === 'aline_skirt' && (
          <group position={[0, -0.14, 0]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[b.torsoWidth * 0.52, b.torsoWidth * 0.76, 0.43, 24]} />
              <meshStandardMaterial {...pantsMat} />
            </mesh>
            <mesh position={[0, -0.195, 0]} castShadow>
              <cylinderGeometry args={[b.torsoWidth * 0.75, b.torsoWidth * 0.77, 0.04, 24]} />
              <meshStandardMaterial {...accentMat} />
            </mesh>
          </group>
        )}

        {/* LEFT LEG */}
        <group name="pivot_hip_L" position={[-0.108, 0, 0]} rotation={joints.hipL}>
          <RoundedBox
            args={[0.155, legLenUpper, 0.165]}
            radius={0.04}
            smoothness={3}
            position={[0, -legLenUpper * 0.5, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial {...(profile.lowerGarment === 'aline_skirt' ? skinMat : pantsMat)} />
          </RoundedBox>
          <group name="pivot_knee_L" position={[0, -legLenUpper, 0]} rotation={[joints.kneeL, 0, 0]}>
            <RoundedBox
              args={[0.14, legLenLower, 0.15]}
              radius={0.036}
              smoothness={3}
              position={[0, -legLenLower * 0.5, 0]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial {...(profile.lowerGarment === 'aline_skirt' ? skinMat : pantsMat)} />
            </RoundedBox>
            <group name="pivot_ankle_L" position={[0, -legLenLower, 0]} rotation={[joints.ankleL, 0, 0]}>
              <group name="foot_L" position={[0, -footHeight * 0.5, 0.045]}>
                <RoundedBox
                  args={[0.156, footHeight * 0.68, 0.245]}
                  radius={0.028}
                  smoothness={3}
                  position={[0, 0.015, 0]}
                  castShadow
                  receiveShadow
                >
                  <meshStandardMaterial {...shoeUpperMat} />
                </RoundedBox>
                <RoundedBox
                  args={[0.164, footHeight * 0.36, 0.255]}
                  radius={0.014}
                  smoothness={2}
                  position={[0, -0.028, 0]}
                  castShadow
                  receiveShadow
                >
                  <meshStandardMaterial {...shoeSoleMat} />
                </RoundedBox>
              </group>
            </group>
          </group>
        </group>

        {/* RIGHT LEG */}
        <group name="pivot_hip_R" position={[0.108, 0, 0]} rotation={joints.hipR}>
          <RoundedBox
            args={[0.155, legLenUpper, 0.165]}
            radius={0.04}
            smoothness={3}
            position={[0, -legLenUpper * 0.5, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial {...(profile.lowerGarment === 'aline_skirt' ? skinMat : pantsMat)} />
          </RoundedBox>
          <group name="pivot_knee_R" position={[0, -legLenUpper, 0]} rotation={[joints.kneeR, 0, 0]}>
            <RoundedBox
              args={[0.14, legLenLower, 0.15]}
              radius={0.036}
              smoothness={3}
              position={[0, -legLenLower * 0.5, 0]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial {...(profile.lowerGarment === 'aline_skirt' ? skinMat : pantsMat)} />
            </RoundedBox>
            <group name="pivot_ankle_R" position={[0, -legLenLower, 0]} rotation={[joints.ankleR, 0, 0]}>
              <group name="foot_R" position={[0, -footHeight * 0.5, 0.045]}>
                <RoundedBox
                  args={[0.156, footHeight * 0.68, 0.245]}
                  radius={0.028}
                  smoothness={3}
                  position={[0, 0.015, 0]}
                  castShadow
                  receiveShadow
                >
                  <meshStandardMaterial {...shoeUpperMat} />
                </RoundedBox>
                <RoundedBox
                  args={[0.164, footHeight * 0.36, 0.255]}
                  radius={0.014}
                  smoothness={2}
                  position={[0, -0.028, 0]}
                  castShadow
                  receiveShadow
                >
                  <meshStandardMaterial {...shoeSoleMat} />
                </RoundedBox>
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
          <RoundedBox
            args={[b.torsoWidth, torsoHeight, b.torsoDepth]}
            radius={0.055}
            smoothness={3}
            position={[0, torsoHeight * 0.5, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial {...jacketMat} />
          </RoundedBox>

          {/* Shirt front V-panel */}
          <RoundedBox
            args={[b.torsoWidth * 0.34, torsoHeight * 0.84, 0.02]}
            radius={0.008}
            smoothness={2}
            position={[0, torsoHeight * 0.53, b.torsoDepth * 0.5 + 0.002]}
            castShadow
          >
            <meshStandardMaterial {...shirtMat} />
          </RoundedBox>

          {/* Collar detail */}
          <RoundedBox
            args={[b.torsoWidth * 0.44, 0.06, b.torsoDepth * 0.72]}
            radius={0.02}
            smoothness={2}
            position={[0, torsoHeight - 0.02, 0]}
            castShadow
          >
            <meshStandardMaterial {...shirtMat} />
          </RoundedBox>

          {/* Outfit-specific luxury details */}
          {profile.wardrobe === 'varsity_hoodie' ? (
            <>
              <RoundedBox
                args={[b.torsoWidth * 0.62, 0.14, 0.03]}
                radius={0.014}
                smoothness={2}
                position={[0, torsoHeight * 0.24, b.torsoDepth * 0.5 + 0.01]}
                castShadow
              >
                <meshStandardMaterial {...accentMat} />
              </RoundedBox>
              {/* Hoodie drawstrings */}
              <mesh position={[-0.045, torsoHeight * 0.68, b.torsoDepth * 0.5 + 0.016]}>
                <cylinderGeometry args={[0.007, 0.007, 0.16, 6]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
              </mesh>
              <mesh position={[0.045, torsoHeight * 0.68, b.torsoDepth * 0.5 + 0.016]}>
                <cylinderGeometry args={[0.007, 0.007, 0.16, 6]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
              </mesh>
              <RoundedBox
                args={[b.torsoWidth * 0.58, 0.14, 0.11]}
                radius={0.04}
                smoothness={2}
                position={[0, torsoHeight - 0.04, -b.torsoDepth * 0.5 - 0.04]}
                rotation={[0.25, 0, 0]}
                castShadow
              >
                <meshStandardMaterial {...jacketMat} />
              </RoundedBox>
            </>
          ) : (
            <>
              {/* Tailored Blazer Lapels + Silk Tie (Alex) or Gold Buttons (Claire) */}
              <RoundedBox
                args={[0.065, 0.28, 0.022]}
                radius={0.008}
                smoothness={2}
                position={[-b.torsoWidth * 0.17, torsoHeight * 0.62, b.torsoDepth * 0.5 + 0.008]}
                rotation={[0, 0, -0.18]}
                castShadow
              >
                <meshStandardMaterial {...jacketMat} />
              </RoundedBox>
              <RoundedBox
                args={[0.065, 0.28, 0.022]}
                radius={0.008}
                smoothness={2}
                position={[b.torsoWidth * 0.17, torsoHeight * 0.62, b.torsoDepth * 0.5 + 0.008]}
                rotation={[0, 0, 0.18]}
                castShadow
              >
                <meshStandardMaterial {...jacketMat} />
              </RoundedBox>
              {profile.id === 'Alex' && (
                <mesh position={[0, torsoHeight * 0.54, b.torsoDepth * 0.5 + 0.015]} castShadow>
                  <boxGeometry args={[0.044, 0.24, 0.014]} />
                  <meshStandardMaterial {...accentMat} />
                </mesh>
              )}
              {profile.id === 'Claire' && (
                <>
                  <mesh position={[0.06, torsoHeight * 0.34, b.torsoDepth * 0.5 + 0.016]}>
                    <sphereGeometry args={[0.015, 10, 10]} />
                    <meshStandardMaterial {...goldMat} />
                  </mesh>
                  <mesh position={[0.06, torsoHeight * 0.22, b.torsoDepth * 0.5 + 0.016]}>
                    <sphereGeometry args={[0.015, 10, 10]} />
                    <meshStandardMaterial {...goldMat} />
                  </mesh>
                </>
              )}
            </>
          )}

          {/* LEFT ARM */}
          <group name="pivot_shoulder_L" position={[-shoulderX, torsoHeight - 0.06, 0]} rotation={joints.shoulderL}>
            <mesh position={[0, 0, 0]} castShadow>
              <sphereGeometry args={[0.08, 16, 14]} />
              <meshStandardMaterial {...jacketMat} />
            </mesh>
            <RoundedBox
              args={[0.132, armUpperLen, 0.132]}
              radius={0.042}
              smoothness={3}
              position={[0, -armUpperLen * 0.5, 0]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial {...jacketMat} />
            </RoundedBox>
            <group name="pivot_elbow_L" position={[0, -armUpperLen, 0]} rotation={[joints.elbowL, 0, 0]}>
              <RoundedBox
                args={[0.116, armForeLen, 0.116]}
                radius={0.038}
                smoothness={3}
                position={[0, -armForeLen * 0.5, 0]}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial {...(isRolledSleeves ? skinMat : jacketMat)} />
              </RoundedBox>
              {/* Gold wristwatch on Alex */}
              {profile.id === 'Alex' && (
                <mesh position={[0, -armForeLen + 0.04, 0]}>
                  <cylinderGeometry args={[0.064, 0.064, 0.026, 16]} />
                  <meshStandardMaterial {...goldMat} />
                </mesh>
              )}
              <group name="pivot_wrist_L" position={[0, -armForeLen, 0]} rotation={[0, joints.wristL, 0]}>
                <RoundedBox
                  args={[0.104, 0.095, 0.104]}
                  radius={0.036}
                  smoothness={3}
                  position={[0, -0.045, 0]}
                  castShadow
                >
                  <meshStandardMaterial {...skinMat} />
                </RoundedBox>
              </group>
            </group>
          </group>

          {/* RIGHT ARM */}
          <group name="pivot_shoulder_R" position={[shoulderX, torsoHeight - 0.06, 0]} rotation={joints.shoulderR}>
            <mesh position={[0, 0, 0]} castShadow>
              <sphereGeometry args={[0.08, 16, 14]} />
              <meshStandardMaterial {...jacketMat} />
            </mesh>
            <RoundedBox
              args={[0.132, armUpperLen, 0.132]}
              radius={0.042}
              smoothness={3}
              position={[0, -armUpperLen * 0.5, 0]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial {...jacketMat} />
            </RoundedBox>
            <group name="pivot_elbow_R" position={[0, -armUpperLen, 0]} rotation={[joints.elbowR, 0, 0]}>
              <RoundedBox
                args={[0.116, armForeLen, 0.116]}
                radius={0.038}
                smoothness={3}
                position={[0, -armForeLen * 0.5, 0]}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial {...(isRolledSleeves ? skinMat : jacketMat)} />
              </RoundedBox>
              <group name="pivot_wrist_R" position={[0, -armForeLen, 0]} rotation={[0, joints.wristR, 0]}>
                <RoundedBox
                  args={[0.104, 0.095, 0.104]}
                  radius={0.036}
                  smoothness={3}
                  position={[0, -0.045, 0]}
                  castShadow
                >
                  <meshStandardMaterial {...skinMat} />
                </RoundedBox>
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
              <cylinderGeometry args={[0.078, 0.088, neckHeight + 0.02, 16]} />
              <meshStandardMaterial {...skinMat} />
            </mesh>

            <group name="head" position={[0, neckHeight + headSize * 0.48, 0]}>
              {/* Smooth beveled designer-vinyl head */}
              <RoundedBox
                args={[headSize, headSize, headSize * 0.94]}
                radius={0.095}
                smoothness={4}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial {...skinMat} />
              </RoundedBox>
              {/* Rounded ears + pearl studs for Claire */}
              <mesh position={[-headSize * 0.5 - 0.01, -0.015, 0]} castShadow>
                <sphereGeometry args={[0.042, 12, 12]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>
              <mesh position={[headSize * 0.5 + 0.01, -0.015, 0]} castShadow>
                <sphereGeometry args={[0.042, 12, 12]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>
              {profile.id === 'Claire' && (
                <>
                  <mesh position={[-headSize * 0.5 - 0.015, -0.055, 0.01]}>
                    <sphereGeometry args={[0.016, 10, 10]} />
                    <meshStandardMaterial {...goldMat} />
                  </mesh>
                  <mesh position={[headSize * 0.5 + 0.015, -0.055, 0.01]}>
                    <sphereGeometry args={[0.016, 10, 10]} />
                    <meshStandardMaterial {...goldMat} />
                  </mesh>
                </>
              )}

              {/* FACE FEATURES (Front Z+) */}
              <group position={[0, 0, headSize * 0.468]}>
                {/* Subtle rounded nose */}
                <mesh position={[0, -0.018, 0.016]}>
                  <sphereGeometry args={[0.022, 10, 10]} />
                  <meshStandardMaterial {...skinMat} />
                </mesh>

                {/* Glossy expressive eyes with sclera rim + specular catchlight */}
                {[-0.082, 0.082].map((ex, ei) => (
                  <group
                    key={ei}
                    position={[ex + face.eyeLookX, 0.028 + face.eyeLookY, 0]}
                    scale={[1, face.eyeScaleY, 1]}
                  >
                    <mesh>
                      <sphereGeometry args={[0.036, 16, 14]} />
                      <meshStandardMaterial color="#151821" roughness={0.12} metalness={0.15} />
                    </mesh>
                    <mesh position={[0.012, 0.013, 0.029]}>
                      <sphereGeometry args={[0.011, 10, 10]} />
                      <meshBasicMaterial color="#FFFFFF" />
                    </mesh>
                    <mesh position={[-0.01, -0.01, 0.031]}>
                      <sphereGeometry args={[0.005, 8, 8]} />
                      <meshBasicMaterial color="#E0F2FE" />
                    </mesh>
                  </group>
                ))}

                {/* Rounded Expressive Eyebrows */}
                <RoundedBox
                  args={[0.078, 0.022, 0.02]}
                  radius={0.009}
                  smoothness={2}
                  position={[-0.082, 0.084 + face.browOffsetL, 0.008]}
                  rotation={[0, 0, face.browTiltL]}
                >
                  <meshStandardMaterial {...hairMat} />
                </RoundedBox>
                <RoundedBox
                  args={[0.078, 0.022, 0.02]}
                  radius={0.009}
                  smoothness={2}
                  position={[0.082, 0.084 + face.browOffsetR, 0.008]}
                  rotation={[0, 0, face.browTiltR]}
                >
                  <meshStandardMaterial {...hairMat} />
                </RoundedBox>

                {/* Soft rosy cheek blush */}
                <mesh position={[-0.112, -0.036, 0.004]}>
                  <circleGeometry args={[0.028, 14]} />
                  <meshBasicMaterial color={p.blush} transparent opacity={0.35} />
                </mesh>
                <mesh position={[0.112, -0.036, 0.004]}>
                  <circleGeometry args={[0.028, 14]} />
                  <meshBasicMaterial color={p.blush} transparent opacity={0.35} />
                </mesh>

                {/* Rounded 9-Viseme Lip-Sync Mouth */}
                <group position={[0, -0.082 + face.smileCurve, 0.008]}>
                  <RoundedBox
                    args={[face.mouth.width, Math.max(0.018, face.mouth.height), 0.018]}
                    radius={Math.min(0.012, Math.max(0.007, face.mouth.height * 0.4))}
                    smoothness={2}
                  >
                    <meshStandardMaterial color="#3B1518" roughness={0.42} />
                  </RoundedBox>
                  {face.mouth.height > 0.038 && (
                    <mesh position={[0, face.mouth.height * 0.24, 0.007]}>
                      <boxGeometry args={[face.mouth.width * 0.72, 0.015, 0.008]} />
                      <meshStandardMaterial color="#FFFFFF" roughness={0.22} />
                    </mesh>
                  )}
                </group>

                {/* Claire's Sleek Thin Gold-Framed Glasses */}
                {profile.accessories.glasses && (
                  <group position={[0, 0.028, 0.034]}>
                    {[-0.084, 0.084].map((gx, gi) => (
                      <group key={gi} position={[gx, 0, 0]}>
                        <mesh>
                          <torusGeometry args={[0.052, 0.006, 10, 24]} />
                          <meshStandardMaterial {...goldMat} />
                        </mesh>
                        <mesh position={[0, 0, -0.002]}>
                          <circleGeometry args={[0.048, 20]} />
                          <meshPhysicalMaterial
                            color="#E0F2FE"
                            roughness={0.05}
                            metalness={0.1}
                            transparent
                            opacity={0.18}
                          />
                        </mesh>
                      </group>
                    ))}
                    <mesh position={[0, 0.008, 0]} rotation={[0, 0, Math.PI / 2]}>
                      <cylinderGeometry args={[0.0045, 0.0045, 0.062, 8]} />
                      <meshStandardMaterial {...goldMat} />
                    </mesh>
                  </group>
                )}
              </group>

              {/* SCULPTED ROUNDED HAIRSTYLES & HEADWEAR */}
              {profile.hairStyle === 'swept_side_part' && (
                <group name="hair_alex">
                  <RoundedBox
                    args={[headSize * 1.04, 0.11, headSize * 1.02]}
                    radius={0.045}
                    smoothness={3}
                    position={[0, headSize * 0.48, -0.01]}
                    castShadow
                  >
                    <meshStandardMaterial {...hairMat} />
                  </RoundedBox>
                  <RoundedBox
                    args={[headSize * 0.76, 0.09, 0.17]}
                    radius={0.04}
                    smoothness={3}
                    position={[0.05, headSize * 0.51, 0.09]}
                    rotation={[0.12, -0.18, -0.1]}
                    castShadow
                  >
                    <meshStandardMaterial {...hairMat} />
                  </RoundedBox>
                  <RoundedBox
                    args={[headSize * 1.02, headSize * 0.78, 0.07]}
                    radius={0.03}
                    smoothness={2}
                    position={[0, 0.03, -headSize * 0.47]}
                    castShadow
                  >
                    <meshStandardMaterial {...hairMat} />
                  </RoundedBox>
                </group>
              )}

              {profile.hairStyle === 'shoulder_waves' && (
                <group name="hair_claire">
                  <RoundedBox
                    args={[headSize * 1.06, 0.11, headSize * 1.04]}
                    radius={0.048}
                    smoothness={3}
                    position={[0, headSize * 0.48, -0.01]}
                    castShadow
                  >
                    <meshStandardMaterial {...hairMat} />
                  </RoundedBox>
                  <RoundedBox
                    args={[0.20, 0.075, 0.11]}
                    radius={0.035}
                    smoothness={3}
                    position={[-0.08, headSize * 0.41, 0.14]}
                    rotation={[0.15, 0, 0.22]}
                    castShadow
                  >
                    <meshStandardMaterial {...hairMat} />
                  </RoundedBox>
                  <RoundedBox
                    args={[headSize * 1.14, headSize * 1.28, 0.10]}
                    radius={0.045}
                    smoothness={3}
                    position={[0, -0.09, -headSize * 0.47]}
                    castShadow
                  >
                    <meshStandardMaterial {...hairMat} />
                  </RoundedBox>
                  <RoundedBox
                    args={[0.075, headSize * 1.06, headSize * 0.52]}
                    radius={0.032}
                    smoothness={3}
                    position={[-headSize * 0.50, -0.06, -0.04]}
                    castShadow
                  >
                    <meshStandardMaterial {...hairMat} />
                  </RoundedBox>
                  <RoundedBox
                    args={[0.075, headSize * 1.06, headSize * 0.52]}
                    radius={0.032}
                    smoothness={3}
                    position={[headSize * 0.50, -0.06, -0.04]}
                    castShadow
                  >
                    <meshStandardMaterial {...hairMat} />
                  </RoundedBox>
                </group>
              )}

              {profile.hairStyle === 'curly_cap' && (
                <group name="hair_max">
                  <RoundedBox
                    args={[headSize * 1.04, 0.10, headSize * 0.96]}
                    radius={0.04}
                    smoothness={3}
                    position={[0, headSize * 0.36, -0.02]}
                    castShadow
                  >
                    <meshStandardMaterial {...hairMat} />
                  </RoundedBox>
                  {/* Curved Dome Baseball Cap */}
                  <mesh position={[0, headSize * 0.44, -0.01]} castShadow>
                    <sphereGeometry args={[headSize * 0.56, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
                    <meshStandardMaterial color="#1E293B" roughness={0.58} />
                  </mesh>
                  <RoundedBox
                    args={[headSize * 0.92, 0.028, 0.20]}
                    radius={0.012}
                    smoothness={3}
                    position={[0, headSize * 0.46, headSize * 0.5 + 0.08]}
                    rotation={[0.08, 0, 0]}
                    castShadow
                  >
                    <meshStandardMaterial color="#E76F51" roughness={0.55} />
                  </RoundedBox>
                </group>
              )}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
