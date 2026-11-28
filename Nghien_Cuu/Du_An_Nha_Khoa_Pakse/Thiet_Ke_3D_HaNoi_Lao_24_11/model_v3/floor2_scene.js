// ============================================================================
// MODULE 5: FLOOR 2 COMPLETE ARCHITECTURAL SCENE (P21 - P46 EXACT BLUEPRINT)
// Metric Blueprint: X in [-10.0 Front .. +10.0 Rear], Z in [-5.3 Top .. +5.3 Bottom]
// ============================================================================

function buildFloor2Scene(floor2Group, ceilingGroupT2, interactiveDoors, rotatingFans, MAT) {
    const Y2 = 3.4;
    const H2 = 3.1;

    // 1. L-Shaped Exterior Terracotta Balcony with Curved Corner & Ornate Lattice Railing (P21)
    const balcOuter = roundedRectShape(21.4, 11.4, 1.0);
    const balcInner = new THREE.Path();
    balcInner.moveTo(-10.0, -5.3);
    balcInner.lineTo(10.0, -5.3);
    balcInner.lineTo(10.0, 5.3);
    balcInner.lineTo(-10.0, 5.3);
    balcInner.closePath();
    balcOuter.holes.push(balcInner);
    const balcG = new THREE.ExtrudeGeometry(balcOuter, { depth: 0.16, bevelEnabled: false, curveSegments: 16 });
    balcG.rotateX(-Math.PI / 2);
    const balcDeck = new THREE.Mesh(balcG, MAT.terracotta);
    balcDeck.position.set(-0.35, Y2 - 0.16, -0.35);
    balcDeck.receiveShadow = true;
    floor2Group.add(balcDeck);

    // Ornate Balcony Guardrail + Parapet Curb + Outdoor Planter Boxes (P21)
    addBox(floor2Group, -11.04, Y2 - 0.02, -6.04, -10.88, Y2 + 0.10, 5.3, MAT.whiteWood, false);
    addBox(floor2Group, -10.9, Y2 - 0.02, -6.04, 10.0, Y2 + 0.10, -5.88, MAT.whiteWood, false);
    addBox(floor2Group, -11.0, Y2 + 0.92, -5.8, -10.92, Y2 + 0.98, 5.3, MAT.gold, false);
    addBox(floor2Group, -10.8, Y2 + 0.92, -6.0, 10.0, Y2 + 0.98, -5.92, MAT.gold, false);
    for (let rx = -10.5; rx <= 9.8; rx += 0.65) {
        addBox(floor2Group, rx - 0.02, Y2, -6.0, rx + 0.02, Y2 + 0.95, -5.94, MAT.whiteWood, false);
    }
    for (let rz = -5.5; rz <= 5.0; rz += 0.65) {
        addBox(floor2Group, -11.0, Y2, rz - 0.02, -10.94, Y2 + 0.95, rz + 0.02, MAT.whiteWood, false);
    }
    [-8.5, -3.5, 2.5].forEach(bx => buildPottedPlant(floor2Group, bx, Y2, -5.60, 0.72, MAT));
    [-3.0, 2.0].forEach(bz => buildPottedPlant(floor2Group, -10.55, Y2, bz, 0.72, MAT));

    // 2. Floor 2 Slab WITH REAL STAIRWELL OPENING (X: 2.25..4.85, Z: 1.0..5.1)
    const slabShape = new THREE.Shape();
    slabShape.moveTo(-10.05, -5.35);
    slabShape.lineTo(10.05, -5.35);
    slabShape.lineTo(10.05, 5.35);
    slabShape.lineTo(-10.05, 5.35);
    slabShape.closePath();
    // Stairwell hole
    const hole = new THREE.Path();
    hole.moveTo(2.25, -5.05); // Note Z flips with rotateX(-PI/2) -> +Z maps to -Y
    hole.lineTo(4.85, -5.05);
    hole.lineTo(4.85, -1.00);
    hole.lineTo(2.25, -1.00);
    hole.closePath();
    slabShape.holes.push(hole);

    const slabGeom = new THREE.ExtrudeGeometry(slabShape, { depth: 0.20, bevelEnabled: false });
    slabGeom.rotateX(-Math.PI / 2);
    const slabMesh = new THREE.Mesh(slabGeom, MAT.floorT2);
    slabMesh.position.set(0, Y2 - 0.20, 0);
    slabMesh.receiveShadow = true;
    floor2Group.add(slabMesh);

    // 3. Exterior Perimeter Walls T2 WITH REAL PUNCHED WINDOW & DOOR OPENINGS + Slate Cut Caps (P21, P31, P35, P38, P44)
    addWallWithOpenings(floor2Group, 'z', -10.05, -9.85, Y2, H2, -5.3, 5.3, [
        { c: -4.15, w: 1.15, y1: 0.85, y2: 2.10 }, // Aesthetic top-left window
        { c: -1.85, w: 1.15, y1: 0.85, y2: 2.10 }, // Aesthetic bottom-left window
        { c: 3.00,  w: 1.85, y1: 0.85, y2: 2.10 }  // RHM T2 window
    ], MAT.wallWhite, MAT);
    addWallWithOpenings(floor2Group, 'z', 9.85, 10.05, Y2, H2, -5.3, 5.3, [
        { c: -3.15, w: 2.05, y1: 0.85, y2: 2.10 }, // Hậu phẫu right window
        { c: 3.85,  w: 1.65, y1: 0.85, y2: 2.10 }  // Implant right window
    ], MAT.wallWhite, MAT);
    addWallWithOpenings(floor2Group, 'x', -5.35, -5.15, Y2, H2, -10.0, 10.0, [
        { c: -7.50, w: 1.35, y1: 0.85, y2: 2.10 }, // Aesthetic top window
        { c: -4.10, w: 0.88, y1: 0.00, y2: 2.25 }, // Spa balcony door
        { c: -2.20, w: 1.75, y1: 0.85, y2: 2.10 }, // Spa top window
        { c: 0.90,  w: 0.88, y1: 0.00, y2: 2.25 }, // Studio balcony door
        { c: 2.80,  w: 1.75, y1: 0.85, y2: 2.10 }, // Studio top window
        { c: 8.15,  w: 1.95, y1: 0.85, y2: 2.10 }  // Hậu phẫu top window
    ], MAT.wallWhite, MAT);
    addBox(floor2Group, -10.0, Y2, 5.15, 10.0, Y2 + H2, 5.35, MAT.wallWhite);   // Bottom Exterior Wall
    addWallCutCap(floor2Group, -10.0, 5.15, 10.0, 5.35, Y2 + H2, MAT);

    // Columns
    [-10.0, -5.0, 0.0, 5.0, 10.0].forEach(cx => {
        addBox(floor2Group, cx - 0.20, Y2, -5.35, cx + 0.20, Y2 + H2, -4.98, MAT.wallWhite);
        addBox(floor2Group, cx - 0.20, Y2, 4.98, cx + 0.20, Y2 + H2, 5.35, MAT.wallWhite);
    });

    // =========================================================================
    // CENTRAL CORRIDOR T2 (Z: -0.85 to +0.85) + WAITING BENCH & PORTRAITS (P34)
    // =========================================================================
    // Tufted Brown Leather Waiting Bench + 4 Beauty Smile Portraits on Top Corridor Wall (P34)
    addBeveledBox(floor2Group, -8.25, Y2, -0.52, 1.95, 0.44, 0.56, 0.08, MAT.leatherTan, 0.025);
    addBeveledBox(floor2Group, -8.72, Y2 + 0.40, -0.52, 0.92, 0.06, 0.50, 0.06, MAT.leatherDark, 0.015);
    addBeveledBox(floor2Group, -7.78, Y2 + 0.40, -0.52, 0.92, 0.06, 0.50, 0.06, MAT.leatherDark, 0.015);
    // 4 Framed Portraits opposite RHM glass wall (P33, P34)
    for (let i = 0; i < 4; i++) {
        const pMat = MAT.makePortraitMat(i % 2 === 0 ? '#ede6de' : '#e2ebe9', i % 2 === 0 ? '#5c4033' : '#2c3e50');
        const pr = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.025), pMat);
        pr.position.set(-9.15 + i * 0.62, Y2 + 1.55, -0.82);
        floor2Group.add(pr);
    }

    // Staircase Balustrade Guard along Corridor (X: 2.25..4.85, Z = +0.85)
    for (let rx = 2.35; rx <= 4.75; rx += 0.18) {
        addCyl(floor2Group, rx, Y2, 0.92, 0.012, 0.012, H2, MAT.dentalWhite, 8, false);
    }

    // =========================================================================
    // TOP ROW (Z: -5.15 to -0.85): THẨM MỸ -> SPA -> STUDIO LOUNGE -> HẬU PHẪU
    // =========================================================================
    // Top Corridor Wall (Z = -0.85) with Door Openings:
    // Doors at: X=-5.6 (Thẩm mỹ), X=-4.3 (Spa), X=0.7 (Studio), X=5.6 (Hậu phẫu)
    addBox(floor2Group, -10.0, Y2, -0.92, -6.1, Y2 + H2, -0.78, MAT.wallWhite);
    addBox(floor2Group, -5.1, Y2, -0.92, -4.8, Y2 + H2, -0.78, MAT.wallWhite); // Pillar between doors (P34)
    addBox(floor2Group, -3.8, Y2, -0.92, 0.2, Y2 + H2, -0.78, MAT.wallWhite);
    addBox(floor2Group, 1.2, Y2, -0.92, 5.1, Y2 + H2, -0.78, MAT.wallWhite);
    addBox(floor2Group, 6.1, Y2, -0.92, 10.0, Y2 + H2, -0.78, MAT.wallWhite);
    // Transoms above doors + continuous slate cut-cap along corridor spine
    [-5.6, -4.3, 0.7, 5.6].forEach(dx => addBox(floor2Group, dx - 0.5, Y2 + 2.25, -0.92, dx + 0.5, Y2 + H2, -0.78, MAT.wallWhite));
    addWallCutCap(floor2Group, -10.0, -0.92, 10.0, -0.78, Y2 + H2, MAT);

    // Room Dividing Walls (Top Row) + slate plan cut-caps
    addBox(floor2Group, -5.08, Y2, -5.15, -4.92, Y2 + H2, -0.92, MAT.wallWhite); // Thẩm Mỹ / Spa
    addWallCutCap(floor2Group, -5.08, -5.15, -4.92, -0.92, Y2 + H2, MAT);
    addBox(floor2Group, -0.08, Y2, -5.15, 0.08, Y2 + H2, -0.92, MAT.wallWhite);  // Spa / Lounge
    addWallCutCap(floor2Group, -0.08, -5.15, 0.08, -0.92, Y2 + H2, MAT);
    addBox(floor2Group, 4.92, Y2, -5.15, 5.08, Y2 + H2, -0.92, MAT.wallWhite);   // Lounge / Hậu Phẫu
    addWallCutCap(floor2Group, 4.92, -5.15, 5.08, -0.92, Y2 + H2, MAT);

    // 1. PHÒNG PHẪU THUẬT THẨM MỸ (X: -10.0 to -5.0, Z: -5.15 to -0.85, P34-P37)
    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'white-multipane', mode: 'swing', name: 'Cửa Phòng Phẫu Thuật Thẩm Mỹ',
        x: -5.6, y: Y2, z: -0.85, width: 0.96, height: 2.25, rotY: 0, hingeSide: 1, openAngle: -Math.PI * 0.45, sign: 'PHẪU THUẬT THẨM MỸ'
    }, MAT);
    // 2 Sculpted Tan Aesthetic Reclining Chairs + Ring Lamps + Acrylic Carts (P35, P36, P37)
    buildAestheticChair(floor2Group, -8.35, Y2, -2.95, 0, MAT);
    buildAestheticChair(floor2Group, -6.55, Y2, -2.95, 0, MAT);
    // White mobile hydro-facial beauty tower with touchscreen + scanning wand near top window (P35, P36)
    addBeveledBox(floor2Group, -7.45, Y2, -4.65, 0.36, 1.04, 0.38, 0.06, MAT.dentalWhite, 0.01);
    addBox(floor2Group, -7.60, Y2 + 1.04, -4.60, -7.30, Y2 + 1.24, -4.54, MAT.screenDentalArch, false).rotation.x = -0.35;
    addBox(floor2Group, -7.72, Y2 + 0.82, -4.65, -7.65, Y2 + 1.15, -4.58, MAT.chrome, false);
    // 2 Framed Portraits & Skincare Chart cleanly centered on SOLID walls (ZERO window collision!)
    const fp1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.025), MAT.makePortraitMat('#bae6fd', '#3b271a'));
    fp1.position.set(-9.12, Y2 + 1.52, -5.12); floor2Group.add(fp1);
    const fp2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.025), MAT.makePortraitMat('#fecaca', '#4a2518'));
    fp2.position.set(-5.88, Y2 + 1.52, -5.12); floor2Group.add(fp2);
    // Blue Hygiene Poster cleanly on wide central solid wall pier (Z = -3.00 between the 2 left windows!)
    addBox(floor2Group, -9.82, Y2 + 1.25, -3.22, -9.80, Y2 + 1.85, -2.78, MAT.blueChart, false);
    // 4 Recessed Rich Mocha Arch Niches along dividing wall X = -5.08 (P35, P37)
    for (let i = 0; i < 4; i++) {
        addArchWallNiche(floor2Group, -5.10, Y2 + 0.05, -4.45 + i * 0.92, 0.72, 2.35, 0.04, -Math.PI / 2, MAT.wallArchTan, null, MAT);
    }
    // White Drawer Vanity + Curved Peach Console Side Table + Red-Rose Bouquet Vase + Tall Corner Plant (P36, P37)
    buildVanityCabinet(floor2Group, -7.8, Y2, -1.24, 0, 1.85, 'wide-oval', MAT);
    addBeveledBox(floor2Group, -6.55, Y2, -1.16, 0.65, 0.80, 0.38, 0.16, MAT.wallPeach, 0.01);
    addCyl(floor2Group, -6.55, Y2 + 0.80, -1.16, 0.075, 0.095, 0.22, MAT.marbleWhite, 14, false);
    buildPottedPlant(floor2Group, -6.55, Y2 + 0.96, -1.16, 0.52, MAT);
    buildPottedPlant(floor2Group, -9.35, Y2, -1.25, 0.95, MAT);
    // 3 Punched Casement Windows aligned to wall openings + AC centered cleanly over middle pier (P35, P36)
    addWhiteCasementWindow(floor2Group, -9.95, Y2 + 0.85, -4.15, 1.15, 1.25, Math.PI / 2, 2, MAT);
    addWhiteCasementWindow(floor2Group, -9.95, Y2 + 0.85, -1.85, 1.15, 1.25, Math.PI / 2, 2, MAT);
    addWhiteCasementWindow(floor2Group, -7.50, Y2 + 0.85, -5.25, 1.35, 1.25, 0, 2, MAT);
    addWallAC(floor2Group, -9.76, Y2 + 2.55, -3.00, Math.PI / 2, MAT);

    // 2. PHÒNG TRỊ LIỆU SPA & MASSAGE (X: -5.0 to 0.0, Z: -5.15 to -0.85, P34, P38-P40)
    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'white-multipane', mode: 'swing', name: 'Cửa Phòng Trị Liệu - Spa',
        x: -4.3, y: Y2, z: -0.85, width: 0.96, height: 2.25, rotY: 0, hingeSide: -1, openAngle: Math.PI * 0.45, sign: 'TRỊ LIỆU - SPA'
    }, MAT);
    // 2 Draped Spa Massage Beds with Runners, Bolsters, Tea Trays & Tufted Stools (P38-P40)
    buildSpaBed(floor2Group, -3.35, Y2, -3.0, 0, MAT);
    buildSpaBed(floor2Group, -1.65, Y2, -3.0, 0, MAT);
    // Left Wall: Huge Pastel Lotus Floral Mural (X = -4.90, P39, P40)
    const lotusPanel = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.7), MAT.lotusMural);
    lotusPanel.position.set(-4.90, Y2 + 1.45, -3.0);
    lotusPanel.rotation.y = Math.PI / 2;
    floor2Group.add(lotusPanel);
    // Right Wall: Vertical Scalloped Wavy Fluted Relief Wall (X = -0.10, P38)
    buildScallopedSpaWall(floor2Group, -0.10, Y2, -3.0, 4.05, H2 - 0.1, -Math.PI / 2, MAT);
    // Vanity + Curved Peach Side Console with Floral Bouquet + Wide Oval Mirror on Z = -1.24 (P38, P39)
    buildVanityCabinet(floor2Group, -2.55, Y2, -1.24, 0, 1.75, 'wide-oval', MAT);
    addBeveledBox(floor2Group, -1.35, Y2, -1.16, 0.65, 0.80, 0.38, 0.16, MAT.wallPeach, 0.01);
    addCyl(floor2Group, -1.35, Y2 + 0.80, -1.16, 0.075, 0.095, 0.20, MAT.marbleWhite, 14, false);
    buildPottedPlant(floor2Group, -1.35, Y2 + 0.95, -1.16, 0.45, MAT);
    // Exterior Window + Glass Balcony Door + AC (Z = -5.15, P38, P40)
    addWhiteCasementWindow(floor2Group, -2.2, Y2 + 0.85, -5.14, 1.75, 1.25, 0, 2, MAT);
    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'white-multipane', mode: 'swing', name: 'Cửa Ban Công Phòng Spa',
        x: -4.1, y: Y2, z: -5.15, width: 0.88, height: 2.25, rotY: 0, hingeSide: -1, openAngle: Math.PI * 0.45
    }, MAT);
    addWallAC(floor2Group, -2.5, Y2 + 2.55, -5.06, 0, MAT);

    // 3. SẢNH LOUNGE & STUDIO MAKEUP (X: 0.0 to 5.0, Z: -5.15 to -0.85, P41-P43)
    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'white-multipane', mode: 'swing', name: 'Cửa Phòng Studio / Lounge',
        x: 0.7, y: Y2, z: -0.85, width: 0.96, height: 2.25, rotY: 0, hingeSide: -1, openAngle: Math.PI * 0.45, sign: 'STUDIO'
    }, MAT);
    // Floating Makeup Counter + 3 Circular Backlit Mirrors + Brushes/Perfume Jars + 3 Plush Stools along X = 0.12 (P42)
    addBeveledBox(floor2Group, 0.38, Y2 + 0.74, -3.0, 0.48, 0.12, 2.75, 0.04, MAT.whiteWood, 0.01);
    [-3.85, -3.0, -2.15].forEach(mz => {
        const ringM = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.02, 24), MAT.chrome);
        ringM.rotation.z = Math.PI / 2;
        ringM.position.set(0.14, Y2 + 1.48, mz);
        floor2Group.add(ringM);
        const haloM = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.015, 8, 28), MAT.coveWarm);
        haloM.rotation.y = Math.PI / 2;
        haloM.position.set(0.13, Y2 + 1.48, mz);
        floor2Group.add(haloM);
        // Plush round cream ottoman stool + makeup brush jar on counter
        addCyl(floor2Group, 0.72, Y2, mz, 0.22, 0.21, 0.46, MAT.fabricCream, 20);
        addCyl(floor2Group, 0.44, Y2 + 0.86, mz + 0.18, 0.035, 0.032, 0.09, MAT.gold, 10, false);
        addBox(floor2Group, 0.36, Y2 + 0.86, mz - 0.15, 0.48, Y2 + 0.89, mz + 0.02, MAT.wallPeach, false);
    });
    // Long Sofa + 2 Armchairs + Hex Coffee Table + 2 Potted Corner Plants (P42, P43)
    buildSofa(floor2Group, 4.05, Y2, -3.0, -Math.PI / 2, 2.25, MAT.fabricNavy, MAT);
    buildBarrelArmchair(floor2Group, 2.65, Y2, -4.45, 0, MAT.fabricCream, MAT);
    buildBarrelArmchair(floor2Group, 2.65, Y2, -1.55, Math.PI, MAT.fabricCream, MAT);
    buildHexCoffeeTableSet(floor2Group, 2.65, Y2, -3.0, MAT);
    buildPottedPlant(floor2Group, 0.55, Y2, -4.65, 1.05, MAT);
    buildPottedPlant(floor2Group, 4.45, Y2, -4.65, 0.90, MAT);
    // Right Wall: Fluted Cream Paneling + Glowing Ring Sign with Centered Slogan Text + 2 Brass Floor Lamps (X = 4.88, P43)
    addBox(floor2Group, 4.86, Y2, -5.0, 4.92, Y2 + H2, -1.0, MAT.flutedCream);
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.022, 8, 36), MAT.coveWarm);
    haloRing.rotation.y = Math.PI / 2;
    haloRing.position.set(4.84, Y2 + 1.68, -3.0);
    floor2Group.add(haloRing);
    const ringTxt = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.20), MAT.makeSignMat("HERE COME'S THE BEST DENTISTS", 'rgba(0,0,0,0)', '#8c6b43'));
    ringTxt.rotation.y = -Math.PI / 2;
    ringTxt.position.set(4.82, Y2 + 1.68, -3.0);
    floor2Group.add(ringTxt);
    [-4.35, -1.65].forEach(lz => {
        addCyl(floor2Group, 4.55, Y2, lz, 0.14, 0.14, 0.03, MAT.gold, 14);
        addCyl(floor2Group, 4.55, Y2 + 0.03, lz, 0.018, 0.018, 1.42, MAT.gold, 8);
        addCyl(floor2Group, 4.55, Y2 + 1.42, lz, 0.18, 0.18, 0.26, MAT.coveWarm, 16, false);
    });
    addWhiteCasementWindow(floor2Group, 2.8, Y2 + 0.85, -5.14, 1.75, 1.25, 0, 2, MAT);
    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'white-multipane', mode: 'swing', name: 'Cửa Ban Công Studio Lounge',
        x: 0.9, y: Y2, z: -5.15, width: 0.88, height: 2.25, rotY: 0, hingeSide: -1, openAngle: Math.PI * 0.45
    }, MAT);
    addWallAC(floor2Group, 2.8, Y2 + 2.55, -5.06, 0, MAT);

    // 4. PHÒNG HẬU PHẪU (X: 5.0 to 10.0, Z: -5.15 to -0.85, P41, P44-P46)
    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'white-multipane', mode: 'swing', name: 'Cửa Phòng Hậu Phẫu',
        x: 5.6, y: Y2, z: -0.85, width: 0.96, height: 2.25, rotY: 0, hingeSide: -1, openAngle: Math.PI * 0.45, sign: 'HẬU PHẪU'
    }, MAT);
    // Entry alcove wall (X = 6.25, Z: -5.15..-2.3, P21)
    addBox(floor2Group, 6.20, Y2, -5.15, 6.32, Y2 + H2, -2.35, MAT.wallWhite);
    addWallCutCap(floor2Group, 6.20, -5.15, 6.32, -2.35, Y2 + H2, MAT);
    // Double Bed with Striped Modern Duvet & Under-Bed Warm LED Glow (X = 8.15, Z = -3.95, P44, P45)
    addBox(floor2Group, 7.25, Y2 + 0.01, -4.90, 9.05, Y2 + 0.05, -2.95, MAT.coveWarm, false);
    addBeveledBox(floor2Group, 8.15, Y2 + 0.05, -3.95, 1.85, 0.36, 2.02, 0.06, MAT.spaLinen, 0.015);
    addBeveledBox(floor2Group, 8.15, Y2 + 0.40, -3.85, 1.72, 0.16, 1.88, 0.05, MAT.stripedDuvet, 0.02);
    addBeveledBox(floor2Group, 7.72, Y2 + 0.56, -4.55, 0.65, 0.12, 0.38, 0.05, MAT.fabricCream, 0.015);
    addBeveledBox(floor2Group, 8.58, Y2 + 0.56, -4.55, 0.65, 0.12, 0.38, 0.05, MAT.fabricCream, 0.015);
    // Desk + Chair + Flower Vase beside bed (X = 6.75, P44, P46)
    addBeveledBox(floor2Group, 6.75, Y2 + 0.72, -4.65, 0.85, 0.04, 0.52, 0.03, MAT.whiteWood, 0.008);
    addBox(floor2Group, 6.35, Y2, -4.88, 6.40, Y2 + 0.72, -4.42, MAT.gold, false);
    addBox(floor2Group, 7.10, Y2, -4.88, 7.15, Y2 + 0.72, -4.42, MAT.gold, false);
    addCyl(floor2Group, 6.95, Y2 + 0.74, -4.70, 0.04, 0.05, 0.14, MAT.glassClear, 10, false);
    buildPottedPlant(floor2Group, 6.95, Y2 + 0.84, -4.70, 0.28, MAT);
    buildCafeGoldChair(floor2Group, 6.75, Y2, -4.15, Math.PI, MAT.fabricTaupe, MAT);
    // 4-Door Wardrobe with Upper Wood Cubbies & 9 Lower Drawers + Crisp Seam Grooves (Z = -1.25, P45, P46)
    addBox(floor2Group, 7.2, Y2, -1.55, 9.75, Y2 + 2.65, -0.95, MAT.whiteWood);
    addBox(floor2Group, 7.2, Y2, -1.56, 9.75, Y2 + 0.78, -1.54, MAT.wallCream);
    addBox(floor2Group, 7.2, Y2 + 2.25, -1.56, 9.75, Y2 + 2.65, -1.54, MAT.wallPeach);
    [7.84, 8.48, 9.12].forEach(gx => addBox(floor2Group, gx - 0.004, Y2 + 0.78, -1.565, gx + 0.004, Y2 + 2.25, -1.552, MAT.seamGroove, false));
    [8.05, 8.90].forEach(gx => addBox(floor2Group, gx - 0.004, Y2 + 0.04, -1.568, gx + 0.004, Y2 + 0.78, -1.555, MAT.seamGroove, false));
    [0.26, 0.52, 0.78, 2.25].forEach(gy => addBox(floor2Group, 7.2, Y2 + gy - 0.004, -1.568, 9.75, Y2 + gy + 0.004, -1.555, MAT.seamGroove, false));
    for (let c = 0; c < 3; c++) {
        for (let r = 0; r < 3; r++) {
            const dx = 7.62 + c * 0.85, dy = Y2 + 0.14 + r * 0.22;
            addBox(floor2Group, dx - 0.04, dy, -1.57, dx + 0.04, dy + 0.025, -1.555, MAT.gold, false);
        }
    }
    // 6 Botanical Framed Artworks (3x2 grid) on Cream Wall opposite Bed (X = 6.34, P46)
    for (let col = 0; col < 3; col++) {
        for (let row = 0; row < 2; row++) {
            const art = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.36, 0.28), MAT.botanicalMini);
            art.position.set(6.34, Y2 + 1.55 + row * 0.44, -4.35 + col * 0.42);
            floor2Group.add(art);
        }
    }
    // 2 Triple White Casement Windows centered in punched wall cutouts (P44, P45) + AC
    addWhiteCasementWindow(floor2Group, 8.15, Y2 + 0.85, -5.25, 1.95, 1.25, 0, 3, MAT);
    addWhiteCasementWindow(floor2Group, 9.95, Y2 + 0.85, -3.15, 2.05, 1.25, -Math.PI / 2, 3, MAT);
    addWallAC(floor2Group, 9.75, Y2 + 2.55, -3.15, -Math.PI / 2, MAT);

    // =========================================================================
    // BOTTOM ROW (Z: +0.85 to +5.15): RHM T2 -> WC -> VÔ TRÙNG -> STAIRS -> IMPLANT
    // =========================================================================
    // 1. PHÒNG RĂNG HÀM MẶT T2 (X: -10.0 to -5.0, Z: 0.85 to 5.15, P30-P33)
    addStraightGlassWall(floor2Group, -10.0, Y2, 0.85, -6.5, Y2 + H2, 0.85, MAT, true);
    addStraightGlassWall(floor2Group, -5.5, Y2, 0.85, -5.0, Y2 + H2, 0.85, MAT, true);
    addBox(floor2Group, -6.5, Y2 + 2.30, 0.82, -5.5, Y2 + H2, 0.88, MAT.glassClear, false);
    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'frameless-glass', mode: 'swing', name: 'Cửa Kính Phòng Răng Hàm Mặt T2',
        x: -6.0, y: Y2, z: 0.85, width: 1.0, height: 2.30, rotY: 0, hingeSide: 1, openAngle: Math.PI * 0.45, sign: 'PHÒNG RĂNG HÀM MẶT'
    }, MAT);

    addBox(floor2Group, -5.08, Y2, 0.85, -4.92, Y2 + H2, 5.15, MAT.wallWhite); // Wall into WC
    addWallCutCap(floor2Group, -5.08, 0.85, -4.92, 5.15, Y2 + H2, MAT);
    // Warm Peach Arched Feature Wall + HALO LED + Mounted TV on Z = 5.10 (P31, P32 - Bản 24-11!)
    addArchWallNiche(floor2Group, -7.5, Y2, 5.06, 3.35, 2.55, 0.08, Math.PI, MAT.wallPeach, MAT.coveWarm, MAT);
    addBeveledBox(floor2Group, -7.5, Y2 + 1.11, 4.98, 1.38, 0.78, 0.03, 0.02, MAT.marbleBlack, 0.004);
    addBox(floor2Group, -8.15, Y2 + 1.15, 4.95, -6.85, Y2 + 1.85, 4.97, MAT.tvGlossBlack, false);
    // Sculpted Dental Unit T2 facing -X window (P31, P32)
    buildSculptedDentalUnit(floor2Group, -7.55, Y2, 3.05, Math.PI / 2, MAT);
    // Vanity Cabinet + Tall Oval Mirror + Gold Vertical Strips on X = -5.12 (P32)
    buildVanityCabinet(floor2Group, -5.38, Y2, 2.5, -Math.PI / 2, 2.25, 'tall-oval', MAT);
    // Punched Casement Window centered cleanly in wall opening + Clear Chart Margin + AC (P31)
    addWhiteCasementWindow(floor2Group, -9.95, Y2 + 0.85, 3.0, 1.85, 1.25, Math.PI / 2, 2, MAT);
    addBox(floor2Group, -9.82, Y2 + 1.25, 4.30, -9.79, Y2 + 1.90, 4.78, MAT.blueChart, false);
    addWallAC(floor2Group, -9.76, Y2 + 2.55, 3.0, Math.PI / 2, MAT);

    // 2. CỤM WC NAM & NỮ T2 (X: -5.0 to -2.2, Z: 0.85 to 5.15, P30)
    addBox(floor2Group, -5.0, Y2, 0.78, -4.45, Y2 + H2, 0.92, MAT.wallWhite);
    addBox(floor2Group, -3.55, Y2, 0.78, -3.35, Y2 + H2, 0.92, MAT.wallWhite);
    addBox(floor2Group, -2.45, Y2, 0.78, -2.1, Y2 + H2, 0.92, MAT.wallWhite);
    addBox(floor2Group, -4.45, Y2 + 2.25, 0.78, -3.55, Y2 + H2, 0.92, MAT.wallWhite);
    addBox(floor2Group, -3.35, Y2 + 2.25, 0.78, -2.45, Y2 + H2, 0.92, MAT.wallWhite);
    addBox(floor2Group, -3.65, Y2, 0.9, -3.48, Y2 + H2, 5.15, MAT.wallWhite); // Partition between Nam & Nu
    addBox(floor2Group, -2.25, Y2, 0.85, -2.10, Y2 + H2, 5.15, MAT.wallWhite); // Wall into Sterilization

    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'dark-fluted', mode: 'swing', name: 'Cửa WC Nam T2',
        x: -4.0, y: Y2, z: 0.85, width: 0.85, height: 2.25, rotY: 0, hingeSide: -1, openAngle: Math.PI * 0.48, sign: 'WC NAM'
    }, MAT);
    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'dark-fluted', mode: 'swing', name: 'Cửa WC Nữ T2',
        x: -2.9, y: Y2, z: 0.85, width: 0.85, height: 2.25, rotY: 0, hingeSide: -1, openAngle: Math.PI * 0.48, sign: 'WC NỮ'
    }, MAT);
    // Ceramic Toilet Fixtures inside stalls
    [-4.3, -2.9].forEach(wx => {
        addBeveledBox(floor2Group, wx, Y2 + 0.42, 4.65, 0.38, 0.78, 0.22, 0.05, MAT.dentalWhite, 0.01);
        addCyl(floor2Group, wx, Y2, 4.35, 0.18, 0.16, 0.42, MAT.dentalWhite, 16);
    });

    // 3. PHÒNG VÔ TRÙNG / XỬ LÝ DỤNG CỤ (X: -2.1 to +2.1, Z: 0.85 to 5.15, P27, P28, P29)
    addStraightGlassWall(floor2Group, -2.1, Y2, 0.85, -0.95, Y2 + H2, 0.85, MAT, false);
    addStraightGlassWall(floor2Group, 0.95, Y2, 0.85, 2.1, Y2 + H2, 0.85, MAT, false);
    addBox(floor2Group, -0.95, Y2 + 2.30, 0.82, 0.95, Y2 + H2, 0.88, MAT.glassClear, false);
    // Double Glass Doors + Hanging Signs ("XỬ LÝ DỤNG CỤ", "VÔ TRÙNG", "XỬ LÝ")
    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'frameless-glass', mode: 'swing', name: 'Cửa Vô Trùng T2 (Trái)',
        x: -0.48, y: Y2, z: 0.85, width: 0.92, height: 2.30, rotY: 0, hingeSide: -1, openAngle: Math.PI * 0.45, sign: 'VÔ TRÙNG'
    }, MAT);
    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'frameless-glass', mode: 'swing', name: 'Cửa Xử Lý Dụng Cụ T2 (Phải)',
        x: 0.48, y: Y2, z: 0.85, width: 0.92, height: 2.30, rotY: 0, hingeSide: 1, openAngle: -Math.PI * 0.45, sign: 'XỬ LÝ'
    }, MAT);

    // Center Overhead Plaque "XỬ LÝ DỤNG CỤ" spanning between glass doors (P27)
    const xldcG = new THREE.Group();
    xldcG.position.set(0.0, Y2 + 2.72, 0.85);
    addBox(xldcG, -0.58, -0.10, -0.016, 0.58, 0.10, 0.016, MAT.gold, false);
    const xldcF = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.19), MAT.makeSignMat('XỬ LÝ DỤNG CỤ'));
    xldcF.position.z = 0.019; xldcG.add(xldcF);
    const xldcB = xldcF.clone(); xldcB.rotation.y = Math.PI; xldcB.position.z = -0.019; xldcG.add(xldcB);
    floor2Group.add(xldcG);

    // Center dividing glass partition between Vô Trùng & Xử Lý (X = 0.0, P27, P28)
    addStraightGlassWall(floor2Group, 0.0, Y2, 0.9, 0.0, Y2 + H2, 5.1, MAT, false);
    addBox(floor2Group, 2.02, Y2, 0.85, 2.18, Y2 + H2, 5.15, MAT.wallWhite); // Wall into stairs
    addWallCutCap(floor2Group, 2.02, 0.85, 2.18, 5.15, Y2 + H2, MAT);
    // Left Bay (Vô Trùng): L-Counter + Upper Cabinets + Peach Glass Backsplash + Medical Chart + Double Sink (P28)
    addBox(floor2Group, -2.05, Y2, 4.45, -0.1, Y2 + 0.86, 5.12, MAT.whiteWood);
    addBox(floor2Group, -2.05, Y2, 2.25, -1.42, Y2 + 0.86, 4.45, MAT.whiteWood);
    addBox(floor2Group, -2.06, Y2 + 0.86, 4.42, -0.08, Y2 + 0.91, 5.13, MAT.marbleWhite);
    addBox(floor2Group, -2.06, Y2 + 0.86, 2.22, -1.40, Y2 + 0.91, 4.42, MAT.marbleWhite);
    // Peach glass backsplash, under-cabinet LED & medical chart (P28)
    addBox(floor2Group, -2.04, Y2 + 0.91, 5.05, -0.1, Y2 + 1.62, 5.10, MAT.wallPeach);
    addBox(floor2Group, -2.04, Y2 + 0.91, 4.42, -1.41, Y2 + 1.62, 4.46, MAT.wallPeach);
    addBox(floor2Group, -1.35, Y2 + 2.05, 5.03, -0.85, Y2 + 2.55, 5.05, MAT.blueChart, false);
    addBox(floor2Group, -2.04, Y2 + 1.62, 4.65, -0.1, Y2 + 2.75, 5.12, MAT.whiteWood);
    addBox(floor2Group, -1.35, Y2 + 0.88, 4.55, -0.55, Y2 + 0.92, 4.95, MAT.marbleBlack, false); // Double black sink
    addCyl(floor2Group, -0.95, Y2 + 0.92, 5.0, 0.016, 0.016, 0.30, MAT.chrome, 10, false);

    // Right Bay (Xử Lý): Counter + Peach Backsplash + Black 2-Door UV Cabinet with Glowing Mesh Racks + Autoclave (P27, P29)
    addBox(floor2Group, 0.1, Y2, 4.45, 2.0, Y2 + 0.86, 5.12, MAT.whiteWood);
    addBox(floor2Group, 1.38, Y2, 2.25, 2.0, Y2 + 0.86, 4.45, MAT.whiteWood);
    addBox(floor2Group, 0.08, Y2 + 0.86, 4.42, 2.02, Y2 + 0.91, 5.13, MAT.marbleWhite);
    addBox(floor2Group, 1.36, Y2 + 0.86, 2.22, 2.02, Y2 + 0.91, 4.42, MAT.marbleWhite);
    addBox(floor2Group, 0.1, Y2 + 0.91, 5.05, 2.0, Y2 + 1.62, 5.10, MAT.wallPeach);
    addBox(floor2Group, 0.1, Y2 + 1.62, 4.65, 2.0, Y2 + 2.75, 5.12, MAT.whiteWood);
    addBox(floor2Group, 0.75, Y2 + 2.05, 5.03, 1.25, Y2 + 2.55, 5.05, MAT.blueChart, false);
    // Tall Black 2-Door UV Cabinet with internal cobalt wire racks (P29)
    addBox(floor2Group, 1.40, Y2, 1.35, 1.98, Y2 + 1.95, 2.15, MAT.marbleBlack);
    addBox(floor2Group, 1.38, Y2 + 0.25, 1.42, 1.42, Y2 + 1.85, 2.08, MAT.uvBlue, false);
    [0.58, 0.98, 1.38].forEach(ry => addBox(floor2Group, 1.375, Y2 + ry, 1.41, 1.425, Y2 + ry + 0.025, 2.09, MAT.chrome, false));
    // White Tabletop Autoclave Class-B + Digital Panel (P29)
    addBeveledBox(floor2Group, 1.68, Y2 + 0.91, 2.75, 0.48, 0.44, 0.56, 0.04, MAT.dentalWhite, 0.01);
    addBox(floor2Group, 1.435, Y2 + 1.22, 2.55, 1.44, Y2 + 1.30, 2.66, MAT.uvBlue, false);

    // 4. PHÒNG KHỬ KHUẨN & PHẪU THUẬT IMPLANT (X: 4.85 to 10.0, Z: 0.85 to 5.15, P22-P26)
    // Scrub Vestibule "PHÒNG KHỬ KHUẨN" (X: 4.85..5.95, P22, P23)
    addStraightGlassWall(floor2Group, 4.85, Y2, 0.85, 4.95, Y2 + H2, 0.85, MAT, false);
    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'frameless-glass', mode: 'swing', name: 'Cửa Phòng Khử Khuẩn',
        x: 5.4, y: Y2, z: 0.85, width: 0.92, height: 2.30, rotY: 0, hingeSide: -1, openAngle: Math.PI * 0.45, sign: 'PHÒNG KHỬ KHUẨN'
    }, MAT);
    // Tall Scrub Locker + Black Basin Vanity inside Khử Khuẩn (P23)
    addBox(floor2Group, 4.90, Y2, 3.25, 5.45, Y2 + 2.45, 5.10, MAT.wallCream);
    buildVanityCabinet(floor2Group, 5.55, Y2, 2.45, Math.PI / 2, 0.95, 'tall-oval', MAT);

    // Glass Partition separating Vestibule & Corridor from Implant Surgical Room (X = 5.95 & Z = 0.85, P22, P24, P25, P26)
    addStraightGlassWall(floor2Group, 5.95, Y2, 0.85, 5.95, Y2 + H2, 2.0, MAT, true);
    addStraightGlassWall(floor2Group, 5.95, Y2, 3.1, 5.95, Y2 + H2, 5.15, MAT, true);
    addBox(floor2Group, 5.93, Y2 + 2.30, 2.0, 5.97, Y2 + H2, 3.1, MAT.glassClear, false);
    addArchitecturalDoor(floor2Group, interactiveDoors, {
        style: 'frameless-glass', mode: 'swing', name: 'Cửa Kính Phòng Mổ Implant',
        x: 5.95, y: Y2, z: 2.55, width: 1.05, height: 2.30, rotY: Math.PI / 2, hingeSide: -1, openAngle: Math.PI * 0.45, sign: 'PHÒNG IMPLANT'
    }, MAT);
    addStraightGlassWall(floor2Group, 5.95, Y2, 0.85, 9.85, Y2 + H2, 0.85, MAT, true);

    // Implant Feature Glass Wall + Vertical Glowing LED Bars + TV + Two-Line Gold Slogan (Z = 5.05, P24, P25)
    addBox(floor2Group, 6.2, Y2, 5.06, 9.8, Y2 + H2, 5.14, MAT.wallCream);
    [6.6, 6.85, 8.95, 9.2].forEach(lx => addBox(floor2Group, lx - 0.02, Y2 + 0.05, 5.02, lx + 0.02, Y2 + 2.9, 5.04, MAT.coveWarm, false));
    addBeveledBox(floor2Group, 7.9, Y2 + 1.09, 4.98, 1.38, 0.78, 0.03, 0.02, MAT.marbleBlack, 0.004);
    addBox(floor2Group, 7.25, Y2 + 1.13, 4.95, 8.55, Y2 + 1.83, 4.97, MAT.tvGlossBlack, false);
    const impTop = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.28), MAT.makeSignMat('IMPLANT', 'rgba(0,0,0,0)', '#9e7c56'));
    impTop.position.set(7.9, Y2 + 2.38, 5.0); impTop.rotation.y = Math.PI; floor2Group.add(impTop);
    const impSignMat = MAT.makeSignMat('GIẢI PHÁP CÔNG NGHỆ HÀNG ĐẦU', 'rgba(0,0,0,0)', '#9e7c56');
    const impSign = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.34), impSignMat);
    impSign.position.set(7.9, Y2 + 2.08, 5.0);
    impSign.rotation.y = Math.PI;
    floor2Group.add(impSign);

    // Sculpted Surgical Dental Chair + Stainless Cart + Mobile Tool Drawer + Dual Red-Cross Cabinet (P24, P25, P26)
    buildSculptedDentalUnit(floor2Group, 7.95, Y2, 2.95, -Math.PI / 2, MAT);
    // Stainless rolling surgical tray cart
    addCyl(floor2Group, 6.95, Y2, 2.65, 0.02, 0.02, 0.82, MAT.chrome, 8, false);
    addBeveledBox(floor2Group, 6.95, Y2 + 0.82, 2.65, 0.65, 0.04, 0.44, 0.03, MAT.stainlessLead, 0.005);
    // 6-Drawer Mobile Supply Cabinet with Seam Reveals + Blue Chart mounted cleanly on Back Cream Wall (P24)
    addBox(floor2Group, 6.25, Y2, 4.35, 6.70, Y2 + 0.85, 4.95, MAT.whiteWood);
    [0.21, 0.42, 0.63].forEach(dy => addBox(floor2Group, 6.695, Y2 + dy - 0.004, 4.35, 6.706, Y2 + dy + 0.004, 4.95, MAT.seamGroove, false));
    addBox(floor2Group, 6.695, Y2 + 0.04, 4.646, 6.706, Y2 + 0.84, 4.654, MAT.seamGroove, false);
    for (let d = 0; d < 4; d++) addBox(floor2Group, 6.70, Y2 + 0.14 + d * 0.18, 4.55, 6.72, Y2 + 0.16 + d * 0.18, 4.75, MAT.gold, false);
    addBox(floor2Group, 6.12, Y2 + 1.28, 5.03, 6.50, Y2 + 1.86, 5.055, MAT.blueChart, false);
    buildVanityCabinet(floor2Group, 9.55, Y2, 2.15, -Math.PI / 2, 1.55, 'tall-oval', MAT);
    addWhiteCasementWindow(floor2Group, 9.84, Y2 + 0.85, 3.85, 1.65, 1.25, -Math.PI / 2, 2, MAT);
    addWallAC(floor2Group, 9.75, Y2 + 2.55, 3.85, -Math.PI / 2, MAT);
    // First-aid medical cabinet with Dual Red Crosses (P26)
    addBeveledBox(floor2Group, 9.76, Y2 + 1.35, 1.15, 0.14, 0.48, 0.56, 0.02, MAT.dentalWhite, 0.005);
    [-0.12, 0.12].forEach(czOff => {
        addBox(floor2Group, 9.67, Y2 + 1.51, 1.15 + czOff - 0.015, 9.68, Y2 + 1.65, 1.15 + czOff + 0.015, MAT.redBeacon, false);
        addBox(floor2Group, 9.67, Y2 + 1.565, 1.15 + czOff - 0.07, 9.68, Y2 + 1.595, 1.15 + czOff + 0.07, MAT.redBeacon, false);
    });

    // Utility Wash Alcove right of Stair Landing (X: 8.3..9.85, Z: -0.85..+0.85, P21)
    addStraightGlassWall(floor2Group, 8.2, Y2, -0.85, 8.2, Y2 + H2, 0.85, MAT, true);
    addBeveledBox(floor2Group, 9.4, Y2, 0.25, 0.60, 0.84, 0.60, 0.04, MAT.dentalWhite, 0.01);
    addBeveledBox(floor2Group, 9.4, Y2, -0.38, 0.60, 0.84, 0.60, 0.04, MAT.dentalWhite, 0.01);

    // =========================================================================
    // TRẦN THẠCH CAO GIẬT CẤP & ĐÈN TRẦN TẦNG 2 (CEILINGS & LIGHTS T2)
    // =========================================================================
    buildCofferedCeiling(ceilingGroupT2, -10.0, -5.2, 10.0, 5.2, Y2 + 2.94, [
        // 1. RHM T2 Coffer + Stadium LED Cove (P31, P32)
        { cx: -7.5, cz: 3.0, w: 3.2, d: 2.9, r: 0.55, cool: true, centerDisc: true, centerDiscR: 0.24 },
        // 2. Implant Surgical Coffer + UV Purple Bar + Surgical Lamp (P24, P25)
        { cx: 7.9, cz: 3.0, w: 2.8, d: 2.7, r: 0.55, cool: true },
        // 3. Studio / Lounge Coffer with Ceiling Fan (P42, P43)
        { cx: 2.5, cz: -3.0, w: 3.4, d: 2.9, r: 0.55 }
    ], [
        [-9.2, 1.4], [-5.8, 1.4], [-9.2, 4.6], [-5.8, 4.6],       // RHM T2 corners
        [-4.2, 1.4], [-2.9, 1.4], [-1.2, 1.4], [1.2, 1.4],        // WC & Sterilization
        [-1.2, 4.4], [1.2, 4.4], [6.4, 1.4], [9.4, 1.4],          // Sterilization & Implant
        [6.4, 4.6], [9.4, 4.6],
        [-9.2, -4.4], [-5.8, -4.4], [-9.2, -1.4], [-5.8, -1.4],   // Aesthetic
        [-4.2, -4.4], [-0.8, -4.4], [-4.2, -1.4], [-0.8, -1.4],   // Spa
        [0.8, -4.4], [4.2, -4.4], [0.8, -1.4], [4.2, -1.4],       // Lounge
        [6.8, -4.4], [9.2, -4.4], [6.8, -1.4], [9.2, -1.4]        // Hậu Phẫu
    ], MAT);

    // Extra Ceiling Lighting Fixtures Specific to Floor 2 Renders:
    // - Aesthetic Room Warm Cove Strip along dividing niches (P35)
    addBox(ceilingGroupT2, -5.22, Y2 + 2.91, -4.8, -5.12, Y2 + 2.94, -1.2, MAT.coveWarm, false);
    // - Spa Room Warm Cove Strips (P38, P39)
    addBox(ceilingGroupT2, -4.85, Y2 + 2.91, -4.95, -0.15, Y2 + 2.94, -4.87, MAT.coveWarm, false);
    addBox(ceilingGroupT2, -4.85, Y2 + 2.91, -1.05, -0.15, Y2 + 2.94, -0.97, MAT.coveWarm, false);
    // - Studio Lounge 3-Blade White Ceiling Fan (P42, P43)
    buildCeilingFan(ceilingGroupT2, rotatingFans, 2.5, Y2 + 3.08, -3.0, MAT);
    // - Implant Room Purple UV Bar + 6-Petal Surgical Shadowless Lamp (P24, P25, P26)
    addBox(ceilingGroupT2, 7.25, Y2 + 2.86, 1.45, 8.55, Y2 + 2.94, 1.65, MAT.uvPurple, false);
    buildSurgicalCeilingLamp(ceilingGroupT2, 7.9, Y2 + 2.94, 2.95, MAT);
}
