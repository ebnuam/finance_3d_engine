import * as THREE from 'three';

const cache = new Map();

function cachedTexture(key, width, height, drawFn, opts = {}) {
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = opts.colorSpace || THREE.SRGBColorSpace;
  if (opts.repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  if (opts.mapping) {
    tex.mapping = opts.mapping;
  }
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

export function getStudioEnvMap(variant = 'office') {
  return cachedTexture(
    `env_${variant}`,
    512,
    256,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      if (variant === 'cafe') {
        grad.addColorStop(0, '#5C3D28');
        grad.addColorStop(0.45, '#2E1F16');
        grad.addColorStop(0.58, '#231710');
        grad.addColorStop(1, '#120C08');
      } else if (variant === 'stage') {
        grad.addColorStop(0, '#1E3A5F');
        grad.addColorStop(0.45, '#0F1B2E');
        grad.addColorStop(0.55, '#0B1322');
        grad.addColorStop(1, '#060912');
      } else {
        grad.addColorStop(0, '#8BB8E8');
        grad.addColorStop(0.42, '#4A6282');
        grad.addColorStop(0.55, '#342B24');
        grad.addColorStop(1, '#171412');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Softbox key panel
      ctx.fillStyle = variant === 'cafe' ? 'rgba(255, 226, 178, 0.92)' : 'rgba(255, 250, 240, 0.95)';
      ctx.fillRect(54, 22, 160, 54);
      // Cool/accent fill strip
      ctx.fillStyle =
        variant === 'stage'
          ? 'rgba(52, 211, 153, 0.85)'
          : variant === 'cafe'
            ? 'rgba(251, 191, 36, 0.72)'
            : 'rgba(186, 225, 255, 0.85)';
      ctx.fillRect(280, 34, 145, 58);
      // Rim strip
      ctx.fillStyle = variant === 'stage' ? 'rgba(56, 189, 248, 0.85)' : 'rgba(255, 214, 158, 0.78)';
      ctx.fillRect(438, 68, 52, 74);
    },
    { mapping: THREE.EquirectangularReflectionMapping }
  );
}

export function getOakFloorTexture() {
  return cachedTexture(
    'oak_floor',
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#9C734B';
      ctx.fillRect(0, 0, w, h);
      const planks = 8;
      const ph = h / planks;
      for (let i = 0; i < planks; i++) {
        const y = i * ph;
        const shade = (i % 3) * 8 - 8;
        ctx.fillStyle = `rgb(${156 + shade}, ${114 + Math.round(shade * 0.7)}, ${76 + Math.round(shade * 0.5)})`;
        ctx.fillRect(0, y, w, ph - 2);
        // Subtle wood grain streaks
        for (let g = 0; g < 18; g++) {
          ctx.fillStyle = g % 2 === 0 ? 'rgba(65, 38, 18, 0.10)' : 'rgba(255, 228, 190, 0.08)';
          ctx.fillRect(0, y + (g / 18) * ph, w, 1.8);
        }
        // Plank horizontal seam
        ctx.fillStyle = 'rgba(48, 28, 14, 0.42)';
        ctx.fillRect(0, y + ph - 2, w, 2);
        // Staggered vertical joint
        const jx = ((i * 173 + 90) % (w - 80)) + 40;
        ctx.fillRect(jx, y, 2, ph);
      }
    },
    { repeat: [4, 4] }
  );
}

export function getBrickWallTexture() {
  return cachedTexture(
    'cafe_brick',
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#2B1F18';
      ctx.fillRect(0, 0, w, h);
      const rows = 12;
      const cols = 6;
      const rh = h / rows;
      const cw = w / cols;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + offset;
          const y = r * rh;
          const v = ((r * 19 + c * 37) % 5) * 6 - 12;
          ctx.fillStyle = `rgb(${102 + v}, ${62 + Math.round(v * 0.6)}, ${45 + Math.round(v * 0.4)})`;
          ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
          ctx.fillStyle = 'rgba(255, 210, 175, 0.07)';
          ctx.fillRect(x + 3, y + 3, cw - 6, 4);
        }
      }
    },
    { repeat: [3, 2] }
  );
}

export function getTerrazzoFloorTexture() {
  return cachedTexture(
    'cafe_terrazzo',
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#6E5E52';
      ctx.fillRect(0, 0, w, h);
      // Subtle tile grid
      ctx.strokeStyle = 'rgba(42, 33, 27, 0.35)';
      ctx.lineWidth = 3;
      for (let p = 0; p <= 512; p += 128) {
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(w, p);
        ctx.stroke();
      }
      // Terrazzo mineral flecks
      const colors = ['#D6C7B8', '#3B2F27', '#B8845A', '#EAE2D6', '#4E433B'];
      let s = 901;
      const rnd = () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 0xffffffff;
      };
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = colors[i % colors.length];
        const x = rnd() * w;
        const y = rnd() * h;
        const r = 2 + rnd() * 6;
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.65, rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    { repeat: [4, 4] }
  );
}

