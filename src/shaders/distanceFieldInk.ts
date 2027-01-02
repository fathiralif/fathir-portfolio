import {
  Color,
  DoubleSide,
  ShaderMaterial,
  type ColorRepresentation,
  type Material,
  type Texture,
} from 'three';
import type { Node } from 'three/webgpu';
import type { TextEffect } from 'lettra/three';
import type { RenderBackend } from '../scene/Engine';

export type DistanceFieldMode = 'sdf' | 'msdf';

export interface DistanceFieldInkUniformValues {
  /** Shifts the 0.5 contour threshold (positive thins ink, negative fattens). */
  readonly edgeShift: number;
  /** Width of the smoothstep opacity band across the contour. */
  readonly bandWidth: number;
  /** Amplitude of baked UV-space noise erosion for dry-paint edges. */
  readonly noiseAmp: number;
  /** Spatial frequency of the procedural erosion noise in UV units. */
  readonly noiseScale: number;
  /** Overall ink opacity multiplier in [0, 1]. */
  readonly opacity: number;
  /** Matte ink color. */
  readonly color: ColorRepresentation;
}

export const DEFAULT_INK_UNIFORMS = {
  edgeShift: 0.0,
  bandWidth: 0.075,
  noiseAmp: 0.045,
  noiseScale: 88.0,
  opacity: 1.0,
  color: '#2B211A',
} as const;

export interface DistanceFieldInkUniforms {
  readonly edgeShift: { value: number };
  readonly bandWidth: { value: number };
  readonly noiseAmp: { value: number };
  readonly noiseScale: { value: number };
  readonly opacity: { value: number };
  readonly color: { value: Color };
}

export interface DistanceFieldInkOptions {
  readonly mode?: DistanceFieldMode;
  readonly edgeShift?: number;
  readonly bandWidth?: number;
  readonly noiseAmp?: number;
  readonly noiseScale?: number;
  readonly opacity?: number;
  readonly color?: ColorRepresentation;
}

export interface DistanceFieldInkHandle {
  readonly backend: RenderBackend;
  readonly material: Material;
  readonly uniforms: DistanceFieldInkUniforms;
  setMap(nextMap: Texture): void;
  applyPatch(patch: Partial<DistanceFieldInkUniformValues>): void;
  dispose(): void;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uUseMsdf;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uEdgeShift;
  uniform float uBandWidth;
  uniform float uNoiseAmp;
  uniform float uNoiseScale;

  varying vec2 vUv;

  // Sin-free 2D hash (Dave Hoskins) for consistent precision across GPUs.
  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float dryPaintNoise(vec2 p) {
    float n1 = valueNoise(p);
    float n2 = valueNoise(p * 2.13 + vec2(17.1, 31.7));
    return (n1 * 0.65 + n2 * 0.35) - 0.5;
  }

  float median3(vec3 rgb) {
    return max(min(rgb.r, rgb.g), min(max(rgb.r, rgb.g), rgb.b));
  }

