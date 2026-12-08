import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadProductModel, addStudioLights, makeEnv, disposeScene } from './models.js';

const host = document.getElementById('viewer3d');
const loader = document.getElementById('viewerLoader');
const flatImg = document.getElementById('modalImage');
const tools = document.getElementById('viewerTools');
const VIEWS = { front: [0, 0.15, 1], back: [0, 0.15, -1], left: [-1, 0.15, 0], right: [1, 0.15, 0], top: [0, 1, 0.02], bottom: [0, -1, 0.02] };
let state = null;
let openToken = 0;

function hasWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; }
}

async function open(type) {
  if (!host) return;
  close();
  const token = ++openToken;
  if (!hasWebGL()) {
    host.hidden = true;
    flatImg.style.display = '';
    return;
  }
  flatImg.style.display = 'none';
  host.hidden = false;
  loader.hidden = false;

  const model = await loadProductModel(type);
  if (token !== openToken) return; // user closed or switched product meanwhile

  const w = host.clientWidth || 400, h = host.clientHeight || 400;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const env = makeEnv(renderer);
  scene.environment = env;
  addStudioLights(scene);
  scene.add(model);

  if (model.userData.source === 'procedural') {
    const note = document.createElement('div');
    note.className = 'viewer-note';
    note.textContent = 'Placeholder model: add models/' + type + '.glb';
    host.appendChild(note);
  }

  const camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 100);
  camera.position.set(0, 0.6, 5.2);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 2.2;
  controls.maxDistance = 8;
  controls.target.set(0, 0, 0);
  controls.update();

  let anim = null;
  const goTo = (dir, dist) => {
    const to = new THREE.Vector3(...dir).normalize().multiplyScalar(dist);
    anim = { from: camera.position.clone(), to, t: 0 };
  };
  const spin = (dTheta, dPhi) => {
    anim = null;
    const off = new THREE.Vector3().subVectors(camera.position, controls.target);
    const sph = new THREE.Spherical().setFromVector3(off);
    sph.theta += dTheta;
    sph.phi = THREE.MathUtils.clamp(sph.phi + dPhi, 0.2, Math.PI - 0.2);
    camera.position.setFromSpherical(sph).add(controls.target);
    camera.lookAt(controls.target);
  };
  const zoom = f => {
    anim = null;
    const off = new THREE.Vector3().subVectors(camera.position, controls.target).multiplyScalar(f);
    off.setLength(THREE.MathUtils.clamp(off.length(), 2.2, 8));
    camera.position.copy(controls.target).add(off);
  };

  const st = { renderer, scene, controls, env, goTo, spin, zoom, raf: 0, dist: camera.position.length() };
  state = st;

  const tick = () => {
    st.raf = requestAnimationFrame(tick);
    if (anim) {
      anim.t = Math.min(1, anim.t + 0.04);
      const k = 1 - Math.pow(1 - anim.t, 3);
      camera.position.lerpVectors(anim.from, anim.to, k);
      camera.lookAt(0, 0, 0);
      if (anim.t >= 1) anim = null;
    }
    controls.update();
    renderer.render(scene, camera);
  };
  tick();
  loader.hidden = true;
}

function close() {
  openToken++;
  if (host) host.querySelectorAll('.viewer-note').forEach(n => n.remove());
  if (state) {
    cancelAnimationFrame(state.raf);
    state.controls.dispose();
    disposeScene(state.scene);
    state.env.dispose();
    state.renderer.dispose();
    state.renderer.domElement.remove();
    state = null;
  }
  if (host) host.hidden = true;
  if (loader) loader.hidden = true;
  if (flatImg) flatImg.style.display = '';
}

if (tools) {
  tools.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !state) return;
    const step = 0.35;
    if (b.dataset.view) state.goTo(VIEWS[b.dataset.view], state.dist);
    if (b.dataset.spin) {
      const map = { left: [-step, 0], right: [step, 0], up: [0, -step], down: [0, step] };
      state.spin(...map[b.dataset.spin]);
    }
    if (b.dataset.zoom) state.zoom(b.dataset.zoom === 'in' ? 0.85 : 1.18);
  });
}

window.novaViewer = { open, close };
