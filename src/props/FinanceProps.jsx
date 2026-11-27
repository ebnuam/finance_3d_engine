import React, { useMemo } from 'react';
import * as THREE from 'three';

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
 * Reusable 3D Animated Bar Chart for comparisons (e.g., Cash vs Tax Write-Off).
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
  const progress = Math.max(0.05, Math.min(1, (timeSec - startSec) / 0.55));
  const bob = Math.sin(timeSec * 2.4) * 0.02;

  const headerTex = useMemo(
    () =>
      makeCanvasTexture(512, 112, (ctx, w, h) => {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 6;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 42px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(title.toUpperCase(), w / 2, h / 2);
      }),
    [title]
  );

  const labelTextures = useMemo(
    () =>
      bars.map((b) =>
        makeCanvasTexture(256, 128, (ctx, w, h) => {
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = b.color || '#10B981';
          ctx.font = 'bold 48px Inter, Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(b.value ?? ''), w / 2, 54);
          ctx.fillStyle = '#CBD5E1';
          ctx.font = 'bold 28px Inter, Arial, sans-serif';
          ctx.fillText(String(b.label ?? ''), w / 2, 100);
        })
      ),
    [bars]
  );

  const spacing = 0.42;
  const startX = -((bars.length - 1) * spacing) / 2;

  return (
    <group position={[position[0], position[1] + bob, position[2]]} scale={[scale, scale, scale]}>
      {/* Base plinth */}
      <mesh position={[0, -0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[Math.max(1.0, bars.length * 0.52), 0.06, 0.44]} />
        <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.35} />
      </mesh>

      {/* Title Header Plate */}
      <mesh position={[0, 1.04, 0]}>
        <boxGeometry args={[1.05, 0.22, 0.04]} />
        <meshStandardMaterial color="#0F172A" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.04, 0.022]}>
        <planeGeometry args={[1.02, 0.20]} />
        <meshBasicMaterial map={headerTex} />
      </mesh>

      {/* Animated Bars */}
      {bars.map((bar, idx) => {
        const h = Math.max(0.08, (bar.height || 0.5) * progress);
        const x = startX + idx * spacing;
        return (
          <group key={idx} position={[x, 0, 0]}>
            <mesh position={[0, h * 0.5, 0]} castShadow>
              <boxGeometry args={[0.24, h, 0.22]} />
              <meshStandardMaterial
                color={bar.color || '#10B981'}
                emissive={bar.color || '#10B981'}
                emissiveIntensity={0.22}
                roughness={0.32}
              />
            </mesh>
            <mesh position={[0, h + 0.14, 0.06]}>
              <planeGeometry args={[0.36, 0.18]} />
              <meshBasicMaterial map={labelTextures[idx]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * Reusable 3D Cash Stack with crisp currency bands.
 */
export function CashStack({
  position = [0, 0.85, 0.15],
  scale = 1,
  timeSec = 0,
  label = '$65,000',
  bundles = 5,
}) {
  const bob = Math.sin(timeSec * 2.1 + 0.8) * 0.015;
  const bandTex = useMemo(
    () =>
      makeCanvasTexture(256, 128, (ctx, w, h) => {
        ctx.fillStyle = '#FEF3C7';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#065F46';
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
          position={[(i % 2 === 0 ? -0.02 : 0.02), i * 0.068, 0]}
          rotation={[0, (i - count / 2) * 0.05, 0]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.42, 0.058, 0.21]} />
            <meshStandardMaterial color="#16A34A" roughness={0.58} />
          </mesh>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.13, 0.062, 0.216]} />
            <meshStandardMaterial map={bandTex} roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Reusable 3D Tax Document Card (IRS Form / Section 179 Write-Off).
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
        ctx.fillStyle = '#FAF8F5';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1E3A8A';
        ctx.fillRect(0, 0, w, 108);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 42px Inter, Arial, sans-serif';
        ctx.fillText(title, 34, 68);

        ctx.fillStyle = '#334155';
        ctx.font = 'bold 26px Inter, Arial, sans-serif';
        ctx.fillText(subtitle, 34, 170);

        // Ledger rule lines
        ctx.fillStyle = '#E2E8F0';
        for (let y = 215; y <= 365; y += 45) {
          ctx.fillRect(34, y, w - 68, 14);
        }

        // Key dollar amount highlight
        ctx.fillStyle = '#ECFDF5';
        ctx.fillRect(30, 410, w - 60, 100);
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 4;
        ctx.strokeRect(30, 410, w - 60, 100);
        ctx.fillStyle = '#047857';
        ctx.font = 'bold 38px Inter, Arial, sans-serif';
        ctx.fillText(amount, 48, 472);

        // Stamp badge
        ctx.fillStyle = '#10B981';
        ctx.fillRect(34, 540, 220, 56);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 30px Inter, Arial, sans-serif';
        ctx.fillText(badge, 56, 578);
      }),
    [title, subtitle, amount, badge]
  );

  return (
    <group
      position={[position[0], position[1] + floatY, position[2]]}
      rotation={[0, rotY, 0]}
      scale={[scale, scale, scale]}
    >
      <mesh castShadow>
        <boxGeometry args={[0.68, 0.86, 0.032]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.018]}>
        <planeGeometry args={[0.66, 0.84]} />
        <meshBasicMaterial map={docTex} />
      </mesh>
    </group>
  );
}

/**
 * Reusable 3D Ledger / Balance Sheet Floating Screen.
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
        ctx.fillStyle = '#0F172A';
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
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(28, y - 42, w - 56, 66);
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 26px Inter, Arial, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(String(row.label || ''), 46, y);
          ctx.fillStyle = row.color || '#34D399';
          ctx.font = 'bold 32px Inter, Arial, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(String(row.value || ''), w - 46, y);
        });
      }),
    [title, rows]
  );

  return (
    <group position={[position[0], position[1] + floatY, position[2]]} scale={[scale, scale, scale]}>
      <mesh castShadow>
        <boxGeometry args={[1.18, 0.78, 0.04]} />
        <meshStandardMaterial color="#1E293B" roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[1.13, 0.73]} />
        <meshBasicMaterial map={screenTex} />
      </mesh>
    </group>
  );
}

export function FinanceProp({ prop, timeSec, startSec }) {
  if (!prop || !prop.type) return null;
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
