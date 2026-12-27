import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";

export const ANODIZE_PALETTE = [
  { id: "gold", label: "Or CNC", hex: "#e5a92a", metalness: 0.9, roughness: 0.22 },
  { id: "red", label: "Rouge Racing", hex: "#dc1e2a", metalness: 0.86, roughness: 0.24 },
  { id: "black", label: "Noir Anodisé", hex: "#1b1d22", metalness: 0.82, roughness: 0.28 },
  { id: "titanium", label: "Titane", hex: "#7d8590", metalness: 0.9, roughness: 0.22 },
  { id: "silver", label: "Argent CNC", hex: "#d6dbe2", metalness: 0.94, roughness: 0.16 },
  { id: "blue", label: "Bleu Anodisé", hex: "#2563eb", metalness: 0.88, roughness: 0.22 },
  { id: "hardsun", label: "Hard Sun", hex: "#b88a55", metalness: 0.9, roughness: 0.24 },
  { id: "purple", label: "Violet CNC", hex: "#7c3aed", metalness: 0.86, roughness: 0.24 },
  { id: "orange", label: "Orange", hex: "#ea580c", metalness: 0.86, roughness: 0.24 },
];

export const CAMERA_ZONES = {
  global: { label: "Vue 360°", pos: [2.45, 1.32, 2.25], target: [0.05, 0.56, 0] },
  fork: { label: "Fourche & Té", pos: [1.32, 0.96, 1.05], target: [0.62, 0.66, 0] },
  brake: { label: "Freinage (Disque & Étrier)", pos: [1.18, 0.44, 0.88], target: [0.74, 0.34, 0.08] },
  wheel: { label: "Jante avant", pos: [1.35, 0.46, 1.12], target: [0.72, 0.34, 0] },
  shock: { label: "Amortisseur arrière", pos: [-1.18, 0.72, 1.02], target: [-0.54, 0.48, 0.08] },
  cockpit: { label: "Poste de pilotage", pos: [0.22, 1.38, 0.92], target: [0.46, 1.06, 0.12] },
};

const PLATFORM_PRESETS = {
  "yamaha-aerox-50": {
    name: "Yamaha Aerox / MBK Nitro",
    wheelRadius: 0.295,
    tireTube: 0.072,
    wheelbase: 1.34,
    rake: 0.41,
    bodyColor: "#14161b",
    accentColor: "#dc1e2a",
    style: "sport",
  },
  "mbk-booster-apres-2004": {
    name: "MBK Booster / BW’s",
    wheelRadius: 0.255,
    tireTube: 0.084,
    wheelbase: 1.22,
    rake: 0.37,
    bodyColor: "#17181d",
    accentColor: "#f59e0b",
    style: "naked",
  },
  "mbk-booster-avant-2004": {
    name: "MBK Booster / BW’s (avant 2004)",
    wheelRadius: 0.245,
    tireTube: 0.082,
    wheelbase: 1.2,
    rake: 0.36,
    bodyColor: "#17181d",
    accentColor: "#f59e0b",
    style: "naked",
  },
  "yamaha-jog-rr": {
    name: "Yamaha Jog R/RR · MBK Mach G",
    wheelRadius: 0.27,
    tireTube: 0.074,
    wheelbase: 1.26,
    rake: 0.39,
    bodyColor: "#14171e",
    accentColor: "#38bdf8",
    style: "agile",
  },
  "mbk-stunt-yamaha-slider": {
    name: "MBK Stunt / Yamaha Slider",
    wheelRadius: 0.275,
    tireTube: 0.078,
    wheelbase: 1.25,
    rake: 0.38,
    bodyColor: "#18181c",
    accentColor: "#22c55e",
    style: "stunt",
  },
};

function makeAnodizedMaterial(colorId, fallbackHex = "#e5a92a") {
  const c = ANODIZE_PALETTE.find((x) => x.id === colorId);
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(c ? c.hex : fallbackHex),
    metalness: c ? c.metalness : 0.88,
    roughness: c ? c.roughness : 0.22,
    envMapIntensity: 1.25,
  });
}

function makeChromeMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0xeaf0f6,
    metalness: 0.98,
    roughness: 0.08,
    envMapIntensity: 1.4,
  });
}

function makeDarkMetalMaterial(hex = 0x262932, roughness = 0.38) {
  return new THREE.MeshStandardMaterial({
    color: hex,
    metalness: 0.82,
    roughness,
    envMapIntensity: 1.0,
  });
}

function makeRubberMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0x111216,
    metalness: 0.04,
    roughness: 0.88,
  });
}

function createHelixSpringGeometry(radius, height, turns, wireRadius) {
  const pts = [];
  const steps = turns * 20;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(angle) * radius, (t - 0.5) * height, Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, steps, wireRadius, 10, false);
}

function disposeObject3D(obj) {
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
      else child.material.dispose();
    }
  });
}

function createStudioFloor() {
  const group = new THREE.Group();

  const floorGeo = new THREE.CylinderGeometry(3.1, 3.25, 0.06, 72);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x101115,
    metalness: 0.32,
    roughness: 0.58,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -0.03;
  floor.receiveShadow = true;
  group.add(floor);

  const ringRadii = [0.95, 1.55, 2.25, 3.05];
  ringRadii.forEach((r, idx) => {
    const geo = new THREE.RingGeometry(r - 0.008, r + 0.008, 96);
    const mat = new THREE.MeshBasicMaterial({
      color: idx === 1 ? 0xdc1e2a : 0x2b2d36,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: idx === 1 ? 0.55 : 0.65,
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.002;
    group.add(ring);
  });

  // Subtle cross axes on turntable
  const lineMat = new THREE.LineBasicMaterial({ color: 0x262830, transparent: true, opacity: 0.5 });
  const xPts = [new THREE.Vector3(-3.0, 0.003, 0), new THREE.Vector3(3.0, 0.003, 0)];
  const zPts = [new THREE.Vector3(0, 0.003, -3.0), new THREE.Vector3(0, 0.003, 3.0)];
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(xPts), lineMat));
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(zPts), lineMat));

  return group;
}

export class ScooterStudio3D {
  constructor(container, { onZoneChange, onModelSourceChange } = {}) {
    this.container = container;
    this.onZoneChange = onZoneChange || (() => {});
    this.onModelSourceChange = onModelSourceChange || (() => {});
    this.disposed = false;
    this.autoRotate = false;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.manifest = { scooters: {}, parts: {} };
    this.activePlatform = "yamaha-aerox-50";
    this.activeZone = "global";
    this.cameraTween = null;
    this.pulseTargets = [];
    this.config = {
      fork: null,
      clamp: null,
      disc: null,
      caliper: null,
      wheel: null,
      shock: null,
      master: null,
      hose: null,
    };
    this.colors = {
      fork: "gold",
      clamp: "black",
      disc: "blue",
      caliper: "red",
      wheel: "titanium",
      shock: "gold",
      master: "black",
      hose: "red",
    };

    this._initScene();
    this._loadManifest().then(() => {
      if (!this.disposed) this.setPlatform(this.activePlatform);
    });
  }

  async _loadManifest() {
    try {
      const res = await fetch("models/manifest.json", { cache: "no-store" });
      if (res.ok) this.manifest = await res.json();
    } catch {}
  }

