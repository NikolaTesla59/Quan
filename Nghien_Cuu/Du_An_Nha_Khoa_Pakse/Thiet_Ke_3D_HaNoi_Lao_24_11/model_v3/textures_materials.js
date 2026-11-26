// ============================================================================
// MODULE 1: PROCEDURAL STUDIO ENVIRONMENT, TEXTURES & PBR MATERIALS
// ============================================================================

function createArchitecturalEnv(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 256;
    const ctx = cv.getContext('2d');

    // Warm sunlit sky + crisp architectural studio horizon + soft bounce floor
    const grd = ctx.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0.0, '#d8ecff');
    grd.addColorStop(0.45, '#fff8ef');
    grd.addColorStop(0.50, '#ffffff');
    grd.addColorStop(0.55, '#e8dfd5');
    grd.addColorStop(1.0, '#c2b9af');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 512, 256);

    // Bright studio softboxes for crisp metal & glass speculars
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fillRect(40, 25, 90, 45);
    ctx.fillRect(210, 20, 110, 50);
    ctx.fillRect(380, 30, 80, 40);

    const tex = new THREE.CanvasTexture(cv);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.encoding = THREE.sRGBEncoding;
    const envRT = pmrem.fromEquirectangular(tex);
    tex.dispose();
    pmrem.dispose();
    return envRT.texture;
}

function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    if (repeatX !== 1 || repeatY !== 1) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
    }
    return tex;
}

