// ============================================================================
// MODULE 3B: EXTRA TINY ARCHITECTURAL DETAILS (BLINDS, LAMPS, AC, SHRINE, ETC.)
// ============================================================================

// Horizontal Striped Zebra Roller Blind (P03, P04, P09, P15)
function addZebraBlind(parent, cx, yTop, cz, width, dropH, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, yTop, cz);
    g.rotation.y = rotY;
    // Aluminum top cassette housing
    addBeveledBox(g, 0, -0.04, 0, width + 0.04, 0.08, 0.08, 0.02, MAT.whiteWood, 0.005);
    // Fabric roller blind sheet
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(width, dropH), MAT.zebraBlind);
    sheet.position.set(0, -0.08 - dropH / 2, 0.01);
    g.add(sheet);
    // Weighted bottom aluminum bar
    addBox(g, -width / 2, -0.10 - dropH, -0.015, width / 2, -0.07 - dropH, 0.015, MAT.whiteWood, false);
    parent.add(g);
    return g;
}

// Wall-Mounted Split Air Conditioner Unit + Mini CCTV Dome (P07, P10, P15, P24, P31, P35, P38, P44)
function addWallAC(parent, cx, cy, cz, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;
    addBeveledBox(g, 0, 0, 0.11, 0.96, 0.28, 0.22, 0.05, MAT.dentalWhite, 0.015);
    addBox(g, -0.42, -0.08, 0.18, 0.42, -0.04, 0.22, MAT.marbleBlack, false); // Vent louver
    addBox(g, 0.28, -0.02, 0.222, 0.36, 0.02, 0.226, MAT.uvBlue, false);     // LED indicator
    parent.add(g);
    return g;
}

function addCCTVDome(parent, cx, cy, cz, MAT) {
    addCyl(parent, cx, cy - 0.04, cz, 0.06, 0.06, 0.04, MAT.dentalWhite, 12, false);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MAT.marbleBlack);
    dome.position.set(cx, cy - 0.04, cz);
    parent.add(dome);
}

// Thần Tài Floor Shrine (P02)
function buildThanTaiShrine(parent, cx, cy, cz, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;
    // Lower pedestal base (bottom at Y=0)
    addBeveledBox(g, 0, 0.0, 0, 0.56, 0.12, 0.48, 0.03, MAT.whiteWood, 0.008);
    // Side walls & caramel back
    addBox(g, -0.26, 0.12, -0.22, -0.21, 0.72, 0.18, MAT.whiteWood);
    addBox(g, 0.21, 0.12, -0.22, 0.26, 0.72, 0.18, MAT.whiteWood);
    addBox(g, -0.26, 0.12, -0.22, 0.26, 0.72, -0.17, MAT.wallPeach);
    // Double Roof canopy molding
    addBeveledBox(g, 0, 0.74, -0.02, 0.62, 0.06, 0.50, 0.04, MAT.whiteWood, 0.01);
    addBeveledBox(g, 0, 0.80, -0.02, 0.52, 0.04, 0.42, 0.03, MAT.gold, 0.005);
    // Twin Figures (Thần Tài + Ông Địa), Gold Incense Bowl, 3 Water Cups & Twin Red Altar Bulbs (P02)
    [-0.10, 0.10].forEach(fx => {
        addCyl(g, fx, 0.14, -0.09, 0.055, 0.072, 0.16, MAT.gold, 12);
        addCyl(g, fx, 0.30, -0.09, 0.044, 0.044, 0.07, MAT.leatherTan, 12);
    });
    [-0.18, 0.18].forEach(lx => addCyl(g, lx, 0.12, 0.04, 0.024, 0.028, 0.11, MAT.redBeacon, 10, false));
    addCyl(g, 0, 0.12, 0.08, 0.045, 0.035, 0.05, MAT.gold, 10, false); // Incense bowl
    addBox(g, -0.14, 0.64, -0.15, 0.14, 0.68, -0.13, MAT.redBeacon, false);
    parent.add(g);
}

