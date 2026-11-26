import os

out_dir = r"C:\Users\Admin\.gemini\antigravity\scratch\3d_model_pakse_24_11"
html_path = os.path.join(out_dir, "index.html")

html_code = """<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mô Hình 3D Dự Án Nha Khoa Quốc Tế Hà Nội - Lào (Pakse 24-11)</title>
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Three.js CDN -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/exporters/OBJExporter.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/exporters/GLTFExporter.js"></script>
    <!-- Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest"></script>
    <style>
        body { margin: 0; overflow: hidden; background: #0f172a; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
        #canvas3d { width: 100vw; height: 100vh; display: block; }
        .glass-panel {
            background: rgba(15, 23, 42, 0.75);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.12);
        }
        .room-pin {
            cursor: pointer;
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .room-pin:hover {
            transform: scale(1.15) translateY(-2px);
        }
    </style>
</head>
<body class="text-slate-100 select-none">

    <!-- 3D Canvas -->
    <canvas id="canvas3d"></canvas>

    <!-- Top Navigation Header -->
    <header class="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-4 pointer-events-none">
        <div class="glass-panel rounded-2xl px-5 py-3 pointer-events-auto flex items-center gap-3 shadow-2xl">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <i data-lucide="building" class="w-5 h-5 text-slate-950 font-bold"></i>
            </div>
            <div>
                <h1 class="text-sm md:text-base font-bold bg-gradient-to-r from-amber-200 via-emerald-200 to-teal-300 bg-clip-text text-transparent">
                    NHA KHOA HÀ NỘI - LÀO (PAKSE)
                </h1>
                <p class="text-xs text-slate-400 flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    Mô hình 3D Không gian Tổng thể (Bản cập nhật 24-11)
                </p>
            </div>
        </div>

        <!-- View Level Selectors -->
        <div class="glass-panel rounded-2xl p-1.5 pointer-events-auto flex items-center gap-1 shadow-2xl text-xs font-medium">
            <button onclick="setViewMode('both')" id="btn-both" class="px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <i data-lucide="layers" class="w-4 h-4"></i> Toàn Bộ (2 Tầng)
            </button>
            <button onclick="setViewMode('f1')" id="btn-f1" class="px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 text-slate-300 hover:bg-slate-800">
                <i data-lucide="store" class="w-4 h-4"></i> Chỉ Tầng 1 (Sảnh & Khám)
            </button>
            <button onclick="setViewMode('f2')" id="btn-f2" class="px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 text-slate-300 hover:bg-slate-800">
                <i data-lucide="sparkles" class="w-4 h-4"></i> Chỉ Tầng 2 (Nha Khoa & Spa)
            </button>
            <button onclick="toggleExploded()" id="btn-explode" class="px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 text-amber-300 hover:bg-amber-500/10 border border-amber-500/20">
                <i data-lucide="unfold-vertical" class="w-4 h-4"></i> Tách Sàn 3D
            </button>
        </div>
    </header>

    <!-- Camera & Action Controls (Bottom Left) -->
    <div class="absolute bottom-5 left-4 z-20 flex flex-col gap-2 pointer-events-none">
        <div class="glass-panel rounded-2xl p-2 pointer-events-auto flex items-center gap-1 shadow-2xl">
            <button onclick="resetCamera()" title="Phối cảnh mặc định" class="p-2.5 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition">
                <i data-lucide="compass" class="w-4 h-4"></i>
            </button>
            <button onclick="topDownView()" title="Góc nhìn 2D Mặt bằng từ trên xuống" class="p-2.5 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition">
                <i data-lucide="layout-grid" class="w-4 h-4"></i>
            </button>
            <button onclick="toggleRotate()" id="btn-rotate" title="Bật/Tắt tự động xoay" class="p-2.5 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition">
                <i data-lucide="rotate-cw" class="w-4 h-4"></i>
            </button>
            <button onclick="takeScreenshot()" title="Chụp ảnh render phối cảnh HD" class="p-2.5 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition">
                <i data-lucide="camera" class="w-4 h-4"></i>
            </button>
        </div>
    </div>

    <!-- Export & Download Drawer (Bottom Right) -->
    <div class="absolute bottom-5 right-4 z-20 pointer-events-none">
        <div class="glass-panel rounded-2xl p-2.5 pointer-events-auto flex flex-wrap items-center gap-2 shadow-2xl">
            <span class="text-xs font-semibold text-slate-400 pl-2 pr-1 flex items-center gap-1">
                <i data-lucide="download" class="w-3.5 h-3.5"></i> Xuất 3D:
            </span>
            <button onclick="exportOBJ()" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-medium border border-amber-500/20 transition flex items-center gap-1.5">
                <i data-lucide="file-code" class="w-3.5 h-3.5"></i> File .OBJ
            </button>
            <button onclick="exportGLTF()" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-medium border border-emerald-500/20 transition flex items-center gap-1.5">
                <i data-lucide="box" class="w-3.5 h-3.5"></i> File .GLB / GLTF
            </button>
            <a href="nha_khoa_pakse_blender.py" download="nha_khoa_pakse_blender.py" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-medium border border-sky-500/20 transition flex items-center gap-1.5">
                <i data-lucide="terminal" class="w-3.5 h-3.5"></i> Script Blender (.py)
            </a>
        </div>
    </div>

    <!-- Room Details Modal Panel (Right side) -->
    <div id="roomModal" class="absolute top-24 right-4 z-20 w-80 max-w-[90vw] glass-panel rounded-2xl p-5 shadow-2xl transition-all duration-300 transform translate-x-96 pointer-events-auto">
        <div class="flex items-start justify-between mb-3">
            <div class="flex items-center gap-2">
                <div id="modalIconBox" class="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-sm font-bold">
                    1
                </div>
                <div>
                    <h3 id="modalTitle" class="font-bold text-sm text-white">Sảnh Đón Tiếp</h3>
                    <span id="modalBadge" class="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-emerald-300 border border-emerald-500/30">Tầng 1</span>
                </div>
            </div>
            <button onclick="closeModal()" class="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
                <i data-lucide="x" class="w-4 h-4"></i>
            </button>
        </div>
        <div class="space-y-3 text-xs">
            <div>
                <p class="text-slate-400 font-medium mb-1">Công năng & Bố trí:</p>
                <p id="modalDesc" class="text-slate-200 leading-relaxed bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                    Quầy lễ tân bo cong, sảnh chờ cafe sofa cao cấp, vách logo xuyên sáng Nha Khoa Hà Nội - Lào.
                </p>
            </div>
            <div>
                <p class="text-slate-400 font-medium mb-1">Trang thiết bị chính:</p>
                <ul id="modalEquipment" class="list-disc list-inside text-slate-300 space-y-0.5 bg-slate-900/40 p-2 rounded-xl">
                    <li>Quầy lễ tân đá vân mây có logo răng</li>
                    <li>Sofa chờ cao cấp + 2 bàn cafe</li>
                    <li>Hệ đèn chùm & quạt trần 3 cánh</li>
                </ul>
            </div>
            <div class="pt-1">
                <button onclick="focusSelectedRoom()" class="w-full py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold transition flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20">
                    <i data-lucide="focus" class="w-4 h-4"></i> Zoom Tiêu Điểm Phòng Này
                </button>
            </div>
        </div>
    </div>

    <!-- Three.js Setup & 3D Logic -->
    <script>
        // Init Lucide Icons
        lucide.createIcons();

        // Scene, Camera, Renderer
        const canvas = document.getElementById('canvas3d');
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0c1222);
        scene.fog = new THREE.FogExp2(0x0c1222, 0.015);

        const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(-16, 20, 22);

        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // OrbitControls
        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.maxPolarAngle = Math.PI / 2 + 0.05;
        controls.target.set(0, 2, 0);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
        scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xfff6e8, 1.3);
        dirLight.position.set(-15, 30, 20);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        dirLight.shadow.camera.near = 1;
        dirLight.shadow.camera.far = 80;
        const d = 25;
        dirLight.shadow.camera.left = -d;
        dirLight.shadow.camera.right = d;
        dirLight.shadow.camera.top = d;
        dirLight.shadow.camera.bottom = -d;
        scene.add(dirLight);

        const blueFillLight = new THREE.DirectionalLight(0x64b5f6, 0.4);
        blueFillLight.position.set(20, 15, -20);
        scene.add(blueFillLight);

        // Groups for Floor 1 and Floor 2
        const floor1Group = new THREE.Group();
        const floor2Group = new THREE.Group();
        scene.add(floor1Group);
        scene.add(floor2Group);

        // Materials (PBR)
        const matWallWhite = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.85, metalness: 0.05 });
        const matWallPeach = new THREE.MeshStandardMaterial({ color: 0xf6d5bc, roughness: 0.65, metalness: 0.1 }); // Bản 24-11
        const matFloorT1 = new THREE.MeshStandardMaterial({ color: 0xf5f5f7, roughness: 0.25, metalness: 0.15 });
        const matFloorT2 = new THREE.MeshStandardMaterial({ color: 0xede8e1, roughness: 0.5, metalness: 0.05 });
        const matGlass = new THREE.MeshPhysicalMaterial({ color: 0xdff0ff, transparent: true, opacity: 0.35, roughness: 0.1, transmission: 0.85, thickness: 0.5 });
        const matGold = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.85 });
        const matWood = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.7, metalness: 0.1 });
        const matLeatherBeige = new THREE.MeshStandardMaterial({ color: 0xc8aa88, roughness: 0.45, metalness: 0.1 }); // Màu da bò 24-11
        const matDentalBase = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.2 });
        const matChrome = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.15, metalness: 0.95 });
        const matMarble = new THREE.MeshStandardMaterial({ color: 0xf2ede4, roughness: 0.25, metalness: 0.1 });
        const matSpaBed = new THREE.MeshStandardMaterial({ color: 0xcecdc9, roughness: 0.6, metalness: 0.05 });
        const matScreen = new THREE.MeshBasicMaterial({ color: 0x111827 });

        // Helper box creator
        function createBox(parent, x1, y1, z1, x2, y2, z2, mat, castShadow=true) {
            const w = Math.abs(x2 - x1);
            const h = Math.abs(y2 - y1);
            const d = Math.abs(z2 - z1);
            const cx = (x1 + x2) / 2;
            const cy = (y1 + y2) / 2;
            const cz = (z1 + z2) / 2;
            const geom = new THREE.BoxGeometry(w, h, d);
            const mesh = new THREE.Mesh(geom, mat);
            mesh.position.set(cx, cy, cz);
            mesh.castShadow = castShadow;
            mesh.receiveShadow = true;
            parent.add(mesh);
            return mesh;
        }

        // Helper cylinder creator
        function createCyl(parent, cx, cy, cz, r, h, mat, castShadow=true) {
            const geom = new THREE.CylinderGeometry(r, r, h, 16);
            const mesh = new THREE.Mesh(geom, mat);
            mesh.position.set(cx, cy + h/2, cz);
            mesh.castShadow = castShadow;
            mesh.receiveShadow = true;
            parent.add(mesh);
            return mesh;
        }

        // Helper Dental Chair 3D Model
        function buildDentalChair(parent, cx, cy, cz, rotY=0) {
            const g = new THREE.Group();
            g.position.set(cx, cy, cz);
            g.rotation.y = rotY;

            // Base plate
            createBox(g, -0.4, 0, -0.7, 0.4, 0.12, 0.7, matDentalBase);
            // Column
            createCyl(g, 0, 0.12, 0, 0.12, 0.38, matChrome);
            // Seat
            createBox(g, -0.35, 0.5, -0.3, 0.35, 0.65, 0.4, matLeatherBeige);
            // Backrest (reclined)
            const back = createBox(g, -0.32, 0, -0.3, 0.32, 0.12, 0.3, matLeatherBeige);
            back.position.set(0, 0.8, 0.6);
            back.rotation.x = -0.55;
            // Headrest
            createBox(g, -0.16, 0.95, 0.85, 0.16, 1.05, 1.05, matLeatherBeige);
            // Legrest
            const leg = createBox(g, -0.32, 0, -0.25, 0.32, 0.12, 0.25, matLeatherBeige);
            leg.position.set(0, 0.42, -0.55);
            leg.rotation.x = 0.45;
            // Operating Light pole
            createCyl(g, 0.45, 0.2, 0.2, 0.04, 1.35, matDentalBase);
            createBox(g, 0.25, 1.5, -0.1, 0.55, 1.6, 0.2, matGold);
            // Doctor Stool
            createCyl(g, -0.65, 0, 0.3, 0.22, 0.45, matChrome);
            createCyl(g, -0.65, 0.45, 0.3, 0.22, 0.08, matLeatherBeige);

            parent.add(g);
            return g;
        }

        // ---------------------------------------------------
        // 1. BUILD TẦNG 1 (Ground Floor: Y = 0 to 2.8)
        // ---------------------------------------------------
        // Floor slab
        createBox(floor1Group, -4.2, -0.2, -9.2, 4.2, 0.0, 9.2, matFloorT1, false);

        // Exterior Walls T1
        createBox(floor1Group, -4.1, 0, -9.0, -3.9, 2.8, 9.0, matWallWhite); // Left wall
        createBox(floor1Group, 3.9, 0, -9.0, 4.1, 2.8, 9.0, matWallWhite);  // Right wall
        createBox(floor1Group, -4.0, 0, 8.9, 4.0, 2.8, 9.1, matWallWhite);   // Back wall
        createBox(floor1Group, -4.0, 0, -9.05, 4.0, 2.8, -8.95, matGlass);  // Front glass facade
        createBox(floor1Group, -4.0, 0, -9.1, 4.0, 0.1, -8.9, matGold);
        createBox(floor1Group, -4.0, 2.7, -9.1, 4.0, 2.8, -8.9, matGold);

        // Partition Walls T1
        // Glass wall separating Reception from Clinic & Consultation
        createBox(floor1Group, -4.0, 0, -2.05, -0.8, 2.8, -1.95, matGlass); // Clinic glass
        createBox(floor1Group, 0.8, 0, -2.05, 4.0, 2.8, -1.95, matGlass);  // Consultation glass
        createBox(floor1Group, -0.9, 0, -2.0, -0.7, 2.8, 2.5, matWallWhite); // Corridor left wall
        createBox(floor1Group, 0.7, 0, -2.0, 0.9, 2.8, 1.0, matWallWhite);  // Corridor right wall
        createBox(floor1Group, 0.8, 0, 0.9, 4.0, 2.8, 1.1, matWallWhite);   // Consultation back wall
        createBox(floor1Group, -4.0, 0, 2.4, -0.8, 2.8, 2.6, matWallWhite);  // Meeting room front wall
        createBox(floor1Group, -0.9, 0, 2.5, -0.7, 2.8, 9.0, matWallWhite); // Meeting room corridor wall
        createBox(floor1Group, 0.8, 0, 4.4, 4.0, 2.8, 4.6, matWallWhite);   // CT room front wall
        createBox(floor1Group, 0.7, 0, 4.5, 0.9, 2.8, 9.0, matWallWhite);   // CT room corridor wall

        // Stairs T1 -> T2
        for(let s = 0; s < 12; s++) {
            const ys = s * (3.2 / 12);
            const zs = 1.1 + s * (3.3 / 12);
            createBox(floor1Group, 0.9, ys, zs, 3.8, ys + (3.2 / 12), zs + (3.3 / 12), matMarble);
        }

        // Furniture T1:
        // Front Desk with Tooth Emblem Shield
        createBox(floor1Group, 1.0, 0, -5.8, 3.5, 1.1, -4.8, matMarble);
        createBox(floor1Group, 1.8, 0.2, -4.77, 2.7, 0.9, -4.73, matGold); // Emblem
        createBox(floor1Group, 1.0, 0, -3.95, 3.8, 2.6, -3.85, matWallPeach); // Backlit wall
        // Lobby waiting sofa & tables
        createBox(floor1Group, -3.6, 0, -6.5, -1.5, 0.45, -5.7, matLeatherBeige);
        createBox(floor1Group, -3.6, 0.45, -6.5, -3.4, 0.85, -5.7, matLeatherBeige);
        createBox(floor1Group, -2.8, 0, -5.2, -2.0, 0.4, -4.4, matMarble);
        createCyl(floor1Group, -3.0, 0, -3.5, 0.45, 0.75, matMarble);
        createCyl(floor1Group, -1.8, 0, -3.5, 0.45, 0.75, matMarble);
        // Ceiling fan (Sảnh)
        createCyl(floor1Group, -2.5, 2.65, -5.0, 0.12, 0.1, matChrome);
        createBox(floor1Group, -3.3, 2.68, -5.05, -1.7, 2.7, -4.95, matDentalBase);
        // Chandelier cloud (Sảnh)
        createBox(floor1Group, 1.5, 2.6, -5.3, 3.0, 2.75, -4.3, matGlass);

        // Clinic T1 Dental Chair
        buildDentalChair(floor1Group, -2.4, 0, 0.5, 0);

        // Consultation Room T1 Desk & TV
        createBox(floor1Group, 1.5, 0, -0.8, 3.2, 0.75, 0.0, matWood);
        createBox(floor1Group, 2.0, 0, 0.2, 2.7, 0.9, 0.7, matLeatherBeige);
        createBox(floor1Group, 1.2, 1.2, -1.98, 2.6, 2.0, -1.92, matScreen);

        // CT Machine in X-Ray Room
        createBox(floor1Group, 2.0, 0, 6.2, 2.8, 0.1, 6.8, matDentalBase);
        createCyl(floor1Group, 2.4, 0.1, 6.5, 0.15, 1.8, matDentalBase);
        createBox(floor1Group, 1.8, 1.3, 6.2, 3.0, 1.5, 6.8, matChrome);

        // Meeting Room Table & Executive Desk
        createBox(floor1Group, -3.5, 0, 4.0, -1.3, 0.75, 7.5, matWood);
        createBox(floor1Group, -3.5, 0, 7.8, -1.3, 0.75, 8.6, matWood);
        createBox(floor1Group, -2.8, 1.2, 8.85, -1.8, 2.0, 8.92, matScreen);

        // ---------------------------------------------------
        // 2. BUILD TẦNG 2 (First Floor: Y = 3.4 to 6.2)
        // ---------------------------------------------------
        const Y2 = 3.4;
        createBox(floor2Group, -4.2, Y2 - 0.2, -9.2, 4.2, Y2, 9.2, matFloorT2, false);

        // Exterior Walls T2
        createBox(floor2Group, -4.1, Y2, -9.0, -3.9, Y2 + 2.8, 9.0, matWallWhite);
        createBox(floor2Group, 3.9, Y2, -9.0, 4.1, Y2 + 2.8, 9.0, matWallWhite);
        createBox(floor2Group, -4.0, Y2, 8.9, 4.0, Y2 + 2.8, 9.1, matWallWhite);
        createBox(floor2Group, -4.0, Y2, -9.05, 4.0, Y2 + 2.8, -8.95, matWallWhite);

        // Central Corridor Walls T2
        createBox(floor2Group, -0.9, Y2, -9.0, -0.7, Y2 + 2.8, 9.0, matWallWhite); // Left corridor wall
        createBox(floor2Group, 0.7, Y2, -9.0, 0.9, Y2 + 2.8, 1.1, matWallWhite);  // Right front corridor
        createBox(floor2Group, 0.7, Y2, 4.5, 0.9, Y2 + 2.8, 9.0, matWallWhite);  // Right back corridor

        // Spa Side Partitions (Left)
        createBox(floor2Group, -4.0, Y2, -4.6, -0.8, Y2 + 2.8, -4.4, matWallWhite); // Thẩm Mỹ / Spa
        createBox(floor2Group, -4.0, Y2, -0.1, -0.8, Y2 + 2.8, 0.1, matWallWhite);  // Spa / Lounge
        createBox(floor2Group, -4.0, Y2, 4.9, -0.8, Y2 + 2.8, 5.1, matWallWhite);   // Lounge / Bedroom

        // Dental Side Partitions (Right)
        createBox(floor2Group, 0.8, Y2, -4.6, 4.0, Y2 + 2.8, -4.4, matWallWhite);  // RHM / WC
        createBox(floor2Group, 0.8, Y2, -2.1, 4.0, Y2 + 2.8, -1.9, matWallWhite);  // WC / Vô trùng
        createBox(floor2Group, 0.8, Y2, 1.0, 4.0, Y2 + 2.8, 1.2, matGlass);       // Vô trùng glass
        createBox(floor2Group, 0.8, Y2, 4.4, 4.0, Y2 + 2.8, 4.6, matWallWhite);   // Stairs / Implant

        // Furniture T2:
        // 1. Phẫu Thuật Thẩm Mỹ (2 Reclining Chairs)
        createBox(floor2Group, -3.3, Y2, -7.3, -2.7, Y2 + 0.65, -6.3, matLeatherBeige);
        createBox(floor2Group, -2.1, Y2, -7.3, -1.5, Y2 + 0.65, -6.3, matLeatherBeige);

        // 2. Phòng Trị Liệu Spa (2 Massage Beds + Peach Accent Wall)
        createBox(floor2Group, -3.4, Y2, -3.2, -2.6, Y2 + 0.7, -1.4, matSpaBed);
        createBox(floor2Group, -2.2, Y2, -3.2, -1.4, Y2 + 0.7, -1.4, matSpaBed);
        createBox(floor2Group, -3.9, Y2, -0.15, -0.9, Y2 + 2.6, -0.05, matWallPeach);

        // 3. Lounge Spa (Sofa + Makeup Desk)
        createBox(floor2Group, -3.8, Y2, 1.5, -2.0, Y2 + 0.45, 2.3, matLeatherBeige);
        createBox(floor2Group, -1.5, Y2, 0.3, -0.85, Y2 + 0.8, 3.8, matMarble);

        // 4. Phòng Ngủ Bác Sĩ (Double Bed + Wardrobe)
        createBox(floor2Group, -3.4, Y2, 6.0, -1.6, Y2 + 0.55, 8.0, matSpaBed);
        createBox(floor2Group, -3.8, Y2, 8.2, -1.0, Y2 + 2.4, 8.8, matWood);

        // 5. Phòng RHM T2 (Dental Chair + Peach Arched Feature Wall - Updated 24-11!)
        buildDentalChair(floor2Group, 2.4, Y2, -6.8, Math.PI);
        createBox(floor2Group, 1.2, Y2, -8.85, 3.6, Y2 + 2.5, -8.75, matWallPeach);
        createBox(floor2Group, 1.8, Y2 + 1.2, -8.72, 3.0, Y2 + 2.0, -8.68, matScreen);

        // 6. Phòng Vô Trùng (L-Counter + Autoclave + UV Cabinet)
        createBox(floor2Group, 1.0, Y2, -1.8, 3.8, Y2 + 0.85, -1.2, matMarble);
        createBox(floor2Group, 3.2, Y2, -1.2, 3.8, Y2 + 0.85, 0.8, matMarble);
        createBox(floor2Group, 1.5, Y2 + 0.85, -1.7, 2.1, Y2 + 1.35, -1.3, matDentalBase);
        createBox(floor2Group, 2.3, Y2 + 0.85, -1.7, 3.0, Y2 + 1.45, -1.3, matChrome);

        // 7. Phòng Phẫu Thuật Implant (Surgical Chair + Surgical Lamp)
        buildDentalChair(floor2Group, 2.4, Y2, 6.8, Math.PI);
        createCyl(floor2Group, 2.4, Y2 + 2.6, 6.8, 0.45, 0.1, matChrome);

        // ---------------------------------------------------
        // 3. ROOM METADATA & INTERACTIVE 3D PINPOINTS
        // ---------------------------------------------------
        const roomsData = [
            // TẦNG 1
            { id: 1, floor: 1, name: "Sảnh Tiếp Đón & Lễ Tân", pos: [-1.0, 1.5, -5.5], badge: "Tầng 1", desc: "Quầy lễ tân bo cong đá vân mây có phù hiệu răng mạ vàng, vách logo xuyên sáng Nha Khoa Hà Nội - Lào, sảnh chờ sofa & bàn cafe tiếp đón khách hàng.", eq: ["Quầy lễ tân bo cong + Phù hiệu răng", "Vách đá xuyên sáng & Logo thương hiệu", "Bộ sofa nỉ cao cấp & 2 bàn cafe tròn", "Hệ đèn chùm pha lê & Quạt trần 3 cánh", "Bàn thờ Thần Tài chân quầy"] },
            { id: 2, floor: 1, name: "Phòng Khám Điều Trị T1", pos: [-2.4, 1.5, 0.5], badge: "Tầng 1", desc: "Phòng khám nha khoa tổng quát tầng 1 với vách kính cong bao quanh nhìn ra sảnh, trang bị ghế nha khoa cao cấp màu nâu be da bò.", eq: ["1 Ghế nha khoa điện tử đa năng (màu da bò)", "Bàn làm việc bác sĩ & ghế xoay", "Tủ lavabo bồn rửa sát khuẩn", "Vách kính uốn cong mở ra sảnh"] },
            { id: 3, floor: 1, name: "Phòng Tư Vấn Bác Sĩ T1", pos: [2.4, 1.5, -0.5], badge: "Tầng 1", desc: "Không gian tư vấn chuyên sâu phác đồ điều trị, chốt hợp đồng Implant và chỉnh nha với màn hình TV trực quan.", eq: ["Bàn làm việc tư vấn bác sĩ chữ nhật", "Màn hình TV trình chiếu phim chụp", "Hệ tủ kệ hồ sơ trưng bày kịch trần", "Ghế lãnh đạo + 2 ghế tư vấn bệnh nhân"] },
            { id: 4, floor: 1, name: "Phòng Chụp X-Quang / CT Cone Beam", pos: [2.4, 1.5, 6.5], badge: "Tầng 1", desc: "Phòng chụp phim chẩn đoán hình ảnh chuyên sâu, cửa bọc chì chống bức xạ đạt tiêu chuẩn an toàn y tế.", eq: ["Máy chụp CT Cone Beam 3D nha khoa toàn hàm", "Bàn điều khiển kỹ thuật viên chụp phim", "Cửa trượt bọc chì có đèn báo phóng xạ đỏ", "Đồ chì bảo hộ chống tia X"] },
            { id: 5, floor: 1, name: "Phòng Họp & Giám Đốc", pos: [-2.4, 1.5, 6.0], badge: "Tầng 1", desc: "Phòng họp giao ban toàn thể và bàn làm việc ban lãnh đạo, vách lam gỗ sang trọng.", eq: ["Bàn họp dài 8 ghế bọc da trắng", "Bàn làm việc giám đốc độc lập", "Màn hình TV thuyết trình dự án lớn"] },
            
            // TẦNG 2
            { id: 6, floor: 2, name: "Phòng Khám Răng Hàm Mặt T2", pos: [2.4, Y2 + 1.5, -6.8], badge: "Tầng 2", desc: "Phòng nha cao cấp tầng 2 (Bản 24-11 cập nhật vách vòm màu kem ấm sang trọng, loại bỏ hoàn toàn chữ cũ).", eq: ["Ghế nha khoa cao cấp màu be da bò", "Vách vòm cong màu kem ấm gắn TV", "Tủ lavabo mặt đá marble có gương oval", "2 Cửa sổ nan chia ô sơn trắng"] },
            { id: 7, floor: 2, name: "Phòng Phẫu Thuật Thẩm Mỹ", pos: [-2.4, Y2 + 1.5, -6.8], badge: "Tầng 2", desc: "Phòng thủ thuật thẩm mỹ khuôn mặt, tiêm filler, botox và chăm sóc công nghệ cao.", eq: ["2 Ghế phẫu thuật thẩm mỹ chỉnh điện", "Đèn tiểu phẫu chuyên dụng dạng tròn", "Tủ dụng cụ y tế mặt đá marble", "Cửa sổ nan chia ô sơn trắng"] },
            { id: 8, floor: 2, name: "Phòng Trị Liệu Spa & Massage", pos: [-2.4, Y2 + 1.5, -2.3], badge: "Tầng 2", desc: "Không gian spa thư giãn yên tĩnh với tranh hoa mẫu đơn nhã nhặn, ánh sáng dịu nhẹ.", eq: ["2 Giường massage spa bọc ga nệm cao cấp", "Vách trang trí hoa mẫu đơn nghệ thuật", "Bàn lavabo thảo dược & đèn xông tinh dầu"] },
            { id: 9, floor: 2, name: "Sảnh Chờ Spa & Makeup Lounge", pos: [-2.4, Y2 + 1.5, 2.5], badge: "Tầng 2", desc: "Khu vực thư giãn đón tiếp khách spa và bàn trang điểm chuyên nghiệp sau làm đẹp.", eq: ["Bộ sofa dài bọc vải nỉ êm ái", "Bàn trang điểm dài với 3 gương tròn viền LED", "3 Ghế đôn tròn bọc nỉ cao cấp", "Vách chữ Center Spa and Beauty"] },
            { id: 10, floor: 2, name: "Phòng Vô Trùng / Tiệt Khuẩn", pos: [2.4, Y2 + 1.5, -0.5], badge: "Tầng 2", desc: "Trung tâm kiểm soát nhiễm khuẩn đạt chuẩn quốc tế, vách kính quan sát trực quan.", eq: ["Tủ hấp sấy tiệt trùng Autoclave Class B", "Tủ sấy khử khuẩn tia UV 2 tầng", "Hệ tủ bếp chữ L mặt đá marble", "Bồn rửa dụng cụ siêu âm đôi"] },
            { id: 11, floor: 2, name: "Phòng Phẫu Thuật Implant T2", pos: [2.4, Y2 + 1.5, 6.8], badge: "Tầng 2", desc: "Phòng mổ cấy ghép Implant vô khuẩn chuyên dụng trang bị đèn mổ hội tụ treo trần.", eq: ["Ghế phẫu thuật cấy ghép Implant nha khoa", "Đèn phẫu thuật treo trần nhiều bóng LED", "Tủ vô trùng lưu trữ máy cắm trụ implant"] },
            { id: 12, floor: 2, name: "Phòng Nghỉ Ngơi Bác Sĩ / Staff", pos: [-2.4, Y2 + 1.5, 7.0], badge: "Tầng 2", desc: "Không gian nghỉ ngơi riêng tư cho bác sĩ và chuyên gia sau các ca phẫu thuật dài.", eq: ["Giường ngủ đôi bọc nệm ga cao cấp", "Tủ quần áo 4 cánh kịch trần", "Bàn làm việc cá nhân & cửa sổ thoáng"] }
        ];

        // Create 3D Room Pins
        const pinsGroup = new THREE.Group();
        scene.add(pinsGroup);

        const pinGeom = new THREE.SphereGeometry(0.28, 16, 16);
        const pinMatT1 = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.5, roughness: 0.3 });
        const pinMatT2 = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.5, roughness: 0.3 });

        roomsData.forEach(room => {
            const pinMesh = new THREE.Mesh(pinGeom, room.floor === 1 ? pinMatT1 : pinMatT2);
            pinMesh.position.set(room.pos[0], room.pos[1] + 0.8, room.pos[2]);
            pinMesh.userData = room;
            pinsGroup.add(pinMesh);

            // Ring around pin
            const ringGeom = new THREE.RingGeometry(0.35, 0.42, 24);
            const ringMat = new THREE.MeshBasicMaterial({ color: room.floor === 1 ? 0x34d399 : 0xfbbf24, side: THREE.DoubleSide });
            const ring = new THREE.Mesh(ringGeom, ringMat);
            ring.position.copy(pinMesh.position);
            ring.rotation.x = Math.PI / 2;
            pinsGroup.add(ring);
        });

        // Raycasting for Pin Interaction
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();

        window.addEventListener('click', (e) => {
            mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObjects(pinsGroup.children);
            if (intersects.length > 0) {
                const target = intersects[0].object;
                if (target.userData && target.userData.name) {
                    showRoomModal(target.userData);
                }
            }
        });

        // Modal Logic
        let selectedRoom = null;
        function showRoomModal(room) {
            selectedRoom = room;
            document.getElementById('modalTitle').innerText = room.name;
            document.getElementById('modalBadge').innerText = room.badge;
            document.getElementById('modalBadge').className = room.floor === 1 
                ? "text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-emerald-300 border border-emerald-500/30"
                : "text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-amber-500/30";
            document.getElementById('modalIconBox').innerText = room.id;
            document.getElementById('modalIconBox').className = room.floor === 1
                ? "w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-sm font-bold"
                : "w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center text-sm font-bold";
            document.getElementById('modalDesc').innerText = room.desc;
            
            const eqList = document.getElementById('modalEquipment');
            eqList.innerHTML = '';
            room.eq.forEach(item => {
                const li = document.createElement('li');
                li.innerText = item;
                eqList.appendChild(li);
            });

            document.getElementById('roomModal').classList.remove('translate-x-96');
        }

        function closeModal() {
            document.getElementById('roomModal').classList.add('translate-x-96');
        }

        function focusSelectedRoom() {
            if (!selectedRoom) return;
            const targetPos = new THREE.Vector3(...selectedRoom.pos);
            controls.target.copy(targetPos);
            camera.position.set(targetPos.x - 4, targetPos.y + 4.5, targetPos.z + 5);
        }

        // View Controls
        let isExploded = false;
        function setViewMode(mode) {
            document.getElementById('btn-both').className = "px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 text-slate-300 hover:bg-slate-800";
            document.getElementById('btn-f1').className = "px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 text-slate-300 hover:bg-slate-800";
            document.getElementById('btn-f2').className = "px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 text-slate-300 hover:bg-slate-800";

            if (mode === 'both') {
                floor1Group.visible = true;
                floor2Group.visible = true;
                pinsGroup.children.forEach(p => p.visible = true);
                document.getElementById('btn-both').className = "px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
                if(isExploded) floor2Group.position.y = 5.0; else floor2Group.position.y = 0;
            } else if (mode === 'f1') {
                floor1Group.visible = true;
                floor2Group.visible = false;
                pinsGroup.children.forEach(p => { if(p.userData) p.visible = (p.userData.floor === 1); });
                document.getElementById('btn-f1').className = "px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
            } else if (mode === 'f2') {
                floor1Group.visible = false;
                floor2Group.visible = true;
                floor2Group.position.y = 0;
                pinsGroup.children.forEach(p => { if(p.userData) p.visible = (p.userData.floor === 2); });
                document.getElementById('btn-f2').className = "px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
            }
        }

        function toggleExploded() {
            isExploded = !isExploded;
            floor1Group.visible = true;
            floor2Group.visible = true;
            const btn = document.getElementById('btn-explode');
            if (isExploded) {
                floor2Group.position.y = 5.2;
                btn.className = "px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 bg-amber-500 text-slate-950 font-bold border border-amber-400";
                pinsGroup.children.forEach(p => {
                    if(p.userData && p.userData.floor === 2) p.position.y = p.userData.pos[1] + 0.8 + 5.2;
                });
            } else {
                floor2Group.position.y = 0;
                btn.className = "px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 text-amber-300 hover:bg-amber-500/10 border border-amber-500/20";
                pinsGroup.children.forEach(p => {
                    if(p.userData && p.userData.floor === 2) p.position.y = p.userData.pos[1] + 0.8;
                });
            }
        }

        function resetCamera() {
            controls.target.set(0, 2, 0);
            camera.position.set(-16, 20, 22);
        }

        function topDownView() {
            controls.target.set(0, 2, 0);
            camera.position.set(0, 32, 0.01);
        }

        let autoRotate = false;
        function toggleRotate() {
            autoRotate = !autoRotate;
            controls.autoRotate = autoRotate;
            controls.autoRotateSpeed = 1.2;
            document.getElementById('btn-rotate').classList.toggle('text-emerald-400', autoRotate);
        }

        function takeScreenshot() {
            renderer.render(scene, camera);
            const dataURL = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = 'NhaKhoa_Pakse_Render_3D.png';
            link.href = dataURL;
            link.click();
        }

        // 3D Exporters
        function exportOBJ() {
            const exporter = new THREE.OBJExporter();
            const exportScene = new THREE.Scene();
            exportScene.add(floor1Group.clone());
            exportScene.add(floor2Group.clone());
            const result = exporter.parse(exportScene);
            const blob = new Blob([result], { type: 'text/plain' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = 'nha_khoa_pakse_24_11.obj';
            link.click();
        }

        function exportGLTF() {
            const exporter = new THREE.GLTFExporter();
            const exportScene = new THREE.Scene();
            exportScene.add(floor1Group.clone());
            exportScene.add(floor2Group.clone());
            exporter.parse(exportScene, (gltf) => {
                const blob = new Blob([JSON.stringify(gltf, null, 2)], { type: 'application/json' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = 'nha_khoa_pakse_24_11.gltf';
                link.click();
            }, { binary: false });
        }

        // Render Loop
        function animate() {
            requestAnimationFrame(animate);
            controls.update();

            // Subtle bobbing for pins
            const time = performance.now() * 0.003;
            pinsGroup.children.forEach((p, idx) => {
                if (p.geometry && p.geometry.type === 'SphereGeometry') {
                    p.rotation.y = time;
                }
            });

            renderer.render(scene, camera);
        }
        animate();

        // Responsive resize
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    </script>
</body>
</html>
"""

with open(html_path, "w", encoding="utf-8") as f:
    f.write(html_code)

print(f"Generated 3D Web Viewer at: {html_path}")
