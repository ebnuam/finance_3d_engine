import React from 'react';

/**
 * 3 Persistent Reusable Locations (metric scale: 1 unit = 1 meter).
 * Character anchor zones keep clear standing positions around z = 0.25..0.55.
 */
export function ModernAccountingOffice() {
  return (
    <group name="location_ModernAccountingOffice">
      {/* Sky backdrop visible through office window */}
      <color attach="background" args={['#1C2536']} />

      {/* Warm oak floor & slate area rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#8D6B4F" roughness={0.78} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0.008, 0.3]} receiveShadow>
        <boxGeometry args={[4.4, 0.016, 3.0]} />
        <meshStandardMaterial color="#273244" roughness={0.92} />
      </mesh>

      {/* Back & side office walls */}
      <mesh position={[0, 1.85, -1.65]} receiveShadow>
        <boxGeometry args={[10, 3.7, 0.16]} />
        <meshStandardMaterial color="#EAE6DF" roughness={0.85} />
      </mesh>
      <mesh position={[-3.4, 1.85, 0.6]} receiveShadow>
        <boxGeometry args={[0.16, 3.7, 6]} />
        <meshStandardMaterial color="#DED8CE" roughness={0.85} />
      </mesh>

      {/* Accent slate paneling behind desk */}
      <mesh position={[-1.4, 1.6, -1.55]} receiveShadow>
        <boxGeometry args={[3.2, 2.8, 0.04]} />
        <meshStandardMaterial color="#1E293B" roughness={0.72} />
      </mesh>

      {/* Framed Office Window (real frame + recessed glass + skyline light) */}
      <group position={[1.45, 1.75, -1.56]}>
        {/* Outer frame */}
        <mesh>
          <boxGeometry args={[1.9, 1.55, 0.08]} />
          <meshStandardMaterial color="#1F2937" roughness={0.45} metalness={0.3} />
        </mesh>
        {/* Daylight gradient glass backing */}
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[1.72, 1.38]} />
          <meshStandardMaterial color="#93C5FD" emissive="#60A5FA" emissiveIntensity={0.38} roughness={0.2} />
        </mesh>
        {/* Mullion bars */}
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[0.045, 1.38, 0.03]} />
          <meshStandardMaterial color="#1F2937" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.12, 0.045]}>
          <boxGeometry args={[1.72, 0.045, 0.03]} />
          <meshStandardMaterial color="#1F2937" roughness={0.45} />
        </mesh>
      </group>

      {/* Executive Accounting Desk (positioned behind/beside speaking line so characters stand cleanly) */}
      <group name="office_desk" position={[0, 0, -0.78]}>
        {/* Tabletop (height 0.75m) */}
        <mesh position={[0, 0.73, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.055, 0.75]} />
          <meshStandardMaterial color="#5C4033" roughness={0.55} />
        </mesh>
        {/* Desk legs */}
        <mesh position={[-0.95, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.08, 0.72, 0.68]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} metalness={0.35} />
        </mesh>
        <mesh position={[0.95, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.08, 0.72, 0.68]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} metalness={0.35} />
        </mesh>

        {/* Monitor & ledger binders on desk */}
        <group position={[-0.55, 0.76, -0.1]}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[0.07, 0.16, 0.05]} />
            <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.25, 0.02]} castShadow>
            <boxGeometry args={[0.56, 0.34, 0.03]} />
            <meshStandardMaterial color="#0F172A" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.25, 0.038]}>
            <planeGeometry args={[0.51, 0.29]} />
            <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.45} />
          </mesh>
        </group>

        {/* Tax Binders */}
        <mesh position={[0.68, 0.80, -0.05]} castShadow>
          <boxGeometry args={[0.24, 0.08, 0.30]} />
          <meshStandardMaterial color="#1D3557" roughness={0.65} />
        </mesh>
        <mesh position={[0.66, 0.87, -0.04]} rotation={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[0.23, 0.06, 0.29]} />
          <meshStandardMaterial color="#D4A373" roughness={0.65} />
        </mesh>
      </group>

      {/* Potted Monstera / Office Plant */}
      <group position={[-2.2, 0, -1.1]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.20, 0.15, 0.44, 14]} />
          <meshStandardMaterial color="#D6D3D1" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.56, 0]} castShadow>
          <dodecahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color="#2D6A4F" roughness={0.68} />
        </mesh>
        <mesh position={[0.14, 0.72, 0.05]} castShadow>
          <dodecahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial color="#40916C" roughness={0.68} />
        </mesh>
      </group>

      {/* Lighting */}
      <ambientLight intensity={0.62} color="#FFF8F0" />
      <directionalLight
        position={[3.2, 5.2, 3.8]}
        intensity={1.35}
        color="#FFF3E0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-2.0, 2.5, 1.5]} intensity={0.75} color="#93C5FD" />
    </group>
  );
}

