// ============================================================================
// MODULE 4: FLOOR 1 COMPLETE ARCHITECTURAL SCENE (P01 - P20 EXACT BLUEPRINT)
// Metric Blueprint: X in [-10.0 Front .. +10.0 Rear], Z in [-5.3 Top .. +5.3 Bottom]
// ============================================================================

function buildFloor1Scene(floor1Group, ceilingGroupT1, interactiveDoors, rotatingFans, MAT) {
    const H1 = 3.2;

    // 1. Exterior Stepped Terracotta Porch + Curved Entrance Canopy + Planter Boxes (P01)
    const porchShape = roundedRectShape(2.0, 10.6, 0.85);
    const porchG = new THREE.ExtrudeGeometry(porchShape, { depth: 0.16, bevelEnabled: false, curveSegments: 16 });
    porchG.rotateX(-Math.PI / 2);
    const porch = new THREE.Mesh(porchG, MAT.terracotta);
    porch.position.set(-10.5, -0.18, 0);
    porch.receiveShadow = true;
    floor1Group.add(porch);
    // 2 Wide Stepped Entrance Treads along Front Edge (X = -11.65 .. -11.45) + Flanked Planters (P01)
    addBox(floor1Group, -11.65, -0.22, -4.6, -11.35, -0.14, 4.6, MAT.marbleWhite, false);
    addBox(floor1Group, -11.42, -0.18, -4.6, -11.15, -0.09, 4.6, MAT.terracotta, false);
    [-4.85, -0.35, 4.85].forEach(pz => {
        addBeveledBox(floor1Group, -10.85, -0.02, pz, 0.45, 0.42, 0.55, 0.04, MAT.marbleWhite, 0.01);
        buildPottedPlant(floor1Group, -10.85, 0.32, pz, 0.72, MAT);
    });
    // Exterior Overhead Entrance Canopy Eyebrow + Warm Soffit Glow
    addBeveledBox(floor1Group, -10.55, H1 - 0.14, 0, 1.15, 0.14, 10.4, 0.25, MAT.whiteWood, 0.01);
    addBox(floor1Group, -10.85, H1 - 0.15, -4.8, -10.72, H1 - 0.135, 4.8, MAT.coveWarm, false);

    // 2. Main Floor Slab T1 (White marble + red diamond inserts)
    addBox(floor1Group, -10.05, -0.16, -5.35, 10.05, 0.0, 5.35, MAT.floorT1, false);

    // 3. Structural Columns along Exterior Perimeters (5 bays x 2 sides + mid column)
    [-10.0, -5.0, 0.0, 5.0, 10.0].forEach(cx => {
        addBox(floor1Group, cx - 0.22, 0, -5.35, cx + 0.22, H1, -4.95, MAT.wallWhite);
        addBox(floor1Group, cx - 0.22, 0, 4.95, cx + 0.22, H1, 5.35, MAT.wallWhite);
    });
    // Mid-facade pier on front entrance (P01, Z = -0.35)
    addBox(floor1Group, -10.12, 0, -0.60, -9.75, H1, -0.10, MAT.wallWhite);

    // 4. Exterior Walls & Curtain Glass with Zebra Blinds
    // Rear solid wall (X = +10.0) & slate plan cut-cap
    addBox(floor1Group, 9.85, 0, -5.3, 10.05, H1, 5.3, MAT.wallWhite);
    addWallCutCap(floor1Group, 9.85, -5.3, 10.05, 5.3, H1, MAT);
    // Bottom exterior wall (Z = +5.3) - Solid interior wall with white baseboard + cut-cap
    addBox(floor1Group, -10.0, 0, 5.15, 10.0, H1, 5.35, MAT.wallWhite);
    addWallCutCap(floor1Group, -10.0, 5.15, 10.0, 5.35, H1, MAT);
    addBox(floor1Group, -10.0, 0, 5.08, 10.0, 0.12, 5.16, MAT.wallCream, false);

    // Top Exterior Wall (Z = -5.3): Full floor-to-ceiling glass curtain wall with Zebra Blinds & frosted lower band!
    addStraightGlassWall(floor1Group, -9.8, 0, -5.18, 9.8, H1, -5.18, MAT, false);
    // Lower frosted diamond-lattice privacy decal band (h=0.75m along bottom glass, P03, P09, P11)
    addBox(floor1Group, -9.8, 0.02, -5.15, 9.8, 0.78, -5.13, MAT.glassFrostBand, false);
    // Zebra Roller Blinds along top bays (P03, P04, P09, P10, P15)
    [-7.5, -2.5, 2.5, 7.5].forEach(bx => addZebraBlind(floor1Group, bx, H1 - 0.05, -5.06, 4.4, 1.05, 0, MAT));

    // Front Facade Curtain Glass + TWO Interactive Double Glass Doors (P01)
    addStraightGlassWall(floor1Group, -9.96, 0, -5.0, -9.96, H1, -3.5, MAT, false);
    addStraightGlassWall(floor1Group, -9.96, 0, -1.7, -9.96, H1, -0.6, MAT, false);
    addStraightGlassWall(floor1Group, -9.96, 0, -0.1, -9.96, H1, 1.4, MAT, false);
    addStraightGlassWall(floor1Group, -9.96, 0, 3.2, -9.96, H1, 5.0, MAT, false);
    addBox(floor1Group, -10.02, 2.30, -5.0, -9.90, H1, 5.0, MAT.glassClear, false); // Transom
    addZebraBlind(floor1Group, -9.84, H1 - 0.05, -2.8, 4.4, 1.15, Math.PI / 2, MAT);
    addZebraBlind(floor1Group, -9.84, H1 - 0.05, 2.4, 4.6, 1.15, Math.PI / 2, MAT);

    // Pair 1 Front Double Entrance Doors (Top-left waiting entrance)
    addArchitecturalDoor(floor1Group, interactiveDoors, {
        style: 'frameless-glass', mode: 'swing', name: 'Cửa Kính Mặt Tiền Trên (Trái)',
        x: -9.96, y: 0, z: -3.05, width: 0.9, height: 2.3, rotY: Math.PI / 2, hingeSide: -1, openAngle: Math.PI * 0.45
    }, MAT);
    addArchitecturalDoor(floor1Group, interactiveDoors, {
        style: 'frameless-glass', mode: 'swing', name: 'Cửa Kính Mặt Tiền Trên (Phải)',
        x: -9.96, y: 0, z: -2.15, width: 0.9, height: 2.3, rotY: Math.PI / 2, hingeSide: 1, openAngle: -Math.PI * 0.45
    }, MAT);
    // Pair 2 Front Double Entrance Doors (Main Reception Entrance)
    addArchitecturalDoor(floor1Group, interactiveDoors, {
        style: 'frameless-glass', mode: 'swing', name: 'Cửa Chính Sảnh Lễ Tân (Trái)',
        x: -9.96, y: 0, z: 1.85, width: 0.9, height: 2.3, rotY: Math.PI / 2, hingeSide: -1, openAngle: Math.PI * 0.45
    }, MAT);
    addArchitecturalDoor(floor1Group, interactiveDoors, {
        style: 'frameless-glass', mode: 'swing', name: 'Cửa Chính Sảnh Lễ Tân (Phải)',
        x: -9.96, y: 0, z: 2.75, width: 0.9, height: 2.3, rotY: Math.PI / 2, hingeSide: 1, openAngle: -Math.PI * 0.45
    }, MAT);

    // =========================================================================
    // ZONE 1: SẢNH TIẾP ĐÓN & QUẦY LỄ TÂN (X: -10.0 to -3.4, P01-P05)
    // =========================================================================
    // Backlit Gold-Veined Onyx Reception Backdrop Wall + Champagne Reflective Tea Mirrors + Brass Sconces (P02)
    addBox(floor1Group, -8.35, 0, 5.02, -4.15, 2.88, 5.14, MAT.logoWall);
    [-8.78, -3.72].forEach(mx => {
        addBox(floor1Group, mx - 0.28, 0, 5.05, mx + 0.28, 2.95, 5.14, MAT.champagneGlass); // Reflective tea mirror column
        addBox(floor1Group, mx - 0.30, 0, 5.03, mx - 0.26, 2.95, 5.15, MAT.gold, false);
        addBox(floor1Group, mx + 0.26, 0, 5.03, mx + 0.30, 2.95, 5.15, MAT.gold, false);
    });
    [-8.48, -4.02].forEach(gx => {
        addBox(floor1Group, gx - 0.12, 0, 5.04, gx + 0.12, 2.95, 5.15, MAT.gold);
        // Vertical glowing light slots + gold minimalist wall sconce with glowing glass globes (P02)
        addBox(floor1Group, gx - 0.02, 0.1, 5.02, gx + 0.02, 2.9, 5.03, MAT.coveWarm, false);
        const sx = gx < -6 ? -8.65 : -3.85;
        addCyl(floor1Group, sx, 1.35, 4.98, 0.012, 0.012, 0.58, MAT.gold, 8, false);
        addCyl(floor1Group, sx, 1.55, 4.95, 0.048, 0.048, 0.048, MAT.coveWarm, 12, false);
    });
    // Yellow backlit floor mat behind reception desk (P01)
    addBox(floor1Group, -7.2, 0.005, 4.55, -5.2, 0.02, 4.92, MAT.coveWarm, false);

    // Curved Marble Reception Counter (P02) - includes integrated Shield & "DENTAL CLINIC" left badge
    buildCurvedReceptionCounter(floor1Group, -6.25, 0, 3.85, 0, MAT);

    // Thần Tài Shrine at front-right corner (P02)
    buildThanTaiShrine(floor1Group, -9.35, 0, 4.78, Math.PI, MAT);

    // Waiting Lounge (Top-left X: -9.0..-3.8, Z: -4.8..-0.2, P03-P05)
    buildSofa(floor1Group, -7.2, 0, -4.45, 0, 2.35, MAT.fabricPastelMint, MAT);
    // 2 Black TVs hanging from ceiling rods in front of glass wall (P03, P04, P05)
    [-7.75, -6.65].forEach(tx => {
        addCyl(floor1Group, tx - 0.18, 2.15, -4.82, 0.01, 0.01, 0.85, MAT.marbleBlack, 6, false);
        addCyl(floor1Group, tx + 0.18, 2.15, -4.82, 0.01, 0.01, 0.85, MAT.marbleBlack, 6, false);
        addBeveledBox(floor1Group, tx, 1.62, -4.82, 0.88, 0.52, 0.03, 0.02, MAT.marbleBlack, 0.005);
        addBox(floor1Group, tx - 0.41, 1.65, -4.80, tx + 0.41, 2.11, -4.795, MAT.tvGlossBlack, false);
    });
    buildHexCoffeeTableSet(floor1Group, -7.2, 0, -3.25, MAT);
    buildCafeTableSet(floor1Group, -7.8, 0, -1.25, 0.4, MAT);
    buildCafeTableSet(floor1Group, -5.6, 0, -1.25, 1.1, MAT);
    buildArmchairLoungeNook(floor1Group, -4.25, 0, -3.10, MAT);
    buildPottedPlant(floor1Group, -4.25, 0, -4.70, 1.2, MAT);
    buildPottedPlant(floor1Group, -3.85, 0, 4.75, 1.0, MAT);

    // =========================================================================
    // ZONE 2: PHÒNG TƯ VẤN BÁC SĨ T1 (X: -3.4 to 0.0, Z: 1.85 to 5.15, P02, P06-P08)
    // =========================================================================
    // Curved-Corner Glass Partition (P02, P06)
    const rCurve = 0.85;
    addCurvedGlassWall(floor1Group, -3.4 + rCurve, 0, 1.85 + rCurve, rCurve, H1, Math.PI, Math.PI * 1.5, MAT);
    addStraightGlassWall(floor1Group, -3.4 + rCurve, 0, 1.85, 0.0, 0, 1.85, MAT, false);
    addStraightGlassWall(floor1Group, -3.4, 0, 4.2, -3.4, H1, 5.15, MAT, true);
    // Transom & Entrance Door facing lobby (-X)
    addBox(floor1Group, -3.42, 2.30, 1.85 + rCurve, -3.38, H1, 4.2, MAT.glassClear, false);
    addArchitecturalDoor(floor1Group, interactiveDoors, {
        style: 'frameless-glass', mode: 'swing', name: 'Cửa Kính Phòng Tư Vấn T1',
        x: -3.4, y: 0, z: 3.45, width: 1.1, height: 2.3, rotY: Math.PI / 2, hingeSide: 1, openAngle: -Math.PI * 0.45, sign: 'TƯ VẤN NHA KHOA'
    }, MAT);

    // Divider wall at X = 0.0 + dark plan cut-cap
    addBox(floor1Group, -0.08, 0, 1.85, 0.08, H1, 5.15, MAT.wallWhite);
    addWallCutCap(floor1Group, -0.08, 1.85, 0.08, 5.15, H1, MAT);
    // Fluted Cream Wall + Gold-Veined Onyx TV Panel + Gloss Black OLED TV + Webcam (P06, P07)
    addBox(floor1Group, -3.3, 0, 5.06, -0.1, H1, 5.14, MAT.flutedCream);
    addBeveledBox(floor1Group, -1.7, 0.905, 5.02, 1.85, 1.15, 0.04, 0.04, MAT.marbleOnyxGold, 0.01);
    addBox(floor1Group, -2.30, 1.12, 4.98, -1.10, 1.85, 5.01, MAT.tvGlossBlack);
    addBox(floor1Group, -1.75, 1.85, 4.96, -1.65, 1.89, 5.00, MAT.marbleBlack, false); // TV Conferencing Webcam (P06)
    // Framed portrait of smiling model (P06)
    const p1Mat = MAT.makePortraitMat('#e8dfd6', '#5a4332');
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.85, 0.03), p1Mat);
    p1.position.set(-2.95, 1.60, 5.04);
    floor1Group.add(p1);
    // Lit Bookcase Credenza on X = -0.15 dividing wall (P06, P07)
    buildLitBookcaseCredenza(floor1Group, -0.25, 0, 3.5, -Math.PI / 2, 2.8, MAT);
    addWallAC(floor1Group, -0.22, 2.65, 3.5, -Math.PI / 2, MAT);
    addCCTVDome(floor1Group, -0.22, 2.95, 4.95, MAT);
    // Consultation Desk Set (P06-P08)
    buildConsultationDeskSet(floor1Group, -1.65, 0, 3.5, Math.PI, MAT);

    // =========================================================================
    // ZONE 3: PHÒNG KHÁM TỔNG QUÁT T1 (X: -3.4 to +5.0, Z: -5.15 to -0.95, P08-P13)
    // =========================================================================
    // Curved-Corner Glass Partition from lobby (P01, P08, P13)
    addCurvedGlassWall(floor1Group, -3.4 + rCurve, 0, -0.95 - rCurve, rCurve, H1, Math.PI * 0.5, Math.PI, MAT);
    addStraightGlassWall(floor1Group, -3.4 + rCurve, 0, -0.95, 0.0, 0, -0.95, MAT, false);
    addStraightGlassWall(floor1Group, -3.4, 0, -5.15, -3.4, H1, -3.2, MAT, true);
    addBox(floor1Group, -3.42, 2.30, -3.2, -3.38, H1, -0.95 - rCurve, MAT.glassClear, false);
    addArchitecturalDoor(floor1Group, interactiveDoors, {
        style: 'frameless-glass', mode: 'swing', name: 'Cửa Kính Phòng Khám T1',
        x: -3.4, y: 0, z: -2.45, width: 1.05, height: 2.3, rotY: Math.PI / 2, hingeSide: -1, openAngle: Math.PI * 0.45
    }, MAT);

    // Sculpted Wave Relief Wall along Z = -0.95 (X: 0.0 to 5.0, P12, P13)
    buildWaveFeatureWall(floor1Group, 2.5, 0, -0.95, 4.9, H1, Math.PI, MAT);
    addWallAC(floor1Group, 1.6, 2.65, -1.06, Math.PI, MAT);

    // Left Zone of Clinic T1: Doctor Consultation Desk (X: -1.7, Z: -3.1, P09, P10)
    buildConsultationDeskSet(floor1Group, -1.65, 0, -3.15, Math.PI, MAT);

    // Half-Height Island Sink & Modular Drawer Cabinet Dividing Desk from Dental Chair (X = 0.0, P01, P10, P11)
    addBox(floor1Group, -0.35, 0, -4.65, 0.35, 0.92, -2.05, MAT.whiteWood);
    addBox(floor1Group, -0.38, 0.92, -4.68, 0.38, 0.97, -2.02, MAT.marbleWhite);
    [-4.15, -3.65, -3.15, -2.65].forEach(sz => {
        addBox(floor1Group, -0.356, 0.04, sz - 0.004, -0.348, 0.91, sz + 0.004, MAT.seamGroove, false);
        addBox(floor1Group, 0.348, 0.04, sz - 0.004, 0.356, 0.91, sz + 0.004, MAT.seamGroove, false);
    });
    [0.24, 0.48, 0.72].forEach(sy => {
        addBox(floor1Group, -0.356, sy - 0.004, -4.64, 0.356, sy + 0.004, -2.06, MAT.seamGroove, false);
    });
    addCyl(floor1Group, 0.0, 0.97, -3.0, 0.18, 0.16, 0.04, MAT.dentalWhite, 16, false); // Sink
    addCyl(floor1Group, -0.14, 0.97, -3.0, 0.014, 0.014, 0.22, MAT.chrome, 10, false); // Faucet
    // Back-to-back monitors on island
    [-0.12, 0.12].forEach(mx => addBox(floor1Group, mx - 0.01, 1.0, -4.15, mx + 0.01, 1.34, -3.65, MAT.screenMacOS));
    addBox(floor1Group, -0.18, 1.35, -4.92, 0.18, 2.05, -4.88, MAT.blueChart, false);

    // Right Zone of Clinic T1: Sculpted Dental Unit + TV on Window (X: +2.6, Z: -3.2, P10, P11, P12)
    buildSculptedDentalUnit(floor1Group, 2.65, 0, -3.15, -Math.PI / 2, MAT);
    addBeveledBox(floor1Group, 2.65, 1.57, -4.88, 0.95, 0.56, 0.03, 0.02, MAT.marbleBlack, 0.005);
    addBox(floor1Group, 2.20, 1.59, -4.86, 3.10, 2.11, -4.855, MAT.tvGlossBlack, false);
    buildPottedPlant(floor1Group, 0.65, 0, -4.75, 1.0, MAT);
    buildPottedPlant(floor1Group, 4.45, 0, -4.75, 1.0, MAT);

    // =========================================================================
    // ZONE 4: PHÒNG HỌP & BAN GIÁM ĐỐC T1 (X: 5.0 to 10.0, Z: -5.15 to -0.95, P14, P15)
    // =========================================================================
    // Dividing Wall at X = +5.0 with Central Glass Door flanked by 2 Lit Bookcases (P14)
    addBox(floor1Group, 4.92, 0, -5.15, 5.08, H1, -3.55, MAT.wallWhite);
    addBox(floor1Group, 4.92, 0, -2.55, 5.08, H1, -0.95, MAT.wallWhite);
    addBox(floor1Group, 4.92, 2.30, -3.55, 5.08, H1, -2.55, MAT.wallWhite);
    addWallCutCap(floor1Group, 4.92, -5.15, 5.08, -0.95, H1, MAT);
    addArchitecturalDoor(floor1Group, interactiveDoors, {
        style: 'dark-fluted', mode: 'swing', name: 'Cửa Phòng Họp T1',
        x: 5.0, y: 0, z: -3.05, width: 1.0, height: 2.3, rotY: Math.PI / 2, hingeSide: -1, openAngle: Math.PI * 0.48
    }, MAT);
    // 2 Tall Lit Shelving Cabinets flanking door inside Meeting Room (P14)
    buildLitBookcaseCredenza(floor1Group, 5.25, 0, -4.35, Math.PI / 2, 1.45, MAT);
    buildLitBookcaseCredenza(floor1Group, 5.25, 0, -1.75, Math.PI / 2, 1.45, MAT);
    // Bottom Corridor Wall of Meeting Room (Z = -0.95)
    addBox(floor1Group, 5.0, 0, -1.03, 10.0, H1, -0.87, MAT.wallWhite);
    addWallCutCap(floor1Group, 5.0, -1.03, 10.0, -0.87, H1, MAT);

    // Conference Table + 6 Chairs + Executive Desk + Projector + Dark Wood Slat TV Wall (P14, P15)
    buildConferenceSet(floor1Group, 6.9, 0, -3.05, MAT);
    // Executive wood desk perpendicular at head of table (X = 8.45) + Silver Executive Laptop & Pad (P14)
    addBeveledBox(floor1Group, 8.45, 0.72, -3.05, 0.65, 0.05, 1.55, 0.05, MAT.warmWood, 0.01);
    addBox(floor1Group, 8.20, 0, -3.72, 8.70, 0.72, -2.38, MAT.warmWood);
    addBox(floor1Group, 8.32, 0.77, -3.35, 8.64, 0.778, -2.75, MAT.marbleBlack, false);
    addBox(floor1Group, 8.42, 0.778, -3.20, 8.60, 0.788, -2.90, MAT.chrome, false);
    const execScreen = addBox(floor1Group, 8.58, 0.788, -3.20, 8.60, 0.98, -2.90, MAT.chrome, false);
    execScreen.rotation.z = 0.22;
    addBox(floor1Group, 8.572, 0.80, -3.185, 8.578, 0.96, -2.915, MAT.screenMacOS, false).rotation.z = 0.22;
    buildOfficeSwivelChair(floor1Group, 9.05, 0, -3.05, -Math.PI / 2, MAT.marbleBlack, MAT);
    // Dark Fluted Walnut Rear Wall (X = 9.82) + White-Framed Projection Screen + Plants & AC (P15)
    addBox(floor1Group, 9.80, 0, -5.05, 9.86, H1, -1.0, MAT.flutedWalnut);
    addBox(floor1Group, 9.75, 1.02, -3.88, 9.78, 2.18, -2.22, MAT.whiteWood, false);
    addBox(floor1Group, 9.73, 1.05, -3.85, 9.755, 2.15, -2.25, MAT.tvGlossBlack);
    buildPottedPlant(floor1Group, 9.52, 0, -4.70, 1.05, MAT);
    buildPottedPlant(floor1Group, 5.45, 0, -4.75, 0.85, MAT);
    addWallAC(floor1Group, 9.68, 2.65, -3.05, -Math.PI / 2, MAT);
    // Ceiling Projector with optical lens & silver body at X=5.85, Z=-3.05 (P14, P15)
    addCyl(floor1Group, 5.85, H1 - 0.55, -3.05, 0.02, 0.02, 0.55, MAT.marbleBlack, 8, false);
    addBeveledBox(floor1Group, 5.85, H1 - 0.58, -3.05, 0.34, 0.11, 0.28, 0.03, MAT.marbleBlack, 0.005);
    addCyl(floor1Group, 6.02, H1 - 0.54, -3.05, 0.04, 0.04, 0.04, MAT.chrome, 12, false).rotation.z = Math.PI / 2;

    // =========================================================================
    // ZONE 5: HÀNH LANG VÒM CUNG, CẦU THANG, TỦ GIÀY & CT X-QUANG (P16 - P20)
    // =========================================================================
    // Cross-wall at X = 0.0 with Arched Portal Doorway into Stair Hall (Z: -0.95 to +0.85, P16)
    addBox(floor1Group, -0.08, 0, 0.85, 0.08, H1, 1.85, MAT.wallWhite);
    addBox(floor1Group, -0.08, 2.40, -0.95, 0.08, H1, 0.85, MAT.wallWhite);
    addWallCutCap(floor1Group, -0.08, -0.95, 0.08, 1.85, H1, MAT);
    // Smooth arch curves at top corners of portal (P16)
    addArchWallNiche(floor1Group, 0.0, 2.05, -0.05, 1.80, 0.35, 0.16, Math.PI / 2, MAT.wallWhite, null, MAT);

    // Divider between Stair Hall & Locker Area (Z = +0.85, X: 0.0 to 2.2)
    addBox(floor1Group, 0.0, 0, 0.78, 2.15, H1, 0.92, MAT.wallWhite);
    addWallCutCap(floor1Group, 0.0, 0.78, 2.15, 0.92, H1, MAT);
    // Teal Fish-Scale Tile Wall + Floating Sink + Backlit Mirror Facing Open Stair Hall (-Z, P16!)
    addBox(floor1Group, 0.65, 0, 0.74, 2.05, 2.6, 0.775, MAT.fishScale);
    buildVanityCabinet(floor1Group, 1.35, 0, 0.48, Math.PI, 0.85, 'wide-oval', MAT);

    // Locker / Shoe Cubby Unit Facing -X into Locker Room (P17: X = 0.1..2.1, Z = 2.0..5.1)
    buildCubbyLockerUnit(floor1Group, 1.95, 0, 3.4, Math.PI / 2, MAT);
    addArchitecturalDoor(floor1Group, interactiveDoors, {
        style: 'dark-fluted', mode: 'swing', name: 'Cửa Kho Tủ Giày T1',
        x: 0.0, y: 0, z: 1.35, width: 0.82, height: 2.2, rotY: Math.PI / 2, hingeSide: 1, openAngle: -Math.PI * 0.45
    }, MAT);

    // Main Marble Staircase T1 -> T2 + Vertical White Rods (X: 2.3 to 4.7, Z: 4.95 down to 1.0, P16)
    buildStaircase(floor1Group, 2.35, 4.75, 4.85, 1.05, 0.0, 3.4, MAT);
    addBox(floor1Group, 4.82, 0, 0.85, 4.98, H1, 5.15, MAT.wallWhite); // Wall right of stairs
    addWallCutCap(floor1Group, 4.82, 0.85, 4.98, 5.15, H1, MAT);

    // X-Ray Corridor & Lead Doors (X: 5.0 to 10.0, Z: -0.95 to +1.05, P18)
    addBox(floor1Group, 5.0, 0, 0.98, 6.2, H1, 1.12, MAT.wallWhite);
    addBox(floor1Group, 7.2, 0, 0.98, 9.85, H1, 1.12, MAT.wallWhite);
    addBox(floor1Group, 6.2, 2.30, 0.98, 7.2, H1, 1.12, MAT.wallWhite);
    addWallCutCap(floor1Group, 5.0, 0.98, 9.85, 1.12, H1, MAT);

    // Dark doors in X-Ray corridor + Stainless Lead Sliding Door "X - QUANG" + TV & Console (P18)
    addArchitecturalDoor(floor1Group, interactiveDoors, {
        style: 'dark-fluted', mode: 'swing', name: 'Cửa Phòng Kỹ Thuật T1',
        x: 5.55, y: 0, z: 1.05, width: 0.78, height: 2.25, rotY: 0, hingeSide: -1, openAngle: Math.PI * 0.45, sign: 'KỸ THUẬT'
    }, MAT);
    addArchitecturalDoor(floor1Group, interactiveDoors, {
        style: 'lead-sliding', mode: 'sliding', name: 'Cửa Bọc Chì X-Quang CT',
        x: 6.70, y: 0, z: 1.05, width: 1.02, height: 2.30, rotY: 0, slideDist: 0.98, sign: 'X - QUANG'
    }, MAT);
    // Wall TV + Floating Console Shelf + Keyboard/Mouse + Wall Intercom outside X-Quang door (X = 8.15, Z = 0.96, P18)
    addBox(floor1Group, 7.65, 1.15, 0.93, 8.65, 1.75, 0.97, MAT.tvGlossBlack);
    addBeveledBox(floor1Group, 8.15, 0.82, 0.82, 1.05, 0.14, 0.28, 0.03, MAT.whiteWood, 0.008);
    addBox(floor1Group, 7.95, 0.96, 0.78, 8.22, 0.975, 0.88, MAT.marbleBlack, false); // Keyboard
    addBox(floor1Group, 8.28, 0.96, 0.80, 8.34, 0.975, 0.86, MAT.marbleBlack, false); // Mouse
    addBeveledBox(floor1Group, 7.36, 1.42, 0.95, 0.12, 0.18, 0.03, 0.01, MAT.dentalWhite, 0.003); // Intercom P18

    // Phòng CT Cone Beam (X: 5.0 to 9.1, Z: 1.1 to 5.15, P19, P20)
    addBox(floor1Group, 9.0, 0, 1.1, 9.16, H1, 5.15, MAT.wallWhite); // Technical shaft wall
    addWallCutCap(floor1Group, 9.0, 1.1, 9.16, 5.15, H1, MAT);
    // Rounded-Corner World Map LED Feature Wall on Bottom Wall (Z = 5.08, P20)
    addArchWallNiche(floor1Group, 7.05, 0.12, 5.06, 3.65, 2.55, 0.06, Math.PI, MAT.worldMapWall, MAT.coveWarm, MAT);
    // CT Cone Beam Scanner (P20)
    buildCTScanner(floor1Group, 7.05, 0, 4.15, 0, MAT);
    // Glowing Logo Sign & Arched Dual U-Leg Console Table with Floral Vase inside CT room (X = 8.95, P19, P20)
    addBox(floor1Group, 8.94, 1.35, 2.25, 8.98, 2.05, 3.85, MAT.logoWall);
    addBeveledBox(floor1Group, 8.75, 0.72, 3.05, 0.34, 0.06, 1.12, 0.06, MAT.wallCream, 0.01);
    [2.68, 2.98, 3.12, 3.42].forEach(lz => addCyl(floor1Group, 8.75, 0.0, lz, 0.06, 0.06, 0.72, MAT.wallCream, 12));
    addCyl(floor1Group, 8.75, 0.78, 3.05, 0.045, 0.055, 0.16, MAT.glassClear, 12, false); // Mini vase P19
    buildPottedPlant(floor1Group, 8.75, 0.88, 3.05, 0.32, MAT);
    addBox(floor1Group, 8.96, 1.35, 1.45, 8.98, 1.95, 1.95, MAT.blueChart, false);

    // =========================================================================
    // TRẦN THẠCH CAO GIẬT CẤP & ĐÈN TRẦN TẦNG 1 (CEILINGS & COVES T1)
    // =========================================================================
    buildCofferedCeiling(ceilingGroupT1, -10.0, -5.2, 10.0, 5.2, 3.06, [
        // 1. Backlit Sky Panel + Chandelier over Front Desk (P02)
        { cx: -6.25, cz: 3.1, w: 4.2, d: 2.3, r: 0.55, isSky: true },
        // 2. Waiting Lounge Curved Coffer with Warm Cove LED + White Ceiling Fan (P03, P04, P05)
        { cx: -6.7, cz: -2.4, w: 4.8, d: 4.2, r: 0.65, centerDisc: false },
        // 3. Consultation Room T1 Rounded Coffer (P06, P07)
        { cx: -1.7, cz: 3.5, w: 2.5, d: 2.5, r: 0.45 },
        // 4. Clinic T1 Desk Zone Rounded Coffer + Center Disc (P09, P10, P13)
        { cx: -1.65, cz: -3.1, w: 2.4, d: 3.0, r: 0.55, centerDisc: true, centerDiscR: 0.24 },
        // 5. Clinic T1 Dental Chair Zone Coffer + Center Disc (P10, P11)
        { cx: 2.65, cz: -3.1, w: 3.2, d: 3.1, r: 0.60, centerDisc: true, centerDiscR: 0.26 },
        // 6. Meeting Room Coffer + Center Disc (P14, P15)
        { cx: 7.4, cz: -3.05, w: 3.6, d: 2.9, r: 0.55, centerDisc: true, centerDiscR: 0.26 },
        // 7. CT Cone Beam Coffer (P19, P20)
        { cx: 7.05, cz: 3.1, w: 3.0, d: 2.9, r: 0.55, centerDisc: true, centerDiscR: 0.22 }
    ], [
        [-9.2, -4.4], [-9.2, -2.0], [-9.2, 0.8], [-9.2, 3.8],
        [-4.0, -4.4], [-4.0, 0.6], [-4.0, 4.4],
        [-2.8, 2.3], [-0.6, 2.3], [-2.8, 4.7], [-0.6, 4.7],
        [0.8, -4.7], [4.3, -4.7], [0.8, -1.5], [4.3, -1.5],
        [5.6, -4.6], [9.2, -4.6], [5.6, -1.4], [9.2, -1.4],
        [1.5, 0.0], [3.5, 0.0], [5.5, 0.0], [7.8, 0.0],
        [5.5, 1.6], [8.5, 1.6], [5.5, 4.6], [8.5, 4.6]
    ], MAT);

    // Add Cloud Chandelier & 3-Blade White Ceiling Fan inside Sảnh Coffers!
    buildCloudChandelier(ceilingGroupT1, -6.25, 3.15, 3.1, MAT);
    buildCeilingFan(ceilingGroupT1, rotatingFans, -6.7, 3.20, -2.4, MAT);
}
