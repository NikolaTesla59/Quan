// ============================================================================
// MODULE 3: ULTRA-DETAILED SCULPTED FURNITURE, CHAIRS, CHANDELIERS & MEDICAL UNITS
// ============================================================================

function buildCurvedReceptionCounter(parent, cx, cy, cz, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // Sweeping curved arc desk shape
    const rOut = 2.05, rIn = 1.48;
    const sweep = Math.PI * 0.56;
    const aStart = -sweep / 2, aEnd = sweep / 2;

    function makeArcShape(ri, ro, a0, a1) {
        const s = new THREE.Shape();
        s.absarc(0, 0, ro, a0, a1, false);
        s.absarc(0, 0, ri, a1, a0, true);
        s.closePath();
        return s;
    }

    // Center offset so arc bulges toward +Z (front of desk)
    const arcCenterZ = -1.65;

    // 1. Lower recessed champagne kickplate + warm floor glow
    const plinthG = new THREE.ExtrudeGeometry(makeArcShape(rIn + 0.08, rOut - 0.06, aStart, aEnd), { depth: 0.34, bevelEnabled: false, curveSegments: 32 });
    plinthG.rotateX(-Math.PI / 2);
    const plinth = new THREE.Mesh(plinthG, MAT.wallArchTan);
    plinth.position.set(0, 0, arcCenterZ);
    plinth.castShadow = true; plinth.receiveShadow = true;
    g.add(plinth);

    // 2. Main curved marble body (Y: 0.34 .. 1.05)
    const bodyG = new THREE.ExtrudeGeometry(makeArcShape(rIn, rOut, aStart, aEnd), { depth: 0.72, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, curveSegments: 36 });
    bodyG.rotateX(-Math.PI / 2);
    const body = new THREE.Mesh(bodyG, MAT.marbleWhite);
    body.position.set(0, 0.34, arcCenterZ);
    body.castShadow = true; body.receiveShadow = true;
    g.add(body);

    // 3. Curved gold reveal bands
    [0.34, 0.72, 1.05].forEach(ry => {
        const bandG = new THREE.ExtrudeGeometry(makeArcShape(rOut - 0.01, rOut + 0.018, aStart, aEnd), { depth: 0.022, bevelEnabled: false, curveSegments: 36 });
        bandG.rotateX(-Math.PI / 2);
        const band = new THREE.Mesh(bandG, MAT.gold);
        band.position.set(0, ry, arcCenterZ);
        g.add(band);
    });

    // 4. Sculpted 3D Shield Tooth Emblem on Right-Front Curve (P02)
    const shieldG = new THREE.Group();
    const shieldAngle = 0.28;
    shieldG.position.set(Math.sin(shieldAngle) * (rOut + 0.04), 0.56, arcCenterZ + Math.cos(shieldAngle) * (rOut + 0.04));
    shieldG.rotation.y = shieldAngle;

    const sShape = new THREE.Shape();
    sShape.moveTo(0, -0.42);
    sShape.bezierCurveTo(0.32, -0.28, 0.36, 0.05, 0.34, 0.36);
    sShape.lineTo(0, 0.44);
    sShape.lineTo(-0.34, 0.36);
    sShape.bezierCurveTo(-0.36, 0.05, -0.32, -0.28, 0, -0.42);

    const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(sShape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012 }), MAT.gold);
    shieldG.add(rim);

    // Tooth relief inside shield
    const tShape = new THREE.Shape();
    tShape.moveTo(-0.14, 0.14);
    tShape.bezierCurveTo(-0.24, 0.24, -0.24, -0.02, -0.14, -0.22);
    tShape.bezierCurveTo(-0.08, -0.30, -0.02, -0.12, 0, -0.12);
    tShape.bezierCurveTo(0.02, -0.12, 0.08, -0.30, 0.14, -0.22);
    tShape.bezierCurveTo(0.24, -0.02, 0.24, 0.24, 0.14, 0.14);
    tShape.bezierCurveTo(0.05, 0.10, -0.05, 0.10, -0.14, 0.14);
    const toothRelief = new THREE.Mesh(new THREE.ExtrudeGeometry(tShape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008 }), MAT.coveWarm);
    toothRelief.position.z = 0.065;
    shieldG.add(toothRelief);
    g.add(shieldG);

    // 5. Golden vase & bouquet on counter + 2 iMacs + 2 white swivel task chairs behind
    addCyl(g, 0.85, 1.07, -0.1, 0.09, 0.07, 0.26, MAT.glassClear, 16);
    for (let b = 0; b < 7; b++) {
        const ang = (b / 7) * Math.PI * 2;
        addCyl(g, 0.85 + Math.cos(ang) * 0.12, 1.32, -0.1 + Math.sin(ang) * 0.12, 0.08, 0.04, 0.12, MAT.gold, 8);
    }
    [-0.55, 0.15].forEach(mx => {
        addBox(g, mx - 0.06, 1.07, -0.22, mx + 0.06, 1.09, -0.1, MAT.chrome, false);
        addBox(g, mx - 0.02, 1.09, -0.19, mx + 0.02, 1.24, -0.16, MAT.chrome, false);
        addBox(g, mx - 0.26, 1.18, -0.16, mx + 0.26, 1.50, -0.13, MAT.screen);
    });

    buildOfficeSwivelChair(g, -0.55, 0, -0.68, 0, MAT.fabricCream, MAT);
    buildOfficeSwivelChair(g, 0.25, 0, -0.68, 0, MAT.fabricCream, MAT);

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
    [-0.14, 0.14].forEach(bx => addCyl(g, bx, 0.45, -0.18, 0.012, 0.18, MAT.gold, 8, false));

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
    addBox(g, -0.145, 0.78, -0.095, 0.145, 0.94, -0.092, MAT.screen, false).rotation.x = -0.22;

    // 3 Curved-Back Beige Cafe Chairs arranged evenly around table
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

    // Thick round seat cushion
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

    // Angled Throw Pillows
    [[-len / 2 + 0.34, 0.28], [len / 2 - 0.34, -0.28]].forEach(([px, rz]) => {
        const p = addBeveledBox(g, px, 0.45, -0.10, 0.34, 0.34, 0.11, 0.05, pillowMat, 0.02);
        p.rotation.x = -0.35;
        p.rotation.z = rz;
    });

    parent.add(g);
    return g;
}

