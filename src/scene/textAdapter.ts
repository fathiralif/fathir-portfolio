import {
  CanvasTexture,
  Color,
  LinearFilter,
  Mesh,
  NoColorSpace,
  PlaneGeometry,
  type ColorRepresentation,
  type Object3D,
  type Texture,
} from 'three';
import type { FontInput, LayoutOptions } from 'lettra';
import type { RenderBackend } from './Engine';
import {
  DEFAULT_INK_UNIFORMS,
  applyInkUniformPatch,
  createDistanceFieldInkMaterial,
  createDryPaintLettraEffect,
  type DistanceFieldInkOptions,
  type DistanceFieldInkUniformValues,
  type DistanceFieldInkUniforms,
} from '../shaders/distanceFieldInk';

export type SceneTextRole = 'display' | 'sans' | 'mono';
export type SceneTextAlign = 'left' | 'center' | 'right';
export type SceneTextMode = 'lettra-msdf' | 'canvas-sdf';

export interface SceneTextMsdfSource {
  readonly font: FontInput;
  readonly map: Texture;
  readonly layout?: LayoutOptions;
}

export interface SceneTextMsdfUrls {
  readonly fontUrl: string;
  readonly atlasUrl: string;
  readonly layout?: LayoutOptions;
}

export interface SceneTextOptions {
  readonly text: string;
  readonly backend: RenderBackend;
  readonly role?: SceneTextRole;
  readonly color?: ColorRepresentation;
  readonly opacity?: number;
  /** World-space height allocated per line of text. Default: 0.55. */
  readonly lineHeight?: number;
  /** Maximum canvas text wrap width in px (before aspect scaling). Default: 1080. */
  readonly maxPixelWidth?: number;
  readonly align?: SceneTextAlign;
  readonly letterSpacing?: number;
  /** Optional pre-loaded Lettra MSDF font & atlas pair (WebGPU path). */
  readonly msdf?: SceneTextMsdfSource;
  /** Optional URLs pointing to baked Lettra MSDF assets under `/public/fonts/`. */
  readonly msdfUrls?: SceneTextMsdfUrls;
  /** Initial tuning parameters for the dry-paint distance-field ink shader. */
  readonly ink?: DistanceFieldInkOptions;
}

export interface SceneTextHandle {
  readonly mode: SceneTextMode;
  readonly object: Object3D;
  readonly uniforms: DistanceFieldInkUniforms;
  setText(nextText: string): void;
  setInk(patch: Partial<DistanceFieldInkUniformValues>): void;
  dispose(): void;
}

const FONT_STACK_BY_ROLE: Readonly<Record<SceneTextRole, string>> = {
  display: '400 108px "Instrument Serif", Georgia, "Times New Roman", serif',
  sans: '500 84px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
  mono: '500 72px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
};

const FONT_SIZE_BY_ROLE: Readonly<Record<SceneTextRole, number>> = {
  display: 108,
  sans: 84,
  mono: 72,
};

const LINE_HEIGHT_RATIO_BY_ROLE: Readonly<Record<SceneTextRole, number>> = {
  display: 1.12,
  sans: 1.26,
  mono: 1.32,
};

const SDF_SPREAD_PX = 10;
const SDF_PADDING_PX = 18;
const MAX_CANVAS_WIDTH = 1280;
const MAX_CANVAS_HEIGHT = 768;

async function waitForFontRole(role: SceneTextRole): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  const spec = FONT_STACK_BY_ROLE[role];
  try {
    await Promise.race([
      document.fonts.load(spec),
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, 250);
      }),
    ]);
  } catch {
    // Proceed immediately with system fallback metrics.
  }
}

function wrapParagraphs(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidthPx: number,
): string[] {
  const lines: string[] = [];
  const paragraphs = text.split('\n');

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }

    const words = trimmed.split(/\s+/);
    let current = words[0] ?? '';

    for (let i = 1; i < words.length; i += 1) {
      const nextWord = words[i] ?? '';
      const candidate = `${current} ${nextWord}`;
      if (ctx.measureText(candidate).width <= maxWidthPx) {
        current = candidate;
      } else {
        lines.push(current);
        current = nextWord;
      }
    }
    lines.push(current);
  }

  return lines.length > 0 ? lines : [''];
}

/**
 * Fast two-pass 8-neighbor Chamfer (3-4) signed distance transform.
 * Maps glyph coverage alpha onto a linear [0, 1] field where 0.5 is the contour.
 */
