import React, { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import {
  getBrickWallTexture,
  getCafeMenuTexture,
  getCitySkylineTexture,
  getMarbleTexture,
  getMarketTickerTexture,
  getOakFloorTexture,
  getStudioEnvMap,
  getTerrazzoFloorTexture,
} from '../materials/proceduralTextures.js';

function StudioEnvBinder({ variant }) {
  const { scene } = useThree();
  const envMap = useMemo(() => getStudioEnvMap(variant), [variant]);
  useEffect(() => {
    scene.environment = envMap;
  }, [scene, envMap]);
  return null;
}

function LeafyOfficePlant({ position = [-2.2, 0, -1.1] }) {
  const leaves = [
    [0, 0.72, 0, 0.2, 0.3, 0.2],
    [0.16, 0.84, 0.08, -0.3, 1.2, 0.4],
    [-0.18, 0.78, 0.12, 0.35, -0.8, -0.35],
    [0.06, 0.96, -0.1, -0.45, 2.3, 0.2],
    [-0.12, 0.92, -0.12, 0.25, 3.1, -0.4],
    [0.22, 0.68, -0.05, 0.15, 0.7, 0.65],
  ];
  return (
    <group position={position}>
      {/* Ribbed ceramic planter */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.16, 0.48, 24]} />
        <meshStandardMaterial color="#E7E5E4" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <cylinderGeometry args={[0.20, 0.20, 0.04, 24]} />
        <meshStandardMaterial color="#3B2F2F" roughness={0.95} />
      </mesh>
      {/* Sculpted curved stems & foliage leaves */}
      {leaves.map(([lx, ly, lz, rx, ry, rz], i) => (
        <group key={i} position={[lx * 0.45, 0.48, lz * 0.45]} rotation={[rx, ry, rz]}>
          <mesh position={[0, (ly - 0.45) * 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.012, 0.018, ly - 0.4, 8]} />
            <meshStandardMaterial color="#1B4332" roughness={0.6} />
          </mesh>
          <mesh position={[0, ly - 0.45, 0.04]} scale={[1.0, 1.35, 0.22]} castShadow>
            <sphereGeometry args={[0.14, 12, 10]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#2D6A4F' : '#40916C'} roughness={0.48} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * 3 Luxury Persistent Reusable Locations (metric scale: 1u = 1m) with procedural PBR textures,
 * studio envMaps, skyline backdrops, warm practical lamps, and 3-point cinema lighting.
 */
export function ModernAccountingOffice() {
  const oakTex = useMemo(() => getOakFloorTexture(), []);
  const skylineTex = useMemo(() => getCitySkylineTexture('office'), []);
  const tickerTex = useMemo(() => getMarketTickerTexture(), []);

  return (
    <group name="location_ModernAccountingOffice">
      <StudioEnvBinder variant="office" />
      <color attach="background" args={['#141E30']} />
      <fog attach="fog" args={['#141E30', 9, 22]} />

      {/* Warm Textured Oak Floor + Executive Woven Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial map={oakTex} roughness={0.62} metalness={0.04} />
      </mesh>
      <RoundedBox args={[4.4, 0.02, 3.1]} radius={0.008} smoothness={2} position={[0, 0.01, 0.25]} receiveShadow>
        <meshStandardMaterial color="#1E293B" roughness={0.92} />
      </RoundedBox>
      <mesh position={[0, 0.021, 0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.4, 1.44, 4]} />
        <meshBasicMaterial color="#D4A373" transparent opacity={0.35} />
      </mesh>

      {/* Architectural Back & Side Walls with Wood Trim Baseboard */}
      <mesh position={[0, 1.9, -1.72]} receiveShadow>
        <boxGeometry args={[11, 3.8, 0.16]} />
        <meshStandardMaterial color="#E5DFD5" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.07, -1.62]}>
        <boxGeometry args={[10.8, 0.14, 0.04]} />
        <meshStandardMaterial color="#3B2B22" roughness={0.55} />
      </mesh>
      <mesh position={[-3.3, 1.9, 0.6]} receiveShadow>
        <boxGeometry args={[0.16, 3.8, 6.4]} />
        <meshStandardMaterial color="#D7CFC3" roughness={0.84} />
      </mesh>

      {/* Slate Accent Feature Wall + Built-in Walnut Bookshelf (Left) */}
      <mesh position={[-1.55, 1.7, -1.61]} receiveShadow>
        <boxGeometry args={[3.1, 3.1, 0.05]} />
        <meshStandardMaterial color="#1B2538" roughness={0.65} />
      </mesh>
      {/* Bookshelf Frame & Colored Accounting Binders */}
      <group position={[-1.55, 0, -1.48]}>
        {[0.95, 1.45, 1.95, 2.45].map((sy, idx) => (
          <group key={sy} position={[0, sy, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.55, 0.04, 0.26]} />
              <meshStandardMaterial color="#5C3D2E" roughness={0.48} />
            </mesh>
            {/* Warm under-shelf LED accent */}
            <mesh position={[0, -0.024, -0.06]}>
              <boxGeometry args={[1.45, 0.008, 0.02]} />
              <meshBasicMaterial color="#FDE68A" />
            </mesh>
            {/* Binders & books row */}
            {[-0.58, -0.44, -0.30, -0.12, 0.08, 0.24, 0.42, 0.56].map((bx, bi) => {
              const colors = ['#1E3A8A', '#0F766E', '#991B1B', '#B45309', '#334155', '#065F46'];
              const bh = 0.22 + ((bi + idx) % 3) * 0.05;
              return (
                <mesh key={bi} position={[bx, bh * 0.5 + 0.02, 0]} castShadow>
                  <boxGeometry args={[0.075, bh, 0.20]} />
                  <meshStandardMaterial color={colors[(bi + idx) % colors.length]} roughness={0.62} />
                </mesh>
              );
            })}
          </group>
        ))}
      </group>

      {/* Panoramic City-View Office Window (Right) */}
      <group position={[1.38, 1.72, -1.62]}>
        {/* Recessed dark aluminum frame */}
        <mesh>
          <boxGeometry args={[2.35, 1.85, 0.10]} />
          <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.55} />
        </mesh>
        {/* High-res Financial District City Skyline */}
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[2.16, 1.68]} />
          <meshBasicMaterial map={skylineTex} />
        </mesh>
        {/* Architectural window mullions */}
        <mesh position={[-0.36, 0, 0.052]}>
          <boxGeometry args={[0.042, 1.68, 0.035]} />
          <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position={[0.36, 0, 0.052]}>
          <boxGeometry args={[0.042, 1.68, 0.035]} />
          <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.14, 0.052]}>
          <boxGeometry args={[2.16, 0.042, 0.035]} />
          <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.5} />
        </mesh>
      </group>

      {/* Executive Walnut Desk + Financial Monitor + Brass Lamp */}
      <group name="office_desk" position={[0, 0, -0.82]}>
        <RoundedBox args={[2.2, 0.065, 0.78]} radius={0.018} smoothness={3} position={[0, 0.73, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#583B2B" roughness={0.42} metalness={0.06} />
        </RoundedBox>
        {[-0.96, 0.96].map((lx) => (
          <RoundedBox key={lx} args={[0.08, 0.72, 0.68]} radius={0.015} smoothness={2} position={[lx, 0.36, 0]} castShadow>
            <meshStandardMaterial color="#1E293B" roughness={0.38} metalness={0.55} />
          </RoundedBox>
        ))}

        {/* Ultrawide Trading / CPA Monitor */}
        <group position={[-0.54, 0.765, -0.10]}>
          <mesh position={[0, 0.09, 0]} castShadow>
            <boxGeometry args={[0.07, 0.18, 0.05]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.28} />
          </mesh>
          <RoundedBox args={[0.68, 0.38, 0.032]} radius={0.012} smoothness={2} position={[0, 0.28, 0.02]} castShadow>
            <meshStandardMaterial color="#0F172A" roughness={0.28} metalness={0.4} />
          </RoundedBox>
          <mesh position={[0, 0.28, 0.039]}>
            <planeGeometry args={[0.63, 0.33]} />
            <meshBasicMaterial map={tickerTex} />
          </mesh>
        </group>

        {/* Warm Brass Banker/Executive Desk Lamp */}
        <group position={[0.76, 0.765, -0.12]}>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.10, 0.035, 16]} />
            <meshStandardMaterial color="#D4A373" metalness={0.82} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.20, 0]} castShadow>
            <cylinderGeometry args={[0.016, 0.018, 0.36, 10]} />
            <meshStandardMaterial color="#D4A373" metalness={0.82} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.37, 0.04]} rotation={[0.25, 0, 0]} castShadow>
            <coneGeometry args={[0.14, 0.12, 18, 1, true]} />
            <meshStandardMaterial color="#065F46" roughness={0.28} metalness={0.2} side={2} />
          </mesh>
          <mesh position={[0, 0.33, 0.04]}>
            <sphereGeometry args={[0.038, 12, 10]} />
            <meshBasicMaterial color="#FEF08A" />
          </mesh>
        </group>

        {/* Sleek Silver Laptop */}
        <group position={[0.16, 0.765, 0.04]} rotation={[0, -0.18, 0]}>
          <RoundedBox args={[0.34, 0.016, 0.23]} radius={0.006} smoothness={2} castShadow>
            <meshStandardMaterial color="#CBD5E1" metalness={0.78} roughness={0.24} />
          </RoundedBox>
          <RoundedBox
            args={[0.34, 0.22, 0.014]}
            radius={0.005}
            smoothness={2}
            position={[0, 0.11, -0.11]}
            rotation={[-0.22, 0, 0]}
            castShadow
          >
            <meshStandardMaterial color="#CBD5E1" metalness={0.78} roughness={0.24} />
          </RoundedBox>
        </group>
      </group>

      <LeafyOfficePlant position={[-2.25, 0, -1.05]} />

      {/* 3-Point Cinematic Office Lighting */}
      <hemisphereLight args={['#DBEAFE', '#5C4433', 0.65]} />
      <directionalLight
        position={[3.4, 5.4, 3.6]}
        intensity={1.55}
        color="#FFF2DC"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
      <pointLight position={[-2.2, 2.4, 1.4]} intensity={0.95} color="#7DD3FC" />
      <pointLight position={[0.9, 1.4, -0.6]} intensity={0.75} color="#FDE68A" />
    </group>
  );
}

