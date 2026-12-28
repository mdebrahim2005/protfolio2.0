import {
  AmbientLight,
  BufferGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createSiteModel } from "./site-model";

// Where everything stands at each step of the story: the whole site, then its interface,
// server and database. Between two steps the scene mixes the two poses.
// turn: rotation of the whole model. layers: x, y, z and forward lean of each layer.
const poses = [
  {
    turn: [0.2, -0.56],
    layers: [
      [-0.1, -0.22, 0.95, 0],
      [0.05, 0.08, 0, 0],
      [0.2, 0.38, -0.95, 0],
    ],
  },
  {
    turn: [0.08, -0.3],
    layers: [
      [-0.05, 0, 1.3, 0],
      [0.35, 0.3, -0.9, 0],
      [0.7, 0.6, -2.1, 0],
    ],
  },
  {
    turn: [0.14, 0.42],
    layers: [
      [0.2, 3.9, 1.6, -0.9],
      [0, 0, 0.7, 0],
      [-0.5, 0.4, -1.1, 0],
    ],
  },
  {
    turn: [0.4, -0.38],
    layers: [
      [0.2, 6, 1.4, -1.2],
      [0, 4.2, 0.9, -0.9],
      [0, 0, 0.2, 0],
    ],
  },
];

// Points on a layer where the connections to the next one start.
const ports = [
  [-1.4, -0.85],
  [-0.45, 0.85],
  [0.5, -0.85],
  [1.4, 0.85],
];

// A layer above this height has been lifted away to show the one behind it.
const LIFTED = 1;

// When most of the first frames take longer than this, the device is too slow for the scene.
const SLOW_FRAME = 90; // milliseconds
const TEST_FRAMES = 24;

const mix = MathUtils.lerp;

