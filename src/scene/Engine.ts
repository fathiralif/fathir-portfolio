import {
  ACESFilmicToneMapping,
  BoxGeometry,
  Color,
  DirectionalLight,
  EdgesGeometry,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  RingGeometry,
  MeshBasicMaterial,
  DoubleSide,
  Scene,
  WebGLRenderer,
} from 'three';
import type { WebGPURenderer } from 'three/webgpu';
import rawColorGrade from './colorGrade.json';
import { applyCameraRig } from './cameraRig';
import { attachJourneyScroll, getJourney, stepJourney } from './journey';

export type RenderBackend = 'webgpu' | 'webgl2';

export interface ColorGradeConfig {
  readonly exposure: number;
  readonly whiteBalance: {
    readonly temperature: number;
    readonly tint: number;
  };
  readonly contrast: number;
  readonly saturation: number;
  readonly vibrance: number;
}

export interface EngineCallbacks {
  readonly onBackendReady?: (backend: RenderBackend) => void;
  readonly onContextFailed?: (error: unknown) => void;
}

type ActiveRenderer = WebGPURenderer | WebGLRenderer;

const PAPER_HEX = 0xf3efe6;
const TEAL_HEX = 0x1e3538;
const OCHRE_HEX = 0xc46a2b;
const INK_HEX = 0x2b211a;

const DEFAULT_COLOR_GRADE: ColorGradeConfig = rawColorGrade;

function getCappedDpr(): number {
  return Math.min(window.devicePixelRatio || 1, 2);
}

async function hasWebGPUAdapter(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('gpu' in navigator)) {
    return false;
  }
  const gpu = navigator.gpu as { requestAdapter?: () => Promise<unknown> } | undefined;
  if (!gpu || typeof gpu.requestAdapter !== 'function') {
    return false;
  }
  try {
    const adapter = await gpu.requestAdapter();
    return Boolean(adapter);
  } catch {
    return false;
  }
}

export class Engine {
  private readonly container: HTMLElement;
  private readonly callbacks: EngineCallbacks;
  private readonly scene: Scene;
  private readonly camera: PerspectiveCamera;
  private readonly testObject: Group;
  private readonly disposables: Array<{ dispose: () => void }> = [];

  private colorGrade: ColorGradeConfig = DEFAULT_COLOR_GRADE;
  private renderer: ActiveRenderer | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private backend: RenderBackend | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private removeResizeListener: (() => void) | null = null;
  private detachScroll: (() => void) | null = null;
  private removeContextLostListener: (() => void) | null = null;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private disposed = false;

  constructor(container: HTMLElement, callbacks: EngineCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new Scene();
    this.scene.background = null;

    const width = Math.max(container.clientWidth || window.innerWidth, 1);
    const height = Math.max(container.clientHeight || window.innerHeight, 1);
    this.camera = new PerspectiveCamera(38, width / height, 0.1, 100);
    applyCameraRig(this.camera, getJourney());

    this.testObject = this.buildScene();
    this.scene.add(this.testObject);

    void this.initialize();
  }

  public getBackend(): RenderBackend | null {
    return this.backend;
  }

  public getColorGrade(): ColorGradeConfig {
    return this.colorGrade;
  }

  public setColorGrade(next: ColorGradeConfig): void {
    this.colorGrade = next;
    if (this.renderer) {
      this.renderer.toneMappingExposure = next.exposure;
    }
  }

  private buildScene(): Group {
    const hemi = new HemisphereLight(0xfaf7f0, INK_HEX, 1.15);
    this.scene.add(hemi);

    const key = new DirectionalLight(0xfff6e8, 1.9);
    key.position.set(4.5, 6.5, 5.2);
    this.scene.add(key);

    const rim = new DirectionalLight(0xd9e3e1, 0.6);
    rim.position.set(-4.2, 2.5, -3.6);
    this.scene.add(rim);

    const group = new Group();
    group.name = 'phase2-calibration-primitive';

    const slabGeometry = new BoxGeometry(1.05, 1.44, 0.28);
    const slabMaterial = new MeshStandardMaterial({
      color: new Color(TEAL_HEX),
      roughness: 0.78,
      metalness: 0.08,
    });
    const slabMesh = new Mesh(slabGeometry, slabMaterial);
    group.add(slabMesh);

    const edgeGeometry = new EdgesGeometry(slabGeometry);
    const edgeMaterial = new LineBasicMaterial({
      color: new Color(OCHRE_HEX),
      transparent: true,
      opacity: 0.85,
    });
    const edgeLines = new LineSegments(edgeGeometry, edgeMaterial);
    edgeLines.scale.setScalar(1.008);
    group.add(edgeLines);

    const accentGeometry = new BoxGeometry(0.16, 0.16, 0.34);
    const accentMaterial = new MeshStandardMaterial({
      color: new Color(OCHRE_HEX),
      roughness: 0.62,
      metalness: 0.12,
    });
    const accentMesh = new Mesh(accentGeometry, accentMaterial);
    accentMesh.position.set(-0.34, 0.52, 0.0);
    group.add(accentMesh);

    // Subtle floor reference ring stays fixed to ground the scrubbing motion.
    const ringGeometry = new RingGeometry(1.42, 1.435, 96);
    ringGeometry.rotateX(-Math.PI / 2);
    const ringMaterial = new MeshBasicMaterial({
      color: new Color(INK_HEX),
      transparent: true,
      opacity: 0.2,
      side: DoubleSide,
      depthWrite: false,
    });
    const referenceRing = new Mesh(ringGeometry, ringMaterial);
    referenceRing.position.y = -1.05;
    this.scene.add(referenceRing);

    this.disposables.push(
      slabGeometry,
      slabMaterial,
      edgeGeometry,
      edgeMaterial,
      accentGeometry,
      accentMaterial,
      ringGeometry,
      ringMaterial,
    );

    return group;
  }