export function getMarbleTexture() {
  return cachedTexture('bistro_marble', 512, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#F7F3EC');
    grad.addColorStop(0.5, '#EFE9DF');
    grad.addColorStop(1, '#E5DDD0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(180, 146, 98, 0.24)' : 'rgba(120, 114, 108, 0.16)';
      ctx.lineWidth = 1.5 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, (i / 16) * h);
      ctx.bezierCurveTo(w * 0.35, ((i + 2) / 16) * h, w * 0.68, ((i - 1.5) / 16) * h, w, ((i + 1) / 16) * h);
      ctx.stroke();
    }
  });
}

export function getCitySkylineTexture(mood = 'office') {
  return cachedTexture(`skyline_${mood}`, 1024, 512, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (mood === 'cafe') {
      sky.addColorStop(0, '#1E2942');
      sky.addColorStop(0.55, '#54456E');
      sky.addColorStop(0.85, '#E08E5A');
      sky.addColorStop(1, '#F8C784');
    } else {
      sky.addColorStop(0, '#2B5EA7');
      sky.addColorStop(0.5, '#6BA3DE');
      sky.addColorStop(0.82, '#C8DDF5');
      sky.addColorStop(1, '#FDE3B8');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Soft clouds
    ctx.fillStyle = 'rgba(255, 248, 236, 0.26)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.ellipse(110 + i * 150, 95 + (i % 3) * 35, 95, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant financial-district skyscrapers
    const buildings = [
      [20, 210, 74], [98, 150, 68], [170, 250, 56], [232, 115, 86],
      [325, 195, 70], [402, 90, 92], [500, 165, 76], [584, 130, 84],
      [674, 215, 62], [744, 105, 88], [840, 175, 74], [922, 140, 82],
    ];
    for (let b = 0; b < buildings.length; b++) {
      const [bx, topY, bw] = buildings[b];
      ctx.fillStyle = b % 2 === 0 ? '#1E2D45' : '#263854';
      ctx.fillRect(bx, topY, bw, h - topY);
      // Warm lit office window grid
      for (let wy = topY + 14; wy < h - 18; wy += 18) {
        for (let wx = bx + 10; wx < bx + bw - 12; wx += 14) {
          const lit = ((wx * 7 + wy * 13 + b * 5) % 11) > 4;
          ctx.fillStyle = lit
            ? mood === 'cafe'
              ? 'rgba(253, 216, 130, 0.85)'
              : 'rgba(224, 242, 254, 0.72)'
            : 'rgba(15, 23, 42, 0.45)';
          ctx.fillRect(wx, wy, 7, 10);
        }
      }
    }
  });
}

export function getDollarBillTexture(label = '$100') {
  return cachedTexture(`bill_${label}`, 512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#D9E8D2';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#14532D';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, w - 52, h - 52);

    // Center portrait oval
    ctx.fillStyle = '#B7D4B0';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.5, 68, 82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#166534';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Corner denominations
    ctx.fillStyle = '#14532D';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('100', 42, 74);
    ctx.textAlign = 'right';
    ctx.fillText('100', w - 42, h - 44);
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(label, w * 0.5, h * 0.54);
  });
}

export function getMarketTickerTexture() {
  return cachedTexture('market_ticker', 1024, 384, (ctx, w, h) => {
    ctx.fillStyle = '#070E1A';
    ctx.fillRect(0, 0, w, h);
    // Subtle grid lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 2;
    for (let y = 48; y < h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let x = 64; x < w; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Glowing upward equity line
    const pts = [
      [40, 310], [130, 290], [220, 302], [310, 248], [410, 260],
      [510, 198], [620, 210], [720, 146], [830, 122], [960, 72],
    ];
    const areaGrad = ctx.createLinearGradient(0, 70, 0, h);
    areaGrad.addColorStop(0, 'rgba(16, 185, 129, 0.42)');
    areaGrad.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
    ctx.fillStyle = areaGrad;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], h);
    pts.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(pts[pts.length - 1][0], h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 7;
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    // Header ticker badges
    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 26px Inter, Arial, sans-serif';
    ctx.fillText('S&P 500  +11.4%   |   TAX LEVERAGE   |   COMPOUNDING +8.2%', 36, 42);
  });
}

export function getCafeMenuTexture() {
  return cachedTexture('cafe_menu', 512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#172220';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#D4A373';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#FDE68A';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ROASTERY & CO.', w / 2, 56);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '24px Inter, Arial, sans-serif';
    ctx.textAlign = 'left';
    const items = [
      ['ESPRESSO', '$4.50'],
      ['OAT LATTE', '$6.25'],
      ['COLD BREW', '$5.50'],
      ['CROISSANT', '$4.75'],
    ];
    items.forEach(([name, price], i) => {
      const y = 104 + i * 36;
      ctx.fillStyle = '#CBD5E1';
      ctx.textAlign = 'left';
      ctx.fillText(name, 42, y);
      ctx.fillStyle = '#FBBF24';
      ctx.textAlign = 'right';
      ctx.fillText(price, w - 42, y);
    });
  });
}