export function CoffeeShopTable() {
  return (
    <group name="location_CoffeeShopTable">
      <color attach="background" args={['#261C15']} />

      {/* Warm terrazzo floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#6F5B4B" roughness={0.8} />
      </mesh>

      {/* Cafe back brick/wood paneling */}
      <mesh position={[0, 1.85, -1.65]} receiveShadow>
        <boxGeometry args={[10, 3.7, 0.16]} />
        <meshStandardMaterial color="#3D2B1F" roughness={0.85} />
      </mesh>
      {/* Warm acoustic wood slats */}
      {[-2.0, -1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5, 2.0].map((x) => (
        <mesh key={x} position={[x, 1.8, -1.55]} receiveShadow>
          <boxGeometry args={[0.12, 3.4, 0.04]} />
          <meshStandardMaterial color="#8B5E3C" roughness={0.72} />
        </mesh>
      ))}

      {/* Menu Chalkboard on wall */}
      <group position={[0, 2.15, -1.52]}>
        <mesh>
          <boxGeometry args={[1.9, 0.95, 0.05]} />
          <meshStandardMaterial color="#5C4033" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.72, 0.78]} />
          <meshStandardMaterial color="#1B2624" roughness={0.9} />
        </mesh>
      </group>

      {/* Bistro Table placed between/behind characters so faces & torsos stay crisp */}
      <group name="bistro_table" position={[0, 0, -0.62]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.58, 0.58, 0.045, 24]} />
          <meshStandardMaterial color="#A47148" roughness={0.52} />
        </mesh>
        <mesh position={[0, 0.37, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.06, 0.74, 12]} />
          <meshStandardMaterial color="#1F2937" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.32, 0.34, 0.05, 16]} />
          <meshStandardMaterial color="#1F2937" metalness={0.5} roughness={0.4} />
        </mesh>

        {/* Two coffee mugs */}
        <mesh position={[-0.24, 0.81, 0.14]} castShadow>
          <cylinderGeometry args={[0.052, 0.045, 0.10, 12]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.32} />
        </mesh>
        <mesh position={[0.24, 0.81, 0.10]} castShadow>
          <cylinderGeometry args={[0.052, 0.045, 0.10, 12]} />
          <meshStandardMaterial color="#E76F51" roughness={0.32} />
        </mesh>
      </group>

      {/* Warm Cafe Pendant Lamps */}
      {[-0.85, 0.85].map((x) => (
        <group key={x} position={[x, 2.65, -0.4]}>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.8, 8]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh>
            <coneGeometry args={[0.22, 0.18, 16, 1, true]} />
            <meshStandardMaterial color="#D97706" roughness={0.4} metalness={0.35} side={2} />
          </mesh>
        </group>
      ))}

      <ambientLight intensity={0.58} color="#FFE8CC" />
      <directionalLight position={[2.8, 4.8, 3.6]} intensity={1.25} color="#FFD8A8" castShadow />
      <pointLight position={[0, 2.3, -0.3]} intensity={1.1} color="#FDBA74" />
    </group>
  );
}

export function MinimalistStageWith3DChart() {
  return (
    <group name="location_MinimalistStageWith3DChart">
      <color attach="background" args={['#0B1120']} />
      <fog attach="fog" args={['#0B1120', 6.5, 15]} />

      {/* Studio floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#0F172A" roughness={0.62} metalness={0.18} />
      </mesh>

      {/* Glowing Studio Turntable Disc */}
      <mesh position={[0, 0.012, 0.25]} receiveShadow>
        <cylinderGeometry args={[1.95, 2.05, 0.024, 48]} />
        <meshStandardMaterial color="#1E293B" roughness={0.48} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.026, 0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.90, 1.96, 48]} />
        <meshBasicMaterial color="#10B981" />
      </mesh>

      {/* Backdrop glowing vertical light pillars */}
      {[-2.1, 2.1].map((x) => (
        <mesh key={x} position={[x, 1.9, -1.9]}>
          <boxGeometry args={[0.08, 3.8, 0.08]} />
          <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={0.85} />
        </mesh>
      ))}

      {/* Studio Grid */}
      <gridHelper args={[14, 28, '#1E293B', '#162033']} position={[0, 0.005, 0]} />

      <ambientLight intensity={0.65} color="#E2E8F0" />
      <directionalLight position={[3.0, 5.5, 4.0]} intensity={1.45} color="#FFFFFF" castShadow />
      <pointLight position={[-2.5, 2.2, 1.2]} intensity={1.1} color="#34D399" />
      <pointLight position={[2.5, 2.2, -1.2]} intensity={0.95} color="#38BDF8" />
    </group>
  );
}

export function LocationPreset({ name = 'ModernAccountingOffice' }) {
  if (name === 'CoffeeShopTable') return <CoffeeShopTable />;
  if (name === 'MinimalistStageWith3DChart') return <MinimalistStageWith3DChart />;
  return <ModernAccountingOffice />;
}
