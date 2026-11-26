// ============================================================================
// MODULE 2: SCULPTED ARCHITECTURAL BUILDERS (WALLS, ARCHES, GLASS, DOORS, CEILINGS)
// ============================================================================

function roundedRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
}

function addBox(parent, x1, y1, z1, x2, y2, z2, mat, castShadow = true) {
    const w = Math.abs(x2 - x1), h = Math.abs(y2 - y1), d = Math.abs(z2 - z1);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
}

function addBeveledBox(parent, cx, cy, cz, w, h, d, r, mat, bevel = 0.015) {
    const shape = roundedRectShape(w, d, r);
    const geom = new THREE.ExtrudeGeometry(shape, {
        depth: Math.max(0.01, h - bevel * 2),
        bevelEnabled: bevel > 0,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 2,
        curveSegments: 10
    });
    geom.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(cx, cy + bevel, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
}

function addCyl(parent, cx, cy, cz, rTop, rBot, h, mat, seg = 20, castShadow = true) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
    mesh.position.set(cx, cy + h / 2, cz);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
}

// Recessed Coffered Ceiling with Curved Hole Cutout & Warm Glow Cove Loop
function buildCofferedCeiling(ceilingGroup, x1, z1, x2, z2, yBottom, coffers, downlights, MAT) {
    const w = Math.abs(x2 - x1), d = Math.abs(z2 - z1);
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;

    // Lower Gypsum Soffit Ring (outer plate with holes for recessed coffers)
    const outer = new THREE.Shape();
    outer.moveTo(-w / 2, -d / 2);
    outer.lineTo(w / 2, -d / 2);
    outer.lineTo(w / 2, d / 2);
    outer.lineTo(-w / 2, d / 2);
    outer.closePath();

    coffers.forEach(c => {
        const lx = c.cx - cx, lz = -(c.cz - cz); // because rotateX(-PI/2) flips Y->-Z
        const hw = c.w / 2, hd = c.d / 2, r = Math.min(c.r || 0.35, hw - 0.05, hd - 0.05);
        const hole = new THREE.Path();
        hole.moveTo(lx - hw + r, lz - hd);
        hole.lineTo(lx + hw - r, lz - hd);
        hole.quadraticCurveTo(lx + hw, lz - hd, lx + hw, lz - hd + r);
        hole.lineTo(lx + hw, lz + hd - r);
        hole.quadraticCurveTo(lx + hw, lz + hd, lx + hw - r, lz + hd);
        hole.lineTo(lx - hw + r, lz + hd);
        hole.quadraticCurveTo(lx - hw, lz + hd, lx - hw, lz + hd - r);
        hole.lineTo(lx - hw, lz - hd + r);
        hole.quadraticCurveTo(lx - hw, lz - hd, lx - hw + r, lz - hd);
        outer.holes.push(hole);
    });

    const soffitGeom = new THREE.ExtrudeGeometry(outer, { depth: 0.14, bevelEnabled: false, curveSegments: 16 });
    soffitGeom.rotateX(-Math.PI / 2);
    const soffitMesh = new THREE.Mesh(soffitGeom, MAT.ceilingDown);
    soffitMesh.position.set(cx, yBottom, cz);
    soffitMesh.receiveShadow = true;
    ceilingGroup.add(soffitMesh);

    // Recessed Upper Panels & Glowing Cove Loops inside each coffer
    coffers.forEach(c => {
        const coveY = yBottom + 0.14;
        const innerShape = roundedRectShape(c.w + 0.18, c.d + 0.18, c.r || 0.35);
        const upperGeom = new THREE.ExtrudeGeometry(innerShape, { depth: 0.06, bevelEnabled: false, curveSegments: 14 });
        upperGeom.rotateX(-Math.PI / 2);
        const upperMat = c.isSky ? MAT.skyPanel : MAT.ceilingDown;
        const upperMesh = new THREE.Mesh(upperGeom, upperMat);
        upperMesh.position.set(c.cx, coveY + 0.02, c.cz);
        ceilingGroup.add(upperMesh);

        // LED Cove Strip Loop tucked inside recess
        const pts = roundedRectShape(c.w + 0.04, c.d + 0.04, c.r || 0.35).getPoints(28);
        const pts3d = pts.map(p => new THREE.Vector3(c.cx + p.x, yBottom + 0.12, c.cz - p.y));
        const loopCurve = new THREE.CatmullRomCurve3(pts3d, true);
        const tubeMat = c.cool ? MAT.coveCool : MAT.coveWarm;
        const tube = new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 64, 0.024, 6, true), tubeMat);
        ceilingGroup.add(tube);

        // Optional Center Disc Light or Fan Placeholder
        if (c.centerDisc) {
            addCyl(ceilingGroup, c.cx, coveY - 0.015, c.cz, c.centerDiscR || 0.24, c.centerDiscR || 0.24, 0.025, MAT.downlightLED, 24, false);
            addCyl(ceilingGroup, c.cx, coveY - 0.01, c.cz, (c.centerDiscR || 0.24) + 0.03, (c.centerDiscR || 0.24) + 0.03, 0.02, MAT.gold, 24, false);
        }
        if (c.isSky) {
            // Gold trim around sky panel
            const trimPts = roundedRectShape(c.w, c.d, c.r || 0.35).getPoints(28).map(p => new THREE.Vector3(c.cx + p.x, yBottom + 0.02, c.cz - p.y));
            const trimCurve = new THREE.CatmullRomCurve3(trimPts, true);
            ceilingGroup.add(new THREE.Mesh(new THREE.TubeGeometry(trimCurve, 64, 0.02, 6, true), MAT.gold));
        }
    });

    // Recessed Round Downlights
    downlights.forEach(pt => {
        const [dx, dz] = pt;
        addCyl(ceilingGroup, dx, yBottom - 0.008, dz, 0.095, 0.095, 0.014, MAT.dentalWhite, 16, false);
        addCyl(ceilingGroup, dx, yBottom - 0.011, dz, 0.068, 0.068, 0.010, MAT.downlightLED, 16, false);
    });
}

