import * as THREE from 'three';
import { MODEL_TYPES, loadProductModel, addStudioLights, makeEnv, disposeScene } from './models.js';

/* Renders real views of every 3D model once at startup (cached as PNG data URLs).
   Keys: "<type>" = 3/4 main view, "<type>:<view>" = front / side / back / top. */
const cache = {};
window.novaThumbUrl = t => cache[t] || '';
window.novaViewUrl = (t, v) => cache[t + ':' + v] || '';

const VIEWS = {
  main: [2.9, 1.6, 4.6],
  front: [0, 0.5, 5.2],
  side: [5.2, 0.5, 0],
  back: [0, 0.5, -5.2],
  top: [0.01, 5.2, 0.01],
};

function hasWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; }
}

(async function renderThumbs() {
  if (!hasWebGL()) { window.dispatchEvent(new Event('nova-thumbs-ready')); return; }
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(360, 360);
  renderer.shadowMap.enabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const env = makeEnv(renderer);
  for (const t of MODEL_TYPES) {
    const scene = new THREE.Scene();
    scene.environment = env;
    addStudioLights(scene);
    scene.add(await loadProductModel(t));
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    for (const [v, pos] of Object.entries(VIEWS)) {
      cam.position.set(...pos);
      cam.lookAt(0, 0, 0);
      renderer.render(scene, cam);
      const url = renderer.domElement.toDataURL('image/png');
      if (v === 'main') cache[t] = url;
      else cache[t + ':' + v] = url;
    }
    disposeScene(scene);
  }
  env.dispose();
  renderer.dispose();
  window.dispatchEvent(new Event('nova-thumbs-ready'));
})();
