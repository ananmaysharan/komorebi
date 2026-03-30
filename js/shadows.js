import * as THREE from 'three';

// --- Shader code ---

const alphaDepthVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const alphaDepthFragment = /* glsl */ `
  uniform sampler2D uAlpha;
  varying vec2 vUv;
  void main() {
    float a = texture2D(uAlpha, vUv).r;
    if (a < 0.3) discard;
    gl_FragColor = vec4(gl_FragCoord.z, 1.0, 0.0, 1.0);
  }
`;

const groundVertexShader = /* glsl */ `
  uniform mat4 uShadowMatrix;
  varying vec2 vUv;
  varying vec4 vShadowCoord;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vShadowCoord = uShadowMatrix * worldPos;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const groundFragmentShader = /* glsl */ `
  precision highp float;

  uniform sampler2D uShadowMap;
  uniform sampler2D uNoise;
  uniform sampler2D uBakedShadow;
  uniform vec2 uShadowMapSize;
  uniform vec3 uLightColor;
  uniform vec3 uShadowColor;
  uniform float uShadowDarkness;
  uniform float uBlurRadius;
  uniform float uTime;
  uniform float uGrainAmount;
  uniform float uBakedStrength;

  varying vec2 vUv;
  varying vec4 vShadowCoord;

  const float PI = 3.14159265359;
  const float GOLDEN_ANGLE = 2.39996323;
  const int NUM_SAMPLES = 32;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec3 shadowNDC = vShadowCoord.xyz / vShadowCoord.w;
    vec2 shadowUV = shadowNDC.xy * 0.5 + 0.5;

    if (shadowUV.x < 0.0 || shadowUV.x > 1.0 || shadowUV.y < 0.0 || shadowUV.y > 1.0) {
      gl_FragColor = vec4(uLightColor, 1.0);
      return;
    }

    float noise = hash(gl_FragCoord.xy + uTime * 0.01);
    float angle = noise * PI * 2.0;
    float cosA = cos(angle);
    float sinA = sin(angle);

    float shadowInfluence = 0.0;

    for (int i = 1; i <= NUM_SAMPLES; i++) {
      float fi = float(i);
      float fn = float(NUM_SAMPLES);
      float r = uBlurRadius * sqrt(fi / fn);
      float theta = fi * GOLDEN_ANGLE;
      vec2 offset = vec2(r * cos(theta), r * sin(theta));
      vec2 rotated = vec2(
        cosA * offset.x - sinA * offset.y,
        sinA * offset.x + cosA * offset.y
      );

      vec2 sampleUV = shadowUV + rotated / uShadowMapSize;
      vec4 s = texture2D(uShadowMap, sampleUV);

      if (s.g > 0.5) {
        float depth = s.r;
        float maxR = mix(uBlurRadius * 1.5, uBlurRadius * 0.2, depth);
        float dist = length(offset);
        if (dist < maxR) {
          shadowInfluence += mix(1.0, 0.05, dist / maxR);
        }
      }
    }

    float shadowFactor = shadowInfluence / float(NUM_SAMPLES);
    shadowFactor = clamp(shadowFactor * uShadowDarkness, 0.0, 0.85);

    // Blend in baked shadow (window blinds + static leaf pattern)
    float bakedShadow = texture2D(uBakedShadow, vUv).r;
    float bakedFactor = (1.0 - bakedShadow) * uBakedStrength;

    float combinedShadow = clamp(shadowFactor + bakedFactor, 0.0, 0.85);

    vec3 color = mix(uLightColor, uShadowColor, combinedShadow);

    // Subtle grain
    float grain = texture2D(uNoise, vUv * 4.0 + uTime * 0.02).r;
    color += (grain - 0.5) * uGrainAmount;

    gl_FragColor = vec4(color, 1.0);
  }
