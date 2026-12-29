import * as THREE from 'three';
import { drawQrToCanvas } from '../../utils/qrTexture';

export interface CampusMaterialSet {
  matteShell: THREE.MeshPhysicalMaterial;
  secondaryShell: THREE.MeshStandardMaterial;
  brushedMetal: THREE.MeshPhysicalMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  rubberRoller: THREE.MeshStandardMaterial;
  smokedGlass: THREE.MeshPhysicalMaterial;
  ventSurface: THREE.MeshStandardMaterial;
  paperStack: THREE.MeshStandardMaterial;
  printedSheet: THREE.MeshStandardMaterial;
  pcbBoard: THREE.MeshStandardMaterial;
  copperTrace: THREE.MeshStandardMaterial;
  accentCyan: THREE.MeshStandardMaterial;
  accentBlue: THREE.MeshStandardMaterial;
  accentGreen: THREE.MeshStandardMaterial;
  inkCyan: THREE.MeshStandardMaterial;
  inkMagenta: THREE.MeshStandardMaterial;
  inkYellow: THREE.MeshStandardMaterial;
  inkBlack: THREE.MeshStandardMaterial;
  labFloor: THREE.MeshStandardMaterial;
  pedestalTop: THREE.MeshStandardMaterial;
  contactShadowTex: THREE.CanvasTexture;
  textures: THREE.Texture[];
  dispose: () => void;
}

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c5d0cb';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const shade = 192 + Math.floor(Math.sin(y * 1.7) * 12 + (Math.random() - 0.5) * 14);
    ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 2})`;
    ctx.fillRect(0, y, 512, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVentTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#dce6e0';
  ctx.fillRect(0, 0, 512, 256);
  for (let y = 16; y < 240; y += 16) {
    ctx.fillStyle = '#2c3d35';
    ctx.fillRect(24, y, 464, 7);
    ctx.fillStyle = '#eef4f0';
    ctx.fillRect(24, y + 7, 464, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPrintedDocumentTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 720;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 512, 720);

  // Clean emerald header band
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#0B27E5');
  grad.addColorStop(1, '#2563EB');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 16);

  ctx.fillStyle = '#070E2E';
  ctx.fillRect(42, 48, 36, 36);
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(50, 56, 10, 10);
  ctx.fillStyle = '#0B27E5';
  ctx.fillRect(60, 66, 10, 10);

  ctx.fillStyle = '#070E2E';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('CampusInk', 92, 74);

  ctx.fillStyle = '#445175';
  ctx.font = '14px sans-serif';
  ctx.fillText('SMART PRINT EDITION · A4 SPECIMEN', 42, 118);

  ctx.fillStyle = '#d3e0d9';
  ctx.fillRect(42, 134, 428, 2);

  ctx.fillStyle = '#070E2E';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('Scan. Upload.', 42, 196);
  ctx.fillText('Print Anywhere.', 42, 238);

  ctx.fillStyle = '#edf2ff';
  ctx.fillRect(42, 272, 428, 170);
  const bars = [0.35, 0.58, 0.46, 0.78, 0.64, 0.92, 0.72];
  bars.forEach((bh, i) => {
    const x = 68 + i * 54;
    const h = bh * 116;
    ctx.fillStyle = i === 5 ? '#2563EB' : '#0B27E5';
    ctx.fillRect(x, 412 - h, 34, h);
  });

  ctx.fillStyle = '#b4c4bc';
  for (let i = 0; i < 6; i++) {
    const lw = i === 5 ? 240 : 428;
    ctx.fillRect(42, 480 + i * 24, lw, 9);
  }

  const qrCanvas = document.createElement('canvas');
  qrCanvas.width = 96;
  qrCanvas.height = 96;
  drawQrToCanvas(qrCanvas, 'https://campusink.app/specimen', {
    fg: '#070E2E',
    bg: '#ffffff',
    accent: '#0B27E5',
  });
  ctx.drawImage(qrCanvas, 374, 606, 92, 92);

  ctx.fillStyle = '#445175';
  ctx.font = '13px sans-serif';
  ctx.fillText('Generated via local station queue', 42, 650);
  ctx.fillText('No mobile application required', 42, 672);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPcbTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0a4d34';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const y = 18 + i * 14;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(140 + (i % 5) * 30, y);
    ctx.lineTo(180 + (i % 5) * 30, y + (i % 2 === 0 ? 12 : -12));
    ctx.lineTo(512, y + (i % 2 === 0 ? 12 : -12));
    ctx.stroke();
  }
  ctx.fillStyle = '#17261f';
  ctx.fillRect(190, 82, 96, 92);
  ctx.strokeStyle = '#d1a263';
  ctx.lineWidth = 2;
  ctx.strokeRect(190, 82, 96, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#eff4f1';
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = 'rgba(7, 14, 46, 0.065)';
  ctx.lineWidth = 1;
  const step = 64;
  for (let i = 0; i <= 1024; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(11, 39, 229, 0.28)';
  for (let x = 0; x <= 1024; x += step * 2) {
    for (let y = 0; y <= 1024; y += step * 2) {
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 120);
  grad.addColorStop(0, 'rgba(7, 14, 46, 0.34)');
  grad.addColorStop(0.55, 'rgba(7, 14, 46, 0.14)');
  grad.addColorStop(1, 'rgba(7, 14, 46, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCampusMaterials(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): CampusMaterialSet {
  const metalTex = createBrushedMetalTexture();
  const ventTex = createVentTexture();
  const docTex = createPrintedDocumentTexture();
  const pcbTex = createPcbTexture();
  const floorTex = createLabFloorTexture();
  const contactShadowTex = createContactShadowTexture();

  const textures = [metalTex, ventTex, docTex, pcbTex, floorTex, contactShadowTex];
  textures.forEach((t) => {
    t.anisotropy = Math.min(maxAnisotropy, isSoftwareGl ? 1 : 8);
  });

  // Pearl white matte anodized chassis
  const matteShell = new THREE.MeshPhysicalMaterial({
    color: 0xf4f7f5,
    metalness: 0.06,
    roughness: 0.36,
    clearcoat: 0.25,
    clearcoatRoughness: 0.4,
  });

  // Soft sage-slate secondary housing
  const secondaryShell = new THREE.MeshStandardMaterial({
    color: 0xdbe5df,
    metalness: 0.18,
    roughness: 0.44,
  });

  const brushedMetal = new THREE.MeshPhysicalMaterial({
    color: 0xd6dfd9,
    map: metalTex,
    metalness: 0.85,
    roughness: 0.22,
    clearcoat: 0.3,
    clearcoatRoughness: 0.22,
  });

  // Crisp forest-graphite internal steel for contrast against white outer shell
  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x26352e,
    metalness: 0.72,
    roughness: 0.34,
  });

  const rubberRoller = new THREE.MeshStandardMaterial({
    color: 0x1a2620,
    metalness: 0.06,
    roughness: 0.88,
  });

  // Clear blue-tinted optical inspection lid
  const smokedGlass = new THREE.MeshPhysicalMaterial({
    color: 0xa7e3c9,
    metalness: 0.04,
    roughness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.76,
    thickness: 0.25,
    ior: 1.48,
    transparent: true,
    opacity: isSoftwareGl ? 0.3 : 0.85,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
  });

  const ventSurface = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: ventTex,
    metalness: 0.2,
    roughness: 0.62,
  });

  const paperStack = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.0,
    roughness: 0.8,
  });

  const printedSheet = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: docTex,
    metalness: 0.0,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });

  const pcbBoard = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pcbTex,
    metalness: 0.2,
    roughness: 0.45,
  });

  const copperTrace = new THREE.MeshStandardMaterial({
    color: 0xc98c53,
    metalness: 0.88,
    roughness: 0.26,
  });

  // Harmonious emerald / mint accents
  const accentCyan = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x059669,
    emissiveIntensity: 0.7,
    metalness: 0.15,
    roughness: 0.22,
  });

  const accentBlue = new THREE.MeshStandardMaterial({
    color: 0x0b27e5,
    emissive: 0x07199c,
    emissiveIntensity: 0.5,
    metalness: 0.18,
    roughness: 0.24,
  });

  const accentGreen = new THREE.MeshStandardMaterial({
    color: 0x059669,
    emissive: 0x059669,
    emissiveIntensity: 0.8,
    metalness: 0.15,
    roughness: 0.2,
  });

  const inkCyan = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    metalness: 0.12,
    roughness: 0.26,
    clearcoat: 0.65,
  });
  const inkMagenta = new THREE.MeshPhysicalMaterial({
    color: 0xe11d74,
    metalness: 0.12,
    roughness: 0.26,
    clearcoat: 0.65,
  });
  const inkYellow = new THREE.MeshPhysicalMaterial({
    color: 0xeab308,
    metalness: 0.12,
    roughness: 0.26,
    clearcoat: 0.65,
  });
  const inkBlack = new THREE.MeshPhysicalMaterial({
    color: 0x1a2620,
    metalness: 0.18,
    roughness: 0.28,
    clearcoat: 0.55,
  });

  const labFloor = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: floorTex,
    metalness: 0.08,
    roughness: 0.72,
  });

  const pedestalTop = new THREE.MeshStandardMaterial({
    color: 0xe5eee8,
    metalness: 0.14,
    roughness: 0.4,
  });

  const allMaterials = [
    matteShell,
    secondaryShell,
    brushedMetal,
    darkSteel,
    rubberRoller,
    smokedGlass,
    ventSurface,
    paperStack,
    printedSheet,
    pcbBoard,
    copperTrace,
    accentCyan,
    accentBlue,
    accentGreen,
    inkCyan,
    inkMagenta,
    inkYellow,
    inkBlack,
    labFloor,
    pedestalTop,
  ];

  return {
    matteShell,
    secondaryShell,
    brushedMetal,
    darkSteel,
    rubberRoller,
    smokedGlass,
    ventSurface,
    paperStack,
    printedSheet,
    pcbBoard,
    copperTrace,
    accentCyan,
    accentBlue,
    accentGreen,
    inkCyan,
    inkMagenta,
    inkYellow,
    inkBlack,
    labFloor,
    pedestalTop,
    contactShadowTex,
    textures,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
