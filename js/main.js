import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createShadowSystem } from './shadows.js';
import { sensorState, loadSensorData, createGUI } from './sensors.js';

// --- Renderer ---
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// --- Display scene (what the viewer sees) ---
const scene = new THREE.Scene();

// Orthographic camera filling the viewport
const aspect = window.innerWidth / window.innerHeight;
const viewSize = 10;
const camera = new THREE.OrthographicCamera(
  -viewSize * aspect, viewSize * aspect,
  viewSize, -viewSize,
  0.1, 100
);
camera.position.set(0, 20, 0);
camera.lookAt(0, 0, 0);

// --- Shadow system ---
const shadow = createShadowSystem(renderer);

// Ground plane (fills viewport)
const groundGeo = new THREE.PlaneGeometry(viewSize * aspect * 2.5, viewSize * 2.5);
const ground = new THREE.Mesh(groundGeo, shadow.groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;
scene.add(ground);

// --- Sensor data ---
const rawData = await loadSensorData();
const { gui, sim } = createGUI(onSensorUpdate);

// Apply initial sensor data to sim controls
sim.clear = rawData.clear;
sim.blue = rawData.blue;
sim.green = rawData.green;
sim.temp = rawData.temp;
sim.humidity = rawData.humidity;
sim.lightState = rawData.lightState;
gui.controllersRecursive().forEach(c => c.updateDisplay());

function onSensorUpdate(simData) {
  const mat = shadow.groundMaterial;
  mat.uniforms.uBlurRadius.value = simData.blurRadius * sensorState.blurMultiplier;
  mat.uniforms.uShadowDarkness.value = simData.shadowDarkness * sensorState.brightness;
  mat.uniforms.uLightColor.value.setRGB(
    sensorState.lightColor.r,
    sensorState.lightColor.g,
    sensorState.lightColor.b
  );
  mat.uniforms.uShadowColor.value.setRGB(
    sensorState.shadowColor.r,
    sensorState.shadowColor.g,
    sensorState.shadowColor.b
  );
  mat.uniforms.uBakedStrength.value = simData.bakedStrength;
}

// Apply initial state
onSensorUpdate(sim);

// --- Per-branch controls ---
const branchFolder = gui.addFolder('Branches');
shadow.branches.forEach((b, i) => {
  const f = branchFolder.addFolder(`Branch ${i}`);
  const state = { visible: true };
  f.add(state, 'visible').onChange(v => b.mesh.visible = v);
  f.add(b.mesh.position, 'x', -30, 30, 0.5).name('pos X').listen();
  f.add(b.mesh.position, 'y', 0, 40, 0.5).name('pos Y').listen();
  f.add(b.mesh.position, 'z', -30, 30, 0.5).name('pos Z').listen();
  f.add(b.mesh.rotation, 'x', -Math.PI, Math.PI, 0.05).name('rot X').listen();
  f.add(b.mesh.rotation, 'y', -Math.PI, Math.PI, 0.05).name('rot Y').listen();
  f.add(b.mesh.rotation, 'z', -Math.PI, Math.PI, 0.05).name('rot Z').listen();
  f.add(b.mesh.scale, 'x', 0.1, 3, 0.05).name('scale X').listen();
  f.add(b.mesh.scale, 'y', 0.1, 3, 0.05).name('scale Y').listen();
  f.add({ log() {
    const p = b.mesh.position;
    const r = b.mesh.rotation;
    const s = b.mesh.scale;
    console.log(`Branch ${i}: { x: ${p.x.toFixed(1)}, y: ${p.y.toFixed(1)}, z: ${p.z.toFixed(1)}, sx: ${(b.mesh.geometry.parameters.width * s.x).toFixed(1)}, sy: ${(b.mesh.geometry.parameters.height * s.y).toFixed(1)}, rx: ${r.x.toFixed(2)}, ry: ${r.y.toFixed(2)}, rz: ${r.z.toFixed(2)} }`);
  } }, 'log').name('Log Config');
  f.close();
});
branchFolder.close();

// --- Resize ---
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const a = w / h;
  renderer.setSize(w, h);
  camera.left = -viewSize * a;
  camera.right = viewSize * a;
  camera.updateProjectionMatrix();

  ground.geometry.dispose();
  ground.geometry = new THREE.PlaneGeometry(viewSize * a * 2.5, viewSize * 2.5);
  debugCamera.aspect = w / h;
  debugCamera.updateProjectionMatrix();
});

// --- Debug camera with orbit controls ---
const debugCamera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 200);
debugCamera.position.set(30, 30, 30);
debugCamera.lookAt(0, 10, 0);
const orbitControls = new OrbitControls(debugCamera, renderer.domElement);
orbitControls.target.set(0, 10, 0);
orbitControls.enabled = false;

// --- Debug mode ---
let debugMode = false;
const branchTex = new THREE.TextureLoader().load('textures/tree-3.jpg');
const leafTex = new THREE.TextureLoader().load('textures/leaf.jpg');
const debugMats = {
  branch: new THREE.MeshBasicMaterial({ map: branchTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, color: 0x44cc44 }),
  leaf: new THREE.MeshBasicMaterial({ map: leafTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, color: 0xcc4444 }),
  unknown: new THREE.MeshBasicMaterial({ color: 0x4444cc, side: THREE.DoubleSide }),
};

// --- Keyboard shortcuts ---
window.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') {
    gui.domElement.style.display = gui.domElement.style.display === 'none' ? '' : 'none';
  }
  if (e.key === 'f' || e.key === 'F') {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }
  if (e.key === 'd' || e.key === 'D') {
    debugMode = !debugMode;
    orbitControls.enabled = debugMode;
  }
});

// --- Render loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  shadow.animateLeaves(elapsed, sim.speed * sensorState.speed);
  shadow.renderShadowMap();
  shadow.groundMaterial.uniforms.uTime.value = elapsed;

  if (debugMode) {
    orbitControls.update();
    // Swap to colored debug materials, render from orbit camera
    const saved = [];
    shadow.shadowScene.traverse((obj) => {
      if (obj.isMesh) {
        saved.push({ mesh: obj, mat: obj.material });
        const type = obj.userData.type || 'unknown';
        obj.material = debugMats[type] || debugMats.unknown;
      }
    });
    // Add ground plane temporarily for reference
    const debugGround = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 50),
      new THREE.MeshBasicMaterial({ color: 0xddddcc, side: THREE.DoubleSide, transparent: true, opacity: 0.5 })
    );
    debugGround.rotation.x = -Math.PI / 2;
    shadow.shadowScene.add(debugGround);
    // Show light position
    const lightHelper = new THREE.Mesh(
      new THREE.SphereGeometry(0.5),
      new THREE.MeshBasicMaterial({ color: 0xffff00 })
    );
    lightHelper.position.copy(shadow.lightCamera.position);
    shadow.shadowScene.add(lightHelper);

    renderer.setClearColor(0x222222);
    renderer.render(shadow.shadowScene, debugCamera);

    // Cleanup
    shadow.shadowScene.remove(debugGround);
    shadow.shadowScene.remove(lightHelper);
    debugGround.geometry.dispose();
    debugGround.material.dispose();
    lightHelper.geometry.dispose();
    lightHelper.material.dispose();
    for (const s of saved) s.mesh.material = s.mat;
  } else {
    renderer.render(scene, camera);
  }
}

animate();
