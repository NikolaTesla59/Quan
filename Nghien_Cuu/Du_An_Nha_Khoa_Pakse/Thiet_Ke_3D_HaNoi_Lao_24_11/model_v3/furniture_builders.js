// ============================================================================
// MODULE 3: ULTRA-DETAILED SCULPTED FURNITURE, CHAIRS, CHANDELIERS & MEDICAL UNITS
// ============================================================================

function buildCurvedReceptionCounter(parent, cx, cy, cz, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // Sweeping curved arc desk shape facing -Z in local coords (center of arc behind counter at +Z)
    const rOut = 2.05, rIn = 1.48;
    const sweep = Math.PI * 0.56;
    const aStart = Math.PI * 0.5 - sweep / 2, aEnd = Math.PI * 0.5 + sweep / 2;

    function makeArcShape(ri, ro, a0, a1) {
        const s = new THREE.Shape();
        s.absarc(0, 0, ro, a0, a1, false);
        s.absarc(0, 0, ri, a1, a0, true);
        s.closePath();
        return s;
    }

    // Because rotateX(-PI/2) maps 2D +Y -> 3D -Z, placing arcCenterZ = +1.70 makes convex front curve sit neatly at Z = -0.35!
    const arcCenterZ = 1.70;

    // 1. Lower recessed champagne kickplate + warm floor glow
    const plinthG = new THREE.ExtrudeGeometry(makeArcShape(rIn + 0.08, rOut - 0.06, aStart, aEnd), { depth: 0.34, bevelEnabled: false, curveSegments: 32 });
    plinthG.rotateX(-Math.PI / 2);
    const plinth = new THREE.Mesh(plinthG, MAT.wallArchTan);
    plinth.position.set(0, 0, arcCenterZ);
    plinth.castShadow = true; plinth.receiveShadow = true;
    g.add(plinth);

    // 2. Main curved marble body (Gold-veined white Onyx stone Y: 0.34 .. 1.05, P02)
    const bodyG = new THREE.ExtrudeGeometry(makeArcShape(rIn, rOut, aStart, aEnd), { depth: 0.72, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, curveSegments: 36 });
    bodyG.rotateX(-Math.PI / 2);
    const body = new THREE.Mesh(bodyG, MAT.marbleOnyxGold);
    body.position.set(0, 0.34, arcCenterZ);
    body.castShadow = true; body.receiveShadow = true;
    g.add(body);
    // Warm recessed under-kickplate LED strip casting soft amber glow onto marble floor (P02)
    const kickGlowG = new THREE.ExtrudeGeometry(makeArcShape(rOut - 0.04, rOut - 0.01, aStart, aEnd), { depth: 0.025, bevelEnabled: false, curveSegments: 32 });
    kickGlowG.rotateX(-Math.PI / 2);
    const kickGlow = new THREE.Mesh(kickGlowG, MAT.coveWarm);
    kickGlow.position.set(0, 0.005, arcCenterZ);
    g.add(kickGlow);

    // 3. Curved gold reveal bands
    [0.34, 0.72, 1.05].forEach(ry => {
        const bandG = new THREE.ExtrudeGeometry(makeArcShape(rOut - 0.01, rOut + 0.018, aStart, aEnd), { depth: 0.022, bevelEnabled: false, curveSegments: 36 });
        bandG.rotateX(-Math.PI / 2);
        const band = new THREE.Mesh(bandG, MAT.gold);
        band.position.set(0, ry, arcCenterZ);
        g.add(band);
    });

    // 4. Sculpted 3D Shield Tooth Emblem on RIGHT-Front Wing (+X) & "DENTAL CLINIC" Badge on LEFT-Front Wing (-X) (P02!)
    const shieldG = new THREE.Group();
    const shieldAngle = 0.36; // +X right wing of front marble arc facing -Z lobby
    shieldG.position.set(Math.sin(shieldAngle) * (rOut + 0.03), 0.56, arcCenterZ - Math.cos(shieldAngle) * (rOut + 0.03));
    shieldG.rotation.y = Math.PI - shieldAngle;

    const sShape = new THREE.Shape();
    sShape.moveTo(0, -0.40);
    sShape.bezierCurveTo(0.30, -0.26, 0.34, 0.05, 0.32, 0.34);
    sShape.lineTo(0, 0.42);
    sShape.lineTo(-0.32, 0.34);
    sShape.bezierCurveTo(-0.34, 0.05, -0.30, -0.26, 0, -0.40);

    const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(sShape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012 }), MAT.gold);
    shieldG.add(rim);

    // Symmetrical 3D Tooth Relief inside Shield
    const tShape = new THREE.Shape();
    tShape.moveTo(0, 0.16);
    tShape.bezierCurveTo(-0.10, 0.24, -0.22, 0.18, -0.20, 0.02);
    tShape.bezierCurveTo(-0.18, -0.12, -0.13, -0.26, -0.08, -0.26);
    tShape.bezierCurveTo(-0.04, -0.26, -0.02, -0.12, 0, -0.12);
    tShape.bezierCurveTo(0.02, -0.12, 0.04, -0.26, 0.08, -0.26);
    tShape.bezierCurveTo(0.13, -0.26, 0.18, -0.12, 0.20, 0.02);
    tShape.bezierCurveTo(0.22, 0.18, 0.10, 0.24, 0, 0.16);
    const toothRelief = new THREE.Mesh(new THREE.ExtrudeGeometry(tShape, { depth: 0.028, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006 }), MAT.coveWarm);
    toothRelief.position.z = 0.055;
    shieldG.add(toothRelief);
    g.add(shieldG);

    // "DENTAL CLINIC" Gold Badge Flush on LEFT-Front Wing (-X) completely separated from Shield
    const dcAngle = -0.36;
    const dcMat = MAT.makeSignMat('DENTAL CLINIC', 'rgba(0,0,0,0)', '#d1a858');
    const dcPlaque = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.24), dcMat);
    dcPlaque.position.set(Math.sin(dcAngle) * (rOut + 0.025), 0.62, arcCenterZ - Math.cos(dcAngle) * (rOut + 0.025));
    dcPlaque.rotation.y = Math.PI - dcAngle;
    g.add(dcPlaque);

    // 5. Delicate clear glass flower vase moved cleanly to FAR RIGHT (+1.32) away from wall logo + 2 low iMacs + 2 white swivel task chairs
    addContactShadow(g, 0, 0, 0.05, 4.2, 2.1, MAT);
    addCyl(g, 1.32, 1.07, 0.22, 0.065, 0.085, 0.20, MAT.glassClear, 18);
    for (let b = 0; b < 8; b++) {
        const ang = (b / 8) * Math.PI * 2;
        const stem = addCyl(g, 1.32, 1.22, 0.22, 0.004, 0.004, 0.26, MAT.gold, 6, false);
        stem.rotation.z = Math.cos(ang) * 0.40;
        stem.rotation.x = Math.sin(ang) * 0.40;
        const leafCluster = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 1), MAT.gold);
        leafCluster.position.set(1.32 + Math.cos(ang) * 0.11, 1.42 + (b % 3) * 0.03, 0.22 + Math.sin(ang) * 0.11);
        g.add(leafCluster);
    }
    [-0.45, 0.35].forEach(mx => {
        // Low-profile iMac + wireless white keyboards, mice & reception desk card holder (P02)
        addBox(g, mx - 0.05, 1.07, -0.03, mx + 0.05, 1.085, 0.07, MAT.chrome, false);
        addBox(g, mx - 0.018, 1.085, 0.015, mx + 0.018, 1.19, 0.04, MAT.chrome, false);
        addBox(g, mx - 0.22, 1.14, 0.02, mx + 0.22, 1.41, 0.038, MAT.chrome);
        addBox(g, mx - 0.205, 1.155, 0.038, mx + 0.205, 1.395, 0.042, MAT.screenMacOS, false);
        addBox(g, mx - 0.14, 1.07, 0.12, mx + 0.08, 1.082, 0.20, MAT.dentalWhite, false); // Keyboard
        addBox(g, mx + 0.12, 1.07, 0.13, mx + 0.17, 1.084, 0.19, MAT.dentalWhite, false); // Mouse
    });
    // Desk Brochure/Stand holder on far left wing (-1.28)
    addBox(g, -1.34, 1.07, 0.16, -1.20, 1.24, 0.22, MAT.gold, false);

    buildOfficeSwivelChair(g, -0.45, 0, 0.56, Math.PI, MAT.fabricCream, MAT);
    buildOfficeSwivelChair(g, 0.35, 0, 0.56, Math.PI, MAT.fabricCream, MAT);

    parent.add(g);
    return g;
}

