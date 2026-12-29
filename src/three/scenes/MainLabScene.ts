import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { createCampusMaterials } from '../materials/campusMaterials';
import { buildFlagshipPrinter } from '../models/printerModel';
import { buildLaptopRig, buildSmartphoneRig } from '../models/devices';
import {
  createScanBeamMaterial,
  createSignalWaveMaterial,
  createStageHaloMaterial,
} from '../shaders/effects';
import { EXPLODED_COMPONENTS } from '../../config/siteData';
import { detectSoftwareGl, scheduleAfterDraw } from '../../utils/webgl';
import { drawQrToCanvas } from '../../utils/qrTexture';
import type { GraphicsMode, StorySceneId } from '../../types';

export interface HotspotProjection {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface MainLabCallbacks {
  onHotspotsUpdate?: (hotspots: HotspotProjection[]) => void;
  onSelectPart?: (partId: string) => void;
  onPrintComplete?: () => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

// Pre-allocated math helpers — zero GC inside render loop
const _tmpVec = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0.4, 0.75, 0);
const _packetPos = new THREE.Vector3();
const _dummy = new THREE.Object3D();

const SCENE_PRESETS: Record<
  StorySceneId,
  { pos: [number, number, number]; look: [number, number, number]; explode: number }
> = {
  hero: { pos: [3.6, 2.35, 5.7], look: [-0.85, 0.72, 0.1], explode: 0 },
  connect: { pos: [-4.2, 2.05, 4.1], look: [-1.45, 0.62, -0.8], explode: 0 },
  generate: { pos: [-2.1, 1.55, 1.9], look: [-2.1, 0.92, -1.65], explode: 0 },
  scan: { pos: [1.55, 1.45, 2.75], look: [0.65, 0.92, -0.55], explode: 0 },
  upload: { pos: [3.4, 1.95, 4.0], look: [1.55, 1.05, 0.25], explode: 0 },
  customize: { pos: [2.2, 1.85, 4.8], look: [0.15, 0.95, 0.25], explode: 0.12 },
  print: { pos: [1.15, 1.38, 3.05], look: [0.0, 0.76, 0.62], explode: 0 },
  reset: { pos: [0.0, 3.1, 6.2], look: [0.0, 0.65, 0.0], explode: 0 },
  exploded: { pos: [4.6, 2.85, 5.5], look: [0.0, 0.75, 0.0], explode: 1 },
};

export class MainLabScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private mats: ReturnType<typeof createCampusMaterials>;
  private printer: ReturnType<typeof buildFlagshipPrinter>;
  private laptop: ReturnType<typeof buildLaptopRig>;
  private phone: ReturnType<typeof buildSmartphoneRig>;
  private qrPlane: THREE.Mesh;
  private qrCanvas: HTMLCanvasElement;
  private qrTex: THREE.CanvasTexture;
  private scanBeam: THREE.Mesh;
  private scanMat: THREE.ShaderMaterial;
  private waveMat: THREE.ShaderMaterial;
  private haloMat: THREE.ShaderMaterial;
  private particles: THREE.Points;
  private floatingDocs: THREE.Mesh[] = [];
  private packetMesh: THREE.InstancedMesh;
  private curvePhoneToLaptop: THREE.CatmullRomCurve3;
  private curveLaptopToPrinter: THREE.CatmullRomCurve3;
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private callbacks: MainLabCallbacks;

  private isSoftwareGl: boolean;
  private graphicsMode: GraphicsMode = 'cinematic';
  private activeScene: StorySceneId = 'hero';
  private manualExplode: number | null = null;
  private selectedPartId: string | null = null;
  private reducedMotion = false;

  // Interactive drag orbit offset
  private isDragging = false;
  private dragYaw = 0;
  private dragPitch = 0;
  private targetDragYaw = 0;
  private targetDragPitch = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private hoverParallaxX = 0;
  private hoverParallaxY = 0;

