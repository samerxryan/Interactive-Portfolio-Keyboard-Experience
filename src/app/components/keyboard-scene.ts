import {isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import type {TechKeyConfig} from '../data/portfolio.config';
import {
  createContactShadowTexture,
  createKeycapTexture,
  createStarSpriteTexture,
} from '../three/keycap-textures';
import {
  createKeycapTopGeometry,
  createKeyboardBaseGeometry,
  createKeyboardFrameGeometry,
  createSculptedKeycapGeometry,
} from '../three/keyboard-geometry';

interface KeyMeshRecord {
  config: TechKeyConfig;
  pivot: THREE.Group;
  hitMesh: THREE.Mesh;
  pressAmount: number;
  targetPress: number;
  waveOffset: number;
  baseY: number;
}

interface Pose {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  opacity: number;
  waveStrength: number;
}

// Pre-allocated scratch helpers outside the render loop to prevent GC spikes
const _pointerNdc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _targetPose: Pose = {
  x: 0,
  y: 0,
  z: 0,
  rotX: 0,
  rotY: 0,
  rotZ: 0,
  scale: 1,
  opacity: 1,
  waveStrength: 0,
};

function lerpPose(a: Pose, b: Pose, t: number, out: Pose): Pose {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  out.x = THREE.MathUtils.lerp(a.x, b.x, c);
  out.y = THREE.MathUtils.lerp(a.y, b.y, c);
  out.z = THREE.MathUtils.lerp(a.z, b.z, c);
  out.rotX = THREE.MathUtils.lerp(a.rotX, b.rotX, c);
  out.rotY = THREE.MathUtils.lerp(a.rotY, b.rotY, c);
  out.rotZ = THREE.MathUtils.lerp(a.rotZ, b.rotZ, c);
  out.scale = THREE.MathUtils.lerp(a.scale, b.scale, c);
  out.opacity = THREE.MathUtils.lerp(a.opacity, b.opacity, c);
  out.waveStrength = THREE.MathUtils.lerp(a.waveStrength, b.waveStrength, c);
  return out;
}

@Component({
  selector: 'app-keyboard-scene',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="fixed inset-0 z-0 overflow-hidden transition-colors duration-300"
      [class.pointer-events-none]="!interactive()"
      [style.background]="isDark() ? darkBackdrop : lightBackdrop"
      [attr.data-asset-slot]="assetSlot()"
    >
      <!-- Isolated WebGL mount container -->
      <div
        #canvasHost
        class="w-full h-full"
        [class.opacity-0]="webglFailed()"
        aria-hidden="true"
      ></div>

      <!-- Graceful CSS 3D fallback when WebGL is unavailable -->
      @if (webglFailed()) {
        <div
          class="absolute inset-0 flex items-center justify-center css-fallback-stage"
          [style.opacity]="fallbackOpacity()"
          [style.transform]="fallbackTransform()"
        >
          <div
            class="css-fallback-keyboard grid grid-cols-6 gap-2.5 p-4 rounded-2xl border shadow-2xl"
            [class]="isDark() ? 'bg-slate-900/95 border-slate-700/70' : 'bg-slate-800/95 border-slate-600/70'"
          >
            @for (key of keys(); track key.id) {
              <button
                type="button"
                class="w-11 h-11 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-xs sm:text-sm font-black tracking-tight shadow-md transition-transform duration-150 hover:translate-y-1 active:translate-y-1.5"
                [style.background-color]="key.color"
                [style.color]="key.accentText"
                [attr.aria-label]="key.name"
                (mouseenter)="selectFallbackKey(key)"
                (focus)="selectFallbackKey(key)"
                (click)="selectFallbackKey(key)"
                (mouseleave)="selectFallbackKey(null)"
              >
                {{ key.shortLabel }}
              </button>
            }
          </div>
        </div>
      }

      <!-- Subtle radial atmospheric vignette for depth -->
      <div
        class="pointer-events-none absolute inset-0"
        [style.background]="isDark() ? darkVignette : lightVignette"
      ></div>
    </div>
  `,
})
export class KeyboardScene implements OnDestroy {
  readonly keys = input.required<TechKeyConfig[]>();
  readonly scrollProgress = input<number>(0);
  readonly isDark = input<boolean>(true);
  readonly interactive = input<boolean>(false);
  readonly reducedMotion = input<boolean>(false);
  readonly assetSlot = input<string>('keyboard-hero');

  readonly activeKeyChange = output<TechKeyConfig | null>();

  protected readonly webglFailed = signal(false);
  protected readonly darkBackdrop =
    'radial-gradient(ellipse 85% 70% at 55% 32%, #0c1428 0%, #050814 55%, #02040a 100%)';
  protected readonly lightBackdrop =
    'radial-gradient(ellipse 85% 70% at 55% 30%, #f8fafc 0%, #e7eef7 55%, #d6e1ee 100%)';
  protected readonly darkVignette =
    'radial-gradient(circle at 50% 45%, transparent 45%, rgba(2, 4, 10, 0.55) 100%)';
  protected readonly lightVignette =
    'radial-gradient(circle at 50% 45%, transparent 50%, rgba(15, 23, 42, 0.08) 100%)';

  private readonly canvasHost = viewChild.required<ElementRef<HTMLDivElement>>('canvasHost');
  private readonly platformId = inject(PLATFORM_ID);

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private keyboardRoot: THREE.Group | null = null;
  private stars: THREE.Points | null = null;
  private starsMaterial: THREE.PointsMaterial | null = null;
  private contactShadow: THREE.Mesh | null = null;
  private rimLight: THREE.DirectionalLight | null = null;
  private keyRecords: KeyMeshRecord[] = [];
  private hitMeshes: THREE.Mesh[] = [];
  private hoveredId: string | null = null;
  private pressedTimers = new Map<string, number>();

  private pointerX = 0;
  private pointerY = 0;
  private smoothPointerX = 0;
  private smoothPointerY = 0;
  private smoothProgress = 0;
  private isSoftwareGl = false;
  private isContextLost = false;
  private frameId = 0;
  private lastTimestamp = 0;
  private startTimestamp = 0;
  private viewportWidth = 1440;
  private viewportHeight = 900;
  private currentOpacity = 1;
  private lastEmitId: string | null = null;
  private disposed = false;

  private cleanupFns: (() => void)[] = [];

  constructor() {
    effect(() => {
      const dark = this.isDark();
      this.applyThemeLighting(dark);
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.initScene();
    });
  }

  protected fallbackOpacity(): number {
    const p = this.scrollProgress();
    if (p > 0.36 && p < 0.8) return 0.24;
    return 0.95;
  }

  protected fallbackTransform(): string {
    const p = this.scrollProgress();
    if (p < 0.2) return 'translate(18vw, 2vh) scale(1)';
    if (p < 0.4) return 'translate(0, 6vh) scale(0.95)';
    if (p < 0.8) return 'translate(0, 12vh) scale(0.86)';
    return 'translate(18vw, 8vh) scale(0.9)';
  }

  protected selectFallbackKey(key: TechKeyConfig | null): void {
    this.activeKeyChange.emit(key);
  }

  triggerKeyPress(techId: string): void {
    const rec = this.keyRecords.find((r) => r.config.id === techId);
    if (!rec) return;
    this.pressedTimers.set(techId, performance.now() + 260);
    rec.targetPress = 1;
    this.emitActiveKey(rec.config);
  }

  private initScene(): void {
    const host = this.canvasHost().nativeElement;
    this.viewportWidth = window.innerWidth;
    this.viewportHeight = window.innerHeight;

    // Detect software WebGL strictly for rendering cost (pixel ratio, shadows, pacing)
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) {
        this.webglFailed.set(true);
        return;
      }
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      this.isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      this.webglFailed.set(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      this.webglFailed.set(true);
      return;
    }

    this.renderer = renderer;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(this.viewportWidth, this.viewportHeight);
    renderer.shadowMap.enabled = !this.isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      this.isContextLost = true;
    };
    const onContextRestored = () => {
      this.isContextLost = false;
      this.scheduleNextFrame();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    this.scene = scene;

    // Procedural studio environment reflection for anodized tray and chamfered key edges
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      36,
      this.viewportWidth / Math.max(1, this.viewportHeight),
      0.1,
      100,
    );
    camera.position.set(0, 1.4, 15.8);
    camera.lookAt(0, 0, 0);
    this.camera = camera;

    // Balanced 3-point lighting rig with cool/warm contrast
    const hemi = new THREE.HemisphereLight(0xcce0ff, 0x0b1020, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.2);
    keyLight.position.set(7.5, 11.5, 9.0);
    if (!this.isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 30;
      keyLight.shadow.camera.left = -7;
      keyLight.shadow.camera.right = 7;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -7;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.85);
    fillLight.position.set(-9, 4, 6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x818cf8, 1.1);
    rimLight.position.set(-4, 6, -9);
    scene.add(rimLight);
    this.rimLight = rimLight;

    // Build starfield
    this.buildStarfield(scene);

    // Build composite 3D keyboard
    this.buildKeyboard(scene, renderer.capabilities.getMaxAnisotropy());

    // Apply initial theme
    this.applyThemeLighting(this.isDark());

    if (!this.isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Bind events
    const onResize = () => this.handleResize();
    const onPointerMove = (e: PointerEvent) => this.handlePointerMove(e);
    const onPointerDown = (e: PointerEvent) => this.handlePointerDown(e);
    const onKeyDown = (e: KeyboardEvent) => this.handleKeyDown(e);

    window.addEventListener('resize', onResize, {passive: true});
    window.addEventListener('pointermove', onPointerMove, {passive: true});
    window.addEventListener('pointerdown', onPointerDown, {passive: true});
    window.addEventListener('keydown', onKeyDown);

    this.cleanupFns.push(
      () => renderer.domElement.removeEventListener('webglcontextlost', onContextLost),
      () => renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored),
      () => window.removeEventListener('resize', onResize),
      () => window.removeEventListener('pointermove', onPointerMove),
      () => window.removeEventListener('pointerdown', onPointerDown),
      () => window.removeEventListener('keydown', onKeyDown),
    );

    this.startTimestamp = performance.now();
    this.lastTimestamp = this.startTimestamp;
    this.smoothProgress = this.scrollProgress();
    this.renderFrame(this.startTimestamp);
    this.scheduleNextFrame();
  }

  private buildStarfield(scene: THREE.Scene): void {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 2] = -6 - Math.random() * 24;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.16,
      sizeAttenuation: true,
      map: createStarSpriteTexture(),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      color: 0xdbeafe,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    this.stars = points;
    this.starsMaterial = mat;
  }

  private buildKeyboard(scene: THREE.Scene, maxAnisotropy: number): void {
    const root = new THREE.Group();
    this.keyboardRoot = root;
    scene.add(root);

    const cols = 6;
    const rows = 4;
    const pitch = 1.24;
    const boardWidth = cols * pitch + 0.92;
    const boardDepth = rows * pitch + 0.92;

    // 1. Matte anodized aluminum outer bezel frame
    const frameMat = new THREE.MeshPhysicalMaterial({
      color: 0x151821,
      roughness: 0.42,
      metalness: 0.72,
      clearcoat: 0.18,
      clearcoatRoughness: 0.45,
    });
    const frameMesh = new THREE.Mesh(
      createKeyboardFrameGeometry(boardWidth, boardDepth, 0.78, 0.62, 0.48),
      frameMat,
    );
    frameMesh.position.y = 0.08;
    frameMesh.receiveShadow = true;
    frameMesh.castShadow = !this.isSoftwareGl;
    root.add(frameMesh);

    // 2. Recessed darker switch plate / base
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x0b0e14,
      roughness: 0.72,
      metalness: 0.25,
    });
    const baseMesh = new THREE.Mesh(
      createKeyboardBaseGeometry(boardWidth - 0.12, boardDepth - 0.12, 0.46, 0.56),
      baseMat,
    );
    baseMesh.position.y = -0.02;
    baseMesh.receiveShadow = true;
    root.add(baseMesh);

    // 3. Subtle brushed metallic accent feet underneath for grounded dimensionality
    const footGeo = new THREE.CylinderGeometry(0.28, 0.34, 0.14, 16);
    const footMat = new THREE.MeshStandardMaterial({
      color: 0x2a3140,
      roughness: 0.6,
      metalness: 0.5,
    });
    const fx = boardWidth * 0.38;
    const fz = boardDepth * 0.36;
    [
      [-fx, -fz],
      [fx, -fz],
      [-fx, fz],
      [fx, fz],
    ].forEach(([px, pz]) => {
      const foot = new THREE.Mesh(footGeo, footMat);
      foot.position.set(px, -0.09, pz);
      root.add(foot);
    });

    // 4. Soft grounded ambient shadow plane beneath the keyboard
    const shadowMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(boardWidth * 1.45, boardDepth * 1.55),
      shadowMat,
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.95;
    root.add(shadowPlane);
    this.contactShadow = shadowPlane;

    // 5. Shared sculpted keycap & transparent top logo geometries
    const keycapHeight = 0.72;
    const keycapGeo = createSculptedKeycapGeometry(1.12, keycapHeight);
    const topGeo = createKeycapTopGeometry(0.84);
    const startX = -((cols - 1) * pitch) / 2;
    const startZ = -((rows - 1) * pitch) / 2;

    this.keyRecords = [];
    this.hitMeshes = [];

    for (const cfg of this.keys()) {
      const pivot = new THREE.Group();
      const x = startX + cfg.col * pitch;
      const z = startZ + cfg.row * pitch;
      const baseY = 0.36;
      pivot.position.set(x, baseY, z);

      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(cfg.color),
        roughness: 0.42,
        metalness: 0.04,
        clearcoat: 0.18,
        clearcoatRoughness: 0.36,
      });
      const bodyMesh = new THREE.Mesh(keycapGeo, bodyMat);
      bodyMesh.castShadow = !this.isSoftwareGl;
      bodyMesh.receiveShadow = true;
      bodyMesh.userData['techId'] = cfg.id;
      pivot.add(bodyMesh);

      const topTex = createKeycapTexture(cfg, maxAnisotropy);
      const topMat = new THREE.MeshBasicMaterial({
        map: topTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const topMesh = new THREE.Mesh(topGeo, topMat);
      topMesh.position.y = keycapHeight + 0.008;
      topMesh.renderOrder = 2;
      topMesh.userData['techId'] = cfg.id;
      pivot.add(topMesh);

      root.add(pivot);
      this.hitMeshes.push(bodyMesh, topMesh);
      this.keyRecords.push({
        config: cfg,
        pivot,
        hitMesh: bodyMesh,
        pressAmount: 0,
        targetPress: 0,
        waveOffset: cfg.col * 0.55 + cfg.row * 0.42,
        baseY,
      });
    }
  }

  private applyThemeLighting(dark: boolean): void {
    if (this.starsMaterial) {
      this.starsMaterial.color.setHex(dark ? 0xdbeafe : 0x64748b);
      this.starsMaterial.opacity = dark ? 0.72 : 0.35;
    }
    if (this.rimLight) {
      this.rimLight.color.setHex(dark ? 0x818cf8 : 0x60a5fa);
      this.rimLight.intensity = dark ? 1.15 : 0.75;
    }
    if (this.contactShadow) {
      const m = this.contactShadow.material as THREE.MeshBasicMaterial;
      m.opacity = dark ? 0.58 : 0.24;
    }
  }

  private computeTargetPose(progress: number, out: Pose): Pose {
    const isNarrow = this.viewportWidth < 900;
    const isMedium = this.viewportWidth >= 900 && this.viewportWidth < 1200;

    // 5 keyframe poses mapped to normalized scroll progress matching the reference recording
    const heroPose: Pose = isNarrow
      ? {
          x: 0.0,
          y: -2.05,
          z: -1.4,
          rotX: 0.72,
          rotY: -0.46,
          rotZ: 0.38,
          scale: 0.56,
          opacity: 1,
          waveStrength: 0,
        }
      : {
          x: isMedium ? 2.5 : 3.25,
          y: -0.15,
          z: 0.2,
          rotX: 0.72,
          rotY: -0.5,
          rotZ: 0.44,
          scale: isMedium ? 0.84 : 0.98,
          opacity: 1,
          waveStrength: 0,
        };

    const techPose: Pose = isNarrow
      ? {
          x: 0,
          y: -0.65,
          z: -0.6,
          rotX: 0.68,
          rotY: -0.34,
          rotZ: 0.28,
          scale: 0.62,
          opacity: 1,
          waveStrength: 0,
        }
      : {
          x: 0,
          y: -0.82,
          z: 0.7,
          rotX: 0.66,
          rotY: -0.36,
          rotZ: 0.3,
          scale: 0.96,
          opacity: 1,
          waveStrength: 0,
        };

    const expPose: Pose = {
      x: 0,
      y: -1.55,
      z: -3.2,
      rotX: 0.92,
      rotY: -0.2,
      rotZ: 0.16,
      scale: isNarrow ? 0.52 : 0.78,
      opacity: 0.38,
      waveStrength: 0,
    };

    const projPose: Pose = {
      x: 0,
      y: -1.1,
      z: -1.6,
      rotX: 0.82,
      rotY: 0.22,
      rotZ: -0.24,
      scale: isNarrow ? 0.58 : 0.86,
      opacity: 0.82,
      waveStrength: 0.08,
    };

    const contactPose: Pose = isNarrow
      ? {
          x: 0,
          y: -2.9,
          z: -2.2,
          rotX: 0.78,
          rotY: -0.45,
          rotZ: 0.28,
          scale: 0.5,
          opacity: 0.55,
          waveStrength: 0.26,
        }
      : {
          x: isMedium ? 2.6 : 3.35,
          y: -0.55,
          z: -0.4,
          rotX: 0.82,
          rotY: -0.48,
          rotZ: 0.32,
          scale: isMedium ? 0.74 : 0.86,
          opacity: 1,
          waveStrength: 0.34,
        };

    if (progress <= 0.22) {
      return lerpPose(heroPose, techPose, progress / 0.22, out);
    }
    if (progress <= 0.44) {
      return lerpPose(techPose, expPose, (progress - 0.22) / 0.22, out);
    }
    if (progress <= 0.68) {
      return lerpPose(expPose, projPose, (progress - 0.44) / 0.24, out);
    }
    if (progress <= 0.88) {
      return lerpPose(projPose, contactPose, (progress - 0.68) / 0.2, out);
    }
    return lerpPose(contactPose, contactPose, 1, out);
  }

  private renderFrame(now: number): void {
    const renderer = this.renderer;
    const scene = this.scene;
    const camera = this.camera;
    const root = this.keyboardRoot;
    if (!renderer || !scene || !camera || !root || this.isContextLost) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
    this.lastTimestamp = now;
    const elapsed = (now - this.startTimestamp) / 1000;
    const reduced = this.reducedMotion();

    // Smoothly damp scroll progress and pointer parallax for silky forward & reverse motion
    const targetP = THREE.MathUtils.clamp(this.scrollProgress(), 0, 1);
    const dampSpeed = reduced ? 30 : 7.5;
    this.smoothProgress = THREE.MathUtils.damp(this.smoothProgress, targetP, dampSpeed, dt);
    this.smoothPointerX = THREE.MathUtils.damp(this.smoothPointerX, this.pointerX, 5, dt);
    this.smoothPointerY = THREE.MathUtils.damp(this.smoothPointerY, this.pointerY, 5, dt);

    const pose = this.computeTargetPose(this.smoothProgress, _targetPose);

    const idleBob = reduced ? 0 : Math.sin(elapsed * 0.9) * 0.14;
    const idleTiltX = reduced ? 0 : Math.sin(elapsed * 0.55) * 0.025;
    const idleTiltZ = reduced ? 0 : Math.cos(elapsed * 0.45) * 0.02;

    root.position.x = THREE.MathUtils.damp(root.position.x, pose.x, dampSpeed, dt);
    root.position.y = THREE.MathUtils.damp(root.position.y, pose.y + idleBob, dampSpeed, dt);
    root.position.z = THREE.MathUtils.damp(root.position.z, pose.z, dampSpeed, dt);

    const pRotX = reduced ? 0 : this.smoothPointerY * 0.08;
    const pRotY = reduced ? 0 : this.smoothPointerX * 0.1;

    root.rotation.x = THREE.MathUtils.damp(root.rotation.x, pose.rotX + idleTiltX + pRotX, dampSpeed, dt);
    root.rotation.y = THREE.MathUtils.damp(root.rotation.y, pose.rotY + pRotY, dampSpeed, dt);
    root.rotation.z = THREE.MathUtils.damp(root.rotation.z, pose.rotZ + idleTiltZ, dampSpeed, dt);

    const nextScale = THREE.MathUtils.damp(root.scale.x, pose.scale, dampSpeed, dt);
    root.scale.setScalar(nextScale);

    this.currentOpacity = THREE.MathUtils.damp(this.currentOpacity, pose.opacity, 6, dt);
    renderer.domElement.style.opacity = String(THREE.MathUtils.clamp(this.currentOpacity, 0.25, 1));

    // Animate individual keycaps (hover press, keyboard press, and playful contact wave)
    for (const rec of this.keyRecords) {
      const pressedUntil = this.pressedTimers.get(rec.config.id) ?? 0;
      const isKeyHeld = pressedUntil > now;
      const isHovered = this.hoveredId === rec.config.id;
      rec.targetPress = isKeyHeld || isHovered ? 1 : 0;

      rec.pressAmount = THREE.MathUtils.damp(rec.pressAmount, rec.targetPress, 18, dt);

      const wave =
        reduced || pose.waveStrength < 0.01
          ? 0
          : Math.max(0, Math.sin(elapsed * 2.1 + rec.waveOffset)) * pose.waveStrength;

      rec.pivot.position.y = rec.baseY - rec.pressAmount * 0.22 + wave;
    }

    // Subtle starfield drift & scroll parallax
    if (this.stars) {
      this.stars.rotation.y = (reduced ? 0 : elapsed * 0.008) + this.smoothPointerX * 0.03;
      this.stars.position.y = this.smoothProgress * 2.2 - this.smoothPointerY * 0.35;
    }

    renderer.render(scene, camera);
  }

  private scheduleNextFrame(): void {
    if (this.disposed || this.isContextLost) return;
    const tick = (now: number) => {
      if (this.disposed || this.isContextLost) return;
      this.renderFrame(now);
      if (this.isSoftwareGl) {
        this.afterDraw(() => this.scheduleNextFrame());
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(() => tick(performance.now()), 16);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void): void {
    const renderer = this.renderer;
    if (!renderer || this.disposed) return;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private handleResize(): void {
    if (!this.renderer || !this.camera) return;
    this.viewportWidth = window.innerWidth;
    this.viewportHeight = window.innerHeight;
    this.camera.aspect = this.viewportWidth / Math.max(1, this.viewportHeight);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.viewportWidth, this.viewportHeight);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  }

  private handlePointerMove(e: PointerEvent): void {
    const nx = (e.clientX / Math.max(1, this.viewportWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, this.viewportHeight)) * 2 - 1;
    this.pointerX = nx;
    this.pointerY = ny;

    if (!this.interactive() || !this.camera || this.hitMeshes.length === 0) {
      if (this.hoveredId !== null) {
        this.hoveredId = null;
        this.emitActiveKey(null);
      }
      return;
    }

    _pointerNdc.set(nx, -ny);
    _raycaster.setFromCamera(_pointerNdc, this.camera);
    const hits = _raycaster.intersectObjects(this.hitMeshes, false);
    if (hits.length > 0) {
      const id = String(hits[0].object.userData['techId'] ?? '');
      if (id && id !== this.hoveredId) {
        this.hoveredId = id;
        const found = this.keyRecords.find((r) => r.config.id === id);
        this.emitActiveKey(found?.config ?? null);
      }
    } else if (this.hoveredId !== null) {
      this.hoveredId = null;
      this.emitActiveKey(null);
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    if (!this.interactive() || !this.camera || this.hitMeshes.length === 0) return;
    const nx = (e.clientX / Math.max(1, this.viewportWidth)) * 2 - 1;
    const ny = -((e.clientY / Math.max(1, this.viewportHeight)) * 2 - 1);
    _pointerNdc.set(nx, ny);
    _raycaster.setFromCamera(_pointerNdc, this.camera);
    const hits = _raycaster.intersectObjects(this.hitMeshes, false);
    if (hits.length > 0) {
      const id = String(hits[0].object.userData['techId'] ?? '');
      if (id) this.triggerKeyPress(id);
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) {
      return;
    }
    const pressed = e.key.toUpperCase();
    const match = this.keys().find((k) => k.shortcutKey === pressed);
    if (match) {
      this.triggerKeyPress(match.id);
    }
  }

  private emitActiveKey(config: TechKeyConfig | null): void {
    const nextId = config?.id ?? null;
    if (nextId === this.lastEmitId) return;
    this.lastEmitId = nextId;
    this.activeKeyChange.emit(config);
  }

  ngOnDestroy(): void {
    this.disposed = true;
    if (isPlatformBrowser(this.platformId)) {
      cancelAnimationFrame(this.frameId);
      window.clearTimeout(this.frameId);
    }

    for (const fn of this.cleanupFns) fn();
    this.cleanupFns = [];

    if (this.scene) {
      this.scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          const mat = obj.material;
          const mats = Array.isArray(mat) ? mat : [mat];
          for (const m of mats) {
            if ('map' in m && m.map instanceof THREE.Texture) {
              m.map.dispose();
            }
            m.dispose();
          }
        }
      });
    }

    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.domElement.remove();
      this.renderer = null;
    }
  }
}