// High-back Ribbed Office / Conference Swivel Chair (P02, P06, P14, P15)
function buildOfficeSwivelChair(parent, cx, cy, cz, rotY, upholsteryMat, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // 5-star chrome wheel base
    addCyl(g, 0, 0.07, 0, 0.032, 0.038, 0.38, MAT.chrome, 12);
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const leg = addBox(g, -0.015, 0.055, 0, 0.015, 0.085, 0.30, MAT.chrome, false);
        leg.position.set(Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15);
        leg.rotation.y = a;
        addCyl(g, Math.sin(a) * 0.28, 0, Math.cos(a) * 0.28, 0.025, 0.025, 0.05, MAT.darkWalnut, 10, false);
    }
    // Contoured beveled seat & tall ribbed backrest
    addBeveledBox(g, 0, 0.44, 0, 0.48, 0.09, 0.48, 0.08, upholsteryMat, 0.02);
    const back = addBeveledBox(g, 0, 0, 0, 0.45, 0.62, 0.08, 0.08, upholsteryMat, 0.02);
    back.position.set(0, 0.50, -0.22);
    back.rotation.x = -0.12;
    // Horizontal chrome/upholstery armrests
    [-0.25, 0.25].forEach(ax => {
        addBox(g, ax - 0.015, 0.48, -0.08, ax + 0.015, 0.65, -0.04, MAT.chrome, false);
        addBeveledBox(g, ax, 0.65, 0.02, 0.04, 0.03, 0.30, 0.015, upholsteryMat, 0.008);
    });

    parent.add(g);
    return g;
}

// Curved-back Gold-Leg Cafe / Guest Chair (P03, P04, P05, P06, P09)
function buildCafeGoldChair(parent, cx, cy, cz, rotY, upholsteryMat, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // 4 slim angled gold tubular legs
    [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].forEach(([lx, lz]) => {
        const leg = addCyl(g, lx, 0, lz, 0.013, 0.010, 0.44, MAT.gold, 10);
        leg.rotation.z = -lx * 0.22;
        leg.rotation.x = lz * 0.22;
    });

    // Round beveled seat cushion
    addCyl(g, 0, 0.43, 0, 0.23, 0.22, 0.075, upholsteryMat, 20);
    // Gold seat apron ring
    addCyl(g, 0, 0.42, 0, 0.22, 0.22, 0.02, MAT.gold, 20, false);

    // Wrap-around curved ergonomic backrest (ExtrudeGeometry arc)
    const backShape = new THREE.Shape();
    backShape.absarc(0, 0, 0.24, Math.PI * 0.12, Math.PI * 0.88, false);
    backShape.absarc(0, 0, 0.19, Math.PI * 0.88, Math.PI * 0.12, true);
    backShape.closePath();
    const backG = new THREE.ExtrudeGeometry(backShape, { depth: 0.28, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, curveSegments: 20 });
    backG.rotateX(-Math.PI / 2);
    const backMesh = new THREE.Mesh(backG, upholsteryMat);
    backMesh.position.set(0, 0.56, 0.02);
    backMesh.castShadow = true;
    g.add(backMesh);

    // Gold vertical back supports
    [-0.14, 0.14].forEach(bx => addCyl(g, bx, 0.45, -0.18, 0.012, 0.012, 0.18, MAT.gold, 8, false));

    parent.add(g);
    return g;
}

// Tulip Pedestal Marble Cafe Table + Open Laptop (P03, P04, P05)
function buildCafeTableSet(parent, cx, cy, cz, chairAngleOffset, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);

    // Flared Tulip Pedestal using LatheGeometry
    const pts = [
        new THREE.Vector2(0.28, 0.0),
        new THREE.Vector2(0.28, 0.025),
        new THREE.Vector2(0.11, 0.14),
        new THREE.Vector2(0.055, 0.36),
        new THREE.Vector2(0.065, 0.62),
        new THREE.Vector2(0.20, 0.72),
        new THREE.Vector2(0.0, 0.72)
    ];
    const base = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), MAT.dentalWhite);
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);
    // Gold floor trim ring
    addCyl(g, 0, 0.0, 0, 0.285, 0.285, 0.018, MAT.gold, 28, false);
    // Round white marble tabletop
    addCyl(g, 0, 0.72, 0, 0.46, 0.46, 0.03, MAT.marbleWhite, 32);

    // Open silver laptop on table
    addBox(g, -0.16, 0.75, -0.10, 0.16, 0.762, 0.12, MAT.chrome, false);
    const screen = addBox(g, -0.16, 0.76, -0.11, 0.16, 0.96, -0.098, MAT.chrome, false);
    screen.rotation.x = -0.22;
    addBox(g, -0.145, 0.78, -0.095, 0.145, 0.94, -0.092, MAT.screenMacOS, false).rotation.x = -0.22;

    // 3 Curved-Back Beige Cafe Chairs arranged evenly around table + floor contact shadow
    addContactShadow(g, 0, 0, 0, 1.9, 1.9, MAT);
    for (let i = 0; i < 3; i++) {
        const a = chairAngleOffset + (i * Math.PI * 2) / 3;
        buildCafeGoldChair(g, Math.cos(a) * 0.66, 0, Math.sin(a) * 0.66, Math.atan2(-Math.cos(a), -Math.sin(a)), MAT.leatherTan, MAT);
    }

    parent.add(g);
    return g;
}

