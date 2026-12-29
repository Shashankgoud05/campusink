import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createCampusMaterials } from '../materials/campusMaterials';
import { buildPrinterArchetype } from '../models/printerModel';
import { detectSoftwareGl, scheduleAfterDraw } from '../../utils/webgl';
import type { PrinterArchetype } from '../../types';

export class ShowroomScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private mats: ReturnType<typeof createCampusMaterials>;
  private activeModel: { group: THREE.Group; dispose: () => void } | null = null;
  private holder = new THREE.Group();
  private envTexture: THREE.Texture;
  private pmrem: THREE.PMREMGenerator;
  private isSoftwareGl: boolean;
  private disposed = false;
  private frameId = 0;
  private timerId = 0;
  private lastTime = performance.now();
  private targetScale = 1;
  private dragging = false;
  private lastX = 0;
  private rotY = 0.6;
  private targetRotY = 0.6;

  constructor(container: HTMLElement, initialType: PrinterArchetype = 'laser') {
    this.container = container;
    this.isSoftwareGl = detectSoftwareGl();

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: true,
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 40);
    this.camera.position.set(0, 2.15, 5.4);
    this.camera.lookAt(0, 0.72, 0);

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTexture;

    const hemi = new THREE.HemisphereLight('#ffffff', '#d8e4dc', 1.15);
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight('#fffaf2', 2.0);
    key.position.set(5, 6, 5);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight('#2563eb', 1.05);
    rim.position.set(-4, 3, -4);
    this.scene.add(rim);

    this.mats = createCampusMaterials(
      this.isSoftwareGl,
      this.renderer.capabilities.getMaxAnisotropy()
    );

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(2.05, 2.2, 0.12, 48),
      this.mats.pedestalTop
    );
    disc.position.y = -0.06;
    this.scene.add(disc);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.06, 0.02, 10, 64),
      this.mats.accentBlue
    );
    ring.rotation.x = Math.PI / 2;
    this.scene.add(ring);

    this.scene.add(this.holder);
    this.setModel(initialType);

    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);

    this.loop();
  }

  public setModel(type: PrinterArchetype) {
    if (this.activeModel) {
      this.holder.remove(this.activeModel.group);
      this.activeModel.dispose();
    }
    this.activeModel = buildPrinterArchetype(type, this.mats);
    this.holder.add(this.activeModel.group);
    this.holder.scale.setScalar(0.84);
    this.targetScale = 1.0;
  }

  private onDown = (e: PointerEvent) => {
    this.dragging = true;
    this.lastX = e.clientX;
  };

  private onMove = (e: PointerEvent) => {
    if (!this.dragging) return;
    this.targetRotY += (e.clientX - this.lastX) * 0.01;
    this.lastX = e.clientX;
  };

  private onUp = () => {
    this.dragging = false;
  };

  private handleResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || 640;
    const h = this.container.clientHeight || 420;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private loop = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (!this.dragging) {
      this.targetRotY += dt * 0.28;
    }
    this.rotY = THREE.MathUtils.damp(this.rotY, this.targetRotY, 6, dt);
    this.holder.rotation.y = this.rotY;

    const s = THREE.MathUtils.damp(this.holder.scale.x, this.targetScale, 8, dt);
    this.holder.scale.setScalar(s);

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      scheduleAfterDraw(this.renderer, this.loop, (id) => {
        this.timerId = id;
      });
    } else {
      this.frameId = requestAnimationFrame(this.loop);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.timerId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    if (this.activeModel) this.activeModel.dispose();
    this.mats.dispose();
    this.envTexture.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