// Hexagonal Marble Coffee Table + Gold Wireframe Base + Pouf Ottomans (P04, P05, P42)
function buildHexCoffeeTableSet(parent, cx, cy, cz, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    // Hexagonal marble top
    addCyl(g, 0, 0.38, 0, 0.42, 0.42, 0.035, MAT.marbleBlack, 6);
    addCyl(g, 0, 0.375, 0, 0.43, 0.43, 0.015, MAT.gold, 6, false);
    // Geometric gold wireframe frame
    for (let i = 0; i < 6; i++) {
        const a1 = (i / 6) * Math.PI * 2;
        const a2 = ((i + 1) / 6) * Math.PI * 2;
        addCyl(g, Math.cos(a1) * 0.34, 0, Math.sin(a1) * 0.34, 0.01, 0.01, 0.38, MAT.gold, 8, false);
        const bar = addBox(g, -0.008, 0.01, 0, 0.008, 0.025, 0.34, MAT.gold, false);
        bar.position.set((Math.cos(a1) + Math.cos(a2)) * 0.17, 0.015, (Math.sin(a1) + Math.sin(a2)) * 0.17);
        bar.rotation.y = a1 + Math.PI / 6;
    }
    // Magazine & coffee cup on tabletop
    addBox(g, -0.16, 0.415, -0.08, 0.06, 0.425, 0.14, MAT.dentalWhite, false);
    addCyl(g, 0.15, 0.415, 0.05, 0.04, 0.03, 0.05, MAT.dentalWhite, 10, false);

    // 2 Round cream cylinder ottomans / poufs
    [-0.78, 0.78].forEach(ox => {
        addCyl(g, ox, 0, 0.05, 0.22, 0.22, 0.36, MAT.fabricCream, 20);
        addCyl(g, ox, 0, 0.05, 0.225, 0.225, 0.02, MAT.gold, 20, false);
    });
    parent.add(g);
}

// Armchair Club Corner on Round Grey Rug + Gold Filigree Side Table (P04, P05)
function buildArmchairLoungeNook(parent, cx, cy, cz, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    // Soft circular area rug
    addCyl(g, 0, 0.002, 0, 1.15, 1.15, 0.012, MAT.rugGrey, 32, false);
    // 2 Plush Barrel Armchairs facing toward cafe/lobby
    buildBarrelArmchair(g, 0, 0, -0.68, -0.45, MAT.fabricTaupe, MAT);
    buildBarrelArmchair(g, 0, 0, 0.68, -2.55, MAT.fabricTaupe, MAT);
    // Gold geometric drum side table with bouquet
    addCyl(g, 0.15, 0, 0, 0.24, 0.24, 0.48, MAT.gold, 12);
    addCyl(g, 0.15, 0.48, 0, 0.25, 0.25, 0.02, MAT.marbleWhite, 20, false);
    addCyl(g, 0.15, 0.50, 0, 0.08, 0.06, 0.22, MAT.glassClear, 12, false);
    for (let b = 0; b < 6; b++) {
        const a = (b / 6) * Math.PI * 2;
        addCyl(g, 0.15 + Math.cos(a) * 0.10, 0.72, Math.sin(a) * 0.10, 0.06, 0.03, 0.12, MAT.gold, 8, false);
    }
    parent.add(g);
}