// Plush Barrel / Tub Armchair (P04, P05, P42, P43)
function buildBarrelArmchair(parent, cx, cy, cz, rotY, fabricMat, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // Thick round seat cushion + floor contact shadow
    addContactShadow(g, 0, 0, 0, 1.05, 1.05, MAT);
    addCyl(g, 0, 0.06, 0, 0.40, 0.39, 0.34, fabricMat, 24);
    addCyl(g, 0, 0.0, 0, 0.36, 0.36, 0.06, MAT.darkWalnut, 20);

    // Curved U-shaped wrap-around barrel back & arms
    const backShape = new THREE.Shape();
    backShape.absarc(0, 0, 0.43, -Math.PI * 0.15, Math.PI * 1.15, false);
    backShape.absarc(0, 0, 0.30, Math.PI * 1.15, -Math.PI * 0.15, true);
    backShape.closePath();
    const backG = new THREE.ExtrudeGeometry(backShape, { depth: 0.44, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, curveSegments: 24 });
    backG.rotateX(-Math.PI / 2);
    const backMesh = new THREE.Mesh(backG, fabricMat);
    backMesh.position.set(0, 0.38, 0);
    backMesh.castShadow = true; backMesh.receiveShadow = true;
    g.add(backMesh);

    parent.add(g);
    return g;
}

// Sculpted Lounge Sofa with Beveled Cushions & Pillows (P04, P05, P42, P43)
function buildSofa(parent, cx, cy, cz, rotY, len, pillowMat, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // Brass recessed plinth base
    addBeveledBox(g, 0, 0, 0, len - 0.08, 0.08, 0.80, 0.04, MAT.gold, 0.005);
    // Frame deck
    addBeveledBox(g, 0, 0.08, 0, len, 0.20, 0.86, 0.06, MAT.fabricCream, 0.015);
    // 3 Separate seat cushions
    const segW = (len - 0.28) / 3;
    for (let i = -1; i <= 1; i++) {
        addBeveledBox(g, i * (segW + 0.01), 0.27, 0.06, segW, 0.16, 0.66, 0.06, MAT.fabricCream, 0.025);
        addBeveledBox(g, i * (segW + 0.01), 0.42, -0.26, segW, 0.42, 0.18, 0.06, MAT.fabricCream, 0.025);
    }
    // Side armrests
    [-len / 2 + 0.08, len / 2 - 0.08].forEach(ax => {
        addBeveledBox(g, ax, 0.26, 0, 0.16, 0.42, 0.86, 0.06, MAT.fabricCream, 0.02);
    });
    // Back frame
    addBeveledBox(g, 0, 0.26, -0.35, len, 0.60, 0.16, 0.05, MAT.fabricCream, 0.02);

    // Soft contact shadow + Angled Throw Pillows
    addContactShadow(g, 0, 0, 0, len + 0.3, 1.15, MAT);
    [[-len / 2 + 0.34, 0.28], [len / 2 - 0.34, -0.28]].forEach(([px, rz]) => {
        const p = addBeveledBox(g, px, 0.45, -0.10, 0.34, 0.34, 0.11, 0.05, pillowMat, 0.02);
        p.rotation.x = -0.35;
        p.rotation.z = rz;
    });

    parent.add(g);
    return g;
}

