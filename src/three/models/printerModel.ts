import * as THREE from 'three';
import type { CampusMaterialSet } from '../materials/campusMaterials';
import type { PrinterArchetype } from '../../types';

export interface ExplodablePart {
  id: string;
  group: THREE.Group;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export interface FlagshipPrinterRig {
  root: THREE.Group;
  parts: ExplodablePart[];
  rollers: THREE.Mesh[];
  carriage: THREE.Group;
  statusLightMat: THREE.MeshStandardMaterial;
  paperSheet: THREE.Mesh;
  setExplode: (amount: number, dt?: number) => void;
  setPrintProgress: (progress: number) => void;
  setStatusColor: (hex: number) => void;
  highlightPart: (partId: string | null) => void;
  dispose: () => void;
}

function createRoundedBoxShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function buildCurvedPaperGeometry(width: number, length: number, segZ = 18): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, length, 2, segZ);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function updateCurvedPaper(geo: THREE.BufferGeometry, progress: number) {
  // Bend sheet subtly downward as it exits the front slot
  const pos = geo.attributes.position;
  const baseLength = 1.48;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp((z + baseLength / 2) / baseLength, 0, 1);
    const emerge = THREE.MathUtils.clamp(progress * t, 0, 1);
    const droop = -Math.pow(emerge, 2.2) * 0.14;
    const arch = Math.sin(emerge * Math.PI) * 0.035;
    pos.setY(i, droop + arch);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

export function buildFlagshipPrinter(mats: CampusMaterialSet): FlagshipPrinterRig {
  const root = new THREE.Group();
  root.name = 'CampusInk_Flagship_Printer';
  const disposables: THREE.BufferGeometry[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };

  const statusLightMat = new THREE.MeshStandardMaterial({
    color: 0x0b27e5,
    emissive: 0x2563eb,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    metalness: 0.15,
  });

  const parts: ExplodablePart[] = [];
  const registerPart = (id: string, group: THREE.Group, explodeOffset: THREE.Vector3) => {
    group.userData.partId = id;
    group.traverse((obj) => {
      obj.userData.partId = id;
    });
    parts.push({
      id,
      group,
      basePos: group.position.clone(),
      explodeOffset,
    });
    root.add(group);
  };

  // 1. Internal Steel Chassis (Grounded bottom-center at y = 0)
  const internalChassis = new THREE.Group();
  const baseDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.96, 0.22, 1.96)),
    mats.darkSteel
  );
  baseDeck.position.set(0, 0.11, 0);
  baseDeck.castShadow = true;
  baseDeck.receiveShadow = true;
  internalChassis.add(baseDeck);

  // 4 precision rubber feet
  const footGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 18));
  [
    [-1.22, 0.03, -0.78],
    [1.22, 0.03, -0.78],
    [-1.22, 0.03, 0.78],
    [1.22, 0.03, 0.78],
  ].forEach(([fx, fy, fz]) => {
    const foot = new THREE.Mesh(footGeo, mats.rubberRoller);
    foot.position.set(fx, fy, fz);
    foot.receiveShadow = true;
    internalChassis.add(foot);
  });

  // Structural side ribs
  const ribGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.92, 1.65));
  [-1.36, 1.36].forEach((rx) => {
    const rib = new THREE.Mesh(ribGeo, mats.darkSteel);
    rib.position.set(rx, 0.62, -0.05);
    rib.castShadow = true;
    internalChassis.add(rib);
  });
  registerPart('internalChassis', internalChassis, new THREE.Vector3(0, -0.75, -0.25));

  // 2. Paper Input Tray + Paper Stack
  const paperTray = new THREE.Group();
  const trayShell = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.15, 0.16, 1.6)),
    mats.secondaryShell
  );
  trayShell.position.set(0, 0.24, 0.42);
  trayShell.castShadow = true;
  trayShell.receiveShadow = true;
  paperTray.add(trayShell);

  const trayLip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.18, 0.18, 0.1)),
    mats.brushedMetal
  );
  trayLip.position.set(0, 0.25, 1.24);
  trayLip.castShadow = true;
  paperTray.add(trayLip);

  // Stack of clean white paper inside tray
  const stack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.78, 0.14, 1.28)),
    mats.paperStack
  );
  stack.position.set(0, 0.36, 0.48);
  stack.receiveShadow = true;
  paperTray.add(stack);

  // Side alignment guides
  const guideGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.16, 0.85));
  [-0.92, 0.92].forEach((gx) => {
    const guide = new THREE.Mesh(guideGeo, mats.accentBlue);
    guide.position.set(gx, 0.36, 0.4);
    paperTray.add(guide);
  });
  registerPart('paperTray', paperTray, new THREE.Vector3(0, -0.25, 1.45));

  // 3. Feed Rollers (dual animated shafts)
  const feedRollers = new THREE.Group();
  const rollers: THREE.Mesh[] = [];
  const shaftGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 2.52, 20));
  shaftGeo.rotateZ(Math.PI / 2);
  const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.105, 0.105, 0.16, 20));
  wheelGeo.rotateZ(Math.PI / 2);

  [
    [0.58, 0.22],
    [0.78, 0.42],
  ].forEach(([ry, rz]) => {
    const shaft = new THREE.Mesh(shaftGeo, mats.brushedMetal);
    shaft.position.set(0, ry, rz);
    shaft.castShadow = true;
    feedRollers.add(shaft);
    rollers.push(shaft);

    [-0.78, -0.26, 0.26, 0.78].forEach((wx) => {
      const wheel = new THREE.Mesh(wheelGeo, mats.rubberRoller);
      wheel.position.set(wx, ry, rz);
      feedRollers.add(wheel);
      rollers.push(wheel);
    });
  });
  registerPart('feedRollers', feedRollers, new THREE.Vector3(-1.35, 0.35, 0.2));

  // 4. Printing Mechanism & Moving Linear Carriage
  const printCarriage = new THREE.Group();
  const railGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 2.66, 16));
  railGeo.rotateZ(Math.PI / 2);
  const railA = new THREE.Mesh(railGeo, mats.brushedMetal);
  railA.position.set(0, 1.02, -0.18);
  printCarriage.add(railA);
  const railB = new THREE.Mesh(railGeo, mats.darkSteel);
  railB.position.set(0, 1.18, -0.34);
  printCarriage.add(railB);

  const carriage = new THREE.Group();
  carriage.position.set(0, 1.02, -0.18);
  const headBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.32, 0.42)),
    mats.secondaryShell
  );
  headBody.castShadow = true;
  carriage.add(headBody);
  const headNozzle = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.28, 0.12, 0.24)),
    mats.copperTrace
  );
  headNozzle.position.set(0, -0.2, 0);
  carriage.add(headNozzle);
  const headBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.035, 0.04)),
    statusLightMat
  );
  headBeam.position.set(0, 0.08, 0.22);
  carriage.add(headBeam);
  printCarriage.add(carriage);
  registerPart('printCarriage', printCarriage, new THREE.Vector3(0, 0.95, -0.2));

  // 5. CMYK Ink / Toner Cartridge Array
  const inkCartridges = new THREE.Group();
  const inkTray = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.56, 0.1, 0.56)),
    mats.darkSteel
  );
  inkTray.position.set(0, 0.72, -0.58);
  inkCartridges.add(inkTray);

  const cartGeo = trackGeo(new THREE.BoxGeometry(0.26, 0.34, 0.42));
  const inkMaterials = [mats.inkCyan, mats.inkMagenta, mats.inkYellow, mats.inkBlack];
  inkMaterials.forEach((im, i) => {
    const cart = new THREE.Mesh(cartGeo, im);
    cart.position.set(-0.54 + i * 0.36, 0.92, -0.58);
    cart.castShadow = true;
    inkCartridges.add(cart);

    const cap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, 0.05, 0.14)),
      mats.brushedMetal
    );
    cap.position.set(-0.54 + i * 0.36, 1.11, -0.46);
    inkCartridges.add(cap);
  });
  registerPart('inkCartridges', inkCartridges, new THREE.Vector3(1.15, 0.85, -1.05));

  // 6. Output Tray (front angled landing shelf)
  const outputTray = new THREE.Group();
  const outShelf = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.98, 0.07, 0.92)),
    mats.secondaryShell
  );
  outShelf.position.set(0, 0.68, 1.05);
  outShelf.rotation.x = 0.08;
  outShelf.castShadow = true;
  outShelf.receiveShadow = true;
  outputTray.add(outShelf);

  const outEdge = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.98, 0.04, 0.06)),
    mats.brushedMetal
  );
  outEdge.position.set(0, 0.65, 1.52);
  outputTray.add(outEdge);
  registerPart('outputTray', outputTray, new THREE.Vector3(0, 0.08, 1.75));

  // 7. USB Interface Module (left rear side)
  const usbInterface = new THREE.Group();
  const usbPcb = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.55, 0.06, 0.72)),
    mats.pcbBoard
  );
  usbPcb.position.set(-1.12, 0.42, -0.42);
  usbInterface.add(usbPcb);

  const portHousing = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.28, 0.24, 0.28)),
    mats.brushedMetal
  );
  portHousing.position.set(-1.46, 0.48, -0.46);
  portHousing.castShadow = true;
  usbInterface.add(portHousing);

  const portInner = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.04, 0.14, 0.16)),
    mats.accentBlue
  );
  portInner.position.set(-1.605, 0.48, -0.46);
  usbInterface.add(portInner);
  registerPart('usbInterface', usbInterface, new THREE.Vector3(-1.65, -0.05, -0.5));

  // 8. Wireless Communication Module (right rear side)
  const wirelessModule = new THREE.Group();
  const wfPcb = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.62, 0.06, 0.68)),
    mats.pcbBoard
  );
  wfPcb.position.set(1.06, 0.62, -0.55);
  wirelessModule.add(wfPcb);

  const shield = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.36, 0.08, 0.36)),
    mats.brushedMetal
  );
  shield.position.set(1.06, 0.69, -0.55);
  wirelessModule.add(shield);

  const antenna = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.025, 0.032, 0.48, 12)),
    mats.accentCyan
  );
  antenna.position.set(1.36, 0.86, -0.78);
  wirelessModule.add(antenna);
  registerPart('wirelessModule', wirelessModule, new THREE.Vector3(1.6, 0.35, -0.95));

  // 9. Outer Sculpted Housing (beveled left/right shrouds, top deck, smoked glass lid, vents)
  const outerHousing = new THREE.Group();
  const sideShape = createRoundedBoxShape(1.94, 1.38, 0.22);
  const sideGeo = trackGeo(
    new THREE.ExtrudeGeometry(sideShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 4,
    })
  );
  sideGeo.rotateY(Math.PI / 2);

  [-1.62, 1.36].forEach((sx) => {
    const wall = new THREE.Mesh(sideGeo, mats.matteShell);
    wall.position.set(sx, 0.84, -0.02);
    wall.castShadow = true;
    wall.receiveShadow = true;
    outerHousing.add(wall);
  });

  // Side ventilation grilles
  const ventGeo = trackGeo(new THREE.PlaneGeometry(1.18, 0.48));
  const leftVent = new THREE.Mesh(ventGeo, mats.ventSurface);
  leftVent.rotation.y = -Math.PI / 2;
  leftVent.position.set(-1.67, 0.72, -0.04);
  outerHousing.add(leftVent);

  const rightVent = new THREE.Mesh(ventGeo, mats.ventSurface);
  rightVent.rotation.y = Math.PI / 2;
  rightVent.position.set(1.67, 0.72, -0.04);
  outerHousing.add(rightVent);

  // Rear solid shell
  const backWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.04, 1.38, 0.22)),
    mats.matteShell
  );
  backWall.position.set(0, 0.84, -0.96);
  backWall.castShadow = true;
  outerHousing.add(backWall);

  // Front top brow above output slot
  const frontBrow = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.96, 0.44, 0.34)),
    mats.matteShell
  );
  frontBrow.position.set(0, 1.3, 0.8);
  frontBrow.castShadow = true;
  outerHousing.add(frontBrow);

  // Metallic silver signature collar trim
  const trimBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.02, 0.055, 0.08)),
    mats.brushedMetal
  );
  trimBar.position.set(0, 1.07, 0.96);
  outerHousing.add(trimBar);

  // Transparent smoked glass inspection top cover
  const topGlass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.68, 0.08, 1.36)),
    mats.smokedGlass
  );
  topGlass.position.set(0, 1.54, -0.14);
  topGlass.renderOrder = 3;
  outerHousing.add(topGlass);

  // Top metallic perimeter bezel frame
  const topRearTrim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.26, 0.14, 0.34)),
    mats.matteShell
  );
  topRearTrim.position.set(0, 1.52, -0.9);
  topRearTrim.castShadow = true;
  outerHousing.add(topRearTrim);

  // Front lightbar strip
  const lightBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.42, 0.04, 0.04)),
    statusLightMat
  );
  lightBar.position.set(0, 0.98, 0.97);
  outerHousing.add(lightBar);

  registerPart('outerHousing', outerHousing, new THREE.Vector3(0, 1.48, 0));

  // 10. Angled Capacitive Control Panel (right front brow)
  const controlPanel = new THREE.Group();
  const panelBezel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.92, 0.24, 0.36)),
    mats.secondaryShell
  );
  panelBezel.position.set(0.92, 1.44, 0.86);
  panelBezel.rotation.x = 0.56;
  panelBezel.castShadow = true;
  controlPanel.add(panelBezel);

  const panelScreen = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.56, 0.16, 0.03)),
    mats.accentBlue
  );
  panelScreen.position.set(0.82, 1.5, 0.98);
  panelScreen.rotation.x = -1.01;
  controlPanel.add(panelScreen);

  const powerBtn = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 18)),
    statusLightMat
  );
  powerBtn.position.set(1.24, 1.5, 0.98);
  powerBtn.rotation.x = 0.56;
  controlPanel.add(powerBtn);

  registerPart('controlPanel', controlPanel, new THREE.Vector3(0.95, 1.25, 1.25));

  // Animated curved printed sheet emerging from the output slot
  const paperGeo = trackGeo(buildCurvedPaperGeometry(1.22, 1.48, 18));
  const paperSheet = new THREE.Mesh(paperGeo, mats.printedSheet);
  paperSheet.position.set(0, 0.76, 0.58);
  paperSheet.castShadow = true;
  paperSheet.receiveShadow = true;
  root.add(paperSheet);

  let currentExplode = 0;
  let currentPrint = 0.68;
  updateCurvedPaper(paperGeo, currentPrint);

  const setExplode = (target: number, dt = 0.016) => {
    const clamped = THREE.MathUtils.clamp(target, 0, 1);
    currentExplode = THREE.MathUtils.damp(currentExplode, clamped, 6.2, dt);
    if (Math.abs(currentExplode - clamped) < 0.001) currentExplode = clamped;

    for (const part of parts) {
      part.group.position.set(
        part.basePos.x + part.explodeOffset.x * currentExplode,
        part.basePos.y + part.explodeOffset.y * currentExplode,
        part.basePos.z + part.explodeOffset.z * currentExplode
      );
    }
    paperSheet.visible = currentExplode < 0.25;
  };

  const setPrintProgress = (progress: number) => {
    currentPrint = THREE.MathUtils.clamp(progress, 0, 1);
    // Slides forward from inside slot (z = 0.12) out onto tray (z = 1.06)
    paperSheet.position.z = THREE.MathUtils.lerp(-0.1, 1.05, currentPrint);
    paperSheet.position.y = THREE.MathUtils.lerp(0.84, 0.75, currentPrint);
    paperSheet.scale.set(1, 1, THREE.MathUtils.lerp(0.45, 1.0, Math.min(1, currentPrint * 1.4)));
    updateCurvedPaper(paperGeo, currentPrint);
  };

  const setStatusColor = (hex: number) => {
    statusLightMat.color.setHex(hex);
    statusLightMat.emissive.setHex(hex);
  };

  const highlightPart = (partId: string | null) => {
    parts.forEach((p) => {
      const dim = partId !== null && p.id !== partId;
      p.group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (!mesh.userData.origScale) {
            mesh.userData.origScale = mesh.scale.clone();
          }
          const mult = partId === p.id ? 1.025 : dim ? 0.99 : 1.0;
          const orig = mesh.userData.origScale as THREE.Vector3;
          mesh.scale.set(orig.x * mult, orig.y * mult, orig.z * mult);
        }
      });
    });
  };

  setPrintProgress(currentPrint);

  return {
    root,
    parts,
    rollers,
    carriage,
    statusLightMat,
    paperSheet,
    setExplode,
    setPrintProgress,
    setStatusColor,
    highlightPart,
    dispose: () => {
      disposables.forEach((g) => g.dispose());
      statusLightMat.dispose();
    },
  };
}