// Sculpted 3D Double S-Wave Feature Wall in Clinic T1 (P12, P13)
function buildWaveFeatureWall(parent, cx, yBottom, cz, width, height, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, yBottom, cz);
    g.rotation.y = rotY;

    // White base wall
    addBox(g, -width / 2, 0, -0.08, width / 2, height, 0.02, MAT.wallWhite);

    // Sculpted flowing white S-wave relief band
    const wShape = new THREE.Shape();
    const hw = width * 0.48;
    wShape.moveTo(-hw, 0.45);
    wShape.bezierCurveTo(-hw * 0.4, 0.45, -hw * 0.2, 1.85, 0.2, 1.55);
    wShape.bezierCurveTo(hw * 0.5, 1.35, hw * 0.6, 0.55, hw, 0.85);
    wShape.lineTo(hw, 1.45);
    wShape.bezierCurveTo(hw * 0.55, 1.15, hw * 0.45, 1.95, 0.1, 2.05);
    wShape.bezierCurveTo(-hw * 0.25, 2.20, -hw * 0.45, 0.85, -hw, 0.95);
    wShape.closePath();

    const waveMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(wShape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.01, curveSegments: 28 }), MAT.dentalWhite);
    waveMesh.position.z = 0.02;
    waveMesh.castShadow = true;
    g.add(waveMesh);

    // Gold/Teal inlaid inner ribbon accent
    const gShape = new THREE.Shape();
    gShape.moveTo(-hw, 0.62);
    gShape.bezierCurveTo(-hw * 0.42, 0.62, -hw * 0.22, 1.98, 0.15, 1.72);
    gShape.bezierCurveTo(hw * 0.48, 1.52, hw * 0.58, 0.72, hw, 1.02);
    gShape.lineTo(hw, 1.24);
    gShape.bezierCurveTo(hw * 0.55, 0.94, hw * 0.45, 1.74, 0.12, 1.86);
    gShape.bezierCurveTo(-hw * 0.25, 2.02, -hw * 0.45, 0.75, -hw, 0.78);
    gShape.closePath();

    const goldWave = new THREE.Mesh(new THREE.ExtrudeGeometry(gShape, { depth: 0.02, bevelEnabled: false, curveSegments: 28 }), MAT.gold);
    goldWave.position.z = 0.082;
    g.add(goldWave);

    // Warm LED cove glowing curves along BOTH bottom and upper contours of S-wave (P12!)
    const ledCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-hw, 0.44, 0.025),
        new THREE.Vector3(-hw * 0.3, 1.25, 0.025),
        new THREE.Vector3(0.2, 1.54, 0.025),
        new THREE.Vector3(hw * 0.7, 0.80, 0.025),
        new THREE.Vector3(hw, 0.84, 0.025)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(ledCurve, 36, 0.018, 6, false), MAT.coveWarm));
    const upperLedCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-hw, 0.96, 0.025),
        new THREE.Vector3(-hw * 0.28, 1.88, 0.025),
        new THREE.Vector3(0.12, 2.06, 0.025),
        new THREE.Vector3(hw * 0.55, 1.48, 0.025),
        new THREE.Vector3(hw, 1.46, 0.025)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(upperLedCurve, 36, 0.016, 6, false), MAT.coveWarm));

    // Curved Header Text "HERE COME'S THE BEST DENTISTS" (Full-width unclipped banner faithful to 24-11 render!)
    const txtMat = MAT.makeSignMat("HERE COME'S THE BEST DENTISTS", 'rgba(0,0,0,0)', '#5c4b37');
    const txtMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.48), txtMat);
    txtMesh.position.set(0.05, 2.26, 0.035);
    g.add(txtMesh);

    parent.add(g);
    return g;
}

// Illuminated Shelving Credenza Unit (P06, P07, P14)
function buildLitBookcaseCredenza(parent, cx, cy, cz, rotY, width, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;

    // Lower closed cabinet (Y: 0 .. 0.82) + Geometric Molded Door Trim Lines (P06, P07)
    addBox(g, -width / 2, 0, -0.22, width / 2, 0.82, 0.22, MAT.whiteWood);
    addBox(g, -width / 2 - 0.01, 0.82, -0.23, width / 2 + 0.01, 0.86, 0.23, MAT.marbleWhite);
    for (let d = 0; d < 4; d++) {
        const dx = -width / 2 + (d + 0.5) * (width / 4);
        addBox(g, dx - 0.02, 0.40, 0.222, dx + 0.02, 0.44, 0.232, MAT.gold, false);
    }
    // Back accent board (warm cream)
    addBox(g, -width / 2, 0.86, -0.20, width / 2, 2.72, -0.17, MAT.wallCream);
    // 4 Open illuminated shelves (Y: 1.25, 1.70, 2.15, 2.60) + Ceramic Vases, Gold Plaques & Books (P06, P07)
    [1.25, 1.70, 2.15, 2.60].forEach((sy, sIdx) => {
        addBeveledBox(g, 0, sy, 0.0, width, 0.04, 0.36, 0.02, MAT.whiteWood, 0.005);
        addBox(g, -width / 2 + 0.05, sy - 0.01, -0.14, width / 2 - 0.05, sy, -0.10, MAT.coveWarm, false);
        if (sIdx < 3) {
            const ox = -width * 0.34 + (sIdx * width * 0.28);
            addCyl(g, ox, sy + 0.04, 0.02, 0.045, 0.065, 0.19, sIdx % 2 === 0 ? MAT.wallArchTan : MAT.gold, 12, false);
            addBox(g, -ox - 0.12, sy + 0.04, -0.06, -ox + 0.12, sy + 0.25, 0.06, sIdx === 1 ? MAT.fabricCream : MAT.leatherTan, false);
        }
    });
    // Vertical tan architectural dividers staggered between shelves
    [-width * 0.25, width * 0.25].forEach(dx => {
        addBox(g, dx - 0.04, 0.86, -0.14, dx + 0.04, 1.70, 0.14, MAT.wallArchTan);
        addBox(g, -dx - 0.04, 1.70, -0.14, -dx + 0.04, 2.60, 0.14, MAT.wallArchTan);
    });

    parent.add(g);
    return g;
}