// ULTRA-DETAILED ANATOMICALLY ACCURATE DENTAL UNIT (Sirona/Osstem 24-11 Match: P11, P12, P31, P32)
function buildSculptedDentalUnit(parent, cx, cy, cz, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // 1. Contoured Die-Cast Pedestal Base + Chrome Collar + Lifting Pantograph Shroud
    addContactShadow(g, 0, 0, 0, 1.95, 2.25, MAT);
    addBeveledBox(g, 0, 0, 0.04, 0.58, 0.055, 1.32, 0.24, MAT.dentalWhite, 0.014);
    addBeveledBox(g, 0, 0.055, 0.08, 0.34, 0.03, 0.56, 0.14, MAT.chrome, 0.006);
    const liftCol = addBeveledBox(g, 0, 0.08, 0.04, 0.26, 0.38, 0.34, 0.08, MAT.dentalWhite, 0.01);
    liftCol.rotation.x = -0.18;
    addCyl(g, 0, 0.35, 0.02, 0.11, 0.12, 0.10, MAT.marbleBlack, 18); // Telescopic bellows collar

    // 2. Sculpted 4-Section Ergonomic Caramel Leather Chair (Tapered Back + Seamless Cradle + Calfrest)
    // Contoured pelvic bucket seat
    const seat = addBeveledBox(g, 0, 0.45, 0.02, 0.54, 0.10, 0.52, 0.12, MAT.leatherTan, 0.028);
    seat.rotation.x = 0.08;
    addBeveledBox(g, 0, 0.42, 0.02, 0.50, 0.04, 0.48, 0.10, MAT.dentalWhite, 0.008); // Structural under-shell

    // Reclined ergonomic lumbar & tapered shoulder backrest
    const backG = new THREE.Group();
    backG.position.set(0, 0.50, 0.25);
    backG.rotation.x = -0.44;
    addBeveledBox(backG, 0, 0.16, 0.01, 0.50, 0.32, 0.095, 0.12, MAT.leatherTan, 0.024); // Wide lower lumbar
    addBeveledBox(backG, 0, 0.46, 0.01, 0.42, 0.38, 0.085, 0.12, MAT.leatherTan, 0.022); // Tapered upper shoulder
    addBeveledBox(backG, 0, 0.36, -0.02, 0.40, 0.56, 0.045, 0.10, MAT.dentalWhite, 0.01); // White rear shell
    // Double-jointed chrome slide bar & contoured butterfly U-headrest
    addCyl(backG, 0, 0.65, 0.01, 0.016, 0.016, 0.16, MAT.chrome, 10, false);
    addBeveledBox(backG, 0, 0.83, 0.045, 0.25, 0.16, 0.075, 0.06, MAT.leatherTan, 0.02);
    g.add(backG);

    // Waterfall knee-joint & angled calfrest wrapped in snug protective clear foot cover (stays low, clear of delivery tray!)
    const legG = new THREE.Group();
    legG.position.set(0, 0.44, -0.23);
    legG.rotation.x = -0.52;
    addBeveledBox(legG, 0, -0.22, -0.04, 0.48, 0.42, 0.09, 0.10, MAT.leatherTan, 0.022);
    addBeveledBox(legG, 0, -0.37, -0.055, 0.49, 0.16, 0.105, 0.08, MAT.windowGlass, 0.008);
    g.add(legG);

    // Sculpted side armrests (pivoted smoothly beside hip)
    [-0.30, 0.30].forEach(ax => {
        const arm = addBeveledBox(g, ax, 0.55, 0.05, 0.075, 0.055, 0.38, 0.03, MAT.leatherTan, 0.014);
        arm.rotation.x = -0.22;
    });

    // 3. Rotating Ceramic Left Water Unit Pedestal + Glass Cuspidor + Assistant Manifold (P11, P32)
    addBeveledBox(g, -0.50, 0.06, 0.14, 0.34, 0.72, 0.52, 0.12, MAT.dentalWhite, 0.02);
    addBox(g, -0.66, 0.06, 0.10, -0.34, 0.08, 0.18, MAT.seamGroove, false);
    const bowlPts = [
        new THREE.Vector2(0.03, 0.0), new THREE.Vector2(0.11, 0.03),
        new THREE.Vector2(0.15, 0.11), new THREE.Vector2(0.14, 0.11),
        new THREE.Vector2(0.10, 0.045), new THREE.Vector2(0.0, 0.04)
    ];
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 24), MAT.glassClear);
    bowl.position.set(-0.54, 0.78, 0.22);
    g.add(bowl);
    addCyl(g, -0.58, 0.86, 0.22, 0.011, 0.011, 0.12, MAT.chrome, 10, false); // Bowl rinse nozzle
    addCyl(g, -0.52, 0.86, 0.34, 0.010, 0.010, 0.14, MAT.chrome, 10, false); // Cup filler spout
    addCyl(g, -0.52, 0.78, 0.34, 0.030, 0.024, 0.08, MAT.windowGlass, 14, false); // Water glass

    // Swinging Assistant Suction Arm (3 HVE/Saliva Syringes + hoses)
    addBox(g, -0.52, 0.72, 0.0, -0.36, 0.79, 0.28, MAT.dentalWhite);
    for (let s = 0; s < 3; s++) {
        const sx = -0.58 + s * 0.07;
        const wand = addCyl(g, sx, 0.78, -0.02, 0.009, 0.009, 0.13, MAT.chrome, 8, false);
        wand.rotation.x = 0.32;
    }

    // 4. Over-the-Patient Dual-Knuckle Pantograph Delivery Console + 5 Instruments & Surgical Trays
    const pArmCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.46, 0.78, 0.06),
        new THREE.Vector3(-0.34, 0.92, -0.24),
        new THREE.Vector3(-0.08, 0.96, -0.44),
        new THREE.Vector3(0.24, 0.96, -0.36)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(pArmCurve, 22, 0.022, 10, false), MAT.dentalWhite));
    // Console Body (56x32cm) + Dark Touchpad Strip + Stainless Pad & 2 Kidney Dishes
    addBeveledBox(g, 0.26, 0.94, -0.34, 0.56, 0.055, 0.34, 0.05, MAT.dentalWhite, 0.012);
    addBeveledBox(g, 0.26, 0.995, -0.32, 0.48, 0.012, 0.26, 0.03, MAT.stainlessLead, 0.002);
    addBeveledBox(g, 0.16, 1.008, -0.32, 0.16, 0.018, 0.17, 0.02, MAT.chrome, 0.002);
    addBeveledBox(g, 0.36, 1.008, -0.32, 0.14, 0.018, 0.15, 0.02, MAT.chrome, 0.002);
    addBox(g, 0.06, 0.996, -0.48, 0.46, 1.004, -0.44, MAT.marbleBlack, false); // Touchpad console
    // 5 Handpieces + Hanging Curved Silicone Tubes
    for (let t = 0; t < 5; t++) {
        const hx = 0.04 + t * 0.105;
        const hp = addCyl(g, hx, 0.92, -0.52, 0.010, 0.010, 0.14, MAT.chrome, 8, false);
        hp.rotation.x = -0.38;
        const hoseCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(hx, 0.91, -0.53),
            new THREE.Vector3(hx, 0.52, -0.59),
            new THREE.Vector3(hx - 0.02, 0.36, -0.44),
            new THREE.Vector3(hx - 0.04, 0.88, -0.34)
        ]);
        g.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 16, 0.0075, 6, false), MAT.spaLinen));
    }

    // 5. Sleek S-Curved Operating Lamp Boom + Butterfly LED Light + Column-Mounted Monitor (P11, P32)
    const lampCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.50, 0.76, 0.16),
        new THREE.Vector3(-0.54, 1.48, 0.18),
        new THREE.Vector3(-0.34, 1.88, 0.08),
        new THREE.Vector3(0.0, 1.82, 0.02)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lampCurve, 24, 0.017, 10, false), MAT.dentalWhite));
    // Sculpted Butterfly Dual-Lens Operating Head tilted toward headrest
    const lightHead = new THREE.Group();
    lightHead.position.set(0.0, 1.80, 0.04);
    lightHead.rotation.x = 0.42;
    addBeveledBox(lightHead, 0, 0, 0, 0.34, 0.045, 0.19, 0.06, MAT.dentalWhite, 0.008);
    [-0.085, 0.085].forEach(ox => addCyl(lightHead, ox, -0.01, 0, 0.055, 0.06, 0.02, MAT.chrome, 16, false));
    addBox(lightHead, -0.11, -0.024, -0.05, 0.11, -0.015, 0.05, MAT.downlightLED, false);
    [-0.17, 0.17].forEach(lx => addCyl(lightHead, lx, -0.08, 0, 0.009, 0.009, 0.09, MAT.chrome, 8, false));
    g.add(lightHead);

    // Patient Monitor on Articulated Arm off Lamp Post (Clear of wall TV & legrest!)
    const mArm = addBox(g, -0.52, 1.38, 0.14, -0.22, 1.41, 0.04, MAT.chrome, false);
    mArm.rotation.y = 0.35;
    const monG = new THREE.Group();
    monG.position.set(-0.22, 1.42, -0.06);
    monG.rotation.y = 0.35;
    addBeveledBox(monG, 0, 0, 0, 0.38, 0.24, 0.022, 0.018, MAT.marbleBlack, 0.004);
    addBox(monG, -0.17, 0.02, 0.012, 0.17, 0.22, 0.015, MAT.screenDentalArch, false);
    g.add(monG);

    // Chrome + Rubber Foot Controller Pedal on Floor
    addCyl(g, 0.36, 0, -0.68, 0.10, 0.11, 0.032, MAT.marbleBlack, 16);
    addCyl(g, 0.36, 0.032, -0.68, 0.055, 0.055, 0.014, MAT.chrome, 12, false);

    // 6. Matched Caramel Cowhide Doctor Swivel Stool + Assistant Stool
    [[-0.78, -0.15, true], [0.76, -0.05, false]].forEach(([sx, sz, hasBack]) => {
        const sg = new THREE.Group();
        sg.position.set(sx, 0, sz);
        addCyl(sg, 0, 0.06, 0, 0.025, 0.03, 0.40, MAT.chrome, 12);
        for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2;
            const l = addBox(sg, -0.01, 0.05, 0, 0.01, 0.07, 0.24, MAT.chrome, false);
            l.position.set(Math.sin(a) * 0.12, 0.06, Math.cos(a) * 0.12);
            l.rotation.y = a;
        }
        addCyl(sg, 0, 0.45, 0, 0.20, 0.19, 0.08, MAT.leatherTan, 20);
        if (hasBack) {
            addBeveledBox(sg, -0.18, 0.65, 0, 0.07, 0.26, 0.32, 0.05, MAT.leatherTan, 0.015);
            addBox(sg, -0.19, 0.45, -0.025, 0.0, 0.48, 0.025, MAT.chrome, false);
            addBox(sg, -0.20, 0.45, -0.025, -0.16, 0.65, 0.025, MAT.chrome, false);
        } else {
            // Anchored ergonomic wraparound chrome arm-support rail for assistant stool
            addBox(sg, 0.0, 0.45, -0.02, 0.21, 0.48, 0.02, MAT.chrome, false);
            addCyl(sg, 0.19, 0.46, 0, 0.015, 0.015, 0.22, MAT.chrome, 10, false);
            const railC = new THREE.CatmullRomCurve3([
                new THREE.Vector3(0.06, 0.68, -0.18),
                new THREE.Vector3(0.19, 0.68, -0.08),
                new THREE.Vector3(0.19, 0.68, 0.08),
                new THREE.Vector3(0.06, 0.68, 0.18)
            ]);
            sg.add(new THREE.Mesh(new THREE.TubeGeometry(railC, 16, 0.016, 8, false), MAT.chrome));
        }
        g.add(sg);
    });

    parent.add(g);
    return g;
}

