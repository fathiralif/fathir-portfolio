import {
  Color,
  DoubleSide,
  FrontSide,
  ShaderMaterial,
  Vector3,
  type ColorRepresentation,
  type Material,
} from 'three';
import type { UniformNode } from 'three/webgpu';
import type { RenderBackend } from '../scene/Engine';

/**
 * Exact museum-editorial palette constants for quantized 2-tone shading.
 */
export const PAINTERLY_PALETTE = {
  shadowInk: '#2B211A',
  accentOchre: '#C46A2B',
  highlight: '#FAF7F0',
  paper: '#F3EFE6',
} as const;

export const DEFAULT_SUN_DIRECTION: readonly [number, number, number] = [0.58, 0.72, 0.38];

export interface PainterlyLambertOptions {
  readonly shadowColor?: ColorRepresentation;
  readonly highlightColor?: ColorRepresentation;
  /** Optional dry-brush band tint painted strictly along the shadow/light terminator. */
  readonly accentColor?: ColorRepresentation;
  /** Strength of the optional terminator band tint in [0, 1]. Default: 0 (pure 2-tone). */
  readonly accentStrength?: number;
  /** N·L pivot between shadow and highlight tones. Default: 0.08. */
  readonly threshold?: number;
  /** Short smoothstep half-width around the threshold. Default: 0.045. */
  readonly softness?: number;
  readonly doubleSide?: boolean;
}

export interface PainterlyLambertUniforms {
  readonly shadowColor: { value: Color };
  readonly highlightColor: { value: Color };
  readonly accentColor: { value: Color };
  readonly accentStrength: { value: number };
  readonly threshold: { value: number };
  readonly softness: { value: number };
}

export interface PainterlyLambertHandle {
  readonly backend: RenderBackend;
  readonly material: Material;
  readonly uniforms: PainterlyLambertUniforms;
  dispose(): void;
}

const sharedSunDirection = new Vector3(
  DEFAULT_SUN_DIRECTION[0],
  DEFAULT_SUN_DIRECTION[1],
  DEFAULT_SUN_DIRECTION[2],
).normalize();

let sharedSunUniformNode: UniformNode<'vec3', Vector3> | null = null;
const webglSunListeners = new Set<Vector3>();

/**
 * Updates the single shared sun direction uniform consumed by every painterly
 * Lambert material across both WebGPU (TSL) and WebGL2 (GLSL) paths.
 */
export function setSharedSunDirection(x: number, y: number, z: number): void {
  const lenSq = x * x + y * y + z * z;
  if (lenSq < 1e-8) return;
  sharedSunDirection.set(x, y, z).normalize();
  if (sharedSunUniformNode) {
    sharedSunUniformNode.value.copy(sharedSunDirection);
  }
  for (const target of webglSunListeners) {
    target.copy(sharedSunDirection);
  }
}

export function getSharedSunDirection(out = new Vector3()): Vector3 {
  return out.copy(sharedSunDirection);
}

const VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uSunDir;
  uniform vec3 uShadowColor;
  uniform vec3 uHighlightColor;
  uniform vec3 uAccentColor;
  uniform float uAccentStrength;
  uniform float uThreshold;
  uniform float uSoftness;

  varying vec3 vWorldNormal;

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 l = normalize(uSunDir);
    float ndotl = clamp(dot(n, l), -1.0, 1.0);
    float halfWidth = max(uSoftness, 0.001);
    float lit = smoothstep(uThreshold - halfWidth, uThreshold + halfWidth, ndotl);

    vec3 color = mix(uShadowColor, uHighlightColor, lit);

    float band = 1.0 - smoothstep(0.0, max(halfWidth * 2.5, 0.001), abs(ndotl - uThreshold));
    color = mix(color, uAccentColor, clamp(band * uAccentStrength, 0.0, 1.0));

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * Synchronous WebGL2 fallback using a lightweight ShaderMaterial with zero
 * Three.js dynamic light dependencies and exact sRGB-faithful palette colors.
 */
