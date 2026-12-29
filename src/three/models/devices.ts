import * as THREE from 'three';
import { drawQrToCanvas } from '../../utils/qrTexture';
import type { CampusMaterialSet } from '../materials/campusMaterials';

export interface LaptopRig {
  root: THREE.Group;
  lid: THREE.Group;
  updateScreen: (qrCodeValue: string, statusLabel?: string, countdown?: string) => void;
  dispose: () => void;
}

export interface SmartphoneRig {
  root: THREE.Group;
  updateScreen: (mode: 'scan' | 'upload' | 'printing' | 'ready', docName?: string) => void;
  dispose: () => void;
}

export function buildLaptopRig(mats: CampusMaterialSet, initialQr: string): LaptopRig {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };

  // Base unibody deck
  const base = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.55, 0.09, 1.72)),
    mats.brushedMetal
  );
  base.position.set(0, 0.045, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  root.add(base);

  // Recessed keyboard deck
  const kb = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.18, 0.025, 0.92)),
    mats.darkSteel
  );
  kb.position.set(0, 0.095, -0.18);
  root.add(kb);

  // Trackpad
  const pad = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.76, 0.015, 0.48)),
    mats.secondaryShell
  );
  pad.position.set(0, 0.095, 0.52);
  root.add(pad);

  // Side USB-A/C port target accent
  const port = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.03, 0.045, 0.14)),
    mats.accentCyan
  );
  port.position.set(1.285, 0.05, -0.1);
  root.add(port);

  // Lid hinged at back edge
  const lid = new THREE.Group();
  lid.position.set(0, 0.09, -0.84);
  lid.rotation.x = -0.26;
  root.add(lid);

  const shell = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.55, 1.66, 0.075)),
    mats.matteShell
  );
  shell.position.set(0, 0.83, 0);
  shell.castShadow = true;
  lid.add(shell);

  // Live screen canvas texture
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 480;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.72,
    roughness: 0.15,
    metalness: 0.08,
  });

  const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(2.38, 1.48)), screenMat);
  screen.position.set(0, 0.84, 0.042);
  lid.add(screen);

  const updateScreen = (qrCodeValue: string, statusLabel = 'Connected · USB', countdown = '04:32') => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#f5f8f6';
    ctx.fillRect(0, 0, 768, 480);

    // Top bar
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 768, 54);
    ctx.fillStyle = '#d3e0d9';
    ctx.fillRect(0, 53, 768, 1);
    ctx.fillStyle = '#0B27E5';
    ctx.fillRect(24, 17, 20, 20);
    ctx.fillStyle = '#070E2E';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('CampusInk Desktop', 56, 35);
    ctx.fillStyle = '#0B27E5';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(statusLabel, 560, 34);

    // Left diagnostics column
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(28, 82, 360, 362);
    ctx.strokeStyle = '#d3e0d9';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 82, 360, 362);

    ctx.fillStyle = '#5a7065';
    ctx.font = '14px sans-serif';
    ctx.fillText('ACTIVE PRINTING STATION', 52, 118);

    ctx.fillStyle = '#070E2E';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('Studio Laser M4', 52, 156);

    const rows = [
      ['Paper Size', 'A4 · Portrait'],
      ['Color Support', 'Available'],
      ['Queue Status', 'Ready'],
      ['Session Timer', countdown],
      ['Demo Mode', 'Simulated'],
    ];
    rows.forEach(([k, v], idx) => {
      const y = 212 + idx * 44;
      ctx.fillStyle = '#e4ede8';
      ctx.fillRect(52, y + 14, 312, 1);
      ctx.fillStyle = '#445175';
      ctx.font = '16px sans-serif';
      ctx.fillText(k, 52, y);
      ctx.fillStyle = idx === 3 ? '#0B27E5' : '#070E2E';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(v, 224, y);
    });

    // Right QR panel
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(418, 82, 322, 362);
    ctx.strokeStyle = '#d3e0d9';
    ctx.strokeRect(418, 82, 322, 362);

    const qrCanvas = document.createElement('canvas');
    qrCanvas.width = 240;
    qrCanvas.height = 240;
    drawQrToCanvas(qrCanvas, qrCodeValue, {
      fg: '#070E2E',
      bg: '#FFFFFF',
      accent: '#0B27E5',
    });
    ctx.drawImage(qrCanvas, 459, 112, 240, 240);

    ctx.fillStyle = '#070E2E';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Scan to Print from Phone', 579, 392);
    ctx.fillStyle = '#5a7065';
    ctx.font = '14px sans-serif';
    ctx.fillText('No mobile application required', 579, 418);
    ctx.textAlign = 'left';

    tex.needsUpdate = true;
  };

  updateScreen(initialQr);

  return {
    root,
    lid,
    updateScreen,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      tex.dispose();
      screenMat.dispose();
    },
  };
}