  // Live print demonstration trigger
  private isPrintingDemo = false;
  private printDemoProgress = 0.68;

  private frameId = 0;
  private timerId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private elapsed = 0;
  private lastHotspotPush = 0;

  private envTexture: THREE.Texture | null = null;
  private pmrem: THREE.PMREMGenerator | null = null;

  constructor(container: HTMLElement, callbacks: MainLabCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.applyPixelRatio();

    container.appendChild(this.renderer.domElement);

    // WebGL context safety handlers
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#EFF4F1');
    this.scene.fog = new THREE.FogExp2('#EFF4F1', 0.048);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    this.camera.position.set(3.6, 2.35, 5.7);

    // Studio RoomEnvironment reflection map (all devices)
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTexture;

    // Bright architectural studio 3-point lighting rig
    const hemi = new THREE.HemisphereLight('#ffffff', '#d8e4dc', 1.15);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fffaf2', 2.0);
    keyLight.position.set(5.5, 8.2, 6.2);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#a7f3d0', 1.1);
    rimLight.position.set(-5.2, 3.8, -5.0);
    this.scene.add(rimLight);

    const emeraldFill = new THREE.PointLight('#2563eb', 3.2, 16, 2);
    emeraldFill.position.set(3.6, 2.4, -2.5);
    this.scene.add(emeraldFill);

    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight('#dbeafe', 2.8, 5, 2.5);
      softbox.position.set(-2.5, 5.2, 2.8);
      softbox.lookAt(0, 0.8, 0);
      this.scene.add(softbox);
    }

    // Materials library
    this.mats = createCampusMaterials(
      this.isSoftwareGl,
      this.renderer.capabilities.getMaxAnisotropy()
    );