// Stadium / Rounded-Rect Flush LED Ceiling Track (P09-11, P31-32)
function addFlushLEDLoop(ceilingGroup, cx, y, cz, w, d, r, mat) {
    const pts = roundedRectShape(w, d, r).getPoints(32).map(p => new THREE.Vector3(cx + p.x, y - 0.01, cz - p.y));
    const curve = new THREE.CatmullRomCurve3(pts, true);
    ceilingGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.028, 8, true), mat));
}

// Curved Glass Partition Wall + Gold U-Channels + Privacy Frosting (P02, P06, P08)
function addCurvedGlassWall(parent, cx, yBase, cz, radius, height, startAngle, endAngle, MAT) {
    const arcLen = Math.abs(endAngle - startAngle);
    const geom = new THREE.CylinderGeometry(radius, radius, height, 24, 1, true, startAngle, arcLen);
    const glassMat = MAT.glassClear.clone();
    glassMat.side = THREE.DoubleSide;
    const mesh = new THREE.Mesh(geom, glassMat);
    mesh.position.set(cx, yBase + height / 2, cz);
    parent.add(mesh);

    // Top & Bottom Gold Metal Tracks along Curve
    [yBase + 0.025, yBase + height - 0.025].forEach(ty => {
        const trackGeom = new THREE.TorusGeometry(radius, 0.028, 8, 24, arcLen);
        trackGeom.rotateX(Math.PI / 2);
        // Align CylinderGeometry angle convention to TorusGeometry
        const track = new THREE.Mesh(trackGeom, MAT.gold);
        track.position.set(cx, ty, cz);
        track.rotation.y = -endAngle + Math.PI / 2;
        parent.add(track);
    });
}