  void main() {
    vec4 texel = texture2D(uMap, vUv);
    float dist = mix(texel.r, median3(texel.rgb), uUseMsdf);

    float grain = dryPaintNoise(vUv * uNoiseScale);
    float eroded = dist + grain * uNoiseAmp;

    float center = 0.5 + uEdgeShift;
    float halfBand = max(uBandWidth * 0.5, 0.001);
    float alpha = smoothstep(center - halfBand, center + halfBand, eroded) * uOpacity;

    if (alpha < 0.003) discard;

    gl_FragColor = vec4(uColor, alpha);
    #include <colorspace_fragment>
  }
`;

export function applyInkUniformPatch(
  uniforms: DistanceFieldInkUniforms,
  patch: Partial<DistanceFieldInkUniformValues>,
): void {
  if (patch.edgeShift !== undefined) uniforms.edgeShift.value = patch.edgeShift;
  if (patch.bandWidth !== undefined) uniforms.bandWidth.value = patch.bandWidth;
  if (patch.noiseAmp !== undefined) uniforms.noiseAmp.value = patch.noiseAmp;
  if (patch.noiseScale !== undefined) uniforms.noiseScale.value = patch.noiseScale;
  if (patch.opacity !== undefined) uniforms.opacity.value = patch.opacity;
  if (patch.color !== undefined) uniforms.color.value.set(patch.color);
}

/**
 * Synchronous WebGL2 distance-field ink material producing matte dry-paint
 * letter edges with live tuning uniforms (no shader recompilation required).
 */
export function createDistanceFieldInkWebGL(
  map: Texture,
  options: DistanceFieldInkOptions = {},
): DistanceFieldInkHandle {
  const glUniforms = {
    uMap: { value: map },
    uUseMsdf: { value: options.mode === 'msdf' ? 1.0 : 0.0 },
    uColor: { value: new Color(options.color ?? DEFAULT_INK_UNIFORMS.color) },
    uOpacity: { value: options.opacity ?? DEFAULT_INK_UNIFORMS.opacity },
    uEdgeShift: { value: options.edgeShift ?? DEFAULT_INK_UNIFORMS.edgeShift },
    uBandWidth: { value: options.bandWidth ?? DEFAULT_INK_UNIFORMS.bandWidth },
    uNoiseAmp: { value: options.noiseAmp ?? DEFAULT_INK_UNIFORMS.noiseAmp },
    uNoiseScale: { value: options.noiseScale ?? DEFAULT_INK_UNIFORMS.noiseScale },
  };

  const material = new ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms: glUniforms,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: DoubleSide,
  });

  const uniforms: DistanceFieldInkUniforms = {
    edgeShift: glUniforms.uEdgeShift,
    bandWidth: glUniforms.uBandWidth,
    noiseAmp: glUniforms.uNoiseAmp,
    noiseScale: glUniforms.uNoiseScale,
    opacity: glUniforms.uOpacity,
    color: glUniforms.uColor,
  };

  return {
    backend: 'webgl2',
    material,
    uniforms,
    setMap(nextMap) {
      glUniforms.uMap.value = nextMap;
    },
    applyPatch(patch) {
      applyInkUniformPatch(uniforms, patch);
    },
    dispose() {
      material.dispose();
    },
  };
}

function buildDryPaintNoise(tsl: typeof import('three/tsl')) {
  const hash21 = tsl.Fn(([p]: [Node<'vec2'>]) => {
    const p3 = tsl.fract(tsl.vec3(p.x, p.y, p.x).mul(0.1031));
    const shifted = p3.add(tsl.dot(p3, tsl.vec3(p3.y, p3.z, p3.x).add(33.33)));
    return tsl.fract(shifted.x.add(shifted.y).mul(shifted.z));
  });

  const valueNoise = tsl.Fn(([p]: [Node<'vec2'>]) => {
    const i = tsl.floor(p);
    const f = tsl.fract(p);
    const u = f.mul(f).mul(tsl.float(3.0).sub(f.mul(2.0)));

    const a = hash21(i);
    const b = hash21(i.add(tsl.vec2(1.0, 0.0)));
    const c = hash21(i.add(tsl.vec2(0.0, 1.0)));
    const d = hash21(i.add(tsl.vec2(1.0, 1.0)));

    return tsl.mix(tsl.mix(a, b, u.x), tsl.mix(c, d, u.x), u.y);
  });

  return tsl.Fn(([p]: [Node<'vec2'>]) => {
    const n1 = valueNoise(p);
    const n2 = valueNoise(p.mul(2.13).add(tsl.vec2(17.1, 31.7)));
    return n1.mul(0.65).add(n2.mul(0.35)).sub(0.5);
  });
}

/**
 * WebGPU TSL distance-field ink material with matching sin-free dry-paint
 * noise erosion and live uniforms (`edgeShift`, `bandWidth`, `noiseAmp`).
 */
export async function createDistanceFieldInkWebGPU(
  map: Texture,
  options: DistanceFieldInkOptions = {},
): Promise<DistanceFieldInkHandle> {
  const [{ MeshBasicNodeMaterial }, tsl] = await Promise.all([
    import('three/webgpu'),
    import('three/tsl'),
  ]);

  const edgeShift = tsl.uniform(options.edgeShift ?? DEFAULT_INK_UNIFORMS.edgeShift);
  const bandWidth = tsl.uniform(options.bandWidth ?? DEFAULT_INK_UNIFORMS.bandWidth);
  const noiseAmp = tsl.uniform(options.noiseAmp ?? DEFAULT_INK_UNIFORMS.noiseAmp);
  const noiseScale = tsl.uniform(options.noiseScale ?? DEFAULT_INK_UNIFORMS.noiseScale);
  const opacity = tsl.uniform(options.opacity ?? DEFAULT_INK_UNIFORMS.opacity);
  const color = tsl.uniform(new Color(options.color ?? DEFAULT_INK_UNIFORMS.color));

  const dryPaintNoise = buildDryPaintNoise(tsl);

  const uvNode = tsl.uv();
  const textureNode = tsl.texture(map, uvNode);

  const distNode =
    options.mode === 'msdf'
      ? tsl.max(
          tsl.min(textureNode.r, textureNode.g),
          tsl.min(tsl.max(textureNode.r, textureNode.g), textureNode.b),
        )
      : textureNode.r;

  const grain = dryPaintNoise(uvNode.mul(noiseScale));
  const eroded = distNode.add(grain.mul(noiseAmp));

  const center = tsl.float(0.5).add(edgeShift);
  const halfBand = tsl.max(bandWidth.mul(0.5), 0.001);
  const alphaNode = tsl
    .smoothstep(center.sub(halfBand), center.add(halfBand), eroded)
    .mul(opacity);

  const material = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: DoubleSide,
  });
  material.colorNode = color;
  material.opacityNode = alphaNode;

  const uniforms: DistanceFieldInkUniforms = {
    edgeShift,
    bandWidth,
    noiseAmp,
    noiseScale,
    opacity,
    color,
  };

  return {
    backend: 'webgpu',
    material,
    uniforms,
    setMap(nextMap) {
      textureNode.value = nextMap;
    },
    applyPatch(patch) {
      applyInkUniformPatch(uniforms, patch);
    },
    dispose() {
      material.dispose();
    },
  };
}

/**
 * Backend-aware factory creating a matte dry-paint distance-field ink material.
 */
export async function createDistanceFieldInkMaterial(
  backend: RenderBackend,
  map: Texture,
  options: DistanceFieldInkOptions = {},
): Promise<DistanceFieldInkHandle> {
  if (backend === 'webgpu') {
    return createDistanceFieldInkWebGPU(map, options);
  }
  return createDistanceFieldInkWebGL(map, options);
}

export interface DryPaintLettraEffectHandle {
  readonly effect: TextEffect<{
    edgeShift: { value: number };
    bandWidth: { value: number };
    noiseAmp: { value: number };
    noiseScale: { value: number };
  }>;
  readonly tuning: {
    readonly edgeShift: { value: number };
    readonly bandWidth: { value: number };
    readonly noiseAmp: { value: number };
    readonly noiseScale: { value: number };
  };
}

/**
 * Composable Lettra/TSL `TextEffect` injecting matte dry-paint edge erosion
 * into `lettra/three`'s `erosion` wire without replacing atlas layout/kerning.
 */
export async function createDryPaintLettraEffect(
  options: DistanceFieldInkOptions = {},
): Promise<DryPaintLettraEffectHandle> {
  const tsl = await import('three/tsl');

  const edgeShift = tsl.uniform(options.edgeShift ?? DEFAULT_INK_UNIFORMS.edgeShift);
  const bandWidth = tsl.uniform(options.bandWidth ?? DEFAULT_INK_UNIFORMS.bandWidth);
  const noiseAmp = tsl.uniform(options.noiseAmp ?? DEFAULT_INK_UNIFORMS.noiseAmp);
  const noiseScale = tsl.uniform(options.noiseScale ?? DEFAULT_INK_UNIFORMS.noiseScale);

  const dryPaintNoise = buildDryPaintNoise(tsl);

  const tuning = { edgeShift, bandWidth, noiseAmp, noiseScale };

  const effect: DryPaintLettraEffectHandle['effect'] = {
    uniforms: tuning,
    stages: {
      erosion(prev) {
        const grain = dryPaintNoise(tsl.uv().mul(noiseScale));
        // Positive edgeShift and grain lift Lettra's distance-field erosion threshold.
        const shift = tsl.max(edgeShift.add(grain.mul(noiseAmp)), 0.0);
        return tsl.max(prev, shift);
      },
      opacity(prev, ctx) {
        // Reconstruct Lettra's threshold (mix(0.5, aa + 1, erosion)) to tune edge band width.
        const threshold = tsl.mix(tsl.float(0.5), ctx.aa.add(1.0), ctx.erosion);
        const halfBand = tsl.max(bandWidth.mul(0.5), 0.001);
        const dryEdge = tsl.smoothstep(
          threshold.sub(halfBand),
          threshold.add(halfBand),
          ctx.distance,
        );
        return prev.mul(dryEdge);
      },
    },
  };

  return { effect, tuning };
}