// ULTRA-DETAILED SCULPTED DENTAL UNIT (P10-13, P24-26, P31-33)
function buildSculptedDentalUnit(parent, cx, cy, cz, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // 1. Streamlined Floor Base Plate + Lifting Pantograph
    addBeveledBox(g, 0, 0, 0, 0.62, 0.08, 1.38, 0.22, MAT.dentalWhite, 0.015);
    const liftArm = addBox(g, -0.12, 0.08, -0.15, 0.12, 0.46, 0.15, MAT.dentalWhite);
    liftArm.rotation.x = -0.2;

    // 2. Sculpted Contoured Cushion Chair (Beige/Tan Cowhide Leather 24-11)
    // Seat pan
    addBeveledBox(g, 0, 0.48, 0.0, 0.56, 0.12, 0.58, 0.12, MAT.leatherTan, 0.03);
    // Reclined Anatomical Backrest (tapered upper back)
    const backG = new THREE.Group();
    backG.position.set(0, 0.54, 0.26);
    backG.rotation.x = -0.45;
    addBeveledBox(backG, 0, 0.34, 0, 0.50, 0.68, 0.10, 0.14, MAT.leatherTan, 0.025);
    // Headrest on chrome slider bar
    addCyl(backG, 0, 0.68, 0, 0.02, 0.02, 0.14, MAT.chrome, 10, false);
    addBeveledBox(backG, 0, 0.85, 0.03, 0.26, 0.18, 0.08, 0.06, MAT.leatherTan, 0.02);
    g.add(backG);

    // Articulated Legrest + Protective Clear Foot Cover
    const legG = new THREE.Group();
    legG.position.set(0, 0.50, -0.26);
    legG.rotation.x = 0.38;
    addBeveledBox(legG, 0, -0.24, -0.18, 0.50, 0.52, 0.10, 0.12, MAT.leatherTan, 0.025);
    addBeveledBox(legG, 0, -0.42, -0.14, 0.48, 0.18, 0.11, 0.08, MAT.glassFrostBand, 0.01);
    g.add(legG);

    // Side Armrests
    [-0.31, 0.31].forEach(ax => {
        const arm = addBeveledBox(g, ax, 0.60, 0.02, 0.08, 0.06, 0.40, 0.03, MAT.leatherTan, 0.015);
        arm.rotation.x = -0.15;
    });

    // 3. Side Spittoon Water Unit + Ceramic Cuspidor Bowl + Assistant Manifold
    addBeveledBox(g, -0.46, 0.12, 0.12, 0.34, 0.72, 0.56, 0.12, MAT.dentalWhite, 0.02);
    // Ceramic bowl + chrome faucet
    addCyl(g, -0.52, 0.82, 0.22, 0.14, 0.08, 0.11, MAT.dentalWhite, 20);
    addCyl(g, -0.55, 0.90, 0.22, 0.012, 0.012, 0.12, MAT.chrome, 10, false);
    // Assistant Suction Arm
    addBox(g, -0.52, 0.76, -0.08, -0.38, 0.84, 0.08, MAT.dentalWhite);

    // 4. Over-the-Patient Articulated Delivery Tray + 4 Curved Silicone Hoses
    addCyl(g, -0.42, 0.78, 0.25, 0.035, 0.035, 0.92, MAT.dentalWhite, 12);
    const arm1 = addBox(g, -0.42, 1.02, 0.0, 0.18, 1.08, 0.06, MAT.dentalWhite);
    arm1.rotation.y = 0.45;
    // Tray body
    addBeveledBox(g, 0.22, 0.96, -0.26, 0.56, 0.06, 0.34, 0.05, MAT.dentalWhite, 0.01);
    addBeveledBox(g, 0.22, 1.02, -0.26, 0.48, 0.01, 0.28, 0.03, MAT.stainlessLead, 0.002);
    // 4 Hanging Handpieces & Coiled Curved Silicone Tubes!
    for (let t = 0; t < 4; t++) {
        const hx = 0.04 + t * 0.11;
        addCyl(g, hx, 0.96, -0.44, 0.012, 0.012, 0.12, MAT.chrome, 8, false);
        const hoseCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(hx, 0.95, -0.44),
            new THREE.Vector3(hx, 0.56, -0.52),
            new THREE.Vector3(hx - 0.03, 0.38, -0.38),
            new THREE.Vector3(hx - 0.05, 0.88, -0.28)
        ]);
        g.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 16, 0.008, 6, false), MAT.spaLinen));
    }

    // 5. Overhead Articulated Dental Operating Light & Monitor Arm
    addCyl(g, -0.42, 1.55, 0.25, 0.025, 0.025, 0.55, MAT.dentalWhite, 12);
    // Angled upper boom
    const boom = addCyl(g, -0.15, 1.85, 0.05, 0.022, 0.022, 0.72, MAT.dentalWhite, 12);
    boom.rotation.z = -1.1; boom.rotation.x = 0.45;
    // Sculpted C-Head LED Dental Light
    addBeveledBox(g, 0.02, 1.74, -0.16, 0.28, 0.07, 0.18, 0.06, MAT.dentalWhite, 0.01);
    addBox(g, -0.06, 1.72, -0.21, 0.10, 1.74, -0.11, MAT.downlightLED, false);
    // Articulated Patient Display Monitor
    addBox(g, -0.35, 1.38, -0.16, -0.02, 1.42, -0.12, MAT.dentalWhite, false);
    addBeveledBox(g, 0.04, 1.44, -0.14, 0.38, 0.24, 0.025, 0.02, MAT.marbleBlack, 0.004);
    addBox(g, -0.13, 1.34, -0.125, 0.21, 1.54, -0.122, MAT.screen, false);

    // 6. Doctor Swivel Stool + Assistant Stool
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
        } else {
            // Circular support bar for assistant stool
            addCyl(sg, 0.18, 0.62, 0, 0.015, 0.015, 0.18, MAT.chrome, 8, false);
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

    // Dark heavy pedestal base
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

    // Arched Dual-Arm Aesthetic Lamp beside bed
    addCyl(g, 0.42, 0, 0.45, 0.015, 0.015, 1.25, MAT.marbleBlack, 8);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 8, 24), MAT.downlightLED);
    ring.position.set(0.18, 1.32, 0.45);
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

    // Draped floor-length linen skirt
    addBeveledBox(g, 0, 0, 0, 0.84, 0.62, 1.92, 0.08, MAT.spaLinen, 0.02);
    // Mattress cushion pad
    addBeveledBox(g, 0, 0.60, 0, 0.86, 0.10, 1.94, 0.08, MAT.fabricCream, 0.025);
    // Tan fabric runner drape at center/foot
    addBeveledBox(g, 0, 0.68, 0.42, 0.87, 0.03, 0.62, 0.02, MAT.leatherTan, 0.005);
    // Bolster pillow
    const bol = addCyl(g, 0, 0.72, -0.70, 0.08, 0.08, 0.56, MAT.fabricCream, 16);
    bol.rotation.z = Math.PI / 2;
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
    // Gold vertical corner trims on desk
    addBox(g, -0.78, 0.02, 0.32, -0.75, 0.72, 0.34, MAT.gold, false);
    addBox(g, 0.75, 0.02, 0.32, 0.78, 0.72, 0.34, MAT.gold, false);

    // Black leather desk pad & iMac
    addBox(g, -0.35, 0.77, -0.14, 0.35, 0.78, 0.26, MAT.marbleBlack, false);
    addBox(g, -0.06, 0.78, -0.10, 0.06, 0.86, -0.06, MAT.chrome, false);
    addBeveledBox(g, 0, 0.98, -0.07, 0.54, 0.34, 0.025, 0.015, MAT.chrome, 0.003);
    addBox(g, -0.24, 0.84, -0.055, 0.24, 1.12, -0.053, MAT.screen, false);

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

    // White cabinet body with drawer reveals & gold knobs
    addBox(g, -width / 2, 0, -0.28, width / 2, 0.80, 0.28, MAT.whiteWood);
    addBox(g, -width / 2 - 0.01, 0.80, -0.30, width / 2 + 0.01, 0.85, 0.30, MAT.marbleWhite);
    // Drawer grid & gold pulls
    const cols = Math.max(2, Math.round(width / 0.55));
    const cw = width / cols;
    for (let i = 0; i < cols; i++) {
        const dx = -width / 2 + (i + 0.5) * cw;
        addBox(g, dx - 0.05, 0.64, 0.285, dx + 0.05, 0.66, 0.295, MAT.gold, false);
        addBox(g, dx - 0.05, 0.42, 0.285, dx + 0.05, 0.44, 0.295, MAT.gold, false);
    }
    // Sink basin + Chrome gooseneck faucet
    addCyl(g, 0, 0.85, 0, 0.20, 0.18, 0.05, MAT.dentalWhite, 20, false);
    addCyl(g, 0, 0.85, -0.18, 0.015, 0.015, 0.24, MAT.chrome, 10, false);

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

    // Long rounded-corner white & wood conference table
    addBeveledBox(g, 0, 0.72, 0, 2.55, 0.05, 1.05, 0.20, MAT.warmWood, 0.01);
    addBeveledBox(g, 0, 0.755, 0, 2.35, 0.02, 0.85, 0.16, MAT.dentalWhite, 0.005);
    addBox(g, -0.85, 0, -0.35, -0.65, 0.72, 0.35, MAT.warmWood);
    addBox(g, 0.65, 0, -0.35, 0.85, 0.72, 0.35, MAT.warmWood);
    // Center cable boxes & flower bowl
    addBox(g, -0.75, 0.77, -0.08, -0.55, 0.785, 0.08, MAT.marbleBlack, false);
    addBox(g, 0.55, 0.77, -0.08, 0.75, 0.785, 0.08, MAT.marbleBlack, false);
    addCyl(g, 0, 0.77, 0, 0.14, 0.10, 0.14, MAT.plantGreen, 14, false);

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
