import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { getDollarBillTexture } from '../materials/proceduralTextures.js';

function makeCanvasTexture(width, height, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Reusable 3D Luxury SUV Prop (e.g., G-Wagon / Heavy >6,000 lb Business SUV for Section 179 topics).
 */
export function LuxurySUV({
  position = [0, 0.82, -0.42],
  scale = 0.62,
  timeSec = 0,
  color = '#1E293B',
  badge = '>6,000 LBS',
}) {
  const spin = Math.sin(timeSec * 0.7) * 0.35 + 0.42;
  const bob = Math.sin(timeSec * 2.0) * 0.015;

  const badgeTex = useMemo(
    () =>
      makeCanvasTexture(384, 96, (ctx, w, h) => {
        ctx.fillStyle = '#0B1324';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 6;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = '#34D399';
        ctx.font = 'bold 42px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, w / 2, h / 2);
      }),
    [badge]
  );

  const bodyMat = { color, roughness: 0.16, metalness: 0.78 };
  const glassMat = { color: '#0F172A', roughness: 0.08, metalness: 0.9 };
  const chromeMat = { color: '#E2E8F0', roughness: 0.15, metalness: 0.92 };
  const tireMat = { color: '#111827', roughness: 0.85, metalness: 0.05 };

  return (
    <group position={[position[0], position[1] + bob, position[2]]} scale={[scale, scale, scale]}>
      {/* Glowing Display Pedestal */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.92, 0.98, 0.06, 36]} />
        <meshStandardMaterial color="#111827" roughness={0.32} metalness={0.6} />
      </mesh>
      <mesh position={[0, -0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.84, 0.90, 36]} />
        <meshBasicMaterial color="#10B981" />
      </mesh>

      {/* Rotating Luxury SUV Chassis */}
      <group rotation={[0, spin, 0]} position={[0, 0.16, 0]}>
        {/* Lower Chassis Body */}
        <RoundedBox args={[1.38, 0.34, 0.66]} radius={0.055} smoothness={3} position={[0, 0.16, 0]} castShadow>
          <meshStandardMaterial {...bodyMat} />
        </RoundedBox>
        {/* Sculpted Cabin Greenhouse */}
        <RoundedBox args={[0.84, 0.28, 0.58]} radius={0.05} smoothness={3} position={[-0.10, 0.44, 0]} castShadow>
          <meshStandardMaterial {...bodyMat} />
        </RoundedBox>
        {/* Dark Tinted Windows */}
        <RoundedBox args={[0.86, 0.20, 0.59]} radius={0.025} smoothness={2} position={[-0.10, 0.44, 0]}>
          <meshStandardMaterial {...glassMat} />
        </RoundedBox>
        {/* Chrome Front Grille + Glowing LED Headlights */}
        <mesh position={[0.695, 0.16, 0]}>
          <boxGeometry args={[0.025, 0.14, 0.36]} />
          <meshStandardMaterial {...chromeMat} />
        </mesh>
        {[-0.22, 0.22].map((hz) => (
          <mesh key={hz} position={[0.695, 0.20, hz]}>
            <boxGeometry args={[0.03, 0.075, 0.12]} />
            <meshBasicMaterial color="#FEF9C3" />
          </mesh>
        ))}
        {/* Glowing Red LED Taillights */}
        {[-0.22, 0.22].map((tz) => (
          <mesh key={tz} position={[-0.695, 0.20, tz]}>
            <boxGeometry args={[0.03, 0.07, 0.13]} />
            <meshBasicMaterial color="#EF4444" />
          </mesh>
        ))}
        {/* Rear Mounted Spare Wheel Case */}
        <mesh position={[-0.73, 0.26, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.08, 20]} />
          <meshStandardMaterial {...bodyMat} />
        </mesh>
        {/* 4 Alloy Wheels */}
        {[
          [0.42, 0.02, 0.33],
          [0.42, 0.02, -0.33],
          [-0.42, 0.02, 0.33],
          [-0.42, 0.02, -0.33],
        ].map(([wx, wy, wz], idx) => (
          <group key={idx} position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.165, 0.165, 0.10, 20]} />
              <meshStandardMaterial {...tireMat} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.105, 0.105, 0.106, 16]} />
              <meshStandardMaterial {...chromeMat} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Floating Spec Tag */}
      {badge && (
        <mesh position={[0, 0.96, 0]}>
          <planeGeometry args={[0.78, 0.20]} />
          <meshBasicMaterial map={badgeTex} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Reusable 3D Animated Bar Chart with beveled glass-look bars & smooth ease-out growth.
 */
export function Floating3DBarChart({
  position = [0, 1.2, -0.35],
  scale = 1,
  timeSec = 0,
  startSec = 0,
  title = 'TAX IMPACT',
  bars = [
    { label: 'CASH', value: '$65K', height: 0.72, color: '#EF4444' },
    { label: 'WRITE-OFF', value: '-$22K', height: 0.42, color: '#10B981' },
  ],
}) {
  const rawP = Math.max(0.06, Math.min(1, (timeSec - startSec) / 0.65));
  const progress = 1 - Math.pow(1 - rawP, 3);
  const bob = Math.sin(timeSec * 2.2) * 0.018;

  const headerTex = useMemo(
    () =>
      makeCanvasTexture(512, 112, (ctx, w, h) => {
        ctx.fillStyle = '#0B1324';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 6;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 40px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(title.toUpperCase(), w / 2, h / 2);
      }),
    [title]
  );

  const labelTextures = useMemo(
    () =>
      bars.map((b) =>
        makeCanvasTexture(280, 136, (ctx, w, h) => {
          ctx.fillStyle = '#0B1324';
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = b.color || '#10B981';
          ctx.lineWidth = 5;
          ctx.strokeRect(3, 3, w - 6, h - 6);
          ctx.fillStyle = b.color || '#10B981';
          ctx.font = 'bold 50px Inter, Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(b.value ?? ''), w / 2, 58);
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 26px Inter, Arial, sans-serif';
          ctx.fillText(String(b.label ?? ''), w / 2, 108);
        })
      ),
    [bars]
  );

  const spacing = 0.44;
  const startX = -((bars.length - 1) * spacing) / 2;

  return (
    <group position={[position[0], position[1] + bob, position[2]]} scale={[scale, scale, scale]}>
      <RoundedBox
        args={[Math.max(1.15, bars.length * 0.54), 0.075, 0.48]}
        radius={0.02}
        smoothness={2}
        position={[0, -0.04, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#162136" roughness={0.32} metalness={0.58} />
      </RoundedBox>

      <RoundedBox args={[1.12, 0.23, 0.045]} radius={0.014} smoothness={2} position={[0, 1.12, 0]}>
        <meshStandardMaterial color="#0F172A" roughness={0.35} metalness={0.4} />
      </RoundedBox>
      <mesh position={[0, 1.12, 0.025]}>
        <planeGeometry args={[1.08, 0.21]} />
        <meshBasicMaterial map={headerTex} />
      </mesh>

      {bars.map((bar, idx) => {
        const h = Math.max(0.08, (bar.height || 0.5) * progress);
        const x = startX + idx * spacing;
        return (
          <group key={idx} position={[x, 0, 0]}>
            <RoundedBox
              args={[0.25, h, 0.23]}
              radius={0.03}
              smoothness={3}
              position={[0, h * 0.5, 0]}
              castShadow
            >
              <meshPhysicalMaterial
                color={bar.color || '#10B981'}
                emissive={bar.color || '#10B981'}
                emissiveIntensity={0.28}
                roughness={0.18}
                metalness={0.15}
                clearcoat={0.9}
              />
            </RoundedBox>
            <mesh position={[0, h + 0.16, 0.06]}>
              <planeGeometry args={[0.39, 0.19]} />
              <meshBasicMaterial map={labelTextures[idx]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * Reusable 3D Cash Stack with detailed procedural $100 bill texture & gold currency band.
 */
export function CashStack({
  position = [0, 0.85, 0.15],
  scale = 1,
  timeSec = 0,
  label = '$65,000',
  bundles = 5,
}) {
  const bob = Math.sin(timeSec * 2.1 + 0.8) * 0.014;
  const billTex = useMemo(() => getDollarBillTexture('$100'), []);
  const bandTex = useMemo(
    () =>
      makeCanvasTexture(256, 128, (ctx, w, h) => {
        ctx.fillStyle = '#FDE68A';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, w - 6, h - 6);
        ctx.fillStyle = '#064E3B';
        ctx.font = 'bold 46px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, w / 2, h / 2);
      }),
    [label]
  );

  const count = Math.max(1, Math.min(8, bundles));
  return (
    <group position={[position[0], position[1] + bob, position[2]]} scale={[scale, scale, scale]}>
      {Array.from({ length: count }).map((_, i) => (
        <group
          key={i}
          position={[i % 2 === 0 ? -0.018 : 0.018, i * 0.066, 0]}
          rotation={[0, (i - count / 2) * 0.06, 0]}
        >
          <RoundedBox args={[0.44, 0.056, 0.22]} radius={0.008} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial map={billTex} roughness={0.52} />
          </RoundedBox>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.145, 0.060, 0.226]} />
            <meshStandardMaterial map={bandTex} roughness={0.45} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Reusable 3D Tax Document Card in floating dark-glass frame with metallic gold seal.
 */
export function TaxDocumentCard({
  position = [0, 1.35, -0.2],
  scale = 1,
  timeSec = 0,
  title = 'SECTION 179',
  subtitle = 'BUSINESS VEHICLE DEDUCTION',
  amount = '-$22,750 TAX SAVED',
  badge = 'APPROVED',
}) {
  const floatY = Math.sin(timeSec * 2.0 + 1.4) * 0.02;
  const rotY = Math.sin(timeSec * 1.1) * 0.08;

  const docTex = useMemo(
    () =>
      makeCanvasTexture(512, 640, (ctx, w, h) => {
        ctx.fillStyle = '#FCFBF8';
        ctx.fillRect(0, 0, w, h);
        const headerGrad = ctx.createLinearGradient(0, 0, w, 112);
        headerGrad.addColorStop(0, '#0F172A');
        headerGrad.addColorStop(1, '#1E3A8A');
        ctx.fillStyle = headerGrad;
        ctx.fillRect(0, 0, w, 112);
        ctx.fillStyle = '#FBBF24';
        ctx.fillRect(0, 108, w, 6);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 42px Inter, Arial, sans-serif';
        ctx.fillText(title, 34, 70);

        ctx.fillStyle = '#334155';
        ctx.font = 'bold 26px Inter, Arial, sans-serif';
        ctx.fillText(subtitle, 34, 174);

        ctx.fillStyle = '#E2E8F0';
        for (let y = 220; y <= 365; y += 45) {
          ctx.fillRect(34, y, w - 68, 12);
        }

        ctx.fillStyle = '#ECFDF5';
        ctx.fillRect(30, 412, w - 60, 102);
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 5;
        ctx.strokeRect(30, 412, w - 60, 102);
        ctx.fillStyle = '#047857';
        ctx.font = 'bold 40px Inter, Arial, sans-serif';
        ctx.fillText(amount, 48, 475);

        ctx.fillStyle = '#10B981';
        ctx.fillRect(34, 542, 230, 56);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 30px Inter, Arial, sans-serif';
        ctx.fillText(badge, 56, 580);
      }),
    [title, subtitle, amount, badge]
  );

  return (
    <group
      position={[position[0], position[1] + floatY, position[2]]}
      rotation={[0, rotY, 0]}
      scale={[scale, scale, scale]}
    >
      <RoundedBox args={[0.72, 0.90, 0.036]} radius={0.018} smoothness={2} castShadow>
        <meshStandardMaterial color="#1E293B" roughness={0.28} metalness={0.62} />
      </RoundedBox>
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[0.66, 0.84]} />
        <meshBasicMaterial map={docTex} />
      </mesh>
      {/* Metallic Gold CPA Seal */}
      <mesh position={[0.20, -0.32, 0.028]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.072, 0.072, 0.014, 24]} />
        <meshStandardMaterial color="#F5C451" metalness={0.88} roughness={0.22} />
      </mesh>
    </group>
  );
}

/**
 * Reusable 3D Ledger / CFO Balance Sheet Floating Screen.
 */
export function LedgerScreen({
  position = [0, 1.45, -0.35],
  scale = 1,
  timeSec = 0,
  title = 'NET WEALTH COMPARISON',
  rows = [
    { label: 'BUY WITH CASH', value: '-$65,000', color: '#F87171' },
    { label: 'LLC + SEC 179', value: '+$22,750', color: '#34D399' },
    { label: 'CAPITAL INVESTED', value: '+$19,500', color: '#FBBF24' },
  ],
}) {
  const floatY = Math.sin(timeSec * 1.8) * 0.018;
  const screenTex = useMemo(
    () =>
      makeCanvasTexture(640, 420, (ctx, w, h) => {
        ctx.fillStyle = '#091122';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 6;
        ctx.strokeRect(6, 6, w - 12, h - 12);

        ctx.fillStyle = '#38BDF8';
        ctx.font = 'bold 32px Inter, Arial, sans-serif';
        ctx.fillText(title, 34, 62);

        ctx.fillStyle = '#1E293B';
        ctx.fillRect(28, 86, w - 56, 3);

        rows.slice(0, 4).forEach((row, idx) => {
          const y = 152 + idx * 82;
          ctx.fillStyle = '#132038';
          ctx.fillRect(28, y - 42, w - 56, 66);
          ctx.fillStyle = row.color || '#34D399';
          ctx.fillRect(28, y - 42, 8, 66);
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 26px Inter, Arial, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(String(row.label || ''), 52, y);
          ctx.fillStyle = row.color || '#34D399';
          ctx.font = 'bold 32px Inter, Arial, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(String(row.value || ''), w - 44, y);
        });
      }),
    [title, rows]
  );

  return (
    <group position={[position[0], position[1] + floatY, position[2]]} scale={[scale, scale, scale]}>
      <RoundedBox args={[1.22, 0.82, 0.044]} radius={0.022} smoothness={2} castShadow>
        <meshStandardMaterial color="#1E293B" roughness={0.28} metalness={0.68} />
      </RoundedBox>
      <mesh position={[0, 0, 0.024]}>
        <planeGeometry args={[1.14, 0.74]} />
        <meshBasicMaterial map={screenTex} />
      </mesh>
    </group>
  );
}

export function FinanceProp({ prop, timeSec, startSec }) {
  if (!prop || !prop.type) return null;
  if (prop.type === 'LuxurySUV') {
    return <LuxurySUV {...prop} timeSec={timeSec} />;
  }
  if (prop.type === 'Floating3DBarChart') {
    return <Floating3DBarChart {...prop} timeSec={timeSec} startSec={startSec} />;
  }
  if (prop.type === 'CashStack') {
    return <CashStack {...prop} timeSec={timeSec} />;
  }
  if (prop.type === 'TaxDocumentCard') {
    return <TaxDocumentCard {...prop} timeSec={timeSec} />;
  }
  if (prop.type === 'LedgerScreen') {
    return <LedgerScreen {...prop} timeSec={timeSec} />;
  }
  return null;
}
