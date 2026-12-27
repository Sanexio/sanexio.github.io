import * as THREE from 'three';

const rings = 44, sides = 128;

export function smoothHairHem(mesh) {
  const {shapedHair} = mesh.userData;
  if (!shapedHair || ['hijab', 'turban', 'long', 'medium', 'curls'].includes(shapedHair)) return;
  const {normal} = mesh.geometry.attributes;
  const direction = new THREE.Vector3();
  const surface = new THREE.Vector3();
  for (let row = 33; row <= rings; row++) {
    const blend = .72 * THREE.MathUtils.smoothstep(row, 32, rings);
    for (let column = 0; column < sides; column++) {
      const i = 1 + (row - 1) * sides + column;
      const angle = column * 2 * Math.PI / sides;
      direction.set(-Math.sin(angle), -.14, -Math.cos(angle)).normalize();
      surface.fromBufferAttribute(normal, i).lerp(direction, blend).normalize();
      normal.setXYZ(i, surface.x, surface.y, surface.z);
    }
  }
  normal.needsUpdate = true;
}

export function shapeHair(group, style, female) {
  const scalp = group.children[0];
  const old = scalp.geometry;
  old.computeBoundingBox();
  const {min, max} = old.boundingBox;
  const center = old.boundingBox.getCenter(new THREE.Vector3());
  const cover = style === 'hijab' || style === 'turban';
  const baseWidth = Math.max(.079, (max.x - min.x) / 2);
  const close = ['short', 'side', 'bun', 'ponytail', 'braids'].includes(style);
  const baseDepth = close && female ? .088 : Math.max(.096, (max.z - min.z) / 2);
  const crown = close && female ? 1.711 : Math.max(max.y, female ? 1.690 : 1.705);
  const afro = style === 'afro', curls = style === 'curls';
  const length = {medium: .107, long: .226, curls: .156, hijab: .161}[style] ?? 0;
  const open = ['medium', 'long', 'curls', 'hijab'].includes(style);
  const loft = afro ? .022 : curls ? .016 : cover ? .012 : .006;
  const closeSides = close;
  const fitted = closeSides && female;
  const vertices = [center.x, crown + loft, fitted ? .049 : center.z];
  const indices = [];
  for (let row = 1; row <= rings; row++) {
    for (let i = 0; i < sides; i++) {
      const u = i * 2 * Math.PI / sides;
      const front = Math.max(0, Math.cos(u));
      const rear = Math.max(0, -Math.cos(u));
      const side = Math.abs(Math.sin(u));
      const fraction = row / rings;

      const frontEdge = {short: female ? 1.663 : 1.649, turban: 1.620,
        hijab: 1.645, side: 1.644}[style] ?? 1.65;
      const temple = (cover ? 1.587 : closeSides ? 1.624 : 1.611)
        - (closeSides ? .053 : .043) * rear;
      const part = style === 'turban' ? .027 * front ** 8
        : ['side', 'short', 'medium', 'long', 'curls'].includes(style)
        ? .016 * Math.sin(u + .4) * front
        : style === 'braids' ? .012 * Math.cos(3 * u) * front : 0;
      const hairline = -.009 * Math.exp(-((side / .24) ** 2))
        + .011 * Math.exp(-(((side - .58) / .16) ** 2));
      const rim = (frontEdge + (cover ? 0 : hairline)) * front ** 1.2
        + (1 - front ** 1.2) * temple + part;
      const partOpening = cover ? THREE.MathUtils.smoothstep(front, .67, .95) : front ** 1.7;
      const ends = style === 'medium' ? .006 * Math.cos(2 * u) + .003 * Math.sin(6 * u)
        : !cover && open ? .013 * Math.sin(6 * u) + .008 * Math.cos(17 * u) : 0;
      const drop = (length + ends) * (1 - partOpening) * fraction ** 3;
      const y = rim + (crown + loft - rim) * Math.cos(fraction * Math.PI / 2) - drop;
      const angle = .5 * Math.PI * Math.min(1, fraction * (open ? 1.24 : 1.07));
      const coils = Math.sin(20 * u + fraction * 28) * Math.cos(29 * fraction - 9 * u);
      const folds = Math.sin(11 * u - fraction * 19)
        * (style === 'hijab' ? fraction ** 3 : fraction);
      const strand = Math.sin(29 * u + (style === 'side' ? 16 : 6) * fraction);
      const clumps = Math.sin(11 * u + 20 * fraction) * Math.sin(13 * fraction - 5 * u);
      const curlRelief = (.64 * coils + .36 * clumps) * fraction * (1 - .22 * front * fraction);
      const ripple = (afro ? .016 : curls ? .015 : 0) * curlRelief
        + (cover ? (style === 'turban' ? .008 : .005) * folds : .0011 * strand) * THREE.MathUtils.smoothstep(fraction, .05, .28) * Math.sin(Math.PI * fraction / 2);
      const taper = closeSides ? 1 - .065 * side * fraction ** 2 : 1;
      const sideWidth = baseWidth * taper + (afro ? 1.1 * loft : open ? .72 * loft : .32 * loft)
        + ripple - (open && !cover ? .011 * fraction ** 4 : 0);
      const depth = baseDepth * (open ? 1 : .99) + .58 * loft + ripple;
      const radial = Math.sin(angle);
      const frontAllowance = cover ? (female ? .036 : .021) * front ** 1.5
        : female && style === 'long' ? .016 * front : 0;
      const rimTaper = THREE.MathUtils.smoothstep(fraction, .76, 1);
      // Use the actual crown height so the fitted ellipsoid closes only at its apex.
      const verticalRadius = crown + loft - 1.620;
      const skullRadius = (1 - .021 * rimTaper)
        * Math.sqrt(Math.max(0, 1 - ((y - 1.620) / verticalRadius) ** 2));
      const nape = !cover && !open
        ? (.045 * rear ** .76 + .0018 * rear * Math.cos(5 * u)) * fraction ** 4 : 0;
      const rearShield = !cover && !open
        ? .014 * rear * fraction ** 2 - .042 * rear ** .76 * fraction ** 6 : 0;
      const frontFit = fitted ? .026 * front ** 1.55 * rimTaper : 0;
      // Close cuts tuck their hem into the scalp. Loose ends retain their
      // silhouette, and fabric keeps its own folded edge.
      const inset = !cover && !open
        ? (.008 * front ** 1.5 + .010 * rear + .004 * side) * rimTaper : 0;
      vertices.push(center.x + Math.sin(u) * (fitted ? ((.087 + ripple) * skullRadius - inset)
        : sideWidth * radial + .36 * drop - inset),
      y - nape + (afro || curls ? .005 * curlRelief : .003 * side * Math.sin(2 * u) * fraction),
      fitted ? .049 + Math.cos(u) * ((.116 + ripple) * skullRadius - inset) - rearShield - frontFit
        : center.z + Math.cos(u) * ((depth + frontAllowance) * radial - inset) + (cover ? .49 : -.11) * drop - rearShield);
      const current = 1 + (row - 1) * sides + i;
      const next = 1 + (row - 1) * sides + (i + 1) % sides;
      if (row === 1) indices.push(0, next, current);
      else indices.push(current - sides, next, current, current - sides, next - sides, next);
    }
  }
  // The inward-facing surface closes the hem inside the head and neck.
  const inside = vertices.length / 3;
  vertices.push(center.x, 1.607, .041);
  const hem = inside - sides;
  for (let i = 0; i < sides; i++) {
    // Separate normals keep the inward closure from shading the exposed hair.
    vertices.push(...vertices.slice(3 * (hem + i), 3 * (hem + i + 1)));
    indices.push(inside, inside + 1 + i, inside + 1 + (i + 1) % sides);
  }
  const cap = new THREE.BufferGeometry();
  cap.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  cap.setIndex(indices);
  cap.computeVertexNormals();
  // Both surfaces share a continuous hem around the exposed face.
  scalp.material.side = THREE.DoubleSide;
  scalp.geometry = cap;
  scalp.userData.shapedHair = style;
  old.dispose();
  addBoundStyle(group, scalp, style, center, crown, female);
}