function buildSignedDistanceField(
  sourceData: Uint8ClampedArray,
  width: number,
  height: number,
  spreadPx: number,
): Uint8ClampedArray {
  const size = width * height;
  const INF = 1e6;
  const distOut = new Float32Array(size);
  const distIn = new Float32Array(size);

  for (let i = 0; i < size; i += 1) {
    const alpha = (sourceData[i * 4 + 3] ?? 0) / 255;
    if (alpha >= 0.5) {
      distOut[i] = 0;
      distIn[i] = INF;
    } else {
      distOut[i] = INF;
      distIn[i] = 0;
    }
  }

  const runChamfer = (field: Float32Array) => {
    const orth = 1.0;
    const diag = 1.35;

    // Forward pass
    for (let y = 0; y < height; y += 1) {
      const row = y * width;
      for (let x = 0; x < width; x += 1) {
        const idx = row + x;
        let d = field[idx] ?? INF;
        if (x > 0) d = Math.min(d, (field[idx - 1] ?? INF) + orth);
        if (y > 0) {
          const prevRow = idx - width;
          d = Math.min(d, (field[prevRow] ?? INF) + orth);
          if (x > 0) d = Math.min(d, (field[prevRow - 1] ?? INF) + diag);
          if (x < width - 1) d = Math.min(d, (field[prevRow + 1] ?? INF) + diag);
        }
        field[idx] = d;
      }
    }

    // Backward pass
    for (let y = height - 1; y >= 0; y -= 1) {
      const row = y * width;
      for (let x = width - 1; x >= 0; x -= 1) {
        const idx = row + x;
        let d = field[idx] ?? INF;
        if (x < width - 1) d = Math.min(d, (field[idx + 1] ?? INF) + orth);
        if (y < height - 1) {
          const nextRow = idx + width;
          d = Math.min(d, (field[nextRow] ?? INF) + orth);
          if (x < width - 1) d = Math.min(d, (field[nextRow + 1] ?? INF) + diag);
          if (x > 0) d = Math.min(d, (field[nextRow - 1] ?? INF) + diag);
        }
        field[idx] = d;
      }
    }
  };

  runChamfer(distOut);
  runChamfer(distIn);

  const out = new Uint8ClampedArray(size * 4);
  const invSpan = 1 / (2 * spreadPx);

  for (let i = 0; i < size; i += 1) {
    const signed = (distIn[i] ?? 0) - (distOut[i] ?? 0);
    // Preserve sub-pixel anti-aliasing near the 0.5 edge for crisp legibility.
    const rawAlpha = (sourceData[i * 4 + 3] ?? 0) / 255;
    const sdfNorm = Math.min(1, Math.max(0, 0.5 + signed * invSpan));
    const blended = Math.min(1, Math.max(0, sdfNorm * 0.8 + rawAlpha * 0.2));
    const byte = Math.round(blended * 255);
    const base = i * 4;
    out[base] = byte;
    out[base + 1] = byte;
    out[base + 2] = byte;
    out[base + 3] = 255;
  }

  return out;
}

interface BuiltCanvasSdf {
  readonly texture: CanvasTexture;
  readonly worldWidth: number;
  readonly worldHeight: number;
}