// Straight Framed Glass Partition + Gold Channels + Optional Privacy Band
function addStraightGlassWall(parent, x1, y1, z1, x2, y2, z2, MAT, frostedBand = true) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const h = y2 - y1;
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    const angle = Math.atan2(z2 - z1, x2 - x1);

    const g = new THREE.Group();
    g.position.set(cx, y1, cz);
    g.rotation.y = -angle;

    // Clear glass pane
    const pane = new THREE.Mesh(new THREE.BoxGeometry(len, h - 0.06, 0.018), MAT.glassClear);
    pane.position.y = h / 2;
    g.add(pane);

    // Horizontal privacy frosted band
    if (frostedBand) {
        const band = new THREE.Mesh(new THREE.PlaneGeometry(len, h * 0.72), MAT.glassFrostBand);
        band.position.set(0, h * 0.45, 0.011);
        g.add(band);
        const bandBack = band.clone();
        bandBack.rotation.y = Math.PI;
        bandBack.position.z = -0.011;
        g.add(bandBack);
    }

    // Gold top & bottom aluminum tracks
    addBox(g, -len / 2, 0, -0.025, len / 2, 0.04, 0.025, MAT.gold, false);
    addBox(g, -len / 2, h - 0.04, -0.025, len / 2, h, 0.025, MAT.gold, false);
    // Vertical seam mullion on ends
    addBox(g, -len / 2, 0, -0.022, -len / 2 + 0.03, h, 0.022, MAT.gold, false);
    addBox(g, len / 2 - 0.03, 0, -0.022, len / 2, h, 0.022, MAT.gold, false);

    parent.add(g);
    return g;
}