function addBoundStyle(group, scalp, style, center, crown, female) {
  function add(geometry, x, y, z, sx, sy, sz) {
    geometry.scale(sx, sy, sz).translate(x, y, z);
    const piece = new THREE.Mesh(geometry, scalp.material);
    group.add(piece);
    return piece;
  }
  if (style === 'bun') {
    const knot = new THREE.SphereGeometry(1, 32, 24);
    const points = knot.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
      const rib = 1 + .034 * Math.sin(9 * Math.atan2(z, x) + 10 * y);
      points.setXYZ(i, x * rib, y, z * rib);
    }
    knot.computeVertexNormals();
    add(knot, center.x, crown - .004, center.z - .057, .033, .027, .037).userData.hairKnot = true;
  }
  if (style === 'ponytail') {
    for (const [offset, radius] of [[0, .020], [-.017, .0045], [.022, .0035]]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-.052 + offset * .28, 1.593, -.038),
        new THREE.Vector3(-.088 + offset * .65, 1.509, -.038),
        new THREE.Vector3(-.099 + offset, 1.436, .025),
        new THREE.Vector3(-.079 + offset, 1.361 + offset, .072),
      ]);
      const tail = new THREE.TubeGeometry(curve, 32, radius, 12);
      const points = tail.attributes.position;
      for (let row = 0; row <= 32; row++) {
        const t = row / 32;
        const axis = curve.getPointAt(t);
        const taper = THREE.MathUtils.smoothstep(t, 0, .13) * (1 - t ** 1.55);
        for (let sector = 0; sector <= 12; sector++) {
          const index = row * 13 + sector;
          const point = new THREE.Vector3().fromBufferAttribute(points, index);
          point.lerp(axis, 1 - taper);
          points.setXYZ(index, point.x, point.y, point.z);
        }
      }
      tail.computeVertexNormals();
      add(tail, 0, 0, 0, 1, 1, 1);
    }
  }
  if (female && (style === 'bun' || style === 'braids')) {
    const sign = style === 'bun' ? -1 : 1;
    const axis = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sign * .058, 1.616, .057),
      new THREE.Vector3(sign * .090, 1.553, .062),
      new THREE.Vector3(sign * .089, 1.475, .091),
      new THREE.Vector3(sign * .072, 1.390, .119),
    ]);
    for (let strand = 0; strand < 3; strand++) {
      const points = Array.from({length: 35}, (_, i) => {
        const t = i / 34;
        const center = axis.getPointAt(t);
        const angle = 27 * t + strand * Math.PI * 2 / 3;
        const spread = .009 * (1 - .50 * t);
        return center.add(new THREE.Vector3(spread * Math.cos(angle), 0, spread * Math.sin(angle)));
      });
      const path = new THREE.CatmullRomCurve3(points);
      const braid = add(new THREE.TubeGeometry(path, 64, .007, 10), 0, 0, 0, 1, 1, 1);
      braid.userData.sideBraid = true;
      braid.visible = false;
    }
  }
  if (style === 'braids') for (const sign of [-1, 1]) for (let i = 0; i < 10; i++) {
    const x = center.x + sign * (.079 + .0041 * i);
    const z = center.z - .058 + i * .015;
    const length = (female ? .19 : .068) + .025 * Math.sin(i * 1.4);
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x * (.28 + .059 * i), crown - .021 - .002 * i, z * .95),
      new THREE.Vector3(x * (1 - .025 * i), 1.611 + .004 * i, z + .003 * i),
      new THREE.Vector3(x + sign * .005, 1.535, z + .031),
      new THREE.Vector3(x + sign * (.004 + .002 * Math.sin(i * 2)), 1.51 - length, z + .051),
    ]);
    const geometry = new THREE.TubeGeometry(path, 64, .0025, 8);
    const points = geometry.attributes.position;
    for (let row = 0; row <= 64; row++) {
      const axis = path.getPointAt(row / 64);
      for (let sector = 0; sector <= 8; sector++) {
        const index = row * 9 + sector;
        const point = new THREE.Vector3().fromBufferAttribute(points, index);
        point.sub(axis).multiplyScalar(1 + .14 * Math.sin(row * 2.4 + sector * Math.PI * 2 / 8)).add(axis);
        points.setXYZ(index, point.x, point.y, point.z);
      }
    }
    geometry.computeVertexNormals();
    add(geometry, 0, 0, 0, 1, 1, 1).userData.freeBraid = {side: sign, index: i};
  }
}

