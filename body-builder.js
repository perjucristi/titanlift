// TITANLIFT — corp atletic procedural (folosit de scanner și de scenele 3D ale exercițiilor)
// Lanțul de articulații e identic cu cel din exercise-visuals.js (pelvis > torso > head/arms, pelvis > legs),
// ca pozele/mișcările existente să rămână valabile. Mușchii sunt volume separate, colorate prin matFor(...zone).
export function createAthlete(THREE, { matFor, skinMat, shortsMat, darkSkinMat, hairMat }) {
  const sph = new THREE.SphereGeometry(1, 28, 20);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const dark = darkSkinMat || skinMat;

  // Mușchii sunt volume „lipite" de corp, nu baloane: aplatizăm adâncimea (umflătura) și subțiem ușor lățimea.
  const MUSCLE_FLATTEN = { x: 0.86, y: 0.96, z: 0.5 };   // trunchi: lipit de corp
  const LIMB_FLATTEN = { x: 0.88, y: 0.98, z: 0.82 };    // membre: mușchiul rămâne vizibil peste cilindrul membrului
  let torsoRef = null;
  const add = (parent, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    const isMuscle = geo === sph && mat !== skinMat && mat !== dark && mat !== shortsMat && mat !== hairMat;
    if (isMuscle) {
      const F = parent === torsoRef ? MUSCLE_FLATTEN : LIMB_FLATTEN;
      sx *= F.x; sy *= F.y; sz *= F.z;
      if (parent === torsoRef) z -= (sz / F.z - sz) * Math.sign(z || 0) * 0.35;
    }
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz);
    parent.add(m);
    return m;
  };

  // profil [y, r] (de sus în jos, y negativ) -> LatheGeometry netedă
  const lathe = (pts, segs = 28) => new THREE.LatheGeometry([...pts].sort((a, b) => a[0] - b[0]).map(([y, r]) => new THREE.Vector2(r, y)), segs);
  const interp = (pts, y) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [y0, r0] = pts[i], [y1, r1] = pts[i + 1];
      if ((y <= y0 && y >= y1) || (y >= y0 && y <= y1)) { const t = (y - y0) / (y1 - y0 || 1); return r0 + (r1 - r0) * t; }
    }
    return pts[pts.length - 1][1];
  };

  const athlete = new THREE.Group();
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.96, 0);
  athlete.add(pelvis);

  // ---------------- PELVIS ----------------
  add(pelvis, lathe([[0.1, 0.1], [0.06, 0.15], [0.0, 0.158], [-0.07, 0.15], [-0.12, 0.11]]), shortsMat, 0, 0, 0, 1.12, 1, 0.74);
  [-1, 1].forEach((s) => add(pelvis, sph, matFor("glutes"), s * 0.074, -0.03, -0.066, 0.082, 0.094, 0.076));

  // ---------------- TRUNCHI (V-taper) ----------------
  const torso = new THREE.Group();
  torso.position.set(0, 0.08, 0);
  pelvis.add(torso);
  torsoRef = torso;

  // talie îngustă -> cutie toracică largă -> umeri
  const TORSO = [[0.54, 0.05], [0.5, 0.11], [0.46, 0.165], [0.38, 0.186], [0.3, 0.176], [0.2, 0.15], [0.1, 0.128], [0.0, 0.124]];
  const SX = 1.3, SZ = 0.7;
  add(torso, lathe(TORSO, 40), skinMat, 0, 0, 0, SX, 1, SZ);
  const frontZ = (y) => interp(TORSO, y) * SZ; // suprafața frontală la înălțimea y
  const sideX = (y) => interp(TORSO, y) * SX;

  // Piept: pectorali plini, cu fața laterală bombată și șanț sternal
  [-1, 1].forEach((s) => {
    add(torso, sph, matFor("chest_upper"), s * 0.098, 0.415, frontZ(0.415) - 0.012, 0.106, 0.05, 0.05, 0.28, s * -0.2, s * 0.08);
    add(torso, sph, matFor("chest_mid"), s * 0.104, 0.365, frontZ(0.365) - 0.004, 0.112, 0.058, 0.056, 0.05, s * -0.14, 0);
    add(torso, sph, matFor("chest_lower"), s * 0.098, 0.318, frontZ(0.318) - 0.006, 0.104, 0.04, 0.046, -0.2, s * -0.1, 0);
  });
  add(torso, box, dark, 0, 0.37, frontZ(0.37) + 0.008, 0.008, 0.15, 0.012);

  // Abdomen: 6-pack (3 rânduri x 2) + rând inferior, linia albă și oblicii
  const absY = [0.255, 0.198, 0.142, 0.088];
  absY.forEach((y, i) => {
    const w = i === 3 ? 0.03 : 0.037;
    [-1, 1].forEach((s) => add(torso, sph, matFor("abs"), s * 0.04, y, frontZ(y) - 0.002, w, 0.027, 0.02));
  });
  add(torso, box, dark, 0, 0.17, frontZ(0.17) + 0.012, 0.005, 0.2, 0.006);
  absY.slice(0, 3).forEach((y) => add(torso, box, dark, 0, y - 0.029, frontZ(y) + 0.011, 0.1, 0.004, 0.005));
  [-1, 1].forEach((s) => {
    add(torso, sph, matFor("abs", "obliques"), s * (sideX(0.17) - 0.045), 0.18, frontZ(0.18) * 0.55, 0.05, 0.1, 0.052, 0, 0, s * -0.12);
    // serratus (dinți de fierăstrău sub pectoral)
    for (let k = 0; k < 3; k++) add(torso, sph, matFor("abs", "chest_lower"), s * (sideX(0.3 - k * 0.04) - 0.04), 0.3 - k * 0.045, frontZ(0.3) * 0.5, 0.022, 0.016, 0.03, 0, 0, s * 0.5);
  });

  // Spate: trapez, romboizi, dorsali (aripi), erectori
  add(torso, sph, matFor("traps_upper", "traps_front"), 0, 0.5, -0.02, 0.17, 0.07, 0.08);
  [-1, 1].forEach((s) => add(torso, sph, matFor("traps_upper", "traps_front"), s * 0.095, 0.505, -0.012, 0.09, 0.052, 0.07, 0, 0, s * -0.55));
  add(torso, sph, matFor("traps_mid"), 0, 0.4, -frontZ(0.4) + 0.004, 0.125, 0.115, 0.04);
  [-1, 1].forEach((s) => {
    add(torso, sph, matFor("lats"), s * 0.152, 0.3, -frontZ(0.3) * 0.62, 0.078, 0.17, 0.056, 0, s * 0.3, s * -0.2);
    add(torso, sph, matFor("lats"), s * 0.108, 0.2, -frontZ(0.2) + 0.006, 0.07, 0.11, 0.034, 0, 0, s * -0.1);
    add(torso, sph, matFor("lower_back"), s * 0.044, 0.12, -frontZ(0.12) + 0.004, 0.044, 0.1, 0.036);
  });

  // Cap și gât (gât gros, trapez de legătură)
  const head = new THREE.Group();
  head.position.set(0, 0.52, 0.012);
  torso.add(head);
  add(head, new THREE.CylinderGeometry(0.058, 0.07, 0.11, 22), skinMat, 0, 0.035, -0.005);
  add(head, sph, skinMat, 0, 0.17, 0.012, 0.092, 0.115, 0.104); // craniu
  add(head, sph, skinMat, 0, 0.115, 0.04, 0.074, 0.06, 0.072); // maxilar
  [-1, 1].forEach((s) => add(head, sph, skinMat, s * 0.092, 0.165, 0.005, 0.014, 0.026, 0.016)); // urechi
  // păr scurt: calotă care acoperă doar partea de sus a craniului
  const cap = add(head, new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat || shortsMat, 0, 0.17, 0.006, 0.099, 0.122, 0.11, -0.12, 0, 0);
  cap.rotation.x = -0.12;
  // trăsături discrete: arcadă, ochi, nas, bărbie
  add(head, box, dark, 0, 0.178, 0.097, 0.068, 0.012, 0.018);
  [-1, 1].forEach((s2) => add(head, sph, dark, s2 * 0.03, 0.165, 0.098, 0.011, 0.007, 0.007));
  add(head, sph, skinMat, 0, 0.138, 0.108, 0.014, 0.026, 0.02);
  add(head, box, dark, 0, 0.1, 0.1, 0.034, 0.006, 0.01);

  // ---------------- BRAȚE ----------------
  const ARM_UP = [[0.0, 0.056], [-0.05, 0.062], [-0.12, 0.059], [-0.2, 0.05], [-0.26, 0.042], [-0.305, 0.04]];
  const ARM_LO = [[0.0, 0.045], [-0.05, 0.05], [-0.13, 0.042], [-0.21, 0.034], [-0.27, 0.027]];
  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.272, 0.43, 0);
    torso.add(shoulder);
    // deltoid cu 3 capete (mare, rotunjit)
    add(shoulder, sph, matFor("delt_front"), side * 0.012, 0.006, 0.036, 0.05, 0.064, 0.044);
    add(shoulder, sph, matFor("delt_side", "delt_side_back"), side * 0.034, 0.004, 0, 0.052, 0.072, 0.05);
    add(shoulder, sph, matFor("delt_rear"), side * 0.012, 0.006, -0.036, 0.048, 0.062, 0.042);
    add(shoulder, lathe(ARM_UP, 22), skinMat, side * 0.012, 0, 0);
    add(shoulder, sph, matFor("biceps"), side * 0.012, -0.145, 0.03, 0.052, 0.098, 0.044); // biceps cu "peak"
    add(shoulder, sph, matFor("triceps"), side * 0.012, -0.135, -0.032, 0.05, 0.115, 0.046);
    add(shoulder, sph, matFor("triceps"), side * 0.03, -0.15, -0.012, 0.03, 0.095, 0.036); // cap lateral triceps (potcoavă)

    const elbow = new THREE.Group();
    elbow.position.set(side * 0.012, -0.305, 0);
    shoulder.add(elbow);
    add(elbow, sph, skinMat, 0, 0, -0.004, 0.04, 0.04, 0.042);
    add(elbow, lathe(ARM_LO, 22), skinMat, 0, 0, 0);
    add(elbow, sph, matFor("forearms_front"), side * 0.004, -0.08, 0.012, 0.045, 0.092, 0.042); // brahioradial / flexori
    add(elbow, sph, matFor("forearms_back"), -side * 0.004, -0.09, -0.014, 0.038, 0.082, 0.036); // extensori

    const hand = new THREE.Group();
    hand.position.set(0, -0.285, 0);
    elbow.add(hand);
    add(hand, sph, skinMat, 0, -0.012, 0, 0.034, 0.05, 0.03); // palmă
    add(hand, sph, skinMat, 0, -0.056, 0.008, 0.03, 0.03, 0.026); // degete încleștate
    return { shoulder, elbow, hand };
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // ---------------- PICIOARE ----------------
  const THIGH = [[0.0, 0.088], [-0.1, 0.094], [-0.22, 0.082], [-0.34, 0.063], [-0.44, 0.052]];
  const SHIN = [[0.0, 0.052], [-0.08, 0.058], [-0.16, 0.048], [-0.28, 0.036], [-0.38, 0.03]];
  const buildLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.098, -0.04, 0);
    pelvis.add(hip);
    add(hip, lathe(THIGH, 26), skinMat, 0, 0, 0);
    add(hip, sph, matFor("quads"), side * 0.012, -0.2, 0.04, 0.074, 0.19, 0.062); // cvadriceps
    add(hip, sph, matFor("quads"), side * 0.05, -0.27, 0.014, 0.034, 0.13, 0.04, 0, 0, side * -0.1); // vastus lateral (teardrop)
    add(hip, sph, matFor("quads"), -side * 0.03, -0.34, 0.03, 0.032, 0.07, 0.034); // vastus medial
    add(hip, sph, matFor("hamstrings"), 0, -0.2, -0.042, 0.068, 0.18, 0.056);
    add(hip, sph, matFor("adductors"), -side * 0.042, -0.15, 0.004, 0.044, 0.14, 0.05);

    const knee = new THREE.Group();
    knee.position.set(0, -0.44, 0);
    hip.add(knee);
    add(knee, sph, skinMat, 0, 0, 0.01, 0.054, 0.054, 0.054);
    add(knee, lathe(SHIN, 24), skinMat, 0, 0, 0);
    add(knee, sph, matFor("calves", "calves_front"), side * 0.008, -0.13, -0.03, 0.054, 0.12, 0.05); // gambă "diamant"
    add(knee, sph, matFor("calves", "calves_front"), -side * 0.018, -0.15, -0.024, 0.036, 0.1, 0.04);
    add(knee, sph, matFor("calves", "calves_front"), 0, -0.1, 0.034, 0.03, 0.12, 0.03); // tibial

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.37, 0);
    knee.add(ankle);
    add(knee, box, shortsMat, 0, -0.43, 0.05, 0.094, 0.06, 0.21); // pantof
    return { hip, knee, ankle };
  };
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  return { athlete, pelvis, torso, head, leftArm, rightArm, leftLeg, rightLeg };
}
