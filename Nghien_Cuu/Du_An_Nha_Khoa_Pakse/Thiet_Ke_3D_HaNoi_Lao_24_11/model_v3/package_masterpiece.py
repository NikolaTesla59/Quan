import os

scratch_v3 = r"C:\Users\Admin\.gemini\antigravity\scratch\model_v3"
dest_root = r"C:\Users\Admin\Desktop\DU_AN_NHA_KHOA_PAKSE"
dest_folder = os.path.join(dest_root, "06_MO_HINH_3D_24_11")
os.makedirs(dest_folder, exist_ok=True)

modules = [
    "textures_materials.js",
    "arch_builders.js",
    "furniture_builders.js",
    "furniture_details_extra.js",
    "floor1_scene.js",
    "floor2_scene.js",
    "app_controller.js",
]

js_bundle = []
for m in modules:
    with open(os.path.join(scratch_v3, m), "r", encoding="utf-8") as f:
        js_bundle.append(f.read())
combined_js = "\n\n".join(js_bundle)

def build_html(lib_prefix: str) -> str:
    return f"""<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <meta property="og:title" content="Mô Hình 3D Nha Khoa Quốc Tế Hà Nội - Lào (Pakse 24-11)">
    <meta property="og:description" content="Tham quan trực tiếp kiến trúc 3D 2 tầng, 12 khu chức năng và đóng mở 17 cánh cửa tương tác trên PC & Điện thoại.">
    <title>Mô Hình 3D Phục Dựng Chuẩn 24-11: Nha Khoa Quốc Tế Hà Nội - Lào (Pakse)</title>
    <script src="{lib_prefix}three.min.js"></script>
    <script src="{lib_prefix}OrbitControls.js"></script>
    <script src="{lib_prefix}OBJExporter.js"></script>
    <script src="{lib_prefix}GLTFExporter.js"></script>
    <script src="{lib_prefix}SimplexNoise.js"></script>
    <script src="{lib_prefix}CopyShader.js"></script>
    <script src="{lib_prefix}LuminosityHighPassShader.js"></script>
    <script src="{lib_prefix}FXAAShader.js"></script>
    <script src="{lib_prefix}SSAOShader.js"></script>
    <script src="{lib_prefix}EffectComposer.js"></script>
    <script src="{lib_prefix}RenderPass.js"></script>
    <script src="{lib_prefix}ShaderPass.js"></script>
    <script src="{lib_prefix}UnrealBloomPass.js"></script>
    <script src="{lib_prefix}SSAOPass.js"></script>
    <script src="{lib_prefix}lucide.min.js"></script>
    <style>
        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        body {{ overflow: hidden; background: #0b1120; color: #f1f5f9; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; user-select: none; }}
        #canvas3d {{ width: 100vw; height: 100vh; display: block; touch-action: none; }}

        .glass-panel {{
            background: rgba(15, 23, 42, 0.86);
            backdrop-filter: blur(18px);
            -webkit-backdrop-filter: blur(18px);
            border: 1px solid rgba(255, 255, 255, 0.13);
            box-shadow: 0 20px 45px rgba(0, 0, 0, 0.45);
        }}

        /* Header */
        .top-header {{
            position: fixed; top: 14px; left: 14px; right: 14px; z-index: 20;
            display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;
            pointer-events: none;
        }}
        .brand-card {{
            pointer-events: auto; border-radius: 16px; padding: 10px 16px;
            display: flex; align-items: center; gap: 12px;
        }}
        .brand-icon {{
            width: 40px; height: 40px; border-radius: 12px;
            background: linear-gradient(135deg, #fbbf24, #10b981);
            display: flex; align-items: center; justify-content: center; color: #020617;
        }}
        .brand-title {{ font-size: 14px; font-weight: 700; color: #fef3c7; letter-spacing: 0.3px; }}
        .brand-sub {{ font-size: 11px; color: #94a3b8; margin-top: 2px; }}
        .brand-sub strong {{ color: #34d399; font-weight: 600; }}

        .toolbar {{
            pointer-events: auto; border-radius: 16px; padding: 6px;
            display: flex; flex-wrap: wrap; align-items: center; gap: 4px;
        }}
        .btn {{
            border: 1px solid transparent; background: transparent; color: #cbd5e1;
            padding: 8px 12px; border-radius: 11px; font-size: 12px; font-weight: 500;
            cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.18s;
        }}
        .btn:hover {{ background: rgba(255, 255, 255, 0.08); color: #ffffff; }}
        .btn.active {{ background: rgba(16, 185, 129, 0.22); color: #6ee7b7; border-color: rgba(16, 185, 129, 0.4); font-weight: 600; }}
        .btn-amber {{ color: #fcd34d; border-color: rgba(245, 158, 11, 0.25); }}
        .btn-amber.active {{ background: #f59e0b; color: #020617; font-weight: 700; }}
        .btn-sky {{ color: #7dd3fc; border-color: rgba(56, 189, 248, 0.25); }}
        .btn-icon {{ padding: 8px; }}

        /* Left Room Navigator */
        .nav-sidebar {{
            position: fixed; top: 82px; left: 14px; z-index: 20; width: 224px;
            max-height: calc(100vh - 160px); overflow-y: auto; border-radius: 16px; padding: 10px;
        }}
        .nav-sidebar::-webkit-scrollbar {{ width: 4px; }}
        .nav-sidebar::-webkit-scrollbar-thumb {{ background: rgba(255,255,255,0.18); border-radius: 4px; }}
        .nav-heading {{ font-size: 10px; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; color: #94a3b8; padding: 4px 8px; }}
        .nav-section {{ font-size: 10px; font-weight: 700; padding: 8px 8px 4px; }}
        .sec-f1 {{ color: #34d399; }}
        .sec-f2 {{ color: #fbbf24; }}
        .nav-item {{
            width: 100%; text-align: left; border: none; background: transparent; color: #cbd5e1;
            padding: 6px 8px; border-radius: 8px; font-size: 11.5px; cursor: pointer;
            display: flex; align-items: center; gap: 7px; transition: all 0.15s;
        }}
        .nav-item:hover {{ background: rgba(255, 255, 255, 0.09); color: #fff; }}
        .dot {{ width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }}
        .dot-f1 {{ background: #34d399; }}
        .dot-f2 {{ background: #fbbf24; }}

        /* Bottom Bar */
        .bottom-left {{ position: fixed; bottom: 16px; left: 14px; z-index: 20; }}
        .bottom-right {{ position: fixed; bottom: 16px; right: 14px; z-index: 20; }}
        .divider {{ width: 1px; height: 20px; background: rgba(255, 255, 255, 0.15); margin: 0 3px; }}

        /* Right Room Modal */
        .room-modal {{
            position: fixed; top: 82px; right: 14px; z-index: 25; width: 320px; max-width: calc(100vw - 28px);
            border-radius: 18px; padding: 18px; transform: translateX(360px); transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        }}
        .room-modal.open {{ transform: translateX(0); }}
        .modal-header {{ display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 12px; }}
        .modal-num {{ width: 34px; height: 34px; border-radius: 10px; background: rgba(16,185,129,0.2); color: #34d399; display: flex; align-items: center; justify-content: center; font-weight: 700; flex-shrink: 0; }}
        .modal-title {{ font-size: 14px; font-weight: 700; color: #fff; }}
        .badge {{ display: inline-block; font-size: 10px; padding: 2px 8px; border-radius: 99px; margin-top: 3px; font-weight: 600; }}
        .badge-f1 {{ background: rgba(16,185,129,0.2); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.3); }}
        .badge-f2 {{ background: rgba(245,158,11,0.2); color: #fcd34d; border: 1px solid rgba(245,158,11,0.3); }}
        .modal-label {{ font-size: 11px; color: #94a3b8; font-weight: 600; margin-bottom: 5px; }}
        .modal-box {{ background: rgba(2, 6, 23, 0.55); border: 1px solid rgba(255,255,255,0.08); border-radius: 11px; padding: 10px; font-size: 12px; line-height: 1.5; color: #e2e8f0; margin-bottom: 11px; }}
        .modal-box ul {{ padding-left: 16px; }}
        .modal-box li {{ margin-bottom: 3px; }}
        .btn-primary {{
            width: 100%; padding: 9px 14px; border-radius: 11px; border: none; cursor: pointer;
            background: linear-gradient(90deg, #10b981, #14b8a6); color: #020617; font-weight: 700; font-size: 12px;
            display: flex; align-items: center; justify-content: center; gap: 6px;
        }}

        /* Toast */
        .toast {{
            position: fixed; bottom: 72px; left: 50%; transform: translate(-50%, 14px); opacity: 0; pointer-events: none;
            z-index: 30; transition: all 0.25s; border-radius: 12px; padding: 8px 16px; font-size: 12px; font-weight: 600; color: #6ee7b7;
        }}
        .toast.show {{ opacity: 1; transform: translate(-50%, 0); }}

        .mobile-only {{ display: none; }}
        @media (max-width: 768px) {{
            .mobile-only {{ display: inline-flex; }}
            .top-header {{ top: 8px; left: 8px; right: 8px; gap: 6px; }}
            .brand-card {{ padding: 6px 10px; border-radius: 12px; width: 100%; }}
            .brand-icon {{ width: 30px; height: 30px; border-radius: 8px; }}
            .brand-title {{ font-size: 11.5px; line-height: 1.2; }}
            .brand-sub {{ display: none; }}
            .toolbar {{ max-width: calc(100vw - 16px); overflow-x: auto; flex-wrap: nowrap; scrollbar-width: none; padding: 4px; border-radius: 12px; }}
            .toolbar::-webkit-scrollbar {{ display: none; }}
            .btn {{ padding: 6px 9px; font-size: 11px; white-space: nowrap; flex-shrink: 0; }}
            .nav-sidebar {{ left: 8px; top: 104px; width: 220px; max-height: calc(100vh - 180px); transform: translateX(-250px); transition: transform 0.24s ease; z-index: 28; }}
            .nav-sidebar.mobile-open {{ transform: translateX(0); }}
            .bottom-left {{ bottom: 8px; left: 8px; right: 8px; }}
            .bottom-right {{ display: none; }}
            .toast {{ bottom: 64px; font-size: 11px; padding: 6px 12px; }}
        }}
    </style>
</head>
<body>
    <canvas id="canvas3d"></canvas>

    <!-- Header -->
    <header class="top-header">
        <div class="glass-panel brand-card">
            <div class="brand-icon"><i data-lucide="building-2" style="width:22px;height:22px;"></i></div>
            <div>
                <div class="brand-title">NHA KHOA HÀ NỘI - LÀO (PAKSE) — MÔ HÌNH 3D CHI TIẾT 24/11</div>
                <div class="brand-sub">Phục dựng toàn bộ từ 46 phối cảnh PDF • <strong>Nhấp vào bất kỳ cửa nào để Đóng / Mở</strong></div>
            </div>
        </div>
        <div class="glass-panel toolbar">
            <button onclick="toggleMobileSidebar()" id="btn-mobile-rooms" class="btn btn-sky mobile-only"><i data-lucide="map" style="width:14px;height:14px;"></i> Phòng</button>
            <button onclick="setViewMode('both')" id="btn-both" class="btn active"><i data-lucide="layers" style="width:15px;height:15px;"></i> Toàn Nhà (2 Tầng)</button>
            <button onclick="setViewMode('f1')" id="btn-f1" class="btn"><i data-lucide="store" style="width:15px;height:15px;"></i> Tầng 1</button>
            <button onclick="setViewMode('f2')" id="btn-f2" class="btn"><i data-lucide="sparkles" style="width:15px;height:15px;"></i> Tầng 2</button>
            <button onclick="toggleExploded()" id="btn-explode" class="btn btn-amber"><i data-lucide="unfold-vertical" style="width:15px;height:15px;"></i> Tách Sàn (+4.8m)</button>
            <button onclick="cycleCeilingMode()" id="btn-ceiling" class="btn btn-sky"><i data-lucide="lamp-ceiling" style="width:15px;height:15px;"></i> <span id="txt-ceiling">Trần Tự Động</span></button>
        </div>
    </header>

    <!-- Left Room Menu -->
    <aside class="glass-panel nav-sidebar">
        <div class="nav-heading">Tham Quan Từng Phòng</div>
        <div class="nav-section sec-f1">TẦNG 1 (SẢNH &amp; KHÁM)</div>
        <button onclick="gotoRoom('reception')" class="nav-item"><span class="dot dot-f1"></span> Sảnh Lễ Tân &amp; Chờ</button>
        <button onclick="gotoRoom('clinic_t1')" class="nav-item"><span class="dot dot-f1"></span> Khám Tổng Quát T1</button>
        <button onclick="gotoRoom('consult')" class="nav-item"><span class="dot dot-f1"></span> Phòng Tư Vấn Bác Sĩ</button>
        <button onclick="gotoRoom('meeting')" class="nav-item"><span class="dot dot-f1"></span> Phòng Họp &amp; Giám Đốc</button>
        <button onclick="gotoRoom('xray')" class="nav-item"><span class="dot dot-f1"></span> Chụp CT Cone Beam</button>

        <div class="nav-section sec-f2">TẦNG 2 (NHA KHOA &amp; SPA)</div>
        <button onclick="gotoRoom('rhm_t2')" class="nav-item"><span class="dot dot-f2"></span> RHM T2 (Hốc Vòm 24-11)</button>
        <button onclick="gotoRoom('steril')" class="nav-item"><span class="dot dot-f2"></span> Vô Trùng &amp; Xử Lý</button>
        <button onclick="gotoRoom('implant')" class="nav-item"><span class="dot dot-f2"></span> Phòng Mổ Implant</button>
        <button onclick="gotoRoom('aesthetic')" class="nav-item"><span class="dot dot-f2"></span> Phẫu Thuật Thẩm Mỹ</button>
        <button onclick="gotoRoom('spa')" class="nav-item"><span class="dot dot-f2"></span> Trị Liệu Spa (Hoa Sen)</button>
        <button onclick="gotoRoom('lounge')" class="nav-item"><span class="dot dot-f2"></span> Studio Lounge &amp; Makeup</button>
        <button onclick="gotoRoom('recovery')" class="nav-item"><span class="dot dot-f2"></span> Phòng Hậu Phẫu</button>
    </aside>

    <!-- Bottom Left Action Bar -->
    <div class="bottom-left">
        <div class="glass-panel toolbar">
            <button onclick="toggleAllDoors()" id="btn-doors" class="btn active"><i data-lucide="door-open" style="width:15px;height:15px;"></i> <span id="txt-doors">Mở Tất Cả Cửa</span></button>
            <button onclick="toggleLightingMode()" id="btn-light" class="btn btn-amber"><i data-lucide="sun" style="width:15px;height:15px;"></i> <span id="txt-light">Ban Ngày</span></button>
            <button onclick="cycleResolution()" id="btn-res" class="btn btn-sky active" title="Độ phân giải nội bộ Super-Sampling 1.0x -> 2.5x (~4K) + CAS"><i data-lucide="monitor" style="width:15px;height:15px;"></i> <span id="txt-res">2.0x Ultra</span></button>
            <button onclick="toggleQuality()" id="btn-quality" class="btn btn-sky active" title="Bật/Tắt Đồ Họa Ultra AAA (SSAO + Bloom + CAS Sharpen)"><i data-lucide="sparkles" style="width:15px;height:15px;"></i> <span id="txt-quality">Ultra AAA</span></button>
            <button onclick="toggleEdges()" id="btn-edges" class="btn active" title="Bật/Tắt Đường Viền Tách Khối Kiến Trúc"><i data-lucide="edit-3" style="width:15px;height:15px;"></i> <span id="txt-edges">Nét Khối</span></button>
            <div class="divider"></div>
            <button onclick="toggleFan()" id="btn-fan" title="Bật/Tắt Quạt Trần" class="btn btn-icon active"><i data-lucide="fan" style="width:15px;height:15px;"></i></button>
            <button onclick="togglePins()" id="btn-pins" title="Ẩn/Hiện Ghim Phòng" class="btn btn-icon active"><i data-lucide="map-pin" style="width:15px;height:15px;"></i></button>
            <button onclick="resetCamera()" title="Góc Nhìn Toàn Cảnh" class="btn btn-icon"><i data-lucide="compass" style="width:15px;height:15px;"></i></button>
            <button onclick="topDownView()" title="Mặt Bằng Từ Trên Xuống" class="btn btn-icon"><i data-lucide="layout-grid" style="width:15px;height:15px;"></i></button>
            <button onclick="toggleRotate()" id="btn-rotate" title="Tự Động Xoay 360°" class="btn btn-icon"><i data-lucide="rotate-cw" style="width:15px;height:15px;"></i></button>
            <button onclick="takeScreenshot()" title="Chụp Ảnh HD" class="btn btn-icon"><i data-lucide="camera" style="width:15px;height:15px;"></i></button>
        </div>
    </div>

    <!-- Bottom Right Export Bar -->
    <div class="bottom-right">
        <div class="glass-panel toolbar">
            <button onclick="exportOBJ()" class="btn btn-amber"><i data-lucide="box" style="width:14px;height:14px;"></i> Xuất .OBJ</button>
            <button onclick="exportGLTF()" class="btn btn-sky"><i data-lucide="download" style="width:14px;height:14px;"></i> Xuất .GLTF</button>
        </div>
    </div>

    <!-- Right Room Detail Modal -->
    <div id="roomModal" class="glass-panel room-modal">
        <div class="modal-header">
            <div style="display:flex;align-items:center;gap:10px;">
                <div id="modalIconBox" class="modal-num">1</div>
                <div>
                    <div id="modalTitle" class="modal-title">Sảnh Lễ Tân</div>
                    <span id="modalBadge" class="badge badge-f1">Tầng 1</span>
                </div>
            </div>
            <button onclick="closeModal()" class="btn btn-icon"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
        </div>
        <div class="modal-label">Không gian &amp; Thiết kế chuẩn 24-11:</div>
        <div id="modalDesc" class="modal-box"></div>
        <div class="modal-label">Chi tiết nội thất, trần &amp; thiết bị:</div>
        <div class="modal-box"><ul id="modalEquipment"></ul></div>
        <button onclick="focusSelectedRoom()" class="btn-primary"><i data-lucide="focus" style="width:15px;height:15px;"></i> Bay Camera Vào Phòng Này</button>
    </div>

    <div id="toast" class="glass-panel toast"><span id="toast-msg">OK</span></div>

    <script>
{combined_js}
    </script>
</body>
</html>
"""

with open(os.path.join(dest_root, "06_Xem_Mo_Hinh_3D_Truc_Tiep.html"), "w", encoding="utf-8") as f:
    f.write(build_html("06_MO_HINH_3D_24_11/libs/"))

with open(os.path.join(dest_folder, "index.html"), "w", encoding="utf-8") as f:
    f.write(build_html("libs/"))

print("Packaged ultra-detailed V3 HTML viewers cleanly!")