export function CoffeeShopTable() {
  const terrazzoTex = useMemo(() => getTerrazzoFloorTexture(), []);
  const brickTex = useMemo(() => getBrickWallTexture(), []);
  const marbleTex = useMemo(() => getMarbleTexture(), []);
  const menuTex = useMemo(() => getCafeMenuTexture(), []);
  const skylineTex = useMemo(() => getCitySkylineTexture('cafe'), []);

  return (
    <group name="location_CoffeeShopTable">
      <StudioEnvBinder variant="cafe" />
      <color attach="background" args={['#1D140E']} />
      <fog attach="fog" args={['#1D140E', 8.5, 20]} />

      {/* Designer Terrazzo Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial map={terrazzoTex} roughness={0.58} metalness={0.05} />
      </mesh>

      {/* Warm Exposed Brick Back Wall + Cedar Slats */}
      <mesh position={[0, 1.9, -1.74]} receiveShadow>
        <boxGeometry args={[11, 3.8, 0.16]} />
        <meshStandardMaterial map={brickTex} roughness={0.82} />
      </mesh>
      {[-2.3, -1.9, -1.5, 1.5, 1.9, 2.3].map((x) => (
        <RoundedBox key={x} args={[0.11, 3.4, 0.05]} radius={0.015} smoothness={2} position={[x, 1.8, -1.63]} castShadow>
          <meshStandardMaterial color="#8B5A34" roughness={0.58} />
        </RoundedBox>
      ))}

      {/* Evening Street Window on Left Wall */}
      <group position={[-2.9, 1.75, -0.3]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[2.1, 1.65, 0.09]} />
          <meshStandardMaterial color="#1F2937" roughness={0.4} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.048]}>
          <planeGeometry args={[1.92, 1.48]} />
          <meshBasicMaterial map={skylineTex} />
        </mesh>
      </group>

      {/* Framed Roastery Menu Chalkboard */}
      <group position={[0, 2.22, -1.60]}>
        <RoundedBox args={[1.96, 0.98, 0.06]} radius={0.018} smoothness={2} castShadow>
          <meshStandardMaterial color="#5C3D28" roughness={0.52} />
        </RoundedBox>
        <mesh position={[0, 0, 0.034]}>
          <planeGeometry args={[1.82, 0.86]} />
          <meshBasicMaterial map={menuTex} />
        </mesh>
      </group>

      {/* Back Espresso Bar Counter with Chrome Espresso Machine */}
      <group position={[0, 0, -1.28]}>
        <RoundedBox args={[2.8, 0.92, 0.56]} radius={0.02} smoothness={2} position={[0, 0.46, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#2D1F17" roughness={0.68} />
        </RoundedBox>
        <RoundedBox args={[2.88, 0.05, 0.62]} radius={0.015} smoothness={2} position={[0, 0.94, 0]} castShadow>
          <meshStandardMaterial map={marbleTex} roughness={0.32} />
        </RoundedBox>
        {/* Brushed Stainless Espresso Machine */}
        <group position={[-0.78, 0.96, -0.05]}>
          <RoundedBox args={[0.56, 0.36, 0.36]} radius={0.03} smoothness={2} position={[0, 0.18, 0]} castShadow>
            <meshStandardMaterial color="#DCE4EE" metalness={0.86} roughness={0.22} />
          </RoundedBox>
          <mesh position={[-0.12, 0.39, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.036, 0.07, 12]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.25} />
          </mesh>
          <mesh position={[0.02, 0.39, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.036, 0.07, 12]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.25} />
          </mesh>
        </group>
        {/* Pastry Glass Dome */}
        <group position={[0.82, 0.96, 0.02]}>
          <mesh position={[0, 0.015, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.03, 20]} />
            <meshStandardMaterial color="#8B5A34" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <sphereGeometry args={[0.16, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshPhysicalMaterial color="#F8FAFC" roughness={0.06} transparent opacity={0.32} />
          </mesh>
        </group>
      </group>

      {/* Marble-Top Brass Bistro Table */}
      <group name="bistro_table" position={[0, 0, -0.58]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.58, 0.58, 0.046, 32]} />
          <meshStandardMaterial map={marbleTex} roughness={0.28} metalness={0.06} />
        </mesh>
        <mesh position={[0, 0.74, 0]}>
          <torusGeometry args={[0.582, 0.012, 10, 36]} />
          <meshStandardMaterial color="#D4A373" metalness={0.82} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.37, 0]} castShadow>
          <cylinderGeometry args={[0.048, 0.058, 0.74, 16]} />
          <meshStandardMaterial color="#1F2937" metalness={0.65} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.32, 0.35, 0.05, 24]} />
          <meshStandardMaterial color="#1F2937" metalness={0.65} roughness={0.34} />
        </mesh>

        {/* Designer Ceramic Coffee Mugs + Saucer */}
        <group position={[-0.25, 0.765, 0.14]}>
          <mesh position={[0, 0.008, 0]}>
            <cylinderGeometry args={[0.08, 0.065, 0.016, 18]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.054, 0.046, 0.10, 18]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.105, 0]}>
            <circleGeometry args={[0.046, 16]} />
            <meshStandardMaterial color="#5C3A21" roughness={0.18} />
          </mesh>
        </group>
        <group position={[0.25, 0.765, 0.10]}>
          <mesh position={[0, 0.008, 0]}>
            <cylinderGeometry args={[0.08, 0.065, 0.016, 18]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.054, 0.046, 0.10, 18]} />
            <meshStandardMaterial color="#E76F51" roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* Glowing Warm Edison Pendant Lamps */}
      {[-0.85, 0.85].map((x) => (
        <group key={x} position={[x, 2.58, -0.35]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.9, 8]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh castShadow>
            <coneGeometry args={[0.22, 0.17, 20, 1, true]} />
            <meshStandardMaterial color="#B45309" roughness={0.32} metalness={0.62} side={2} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <sphereGeometry args={[0.055, 14, 12]} />
            <meshBasicMaterial color="#FEF08A" />
          </mesh>
        </group>
      ))}

      <LeafyOfficePlant position={[2.15, 0, -1.05]} />

      <hemisphereLight args={['#FDE68A', '#2B1D14', 0.62]} />
      <directionalLight position={[2.8, 4.9, 3.8]} intensity={1.45} color="#FFE0B5" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[0, 2.25, -0.25]} intensity={1.35} color="#FDBA74" />
      <pointLight position={[-2.2, 2.0, 1.5]} intensity={0.8} color="#93C5FD" />
    </group>
  );
}

