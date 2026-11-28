import os
from playwright.sync_api import sync_playwright

out_dir = r"C:\Users\Admin\.gemini\antigravity\scratch\verify_3d"
os.makedirs(out_dir, exist_ok=True)
html_url = "file:///C:/Users/Admin/Desktop/DU_AN_NHA_KHOA_PAKSE/06_Xem_Mo_Hinh_3D_Truc_Tiep.html"

errors = []
logs = []

def render_snap(page, filename):
    page.evaluate("renderSceneFrame();")
    page.wait_for_timeout(200)
    page.screenshot(path=os.path.join(out_dir, filename), timeout=90000, animations="disabled")

with sync_playwright() as p:
    browser = p.chromium.launch(
        channel="chrome",
        headless=True,
        args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"]
    )
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.on("pageerror", lambda exc: errors.append(f"PAGEERROR: {exc}"))
    page.on("console", lambda msg: logs.append(f"{msg.type}: {msg.text}") if msg.type == "error" else None)

    page.goto(html_url, wait_until="domcontentloaded", timeout=60000)
    page.wait_for_timeout(800)
    # Pause continuous loop while capturing discrete views on SwiftShader CPU
    page.evaluate("window._pauseRenderLoop = true;")

    buf_2x = page.evaluate("(() => { const gl = renderer.getContext(); return { w: gl.drawingBufferWidth, h: gl.drawingBufferHeight, resMode, shadowRes: sunLight.shadow.mapSize.x, edgeT1: edgeGroupT1.children.length, edgeT2: edgeGroupT2.children.length }; })()")
    print("Default Desktop Buffer Info:", buf_2x)

    # 1. Overview
    render_snap(page, "01_overview.png")

    # 2. Floor 1 Top-Down (P01 match)
    page.evaluate("setViewMode('f1'); camera.position.set(0, 26, 0.01); controls.target.set(0, 0, 0); controls.update();")
    render_snap(page, "02_f1_topdown.png")

    # 3. Floor 2 Top-Down (P21 match)
    page.evaluate("setViewMode('f2'); camera.position.set(0, 29, 0.01); controls.target.set(0, 3.4, 0); controls.update();")
    render_snap(page, "03_f2_topdown.png")

    # 4. Lobby Interior Close-Up (Counter Shield + DENTAL CLINIC + Vase + Logo Wall + Chandelier)
    page.evaluate("""() => {
        setViewMode('f1');
        ceilingMode = 'show';
        toggleAllDoors();
        interactiveDoors.forEach(d => { d.currentT = 1.0; if(d.mode==='swing') d.pivot.rotation.y = d.openAngle; else d.pivot.position.x = d.slideDist; });
        renderer.shadowMap.needsUpdate = true;
        camera.position.set(-8.9, 1.85, -3.5);
        controls.target.set(-6.0, 1.35, 3.2);
        controls.update();
    }""")
    render_snap(page, "04_lobby_interior.png")

    # 5. RHM T2 Interior (Warm peach arch WITHOUT floor stripe + sleek OLED TV + Curved Dental Lamp + Arch Monitor)
    page.evaluate("setViewMode('f2'); camera.position.set(-6.6, 5.2, 1.35); controls.target.set(-7.6, 4.5, 3.2); controls.update();")
    render_snap(page, "05_rhm_t2_interior.png")

    # 6. Clinic T1 Wave Wall & Dental Chair (Full unclipped wave text + curved lamp + dental arch monitor)
    page.evaluate("setViewMode('f1'); camera.position.set(0.6, 1.85, -4.45); controls.target.set(2.5, 1.35, -1.2); controls.update();")
    render_snap(page, "06_clinic_t1_wave.png")

    # 7. Consult Room T1 (Curved Glass, TƯ VẤN NHA KHOA plaque, iMac macOS UI, Sleek TV, Bookcase)
    page.evaluate("setViewMode('f1'); camera.position.set(-3.1, 1.85, 2.2); controls.target.set(-1.5, 1.35, 3.8); controls.update();")
    render_snap(page, "07_consult_t1.png")

    # 8. Meeting Room T1 + CT Cone Beam (World Map Arch without floor bar & full crisp dotted map)
    page.evaluate("setViewMode('f1'); camera.position.set(5.45, 1.9, 1.45); controls.target.set(7.15, 1.35, 4.9); controls.update();")
    render_snap(page, "08_ct_cone_beam.png")

    # 9. Dental Arch Monitor Close-Up (Anatomical Upper+Lower Jaws on Chairside Monitor + Tilted Handpieces)
    page.evaluate("setViewMode('f1'); camera.position.set(2.2, 1.55, -2.05); controls.target.set(2.9, 1.25, -3.1); controls.update();")
    render_snap(page, "09_dental_unit_closeup.png")

    # 10. Night Mode Lobby (Glowing coves, sky panel, chandelier, Bloom + SSAO)
    page.evaluate("setViewMode('f1'); toggleLightingMode(); camera.position.set(-8.8, 2.0, -3.8); controls.target.set(-6.0, 1.45, 2.8); controls.update();")
    render_snap(page, "10_lobby_night.png")

    # 11. Sterilization & Implant T2 (Solid double-door signs + Unclipped Implant slogan + 6-petal lamp + UV glow)
    page.evaluate("setViewMode('f2'); toggleLightingMode(); camera.position.set(6.2, 5.2, 1.4); controls.target.set(7.9, 4.6, 3.8); controls.update();")
    render_snap(page, "11_implant_t2.png")

    # 12. Aesthetics + Spa + Studio Lounge T2
    page.evaluate("setViewMode('f2'); camera.position.set(-0.6, 5.1, -1.2); controls.target.set(-3.5, 4.5, -3.2); controls.update();")
    render_snap(page, "12_spa_lotus.png")
    page.evaluate("setViewMode('f2'); camera.position.set(0.5, 5.2, -1.25); controls.target.set(2.8, 4.5, -3.2); controls.update();")
    render_snap(page, "13_studio_lounge.png")
    page.evaluate("setViewMode('f2'); camera.position.set(-5.6, 5.2, -1.25); controls.target.set(-7.6, 4.5, -3.2); controls.update();")
    render_snap(page, "14_aesthetic_t2.png")
    page.evaluate("setViewMode('f2'); camera.position.set(-2.3, 5.15, -0.2); controls.target.set(0.0, 5.1, 1.2); controls.update();")
    render_snap(page, "15_steril_and_doors.png")
    page.evaluate("setViewMode('f1'); camera.position.set(5.4, 2.0, -1.6); controls.target.set(8.6, 1.2, -3.1); controls.update();")
    render_snap(page, "16_meeting_t1.png")
    page.evaluate("setViewMode('f1'); camera.position.set(6.5, 1.8, -0.65); controls.target.set(7.4, 1.4, 1.0); controls.update();")
    render_snap(page, "17_xray_corridor.png")
    page.evaluate("setViewMode('f2'); camera.position.set(9.4, 5.1, -1.6); controls.target.set(7.0, 4.4, -3.9); controls.update();")
    render_snap(page, "18_recovery_t2.png")
    page.evaluate("setViewMode('f1'); camera.position.set(0.35, 1.55, 2.4); controls.target.set(1.9, 1.35, 3.3); controls.update();")
    render_snap(page, "19_stair_fishscale_cubbies.png")
    page.evaluate("setViewMode('f1'); camera.position.set(0.85, 1.55, -0.65); controls.target.set(1.5, 1.25, 0.75); controls.update();")
    render_snap(page, "21_stair_fishscale_vanity.png")
    page.evaluate("setViewMode('f1'); camera.position.set(6.55, 1.5, -0.35); controls.target.set(6.7, 1.45, 1.05); controls.update();")
    render_snap(page, "20_xray_door_closeup.png")

    # 22. Aesthetic T2 Punched Casement Windows + Solid-Wall Artwork Clearance Check
    page.evaluate("setViewMode('f2'); ceilingMode = 'smart'; camera.position.set(-7.3, 5.05, -2.05); controls.target.set(-9.1, 4.75, -4.15); controls.update();")
    render_snap(page, "22_aesthetic_windows_clear.png")

    # 23. 2.5x (~4K Max SSAA + 4096 Shadow + AMD CAS) Sculpted Dental Unit Close-Up
    page.evaluate("""() => {
        setResolutionMode('2.5x');
        setViewMode('f1');
        camera.position.set(1.55, 1.38, -2.15);
        controls.target.set(2.70, 1.02, -3.15);
        controls.update();
    }""")
    buf_25x = page.evaluate("(() => { const gl = renderer.getContext(); return { w: gl.drawingBufferWidth, h: gl.drawingBufferHeight, resMode, shadowRes: sunLight.shadow.mapSize.x }; })()")
    print("2.5x 4K Max Buffer Info:", buf_25x)
    render_snap(page, "23_4k_25x_dental_chair.png")

    # Reset back to 2.0x before export check & verify edge toggle
    page.evaluate("setResolutionMode('2.0x'); toggleEdges(); renderSceneFrame(); toggleEdges();")

    # 9. Verify OBJ Export & GLTF Export cleanly
    obj_text = page.evaluate("""() => {
        const exp = new THREE.OBJExporter();
        return exp.parse(floor1Group) + "\\n" + exp.parse(floor2Group);
    }""")
    gltf_text = page.evaluate("""() => new Promise(resolve => {
        const exp = new THREE.GLTFExporter();
        const g = new THREE.Group();
        g.add(floor1Group);
        g.add(floor2Group);
        exp.parse(g, (res) => {
            scene.add(floor1Group);
            scene.add(floor2Group);
            resolve(JSON.stringify(res));
        }, { binary: false });
    })""")

    obj_out = r"C:\Users\Admin\Desktop\DU_AN_NHA_KHOA_PAKSE\06_MO_HINH_3D_24_11\nha_khoa_pakse_24_11.obj"
    gltf_out = r"C:\Users\Admin\Desktop\DU_AN_NHA_KHOA_PAKSE\06_MO_HINH_3D_24_11\nha_khoa_pakse_24_11.gltf"
    with open(obj_out, "w", encoding="utf-8") as f:
        f.write("# Nha Khoa Ha Noi - Lao (Pakse 24-11 Ultra-Detailed)\n" + obj_text)
    with open(gltf_out, "w", encoding="utf-8") as f:
        f.write(gltf_text)
    print(f"OBJ Export OK: {len(obj_text)} bytes | GLTF Export OK: {len(gltf_text)} bytes")

    # Mobile responsive check (390x844, smooth 1.0x default)
    mob_ctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    mob_page = mob_ctx.new_page()
    mob_page.on("pageerror", lambda exc: errors.append(f"MOBILE_PAGEERROR: {exc}"))
    mob_page.on("console", lambda msg: logs.append(f"MOBILE_{msg.type}: {msg.text}") if msg.type == "error" else None)
    mob_page.goto(html_url, wait_until="domcontentloaded", timeout=60000)
    mob_page.wait_for_timeout(700)
    mob_info = mob_page.evaluate("({ isMobileDevice, qualityMode, resMode, hasResBtn: !!document.getElementById('btn-res'), hasEdgeBtn: !!document.getElementById('btn-edges') })")
    print("Mobile Check:", mob_info)
    mob_page.screenshot(path=os.path.join(out_dir, "24_mobile_check.png"), timeout=90000, animations="disabled")
    mob_ctx.close()

    browser.close()

print("Errors:", errors)
print("Console errors:", logs)
