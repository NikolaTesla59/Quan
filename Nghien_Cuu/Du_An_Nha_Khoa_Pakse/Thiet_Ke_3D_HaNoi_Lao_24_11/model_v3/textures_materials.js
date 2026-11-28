// ============================================================================
// MODULE 1: PROCEDURAL STUDIO ENVIRONMENT, TEXTURES & PBR MATERIALS
// ============================================================================

function createArchitecturalEnv(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 256;
    const ctx = cv.getContext('2d');

    // High-Contrast Architectural HDRI Studio Reflection Map (Makes glass, metal, marble & leather reflect!)
    const grd = ctx.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0.0, '#78b8f0');
    grd.addColorStop(0.32, '#e6f2ff');
    grd.addColorStop(0.49, '#ffffff');
    grd.addColorStop(0.51, '#6f655c');
    grd.addColorStop(0.75, '#423a34');
    grd.addColorStop(1.0, '#2a2420');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 512, 256);

    // High-intensity specular ceiling softboxes & horizon window glow strips
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(35, 18, 95, 42);
    ctx.fillRect(195, 14, 120, 48);
    ctx.fillRect(375, 20, 95, 42);
    ctx.fillStyle = 'rgba(255, 245, 225, 0.85)';
    ctx.fillRect(0, 108, 512, 16);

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
    tex.anisotropy = 16;
    if (repeatX !== 1 || repeatY !== 1) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
    }
    return tex;
}