/**
 * Builds 7 distinct unbranded composite hardware silhouettes for the Compatibility Showroom.
 */
export function buildPrinterArchetype(
  type: PrinterArchetype,
  mats: CampusMaterialSet
): { group: THREE.Group; dispose: () => void } {
  const g = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const t = <T extends THREE.BufferGeometry>(geo: T): T => {
    geos.push(geo);
    return geo;
  };

  const addBox = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    m: THREE.Material
  ) => {
    const mesh = new THREE.Mesh(t(new THREE.BoxGeometry(w, h, d)), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };

  if (type === 'laser') {
    addBox(2.2, 1.05, 1.8, 0, 0.525, 0, mats.matteShell);
    addBox(1.8, 0.2, 1.35, 0, 0.14, 0.35, mats.secondaryShell);
    addBox(1.65, 0.06, 0.85, 0, 1.07, 0.1, mats.paperStack);
    addBox(2.24, 0.05, 0.06, 0, 0.82, 0.91, mats.accentCyan);
    addBox(0.55, 0.18, 0.26, 0.72, 1.05, 0.76, mats.brushedMetal);
  } else if (type === 'inkjet') {
    addBox(2.55, 0.62, 1.55, 0, 0.31, 0, mats.matteShell);
    addBox(1.45, 0.65, 0.12, 0, 0.85, -0.52, mats.secondaryShell);
    addBox(1.26, 0.52, 0.05, 0, 0.82, -0.44, mats.paperStack);
    addBox(2.58, 0.04, 0.04, 0, 0.52, 0.78, mats.accentBlue);
    addBox(1.48, 0.06, 0.62, 0, 0.22, 0.92, mats.brushedMetal);
  } else if (type === 'inktank') {
    addBox(2.35, 0.82, 1.65, -0.1, 0.41, 0, mats.matteShell);
    // Side transparent CMYK reservoir bank
    addBox(0.56, 0.62, 0.72, 1.24, 0.34, 0.35, mats.secondaryShell);
    addBox(0.09, 0.42, 0.08, 1.08, 0.34, 0.72, mats.inkBlack);
    addBox(0.09, 0.36, 0.08, 1.2, 0.31, 0.72, mats.inkCyan);
    addBox(0.09, 0.38, 0.08, 1.32, 0.32, 0.72, mats.inkMagenta);
    addBox(0.09, 0.32, 0.08, 1.44, 0.29, 0.72, mats.inkYellow);
    addBox(1.45, 0.06, 0.65, -0.1, 0.86, -0.1, mats.smokedGlass);
  } else if (type === 'multifunction') {
    // Tall dual-cassette office floor tower
    addBox(2.05, 0.95, 1.85, 0, 0.475, 0, mats.darkSteel);
    addBox(1.9, 0.32, 0.08, 0, 0.28, 0.94, mats.brushedMetal);
    addBox(1.9, 0.32, 0.08, 0, 0.68, 0.94, mats.brushedMetal);
    addBox(2.12, 1.15, 1.9, 0, 1.525, 0, mats.matteShell);
    addBox(2.16, 0.26, 1.92, 0, 2.24, 0, mats.secondaryShell);
    addBox(0.68, 0.34, 0.14, 0.68, 2.28, 0.98, mats.accentCyan);
  } else if (type === 'network') {
    addBox(2.4, 1.25, 1.85, 0, 0.625, 0, mats.matteShell);
    addBox(2.44, 0.12, 1.88, 0, 1.28, 0, mats.brushedMetal);
    addBox(0.55, 0.05, 0.04, 0, 0.96, 0.93, mats.accentGreen);
    // Ethernet rear tower indicator
    addBox(0.32, 0.32, 0.16, -0.82, 0.42, -0.96, mats.accentBlue);
    addBox(1.75, 0.08, 0.8, 0, 0.84, 0.88, mats.secondaryShell);
  } else if (type === 'usb') {
    addBox(2.0, 0.92, 1.55, 0, 0.46, 0, mats.secondaryShell);
    addBox(1.92, 0.38, 1.48, 0, 1.08, -0.02, mats.matteShell);
    addBox(0.35, 0.28, 0.35, -1.08, 0.38, -0.25, mats.brushedMetal);
    addBox(0.45, 0.04, 0.04, -1.08, 0.56, -0.25, mats.accentBlue);
    addBox(1.4, 0.06, 0.58, 0, 0.2, 0.88, mats.paperStack);
  } else {
    // Portable wireless slim bar unit
    addBox(2.5, 0.36, 0.92, 0, 0.18, 0, mats.matteShell);
    addBox(2.44, 0.05, 0.88, 0, 0.385, 0, mats.brushedMetal);
    addBox(1.72, 0.04, 0.04, 0, 0.36, 0.47, mats.accentCyan);
    const ant = new THREE.Mesh(t(new THREE.CylinderGeometry(0.02, 0.025, 0.42, 12)), mats.accentCyan);
    ant.position.set(1.08, 0.58, -0.32);
    g.add(ant);
    addBox(1.55, 0.02, 0.9, 0, 0.22, 0.72, mats.paperStack);
  }

  return {
    group: g,
    dispose: () => {
      geos.forEach((geo) => geo.dispose());
    },
  };
}