`;

// --- Shadow system ---

export function createShadowSystem(renderer) {
  const SHADOW_MAP_SIZE = 2048;

  const shadowTarget = new THREE.WebGLRenderTarget(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE, {
    type: THREE.FloatType,
    magFilter: THREE.LinearFilter,
    minFilter: THREE.LinearFilter,
  });

  const shadowScene = new THREE.Scene();

  // Light from upper-right, angled down
  const frustumSize = 30;
  const lightCamera = new THREE.OrthographicCamera(
    -frustumSize, frustumSize,
    frustumSize, -frustumSize,
    0.1, 60
  );
  lightCamera.position.set(12, 28, 10);
  lightCamera.lookAt(0, 0, 0);
  lightCamera.updateMatrixWorld();

  const shadowMatrix = new THREE.Matrix4();
  function updateShadowMatrix() {
    shadowMatrix.identity();
    shadowMatrix.multiply(lightCamera.projectionMatrix);
    shadowMatrix.multiply(lightCamera.matrixWorldInverse);
  }

  // --- Textures ---
  const leafTexture = new THREE.TextureLoader().load('textures/leaf.jpg');
  const branchTexture = new THREE.TextureLoader().load('textures/tree-3.jpg');
  const noiseTexture = new THREE.TextureLoader().load('textures/noise-2.png');
  noiseTexture.wrapS = noiseTexture.wrapT = THREE.RepeatWrapping;
  const bakedShadowTexture = new THREE.TextureLoader().load('textures/baked-shadows.png');

  function makeAlphaDepthMat(texture) {
    return new THREE.ShaderMaterial({
      vertexShader: alphaDepthVertex,
      fragmentShader: alphaDepthFragment,
      uniforms: { uAlpha: { value: texture } },
      side: THREE.DoubleSide,
    });
  }

  let seed = 42;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  // ======================
  // TREE BRANCHES — cast diagonal shadow lines
  // ======================
  const branches = [];
  const branchConfigs = [
    { x: 13.0, y: 10.0, z: 4.0, sx: 22.0, sy: 16.0, rx: -1.20, ry: 0.60, rz: -0.30 },
    { x: 15.5, y: 15.0, z: -4.0, sx: 28.0, sy: 20.0, rx: -1.00, ry: -0.50, rz: 0.25 },
    { x: 3.0, y: 0.0, z: 4.5, sx: 28.0, sy: 19.6, rx: -1.15, ry: 0.30, rz: -0.54 },
    { x: 6.5, y: 13.5, z: -2.0, sx: 20.0, sy: 14.0, rx: -1.04, ry: 0.41, rz: 2.01 },
  ];

  for (const bc of branchConfigs) {
    const geo = new THREE.PlaneGeometry(bc.sx, bc.sy);
    const mat = makeAlphaDepthMat(branchTexture);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(bc.x, bc.y, bc.z);
    mesh.rotation.set(bc.rx, bc.ry, bc.rz);
    shadowScene.add(mesh);
    branches.push({
      mesh,
      basePos: new THREE.Vector3(bc.x, bc.y, bc.z),
      swayFreq: 0.03 + rand() * 0.08,
      swayAmp: 0.5 + rand() * 1.0,
      swayPhase: rand() * Math.PI * 2,
    });
  }

  // ======================
  // FALLING LEAVES — tiny, drift down
  // ======================
  const NUM_LEAVES = 20;
  const LEAF_Y_TOP = 26;
  const LEAF_Y_BOTTOM = 3;

  const fallingLeaves = [];
  for (let i = 0; i < NUM_LEAVES; i++) {
    const scale = 1.5 + rand() * 0.8;
    const geo = new THREE.PlaneGeometry(scale, scale);
    const mat = makeAlphaDepthMat(leafTexture);
    const mesh = new THREE.Mesh(geo, mat);

    const startX = (rand() - 0.5) * 55;
    const startZ = (rand() - 0.5) * 45;
    const startY = LEAF_Y_BOTTOM + rand() * (LEAF_Y_TOP - LEAF_Y_BOTTOM);

    mesh.position.set(startX, startY, startZ);
    mesh.rotation.set(rand() * Math.PI, rand() * Math.PI * 2, rand() * Math.PI);
    shadowScene.add(mesh);

    fallingLeaves.push({
      mesh,
      fallSpeed: 0.3 + rand() * 0.5,
      driftFreqX: 0.2 + rand() * 0.3,
      driftFreqZ: 0.15 + rand() * 0.2,
      driftAmpX: 0.5 + rand() * 1.0,
      driftAmpZ: 0.3 + rand() * 0.8,
      driftPhaseX: rand() * Math.PI * 2,
      driftPhaseZ: rand() * Math.PI * 2,
      tumbleSpeed: 0.3 + rand() * 0.4,
      baseX: startX,
      baseZ: startZ,
      currentY: startY,
    });
  }

  // ======================
  // GROUND MATERIAL
  // ======================
  const groundMaterial = new THREE.ShaderMaterial({
    vertexShader: groundVertexShader,
    fragmentShader: groundFragmentShader,
    uniforms: {
      uShadowMap: { value: shadowTarget.texture },
      uNoise: { value: noiseTexture },
      uBakedShadow: { value: bakedShadowTexture },
      uShadowMatrix: { value: shadowMatrix },
      uShadowMapSize: { value: new THREE.Vector2(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE) },
      uLightColor: { value: new THREE.Color('#f5f0e8') },
      uShadowColor: { value: new THREE.Color('#3a3a4a') },
      uShadowDarkness: { value: 1.1 },
      uBlurRadius: { value: 10.0 },
      uTime: { value: 0 },
      uGrainAmount: { value: 0.03 },
      uBakedStrength: { value: 0.35 },
    },
  });

  // ======================
  // ANIMATION
  // ======================
  function animateLeaves(time, speedMultiplier = 1.0) {
    const t = time * speedMultiplier;
    const dt = (1 / 60) * speedMultiplier;

    // Branches: subtle sway from base position
    for (const b of branches) {
      b.mesh.position.x = b.basePos.x + Math.sin(t * b.swayFreq + b.swayPhase) * b.swayAmp;
    }

    // Falling leaves
    for (const leaf of fallingLeaves) {
      leaf.currentY -= leaf.fallSpeed * dt;

      if (leaf.currentY < LEAF_Y_BOTTOM) {
        leaf.currentY = LEAF_Y_TOP + rand() * 3;
        leaf.baseX = (rand() - 0.5) * 55;
        leaf.baseZ = (rand() - 0.5) * 45;
      }

      const driftX = Math.sin(t * leaf.driftFreqX + leaf.driftPhaseX) * leaf.driftAmpX;
      const driftZ = Math.sin(t * leaf.driftFreqZ + leaf.driftPhaseZ) * leaf.driftAmpZ;

      leaf.mesh.position.set(leaf.baseX + driftX, leaf.currentY, leaf.baseZ + driftZ);
      leaf.mesh.rotation.x += leaf.tumbleSpeed * dt * 0.5;
      leaf.mesh.rotation.z += leaf.tumbleSpeed * dt * 0.3;
    }
  }

  function renderShadowMap() {
    updateShadowMatrix();
    renderer.setRenderTarget(shadowTarget);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(shadowScene, lightCamera);
    renderer.setRenderTarget(null);
  }

  // Tag meshes by type for debug coloring
  for (const b of branches) b.mesh.userData.type = 'branch';
  for (const l of fallingLeaves) l.mesh.userData.type = 'leaf';

  return {
    shadowScene,
    lightCamera,
    shadowTarget,
    groundMaterial,
    leaves: fallingLeaves,
    branches,
    animateLeaves,
    renderShadowMap,
    updateShadowMatrix,
  };
}