// INTERACTIVE DOOR BUILDER (TRUE HINGE PIVOT & ARCHITECTURAL STYLES)
// Style: 'frameless-glass' | 'white-multipane' | 'dark-fluted' | 'lead-sliding'
function addArchitecturalDoor(parent, interactiveDoors, cfg, MAT) {
    // cfg: { style, mode: 'swing'|'sliding', x, y, z, width, height, rotY, hingeSide: -1|1, openAngle, slideAxis: 'x'|'z', slideDist, name, sign }
    const w = cfg.width || 0.9;
    const h = cfg.height || 2.25;
    const rotY = cfg.rotY || 0;
    const hingeSide = cfg.hingeSide || -1; // -1 = left hinge, +1 = right hinge

    // Outer Door Frame anchored at door center
    const frameGroup = new THREE.Group();
    frameGroup.position.set(cfg.x, cfg.y, cfg.z);
    frameGroup.rotation.y = rotY;
    parent.add(frameGroup);

    // Optional Hanging / Overhead Sign Plaque
    if (cfg.sign) {
        const signMat = MAT.makeSignMat(cfg.sign);
        const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.24), signMat);
        signMesh.position.set(0, h + 0.24, 0.08);
        frameGroup.add(signMesh);
        const signBack = signMesh.clone();
        signBack.rotation.y = Math.PI;
        signBack.position.z = -0.08;
        frameGroup.add(signBack);
    }

    // Pivot Group placed at Hinge Edge for Swing, or Center for Sliding
    const pivot = new THREE.Group();
    const hingeX = cfg.mode === 'swing' ? hingeSide * (w / 2) : 0;
    pivot.position.set(hingeX, 0, 0);
    frameGroup.add(pivot);

    // Leaf Group offset so leaf sits cleanly from 0 to -hingeSide*w
    const leaf = new THREE.Group();
    if (cfg.mode === 'swing') {
        leaf.position.set(-hingeSide * (w / 2), 0, 0);
    }
    pivot.add(leaf);

    let hitMesh = null;
    const handleX = (cfg.mode === 'swing' ? -hingeSide : -1) * (w / 2 - 0.14);

    if (cfg.style === 'frameless-glass') {
        // Glass panel
        hitMesh = addBox(leaf, -w / 2, 0.01, -0.012, w / 2, h, 0.012, MAT.glassClear, false);
        // Frosted middle privacy band
        const fb = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, h * 0.55), MAT.glassFrostBand);
        fb.position.set(0, h * 0.48, 0.014);
        leaf.add(fb);
        // Gold top & bottom hydraulic patch hinges
        addBox(leaf, -w / 2, 0.01, -0.022, -w / 2 + 0.16, 0.06, 0.022, MAT.gold, false);
        addBox(leaf, -w / 2, h - 0.06, -0.022, -w / 2 + 0.16, h, 0.022, MAT.gold, false);
        // Tall Gold Tubular Pull Handles on BOTH sides (P02, P06, P22, P30)
        [-0.055, 0.055].forEach(hz => {
            addCyl(leaf, handleX, 0.72, hz, 0.016, 0.016, 0.85, MAT.gold, 12, false);
            addBox(leaf, handleX - 0.015, 0.78, Math.min(0, hz), handleX + 0.015, 0.81, Math.max(0, hz), MAT.gold, false);
            addBox(leaf, handleX - 0.015, 1.48, Math.min(0, hz), handleX + 0.015, 1.51, Math.max(0, hz), MAT.gold, false);
        });
    } else if (cfg.style === 'white-multipane') {
        // Outer casing frame
        addBox(frameGroup, -w / 2 - 0.04, 0, -0.07, -w / 2, h + 0.04, 0.07, MAT.whiteWood);
        addBox(frameGroup, w / 2, 0, -0.07, w / 2 + 0.04, h + 0.04, 0.07, MAT.whiteWood);
        addBox(frameGroup, -w / 2 - 0.04, h, -0.07, w / 2 + 0.04, h + 0.05, 0.07, MAT.whiteWood);
        // Door stiles & rails (P34, P41)
        hitMesh = addBox(leaf, -w / 2, 0.01, -0.01, w / 2, h, 0.01, MAT.glassClear, false);
        addBox(leaf, -w / 2, 0, -0.025, -w / 2 + 0.10, h, 0.025, MAT.whiteWood);
        addBox(leaf, w / 2 - 0.10, 0, -0.025, w / 2, h, 0.025, MAT.whiteWood);
        addBox(leaf, -w / 2, 0, -0.025, w / 2, 0.18, 0.025, MAT.whiteWood);
        addBox(leaf, -w / 2, h - 0.12, -0.025, w / 2, h, 0.025, MAT.whiteWood);
        // Horizontal & vertical mullions creating 6 panes
        addBox(leaf, -0.015, 0.18, -0.018, 0.015, h - 0.12, 0.018, MAT.whiteWood, false);
        [0.75, 1.32, 1.85].forEach(ry => addBox(leaf, -w / 2 + 0.1, ry - 0.015, -0.018, w / 2 - 0.1, ry + 0.015, 0.018, MAT.whiteWood, false));
        // Lever handle
        addBox(leaf, handleX - 0.06, 0.98, -0.05, handleX + 0.02, 1.02, 0.05, MAT.chrome, false);
    } else if (cfg.style === 'dark-fluted') {
        // Dark Walnut Door with tall fluted frosted glass panel (P14, P18, P30 WC)
        addBox(frameGroup, -w / 2 - 0.04, 0, -0.07, -w / 2, h + 0.04, 0.07, MAT.darkWalnut);
        addBox(frameGroup, w / 2, 0, -0.07, w / 2 + 0.04, h + 0.04, 0.07, MAT.darkWalnut);
        addBox(frameGroup, -w / 2 - 0.04, h, -0.07, w / 2 + 0.04, h + 0.05, 0.07, MAT.darkWalnut);
        hitMesh = addBox(leaf, -w / 2 + 0.13, 0.18, -0.01, w / 2 - 0.13, h - 0.14, 0.01, MAT.glassFrosted);
        addBox(leaf, -w / 2, 0, -0.025, -w / 2 + 0.13, h, 0.025, MAT.darkWalnut);
        addBox(leaf, w / 2 - 0.13, 0, -0.025, w / 2, h, 0.025, MAT.darkWalnut);
        addBox(leaf, -w / 2, 0, -0.025, w / 2, 0.18, 0.025, MAT.darkWalnut);
        addBox(leaf, -w / 2, h - 0.14, -0.025, w / 2, h, 0.025, MAT.darkWalnut);
        addBox(leaf, handleX - 0.06, 0.98, -0.05, handleX + 0.02, 1.02, 0.05, MAT.chrome, false);
    } else if (cfg.style === 'lead-sliding') {
        // Brushed Steel Lead-Lined X-Ray Door (P18, P19)
        hitMesh = addBox(leaf, -w / 2, 0.01, -0.03, w / 2, h, 0.03, MAT.stainlessLead);
        // Top sliding rail
        addBox(frameGroup, -w * 0.6, h + 0.02, -0.05, w * 1.4, h + 0.09, 0.05, MAT.chrome, false);
        // Lead glass vision window
        addBox(leaf, -0.15, 1.25, -0.035, 0.15, 1.55, 0.035, MAT.glassClear, false);
        // Yellow radiation trefoil sticker
        const trefoilMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        addBox(leaf, -0.14, 1.62, -0.034, 0.14, 1.88, 0.034, trefoilMat, false);
        // Gold vertical handle
        addCyl(leaf, handleX, 0.85, 0.055, 0.016, 0.016, 0.45, MAT.gold, 10, false);
        // Red Warning Light above frame
        addCyl(frameGroup, 0, h + 0.42, -0.08, 0.045, 0.045, 0.08, MAT.redBeacon, 12, false);
    }

    // Make ALL sub-meshes inside leaf clickable for opening/closing!
    const doorObj = {
        pivot,
        mode: cfg.mode || 'swing',
        name: cfg.name || 'Cửa',
        isOpen: false,
        currentT: 0,
        targetT: 0,
        openAngle: cfg.openAngle || (Math.PI * 0.48),
        slideDist: cfg.slideDist || (w * 0.92),
        meshes: []
    };

    leaf.traverse(child => {
        if (child.isMesh) {
            child.userData = { isDoor: true, doorRef: doorObj };
            doorObj.meshes.push(child);
        }
    });
    interactiveDoors.push(doorObj);
    return doorObj;
}

