import { describe, expect, it } from 'vitest';
import { Euler, PerspectiveCamera, Vector3 } from 'three';
import { yawCorrectionQuaternion } from './heading';
import { coveredVideoSpan, onsiteDrag } from './onsiteAlignment';

describe('onsite outline drag', () => {
  it.each([[390, 844, 0], [390, 844, Math.PI / 2], [844, 390, -0.3]])(
    'moves a landmark to the finger on a %i by %i screen, roll %f', (width, height, roll) => {
      const camera = new PerspectiveCamera(67, width / height, 0.1, 1000);
      camera.quaternion.setFromEuler(new Euler(0.15, 3.1, roll, 'YXZ'));
      const point = new Vector3(1.2, -0.5, -8).applyQuaternion(camera.quaternion);
      const pixel = () => {
        camera.updateMatrixWorld();
        const p = point.clone().project(camera);
        return { x: (1 + p.x) * width / 2, y: (1 - p.y) * height / 2 };
      };
      const from = pixel();
      const to = { x: from.x + 38, y: from.y - 26 };
      const delta = onsiteDrag(from, to, width, height, camera.fov, camera.quaternion, Math.hypot(point.x, point.z))!;
      camera.quaternion.premultiply(yawCorrectionQuaternion(delta.headingCorrection));
      point.y += delta.heightMeters;
      expect(pixel().x).toBeCloseTo(to.x, 6);
      expect(pixel().y).toBeCloseTo(to.y, 6);
    });

  it('ignores a gesture where the bearing is undefined', () => {
    const camera = new PerspectiveCamera();
    camera.rotation.x = Math.PI / 2;
    expect(onsiteDrag({ x: 50, y: 50 }, { x: 55, y: 50 }, 100, 100, 60, camera.quaternion, 100)).toBeNull();
  });
});

it('keeps the same focal scale when the display and video rotate together', () => {
  const portrait = coveredVideoSpan(390, 844, 720, 1280);
  expect(portrait).toBe(844);
  expect(coveredVideoSpan(844, 390, 1280, 720)).toBe(portrait);
  expect(coveredVideoSpan(700, 844, 720, 1280)).toBeCloseTo(700 * 1280 / 720);
});