export function createPainterlyLambertWebGL(
  options: PainterlyLambertOptions = {},
): PainterlyLambertHandle {
  const sunVec = sharedSunDirection.clone();
  webglSunListeners.add(sunVec);

  const shadowColor = new Color(options.shadowColor ?? PAINTERLY_PALETTE.shadowInk);
  const highlightColor = new Color(options.highlightColor ?? PAINTERLY_PALETTE.highlight);
  const accentColor = new Color(options.accentColor ?? PAINTERLY_PALETTE.accentOchre);

  const glUniforms = {
    uSunDir: { value: sunVec },
    uShadowColor: { value: shadowColor },
    uHighlightColor: { value: highlightColor },
    uAccentColor: { value: accentColor },
    uAccentStrength: { value: options.accentStrength ?? 0 },
    uThreshold: { value: options.threshold ?? 0.08 },
    uSoftness: { value: options.softness ?? 0.045 },
  };

  const material = new ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms: glUniforms,
    toneMapped: false,
    lights: false,
    side: options.doubleSide ? DoubleSide : FrontSide,
  });

  return {
    backend: 'webgl2',
    material,
    uniforms: {
      shadowColor: glUniforms.uShadowColor,
      highlightColor: glUniforms.uHighlightColor,
      accentColor: glUniforms.uAccentColor,
      accentStrength: glUniforms.uAccentStrength,
      threshold: glUniforms.uThreshold,
      softness: glUniforms.uSoftness,
    },
    dispose() {
      webglSunListeners.delete(sunVec);
      material.dispose();
    },
  };
}

/**
 * WebGPU TSL node material implementing the exact same quantized 2-tone
 * Lambert shading equation with zero scene lights required.
 */
export async function createPainterlyLambertWebGPU(
  options: PainterlyLambertOptions = {},
): Promise<PainterlyLambertHandle> {
  const [{ MeshBasicNodeMaterial }, tsl] = await Promise.all([
    import('three/webgpu'),
    import('three/tsl'),
  ]);

  if (!sharedSunUniformNode) {
    sharedSunUniformNode = tsl.uniform(sharedSunDirection.clone());
  }

  const uShadowColor = tsl.uniform(
    new Color(options.shadowColor ?? PAINTERLY_PALETTE.shadowInk),
  );
  const uHighlightColor = tsl.uniform(
    new Color(options.highlightColor ?? PAINTERLY_PALETTE.highlight),
  );
  const uAccentColor = tsl.uniform(
    new Color(options.accentColor ?? PAINTERLY_PALETTE.accentOchre),
  );
  const uAccentStrength = tsl.uniform(options.accentStrength ?? 0);
  const uThreshold = tsl.uniform(options.threshold ?? 0.08);
  const uSoftness = tsl.uniform(options.softness ?? 0.045);

  const ndotl = tsl.clamp(
    tsl.dot(tsl.normalWorld.normalize(), sharedSunUniformNode.normalize()),
    -1.0,
    1.0,
  );
  const halfWidth = tsl.max(uSoftness, 0.001);
  const lit = tsl.smoothstep(
    uThreshold.sub(halfWidth),
    uThreshold.add(halfWidth),
    ndotl,
  );

  const baseTone = tsl.mix(uShadowColor, uHighlightColor, lit);
  const terminatorBand = tsl.float(1.0).sub(
    tsl.smoothstep(
      tsl.float(0.0),
      tsl.max(halfWidth.mul(2.5), 0.001),
      tsl.abs(ndotl.sub(uThreshold)),
    ),
  );
  const finalColor = tsl.mix(
    baseTone,
    uAccentColor,
    tsl.clamp(terminatorBand.mul(uAccentStrength), 0.0, 1.0),
  );

  const material = new MeshBasicNodeMaterial({
    side: options.doubleSide ? DoubleSide : FrontSide,
    toneMapped: false,
  });
  material.colorNode = finalColor;

  return {
    backend: 'webgpu',
    material,
    uniforms: {
      shadowColor: uShadowColor,
      highlightColor: uHighlightColor,
      accentColor: uAccentColor,
      accentStrength: uAccentStrength,
      threshold: uThreshold,
      softness: uSoftness,
    },
    dispose() {
      material.dispose();
    },
  };
}

/**
 * Backend-aware factory returning a quantized 2-tone painterly Lambert
 * material using TSL nodes on WebGPU and ShaderMaterial on WebGL2.
 */
export async function createPainterlyLambertMaterial(
  backend: RenderBackend,
  options: PainterlyLambertOptions = {},
): Promise<PainterlyLambertHandle> {
  if (backend === 'webgpu') {
    return createPainterlyLambertWebGPU(options);
  }
  return createPainterlyLambertWebGL(options);
}
