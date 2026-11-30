/* =============================================================
   three-scenes.js — the real 3D barber pole in the hero (three.js)
   Glass tube, chrome + black caps, glowing globe; the stripes turn
   and it leans toward your mouse.
   Built from simple shapes in code — no model files.

   PERFORMANCE
   - three.js is downloaded only AFTER the page has finished loading
     and the browser is idle, so it never slows down the first view.
   - Phones/tablets ("low power") get a lighter version: cheaper glass,
     fewer shape details, lower sharpness and 30 frames per second.
   - It only animates while the pole is on screen.
   ============================================================= */

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
let THREE; // filled in by boot() once the library has loaded

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Touch devices, small screens and weak processors get the light version
const lowPower =
  window.matchMedia("(max-width: 767px), (pointer: coarse)").matches ||
  (navigator.hardwareConcurrency || 8) <= 4 ||
  (navigator.deviceMemory || 8) <= 4;

// All the quality knobs in one place
const Q = lowPower
  ? { pixelRatio: 1.25, antialias: false, segments: 40, sphere: [32, 20], lathe: 40, texture: 256, glass: "cheap", bulb: false, fps: 30 }
  : { pixelRatio: 2, antialias: true, segments: 96, sphere: [64, 48], lathe: 72, texture: 512, glass: "real", bulb: true, fps: 60 };

/* ---------- Shared helpers ---------- */

function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: Q.antialias,
    alpha: true,
    powerPreference: lowPower ? "low-power" : "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, Q.pixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0); // transparent: the page shows through
  return renderer;
}

// A fake photo studio (dark room + bright softboxes). Metal and glass need
// something to REFLECT — this is what makes chrome look like chrome.
function createStudio(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();
  studio.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(30, 30, 30),
      new THREE.MeshBasicMaterial({ color: 0x0f0f0f, side: THREE.BackSide })
    )
  );
  const softbox = (w, h, brightness, x, y, z, tint = 0xffffff) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(brightness), side: THREE.DoubleSide })
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  };
  softbox(5, 14, 5, -9, 2, 4); // big light on the left
  softbox(3, 14, 7, 9, 0, 2); // strip light on the right
  softbox(12, 3, 3, 0, 10, 2); // top light
  softbox(8, 6, 1.6, 0, -2, 11); // soft front fill
  softbox(6, 6, 3, 4, -6, -9, 0xffc800); // warm yellow kicker (shop colour)
  const env = pmrem.fromScene(studio, 0.035).texture;
  pmrem.dispose();
  return env;
}

// Keeps the canvas the same size as its box
function fitToElement(renderer, camera, element) {
  const resize = () => {
    const w = element.clientWidth;
    const h = element.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(element);
  resize();
}

// Animate only while the element is on screen, at most Q.fps frames per second
function animateWhileVisible(element, frame) {
  const minGap = 1000 / Q.fps - 2; // ms between drawn frames (small margin for timer jitter)
  let visible = false;
  let rafId = 0;
  let last = performance.now();
  const loop = (now) => {
    if (visible) rafId = requestAnimationFrame(loop);
    if (now - last < minGap) return; // skip this screen refresh → saves battery
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    frame(dt, now / 1000);
  };
  new IntersectionObserver(
    ([entry]) => {
      const wasVisible = visible;
      visible = entry.isIntersecting;
      if (visible && !wasVisible) {
        last = performance.now();
        rafId = requestAnimationFrame(loop);
      } else if (!visible) {
        cancelAnimationFrame(rafId);
      }
    },
    { rootMargin: "120px" }
  ).observe(element);
  frame(0, performance.now() / 1000); // draw the first picture right away
}

// Turns a list of [radius, height] points into a smooth "turned" part (like a lathe)
function lathe(points, material) {
  return new THREE.Mesh(
    new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), Q.lathe),
    material
  );
}

// Mouse position from -1 to 1 (only used on computers with a mouse)
const pointer = { x: 0, y: 0 };
if (!lowPower) {
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );
}

/* =============================================================
   THE BARBER POLE
   ============================================================= */

// Red / white / blue diagonal stripes, drawn on a canvas that tiles seamlessly
function stripeTexture() {
  const size = Q.texture;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  g.fillStyle = "#f7f7f5";
  g.fillRect(0, 0, size, size);
  const band = size / 4; // red, white, blue, white
  for (let k = -8; k < 8; k++) {
    const kind = ((k % 4) + 4) % 4;
    if (kind === 1 || kind === 3) continue; // white = background
    g.fillStyle = kind === 0 ? "#c8102e" : "#1f3fae";
    g.beginPath();
    g.moveTo(k * band, 0);
    g.lineTo((k + 1) * band, 0);
    g.lineTo((k + 1) * band + size, size);
    g.lineTo(k * band + size, size);
    g.closePath();
    g.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = lowPower ? 2 : 8;
  return texture;
}

// Soft white glow around the globe
function haloTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const g = canvas.getContext("2d");
  const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,250,235,0.95)");
  gradient.addColorStop(0.35, "rgba(255,245,220,0.35)");
  gradient.addColorStop(1, "rgba(255,245,220,0)");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Real glass (computers) vs. a cheap shiny see-through glass (phones).
// "transmission" draws the scene twice per frame — too heavy for phones.
function glassMaterial() {
  if (Q.glass === "real") {
    return new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.03,
      transmission: 1,
      thickness: 0.12,
      ior: 1.5,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.5,
    });
  }
  return new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.1,
    roughness: 0.04,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    envMapIntensity: 2.4,
  });
}