export function MinimalistStageWith3DChart() {
  const tickerTex = useMemo(() => getMarketTickerTexture(), []);

  return (
    <group name="location_MinimalistStageWith3DChart">
      <StudioEnvBinder variant="stage" />
      <color attach="background" args={['#070D19']} />
      <fog attach="fog" args={['#070D19', 7.5, 18]} />

      {/* Glossy Dark Broadcast Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial color="#0C1425" roughness={0.34} metalness={0.38} />
      </mesh>

      {/* Dual-Ring Illuminated Studio Stage Platform */}
      <mesh position={[0, 0.018, 0.22]} receiveShadow>
        <cylinderGeometry args={[2.02, 2.14, 0.036, 56]} />
        <meshStandardMaterial color="#162136" roughness={0.36} metalness={0.48} />
      </mesh>
      <mesh position={[0, 0.038, 0.22]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.95, 2.01, 56]} />
        <meshBasicMaterial color="#10B981" />
      </mesh>
      <mesh position={[0, 0.039, 0.22]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.48, 56]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.55} />
      </mesh>

      {/* Wide Broadcast Wall Ticker Screen Behind Characters */}
      <group position={[0, 2.05, -2.05]}>
        <RoundedBox args={[4.4, 1.65, 0.08]} radius={0.03} smoothness={2}>
          <meshStandardMaterial color="#0F172A" roughness={0.32} metalness={0.62} />
        </RoundedBox>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[4.22, 1.48]} />
          <meshBasicMaterial map={tickerTex} />
        </mesh>
      </group>

      {/* Glowing Studio Edge Light Pillars */}
      {[-2.35, 2.35].map((x, idx) => (
        <group key={x} position={[x, 1.95, -1.85]}>
          <mesh>
            <boxGeometry args={[0.10, 3.9, 0.10]} />
            <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, 0.055]}>
            <boxGeometry args={[0.04, 3.7, 0.02]} />
            <meshBasicMaterial color={idx === 0 ? '#10B981' : '#38BDF8'} />
          </mesh>
        </group>
      ))}

      {/* Subtle Ambient Bokeh Orbs in Background */}
      {[
        [-1.8, 2.8, -1.6, '#10B981', 0.09],
        [1.7, 2.5, -1.5, '#F59E0B', 0.08],
        [-1.2, 1.1, -1.7, '#38BDF8', 0.07],
        [1.4, 1.2, -1.65, '#34D399', 0.075],
      ].map(([bx, by, bz, col, rad], i) => (
        <mesh key={i} position={[bx, by, bz]}>
          <sphereGeometry args={[rad, 12, 10]} />
          <meshBasicMaterial color={col} transparent opacity={0.42} />
        </mesh>
      ))}

      <hemisphereLight args={['#BAE6FD', '#0F172A', 0.58]} />
      <directionalLight position={[3.0, 5.5, 4.0]} intensity={1.65} color="#FFFFFF" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-2.5, 2.2, 1.4]} intensity={1.35} color="#34D399" />
      <pointLight position={[2.5, 2.2, -1.0]} intensity={1.25} color="#38BDF8" />
    </group>
  );
}

export function LocationPreset({ name = 'ModernAccountingOffice' }) {
  if (name === 'CoffeeShopTable') return <CoffeeShopTable />;
  if (name === 'MinimalistStageWith3DChart') return <MinimalistStageWith3DChart />;
  return <ModernAccountingOffice />;
}