  private createCanvas(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    this.container.appendChild(canvas);
    return canvas;
  }

  private removeCanvas(canvas: HTMLCanvasElement | null): void {
    if (canvas && canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }

  private async tryInitWebGPU(): Promise<{ renderer: WebGPURenderer; canvas: HTMLCanvasElement } | null> {
    const available = await hasWebGPUAdapter();
    if (!available || this.disposed) return null;

    const canvas = this.createCanvas();
    let candidate: WebGPURenderer | null = null;

    try {
      const webgpuModule = await import('three/webgpu');
      if (this.disposed) {
        this.removeCanvas(canvas);
        return null;
      }

      candidate = new webgpuModule.WebGPURenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      await candidate.init();

      if (this.disposed) {
        candidate.dispose();
        this.removeCanvas(canvas);
        return null;
      }

      const backendFlag = candidate.backend as { isWebGPUBackend?: boolean } | undefined;
      if (!backendFlag?.isWebGPUBackend) {
        candidate.dispose();
        this.removeCanvas(canvas);
        return null;
      }

      return { renderer: candidate, canvas };
    } catch {
      if (candidate) {
        try {
          candidate.dispose();
        } catch {
          // Ignore secondary cleanup error during fallback.
        }
      }
      this.removeCanvas(canvas);
      return null;
    }
  }

  private initWebGL2(): { renderer: WebGLRenderer; canvas: HTMLCanvasElement } {
    const canvas = this.createCanvas();
    const gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      this.removeCanvas(canvas);
      throw new Error('WebGL2 context creation failed.');
    }

    const renderer = new WebGLRenderer({
      canvas,
      context: gl,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });

    const onContextLost = (event: Event) => {
      event.preventDefault();
      if (this.disposed) return;
      this.callbacks.onContextFailed?.(new Error('WebGL2 rendering context lost.'));
    };

    canvas.addEventListener('webglcontextlost', onContextLost, false);
    this.removeContextLostListener = () => {
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
    };

    return { renderer, canvas };
  }

  private configureRenderer(renderer: ActiveRenderer): void {
    const width = Math.max(this.container.clientWidth || window.innerWidth, 1);
    const height = Math.max(this.container.clientHeight || window.innerHeight, 1);

    renderer.setPixelRatio(getCappedDpr());
    renderer.setSize(width, height, false);
    renderer.setClearColor(PAPER_HEX, 0);
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = this.colorGrade.exposure;
  }

  private async initialize(): Promise<void> {
    try {
      const webgpuAttempt = await this.tryInitWebGPU();
      if (this.disposed) return;

      if (webgpuAttempt) {
        this.renderer = webgpuAttempt.renderer;
        this.canvas = webgpuAttempt.canvas;
        this.backend = 'webgpu';
      } else {
        const webglAttempt = this.initWebGL2();
        this.renderer = webglAttempt.renderer;
        this.canvas = webglAttempt.canvas;
        this.backend = 'webgl2';
      }

      this.configureRenderer(this.renderer);
      this.detachScroll = attachJourneyScroll();
      this.observeResize();
      this.updatePose(getJourney());
      this.renderer.render(this.scene, this.camera);

      this.callbacks.onBackendReady?.(this.backend);
      this.lastTimestamp = performance.now();
      this.rafId = window.requestAnimationFrame(this.tick);
    } catch (error) {
      if (!this.disposed) {
        this.callbacks.onContextFailed?.(error);
      }
    }
  }

  private observeResize(): void {
    const onResize = () => {
      if (this.disposed || !this.renderer) return;
      const width = Math.max(this.container.clientWidth || window.innerWidth, 1);
      const height = Math.max(this.container.clientHeight || window.innerHeight, 1);
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(getCappedDpr());
      this.renderer.setSize(width, height, false);
      this.renderer.render(this.scene, this.camera);
    };

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(onResize);
      this.resizeObserver.observe(this.container);
    } else {
      window.addEventListener('resize', onResize, { passive: true });
      this.removeResizeListener = () => {
        window.removeEventListener('resize', onResize);
      };
    }
  }

  private updatePose(journey: number): void {
    // Purely deterministic mapping from journey in [0.0, 5.0]; zero idle motion.
    this.testObject.rotation.y = journey * Math.PI * 0.4;
    this.testObject.rotation.x = Math.sin(journey * 0.9) * 0.14;
    this.testObject.position.y = Math.sin(journey * Math.PI * 0.5) * 0.18;
    this.testObject.position.x = Math.cos(journey * 0.65) * 0.22;
    applyCameraRig(this.camera, journey);
  }

  private readonly tick = (timestamp: number): void => {
    if (this.disposed || !this.renderer) return;

    const dtSeconds = Math.max(0, (timestamp - this.lastTimestamp) / 1000);
    this.lastTimestamp = timestamp;

    const journey = stepJourney(dtSeconds);
    this.updatePose(journey);
    this.renderer.render(this.scene, this.camera);

    this.rafId = window.requestAnimationFrame(this.tick);
  };

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.detachScroll?.();
    this.detachScroll = null;

    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    this.removeResizeListener?.();
    this.removeResizeListener = null;

    this.removeContextLostListener?.();
    this.removeContextLostListener = null;

    for (const item of this.disposables) {
      item.dispose();
    }
    this.disposables.length = 0;

    if (this.renderer) {
      try {
        this.renderer.dispose();
      } catch {
        // Ignore teardown issues on already lost contexts.
      }
      this.renderer = null;
    }

    this.removeCanvas(this.canvas);
    this.canvas = null;
  }
}