// 20-Cubby Curved-Corner Shoe / Locker Unit with Real Hollow Depth & Checkerboard Backing (P17)
function buildCubbyLockerUnit(parent, cx, cy, cz, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;
    const w = 2.4;
    addBeveledBox(g, 0, 0, 0, w, 0.65, 0.42, 0.06, MAT.wallPeach, 0.01); // Lower doors
    // Outer open cabinet casing (back board at +Z, thin sides & top at front -Z..+Z, leaving hollow cubbies!)
    addBox(g, -w / 2, 0.65, 0.14, w / 2, 2.45, 0.19, MAT.wallCream);
    addBeveledBox(g, 0, 2.41, 0, w, 0.06, 0.40, 0.04, MAT.wallPeach, 0.008);
    // 5x4 open grid slats
    for (let r = 0; r <= 4; r++) {
        addBox(g, -w / 2 + 0.04, 0.65 + r * 0.44, -0.19, w / 2 - 0.04, 0.68 + r * 0.44, 0.16, MAT.wallPeach);
    }
    for (let c = 0; c <= 5; c++) {
        addBox(g, -w / 2 + 0.04 + c * ((w - 0.08) / 5), 0.65, -0.19, -w / 2 + 0.07 + c * ((w - 0.08) / 5), 2.43, 0.16, MAT.wallPeach);
    }
    // Alternating recessed checkerboard back pockets inside hollow cubbies (P17!)
    const cw = (w - 0.08) / 5;
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 5; col++) {
            const bx = -w / 2 + 0.05 + (col + 0.5) * cw;
            const by = 0.68 + row * 0.44;
            const mat = (row + col) % 2 === 0 ? MAT.wallArchTan : MAT.wallCream;
            addBox(g, bx - cw * 0.42, by, 0.08, bx + cw * 0.42, by + 0.40, 0.15, mat, false);
        }
    }
    parent.add(g);
}

// Scalloped Layered Vertical Organ Wave Wall in Spa (P38 - alternating brown, caramel & cream flutes)
function buildScallopedSpaWall(parent, cx, yBottom, cz, width, height, rotY, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, yBottom, cz);
    g.rotation.y = rotY;
    addBox(g, -width / 2, 0, -0.06, width / 2, height, 0, MAT.flutedCream);
    const cols = 12;
    const cw = width / cols;
    const mats = [MAT.leatherDark, MAT.wallArchTan, MAT.wallPeach, MAT.wallCream];
    for (let i = 0; i < cols; i++) {
        const px = -width / 2 + (i + 0.5) * cw;
        const dropLen = 0.72 + ((Math.sin(i * 1.15) + 1) * 0.52);
        addBeveledBox(g, px, height - dropLen, 0.02, cw * 0.88, dropLen, 0.04, cw * 0.42, mats[i % mats.length], 0.008);
    }
    parent.add(g);
}