function initMaterialsAndTextures() {
    // 1. Floor T1: High-clarity glossy marble tiles + stronger stone veins & tile grout lines
    const texFloorT1 = makeCanvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#efeae2';
        ctx.fillRect(0, 0, w, h);
        // Distinct warm grey/gold marble veining
        ctx.strokeStyle = 'rgba(150, 140, 128, 0.36)';
        ctx.lineWidth = 3.5;
        for (let i = 0; i < 8; i++) {
            ctx.beginPath();
            ctx.moveTo(i * 70, 0);
            ctx.bezierCurveTo(i * 70 + 40, 180, i * 70 - 30, 340, i * 70 + 25, 512);
            ctx.stroke();
        }
        // Crisp tile grout lines
        ctx.strokeStyle = 'rgba(155, 146, 134, 0.85)';
        ctx.lineWidth = 3;
        ctx.strokeRect(0, 0, w, h);
        ctx.beginPath();
        ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
        ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
        ctx.stroke();

        // Characteristic deep crimson-terracotta diamond dot at center & outer corners (P02, P03)
        function diamond(cx, cy, r) {
            ctx.fillStyle = '#9b2c27';
            ctx.beginPath();
            ctx.moveTo(cx, cy - r);
            ctx.lineTo(cx + r, cy);
            ctx.lineTo(cx, cy + r);
            ctx.lineTo(cx - r, cy);
            ctx.closePath();
            ctx.fill();
        }
        diamond(0, 0, 24); diamond(w, 0, 24); diamond(w, h, 24); diamond(0, h, 24);
        diamond(w / 2, h / 2, 24);
    }, 5, 2.6);

    // 2. Floor T2: Warm creamy off-white porcelain tiles with organic marble veins
    const texFloorT2 = makeCanvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#f2ede4';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(195, 182, 165, 0.28)';
        ctx.lineWidth = 3.5;
        for (let i = 0; i < 6; i++) {
            ctx.beginPath();
            ctx.moveTo(i * 95, 0);
            ctx.bezierCurveTo(i * 95 + 45, 160, i * 95 - 35, 350, i * 95 + 20, 512);
            ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(205, 195, 182, 0.72)';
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

    // 4. Deep Iridescent Teal Fish-Scale Tile Wall (Under Stairs P16)
    const texFishScale = makeCanvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#1b5d63';
        ctx.fillRect(0, 0, w, h);
        const r = 32;
        for (let row = 0; row < 20; row++) {
            for (let col = -1; col < 10; col++) {
                const cx = col * r * 2 + (row % 2) * r;
                const cy = row * r * 0.85;
                ctx.fillStyle = (row + col) % 3 === 0 ? '#2b7a82' : ((row + col) % 2 === 0 ? '#185459' : '#3a9198');
                ctx.beginPath();
                ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#d7e3e3';
                ctx.lineWidth = 1.6;
                ctx.stroke();
            }
        }
    }, 1.5, 1.5);

    // 5. Backlit Translucent Golden-Veined Onyx Reception Wall (P02)
    const texLogoWall = makeCanvasTex(1024, 512, (ctx, w, h) => {
        const grd = ctx.createLinearGradient(0, 0, w, h);
        grd.addColorStop(0, '#f5efe6');
        grd.addColorStop(0.32, '#fffcf6');
        grd.addColorStop(0.68, '#ebd4b0');
        grd.addColorStop(1, '#ddb67d');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);

        // Rich translucent Onyx marble cloud washes & diagonal mineral veins
        ctx.fillStyle = 'rgba(205, 155, 85, 0.25)';
        ctx.beginPath(); ctx.ellipse(790, 220, 260, 210, 0.35, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(120, 175, 180, 0.16)';
        ctx.beginPath(); ctx.ellipse(340, 390, 280, 140, -0.22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(185, 136, 72, 0.34)';
        ctx.lineWidth = 5;
        for (let v = 0; v < 5; v++) {
            ctx.beginPath();
            ctx.moveTo(v * 210, 0);
            ctx.bezierCurveTo(v * 210 + 90, 160, v * 210 - 60, 340, v * 210 + 130, 512);
            ctx.stroke();
        }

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

        // Symmetrical Vector Molar Tooth Icon cleanly on left of sign
        ctx.save();
        ctx.translate(310, 232);
        ctx.fillStyle = 'rgba(13, 115, 119, 0.08)';
        ctx.strokeStyle = '#0d7377';
        ctx.lineWidth = 5.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.bezierCurveTo(-14, -34, -32, -26, -30, -4);
        ctx.bezierCurveTo(-29, 14, -22, 34, -14, 34);
        ctx.bezierCurveTo(-8, 34, -5, 16, 0, 16);
        ctx.bezierCurveTo(5, 16, 8, 34, 14, 34);
        ctx.bezierCurveTo(22, 34, 29, 14, 30, -4);
        ctx.bezierCurveTo(32, -26, 14, -34, 0, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Subtle enamel gloss highlight
        ctx.strokeStyle = '#d6b36a';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-18, -14);
        ctx.quadraticCurveTo(-20, -2, -16, 10);
        ctx.stroke();
        ctx.restore();

        // Lao & Vietnamese Titles cleanly spaced to right of icon
        ctx.fillStyle = '#0d7377';
        ctx.font = 'bold 31px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ຄລີນິກປົວແຂ້ວ ຮ່າໂນ້ຍ-ລາວ', 562, 208);
        ctx.fillStyle = '#1e3a3a';
        ctx.font = 'bold 23px Segoe UI, sans-serif';
        ctx.fillText('NHA KHOA HÀ NỘI - LÀO', 562, 248);

        // Flags
        ctx.fillStyle = '#da251d'; ctx.fillRect(518, 270, 34, 22);
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(535, 281, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ce1126'; ctx.fillRect(562, 270, 34, 22);
        ctx.fillStyle = '#002868'; ctx.fillRect(562, 276, 34, 10);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(579, 281, 4, 0, Math.PI * 2); ctx.fill();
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

    // 7. Dotted Glowing World Map Wall (P20 - CT Room, rich contrast warm bronze + crisp glowing continents)
    const texWorldMap = makeCanvasTex(1024, 512, (ctx, w, h) => {
        const grd = ctx.createLinearGradient(0, 0, w, h);
        grd.addColorStop(0, '#9c6e49');
        grd.addColorStop(0.5, '#b6855c');
        grd.addColorStop(1, '#926541');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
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
                    ctx.fillStyle = 'rgba(255, 250, 230, 0.98)';
                    ctx.beginPath(); ctx.arc(gx, gy, 3.6, 0, Math.PI * 2); ctx.fill();
                } else {
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
                    ctx.beginPath(); ctx.arc(gx, gy, 1.5, 0, Math.PI * 2); ctx.fill();
                }
            }
        }
    });

    // 8. Rich Layered Blooming Pastel Lotus Mural (P39, P40 - Spa Room)
    const texLotusMural = makeCanvasTex(1024, 512, (ctx, w, h) => {
        const grd = ctx.createLinearGradient(0, 0, w, h);
        grd.addColorStop(0, '#f5ede4');
        grd.addColorStop(0.5, '#f9f4ef');
        grd.addColorStop(1, '#ede3d7');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);

        function drawPad(cx, cy, rx, ry, rot, col) {
            ctx.save();
            ctx.translate(cx, cy); ctx.rotate(rot);
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
            for (let a = 0; a < Math.PI * 2; a += 0.65) {
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * rx * 0.85, Math.sin(a) * ry * 0.85); ctx.stroke();
            }
            ctx.restore();
        }
        function drawRichLotus(cx, cy, sc) {
            ctx.strokeStyle = '#3c5e56'; ctx.lineWidth = 6 * sc;
            ctx.beginPath(); ctx.moveTo(cx, cy + 165 * sc); ctx.quadraticCurveTo(cx - 12 * sc, cy + 80 * sc, cx, cy); ctx.stroke();
            const rings = [
                { count: 9, spread: 1.95, len: 125, wid: 36, c0: '#b8533e', c1: '#f0af92' },
                { count: 7, spread: 1.5, len: 104, wid: 32, c0: '#cf684e', c1: '#fbd0ba' },
                { count: 5, spread: 0.98, len: 86, wid: 26, c0: '#e2886f', c1: '#fff6f0' }
            ];
            rings.forEach(ring => {
                for (let i = 0; i < ring.count; i++) {
                    const a = -ring.spread / 2 + (i / (ring.count - 1)) * ring.spread;
                    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
                    ctx.shadowColor = 'rgba(90, 45, 35, 0.22)';
                    ctx.shadowBlur = 8;
                    const pGrd = ctx.createLinearGradient(0, 0, 0, -ring.len * sc);
                    pGrd.addColorStop(0, ring.c0);
                    pGrd.addColorStop(0.55, ring.c1);
                    pGrd.addColorStop(1, '#ffffff');
                    ctx.fillStyle = pGrd;
                    ctx.strokeStyle = 'rgba(155, 72, 55, 0.38)'; ctx.lineWidth = 1.6;
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.bezierCurveTo(-ring.wid * sc, -ring.len * 0.4 * sc, -ring.wid * 0.65 * sc, -ring.len * 0.85 * sc, 0, -ring.len * sc);
                    ctx.bezierCurveTo(ring.wid * 0.65 * sc, -ring.len * 0.85 * sc, ring.wid * sc, -ring.len * 0.4 * sc, 0, 0);
                    ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
                    ctx.restore();
                }
            });
            ctx.fillStyle = '#e8b04a';
            ctx.beginPath(); ctx.ellipse(cx, cy - 12 * sc, 20 * sc, 11 * sc, 0, 0, Math.PI * 2); ctx.fill();
        }
        drawPad(180, 420, 130, 78, -0.2, '#2d524c');
        drawPad(490, 435, 175, 98, 0.12, '#23443f');
        drawPad(810, 415, 135, 82, 0.25, '#356059');
        drawRichLotus(210, 315, 1.05);
        drawRichLotus(510, 255, 1.42);
        drawRichLotus(805, 300, 1.12);
    });

    // 9. Zebra Window Blinds (P03, P04, P09, P15 - richer warm mocha contrast)
    const texZebra = makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        for (let y = 0; y < h; y += 24) {
            ctx.fillStyle = 'rgba(152, 132, 112, 0.92)';
            ctx.fillRect(0, y, w, 14);
            ctx.fillStyle = 'rgba(255, 252, 248, 0.24)';
            ctx.fillRect(0, y + 14, w, 10);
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

    // 11A. Glossy Dark OLED Wall TV Display (Sleek architectural off/standby reflection matching 24-11 renders)
    const texTVGlossBlack = makeCanvasTex(512, 256, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#090d14');
        g.addColorStop(0.38, '#131b29');
        g.addColorStop(0.55, '#0b111c');
        g.addColorStop(1, '#05070c');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        // Subtle studio diagonal ambient sheen
        const sheen = ctx.createLinearGradient(0, 0, w * 0.7, h * 0.7);
        sheen.addColorStop(0, 'rgba(255,255,255,0.08)');
        sheen.addColorStop(0.45, 'rgba(255,255,255,0.02)');
        sheen.addColorStop(1, 'rgba(255,255,255,0.0)');
        ctx.fillStyle = sheen;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(w * 0.62, 0); ctx.lineTo(w * 0.25, h); ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
        // Faint standby dot at bottom right bezel
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(w - 18, h - 14, 2.5, 0, Math.PI * 2); ctx.fill();
    });

    // 11B. Modern Clinic macOS / Reception Desktop UI (For iMacs & Laptops)
    const texScreenMacOS = makeCanvasTex(1024, 512, (ctx, w, h) => {
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#0f293a');
        bg.addColorStop(0.5, '#134e4a');
        bg.addColorStop(1, '#1e293b');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        // Soft aura bokeh circles
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.beginPath(); ctx.arc(280, 180, 170, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(212, 163, 115, 0.12)';
        ctx.beginPath(); ctx.arc(760, 310, 200, 0, Math.PI * 2); ctx.fill();
        // Top macOS menu bar
        ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
        ctx.fillRect(0, 0, w, 28);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 14px Segoe UI, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('HANOI - LAO DENTAL HIS', 20, 19);
        ctx.textAlign = 'right';
        ctx.fillText('PAKSE CLINIC 24/11', w - 20, 19);
        // Glassmorphic schedule & 3D preview window cards
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.beginPath(); ctx.roundRect(72, 64, 540, 356, 16); ctx.fill();
        ctx.fillStyle = 'rgba(241, 245, 249, 0.94)';
        ctx.beginPath(); ctx.roundRect(638, 64, 314, 356, 16); ctx.fill();
        // Header strip inside main card
        ctx.fillStyle = '#0d7377';
        ctx.beginPath(); ctx.roundRect(96, 88, 220, 34, 8); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Segoe UI, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('LICH KHAM BENH NHAN', 112, 110);
        for (let r = 0; r < 5; r++) {
            const ry = 144 + r * 50;
            ctx.fillStyle = r % 2 === 0 ? '#f1f5f9' : '#e2e8f0';
            ctx.beginPath(); ctx.roundRect(96, ry, 492, 38, 8); ctx.fill();
            ctx.fillStyle = r === 1 ? '#10b981' : '#38bdf8';
            ctx.beginPath(); ctx.arc(118, ry + 19, 8, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#334155';
            ctx.fillRect(140, ry + 13, 190, 11);
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(360, ry + 13, 120, 11);
        }
        // Right card: analytics donuts & mini bars
        ctx.strokeStyle = '#0d7377'; ctx.lineWidth = 18;
        ctx.beginPath(); ctx.arc(795, 195, 62, -Math.PI / 2, Math.PI * 1.15); ctx.stroke();
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 18;
        ctx.beginPath(); ctx.arc(795, 195, 62, Math.PI * 1.15, Math.PI * 1.5); ctx.stroke();
        for (let b = 0; b < 4; b++) {
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(670, 295 + b * 26, 250, 14);
            ctx.fillStyle = '#0ea5e9';
            ctx.fillRect(670, 295 + b * 26, 130 + ((b * 37) % 100), 14);
        }
        // Bottom Dock
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath(); ctx.roundRect(312, 446, 400, 50, 16); ctx.fill();
        ['#38bdf8', '#10b981', '#f59e0b', '#ec4899', '#6366f1', '#14b8a6'].forEach((c, idx) => {
            ctx.fillStyle = c;
            ctx.beginPath(); ctx.roundRect(344 + idx * 58, 455, 34, 34, 8); ctx.fill();
        });
    });

    // 11C. Anatomically Accurate 3D Dental Arch & CBCT Monitor UI (Strictly for Dental Unit Chairside Monitors)
    const texScreenDentalArch = makeCanvasTex(1024, 512, (ctx, w, h) => {
        const bg = ctx.createRadialGradient(w * 0.36, h * 0.52, 40, w * 0.36, h * 0.52, 420);
        bg.addColorStop(0, '#0f2537');
        bg.addColorStop(1, '#060c14');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Subtle medical grid lines
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
        ctx.lineWidth = 1;
        for (let gx = 40; gx < 660; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 48); ctx.lineTo(gx, h - 32); ctx.stroke(); }
        for (let gy = 48; gy < h - 32; gy += 40) { ctx.beginPath(); ctx.moveTo(40, gy); ctx.lineTo(660, gy); ctx.stroke(); }

        // Helper to draw an anatomically shaped curved jaw arch (Maxillary Upper & Mandibular Lower)
        function drawDentalArch(cx, cy, rx, ry, isUpper) {
            // Soft pink translucent gingiva (gum ridge arc)
            ctx.save();
            ctx.strokeStyle = 'rgba(219, 112, 132, 0.36)';
            ctx.lineWidth = 42;
            ctx.lineCap = 'round';
            ctx.beginPath();
            if (isUpper) ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92);
            else ctx.ellipse(cx, cy, rx * 0.94, ry * 0.94, 0, Math.PI * 0.08, Math.PI * 0.92);
            ctx.stroke();

            // 14 anatomically differentiated teeth along horseshoe arch
            const count = 14;
            for (let i = 0; i < count; i++) {
                const u = i / (count - 1); // 0..1 from right molar to left molar
                const ang = isUpper
                    ? (Math.PI * 1.07 + u * Math.PI * 0.86)
                    : (Math.PI * 0.93 - u * Math.PI * 0.86);
                const radX = isUpper ? rx : rx * 0.94;
                const radY = isUpper ? ry : ry * 0.94;
                const tx = cx + Math.cos(ang) * radX;
                const ty = cy + Math.sin(ang) * radY;
                const distFromMid = Math.abs(u - 0.5) * 2; // 0 = central incisor, 1 = 2nd molar

                // Tooth size morphs smoothly from central incisors -> cuspids -> premolars -> wide molars
                const tw = 16 + distFromMid * 15;
                const th = isUpper ? (25 + (1 - distFromMid) * 6) : (23 + (1 - distFromMid) * 5);

                ctx.save();
                ctx.translate(tx, ty);
                ctx.rotate(ang + Math.PI / 2);

                // Root shading into gum
                ctx.fillStyle = 'rgba(226, 208, 178, 0.45)';
                ctx.beginPath();
                ctx.moveTo(-tw * 0.34, 0);
                ctx.lineTo(0, isUpper ? -th * 0.72 : -th * 0.65);
                ctx.lineTo(tw * 0.34, 0);
                ctx.closePath();
                ctx.fill();

                // Sculpted enamel crown gradient (warm pearly ivory -> translucent incisal edge)
                const enamel = ctx.createLinearGradient(0, -th * 0.4, 0, th * 0.5);
                enamel.addColorStop(0, '#fdfbf7');
                enamel.addColorStop(0.75, '#f1eadc');
                enamel.addColorStop(1, '#dbe6f2');
                ctx.fillStyle = enamel;
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.roundRect(-tw * 0.46, -th * 0.32, tw * 0.92, th * 0.82, [tw * 0.38, tw * 0.38, tw * 0.28, tw * 0.28]);
                ctx.fill();
                ctx.stroke();

                // Highlight titanium implant screw indicator on lower right first molar (#46)
                if (!isUpper && i === 2) {
                    ctx.strokeStyle = '#38bdf8';
                    ctx.lineWidth = 2.4;
                    ctx.strokeRect(-tw * 0.46, -th * 0.32, tw * 0.92, th * 0.82);
                    ctx.fillStyle = '#38bdf8';
                    ctx.fillRect(-3.5, -th * 0.55, 7, 14);
                }
                ctx.restore();
            }
            ctx.restore();
        }

        // Upper & Lower Anatomical Arches arranged cleanly as a 3D panoramic occlusion view
        drawDentalArch(340, 238, 198, 108, true);
        drawDentalArch(340, 294, 190, 102, false);

        // Clean Cyan CAD Overlay & Header
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 20px Segoe UI, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('3D INTRAORAL SCAN • IMPLANT PLAN', 42, 42);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
        ctx.lineWidth = 2;
        ctx.strokeRect(24, 18, w - 48, h - 36);

        // Right Diagnostics Side Panel
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath(); ctx.roundRect(685, 58, 292, 405, 14); ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 16px Segoe UI, sans-serif';
        ctx.fillText('CBCT DENSITY & FIT', 710, 96);
        ['ARCH FIT: 99.2%', 'BONE DENSITY: D2', 'IMPLANT: #46 Ø4.1', 'OCCLUSION: BALANCED'].forEach((label, idx) => {
            const y = 135 + idx * 72;
            ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
            ctx.beginPath(); ctx.roundRect(710, y, 242, 52, 8); ctx.fill();
            ctx.fillStyle = '#7dd3fc';
            ctx.font = 'bold 15px Segoe UI, sans-serif';
            ctx.fillText(label, 726, y + 31);
        });
    });

    // 11D. Subtle Radial Ceiling Light Glow Halo (Reinforces multi-fixture architectural lighting)
    const texLightHalo = makeCanvasTex(128, 128, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(255, 248, 225, 0.88)');
        g.addColorStop(0.35, 'rgba(255, 242, 200, 0.35)');
        g.addColorStop(1, 'rgba(255, 242, 200, 0.0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
    });

    // 12. Geometric Frosted Diamond-Lattice Privacy Band on Glass Partitions (P03, P10, P24)
    const texGlassFrostBand = makeCanvasTex(512, 512, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
        ctx.fillRect(0, 178, w, 142);
        // Subtle geometric diamond trellis pattern inside frosted band
        ctx.strokeStyle = 'rgba(210, 222, 232, 0.55)';
        ctx.lineWidth = 2;
        for (let d = -h; d < w + h; d += 32) {
            ctx.beginPath(); ctx.moveTo(d, 178); ctx.lineTo(d + 142, 320); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(d + 142, 178); ctx.lineTo(d, 320); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.fillRect(0, 158, w, 10);
        ctx.fillRect(0, 330, w, 10);
    });

    // 13. Signage plaque generator (High-DPI 1024x160 + Auto-fit padding so NO text ever clips!)
    function makeSignMat(text, bg = '#c89b72', fg = '#ffffff') {
        const isTransparent = (bg === 'rgba(0,0,0,0)' || bg === 'transparent');
        const tex = makeCanvasTex(1024, 160, (ctx, w, h) => {
            ctx.clearRect(0, 0, w, h);
            if (!isTransparent) {
                ctx.fillStyle = bg;
                ctx.beginPath();
                ctx.moveTo(64, 18); ctx.lineTo(w - 22, 18); ctx.lineTo(w - 64, h - 18); ctx.lineTo(22, h - 18);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = 'rgba(255, 240, 210, 0.65)';
                ctx.lineWidth = 4;
                ctx.stroke();
            }
            ctx.fillStyle = fg;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            let fontSize = isTransparent ? 62 : 56;
            const maxW = isTransparent ? w - 80 : w - 170;
            do {
                ctx.font = `bold ${fontSize}px Segoe UI, sans-serif`;
                fontSize -= 2;
            } while (ctx.measureText(text).width > maxW && fontSize > 22);
            ctx.fillText(text, w / 2, h / 2 + 2);
        });
        return new THREE.MeshStandardMaterial({
            map: tex,
            transparent: true,
            alphaTest: 0.08,
            roughness: 0.35,
            metalness: isTransparent ? 0.35 : 0.12,
            side: THREE.FrontSide
        });
    }

    // 14. Framed Beauty Portrait Generator (Refined studio portrait + slim gold/champagne frame)
    function makePortraitMat(bgHex, accentHex) {
        const tex = makeCanvasTex(256, 360, (ctx, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, bgHex);
            bg.addColorStop(1, '#ffffff');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);
            // Soft hair drape behind shoulders
            ctx.fillStyle = accentHex;
            ctx.beginPath(); ctx.ellipse(128, 138, 66, 92, 0, 0, Math.PI * 2); ctx.fill();
            // Neck & shoulders
            ctx.fillStyle = '#e5bea6';
            ctx.fillRect(108, 185, 40, 48);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.ellipse(128, 325, 102, 100, 0, Math.PI, Math.PI * 2); ctx.fill();
            // Face
            const skin = ctx.createRadialGradient(120, 120, 12, 128, 132, 65);
            skin.addColorStop(0, '#fae3d4');
            skin.addColorStop(1, '#e2b89f');
            ctx.fillStyle = skin;
            ctx.beginPath(); ctx.ellipse(128, 132, 48, 62, 0, 0, Math.PI * 2); ctx.fill();
            // Bangs & hairline
            ctx.fillStyle = accentHex;
            ctx.beginPath(); ctx.arc(128, 114, 50, Math.PI, Math.PI * 2); ctx.fill();
            // Subtle eyebrows & eyes
            ctx.fillStyle = '#3b271c';
            ctx.beginPath(); ctx.ellipse(110, 122, 6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(146, 122, 6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
            // Bright radiant smile
            ctx.fillStyle = '#c85a62';
            ctx.beginPath(); ctx.ellipse(128, 160, 19, 8.5, 0, 0, Math.PI); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.ellipse(128, 159, 15, 5.5, 0, 0, Math.PI); ctx.fill();
            // Gallery frame trim
            ctx.strokeStyle = '#d1a858';
            ctx.lineWidth = 8;
            ctx.strokeRect(4, 4, w - 8, h - 8);
        });
        return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 });
    }

    // 15. Detailed Dental & Sterilization Medical Wall Chart (P10, P19, P24, P28, P31, P35)
    const texBlueChart = makeCanvasTex(256, 320, (ctx, w, h) => {
        ctx.fillStyle = '#0369a1';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 4;
        ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.roundRect(16, 14, w - 32, 30, 6); ctx.fill();
        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 13px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CLINICAL STANDARD', w / 2, 34);
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 2; c++) {
                const bx = 18 + c * 114, by = 58 + r * 82;
                ctx.fillStyle = '#f8fafc';
                ctx.beginPath(); ctx.roundRect(bx, by, 102, 70, 6); ctx.fill();
                // Micro medical icon + clean diagram lines inside card
                ctx.fillStyle = (r + c) % 2 === 0 ? '#0ea5e9' : '#14b8a6';
                ctx.beginPath(); ctx.arc(bx + 24, by + 26, 12, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#94a3b8';
                ctx.fillRect(bx + 44, by + 18, 48, 6);
                ctx.fillRect(bx + 44, by + 30, 38, 6);
                ctx.fillStyle = '#cbd5e1';
                ctx.fillRect(bx + 12, by + 48, 78, 5);
                ctx.fillRect(bx + 12, by + 57, 62, 5);
            }
        }
    });

    // 16. Lead Door Radiation Hazard Warning Sticker (P18)
    const texXRaySticker = makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 18); ctx.fill();
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 10;
        ctx.stroke();
        // Radiation Trefoil
        const cx = 128, cy = 112;
        ctx.fillStyle = '#18181b';
        [0, 120, 240].forEach(deg => {
            const rad = (deg * Math.PI) / 180;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, 62, rad - 0.52, rad + 0.52);
            ctx.closePath();
            ctx.fill();
        });
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#18181b';
        ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 34px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('X - RAY', 128, 222);
    });

    // 17. Translucent Gold-Veined White Onyx Slab (Seamless Wrap for Counter Arc & Wall Panel P02, P06)
    const texMarbleOnyxGold = makeCanvasTex(512, 256, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#f3ede3');
        g.addColorStop(0.5, '#fcf8f1');
        g.addColorStop(1, '#e6d4b7');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(182, 134, 68, 0.36)';
        ctx.lineWidth = 4.5;
        for (let i = 0; i < 6; i++) {
            ctx.beginPath();
            ctx.moveTo(i * 95, 0);
            ctx.bezierCurveTo(i * 95 + 60, 85, i * 95 - 40, 175, i * 95 + 50, h);
            ctx.stroke();
        }
    }, 0.38, 0.38);

    // 18. Modern Striped Grey-Cream Duvet & Botanical Art Grid (P44, P45, P46)
    const texStripedDuvet = makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#dfd8ce';
        ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 36) {
            ctx.fillStyle = '#a49b91';
            ctx.fillRect(0, y, w, 12);
            ctx.fillStyle = '#f3eee8';
            ctx.fillRect(0, y + 12, w, 10);
        }
    }, 2, 2);

    const texBotanicalMini = makeCanvasTex(192, 256, (ctx, w, h) => {
        ctx.fillStyle = '#d4b48c';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#f9f6f1';
        ctx.fillRect(10, 10, w - 20, h - 20);
        ctx.strokeStyle = '#6f8266';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(w / 2, h - 38); ctx.quadraticCurveTo(w * 0.45, h / 2, w * 0.55, 48); ctx.stroke();
        ctx.fillStyle = '#7b9470';
        for (let i = 0; i < 6; i++) {
            const ly = 65 + i * 24;
            const side = i % 2 === 0 ? -1 : 1;
            ctx.beginPath(); ctx.ellipse(w / 2 + side * 22, ly, 20, 9, side * 0.5, 0, Math.PI * 2); ctx.fill();
        }
    });

    // Soft Radial Contact Shadow Decal Texture (Grounds every chair/desk/sofa on floor!)
    const texContactShadow = makeCanvasTex(128, 128, (ctx, w, h) => {
        const grd = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
        grd.addColorStop(0, 'rgba(15, 23, 42, 0.32)');
        grd.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
        grd.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
    });

    // Subtle Surface Grain Bump Texture for Leather & Plaster
    const texGrainBump = makeCanvasTex(128, 128, (ctx, w, h) => {
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 1200; i++) {
            const v = 115 + ((i * 73) % 30);
            ctx.fillStyle = `rgb(${v},${v},${v})`;
            ctx.fillRect((i * 37) % w, (i * 53) % h, 2, 2);
        }
    }, 6, 6);

    // Panoramic Sunlit Sky & City Skyline Backdrop outside Windows
    const texPanoramaCity = makeCanvasTex(1024, 256, (ctx, w, h) => {
        const grd = ctx.createLinearGradient(0, 0, 0, h);
        grd.addColorStop(0, '#6aa6d8');
        grd.addColorStop(0.55, '#cfe7fa');
        grd.addColorStop(0.76, '#eef6fc');
        grd.addColorStop(1, '#a9b5a6');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
        // Distant misty city silhouette buildings & trees
        for (let bx = 0; bx < w; bx += 28) {
            const bh = 24 + ((bx * 17) % 52);
            ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
            ctx.fillRect(bx, h * 0.78 - bh, 22, bh);
        }
        ctx.fillStyle = '#6f8f6b';
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
    });

    // Exact sRGB -> Linear color converter so PBR hex colors render true to 24-11 Corona/D5 tones under ACES!
    const cSRGB = (hex) => new THREE.Color(hex).convertSRGBToLinear();

    // Material Library (Exact 24-11 Caramel/Onyx/Sage/Marble Contrast + Distinct Glass, Cut Caps & Edge Lines)
    const MAT = {
        wallWhite: new THREE.MeshStandardMaterial({ color: cSRGB(0xe2dbd0), roughness: 0.88, metalness: 0.02, envMapIntensity: 0.25 }),
        wallCutCap: new THREE.MeshStandardMaterial({ color: cSRGB(0x525d6e), roughness: 0.72, metalness: 0.05, envMapIntensity: 0.2 }),
        seamGroove: new THREE.MeshStandardMaterial({ color: cSRGB(0x9a8f82), roughness: 0.75, metalness: 0.05, envMapIntensity: 0.2 }),
        wallCream: new THREE.MeshStandardMaterial({ color: cSRGB(0xe8d0ae), roughness: 0.82, metalness: 0.02, envMapIntensity: 0.30 }),
        wallPeach: new THREE.MeshStandardMaterial({ color: cSRGB(0xd89666), roughness: 0.58, metalness: 0.05, envMapIntensity: 0.38 }),
        wallArchTan: new THREE.MeshStandardMaterial({ color: cSRGB(0xad7148), roughness: 0.64, metalness: 0.04, envMapIntensity: 0.36 }),
        skirtingTrim: new THREE.MeshStandardMaterial({ color: cSRGB(0xc4a483), roughness: 0.55, metalness: 0.06, envMapIntensity: 0.35 }),
        ceilingDown: new THREE.MeshStandardMaterial({ color: cSRGB(0xf3efe8), roughness: 0.90, side: THREE.DoubleSide, envMapIntensity: 0.25 }),
        floorT1: new THREE.MeshStandardMaterial({ map: texFloorT1, bumpMap: texFloorT1, bumpScale: 0.010, roughness: 0.12, metalness: 0.16, envMapIntensity: 0.85 }),
        floorT2: new THREE.MeshStandardMaterial({ map: texFloorT2, bumpMap: texFloorT2, bumpScale: 0.008, roughness: 0.16, metalness: 0.12, envMapIntensity: 0.72 }),
        terracotta: new THREE.MeshStandardMaterial({ map: texTerracotta, bumpMap: texTerracotta, bumpScale: 0.016, roughness: 0.74, envMapIntensity: 0.3 }),
        fishScale: new THREE.MeshStandardMaterial({ map: texFishScale, bumpMap: texFishScale, bumpScale: 0.02, roughness: 0.16, metalness: 0.20, envMapIntensity: 0.80 }),
        gold: new THREE.MeshStandardMaterial({ color: cSRGB(0xd4a64a), roughness: 0.18, metalness: 0.92, envMapIntensity: 1.35 }),
        champagneGlass: new THREE.MeshStandardMaterial({ color: cSRGB(0xba8952), roughness: 0.08, metalness: 0.88, envMapIntensity: 1.5 }),
        chrome: new THREE.MeshStandardMaterial({ color: cSRGB(0xdde4ec), roughness: 0.10, metalness: 0.95, envMapIntensity: 1.45 }),
        darkWalnut: new THREE.MeshStandardMaterial({ color: cSRGB(0x362014), roughness: 0.54, metalness: 0.06, envMapIntensity: 0.42 }),
        warmWood: new THREE.MeshStandardMaterial({ color: cSRGB(0x945e36), roughness: 0.56, metalness: 0.05, envMapIntensity: 0.42 }),
        whiteWood: new THREE.MeshStandardMaterial({ color: cSRGB(0xebe5dc), roughness: 0.55, metalness: 0.05, envMapIntensity: 0.38 }),
        windowFrame: new THREE.MeshStandardMaterial({ color: cSRGB(0xc4bbb0), roughness: 0.45, metalness: 0.12, envMapIntensity: 0.48 }),
        windowMullion: new THREE.MeshStandardMaterial({ color: cSRGB(0xf4f1eb), roughness: 0.35, metalness: 0.10, envMapIntensity: 0.45 }),
        windowGasket: new THREE.MeshStandardMaterial({ color: cSRGB(0x232830), roughness: 0.65, metalness: 0.08 }),
        windowGlass: new THREE.MeshStandardMaterial({ color: cSRGB(0x7eb6dc), transparent: true, opacity: 0.34, roughness: 0.04, metalness: 0.42, envMapIntensity: 1.85, side: THREE.DoubleSide, depthWrite: false }),
        edgeLineMat: new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.18 }),
        flutedCream: new THREE.MeshStandardMaterial({ map: texFluted, bumpMap: texFluted, bumpScale: 0.03, roughness: 0.70, envMapIntensity: 0.35 }),
        flutedWalnut: new THREE.MeshStandardMaterial({ map: texFlutedWalnut, bumpMap: texFlutedWalnut, bumpScale: 0.03, roughness: 0.60, envMapIntensity: 0.42 }),
        glassClear: new THREE.MeshStandardMaterial({ color: cSRGB(0x94c9eb), transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.28, envMapIntensity: 1.65, depthWrite: false }),
        glassFrostBand: new THREE.MeshStandardMaterial({ map: texGlassFrostBand, transparent: true, opacity: 0.84, roughness: 0.34, metalness: 0.08, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 0.5 }),
        glassFrosted: new THREE.MeshStandardMaterial({ color: cSRGB(0xdce6f0), transparent: true, opacity: 0.68, roughness: 0.48, metalness: 0.06, envMapIntensity: 0.4 }),
        leatherTan: new THREE.MeshStandardMaterial({ color: cSRGB(0xb5764c), bumpMap: texGrainBump, bumpScale: 0.010, roughness: 0.36, metalness: 0.05, envMapIntensity: 0.50 }),
        leatherDark: new THREE.MeshStandardMaterial({ color: cSRGB(0x6b442b), bumpMap: texGrainBump, bumpScale: 0.010, roughness: 0.42, metalness: 0.05, envMapIntensity: 0.45 }),
        fabricCream: new THREE.MeshStandardMaterial({ color: cSRGB(0xebe1d3), bumpMap: texGrainBump, bumpScale: 0.012, roughness: 0.84, metalness: 0.02, envMapIntensity: 0.3 }),
        fabricTaupe: new THREE.MeshStandardMaterial({ color: cSRGB(0xb38e6d), bumpMap: texGrainBump, bumpScale: 0.012, roughness: 0.76, envMapIntensity: 0.3 }),
        fabricPastelMint: new THREE.MeshStandardMaterial({ color: cSRGB(0x7fc4bd), roughness: 0.78, envMapIntensity: 0.3 }),
        fabricNavy: new THREE.MeshStandardMaterial({ color: cSRGB(0x163156), roughness: 0.78, envMapIntensity: 0.3 }),
        dentalWhite: new THREE.MeshStandardMaterial({ color: cSRGB(0xf4f3ef), roughness: 0.22, metalness: 0.12, envMapIntensity: 0.55 }),
        marbleWhite: new THREE.MeshStandardMaterial({ color: cSRGB(0xede7dd), roughness: 0.20, metalness: 0.08, envMapIntensity: 0.52 }),
        marbleOnyxGold: new THREE.MeshStandardMaterial({ map: texMarbleOnyxGold, bumpMap: texMarbleOnyxGold, bumpScale: 0.004, roughness: 0.16, metalness: 0.10, envMapIntensity: 0.68 }),
        marbleBlack: new THREE.MeshStandardMaterial({ color: cSRGB(0x202429), roughness: 0.26, metalness: 0.20, envMapIntensity: 0.62 }),
        marbleBrown: new THREE.MeshStandardMaterial({ color: cSRGB(0x9b775b), roughness: 0.28, metalness: 0.10, envMapIntensity: 0.45 }),
        spaLinen: new THREE.MeshStandardMaterial({ color: cSRGB(0xc9bfb3), bumpMap: texGrainBump, bumpScale: 0.01, roughness: 0.84, envMapIntensity: 0.3 }),
        stripedDuvet: new THREE.MeshStandardMaterial({ map: texStripedDuvet, bumpMap: texGrainBump, bumpScale: 0.01, roughness: 0.82, envMapIntensity: 0.28 }),
        botanicalMini: new THREE.MeshStandardMaterial({ map: texBotanicalMini, roughness: 0.4 }),
        xraySticker: new THREE.MeshStandardMaterial({ map: texXRaySticker, roughness: 0.32 }),
        stainlessLead: new THREE.MeshStandardMaterial({ color: cSRGB(0x8e9aa6), roughness: 0.28, metalness: 0.78, envMapIntensity: 0.95 }),
        logoWall: new THREE.MeshStandardMaterial({ map: texLogoWall, emissive: 0xfff5e0, emissiveMap: texLogoWall, emissiveIntensity: 0.25, roughness: 0.35, envMapIntensity: 0.4 }),
        skyPanel: new THREE.MeshStandardMaterial({ map: texSky, emissive: 0xdbeafe, emissiveMap: texSky, emissiveIntensity: 0.45, roughness: 0.25, envMapIntensity: 0.3 }),
        worldMapWall: new THREE.MeshStandardMaterial({ map: texWorldMap, emissive: 0xffe4c4, emissiveMap: texWorldMap, emissiveIntensity: 0.14, roughness: 0.45, envMapIntensity: 0.3 }),
        lotusMural: new THREE.MeshStandardMaterial({ map: texLotusMural, roughness: 0.75, envMapIntensity: 0.3 }),
        zebraBlind: new THREE.MeshStandardMaterial({ map: texZebra, transparent: true, opacity: 0.92, side: THREE.DoubleSide, envMapIntensity: 0.2 }),
        tvGlossBlack: new THREE.MeshStandardMaterial({ map: texTVGlossBlack, roughness: 0.08, metalness: 0.45, envMapIntensity: 1.15 }),
        screenMacOS: new THREE.MeshStandardMaterial({ map: texScreenMacOS, emissive: 0x0f172a, emissiveMap: texScreenMacOS, emissiveIntensity: 0.55, roughness: 0.16, envMapIntensity: 0.7 }),
        screenDentalArch: new THREE.MeshStandardMaterial({ map: texScreenDentalArch, emissive: 0x0b2538, emissiveMap: texScreenDentalArch, emissiveIntensity: 0.55, roughness: 0.16, envMapIntensity: 0.7 }),
        screen: new THREE.MeshStandardMaterial({ map: texScreenDentalArch, emissive: 0x0b2538, emissiveMap: texScreenDentalArch, emissiveIntensity: 0.5, roughness: 0.18, envMapIntensity: 0.7 }),
        lightHalo: new THREE.MeshBasicMaterial({ map: texLightHalo, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }),
        blueChart: new THREE.MeshStandardMaterial({ map: texBlueChart, roughness: 0.4, envMapIntensity: 0.3 }),
        contactShadow: new THREE.MeshBasicMaterial({ map: texContactShadow, transparent: true, depthWrite: false }),
        panoramaCity: new THREE.MeshBasicMaterial({ map: texPanoramaCity, side: THREE.BackSide }),
        coveWarm: new THREE.MeshBasicMaterial({ color: 0xfde08d }),
        coveCool: new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }),
        downlightLED: new THREE.MeshBasicMaterial({ color: 0xffffff }),
        uvBlue: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
        uvPurple: new THREE.MeshBasicMaterial({ color: 0xc084fc }),
        redBeacon: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
        plantGreen: new THREE.MeshStandardMaterial({ color: cSRGB(0x2f6835), roughness: 0.72, envMapIntensity: 0.3 }),
        rugGrey: new THREE.MeshStandardMaterial({ color: cSRGB(0x8e959f), roughness: 0.94, envMapIntensity: 0.2 }),
        makeSignMat,
        makePortraitMat
    };

    return MAT;
}
