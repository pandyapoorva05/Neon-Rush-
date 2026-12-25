import * as THREE from 'three';

const roadTextureCache = new Map<string, THREE.CanvasTexture>();
let roadRoughnessCache: THREE.CanvasTexture | null = null;
const buildingWindowCache = new Map<string, THREE.CanvasTexture>();
let particleSpriteCache: THREE.CanvasTexture | null = null;
const billboardTexturesCache = new Map<string, THREE.CanvasTexture>();

export function getRoadTexture(laneColor: string, edgeColor: string): THREE.CanvasTexture {
  const key = `${laneColor}_${edgeColor}`;
  const cached = roadTextureCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Dark wet asphalt base
  ctx.fillStyle = '#090b14';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain + wet sheen streaks
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = Math.floor(14 + Math.random() * 20);
    ctx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 16}, 0.35)`;
    ctx.fillRect(x, y, 2, 3);
  }

  // Wet reflection streaks along Z
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const h = 40 + Math.random() * 140;
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, 'rgba(0, 212, 255, 0)');
    grad.addColorStop(0.5, 'rgba(40, 70, 120, 0.09)');
    grad.addColorStop(1, 'rgba(0, 212, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, 3, h);
  }

  // Edge solid neon shoulders
  ctx.fillStyle = edgeColor;
  ctx.shadowColor = edgeColor;
  ctx.shadowBlur = 14;
  ctx.fillRect(10, 0, 6, 512);
  ctx.fillRect(496, 0, 6, 512);
  ctx.shadowBlur = 0;

  // 4-lane dividers (3 dashed interior dividers at x=128, 256, 384)
  ctx.fillStyle = laneColor;
  ctx.shadowColor = laneColor;
  ctx.shadowBlur = 10;
  const dividers = [128, 256, 384];
  for (const dx of dividers) {
    const isCenter = dx === 256;
    for (let y = 16; y < 512; y += 64) {
      ctx.globalAlpha = isCenter ? 0.9 : 0.65;
      ctx.fillRect(dx - (isCenter ? 3 : 2), y, isCenter ? 6 : 4, 34);
    }
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  roadTextureCache.set(key, tex);
  return tex;
}

export function getRoadRoughnessTexture(): THREE.CanvasTexture {
  if (roadRoughnessCache) return roadRoughnessCache;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#555555';
  ctx.fillRect(0, 0, 256, 256);

  // Darker patches = glossier wet puddles
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const rx = 12 + Math.random() * 28;
    const ry = 20 + Math.random() * 60;
    const g = ctx.createRadialGradient(x, y, 2, x, y, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(18, 18, 18, 0.85)');
    g.addColorStop(1, 'rgba(85, 85, 85, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  roadRoughnessCache = tex;
  return tex;
}

export function getBuildingWindowTexture(primary: string, secondary: string): THREE.CanvasTexture {
  const key = `${primary}_${secondary}`;
  const cached = buildingWindowCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#060711';
  ctx.fillRect(0, 0, 256, 512);

  const cols = 8;
  const rows = 24;
  const cellW = 256 / cols;
  const cellH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    // Occasional horizontal neon trim band
    if (r % 8 === 0) {
      ctx.fillStyle = r % 16 === 0 ? primary : secondary;
      ctx.globalAlpha = 0.75;
      ctx.fillRect(0, r * cellH, 256, 4);
      ctx.globalAlpha = 1;
      continue;
    }

    for (let c = 0; c < cols; c++) {
      const lit = Math.random();
      if (lit < 0.36) {
        ctx.fillStyle = lit < 0.16 ? primary : lit < 0.28 ? secondary : '#bae6fd';
        ctx.globalAlpha = 0.35 + Math.random() * 0.65;
        ctx.fillRect(c * cellW + 5, r * cellH + 4, cellW - 10, cellH - 8);
      } else {
        ctx.fillStyle = '#0d1020';
        ctx.globalAlpha = 0.9;
        ctx.fillRect(c * cellW + 5, r * cellH + 4, cellW - 10, cellH - 8);
      }
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  buildingWindowCache.set(key, tex);
  return tex;
}

const BILLBOARD_COPY = [
  'NEON // VELOCITY',
  'BEYOND LIGHT',
  'CYBER CIRCUITS',
  'VELOCITY BREAK',
  'SYNTHWAVE FM',
  'ENTER OVERDRIVE',
];

const cyberGridCache = new Map<string, THREE.CanvasTexture>();

export function getCyberGridTexture(primary: string, secondary: string): THREE.CanvasTexture {
  const key = `${primary}_${secondary}`;
  const cached = cyberGridCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#080811';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = primary;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }

  ctx.strokeStyle = secondary;
  ctx.globalAlpha = 0.24;
  for (let j = 0; j <= 256; j += 32) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(256, j);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  cyberGridCache.set(key, tex);
  return tex;
}

export function getBillboardTexture(index: number, primary: string, secondary: string): THREE.CanvasTexture {
  const safeIdx = Math.abs(index) % BILLBOARD_COPY.length;
  const key = `${safeIdx}_${primary}_${secondary}`;
  const cached = billboardTexturesCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 192);
  grad.addColorStop(0, '#09061a');
  grad.addColorStop(1, '#120824');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 192);

  // Border
  ctx.strokeStyle = safeIdx % 2 === 0 ? primary : secondary;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 176);

  // Diagonal cyber stripes
  ctx.fillStyle = safeIdx % 2 === 0 ? secondary : primary;
  ctx.globalAlpha = 0.2;
  for (let x = -40; x < 540; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 14, 0);
    ctx.lineTo(x - 36, 192);
    ctx.lineTo(x - 50, 192);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.font = 'bold 46px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = safeIdx % 2 === 0 ? primary : secondary;
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(BILLBOARD_COPY[safeIdx], 256, 96);
  ctx.shadowBlur = 0;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  billboardTexturesCache.set(key, tex);
  return tex;
}

export function getParticleSpriteTexture(): THREE.CanvasTexture {
  if (particleSpriteCache) return particleSpriteCache;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(0, 212, 255, 0.8)');
  grad.addColorStop(1, 'rgba(0, 212, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  particleSpriteCache = tex;
  return tex;
}