export function buildSmartphoneRig(mats: CampusMaterialSet): SmartphoneRig {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };

  const body = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.86, 1.76, 0.085)),
    mats.brushedMetal
  );
  body.castShadow = true;
  root.add(body);

  const back = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.82, 1.72, 0.02)),
    mats.matteShell
  );
  back.position.set(0, 0, -0.04);
  root.add(back);

  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 720;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.25,
    roughness: 0.16,
    metalness: 0.05,
  });

  const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.78, 1.66)), screenMat);
  screen.position.set(0, 0, 0.046);
  root.add(screen);

  const lens = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 18)),
    mats.darkSteel
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.set(-0.22, 0.62, -0.06);
  root.add(lens);

  const updateScreen = (
    mode: 'scan' | 'upload' | 'printing' | 'ready',
    docName = 'Fluid_Mechanics_Lab_Report.pdf'
  ) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#f7f9ff';
    ctx.fillRect(0, 0, 360, 720);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 360, 88);
    ctx.fillStyle = '#d3e0d9';
    ctx.fillRect(0, 87, 360, 1);
    ctx.fillStyle = '#0B27E5';
    ctx.fillRect(28, 38, 16, 16);
    ctx.fillStyle = '#070E2E';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('CampusInk', 54, 54);
    ctx.fillStyle = '#5a7065';
    ctx.font = '13px sans-serif';
    ctx.fillText('Browser Session', 238, 53);

    if (mode === 'scan') {
      ctx.strokeStyle = '#0B27E5';
      ctx.lineWidth = 4;
      ctx.strokeRect(70, 180, 220, 220);
      ctx.fillStyle = 'rgba(11, 39, 229, 0.35)';
      ctx.fillRect(74, 286, 212, 4);
      ctx.fillStyle = '#070E2E';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Align QR Code', 180, 470);
      ctx.fillStyle = '#445175';
      ctx.font = '15px sans-serif';
      ctx.fillText('Camera ready · Instant pair', 180, 502);
      ctx.textAlign = 'left';
    } else if (mode === 'upload') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(28, 130, 304, 180);
      ctx.strokeStyle = '#0B27E5';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 130, 304, 180);
      ctx.fillStyle = '#0B27E5';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('Documents Ready', 48, 178);
      ctx.fillStyle = '#070E2E';
      ctx.font = '15px sans-serif';
      ctx.fillText(docName.slice(0, 26), 48, 220);
      ctx.fillStyle = '#07199C';
      ctx.fillText('A4 · Color · 1 copy', 48, 260);
      ctx.fillStyle = '#0B27E5';
      ctx.fillRect(28, 560, 304, 64);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Print Document', 180, 600);
      ctx.textAlign = 'left';
    } else if (mode === 'printing') {
      ctx.fillStyle = '#0B27E5';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Printing Now', 180, 310);
      ctx.fillStyle = '#dce6e0';
      ctx.fillRect(48, 348, 264, 14);
      ctx.fillStyle = '#2563EB';
      ctx.fillRect(48, 348, 190, 14);
      ctx.fillStyle = '#445175';
      ctx.font = '15px sans-serif';
      ctx.fillText('Sending pages to spooler…', 180, 398);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#0B27E5';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Session Active', 180, 290);
      ctx.fillStyle = '#070E2E';
      ctx.font = '16px sans-serif';
      ctx.fillText('Connected to Station', 180, 330);
      ctx.fillStyle = '#0B27E5';
      ctx.fillRect(48, 430, 264, 58);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText('Upload Files', 180, 466);
      ctx.textAlign = 'left';
    }

    tex.needsUpdate = true;
  };

  updateScreen('ready');

  return {
    root,
    updateScreen,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      tex.dispose();
      screenMat.dispose();
    },
  };
}