// Detailed Aesthetic Reclining Chair + Ring Lamp + Clear Acrylic Trolley (P35-37)
function buildAestheticChair(parent, cx, cy, cz, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // Dark heavy pedestal base + contact shadow
    addContactShadow(g, 0, 0, 0, 1.4, 2.0, MAT);
    addBeveledBox(g, 0, 0, 0, 0.56, 0.10, 0.92, 0.12, MAT.marbleBlack, 0.015);
    addBox(g, -0.15, 0.10, -0.18, 0.15, 0.45, 0.18, MAT.marbleBlack);
    // Contoured ribbed tan leather seat, footrest & tall reclined back
    addBeveledBox(g, 0, 0.45, 0.0, 0.62, 0.14, 0.56, 0.10, MAT.leatherTan, 0.03);
    const leg = addBeveledBox(g, 0, 0, 0, 0.58, 0.12, 0.58, 0.10, MAT.leatherTan, 0.03);
    leg.position.set(0, 0.32, -0.52); leg.rotation.x = 0.52;
    const back = addBeveledBox(g, 0, 0, 0, 0.60, 0.12, 0.72, 0.10, MAT.leatherTan, 0.03);
    back.position.set(0, 0.66, 0.55); back.rotation.x = -0.52;
    addBeveledBox(g, 0, 0.88, 0.88, 0.32, 0.12, 0.22, 0.08, MAT.leatherTan, 0.02);
    [-0.35, 0.35].forEach(ax => addBeveledBox(g, ax, 0.56, 0.12, 0.08, 0.14, 0.44, 0.04, MAT.leatherTan, 0.015));

    // Arched Dual-Arm Aesthetic Lamp beside bed (Weighted base + angled gooseneck arm to ring head)
    addCyl(g, 0.42, 0, 0.45, 0.14, 0.14, 0.03, MAT.marbleBlack, 16);
    addCyl(g, 0.42, 0.03, 0.45, 0.015, 0.015, 1.24, MAT.marbleBlack, 10);
    const neckCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.42, 1.26, 0.45),
        new THREE.Vector3(0.36, 1.42, 0.45),
        new THREE.Vector3(0.24, 1.38, 0.45)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 12, 0.011, 8, false), MAT.chrome));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.016, 8, 24), MAT.downlightLED);
    ring.position.set(0.14, 1.32, 0.45);
    ring.rotation.x = Math.PI * 0.35;
    g.add(ring);

    // Clear 3-tier acrylic rolling cart beside chair
    const cart = new THREE.Group();
    cart.position.set(-0.62, 0, 0.2);
    [[-0.18, -0.14], [0.18, -0.14], [-0.18, 0.14], [0.18, 0.14]].forEach(([px, pz]) => addCyl(cart, px, 0.04, pz, 0.012, 0.012, 0.78, MAT.chrome, 8, false));
    [0.14, 0.46, 0.78].forEach(ty => addBeveledBox(cart, 0, ty, 0, 0.42, 0.02, 0.34, 0.04, MAT.glassFrosted, 0.003));
    g.add(cart);

    parent.add(g);
    return g;
}

