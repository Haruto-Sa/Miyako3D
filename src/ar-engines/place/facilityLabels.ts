import { Matrix4, Vector3, type Camera, type Object3D } from 'three';

/** Project the same model-local anchors used to render the static guide. */
export function createFacilityLabels(root: HTMLElement, model: Object3D, camera: Camera) {
  const labels = Array.from(root.querySelectorAll<HTMLElement>('[data-model-pin]'), element => ({
    element,
    anchor: new Vector3().fromArray(element.dataset.modelPin!.split(',').map(Number)),
    projected: new Vector3(),
  }));
  const transform = new Matrix4();
  const previous = new Matrix4();
  return () => {
    // Called after the WebGL draw, when Three has updated both world matrices.
    transform.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(model.matrixWorld);
    if (previous.equals(transform)) return;
    previous.copy(transform);
    let top = 100, bottom = 0;
    for (const { element, anchor, projected } of labels) {
      const { x, y, z } = projected.copy(anchor).applyMatrix4(transform);
      element.hidden = !(Math.abs(x) <= 1 && Math.abs(y) <= 1 && Math.abs(z) <= 1);
      if (element.hidden) continue;
      const yPercent = (1 - y) * 50;
      element.style.setProperty('--x', `${(1 + x) * 50}%`);
      element.style.setProperty('--y', `${yPercent}%`);
      top = Math.min(top, yPercent);
      bottom = Math.max(bottom, yPercent);
    }
    for (const { element } of labels) {
      element.style.setProperty('--edge', `${element.classList.contains('below') ? bottom : top}%`);
    }
  };
}