    // Architectural studio floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(54, 54), this.mats.labFloor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.18;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Grounded metallic showcase pedestal under printer
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(2.85, 3.05, 0.18, 48),
      this.mats.pedestalTop
    );
    pedestal.position.set(0, -0.09, 0);
    pedestal.receiveShadow = true;
    this.scene.add(pedestal);

    const pedestalRim = new THREE.Mesh(
      new THREE.TorusGeometry(2.88, 0.025, 12, 64),
      this.mats.accentCyan
    );
    pedestalRim.rotation.x = Math.PI / 2;
    pedestalRim.position.y = -0.01;
    this.scene.add(pedestalRim);

    // Subtle shader stage halo
    this.haloMat = createStageHaloMaterial();
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), this.haloMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = -0.165;
    this.scene.add(halo);

    // Contact shadow plane directly beneath printer
    const contactMat = new THREE.MeshBasicMaterial({
      map: this.mats.contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.6,
    });
    const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.2), contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.008;
    this.scene.add(contactShadow);

    // Wireless signal wave ring beneath station
    this.waveMat = createSignalWaveMaterial('#0B27E5');
    const waveRing = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 6.0), this.waveMat);
    waveRing.rotation.x = -Math.PI / 2;
    waveRing.position.set(0.4, 0.02, 0);
    this.scene.add(waveRing);

    // Hero flagship printer
    this.printer = buildFlagshipPrinter(this.mats);
    this.scene.add(this.printer.root);

    // Laptop positioned behind-left
    const initialQr = 'https://campusink.app/demo/session-A7F9';
    this.laptop = buildLaptopRig(this.mats, initialQr);
    this.laptop.root.position.set(-2.35, 0.0, -1.65);
    this.laptop.root.rotation.y = 0.56;
    this.scene.add(this.laptop.root);

    // Smartphone floating gently to the right
    this.phone = buildSmartphoneRig(this.mats);
    this.phone.root.position.set(2.55, 1.15, 0.45);
    this.phone.root.rotation.set(-0.08, -0.58, 0.05);
    this.scene.add(this.phone.root);

    // Braided USB cable linking laptop port to printer left USB port
    const usbCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.55, 0.46, -0.45),
      new THREE.Vector3(-1.85, 0.06, -0.68),
      new THREE.Vector3(-1.68, 0.03, -1.18),
      new THREE.Vector3(-1.26, 0.05, -1.45),
    ]);
    const usbCable = new THREE.Mesh(
      new THREE.TubeGeometry(usbCurve, 32, 0.028, 8, false),
      this.mats.darkSteel
    );
    usbCable.castShadow = true;
    this.scene.add(usbCable);

    // Subtle emerald data stream guide curves
    this.curvePhoneToLaptop = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.35, 1.25, 0.45),
      new THREE.Vector3(0.45, 2.28, -0.25),
      new THREE.Vector3(-2.05, 1.15, -1.35),
    ]);
    this.curveLaptopToPrinter = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.85, 0.85, -1.1),
      new THREE.Vector3(-0.95, 1.25, -0.55),
      new THREE.Vector3(0.0, 0.96, -0.15),
    ]);

    const streamMat = new THREE.MeshBasicMaterial({
      color: '#0B27E5',
      transparent: true,
      opacity: 0.28,
    });
    const streamA = new THREE.Mesh(
      new THREE.TubeGeometry(this.curvePhoneToLaptop, 40, 0.011, 6, false),
      streamMat
    );
    const streamB = new THREE.Mesh(
      new THREE.TubeGeometry(this.curveLaptopToPrinter, 32, 0.011, 6, false),
      streamMat
    );
    this.scene.add(streamA, streamB);

    // Instanced data packets moving along curves
    const packetCount = 24;
    const packetGeo = new THREE.BoxGeometry(0.065, 0.065, 0.14);
    const packetMat = new THREE.MeshBasicMaterial({ color: '#0B27E5' });
    this.packetMesh = new THREE.InstancedMesh(packetGeo, packetMat, packetCount);
    this.packetMesh.frustumCulled = false;
    this.scene.add(this.packetMesh);

    // Floating QR monolith + scanning laser beam
    this.qrCanvas = document.createElement('canvas');
    this.qrCanvas.width = 256;
    this.qrCanvas.height = 256;
    drawQrToCanvas(this.qrCanvas, initialQr, { fg: '#070E2E', bg: '#FFFFFF', accent: '#0B27E5' });
    this.qrTex = new THREE.CanvasTexture(this.qrCanvas);
    this.qrTex.colorSpace = THREE.SRGBColorSpace;
    const qrMat = new THREE.MeshStandardMaterial({
      map: this.qrTex,
      roughness: 0.2,
      metalness: 0.05,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
    });
    this.qrPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), qrMat);
    this.qrPlane.position.set(-0.95, 1.55, -0.78);
    this.qrPlane.rotation.y = 0.38;
    this.scene.add(this.qrPlane);

    this.scanMat = createScanBeamMaterial();
    this.scanBeam = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.04), this.scanMat);
    this.scanBeam.position.copy(this.qrPlane.position);
    this.scanBeam.position.z += 0.025;
    this.scanBeam.rotation.copy(this.qrPlane.rotation);
    this.scene.add(this.scanBeam);

    // Floating document sheets around smartphone
    const docColors = ['#0B27E5', '#2563EB', '#07199C'];
    const docGeo = new THREE.BoxGeometry(0.56, 0.74, 0.018);
    docColors.forEach((col, i) => {
      const m = new THREE.Mesh(
        docGeo,
        new THREE.MeshStandardMaterial({
          color: '#FFFFFF',
          emissive: col,
          emissiveIntensity: 0.06,
          roughness: 0.55,
          metalness: 0.02,
        })
      );
      m.position.set(2.85 + Math.cos(i * 2.1) * 0.75, 1.05 + i * 0.28, -0.35 + i * 0.45);
      m.rotation.set(-0.15, -0.45 + i * 0.3, (i - 1) * 0.14);
      m.castShadow = true;
      this.floatingDocs.push(m);
      this.scene.add(m);
    });

    // Subtle ambient emerald particle field
    const pCount = this.isSoftwareGl ? 100 : 220;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 20;
      pPos[i * 3 + 1] = Math.random() * 8 - 0.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: '#0B27E5',
      size: 0.045,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    this.particles = new THREE.Points(pGeo, pMat);
    this.scene.add(this.particles);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('click', this.handleClick);

    this.loop();
  }

  private applyPixelRatio() {
    if (this.isSoftwareGl || this.graphicsMode === 'performance') {
      this.renderer.setPixelRatio(1);
    } else if (this.graphicsMode === 'balanced') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }
  }

  public setGraphicsMode(mode: GraphicsMode) {
    this.graphicsMode = mode;
    this.applyPixelRatio();
    this.particles.visible = mode !== 'performance';
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && mode !== 'performance';
  }

  public setReducedMotion(val: boolean) {
    this.reducedMotion = val;
  }

  public setScene(sceneId: StorySceneId) {
    this.activeScene = sceneId;
    if (sceneId === 'scan') {
      this.phone.updateScreen('scan');
      this.printer.setStatusColor(0x2563eb);
    } else if (sceneId === 'upload') {
      this.phone.updateScreen('upload');
      this.printer.setStatusColor(0x0b27e5);
    } else if (sceneId === 'print') {
      this.phone.updateScreen('printing');
      this.printer.setStatusColor(0x059669);
    } else if (sceneId === 'reset') {
      this.phone.updateScreen('ready');
      this.printer.setStatusColor(0x07199c);
    } else {
      this.phone.updateScreen('ready');
      this.printer.setStatusColor(0x0b27e5);
    }
  }

  public setManualExplode(value: number | null) {
    this.manualExplode = value;
  }

  public setSelectedPart(partId: string | null) {
    this.selectedPartId = partId;
    this.printer.highlightPart(partId);
  }

  public updateQrCode(codeValue: string, countdown = '04:59') {
    drawQrToCanvas(this.qrCanvas, codeValue, { fg: '#070E2E', bg: '#FFFFFF', accent: '#0B27E5' });
    this.qrTex.needsUpdate = true;
    this.laptop.updateScreen(codeValue, 'Connected · USB', countdown);
  }

  public triggerPrintDemo() {
    this.isPrintingDemo = true;
    this.printDemoProgress = 0;
    this.printer.setStatusColor(0x2563eb);
    this.phone.updateScreen('printing');
  }

  public setPointerInteractive(active: boolean) {
    this.renderer.domElement.style.pointerEvents = active ? 'auto' : 'none';
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.timerId);
    this.callbacks.onContextLost?.();
  };

  private handleContextRestored = () => {
    this.callbacks.onContextRestored?.();
    this.lastTime = performance.now();
    this.loop();
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.applyPixelRatio();
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.isDragging = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private handlePointerMove = (e: PointerEvent) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    this.hoverParallaxX = nx;
    this.hoverParallaxY = ny;

    if (this.isDragging) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.targetDragYaw -= dx * 0.0065;
      this.targetDragPitch = THREE.MathUtils.clamp(this.targetDragPitch + dy * 0.004, -0.35, 0.45);
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }
  };

  private handlePointerUp = () => {
    this.isDragging = false;
  };

  private handleClick = (e: MouseEvent) => {
    if (this.activeScene !== 'exploded') return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.printer.root.children, true);
    const hit = hits.find((h) => h.object.userData.partId);
    if (hit && hit.object.userData.partId) {
      const pid = String(hit.object.userData.partId);
      this.setSelectedPart(pid);
      this.callbacks.onSelectPart?.(pid);
    }
  };

  private loop = () => {
    if (this.disposed) return;

    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const speed = this.reducedMotion ? 0.15 : 1.0;
    this.elapsed += dt * speed;

    // Smooth camera preset interpolation
    const preset = SCENE_PRESETS[this.activeScene];
    this.dragYaw = THREE.MathUtils.damp(this.dragYaw, this.targetDragYaw, 5.5, dt);
    this.dragPitch = THREE.MathUtils.damp(this.dragPitch, this.targetDragPitch, 5.5, dt);

    // Subtle idle rotation on hero drag
    if (!this.isDragging && this.activeScene === 'hero') {
      this.targetDragYaw = THREE.MathUtils.damp(this.targetDragYaw, 0, 1.2, dt);
      this.targetDragPitch = THREE.MathUtils.damp(this.targetDragPitch, 0, 1.2, dt);
    }

    const yaw = this.dragYaw + this.hoverParallaxX * (this.reducedMotion ? 0 : 0.14);
    const pitch = this.dragPitch + this.hoverParallaxY * (this.reducedMotion ? 0 : 0.08);

    _targetCamPos.set(preset.pos[0], preset.pos[1], preset.pos[2]);
    _targetLookAt.set(preset.look[0], preset.look[1], preset.look[2]);

    // Rotate camera target slightly around look point when user drags
    const offset = _tmpVec.copy(_targetCamPos).sub(_targetLookAt);
    offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
    offset.y += pitch * 1.45;
    _targetCamPos.copy(_targetLookAt).add(offset);

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _targetCamPos.x, 4.2, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _targetCamPos.y, 4.2, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _targetCamPos.z, 4.2, dt);

    _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, _targetLookAt.x, 4.6, dt);
    _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, _targetLookAt.y, 4.6, dt);
    _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, _targetLookAt.z, 4.6, dt);
    this.camera.lookAt(_currentLookAt);

    // Exploded view interpolation
    const explodeTarget = this.manualExplode !== null ? this.manualExplode : preset.explode;
    this.printer.setExplode(explodeTarget, dt);

    // Live print mechanical animation
    if (this.isPrintingDemo) {
      this.printDemoProgress += dt * 0.34;
      this.printer.rollers.forEach((r) => {
        r.rotation.x += dt * 5.2;
      });
      this.printer.carriage.position.x = Math.sin(this.elapsed * 9.5) * 0.85;
      if (this.printDemoProgress >= 1.0) {
        this.printDemoProgress = 1.0;
        this.isPrintingDemo = false;
        this.phone.updateScreen('ready');
        this.printer.setStatusColor(0x0b27e5);
        this.callbacks.onPrintComplete?.();
      }
      this.printer.setPrintProgress(this.printDemoProgress);
    } else if (this.activeScene === 'print') {
      const cycle = (this.elapsed * 0.28) % 1;
      this.printer.setPrintProgress(cycle);
      this.printer.rollers.forEach((r) => {
        r.rotation.x += dt * 3.8;
      });
      this.printer.carriage.position.x = Math.sin(this.elapsed * 7.5) * 0.82;
    } else {
      this.printer.carriage.position.x = THREE.MathUtils.damp(
        this.printer.carriage.position.x,
        Math.sin(this.elapsed * 1.1) * 0.28,
        3.0,
        dt
      );
      this.printer.rollers.forEach((r) => {
        r.rotation.x += dt * 0.25;
      });
    }

    // Floating smartphone subtle hover
    this.phone.root.position.y = 1.15 + Math.sin(this.elapsed * 1.4) * 0.08;
    this.phone.root.rotation.z = 0.04 + Math.sin(this.elapsed * 0.9) * 0.025;

    // Floating documents drift
    this.floatingDocs.forEach((doc, idx) => {
      const activeLift = this.activeScene === 'upload' ? 0.35 : 0;
      doc.position.y = 1.05 + idx * 0.28 + activeLift + Math.sin(this.elapsed * 1.3 + idx * 1.4) * 0.09;
      doc.rotation.y = -0.45 + idx * 0.3 + Math.sin(this.elapsed * 0.6 + idx) * 0.14;
      doc.visible = this.activeScene !== 'exploded';
    });

    // QR monolith & scan laser shader uniforms
    const showQr = this.activeScene === 'generate' || this.activeScene === 'scan' || this.activeScene === 'hero';
    this.qrPlane.visible = showQr;
    this.scanBeam.visible = showQr && this.activeScene !== 'hero';
    this.qrPlane.position.y = 1.55 + Math.sin(this.elapsed * 1.2) * 0.05;
    this.scanBeam.position.y = this.qrPlane.position.y;
    this.scanMat.uniforms.uTime.value = this.elapsed;
    this.waveMat.uniforms.uTime.value = this.elapsed;
    this.haloMat.uniforms.uTime.value = this.elapsed;

    // Instanced data packets flowing between smartphone, laptop, and printer
    const count = this.packetMesh.count;
    for (let i = 0; i < count; i++) {
      const t = (this.elapsed * 0.26 + i / count) % 1;
      const onFirst = i < count / 2;
      if (onFirst) {
        this.curvePhoneToLaptop.getPointAt(t, _packetPos);
      } else {
        this.curveLaptopToPrinter.getPointAt(t, _packetPos);
      }
      _dummy.position.copy(_packetPos);
      _dummy.rotation.set(this.elapsed * 1.2 + i, this.elapsed * 0.8 + i, 0);
      const s = 0.65 + Math.sin(t * Math.PI) * 0.65;
      _dummy.scale.setScalar(s);
      _dummy.updateMatrix();
      this.packetMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.packetMesh.instanceMatrix.needsUpdate = true;

    // Subtle ambient particle drift
    this.particles.rotation.y = this.elapsed * 0.025;

    this.renderer.render(this.scene, this.camera);

    // Emit 2D hotspot projections during exploded inspection
    if (this.callbacks.onHotspotsUpdate && now - this.lastHotspotPush > 45) {
      this.lastHotspotPush = now;
      if (explodeTarget > 0.35) {
        const w = this.container.clientWidth || window.innerWidth;
        const h = this.container.clientHeight || window.innerHeight;
        const projections: HotspotProjection[] = EXPLODED_COMPONENTS.map((comp) => {
          const rigPart = this.printer.parts.find((p) => p.id === comp.id);
          if (rigPart) {
            _tmpVec.set(
              comp.localAnchor[0] * 0.3 + rigPart.group.position.x + rigPart.explodeOffset.x * 0.25,
              comp.localAnchor[1] * 0.6 + rigPart.group.position.y,
              comp.localAnchor[2] * 0.3 + rigPart.group.position.z + rigPart.explodeOffset.z * 0.25
            );
          } else {
            _tmpVec.set(comp.localAnchor[0], comp.localAnchor[1], comp.localAnchor[2]);
          }
          _tmpVec.project(this.camera);
          const visible = _tmpVec.z < 1 && _tmpVec.z > -1;
          return {
            id: comp.id,
            x: ((_tmpVec.x + 1) / 2) * w,
            y: ((-_tmpVec.y + 1) / 2) * h,
            visible,
          };
        });
        this.callbacks.onHotspotsUpdate(projections);
      }
    }

    if (this.isSoftwareGl) {
      scheduleAfterDraw(this.renderer, this.loop, (id) => {
        this.timerId = id;
      });
    } else {
      this.frameId = requestAnimationFrame(this.loop);
    }
  };

  public getSelectedPart(): string | null {
    return this.selectedPartId;
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.timerId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('click', this.handleClick);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.printer.dispose();
    this.laptop.dispose();
    this.phone.dispose();
    this.qrTex.dispose();
    this.scanMat.dispose();
    this.waveMat.dispose();
    this.haloMat.dispose();
    this.mats.dispose();
    if (this.envTexture) this.envTexture.dispose();
    if (this.pmrem) this.pmrem.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