// Draped Spa Massage Bed + Wooden Tea Tray + Tufted Stool (P38, P39, P40)
function buildSpaBed(parent, cx, cy, cz, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // Draped floor-length linen skirt + contact shadows
    addContactShadow(g, 0, 0, 0, 1.15, 2.25, MAT);
    addContactShadow(g, 0, 0, 1.24, 0.55, 0.55, MAT);
    addBeveledBox(g, 0, 0, 0, 0.84, 0.62, 1.92, 0.08, MAT.spaLinen, 0.02);
    // Mattress cushion pad
    addBeveledBox(g, 0, 0.60, 0, 0.86, 0.10, 1.94, 0.08, MAT.fabricCream, 0.025);
    // Tan fabric runner drape at center/foot
    addBeveledBox(g, 0, 0.68, 0.42, 0.87, 0.03, 0.62, 0.02, MAT.leatherTan, 0.005);
    // Bolster pillow centered cleanly on mattress
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.58, 16), MAT.fabricCream);
    bol.rotation.z = Math.PI / 2;
    bol.position.set(0, 0.76, -0.72);
    bol.castShadow = true;
    g.add(bol);
    // Wooden tea tray with teapot & 2 cups
    addBeveledBox(g, 0, 0.71, -0.15, 0.42, 0.03, 0.28, 0.03, MAT.darkWalnut, 0.005);
    addCyl(g, -0.06, 0.74, -0.15, 0.06, 0.05, 0.09, MAT.dentalWhite, 12, false);
    addCyl(g, 0.08, 0.74, -0.18, 0.03, 0.025, 0.045, MAT.dentalWhite, 10, false);
    addCyl(g, 0.08, 0.74, -0.10, 0.03, 0.025, 0.045, MAT.dentalWhite, 10, false);

    // Round tufted brown spa stool at foot
    addCyl(g, 0, 0.0, 1.24, 0.21, 0.20, 0.42, MAT.leatherDark, 20);

    parent.add(g);
    return g;
}

// Consultation Desk Set (P06-10)
function buildConsultationDeskSet(parent, cx, cy, cz, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // Rounded end modesty panel & drawer pedestal
    addBeveledBox(g, 0, 0.72, 0, 1.62, 0.05, 0.74, 0.06, MAT.whiteWood, 0.01);
    addBeveledBox(g, -0.58, 0, 0, 0.42, 0.72, 0.66, 0.04, MAT.whiteWood, 0.01);
    addBeveledBox(g, 0.58, 0, 0, 0.42, 0.72, 0.66, 0.04, MAT.whiteWood, 0.01);
    addBox(g, -0.37, 0.06, -0.26, 0.37, 0.68, -0.22, MAT.wallArchTan);
    // Gold vertical corner trims & crisp drawer reveal grooves on pedestals
    addBox(g, -0.78, 0.02, 0.32, -0.75, 0.72, 0.34, MAT.gold, false);
    addBox(g, 0.75, 0.02, 0.32, 0.78, 0.72, 0.34, MAT.gold, false);
    [-0.58, 0.58].forEach(px => {
        [0.24, 0.48].forEach(dy => {
            addBox(g, px - 0.19, dy - 0.004, -0.333, px + 0.19, dy + 0.004, 0.333, MAT.seamGroove, false);
        });
        addBox(g, px - 0.215, 0.02, -0.332, px - 0.205, 0.71, 0.332, MAT.seamGroove, false);
        addBox(g, px + 0.205, 0.02, -0.332, px + 0.215, 0.71, 0.332, MAT.seamGroove, false);
    });

    // Black leather desk pad, iMac, wireless keyboard, mouse, black folder, pen & mini tooth model (P08)
    addContactShadow(g, 0, 0, 0, 1.95, 1.65, MAT);
    addBox(g, -0.35, 0.77, -0.14, 0.35, 0.78, 0.26, MAT.marbleBlack, false);
    addBox(g, -0.06, 0.78, -0.10, 0.06, 0.86, -0.06, MAT.chrome, false);
    addBeveledBox(g, 0, 0.81, -0.07, 0.54, 0.34, 0.022, 0.015, MAT.chrome, 0.003);
    addBox(g, -0.24, 0.84, -0.088, 0.24, 1.12, -0.082, MAT.screenMacOS, false);
    // White wireless keyboard & mouse on mat (toward doctor -Z)
    addBox(g, -0.14, 0.78, -0.22, 0.12, 0.79, -0.14, MAT.dentalWhite, false);
    addBox(g, 0.16, 0.78, -0.21, 0.21, 0.792, -0.15, MAT.dentalWhite, false);
    // Notebook + miniature white dental demonstration model on side of desk
    addBox(g, -0.58, 0.77, -0.18, -0.39, 0.795, 0.06, MAT.marbleBlack, false);
    addCyl(g, 0.56, 0.77, 0.05, 0.05, 0.055, 0.04, MAT.wallPeach, 14, false);
    addCyl(g, 0.56, 0.81, 0.05, 0.042, 0.048, 0.045, MAT.dentalWhite, 14, false);

    // Swivel doctor chair & 2 curved guest chairs
    buildOfficeSwivelChair(g, 0, 0, -0.58, 0, MAT.fabricCream, MAT);
    buildCafeGoldChair(g, -0.34, 0, 0.68, Math.PI, MAT.leatherTan, MAT);
    buildCafeGoldChair(g, 0.34, 0, 0.68, Math.PI, MAT.leatherTan, MAT);

    parent.add(g);
    return g;
}

// Sculpted Marble Staircase with Floor-to-Ceiling Vertical White Rods (P16, P22, P27)
function buildStaircase(parent, xMin, xMax, zBottom, zTop, yMin, yMax, MAT) {
    const g = new THREE.Group();
    const steps = 15;
    const totalHeight = yMax - yMin;
    const stepH = totalHeight / steps;
    const stepD = Math.abs(zTop - zBottom) / steps;
    const dirZ = zTop > zBottom ? 1 : -1;

    for (let i = 0; i < steps; i++) {
        const sy = yMin + i * stepH;
        const sz = zBottom + dirZ * i * stepD;
        // Solid structural marble riser + tread nose
        addBox(g, xMin, sy, Math.min(sz, sz + dirZ * stepD), xMax, sy + stepH, Math.max(sz, sz + dirZ * stepD), MAT.marbleBrown);
        addBox(g, xMin - 0.02, sy + stepH - 0.03, Math.min(sz, sz + dirZ * stepD) - 0.015, xMax + 0.02, sy + stepH, Math.max(sz, sz + dirZ * stepD) + 0.015, MAT.marbleWhite, false);
    }

    // Tall vertical white rod screen along the open side (xMin) from step up to floor 2 ceiling!
    const rodCount = 14;
    for (let r = 0; r < rodCount; r++) {
        const f = r / (rodCount - 1);
        const rz = zBottom + dirZ * f * Math.abs(zTop - zBottom);
        const ryBase = yMin + f * totalHeight;
        addCyl(g, xMin + 0.02, ryBase, rz, 0.012, 0.012, (yMax + 2.8) - ryBase, MAT.dentalWhite, 8, false);
    }

    parent.add(g);
    return g;
}

