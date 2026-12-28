import {
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Shape,
  ShapeGeometry,
  SphereGeometry,
} from "three";

// Builds the website as three layers of simple shapes. Every layer faces the viewer
// (+z) and is centred on its own origin; site-scene.js moves them.

const WIDTH = 3.4;
const HEIGHT = 2.3;

function roundedShape(width, height, radius) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

// A flat block with round corners. Its back is at z = 0.
function plate(material, width, height, depth, [x, y, z], radius = Math.min(width, height) / 4) {
  const geometry = new ExtrudeGeometry(roundedShape(width, height, radius), {
    depth,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 3,
    curveSegments: 8,
  });
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
}

function ball(material, radius, [x, y, z]) {
  const mesh = new Mesh(new SphereGeometry(radius, 20, 14), material);
  mesh.position.set(x, y, z);
  return mesh;
}

function createPhoto(texture, width, height, position) {
  const geometry = new ShapeGeometry(roundedShape(width, height, 0.08), 8);
  const { position: points, uv } = geometry.attributes;
  for (let i = 0; i < points.count; i++) {
    uv.setXY(i, points.getX(i) / width + 0.5, points.getY(i) / height + 0.5);
  }

  // Fill the frame without stretching, like object-cover in CSS.
  const ratio = texture.image.width / texture.image.height / (width / height);
  texture.repeat.set(Math.min(1, 1 / ratio), Math.min(1, ratio));
  texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2);

  const mesh = new Mesh(geometry, new MeshBasicMaterial({ map: texture, toneMapped: false }));
  mesh.position.set(...position);
  return mesh;
}

function createInterface(materials, photoTexture) {
  const layer = new Group();
  layer.add(
    plate(materials.base, WIDTH, HEIGHT, 0.08, [0, 0, 0], 0.14),
    plate(materials.raised, WIDTH - 0.16, 0.24, 0.05, [0, HEIGHT / 2 - 0.2, 0.09], 0.08),
    ball(materials.danger, 0.045, [-1.48, HEIGHT / 2 - 0.2, 0.17]),
    ball(materials.primary, 0.045, [-1.34, HEIGHT / 2 - 0.2, 0.17]),
    ball(materials.success, 0.045, [-1.2, HEIGHT / 2 - 0.2, 0.17]),
    // Headline, text and buttons
    plate(materials.strong, 1.55, 0.17, 0.06, [-0.72, 0.5, 0.24]),
    plate(materials.strong, 1.15, 0.17, 0.06, [-0.92, 0.25, 0.24]),
    plate(materials.soft, 1.5, 0.07, 0.03, [-0.745, -0.02, 0.16]),
    plate(materials.soft, 1.36, 0.07, 0.03, [-0.815, -0.16, 0.16]),
    plate(materials.soft, 0.9, 0.07, 0.03, [-1.045, -0.3, 0.16]),
    plate(materials.primary, 0.68, 0.25, 0.09, [-1.155, -0.66, 0.34]),
    plate(materials.raised, 0.62, 0.25, 0.06, [-0.42, -0.66, 0.2]),
    // Frame around the portrait
    plate(materials.raised, 1.22, 1.62, 0.08, [0.9, -0.12, 0.3], 0.12),
  );
  if (photoTexture) layer.add(createPhoto(photoTexture, 1.12, 1.52, [0.9, -0.12, 0.4]));
  return layer;
}

function createServer(materials) {
  const layer = new Group();
  layer.add(plate(materials.base, WIDTH, HEIGHT, 0.08, [0, 0, 0], 0.14));

  [0.68, 0, -0.68].forEach((y, row) => {
    layer.add(plate(materials.raised, WIDTH - 0.4, 0.54, 0.3, [0, y, 0.1], 0.08));
    for (let slot = 0; slot < 4; slot++) {
      layer.add(plate(materials.soft, 0.4, 0.07, 0.03, [-1.12 + slot * 0.5, y + 0.09, 0.42]));
      layer.add(plate(materials.soft, 0.4, 0.07, 0.03, [-1.12 + slot * 0.5, y - 0.09, 0.42]));
    }
    layer.add(ball(materials.light, 0.055, [0.95, y, 0.44]));
    layer.add(ball(row === 1 ? materials.light : materials.success, 0.055, [1.15, y, 0.44]));
  });
  return layer;
}

function createDatabase(materials) {
  const layer = new Group();
  layer.add(plate(materials.base, WIDTH, HEIGHT, 0.08, [0, 0, 0], 0.14));

  const disc = new CylinderGeometry(0.42, 0.42, 0.3, 48);
  const ring = new CylinderGeometry(0.425, 0.425, 0.035, 48);
  [
    { x: -1.05, discs: 3 },
    { x: 0, discs: 5 },
    { x: 1.05, discs: 2 },
  ].forEach(({ x, discs }) => {
    for (let i = 0; i < discs; i++) {
      const y = -0.86 + i * 0.37;
      const body = new Mesh(disc, i === discs - 1 ? materials.primary : materials.raised);
      body.position.set(x, y, 0.56);
      const edge = new Mesh(ring, materials.light);
      edge.position.set(x, y + 0.168, 0.56);
      layer.add(body, edge);
    }
  });
  return layer;
}

function createMaterials() {
  const solid = (options) => new MeshStandardMaterial({ roughness: 0.42, metalness: 0.1, ...options });
  return {
    base: solid(),
    raised: solid(),
    strong: solid(),
    soft: solid(),
    primary: solid({ roughness: 0.3 }),
    danger: solid(),
    success: solid(),
    light: new MeshBasicMaterial({ toneMapped: false }),
  };
}

export function createSiteModel(photoTexture) {
  const materials = createMaterials();
  const layers = [createInterface(materials, photoTexture), createServer(materials), createDatabase(materials)];

  // The model wears the site's own colors, in both themes.
  function applyTheme() {
    const styles = getComputedStyle(document.documentElement);
    const isDark = document.documentElement.dataset.theme === "dark";
    const color = (name) => styles.getPropertyValue(`--${name}`).trim();

    materials.base.color.set(color(isDark ? "border" : "surface"));
    materials.raised.color.set(color("border"));
    if (isDark) materials.raised.color.lerp(new Color(color("control")), 0.5);
    materials.strong.color.set(color("foreground"));
    materials.soft.color.set(color(isDark ? "muted" : "control"));
    materials.primary.color.set(color("primary"));
    materials.danger.color.set(color("danger"));
    materials.success.color.set(color("success"));
    materials.light.color.set(color("primary"));
  }

  return { layers, materials, applyTheme };
}
