import { CatmullRomCurve3, Vector3, type PerspectiveCamera } from 'three';
import { JOURNEY_MAX, JOURNEY_MIN } from './journey';

export interface CameraWaypoint {
  readonly chapter: number;
  readonly position: readonly [number, number, number];
  readonly lookAt: readonly [number, number, number];
}

/**
 * Placeholder camera path spanning journey 0.0 -> 5.0 (one anchor per unit).
 * Chapter-specific framing will replace these waypoints in later phases.
 */
export const CAMERA_WAYPOINTS: readonly CameraWaypoint[] = [
  { chapter: 0, position: [0.0, 1.25, 6.8], lookAt: [0.0, 0.1, 0.0] },
  { chapter: 1, position: [3.6, 0.85, 4.4], lookAt: [0.25, 0.15, 0.0] },
  { chapter: 2, position: [-3.1, 2.35, 4.6], lookAt: [0.0, 0.05, 0.0] },
  { chapter: 3, position: [-3.9, 0.7, 2.5], lookAt: [0.15, 0.15, 0.0] },
  { chapter: 4, position: [2.8, 2.9, -3.5], lookAt: [0.0, 0.0, 0.0] },
  { chapter: 5, position: [0.0, 3.8, 6.2], lookAt: [0.0, -0.05, 0.0] },
];

export const cameraPositionCurve = new CatmullRomCurve3(
  CAMERA_WAYPOINTS.map((wp) => new Vector3(wp.position[0], wp.position[1], wp.position[2])),
  false,
  'centripetal',
  0.5,
);

export const cameraLookAtCurve = new CatmullRomCurve3(
  CAMERA_WAYPOINTS.map((wp) => new Vector3(wp.lookAt[0], wp.lookAt[1], wp.lookAt[2])),
  false,
  'centripetal',
  0.5,
);

const scratchPosition = new Vector3();
const scratchLookAt = new Vector3();

function normalizeJourney(journey: number): number {
  const clamped = Math.min(JOURNEY_MAX, Math.max(JOURNEY_MIN, journey));
  return clamped / JOURNEY_MAX;
}

export function sampleCameraRig(
  journey: number,
  outPosition: Vector3,
  outLookAt: Vector3,
): void {
  const t = normalizeJourney(journey);
  cameraPositionCurve.getPoint(t, outPosition);
  cameraLookAtCurve.getPoint(t, outLookAt);
}

export function applyCameraRig(camera: PerspectiveCamera, journey: number): void {
  sampleCameraRig(journey, scratchPosition, scratchLookAt);
  camera.position.copy(scratchPosition);
  camera.lookAt(scratchLookAt);
}
