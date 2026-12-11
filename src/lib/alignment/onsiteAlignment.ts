import { MathUtils, Quaternion, Vector3 } from 'three';
import { normalizeDeg180 } from '../geo/geodesy';

type Pixel = { x: number; y: number };

/** Compare the two screen rays on a vertical cylinder through the gate, including device roll. */
export function onsiteDrag(from: Pixel, to: Pixel, width: number, height: number,
  verticalFov: number, camera: Quaternion, horizontalRange: number) {
  const focal = height / (2 * Math.tan(MathUtils.degToRad(verticalFov / 2)));
  function direction(point: Pixel) {
    const ray = new Vector3(point.x - width / 2, height / 2 - point.y, -focal).applyQuaternion(camera);
    const horizontal = Math.hypot(ray.x, ray.z);
    if (horizontal < 0.1 * ray.length()) return null; // Bearing is unreliable near the zenith or nadir.
    return { bearing: MathUtils.radToDeg(Math.atan2(ray.x, -ray.z)), slope: ray.y / horizontal };
  }
  const a = direction(from);
  const b = direction(to);
  if (!a || !b) return null;
  return {
    headingCorrection: normalizeDeg180(a.bearing - b.bearing),
    heightMeters: horizontalRange * (b.slope - a.slope),
  };
}

/** CSS pixels occupied by the long edge of a camera frame after object-fit: cover. */
export function coveredVideoSpan(width: number, height: number, videoWidth: number, videoHeight: number) {
  return Math.max(width / videoWidth, height / videoHeight) * Math.max(videoWidth, videoHeight);
}