// Sleek 3-Blade Contoured Ceiling Fan (P03, P04, P05, P42)
function buildCeilingFan(parent, rotatingFans, cx, cy, cz, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    // Downrod & motor hub
    addCyl(g, 0, -0.22, 0, 0.022, 0.022, 0.24, MAT.dentalWhite, 10, false);
    addCyl(g, 0, -0.28, 0, 0.12, 0.10, 0.08, MAT.dentalWhite, 20, false);
    addCyl(g, 0, -0.30, 0, 0.07, 0.07, 0.02, MAT.downlightLED, 16, false);

    const blades = new THREE.Group();
    blades.position.y = -0.24;
    for (let i = 0; i < 3; i++) {
        const bGroup = new THREE.Group();
        bGroup.rotation.y = (i * Math.PI * 2) / 3;
        const bShape = new THREE.Shape();
        bShape.moveTo(0.08, -0.04);
        bShape.bezierCurveTo(0.25, -0.09, 0.55, -0.07, 0.72, -0.02);
        bShape.quadraticCurveTo(0.75, 0.01, 0.70, 0.04);
        bShape.bezierCurveTo(0.48, 0.06, 0.25, 0.05, 0.08, 0.04);
        bShape.closePath();
        const bGeom = new THREE.ExtrudeGeometry(bShape, { depth: 0.012, bevelEnabled: false });
        bGeom.rotateX(-Math.PI / 2);
        const blade = new THREE.Mesh(bGeom, MAT.dentalWhite);
        blade.rotation.x = 0.14;
        bGroup.add(blade);
        blades.add(bGroup);
    }
    g.add(blades);
    parent.add(g);
    rotatingFans.push(blades);
    return g;
}

// Sparkling Leaf / Crystal Cloud Chandelier (P02, P03, P05)
function buildCloudChandelier(parent, cx, cy, cz, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeef6ff, emissiveIntensity: 0.4, transparent: true, opacity: 0.8, roughness: 0.15, metalness: 0.2 });
    const petalGeom = new THREE.ConeGeometry(0.06, 0.16, 4);
    for (let i = 0; i < 55; i++) {
        const angle = i * 2.39996;
        const rad = Math.sqrt(i / 55) * 0.95;
        const px = Math.cos(angle) * rad * 1.45;
        const pz = Math.sin(angle) * rad * 0.75;
        const py = -0.10 - (1 - rad) * 0.32 - ((i % 3) * 0.06);
        const m = new THREE.Mesh(petalGeom, petalMat);
        m.position.set(px, py, pz);
        m.rotation.set((i % 5) * 0.3, angle, Math.PI + (i % 4) * 0.2);
        g.add(m);
    }
    parent.add(g);
    return g;
}

// Surgical Shadowless Multi-LED Ceiling Lamp (P24, P25, P26)
function buildSurgicalCeilingLamp(parent, cx, yCeiling, cz, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, yCeiling, cz);

    // Ceiling mount column + dual articulated swing arms
    addCyl(g, 0, -0.35, 0, 0.09, 0.09, 0.35, MAT.dentalWhite, 16);
    addBox(g, -0.03, -0.40, -0.03, 0.45, -0.34, 0.03, MAT.dentalWhite);
    addBox(g, 0.38, -0.62, -0.025, 0.44, -0.34, 0.025, MAT.dentalWhite);

    // Sculpted large circular surgical dome at arm end
    const head = new THREE.Group();
    head.position.set(0.32, -0.68, 0.05);
    head.rotation.x = 0.25;
    addCyl(head, 0, 0, 0, 0.44, 0.42, 0.06, MAT.dentalWhite, 28);
    // 6-petal glowing LED lenses underneath
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addCyl(head, Math.cos(a) * 0.24, -0.015, Math.sin(a) * 0.24, 0.085, 0.085, 0.02, MAT.downlightLED, 16, false);
    }
    addCyl(head, 0, -0.015, 0, 0.075, 0.075, 0.02, MAT.downlightLED, 16, false);
    // Sterile center handle
    addCyl(head, 0, -0.14, 0, 0.02, 0.025, 0.13, MAT.chrome, 12, false);
    g.add(head);

    parent.add(g);
    return g;
}

// CT Cone Beam 3D Panoramic Scanner (P19, P20)
function buildCTScanner(parent, cx, cy, cz, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // Contoured beveled floor base plate
    addBeveledBox(g, 0, 0, 0, 0.85, 0.05, 0.85, 0.18, MAT.dentalWhite, 0.01);
    // Tapered architectural tower column
    addBeveledBox(g, 0, 0.05, -0.22, 0.32, 2.08, 0.24, 0.06, MAT.dentalWhite, 0.015);
    // Illuminated vertical strip on column
    addBox(g, -0.025, 0.30, -0.098, 0.025, 1.90, -0.092, MAT.downlightLED, false);
    // Overhead motorized arm extending forward
    addBeveledBox(g, 0, 1.98, 0.08, 0.26, 0.16, 0.72, 0.05, MAT.dentalWhite, 0.01);
    // Circular gantry turret + C-arm yoke
    addCyl(g, 0, 1.86, 0.28, 0.18, 0.18, 0.14, MAT.dentalWhite, 24);
    addBeveledBox(g, 0, 1.80, 0.28, 0.96, 0.08, 0.20, 0.06, MAT.dentalWhite, 0.01);
    // X-ray emitter tube (left) & Flat-panel detector (right)
    addBeveledBox(g, -0.44, 1.46, 0.28, 0.14, 0.56, 0.22, 0.04, MAT.dentalWhite, 0.01);
    addBeveledBox(g, 0.44, 1.44, 0.28, 0.14, 0.58, 0.24, 0.04, MAT.dentalWhite, 0.01);
    // Patient chin rest & dual handgrips
    addBeveledBox(g, 0, 1.12, 0.14, 0.38, 0.06, 0.26, 0.04, MAT.dentalWhite, 0.01);
    [-0.16, 0.16].forEach(hx => addCyl(g, hx, 1.18, 0.22, 0.014, 0.014, 0.20, MAT.chrome, 10, false));

    parent.add(g);
    return g;
}