// Multi-pane White Painted Casement Window (P31, P35, P38, P44, P45)
function addWhiteCasementWindow(parent, cx, yBottom, cz, width, height, rotY, panesX = 2, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, yBottom, cz);
    g.rotation.y = rotY;

    // Outer white frame & sill
    addBox(g, -width / 2 - 0.06, -0.04, -0.13, width / 2 + 0.06, 0.04, 0.13, MAT.whiteWood);
    addBox(g, -width / 2 - 0.04, height - 0.04, -0.11, width / 2 + 0.04, height + 0.04, 0.11, MAT.whiteWood);
    addBox(g, -width / 2 - 0.04, 0, -0.11, -width / 2 + 0.04, height, 0.11, MAT.whiteWood);
    addBox(g, width / 2 - 0.04, 0, -0.11, width / 2 + 0.04, height, 0.11, MAT.whiteWood);

    // Glass sheet
    const glass = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, height - 0.08, 0.015), MAT.glassClear);
    glass.position.y = height / 2;
    g.add(glass);

    // Vertical & horizontal mullions splitting each bay into 2x3 panes
    const totalCols = panesX * 2;
    for (let i = 1; i < totalCols; i++) {
        const px = -width / 2 + (i * width) / totalCols;
        const thick = (i % 2 === 0) ? 0.032 : 0.016;
        addBox(g, px - thick, 0.04, -0.025, px + thick, height - 0.04, 0.025, MAT.whiteWood, false);
    }
    [0.33, 0.66].forEach(f => {
        const py = f * height;
        addBox(g, -width / 2 + 0.04, py - 0.016, -0.025, width / 2 - 0.04, py + 0.016, 0.025, MAT.whiteWood, false);
    });

    parent.add(g);
    return g;
}

// Recessed Rounded Arch Wall Niche with Halo LED (P31, P35)
function addArchWallNiche(parent, cx, yBottom, cz, width, height, depth, rotY, fillMat, ledMat, MAT) {
    const g = new THREE.Group();
    g.position.set(cx, yBottom, cz);
    g.rotation.y = rotY;

    const r = Math.min(0.45, width * 0.45);
    const s = new THREE.Shape();
    const hw = width / 2;
    s.moveTo(-hw, 0);
    s.lineTo(hw, 0);
    s.lineTo(hw, height - r);
    s.quadraticCurveTo(hw, height, hw - r, height);
    s.lineTo(-hw + r, height);
    s.quadraticCurveTo(-hw, height, -hw, height - r);
    s.closePath();

    const archGeom = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: false, curveSegments: 16 });
    const archMesh = new THREE.Mesh(archGeom, fillMat);
    g.add(archMesh);

    if (ledMat) {
        const pts = s.getPoints(32).map(p => new THREE.Vector3(p.x, p.y, depth + 0.008));
        const curve = new THREE.CatmullRomCurve3(pts, false);
        g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.016, 6, false), ledMat));
    }

    parent.add(g);
    return g;
}