function buildPole() {
  const pole = new THREE.Group();
  const seg = Q.segments;

  const chrome = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, metalness: 1, roughness: 0.1 });
  const blackGloss = lowPower
    ? new THREE.MeshStandardMaterial({ color: 0x0b0b0b, metalness: 0.4, roughness: 0.22 })
    : new THREE.MeshPhysicalMaterial({ color: 0x090909, metalness: 0.3, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 });

  const tubeH = 3.0;
  const stripeR = 0.4;

  // Striped inner cylinder — this is the part that turns
  const texture = stripeTexture();
  const circumference = 2 * Math.PI * stripeR;
  texture.repeat.set(2, tubeH / (circumference / 2)); // keeps the stripes at ~45°
  const stripes = new THREE.Mesh(
    new THREE.CylinderGeometry(stripeR, stripeR, tubeH, seg, 1, true),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.32, metalness: 0 })
  );
  pole.add(stripes);

  // Glass tube around it
  pole.add(new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, tubeH, seg, 1, true), glassMaterial()));

  // Chrome rims where the glass meets the caps
  [tubeH / 2, -tubeH / 2].forEach((y) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.022, 12, seg), chrome);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = y;
    pole.add(rim);
  });

  // Top cap (black, turned shape) + chrome band
  pole.add(
    lathe(
      [
        [0.0, 1.5],
        [0.49, 1.5],
        [0.52, 1.53],
        [0.6, 1.57],
        [0.62, 1.63],
        [0.62, 1.79],
        [0.58, 1.85],
        [0.42, 1.88],
        [0.3, 1.9],
        [0.0, 1.9],
      ],
      blackGloss
    )
  );
  const topBand = new THREE.Mesh(new THREE.CylinderGeometry(0.627, 0.627, 0.05, seg), chrome);
  topBand.position.y = 1.71;
  pole.add(topBand);

  // Glowing frosted globe on top
  const globeY = 2.38;
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, Q.sphere[0], Q.sphere[1]),
    lowPower
      ? new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, emissive: 0xfff3dc, emissiveIntensity: 0.9 })
      : new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.45,
          metalness: 0,
          emissive: 0xfff3dc,
          emissiveIntensity: 0.85,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
        })
  );
  globe.position.y = globeY;
  pole.add(globe);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: haloTexture(), transparent: true, depthWrite: false, opacity: 0.6 })
  );
  halo.scale.set(2.5, 2.5, 1);
  halo.position.y = globeY;
  pole.add(halo);

  // A small light inside the globe (adds work for every pixel → computers only)
  if (Q.bulb) {
    const bulb = new THREE.PointLight(0xfff1d6, 3, 2.5);
    bulb.position.y = globeY;
    pole.add(bulb);
  }

  // Bottom cap (black dome) + chrome band + little chrome tip
  pole.add(
    lathe(
      [
        [0.0, -2.26],
        [0.16, -2.25],
        [0.34, -2.19],
        [0.49, -2.07],
        [0.59, -1.91],
        [0.63, -1.76],
        [0.63, -1.6],
        [0.58, -1.54],
        [0.49, -1.5],
        [0.0, -1.5],
      ],
      blackGloss
    )
  );
  const bottomBand = new THREE.Mesh(new THREE.CylinderGeometry(0.637, 0.637, 0.05, seg), chrome);
  bottomBand.position.y = -1.68;
  pole.add(bottomBand);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), chrome);
  tip.position.y = -2.28;
  pole.add(tip);

  pole.position.y = -0.3; // centre it vertically
  return { pole, stripes };
}

function startPole() {
  const stage = document.querySelector("[data-pole-stage]");
  const canvas = document.querySelector("[data-pole-canvas]");
  if (!stage || !canvas) return;

  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  scene.environment = createStudio(renderer);

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  camera.position.set(0, 0.2, 13);
  camera.lookAt(0, 0, 0);

  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(4, 5, 6);
  scene.add(key);

  const { pole, stripes } = buildPole();
  const holder = new THREE.Group(); // leans toward the mouse
  holder.add(pole);
  scene.add(holder);

  fitToElement(renderer, camera, stage);

  const spinSpeed = reduceMotion ? 0.25 : 1.3;
  let first = true;
  animateWhileVisible(stage, (dt, t) => {
    stripes.rotation.y -= dt * spinSpeed; // the classic "endless stripes" effect
    holder.rotation.z += (-pointer.x * 0.08 - holder.rotation.z) * 0.06;
    holder.rotation.x += (pointer.y * 0.06 - holder.rotation.x) * 0.06;
    holder.position.y = reduceMotion ? 0 : Math.sin(t * 1.1) * 0.06;
    renderer.render(scene, camera);
    if (first) {
      first = false;
      stage.classList.add("is-3d"); // fade the 3D pole in
    }
  });
}

/* ---------- Go: wait for the page to finish loading, then for an idle moment ---------- */
async function boot() {
  try {
    THREE = await import(THREE_URL);
    startPole();
  } catch (error) {
    console.warn("3D pole unavailable:", error);
  }
}

function whenIdle(fn) {
  if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 2000 });
  else setTimeout(fn, 600);
}

if (document.readyState === "complete") whenIdle(boot);
else window.addEventListener("load", () => whenIdle(boot), { once: true });