// Wash Vanity Cabinet + Marble Counter + Backlit Oval / Wide Mirror (P16, P23, P32, P36, P38)
function buildVanityCabinet(parent, cx, cy, cz, rotY, width, mirrorType, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // White cabinet body with shadow plinth, crisp door/drawer seams & gold knobs
    addBox(g, -width / 2, 0, -0.28, width / 2, 0.80, 0.28, MAT.whiteWood);
    addBox(g, -width / 2 - 0.002, 0.0, 0.278, width / 2 + 0.002, 0.055, 0.283, MAT.seamGroove, false);
    addBox(g, -width / 2 - 0.002, 0.535, 0.278, width / 2 + 0.002, 0.543, 0.283, MAT.seamGroove, false);
    addBox(g, -width / 2 - 0.01, 0.80, -0.30, width / 2 + 0.01, 0.85, 0.30, MAT.marbleWhite);
    // Drawer grid, vertical door gaps & gold pulls
    const cols = Math.max(2, Math.round(width / 0.55));
    const cw = width / cols;
    for (let i = 0; i < cols; i++) {
        if (i > 0) {
            const sx = -width / 2 + i * cw;
            addBox(g, sx - 0.004, 0.06, 0.278, sx + 0.004, 0.79, 0.283, MAT.seamGroove, false);
        }
        const dx = -width / 2 + (i + 0.5) * cw;
        addBox(g, dx - 0.05, 0.64, 0.285, dx + 0.05, 0.66, 0.295, MAT.gold, false);
        addBox(g, dx - 0.05, 0.42, 0.285, dx + 0.05, 0.44, 0.295, MAT.gold, false);
    }
    // Sink basin + Chrome gooseneck faucet + Skincare/Soap Pump Dispensers & Rolled Towels (P16, P32, P36, P38)
    addCyl(g, 0, 0.85, 0, 0.20, 0.18, 0.05, MAT.dentalWhite, 20, false);
    addCyl(g, 0, 0.85, -0.18, 0.015, 0.015, 0.24, MAT.chrome, 10, false);
    const sx = width * 0.32;
    addCyl(g, -sx, 0.85, -0.05, 0.032, 0.035, 0.14, MAT.leatherDark, 12, false);
    addCyl(g, -sx + 0.09, 0.85, -0.02, 0.028, 0.030, 0.11, MAT.gold, 12, false);
    addBeveledBox(g, sx, 0.86, -0.04, 0.22, 0.05, 0.14, 0.02, MAT.fabricCream, 0.008);

    // Mirror: 'tall-oval' (P23, P24, P32) | 'wide-oval' (P36, P38)
    if (mirrorType === 'tall-oval') {
        const mShape = roundedRectShape(0.56, 1.05, 0.27);
        const mGeom = new THREE.ExtrudeGeometry(mShape, { depth: 0.02, bevelEnabled: false, curveSegments: 20 });
        const mirror = new THREE.Mesh(mGeom, MAT.chrome);
        mirror.position.set(0, 1.62, -0.25);
        g.add(mirror);
        // Backlit halo & hanging gold rod to ceiling
        const hGeom = new THREE.ExtrudeGeometry(roundedRectShape(0.60, 1.09, 0.29), { depth: 0.01, bevelEnabled: false, curveSegments: 20 });
        const halo = new THREE.Mesh(hGeom, MAT.coveWarm);
        halo.position.set(0, 1.62, -0.265);
        g.add(halo);
        addCyl(g, 0, 2.14, -0.25, 0.012, 0.012, 0.66, MAT.gold, 8, false);
    } else if (mirrorType === 'wide-oval') {
        const mw = Math.max(1.2, width * 0.72);
        const mGeom = new THREE.ExtrudeGeometry(roundedRectShape(mw, 0.64, 0.31), { depth: 0.02, bevelEnabled: false, curveSegments: 20 });
        const mirror = new THREE.Mesh(mGeom, MAT.chrome);
        mirror.position.set(0, 1.48, -0.25);
        g.add(mirror);
        const hGeom = new THREE.ExtrudeGeometry(roundedRectShape(mw + 0.04, 0.68, 0.33), { depth: 0.01, bevelEnabled: false, curveSegments: 20 });
        const halo = new THREE.Mesh(hGeom, MAT.coveWarm);
        halo.position.set(0, 1.48, -0.265);
        g.add(halo);
    }

    parent.add(g);
    return g;
}

// Conference Table Set + 6 Chairs + Executive Desk + Display Shelves (P14, P15)
function buildConferenceSet(parent, cx, cy, cz, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);

    // Long rounded-corner white & wood conference table + contact shadow
    addContactShadow(g, 0, 0, 0, 3.0, 2.2, MAT);
    addBeveledBox(g, 0, 0.72, 0, 2.55, 0.05, 1.05, 0.20, MAT.warmWood, 0.01);
    addBeveledBox(g, 0, 0.755, 0, 2.35, 0.02, 0.85, 0.16, MAT.dentalWhite, 0.005);
    addBox(g, -0.85, 0, -0.35, -0.65, 0.72, 0.35, MAT.warmWood);
    addBox(g, 0.65, 0, -0.35, 0.85, 0.72, 0.35, MAT.warmWood);
    // Center brass power flip-boxes + Ceramic planter bowl with fern leaves (P14)
    addBox(g, -0.75, 0.77, -0.08, -0.55, 0.785, 0.08, MAT.marbleBlack, false);
    addBox(g, 0.55, 0.77, -0.08, 0.75, 0.785, 0.08, MAT.marbleBlack, false);
    addCyl(g, 0, 0.77, 0, 0.11, 0.08, 0.09, MAT.darkWalnut, 16, false);
    buildPottedPlant(g, 0, 0.80, 0, 0.34, MAT);

    // 6 High-back white ribbed conference chairs
    [-0.78, 0, 0.78].forEach(kx => {
        buildOfficeSwivelChair(g, kx, 0, -0.76, 0, MAT.fabricCream, MAT);
        buildOfficeSwivelChair(g, kx, 0, 0.76, Math.PI, MAT.fabricCream, MAT);
    });

    parent.add(g);
    return g;
}

// Potted Indoor Ornamental Plant (Dracaena / Monstera)
function buildPottedPlant(parent, cx, cy, cz, scale, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    addCyl(g, 0, 0, 0, 0.18 * scale, 0.12 * scale, 0.42 * scale, MAT.dentalWhite, 14);
    for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const leaf = addBeveledBox(g, Math.cos(a) * 0.14 * scale, 0.46 * scale + (i % 3) * 0.10 * scale, Math.sin(a) * 0.14 * scale, 0.14 * scale, 0.02, 0.36 * scale, 0.05, MAT.plantGreen, 0.005);
        leaf.rotation.y = -a + Math.PI / 2;
        leaf.rotation.x = 0.45 + (i % 2) * 0.2;
    }
    parent.add(g);
    return g;
}