function initMaterialsAndTextures() {
    // 1. Floor T1: White marble tiles + subtle veins + burgundy diamond inserts
    const texFloorT1 = makeCanvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#f5f4f1';
        ctx.fillRect(0, 0, w, h);
        // Subtle marble veining
        ctx.strokeStyle = 'rgba(180, 175, 165, 0.25)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 8; i++) {
            ctx.beginPath();
            ctx.moveTo(i * 70, 0);
            ctx.bezierCurveTo(i * 70 + 40, 180, i * 70 - 30, 340, i * 70 + 25, 512);
            ctx.stroke();
        }
        // 2x2 tile grout lines
        ctx.strokeStyle = 'rgba(205, 200, 192, 0.7)';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 0, w, h);
        ctx.beginPath();
        ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
        ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
        ctx.stroke();

        // Characteristic dark-red diamond dot at center & outer corner intersections
        function diamond(cx, cy, r) {
            ctx.fillStyle = '#8b2e2e';
            ctx.beginPath();
            ctx.moveTo(cx, cy - r);
            ctx.lineTo(cx + r, cy);
            ctx.lineTo(cx, cy + r);
            ctx.lineTo(cx - r, cy);
            ctx.closePath();
            ctx.fill();
        }
        diamond(0, 0, 22); diamond(w, 0, 22); diamond(w, h, 22); diamond(0, h, 22);
        diamond(w / 2, h / 2, 22);
    }, 5, 2.6);

    // 2. Floor T2: Warm creamy off-white porcelain tiles
    const texFloorT2 = makeCanvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#f2efe9';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(210, 202, 190, 0.65)';
        ctx.lineWidth = 2;
        for (let i = 0; i <= 2; i++) {
            ctx.beginPath(); ctx.moveTo(i * 256, 0); ctx.lineTo(i * 256, h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i * 256); ctx.lineTo(w, i * 256); ctx.stroke();
        }
    }, 5, 2.6);

    // 3. Terracotta Porch / Balcony Tile
    const texTerracotta = makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#c4836e';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#b97762';
        ctx.fillRect(2, 2, 124, 124);
        ctx.fillRect(130, 130, 124, 124);
        ctx.strokeStyle = '#996250';
        ctx.lineWidth = 3;
        ctx.strokeRect(0, 0, w, h);
        ctx.beginPath(); ctx.moveTo(128, 0); ctx.lineTo(128, h); ctx.moveTo(0, 128); ctx.lineTo(w, 128); ctx.stroke();
    }, 3, 3);

    // 4. Teal Fish-Scale Tile Wall (Under Stairs P16)
    const texFishScale = makeCanvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#2d6e73';
        ctx.fillRect(0, 0, w, h);
        const r = 32;
        for (let row = 0; row < 20; row++) {
            for (let col = -1; col < 10; col++) {
                const cx = col * r * 2 + (row % 2) * r;
                const cy = row * r * 0.85;
                ctx.fillStyle = (row + col) % 3 === 0 ? '#3e8e94' : ((row + col) % 2 === 0 ? '#276166' : '#4fa3a8');
                ctx.beginPath();
                ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#d4e2e3';
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }
        }
    }, 1.5, 1.5);

    // 5. Backlit Onyx Reception Logo Wall (P02)
    const texLogoWall = makeCanvasTex(1024, 512, (ctx, w, h) => {
        const grd = ctx.createLinearGradient(0, 0, w, h);
        grd.addColorStop(0, '#f3ede3');
        grd.addColorStop(0.35, '#fffdf9');
        grd.addColorStop(0.65, '#f2e0c4');
        grd.addColorStop(1, '#e7c694');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);

        // Onyx cloud wash
        ctx.fillStyle = 'rgba(130, 180, 185, 0.16)';
        ctx.beginPath(); ctx.ellipse(420, 350, 260, 140, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(215, 175, 110, 0.22)';
        ctx.beginPath(); ctx.ellipse(760, 160, 220, 180, 0.3, 0, Math.PI * 2); ctx.fill();

        // Rounded white illuminated sign board in center
        const bx = 252, by = 135, bw = 520, bh = 185, br = 24;
        ctx.shadowColor = 'rgba(212, 175, 55, 0.45)';
        ctx.shadowBlur = 24;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, br);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#d6b36a';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Tooth icon on left of sign
        ctx.strokeStyle = '#0d7377';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(310, 195);
        ctx.bezierCurveTo(285, 170, 285, 225, 302, 265);
        ctx.bezierCurveTo(310, 285, 322, 255, 328, 255);
        ctx.bezierCurveTo(334, 255, 346, 285, 354, 265);
        ctx.bezierCurveTo(371, 225, 371, 170, 346, 195);
        ctx.bezierCurveTo(335, 203, 321, 203, 310, 195);
        ctx.stroke();

        // Lao & Vietnamese Titles
        ctx.fillStyle = '#0d7377';
        ctx.font = 'bold 40px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ຄລີນິກປົວແຂ້ວ ຮ່າໂນ້ຍ-ລາວ', 565, 210);
        ctx.fillStyle = '#1e3a3a';
        ctx.font = 'bold 24px Segoe UI, sans-serif';
        ctx.fillText('NHA KHOA HÀ NỘI - LÀO', 565, 254);

        // Flags
        ctx.fillStyle = '#da251d'; ctx.fillRect(525, 274, 34, 22);
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(542, 285, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ce1126'; ctx.fillRect(568, 274, 34, 22);
        ctx.fillStyle = '#002868'; ctx.fillRect(568, 280, 34, 10);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(585, 285, 4, 0, Math.PI * 2); ctx.fill();
    });

    // 6. Sky Backlit Ceiling Panel (P02)
    const texSky = makeCanvasTex(512, 512, (ctx, w, h) => {
        const grd = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 320);
        grd.addColorStop(0, '#ffffff');
        grd.addColorStop(0.55, '#dbeafe');
        grd.addColorStop(1, '#bfdbfe');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        for (let i = 0; i < 12; i++) {
            ctx.beginPath();
            ctx.arc(80 + (i * 47) % 360, 100 + (i * 73) % 300, 45 + (i % 3) * 20, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    // 7. Dotted Glowing World Map Wall (P20 - CT Room)
    const texWorldMap = makeCanvasTex(1024, 512, (ctx, w, h) => {
        const grd = ctx.createLinearGradient(0, 0, w, h);
        grd.addColorStop(0, '#d8b694');
        grd.addColorStop(1, '#e8ccb0');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
        // Stylised continent blobs with glowing white dots
        const continents = [
            { x: 240, y: 170, rx: 95, ry: 55 },  // N America
            { x: 315, y: 310, rx: 55, ry: 75 },  // S America
            { x: 520, y: 155, rx: 65, ry: 40 },  // Europe
            { x: 525, y: 270, rx: 70, ry: 80 },  // Africa
            { x: 700, y: 185, rx: 140, ry: 75 }, // Asia
            { x: 790, y: 345, rx: 55, ry: 38 }   // Australia
        ];
        for (let gx = 100; gx < 920; gx += 12) {
            for (let gy = 80; gy < 430; gy += 12) {
                const inside = continents.some(c => Math.pow((gx - c.x) / c.rx, 2) + Math.pow((gy - c.y) / c.ry, 2) < 1.0);
                if (inside) {
                    ctx.fillStyle = 'rgba(255, 252, 245, 0.92)';
                    ctx.beginPath(); ctx.arc(gx, gy, 3.2, 0, Math.PI * 2); ctx.fill();
                }
            }
        }
    });

    // 8. Blooming Pastel Lotus Floral Mural (P39, P40 - Spa Room)
    const texLotusMural = makeCanvasTex(1024, 512, (ctx, w, h) => {
        const grd = ctx.createLinearGradient(0, 0, w, h);
        grd.addColorStop(0, '#f9f3ee');
        grd.addColorStop(1, '#f0e6dc');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);

        function drawLeaf(cx, cy, r) {
            ctx.fillStyle = 'rgba(70, 108, 102, 0.65)';
            ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.72, -0.2, 0, Math.PI * 2); ctx.fill();
        }
        function drawLotus(cx, cy, scale) {
            for (let a = -Math.PI * 0.8; a <= Math.PI * 0.8; a += 0.35) {
                ctx.save();
                ctx.translate(cx, cy);
                ctx.rotate(a);
                const pGrd = ctx.createLinearGradient(0, 0, 0, -110 * scale);
                pGrd.addColorStop(0, '#d88c72');
                pGrd.addColorStop(0.6, '#f6cfb9');
                pGrd.addColorStop(1, '#fff7f2');
                ctx.fillStyle = pGrd;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.bezierCurveTo(-28 * scale, -45 * scale, -18 * scale, -95 * scale, 0, -110 * scale);
                ctx.bezierCurveTo(18 * scale, -95 * scale, 28 * scale, -45 * scale, 0, 0);
                ctx.fill();
                ctx.restore();
            }
        }
        drawLeaf(220, 390, 120); drawLeaf(540, 410, 140); drawLeaf(820, 380, 115);
        drawLotus(230, 310, 1.0); drawLotus(530, 260, 1.35); drawLotus(800, 300, 1.1);
    });

    // 9. Zebra Window Blinds (P03, P04, P09, P15)
    const texZebra = makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        for (let y = 0; y < h; y += 24) {
            ctx.fillStyle = 'rgba(182, 165, 148, 0.88)';
            ctx.fillRect(0, y, w, 13);
            ctx.fillStyle = 'rgba(255, 252, 248, 0.25)';
            ctx.fillRect(0, y + 13, w, 11);
        }
    }, 1, 2);

    // 10. Fluted Vertical Panel Bump/Pattern
    const texFluted = makeCanvasTex(256, 256, (ctx, w, h) => {
        for (let x = 0; x < w; x += 16) {
            const g = ctx.createLinearGradient(x, 0, x + 16, 0);
            g.addColorStop(0, '#cfc2b2');
            g.addColorStop(0.5, '#f2ebe3');
            g.addColorStop(1, '#bfb09e');
            ctx.fillStyle = g;
            ctx.fillRect(x, 0, 16, h);
        }
    }, 4, 1);

    const texFlutedWalnut = makeCanvasTex(256, 256, (ctx, w, h) => {
        for (let x = 0; x < w; x += 16) {
            const g = ctx.createLinearGradient(x, 0, x + 16, 0);
            g.addColorStop(0, '#4a3220');
            g.addColorStop(0.5, '#7a563b');
            g.addColorStop(1, '#3c2718');
            ctx.fillStyle = g;
            ctx.fillRect(x, 0, 16, h);
        }
    }, 4, 1);

    // 11. Screen Display Texture (TV & Dental Monitors)
    const texScreen = makeCanvasTex(512, 256, (ctx, w, h) => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.strokeRect(12, 12, w - 24, h - 24);
        // Panoramic jaw curve graphic
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(256, 125, 135, 55, 0, 0.15, Math.PI - 0.15);
        ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        for (let i = -5; i <= 5; i++) {
            ctx.fillRect(250 + i * 20, 118 + Math.abs(i) * 4, 13, 18);
            ctx.fillRect(250 + i * 20, 144 + Math.abs(i) * 4, 13, 18);
        }
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 18px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DIGITAL 3D DENTAL IMAGING', 256, 46);
    });

    // 12. Frosted Safety Privacy Strip on Glass Partitions
    const texGlassFrostBand = makeCanvasTex(512, 512, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        // Subtle translucent horizontal privacy stripe band in middle
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.fillRect(0, 175, w, 145);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(0, 155, w, 10);
        ctx.fillRect(0, 330, w, 10);
    });

    // 13. Signage plaque generator
    function makeSignMat(text, bg = '#c89b72', fg = '#ffffff') {
        const tex = makeCanvasTex(512, 128, (ctx, w, h) => {
            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.moveTo(35, 16); ctx.lineTo(w - 10, 16); ctx.lineTo(w - 35, h - 16); ctx.lineTo(10, h - 16);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = fg;
            ctx.font = 'bold 34px Segoe UI, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, w / 2, h / 2 + 2);
        });
        return new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.4, side: THREE.DoubleSide });
    }

    // 14. Framed Beauty Portrait Generator
    function makePortraitMat(bgHex, accentHex) {
        const tex = makeCanvasTex(256, 360, (ctx, w, h) => {
            ctx.fillStyle = bgHex;
            ctx.fillRect(0, 0, w, h);
            // Soft portrait silhouette
            ctx.fillStyle = '#ead2c3';
            ctx.beginPath(); ctx.ellipse(128, 130, 52, 65, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(128, 300, 95, 90, 0, Math.PI, Math.PI * 2); ctx.fill();
            ctx.fillStyle = accentHex; // Hair / framing
            ctx.beginPath(); ctx.arc(128, 118, 56, Math.PI, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff'; // Bright smile
            ctx.beginPath(); ctx.ellipse(128, 158, 18, 7, 0, 0, Math.PI); ctx.fill();
        });
        return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 });
    }

    // 15. Blue Medical Chart Poster
    const texBlueChart = makeCanvasTex(256, 320, (ctx, w, h) => {
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(14, 14, w - 28, 34);
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 2; c++) {
                ctx.fillRect(18 + c * 115, 64 + r * 80, 102, 64);
            }
        }
    });

    // Material Library
    const MAT = {
        wallWhite: new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.85, metalness: 0.02 }),
        wallCream: new THREE.MeshStandardMaterial({ color: 0xf4eadb, roughness: 0.85, metalness: 0.02 }),
        wallPeach: new THREE.MeshStandardMaterial({ color: 0xe6be99, roughness: 0.65, metalness: 0.05 }),
        wallArchTan: new THREE.MeshStandardMaterial({ color: 0xcca17c, roughness: 0.7, metalness: 0.05 }),
        ceilingDown: new THREE.MeshStandardMaterial({ color: 0xfbfaf8, roughness: 0.88, side: THREE.DoubleSide }),
        floorT1: new THREE.MeshStandardMaterial({ map: texFloorT1, roughness: 0.2, metalness: 0.12 }),
        floorT2: new THREE.MeshStandardMaterial({ map: texFloorT2, roughness: 0.3, metalness: 0.08 }),
        terracotta: new THREE.MeshStandardMaterial({ map: texTerracotta, roughness: 0.75 }),
        fishScale: new THREE.MeshStandardMaterial({ map: texFishScale, roughness: 0.25, metalness: 0.15 }),
        gold: new THREE.MeshStandardMaterial({ color: 0xd9b36c, roughness: 0.24, metalness: 0.90 }),
        chrome: new THREE.MeshStandardMaterial({ color: 0xefefef, roughness: 0.14, metalness: 0.95 }),
        darkWalnut: new THREE.MeshStandardMaterial({ color: 0x453022, roughness: 0.6, metalness: 0.08 }),
        warmWood: new THREE.MeshStandardMaterial({ color: 0x9b6b43, roughness: 0.65, metalness: 0.05 }),
        whiteWood: new THREE.MeshStandardMaterial({ color: 0xf3f2ef, roughness: 0.6, metalness: 0.05 }),
        flutedCream: new THREE.MeshStandardMaterial({ map: texFluted, roughness: 0.7 }),
        flutedWalnut: new THREE.MeshStandardMaterial({ map: texFlutedWalnut, roughness: 0.65 }),
        glassClear: new THREE.MeshStandardMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.26, roughness: 0.06, metalness: 0.18, envMapIntensity: 1.6, depthWrite: false }),
        glassFrostBand: new THREE.MeshStandardMaterial({ map: texGlassFrostBand, transparent: true, opacity: 0.85, roughness: 0.35, metalness: 0.08, side: THREE.DoubleSide, depthWrite: false }),
        glassFrosted: new THREE.MeshStandardMaterial({ color: 0xeaf2f8, transparent: true, opacity: 0.65, roughness: 0.45, metalness: 0.08 }),
        leatherTan: new THREE.MeshStandardMaterial({ color: 0xb68f6d, roughness: 0.42, metalness: 0.06 }),
        leatherDark: new THREE.MeshStandardMaterial({ color: 0x705139, roughness: 0.45, metalness: 0.05 }),
        fabricCream: new THREE.MeshStandardMaterial({ color: 0xede6dc, roughness: 0.85, metalness: 0.02 }),
        fabricTaupe: new THREE.MeshStandardMaterial({ color: 0xc2b29f, roughness: 0.75 }),
        fabricPastelMint: new THREE.MeshStandardMaterial({ color: 0xaed9d4, roughness: 0.8 }),
        fabricNavy: new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.8 }),
        dentalWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.15 }),
        marbleWhite: new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.22, metalness: 0.1 }),
        marbleBlack: new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.25, metalness: 0.2 }),
        marbleBrown: new THREE.MeshStandardMaterial({ color: 0xb39c88, roughness: 0.28, metalness: 0.1 }),
        spaLinen: new THREE.MeshStandardMaterial({ color: 0xdad6d0, roughness: 0.85 }),
        stainlessLead: new THREE.MeshStandardMaterial({ color: 0xa8b2bd, roughness: 0.3, metalness: 0.78 }),
        logoWall: new THREE.MeshStandardMaterial({ map: texLogoWall, emissive: 0xfff5e0, emissiveMap: texLogoWall, emissiveIntensity: 0.35, roughness: 0.3 }),
        skyPanel: new THREE.MeshStandardMaterial({ map: texSky, emissive: 0xdbeafe, emissiveMap: texSky, emissiveIntensity: 0.75, roughness: 0.2 }),
        worldMapWall: new THREE.MeshStandardMaterial({ map: texWorldMap, emissive: 0xffedd5, emissiveMap: texWorldMap, emissiveIntensity: 0.45, roughness: 0.45 }),
        lotusMural: new THREE.MeshStandardMaterial({ map: texLotusMural, roughness: 0.75 }),
        zebraBlind: new THREE.MeshStandardMaterial({ map: texZebra, transparent: true, opacity: 0.92, side: THREE.DoubleSide }),
        screen: new THREE.MeshStandardMaterial({ map: texScreen, emissive: 0x1e293b, emissiveIntensity: 0.4, roughness: 0.18 }),
        blueChart: new THREE.MeshStandardMaterial({ map: texBlueChart, roughness: 0.4 }),
        // Emissive Lights
        coveWarm: new THREE.MeshBasicMaterial({ color: 0xffe8a3 }),
        coveCool: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
        downlightLED: new THREE.MeshBasicMaterial({ color: 0xffffff }),
        uvBlue: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
        uvPurple: new THREE.MeshBasicMaterial({ color: 0xc084fc }),
        redBeacon: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
        plantGreen: new THREE.MeshStandardMaterial({ color: 0x3f6e43, roughness: 0.75 }),
        rugGrey: new THREE.MeshStandardMaterial({ color: 0xb0b5bd, roughness: 0.95 }),
        makeSignMat,
        makePortraitMat
    };

    return MAT;
}