export function createSiteScene({ canvas, track, photo, onReady, onTooSlow }) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    failIfMajorPerformanceCaveat: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = NeutralToneMapping;

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 60);
  const environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.45;

  const sun = new DirectionalLight("#fff4e0", 2.2);
  sun.position.set(3, 5, 7);
  const lamp = new DirectionalLight("#f5b547", 1.4);
  lamp.position.set(-6, 1, 2);
  scene.add(sun, lamp, new AmbientLight("#ffffff", 0.35));

  const prefersLess = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  let progress = 0;
  let model = null;
  let root = null;
  let wires = null;
  let packets = [];
  let lift = 1;
  let drop = 0;
  let unitsPerPixel = 0;
  let isDisposed = false;
  let isCompiled = false;
  let isInView = true;
  let frames = 0;
  let slowFrames = 0;
  let lastFrame = 0;

  function applyTheme() {
    model.applyTheme();
    // Amber light suits the dark blocks, but would stain the white ones.
    lamp.intensity = document.documentElement.dataset.theme === "dark" ? 1.4 : 0.3;
    sun.color.set(document.documentElement.dataset.theme === "dark" ? "#fff4e0" : "#ffffff");
  }

  const heightOf = (y) => (y > LIFTED ? y * lift : y);

  function build(photoTexture) {
    if (isDisposed) return photoTexture?.dispose();
    model = createSiteModel(photoTexture);
    root = new Group();
    root.add(...model.layers);

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(ports.length * 2 * 2 * 3, 3));
    wires = new LineSegments(geometry, new LineBasicMaterial({ transparent: true, opacity: 0.55 }));
    wires.frustumCulled = false;
    wires.material.color = model.materials.light.color;

    // Requests travelling down to the database, and answers coming back.
    const packetGeometry = new SphereGeometry(0.05, 14, 10);
    packets = ports.map((_, index) => {
      const mesh = new Mesh(packetGeometry, model.materials.light);
      mesh.userData.offset = index / ports.length;
      return mesh;
    });

    root.add(wires, ...packets);
    scene.add(root);
    applyTheme();
    resize();
    // Prepared in the background, so the page does not freeze meanwhile.
    renderer.compileAsync(scene, camera).then(() => {
      if (isDisposed) return;
      isCompiled = true;
      updateLoop();
      onReady();
    });
  }

  // Nothing is drawn while the model is out of view.
  function updateLoop() {
    renderer.setAnimationLoop(isCompiled && isInView && !isDisposed ? render : null);
  }

  function isTooSlow(milliseconds) {
    if (frames > TEST_FRAMES) return false;
    if (frames > 0 && milliseconds - lastFrame > SLOW_FRAME) slowFrames++;
    lastFrame = milliseconds;
    frames++;
    return slowFrames > TEST_FRAMES / 2;
  }

  // Keeps the model beside the text on wide screens, and below it on narrow ones.
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (width === 0 || height === 0) return;
    const isWide = window.matchMedia("(min-width: 64rem)").matches;
    const room = isWide ? { width: width * 0.48, height: height * 0.92 } : { width: width * 0.9, height: height * 0.42 };
    // On a small phone the introduction needs more room, so the model starts lower.
    const intro = track.querySelector("[data-intro]");
    const introEnd = intro.getBoundingClientRect().bottom - track.getBoundingClientRect().top;
    drop = isWide ? 0 : Math.max(0, introEnd + 16 - height * 0.54);
    // On a tall screen a lifted layer has further to go before it is out of view.
    lift = isWide ? 1 : 2.4;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const unitsHigh = Math.max((4.5 * height) / room.width, (3.5 * height) / room.height);
    unitsPerPixel = unitsHigh / height;
    camera.position.z = unitsHigh / 2 / Math.tan(MathUtils.degToRad(camera.fov / 2));
    if (isWide) camera.setViewOffset(width, height, width * -0.225, height * 0.03, width, height);
    else camera.setViewOffset(width, height, 0, height * -0.26, width, height);
  }

  function readProgress() {
    const box = track.getBoundingClientRect();
    const distance = box.height - canvas.clientHeight;
    return MathUtils.clamp(((64 - box.top) / distance) * (poses.length - 1), 0, poses.length - 1);
  }

  const from = new Vector3();
  const to = new Vector3();

  // The points where a wire leaves one layer and arrives at the next.
  function findWire(layerIndex, [x, y]) {
    const [front, back] = [model.layers[layerIndex], model.layers[layerIndex + 1]];
    front.updateMatrix();
    back.updateMatrix();
    from.set(x, y, 0).applyMatrix4(front.matrix);
    to.set(x, y, 0.08).applyMatrix4(back.matrix);
  }

  function placeWires(time) {
    const positions = wires.geometry.attributes.position;
    let vertex = 0;
    for (let layer = 0; layer < 2; layer++) {
      for (const port of ports) {
        findWire(layer, port);
        positions.setXYZ(vertex++, from.x, from.y, from.z);
        positions.setXYZ(vertex++, to.x, to.y, to.z);
      }
    }
    positions.needsUpdate = true;

    packets.forEach((packet, index) => {
      // 0 to 2 is the way down through both gaps, 2 to 4 the way back.
      const trip = ((time * 0.35 + packet.userData.offset) % 1) * 4;
      const depth = trip < 2 ? trip : 4 - trip;
      const layer = depth < 1 ? 0 : 1;
      findWire(layer, ports[index]);
      packet.position.lerpVectors(from, to, Math.min(depth - layer, 1));
    });
  }

  function render(milliseconds) {
    if (isTooSlow(milliseconds)) return onTooSlow();
    const isCalm = prefersLess.matches;
    const time = isCalm ? 0.4 : milliseconds / 1000;
    const target = readProgress();
    progress = isCalm ? Math.round(target) : mix(progress, target, 0.09);
    look.x = mix(look.x, isCalm ? 0 : pointer.x, 0.05);
    look.y = mix(look.y, isCalm ? 0 : pointer.y, 0.05);

    const step = Math.min(Math.floor(progress), poses.length - 2);
    const [a, b] = [poses[step], poses[step + 1]];
    const t = MathUtils.smoothstep(progress - step, 0.1, 0.9);

    // The model comes up as fast as the text above it scrolls away.
    root.position.y = -Math.max(0, drop - progress * canvas.clientHeight) * unitsPerPixel;
    root.rotation.x = mix(a.turn[0], b.turn[0], t) + look.y * 0.16;
    root.rotation.y = mix(a.turn[1], b.turn[1], t) + look.x * 0.3 + (isCalm ? 0 : Math.sin(time * 0.5) * 0.05);
    model.layers.forEach((layer, index) => {
      const [start, end] = [a.layers[index], b.layers[index]];
      const float = isCalm ? 0 : Math.sin(time * 0.9 + index * 1.3) * 0.035;
      layer.position.set(mix(start[0], end[0], t), mix(heightOf(start[1]), heightOf(end[1]), t) + float, mix(start[2], end[2], t));
      layer.rotation.x = mix(start[3], end[3], t);
    });

    placeWires(time);
    renderer.render(scene, camera);
  }

  function handlePointer(event) {
    if (event.pointerType !== "mouse") return;
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  }

  const sizeWatcher = new ResizeObserver(() => model && resize());
  sizeWatcher.observe(canvas);
  const viewWatcher = new IntersectionObserver(([entry]) => {
    isInView = entry.isIntersecting;
    updateLoop();
  });
  viewWatcher.observe(canvas);
  const themeWatcher = new MutationObserver(() => model && applyTheme());
  themeWatcher.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  window.addEventListener("pointermove", handlePointer, { passive: true });

  if (photo) {
    new TextureLoader().load(
      photo,
      (texture) => {
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = 8;
        build(texture);
      },
      undefined,
      () => build(null),
    );
  } else {
    build(null);
  }

  return {
    // Frees the memory on the graphics card when the visitor leaves the page.
    dispose() {
      isDisposed = true;
      renderer.setAnimationLoop(null);
      sizeWatcher.disconnect();
      viewWatcher.disconnect();
      themeWatcher.disconnect();
      window.removeEventListener("pointermove", handlePointer);
      scene.traverse((object) => {
        object.geometry?.dispose();
        for (const material of [object.material ?? []].flat()) {
          material.map?.dispose();
          material.dispose();
        }
      });
      environment.dispose();
      renderer.dispose();
    },
  };
}