// The stock hair covers an opening bounded by the forehead, temple and
// occipital meshes. These radial stations follow that boundary in atlas metres.
const scalpRim = [
  [.036,1.704], [.038,1.703], [.043,1.701], [.050,1.695], [.071,1.672],
  [.077,1.653], [.077,1.655], [.080,1.651], [.079,1.629], [.087,1.611],
  [.094,1.619], [.095,1.636], [.091,1.648],
];

export function shapeScalp(mesh) {
  const stock = mesh.geometry;
  const rings = 28, slices = 96;
  const vertices = [];
  const indices = [];
  const crown = 1.711;
  for (let row = 0; row <= rings; row++) {
    const t = Math.max(.0001, row / rings);
    for (let i = 0; i <= slices; i++) {
      const angle = 2 * Math.PI * i / slices;
      const station = Math.min(i, slices - i) * 24 / slices;
      const low = Math.min(scalpRim.length - 2, Math.floor(station));
      const [radius, rimY] = scalpRim[low].map((value, j) =>
        THREE.MathUtils.lerp(value, scalpRim[low + 1][j], station - low));
      const r = (radius + .004) * t + .003 * Math.sin(Math.PI * t);
      const y = crown + (rimY - crown) * t * t - .018 * t ** 8;
      vertices.push(r * Math.sin(angle), y, r * Math.cos(angle) - .012);
      if (row && i) {
        const d = row * (slices + 1) + i;
        const a = d - slices - 2;
        indices.push(a, d - 1, d, a, d, a + 1);
      }
    }
  }
  const cap = new THREE.BufferGeometry();
  cap.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  cap.setIndex(indices);
  cap.computeVertexNormals();
  mesh.geometry = cap;
  stock.dispose();
}