  _initScene() {
    const w = this.container.clientWidth || 720;
    const h = this.container.clientHeight || 520;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0c10);
    this.scene.fog = new THREE.FogExp2(0x0b0c10, 0.085);

    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.05, 40);
    this.camera.position.set(...CAMERA_ZONES.global.pos);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    // Studio 3-point lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x18181b, 0.65);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(3.2, 4.6, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.1);
    rimLight.position.set(-3.4, 2.4, -2.6);
    this.scene.add(rimLight);

    const accentLight = new THREE.PointLight(0xdc1e2a, 0.9, 5.5);
    accentLight.position.set(0.9, 0.5, -1.3);
    this.scene.add(accentLight);

    this.scene.add(createStudioFloor());

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.minDistance = 0.62;
    this.controls.maxDistance = 5.4;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.target.set(...CAMERA_ZONES.global.target);
    this.controls.update();

    // Interruptible camera: grabbing orbit cancels any tween cleanly
    this.controls.addEventListener("start", () => {
      this.cameraTween = null;
    });

    // ResizeObserver for crisp responsive viewport
    this.resizeObserver = new ResizeObserver(() => {
      if (this.disposed) return;
      const nw = this.container.clientWidth || 1;
      const nh = this.container.clientHeight || 1;
      this.camera.aspect = nw / nh;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(nw, nh);
    });
    this.resizeObserver.observe(this.container);

    // GLTF + Draco loader for Phase 2 drop-in models
    this.gltfLoader = new GLTFLoader();
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
    this.gltfLoader.setDRACOLoader(this.dracoLoader);

    this.clock = new THREE.Clock();
    this._animate();
  }

  _clearRoot() {
    while (this.root.children.length) {
      const child = this.root.children[0];
      this.root.remove(child);
      disposeObject3D(child);
    }
    this.slots = {};
  }

  async setPlatform(platformId) {
    this.activePlatform = PLATFORM_PRESETS[platformId] ? platformId : "yamaha-aerox-50";
    const glbPath = this.manifest?.scooters?.[this.activePlatform];
    this._clearRoot();

    if (glbPath) {
      try {
        const gltf = await this.gltfLoader.loadAsync(glbPath);
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const scale = 1.85 / Math.max(size.x, size.y, size.z, 0.001);
        model.scale.setScalar(scale);
        box.setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.set(-center.x, -box.min.y, -center.z);
        model.traverse((node) => {
          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;
          }
        });
        this.root.add(model);
        this.onModelSourceChange({ mode: "glb", path: glbPath });
        return;
      } catch {
        // Fallback smoothly to procedural modular chassis
      }
    }

    this._buildProceduralScooter(PLATFORM_PRESETS[this.activePlatform]);
    this.onModelSourceChange({ mode: "procedural", path: null });
    this.refreshAllParts();
  }

  _buildProceduralScooter(preset) {
    const r = preset.wheelRadius;
    const frontX = preset.wheelbase * 0.52;
    const rearX = -preset.wheelbase * 0.48;
    const axleY = r;
    const headY = 0.88;
    const headX = frontX - Math.sin(preset.rake) * (headY - axleY);

    this.geom = { r, tireTube: preset.tireTube, frontX, rearX, axleY, headX, headY, rake: preset.rake, preset };

    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(preset.bodyColor),
      metalness: 0.38,
      roughness: 0.34,
      envMapIntensity: 0.9,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(preset.accentColor),
      metalness: 0.45,
      roughness: 0.3,
    });
    const frameMat = makeDarkMetalMaterial(0x1f222a, 0.45);
    const engineMat = makeDarkMetalMaterial(0x3a3f4a, 0.32);

    const chassis = new THREE.Group();
    chassis.name = "scooter_chassis";

    // Rear wheel (fixed reference)
    const rearWheel = this._createWheelMesh(r, preset.tireTube, "stock", "black");
    rearWheel.position.set(rearX, axleY, 0);
    chassis.add(rearWheel);

    // Sculpted fairing / main body silhouette
    const bodyShape = new THREE.Shape();
    if (preset.style === "naked") {
      bodyShape.moveTo(rearX - 0.14, axleY + 0.36);
      bodyShape.quadraticCurveTo(rearX + 0.08, axleY + 0.56, -0.05, axleY + 0.48);
      bodyShape.lineTo(0.22, axleY + 0.14);
      bodyShape.lineTo(headX - 0.04, axleY + 0.16);
      bodyShape.lineTo(headX + 0.08, headY - 0.02);
      bodyShape.lineTo(headX - 0.12, headY + 0.02);
      bodyShape.lineTo(0.18, axleY + 0.28);
      bodyShape.lineTo(rearX + 0.14, axleY + 0.25);
      bodyShape.closePath();
    } else if (preset.style === "stunt") {
      bodyShape.moveTo(rearX - 0.12, axleY + 0.42);
      bodyShape.quadraticCurveTo(-0.22, axleY + 0.58, 0.02, axleY + 0.44);
      bodyShape.lineTo(0.24, axleY + 0.16);
      bodyShape.lineTo(headX + 0.06, headY + 0.04);
      bodyShape.lineTo(headX - 0.08, headY + 0.06);
      bodyShape.lineTo(0.18, axleY + 0.3);
      bodyShape.lineTo(rearX + 0.15, axleY + 0.26);
      bodyShape.closePath();
    } else {
      // Sport Aerox / Jog sleek wedge silhouette
      bodyShape.moveTo(rearX - 0.22, axleY + 0.44);
      bodyShape.quadraticCurveTo(rearX + 0.08, axleY + 0.56, 0.04, axleY + 0.44);
      bodyShape.lineTo(0.24, axleY + 0.12);
      bodyShape.lineTo(headX + 0.12, axleY + 0.22);
      bodyShape.quadraticCurveTo(headX + 0.16, headY - 0.14, headX + 0.04, headY + 0.06);
      bodyShape.lineTo(headX - 0.14, headY + 0.02);
      bodyShape.lineTo(0.16, axleY + 0.26);
      bodyShape.lineTo(rearX + 0.1, axleY + 0.22);
      bodyShape.closePath();
    }

    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.032,
      bevelSegments: 5,
    });
    bodyGeo.translate(0, 0, -0.12);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    chassis.add(bodyMesh);

    // Side racing accent stripe
    const stripeGeo = new THREE.BoxGeometry(0.56, 0.032, 0.315);
    const stripe = new THREE.Mesh(stripeGeo, accentMat);
    stripe.position.set(rearX + 0.32, axleY + 0.39, 0);
    stripe.rotation.z = -0.16;
    chassis.add(stripe);

    // Sculpted seat
    const seatGeo = new THREE.BoxGeometry(0.62, 0.11, 0.24);
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x0f1014, roughness: 0.9, metalness: 0.05 });
    const seat = new THREE.Mesh(seatGeo, seatMat);
    seat.position.set(rearX + 0.32, axleY + 0.51, 0);
    seat.rotation.z = -0.06;
    seat.castShadow = true;
    chassis.add(seat);

    // Floorboard
    const floorGeo = new THREE.BoxGeometry(0.46, 0.045, 0.34);
    const floorBoard = new THREE.Mesh(floorGeo, frameMat);
    floorBoard.position.set(0.14, axleY + 0.07, 0);
    floorBoard.castShadow = true;
    chassis.add(floorBoard);

    // Engine / transmission crankcase block (Minarelli Horizontal/Vertical silhouette)
    const blockGeo = new THREE.CylinderGeometry(0.085, 0.11, 0.44, 18);
    blockGeo.rotateZ(Math.PI / 2);
    const block = new THREE.Mesh(blockGeo, engineMat);
    block.position.set(rearX + 0.24, axleY + 0.02, 0.11);
    block.castShadow = true;
    chassis.add(block);

    // Racing exhaust pipe (subtle dark titanium chamber on right side)
    const pipeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rearX + 0.38, axleY - 0.04, -0.06),
      new THREE.Vector3(rearX + 0.18, axleY - 0.06, -0.18),
      new THREE.Vector3(rearX - 0.05, axleY + 0.08, -0.2),
      new THREE.Vector3(rearX - 0.22, axleY + 0.22, -0.19),
    ]);
    const pipe = new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 28, 0.032, 12, false), makeDarkMetalMaterial(0x4b5563, 0.28));
    pipe.castShadow = true;
    chassis.add(pipe);

    // Handlebar & grips (fixed anchor for master cylinder)
    const barGroup = new THREE.Group();
    barGroup.position.set(headX - 0.04, headY + 0.17, 0);
    const barCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, 0.02, -0.33),
      new THREE.Vector3(0.0, 0.04, -0.16),
      new THREE.Vector3(0.02, 0.0, 0),
      new THREE.Vector3(0.0, 0.04, 0.16),
      new THREE.Vector3(-0.08, 0.02, 0.33),
    ]);
    const bar = new THREE.Mesh(new THREE.TubeGeometry(barCurve, 28, 0.012, 10, false), makeDarkMetalMaterial(0x2a2d36, 0.25));
    barGroup.add(bar);
    [-1, 1].forEach((side) => {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.12, 14), makeRubberMaterial());
      grip.rotation.x = Math.PI / 2;
      grip.position.set(-0.06, 0.022, side * 0.27);
      barGroup.add(grip);
    });
    chassis.add(barGroup);

    // Headlight visor / LED strip
    const ledGeo = new THREE.BoxGeometry(0.03, 0.08, 0.18);
    const ledMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xe0f2fe,
      emissiveIntensity: 1.4,
      roughness: 0.1,
    });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(headX + 0.12, headY - 0.08, 0);
    led.rotation.z = -0.35;
    chassis.add(led);

    this.root.add(chassis);

    // Create named swappable slot groups
    const slotNames = ["fork", "clamp", "wheel", "disc", "caliper", "shock", "master", "hose"];
    slotNames.forEach((name) => {
      const g = new THREE.Group();
      g.name = `slot_${name}`;
      this.root.add(g);
      this.slots[name] = g;
    });
  }

  _createWheelMesh(radius, tireTube, style = "stock", colorId = "titanium") {
    const g = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(radius - tireTube * 0.5, tireTube * 0.62, 18, 42), makeRubberMaterial());
    tire.castShadow = true;
    tire.receiveShadow = true;
    g.add(tire);

    const rimR = radius - tireTube * 0.85;
    const rimMat = style === "stock" ? makeDarkMetalMaterial(0x2d313a, 0.36) : makeAnodizedMaterial(colorId, "#7d8590");

    const rim = new THREE.Mesh(new THREE.TorusGeometry(rimR, 0.018, 12, 36), rimMat);
    g.add(rim);

    // Center hub
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.11, 20), rimMat);
    hub.rotation.x = Math.PI / 2;
    g.add(hub);

    if (style === "potlid") {
      // "Couvercle" solid CNC forged aero disc wheel
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(rimR - 0.01, rimR - 0.01, 0.032, 32), rimMat);
      plate.rotation.x = Math.PI / 2;
      g.add(plate);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(rimR * 0.65, 0.008, 10, 32), makeChromeMaterial());
      trim.position.z = 0.018;
      g.add(trim);
    } else {
      const spokeCount = style === "starry" ? 10 : style === "forged" ? 6 : 5;
      for (let i = 0; i < spokeCount; i++) {
        const a = (i / spokeCount) * Math.PI * 2;
        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(rimR - 0.035, style === "starry" ? 0.016 : 0.026, 0.022),
          rimMat
        );
        spoke.position.set(Math.cos(a) * (rimR * 0.5), Math.sin(a) * (rimR * 0.5), 0);
        spoke.rotation.z = a + (style === "starry" ? 0.28 : 0);
        g.add(spoke);
      }
    }
    return g;
  }

  _replaceSlot(slotName, builderFn, animatePulse = false) {
    const slot = this.slots?.[slotName];
    if (!slot || !this.geom) return;
    while (slot.children.length) {
      const c = slot.children[0];
      slot.remove(c);
      disposeObject3D(c);
    }
    const content = builderFn();
    if (content) {
      slot.add(content);
      if (animatePulse && !this.reducedMotion) {
        content.scale.setScalar(0.93);
        this.pulseTargets.push({ obj: content, start: performance.now(), duration: 280 });
      }
    }
  }

  _buildFork(product, colorId) {
    const { frontX, axleY, headX, headY } = this.geom;
    const g = new THREE.Group();

    const name = (product?.name || "").toLowerCase();
    const specs = product?.specs || {};
    const diamText = `${specs["Diamètre"] || ""} ${specs["Diamètres"] || ""} ${name}`;
    const isInverted = !product ? false : name.includes("invers") || /43|46|33/.test(diamText);
    const isBig = /43|46/.test(diamText);
    const hasCanister = Boolean(product && /gs5|gs6|gs7|gs8|gs9|brr|xt36|x2|x3|pro|max/i.test(name));

    const p0 = new THREE.Vector3(headX, headY - 0.04, 0);
    const p1 = new THREE.Vector3(frontX, axleY, 0);
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());

    const outerMat = product ? makeAnodizedMaterial(colorId, "#e5a92a") : makeDarkMetalMaterial(0x2c303a, 0.35);
    const chromeMat = makeChromeMaterial();
    const footMat = makeDarkMetalMaterial(0x1b1e25, 0.25);

    const upperR = isBig ? 0.028 : isInverted ? 0.023 : 0.016;
    const lowerR = isBig ? 0.02 : isInverted ? 0.017 : 0.021;

    [-0.095, 0.095].forEach((zOff) => {
      const leg = new THREE.Group();
      leg.position.set(mid.x, mid.y, zOff);
      leg.quaternion.copy(quat);

      // Upper tube
      const upper = new THREE.Mesh(
        new THREE.CylinderGeometry(upperR, upperR, len * 0.56, 20),
        isInverted ? outerMat : chromeMat
      );
      upper.position.y = len * 0.2;
      upper.castShadow = true;
      leg.add(upper);

      // Lower tube / slider
      const lower = new THREE.Mesh(
        new THREE.CylinderGeometry(lowerR, lowerR * 0.96, len * 0.52, 20),
        isInverted ? chromeMat : outerMat
      );
      lower.position.y = -len * 0.22;
      lower.castShadow = true;
      leg.add(lower);

      // CNC machined bottom axle foot
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.065, 0.048), footMat);
      foot.position.y = -len * 0.48;
      foot.castShadow = true;
      leg.add(foot);

      // Top preload cap
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(upperR * 0.85, upperR * 0.85, 0.022, 16), outerMat);
      cap.position.y = len * 0.49;
      leg.add(cap);

      // External nitrogen piggyback canister on Pro/MAX/BRR forks
      if (hasCanister) {
        const can = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 16), outerMat);
        can.position.set(0.036, -len * 0.26, 0);
        can.castShadow = true;
        leg.add(can);
        const capRing = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.016, 16), chromeMat);
        capRing.position.set(0.036, -len * 0.19, 0);
        leg.add(capRing);
      }

      g.add(leg);
    });

    // Front wheel axle pin
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.23, 14), chromeMat);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(frontX, axleY, 0);
    g.add(axle);

    return g;
  }

  _buildClamp(product, colorId) {
    const { headX, headY, rake } = this.geom;
    const g = new THREE.Group();
    const isCnc = Boolean(product && /biboshi|vdv|501|cnc/i.test(product.name));
    const mat = product
      ? isCnc
        ? makeAnodizedMaterial(colorId, "#1b1d22")
        : makeDarkMetalMaterial(0x2d323c, 0.35)
      : makeDarkMetalMaterial(0x23262e, 0.48);

    const clampGroup = new THREE.Group();
    clampGroup.position.set(headX, headY - 0.03, 0);
    clampGroup.rotation.z = rake;

    // Lower triple clamp bridge
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.068, isCnc ? 0.036 : 0.026, 0.235), mat);
    bridge.castShadow = true;
    clampGroup.add(bridge);

    // Steering stem tube
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 16), makeChromeMaterial());
    stem.position.y = 0.12;
    clampGroup.add(stem);

    // Pinch rings + stainless bolts
    [-0.095, 0.095].forEach((zOff) => {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, isCnc ? 0.042 : 0.03, 20), mat);
      collar.position.z = zOff;
      clampGroup.add(collar);
    });

    g.add(clampGroup);
    return g;
  }

  _buildWheel(product, colorId) {
    const { r, tireTube, frontX, axleY } = this.geom;
    const name = (product?.name || "").toLowerCase();
    let style = "stock";
    if (product) {
      if (name.includes("couvercle")) style = "potlid";
      else if (name.includes("starry") || name.includes("étoile") || name.includes("violent")) style = "starry";
      else style = "forged";
    }
    const mesh = this._createWheelMesh(r, tireTube, style, colorId);
    mesh.position.set(frontX, axleY, 0);
    return mesh;
  }

  _buildDisc(product, colorId) {
    const { frontX, axleY, r } = this.geom;
    const g = new THREE.Group();
    const isOversize = Boolean(product);
    const discR = isOversize ? Math.min(r * 0.62, 0.165) : Math.min(r * 0.48, 0.125);

    const rotorGroup = new THREE.Group();
    rotorGroup.position.set(frontX, axleY, 0.062);

    // Outer stainless braking track
    const outer = new THREE.Mesh(
      new THREE.RingGeometry(discR * 0.68, discR, 48),
      new THREE.MeshStandardMaterial({ color: 0xd8dee6, metalness: 0.94, roughness: 0.22, side: THREE.DoubleSide })
    );
    rotorGroup.add(outer);

    // Inner anodized carrier spider
    const carrierMat = isOversize ? makeAnodizedMaterial("black", "#17191f") : makeDarkMetalMaterial(0x3a3f4a, 0.4);
    const inner = new THREE.Mesh(
      new THREE.RingGeometry(0.038, discR * 0.7, 32),
      carrierMat
    );
    inner.position.z = -0.001;
    rotorGroup.add(inner);

    // Floating anodized bobbins (like VESR V001 6 bobbins!)
    if (isOversize) {
      const bobMat = makeAnodizedMaterial(colorId, "#2563eb");
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.009, 14), bobMat);
        bob.rotation.x = Math.PI / 2;
        bob.position.set(Math.cos(a) * discR * 0.69, Math.sin(a) * discR * 0.69, 0.001);
        rotorGroup.add(bob);
      }
    }

    g.add(rotorGroup);
    return g;
  }

  _buildCaliper(product, colorId) {
    const { frontX, axleY, r } = this.geom;
    const g = new THREE.Group();
    const isRadial = Boolean(product);
    const mat = isRadial ? makeAnodizedMaterial(colorId, "#dc1e2a") : makeDarkMetalMaterial(0x374151, 0.45);
    const discR = this.config.disc ? Math.min(r * 0.62, 0.165) : Math.min(r * 0.48, 0.125);

    const cal = new THREE.Group();
    cal.position.set(frontX - discR * 0.78, axleY - discR * 0.25, 0.072);
    cal.rotation.z = 0.28;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(isRadial ? 0.088 : 0.062, isRadial ? 0.056 : 0.044, isRadial ? 0.052 : 0.038),
      mat
    );
    body.castShadow = true;
    cal.add(body);

    if (isRadial) {
      // Dual machined piston caps & bracket
      [-0.02, 0.02].forEach((xOff) => {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.056, 16), makeChromeMaterial());
        cap.rotation.x = Math.PI / 2;
        cap.position.set(xOff, 0, 0);
        cal.add(cap);
      });
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.022, 0.014), makeDarkMetalMaterial(0x1f222a, 0.3));
      bracket.position.set(0.025, 0.028, 0.022);
      cal.add(bracket);
    }

    g.add(cal);
    return g;
  }

  _buildShock(product, colorId) {
    const { rearX, axleY } = this.geom;
    const g = new THREE.Group();

    const pTop = new THREE.Vector3(rearX + 0.18, axleY + 0.34, 0.12);
    const pBot = new THREE.Vector3(rearX + 0.04, axleY + 0.02, 0.12);
    const dir = new THREE.Vector3().subVectors(pBot, pTop);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(pTop, pBot).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());

    const shockGroup = new THREE.Group();
    shockGroup.position.copy(mid);
    shockGroup.quaternion.copy(quat);

    const isUpgraded = Boolean(product);
    const springMat = isUpgraded ? makeAnodizedMaterial(colorId, "#e5a92a") : makeDarkMetalMaterial(0x3f434e, 0.45);
    const bodyMat = makeDarkMetalMaterial(0x1a1d24, 0.25);
    const chromeMat = makeChromeMaterial();

    // Damper rod + main body
    shockGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, len * 0.9, 14), chromeMat));
    const upperBody = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len * 0.45, 16), bodyMat);
    upperBody.position.y = len * 0.2;
    shockGroup.add(upperBody);

    // True 3D helical spring
    const spring = new THREE.Mesh(createHelixSpringGeometry(0.032, len * 0.62, 8, 0.0055), springMat);
    spring.position.y = -len * 0.04;
    spring.castShadow = true;
    shockGroup.add(spring);

    // External nitrogen piggyback canister
    if (isUpgraded) {
      const pig = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 16), springMat);
      pig.position.set(0.045, len * 0.24, 0.015);
      pig.castShadow = true;
      shockGroup.add(pig);
    }

    // Eye & clevis mounts
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.015, 0.005, 10, 18), springMat);
    eye.position.y = len * 0.48;
    shockGroup.add(eye);

    const clevis = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.034, 0.028), springMat);
    clevis.position.y = -len * 0.46;
    shockGroup.add(clevis);

    g.add(shockGroup);
    return g;
  }

  _buildMaster(product, colorId) {
    const { headX, headY } = this.geom;
    const g = new THREE.Group();
    const isCnc = Boolean(product);
    const mat = isCnc ? makeAnodizedMaterial(colorId, "#1b1d22") : makeDarkMetalMaterial(0x282b33, 0.5);

    const mc = new THREE.Group();
    mc.position.set(headX - 0.06, headY + 0.195, 0.18);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.032, 0.042), mat);
    mc.add(body);

    // Lever
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.01, 0.12), isCnc ? makeAnodizedMaterial(colorId, "#e5a92a") : makeChromeMaterial());
    lever.position.set(0.038, -0.004, 0.065);
    lever.rotation.y = -0.22;
    mc.add(lever);

    // Fluid reservoir cup on radial CNC master cylinder
    if (isCnc) {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.016, 0.036, 16),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.72, roughness: 0.18 })
      );
      cup.position.set(0.012, 0.036, -0.008);
      mc.add(cup);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.008, 16), mat);
      lid.position.set(0.012, 0.056, -0.008);
      mc.add(lid);
    }

    g.add(mc);
    return g;
  }

  _buildHose(product, colorId) {
    const { frontX, axleY, headX, headY, r } = this.geom;
    const discR = this.config.disc ? Math.min(r * 0.62, 0.165) : Math.min(r * 0.48, 0.125);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(headX - 0.05, headY + 0.18, 0.18),
      new THREE.Vector3(headX + 0.06, headY - 0.02, 0.14),
      new THREE.Vector3((headX + frontX) * 0.52, (headY + axleY) * 0.54, 0.13),
      new THREE.Vector3(frontX - discR * 0.78, axleY - discR * 0.22, 0.095),
    ]);
    const mat = product
      ? makeAnodizedMaterial(colorId, "#dc1e2a")
      : new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.75, metalness: 0.1 });
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.0052, 8, false), mat);
  }

  refreshAllParts() {
    this.setPart("fork", this.config.fork, false);
    this.setPart("clamp", this.config.clamp, false);
    this.setPart("wheel", this.config.wheel, false);
    this.setPart("disc", this.config.disc, false);
    this.setPart("caliper", this.config.caliper, false);
    this.setPart("shock", this.config.shock, false);
    this.setPart("master", this.config.master, false);
    this.setPart("hose", this.config.hose, false);
  }

  setPart(slotName, product, animate = true) {
    this.config[slotName] = product || null;
    const colorId = this.colors[slotName];
    const builders = {
      fork: () => this._buildFork(product, colorId),
      clamp: () => this._buildClamp(product, colorId),
      wheel: () => this._buildWheel(product, colorId),
      disc: () => this._buildDisc(product, colorId),
      caliper: () => this._buildCaliper(product, colorId),
      shock: () => this._buildShock(product, colorId),
      master: () => this._buildMaster(product, colorId),
      hose: () => this._buildHose(product, colorId),
    };
    if (builders[slotName]) {
      this._replaceSlot(slotName, builders[slotName], animate);
      if (slotName === "disc") {
        // Re-align caliper & hose to new disc radius
        this._replaceSlot("caliper", () => this._buildCaliper(this.config.caliper, this.colors.caliper), false);
        this._replaceSlot("hose", () => this._buildHose(this.config.hose, this.colors.hose), false);
      }
    }
  }

  setColor(slotName, colorId) {
    if (slotName === "all") {
      Object.keys(this.colors).forEach((k) => {
        this.colors[k] = colorId;
      });
      this.refreshAllParts();
      return;
    }
    this.colors[slotName] = colorId;
    this.setPart(slotName, this.config[slotName], true);
  }

  focusZone(zoneId) {
    const z = CAMERA_ZONES[zoneId] || CAMERA_ZONES.global;
    this.activeZone = zoneId;
    this.onZoneChange(zoneId);
    const toPos = new THREE.Vector3(...z.pos);
    const toTarget = new THREE.Vector3(...z.target);
    if (this.reducedMotion) {
      this.camera.position.copy(toPos);
      this.controls.target.copy(toTarget);
      this.controls.update();
      return;
    }
    this.cameraTween = {
      fromPos: this.camera.position.clone(),
      toPos,
      fromTarget: this.controls.target.clone(),
      toTarget,
      start: performance.now(),
      duration: 520,
    };
  }

  setAutoRotate(on) {
    this.autoRotate = Boolean(on);
    this.controls.autoRotate = this.autoRotate;
    this.controls.autoRotateSpeed = 1.6;
  }

  _animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this._animate());

    const now = performance.now();
    if (this.cameraTween) {
      const t = Math.min(1, (now - this.cameraTween.start) / this.cameraTween.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      this.camera.position.lerpVectors(this.cameraTween.fromPos, this.cameraTween.toPos, ease);
      this.controls.target.lerpVectors(this.cameraTween.fromTarget, this.cameraTween.toTarget, ease);
      if (t >= 1) this.cameraTween = null;
    }

    if (this.pulseTargets.length) {
      this.pulseTargets = this.pulseTargets.filter((item) => {
        const t = Math.min(1, (now - item.start) / item.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        const s = 0.93 + 0.07 * ease;
        item.obj.scale.setScalar(s);
        return t < 1;
      });
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    this.controls?.dispose();
    this._clearRoot();
    this.envRT?.dispose();
    this.dracoLoader?.dispose();
    this.renderer?.dispose();
    if (this.renderer?.domElement?.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