function buildCanvasSdfTexture(
  text: string,
  role: SceneTextRole,
  lineHeightWorld: number,
  maxPixelWidth: number,
  align: SceneTextAlign,
  letterSpacing: number,
): BuiltCanvasSdf {
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  if (!measureCtx) {
    throw new Error('2D canvas context unavailable for SDF text fallback.');
  }

  const baseFont = FONT_STACK_BY_ROLE[role];
  const baseFontSize = FONT_SIZE_BY_ROLE[role];
  const lineRatio = LINE_HEIGHT_RATIO_BY_ROLE[role];
  const linePx = Math.ceil(baseFontSize * lineRatio);

  measureCtx.font = baseFont;
  if ('letterSpacing' in measureCtx) {
    (measureCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      `${letterSpacing}px`;
  }

  const lines = wrapParagraphs(measureCtx, text, Math.max(120, maxPixelWidth));
  let widestLine = 64;
  for (const line of lines) {
    widestLine = Math.max(widestLine, measureCtx.measureText(line).width);
  }

  const rawWidth = Math.ceil(widestLine) + SDF_PADDING_PX * 2;
  const rawHeight = lines.length * linePx + SDF_PADDING_PX * 2;
  const scale = Math.min(1, MAX_CANVAS_WIDTH / rawWidth, MAX_CANVAS_HEIGHT / rawHeight);

  const width = Math.max(32, Math.ceil(rawWidth * scale));
  const height = Math.max(32, Math.ceil(rawHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('2D canvas context unavailable for SDF text rasterization.');
  }

  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.scale(scale, scale);
  ctx.font = baseFont;
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      `${letterSpacing}px`;
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.textAlign = align;

  const xAnchor =
    align === 'left'
      ? SDF_PADDING_PX
      : align === 'right'
        ? rawWidth - SDF_PADDING_PX
        : rawWidth * 0.5;

  lines.forEach((line, index) => {
    const y = SDF_PADDING_PX + linePx * (index + 0.5);
    ctx.fillText(line, xAnchor, y);
  });
  ctx.restore();

  const srcImage = ctx.getImageData(0, 0, width, height);
  const sdfPixels = buildSignedDistanceField(
    srcImage.data,
    width,
    height,
    Math.max(4, SDF_SPREAD_PX * scale),
  );
  const sdfImage = new ImageData(new Uint8ClampedArray(sdfPixels), width, height);
  ctx.putImageData(sdfImage, 0, 0);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = NoColorSpace;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.flipY = true;
  texture.needsUpdate = true;

  const worldHeight = lines.length * lineHeightWorld + (SDF_PADDING_PX * 2) / linePx * lineHeightWorld;
  const worldWidth = worldHeight * (width / height);

  return { texture, worldWidth, worldHeight };
}

async function tryCreateLettraText(options: SceneTextOptions): Promise<SceneTextHandle | null> {
  if (options.backend !== 'webgpu' || (!options.msdf && !options.msdfUrls)) {
    return null;
  }

  try {
    const lettra = await import('lettra/three');

    let fontInput: FontInput;
    let mapTexture: Texture;
    let layoutOpts: LayoutOptions | undefined;

    if (options.msdf) {
      fontInput = options.msdf.font;
      mapTexture = options.msdf.map;
      layoutOpts = options.msdf.layout;
    } else if (options.msdfUrls) {
      const [loadedFont, loadedMap] = await Promise.all([
        lettra.loadFont(options.msdfUrls.fontUrl),
        lettra.loadFontTexture(options.msdfUrls.atlasUrl),
      ]);
      fontInput = loadedFont;
      mapTexture = loadedMap;
      layoutOpts = options.msdfUrls.layout;
    } else {
      return null;
    }

    const inkOptions: DistanceFieldInkOptions = {
      ...options.ink,
      color: options.color ?? options.ink?.color ?? DEFAULT_INK_UNIFORMS.color,
      opacity: options.opacity ?? options.ink?.opacity ?? DEFAULT_INK_UNIFORMS.opacity,
    };

    const { effect, tuning } = await createDryPaintLettraEffect(inkOptions);

    const textHandle = lettra.createText({
      font: fontInput,
      map: mapTexture,
      text: options.text,
      layout: {
        ...(options.align ? { align: options.align } : {}),
        ...(layoutOpts ?? {}),
      },
      material: {
        fill: inkOptions.color ?? DEFAULT_INK_UNIFORMS.color,
        opacity: inkOptions.opacity ?? DEFAULT_INK_UNIFORMS.opacity,
        effect,
      },
    });

    const uniforms: DistanceFieldInkUniforms = {
      edgeShift: tuning.edgeShift,
      bandWidth: tuning.bandWidth,
      noiseAmp: tuning.noiseAmp,
      noiseScale: tuning.noiseScale,
      opacity: textHandle.uniforms.opacity,
      color: textHandle.uniforms.fill as { value: Color },
    };

    return {
      mode: 'lettra-msdf',
      object: textHandle.mesh,
      uniforms,
      setText(nextText) {
        textHandle.setText(nextText);
      },
      setInk(patch) {
        applyInkUniformPatch(uniforms, patch);
      },
      dispose() {
        textHandle.dispose();
      },
    };
  } catch (error) {
    console.warn('Lettra MSDF text unavailable; falling back to Canvas SDF text.', error);
    return null;
  }
}

/**
 * Thin typography adapter exposing `createSceneText(...)`.
 *
 * Uses `lettra/three` MSDF nodes automatically on WebGPU when pre-baked font
 * metrics + atlas assets are supplied, and falls back seamlessly to a crisp
 * high-DPI CanvasTexture signed-distance-field mesh on both WebGPU and WebGL2.
 */
export async function createSceneText(options: SceneTextOptions): Promise<SceneTextHandle> {
  const lettraHandle = await tryCreateLettraText(options);
  if (lettraHandle) {
    return lettraHandle;
  }

  const role = options.role ?? 'display';
  const lineHeight = options.lineHeight ?? 0.55;
  const maxPixelWidth = options.maxPixelWidth ?? 1080;
  const align = options.align ?? 'center';
  const letterSpacing = options.letterSpacing ?? 0;

  await waitForFontRole(role);

  let current = buildCanvasSdfTexture(
    options.text,
    role,
    lineHeight,
    maxPixelWidth,
    align,
    letterSpacing,
  );

  const inkHandle = await createDistanceFieldInkMaterial(options.backend, current.texture, {
    ...options.ink,
    mode: 'sdf',
    color: options.color ?? options.ink?.color ?? DEFAULT_INK_UNIFORMS.color,
    opacity: options.opacity ?? options.ink?.opacity ?? DEFAULT_INK_UNIFORMS.opacity,
  });

  let geometry = new PlaneGeometry(current.worldWidth, current.worldHeight);
  const mesh = new Mesh(geometry, inkHandle.material);
  mesh.name = `scene-text-${role}`;

  return {
    mode: 'canvas-sdf',
    object: mesh,
    uniforms: inkHandle.uniforms,
    setText(nextText) {
      const next = buildCanvasSdfTexture(
        nextText,
        role,
        lineHeight,
        maxPixelWidth,
        align,
        letterSpacing,
      );
      const nextGeometry = new PlaneGeometry(next.worldWidth, next.worldHeight);

      inkHandle.setMap(next.texture);
      mesh.geometry = nextGeometry;

      geometry.dispose();
      current.texture.dispose();

      geometry = nextGeometry;
      current = next;
    },
    setInk(patch) {
      inkHandle.applyPatch(patch);
    },
    dispose() {
      geometry.dispose();
      current.texture.dispose();
      inkHandle.dispose();
    },
  };
}
