// ============================================================================
// MODULE 6: APPLICATION CONTROLLER, SMART CEILING, DOOR ANIMATION & EXPORTERS
// ============================================================================

lucide.createIcons();

const canvas = document.getElementById('canvas3d');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1120);
scene.fog = new THREE.FogExp2(0x0b1120, 0.008);

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.25, 75);
camera.position.set(-16.5, 16.5, 18.5);

const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || Math.min(window.innerWidth, window.innerHeight) <= 768;

// Resolution Super-Sampling Presets (Overrides 1.0x OS DPR so 1080p monitors still render up to 4K internal!)
const RES_PRESETS = ['2.5x', '2.0x', '1.5x', '1.0x'];
let resMode = isMobileDevice ? '1.0x' : '2.0x';
function getEffectivePixelRatio(mode) {
    if (mode === '2.5x') return 2.5;
    if (mode === '2.0x') return 2.0;
    if (mode === '1.5x') return 1.5;
    return 1.0;
}
function getShadowMapSize(mode) {
    if (mode === '2.5x' || mode === '2.0x') return 4096;
    if (mode === '1.5x') return 2048;
    return 1024;
}

const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(getEffectivePixelRatio(resMode));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;

// Realistic PBR Environment Map (Reflections on Gold, Glass, Chrome, Marble)
scene.environment = createArchitecturalEnv(renderer);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 + 0.08;
controls.minDistance = 1.5;
controls.maxDistance = 55;
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
controls.target.set(-1.0, 2.0, 0);

// ----------------------------------------------------------------------------
// HIGH-CONTRAST 3-VALUE ARCHITECTURAL LIGHTING RIG (Sharp Form & Shadow Depth)
// ----------------------------------------------------------------------------
const ambientLight = new THREE.AmbientLight(0xfffaf2, 0.16);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xf4f8ff, 0x453b33, 0.28);
scene.add(hemiLight);

let currentShadowRes = getShadowMapSize(resMode);
const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.08);
sunLight.position.set(-18, 28, -16);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(currentShadowRes, currentShadowRes);
sunLight.shadow.radius = 2.0;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 75;
sunLight.shadow.camera.left = -14;
sunLight.shadow.camera.right = 14;
sunLight.shadow.camera.top = 12;
sunLight.shadow.camera.bottom = -12;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.024;
scene.add(sunLight);

// Cool opposite sky fill light preserves warm-sun vs cool-shade 3D value separation
const fillLight = new THREE.DirectionalLight(0xdce8ff, 0.14);
fillLight.position.set(20, 22, 18);
scene.add(fillLight);

// ----------------------------------------------------------------------------
// BUILD SCENES & MERGED ARCHITECTURAL EDGE LINEWORK (2 DRAW CALLS TOTAL)
// ----------------------------------------------------------------------------
const MAT = initMaterialsAndTextures();
const floor1Group = new THREE.Group();
const floor2Group = new THREE.Group();
const ceilingGroupT1 = new THREE.Group();
const ceilingGroupT2 = new THREE.Group();
const interactiveDoors = [];
const rotatingFans = [];

scene.add(floor1Group);
scene.add(floor2Group);
floor1Group.add(ceilingGroupT1);
floor2Group.add(ceilingGroupT2);

buildFloor1Scene(floor1Group, ceilingGroupT1, interactiveDoors, rotatingFans, MAT);
buildFloor2Scene(floor2Group, ceilingGroupT2, interactiveDoors, rotatingFans, MAT);

function buildFloorEdgeOutlines(sourceGroup, targetGroup, doorPivotSet, skipGroupSet) {
    sourceGroup.updateMatrixWorld(true);
    const vTmp = new THREE.Vector3();
    const chunks = [];
    let totalFloats = 0;
    const stack = [sourceGroup];
    while (stack.length > 0) {
        const obj = stack.pop();
        if (skipGroupSet.has(obj) || doorPivotSet.has(obj)) continue;
        if (obj.isMesh && obj.geometry && obj.material && !Array.isArray(obj.material)) {
            const m = obj.material;
            const posAttr = obj.geometry.attributes && obj.geometry.attributes.position;
            const skipMat = m.transparent || m.opacity < 0.99 || (m.emissiveIntensity && m.emissiveIntensity > 0.12) ||
                m === MAT.wallCutCap || m === MAT.seamGroove || m === MAT.skyPanel || m === MAT.coveWarm ||
                m === MAT.downlightLED || m === MAT.leafBright || m === MAT.leafDark ||
                m === MAT.floorT1 || m === MAT.floorT2 || m === MAT.terracotta || m === MAT.uvPurple || m === MAT.uvBlue ||
                m === MAT.leatherTan || m === MAT.leatherDark || m === MAT.fabricCream || m === MAT.fabricPastelMint ||
                m === MAT.fabricTaupe || m === MAT.spaLinen || m === MAT.stripedDuvet;
            if (!skipMat && posAttr && posAttr.count <= 2400) {
                const eg = new THREE.EdgesGeometry(obj.geometry, 46);
                const ePos = eg.attributes.position;
                if (ePos && ePos.count > 0) {
                    const arr = new Float32Array(ePos.count * 3);
                    for (let i = 0; i < ePos.count; i++) {
                        vTmp.fromBufferAttribute(ePos, i).applyMatrix4(obj.matrixWorld);
                        arr[i * 3] = vTmp.x;
                        arr[i * 3 + 1] = vTmp.y;
                        arr[i * 3 + 2] = vTmp.z;
                    }
                    chunks.push(arr);
                    totalFloats += arr.length;
                }
                eg.dispose();
            }
        }
        for (let i = obj.children.length - 1; i >= 0; i--) stack.push(obj.children[i]);
    }
    if (totalFloats > 0) {
        const mergedArr = new Float32Array(totalFloats);
        let offset = 0;
        for (let c = 0; c < chunks.length; c++) {
            mergedArr.set(chunks[c], offset);
            offset += chunks[c].length;
        }
        const mergedGeom = new THREE.BufferGeometry();
        mergedGeom.setAttribute('position', new THREE.BufferAttribute(mergedArr, 3));
        const lines = new THREE.LineSegments(mergedGeom, MAT.edgeLineMat);
        lines.frustumCulled = false;
        targetGroup.add(lines);
    }
}

const edgeGroupT1 = new THREE.Group();
const edgeGroupT2 = new THREE.Group();
const doorPivotSet = new Set(interactiveDoors.map(d => d.pivot));
const edgeSkipSet = new Set([ceilingGroupT1, ceilingGroupT2]);
buildFloorEdgeOutlines(floor1Group, edgeGroupT1, doorPivotSet, edgeSkipSet);
buildFloorEdgeOutlines(floor2Group, edgeGroupT2, doorPivotSet, edgeSkipSet);
let showEdges = true;
scene.add(edgeGroupT1);
scene.add(edgeGroupT2);

// Ground grid + Sunlit City Skyline Backdrop visible outside all exterior windows
const groundGrid = new THREE.GridHelper(48, 48, 0x1e293b, 0x141d2e);
groundGrid.position.y = -0.22;
scene.add(groundGrid);

const skyDome = new THREE.Mesh(new THREE.CylinderGeometry(42, 42, 34, 36, 1, true), MAT.panoramaCity);
skyDome.position.y = 11;
scene.add(skyDome);

// ----------------------------------------------------------------------------
// ROOM PINS & METADATA
// ----------------------------------------------------------------------------
const Y2 = 3.4;
const roomsData = [
    { id: 1, floor: 1, key: 'reception', name: "Sảnh Đón Tiếp & Quầy Lễ Tân", pos: [-6.2, 1.4, 0.5], badge: "Tầng 1", desc: "Quầy lễ tân đá vân mây uốn cong với phù hiệu răng mạ vàng nổi bật, vách đá xuyên sáng logo Lào - Việt, sảnh chờ sofa & 2 bàn cafe chân trụ.", eq: ["Quầy lễ tân cong + Khiên logo răng phát sáng", "Vách đá xuyên sáng & 2 đèn tường pha lê vàng", "Ô trần mây trời + Đèn chùm pha lê đám mây", "Quạt trần 3 cánh + Khe LED hắt trần cong", "Sofa dài, bàn trà lục giác, 2 ghế barrel & 2 bàn cafe", "2 TV treo trần & Bàn thờ Thần Tài"] },
    { id: 2, floor: 1, key: 'clinic_t1', name: "Phòng Khám Điều Trị Tổng Quát T1", pos: [1.8, 1.4, -3.1], badge: "Tầng 1", desc: "Phòng khám rộng chia 2 phân khu bằng đảo tủ lavabo & 2 màn hình iMac, vách kính uốn cong góc, vách trang trí sóng lượn 3D mạ vàng.", eq: ["Ghế nha khoa điêu khắc cao cấp màu da bò (4 tay khoan)", "Bàn làm việc bác sĩ + iMac + 2 ghế khách chân vàng", "Vách sóng 3D + Đèn trần LED bo cong 2 khoang", "Rèm cầu vồng mặt kính & Tivi treo tường"] },
    { id: 3, floor: 1, key: 'consult', name: "Phòng Tư Vấn Bác Sĩ T1", pos: [-1.7, 1.4, 3.5], badge: "Tầng 1", desc: "Vách kính bo cong nẹp vàng sang trọng, bàn tư vấn bo góc, màn hình TV trên tấm đá marble, tủ kệ trưng bày hắt LED 4 tầng.", eq: ["Vách kính bo cong + Cửa kính tay nắm vàng", "Tủ kệ trưng bày hắt sáng LED 4 tầng", "Bàn tư vấn bo góc + Ghế xoay & 2 ghế khách", "Vách lam kem + TV + Tranh nụ cười thẩm mỹ"] },
    { id: 4, floor: 1, key: 'meeting', name: "Phòng Họp & Giám Đốc T1", pos: [7.2, 1.4, -3.0], badge: "Tầng 1", desc: "Bàn họp lớn 6 ghế xoay da trắng, bàn giám đốc gỗ óc chó đặt ngang đầu bàn, vách lam gỗ sẫm gắn màn hình và máy chiếu treo trần.", eq: ["Bàn họp dài mặt trắng viền gỗ + 6 ghế xoay", "Bàn giám đốc gỗ óc chó + Ghế lãnh đạo đen", "2 Tủ sách hắt LED đối xứng 2 bên cửa", "Máy chiếu trần & Màn hình lớn"] },
    { id: 5, floor: 1, key: 'xray', name: "Phòng Chụp X-Quang / CT Cone Beam", pos: [7.0, 1.4, 3.1], badge: "Tầng 1", desc: "Phòng chụp phim kỹ thuật số 3D cửa bọc chì có đèn cảnh báo bức xạ đỏ, vách LED bản đồ thế giới chấm sáng nổi bật.", eq: ["Máy chụp CT Cone Beam 3D toàn hàm", "Vách LED Bản đồ thế giới phát sáng", "Cửa trượt bọc chì có ô kính & biển phóng xạ", "Biển logo sáng & Bàn console cong"] },
    { id: 6, floor: 2, key: 'rhm_t2', name: "Phòng Răng Hàm Mặt T2 (Mới 24-11)", pos: [-7.5, Y2 + 1.4, 3.0], badge: "Tầng 2", desc: "Cập nhật mới nhất bản 24/11: Hốc vòm màu kem ấm có đèn LED hào quang gắn TV (bỏ dòng chữ cũ), cửa sổ nan chia ô sơn trắng.", eq: ["Hốc vòm màu kem ấm có LED viền + TV", "Ghế nha khoa điêu khắc + 2 ghế bác sĩ/phụ tá", "Đèn trần dải LED bo cong hình chữ nhật", "Tủ lavabo 6 ngăn + Gương oval LED treo trục vàng"] },
    { id: 7, floor: 2, key: 'steril', name: "Phòng Vô Trùng & Xử Lý Dụng Cụ T2", pos: [0.0, Y2 + 1.4, 3.0], badge: "Tầng 2", desc: "Chia 2 khoang Vô Trùng & Xử Lý qua vách kính, hệ tủ chữ U/L mặt đá, kính ốp bếp màu cam đào và thiết bị tiệt khuẩn chuyên sâu.", eq: ["Tủ sấy khử trùng UV 2 tầng phát sáng xanh dương", "Máy hấp sấy tiệt trùng Autoclave Class-B", "Bồn rửa siêu âm đôi màu đen & Vòi cổ ngỗng", "Cửa kính đôi mở quay tay nắm vàng"] },
    { id: 8, floor: 2, key: 'implant', name: "Phòng Phẫu Thuật Cấy Ghép Implant T2", pos: [7.9, Y2 + 1.4, 3.0], badge: "Tầng 2", desc: "Tiếp cận qua phòng đệm Khử Khuẩn, vách kính phát sáng đường LED dọc và slogan Implant, trang bị đèn mổ hoa cúc 6 bóng.", eq: ["Đèn phẫu thuật mổ trần hoa cúc 6 bóng LED hội tụ", "Thanh đèn khử khuẩn tia UV trần màu tím", "Ghế mổ nha khoa + Xe đẩy dụng cụ inox", "Phòng đệm Khử Khuẩn có tủ đồ & bồn rửa"] },
    { id: 9, floor: 2, key: 'aesthetic', name: "Phòng Phẫu Thuật Thẩm Mỹ T2", pos: [-7.5, Y2 + 1.4, -3.0], badge: "Tầng 2", desc: "2 ghế tiểu phẫu thẩm mỹ màu nâu da bò có đèn ring, 2 xe đẩy kính 3 tầng, 4 hốc vòm âm tường trang trí và gương oval rộng.", eq: ["2 Ghế thẩm mỹ điêu khắc + Đèn tiểu phẫu vòng tròn", "2 Xe đẩy kính trong suốt 3 tầng + Máy chăm sóc da", "4 Hốc vòm âm tường sơn nâu kem ấm", "Tủ 10 ngăn mặt đá + Bồn rửa tròn + Gương oval lớn"] },
    { id: 10, floor: 2, key: 'spa', name: "Phòng Trị Liệu Spa & Massage T2", pos: [-2.5, Y2 + 1.4, -3.0], badge: "Tầng 2", desc: "2 giường spa phủ ga mềm có gối ống, khay trà gốm và tranh tường hoa sen pastel nghệ thuật kết hợp vách lam lượn sóng.", eq: ["2 Giường massage spa + Khay trà & Ghế đôn tròn", "Tranh tường nghệ thuật Hoa Sen pastel", "Vách lam gỗ lượn sóng trang trí", "Cửa ra ban công & Cửa sổ sơn trắng"] },
    { id: 11, floor: 2, key: 'lounge', name: "Sảnh Lounge & Studio Makeup T2", pos: [2.5, Y2 + 1.4, -3.0], badge: "Tầng 2", desc: "Bàn trang điểm dài kẹp 3 gương tròn viền LED + 3 ghế đôn tròn, sofa chữ I, 2 armchair, đèn cây đồng và vòng tròn LED phát sáng.", eq: ["Bàn trang điểm + 3 Gương tròn LED + 3 Đôn tròn", "Sofa dài + 2 Armchair gối xanh navy + Bàn trà lục giác", "Vòng tròn sáng LED trên vách lam + 2 Đèn cây đứng", "Quạt trần 3 cánh & Khe hắt LED trần cong"] },
    { id: 12, floor: 2, key: 'recovery', name: "Phòng Hậu Phẫu T2", pos: [7.8, Y2 + 1.4, -3.0], badge: "Tầng 2", desc: "Không gian nghỉ ngơi sau phẫu thuật yên tĩnh với giường đôi hắt LED gầm giường, tủ quần áo 4 cánh kịch trần và bàn nhỏ.", eq: ["Giường đôi bọc nỉ có đèn LED gầm hắt sàn", "Tủ quần áo 4 cánh + 9 ngăn kéo bên dưới", "Bàn trang điểm nhỏ + Ghế chân vàng", "2 Hệ cửa sổ 3 cánh sơn trắng"] }
];

const pinsGroup = new THREE.Group();
scene.add(pinsGroup);
const pinGeom = new THREE.SphereGeometry(0.22, 16, 16);
const pinMatT1 = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.6 });
const pinMatT2 = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.6 });

roomsData.forEach(room => {
    const pinMesh = new THREE.Mesh(pinGeom, room.floor === 1 ? pinMatT1 : pinMatT2);
    pinMesh.position.set(room.pos[0], room.pos[1] + 0.9, room.pos[2]);
    pinMesh.userData = room;
    pinsGroup.add(pinMesh);

    const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 24), new THREE.MeshBasicMaterial({ color: room.floor === 1 ? 0x34d399 : 0xfbbf24, side: THREE.DoubleSide }));
    ring.position.copy(pinMesh.position);
    ring.rotation.x = Math.PI / 2;
    pinsGroup.add(ring);
});

// ----------------------------------------------------------------------------
// INTERACTIVE CAMERA FLY-TO, RAYCASTING & STATE CONTROLS
// ----------------------------------------------------------------------------
let camAnim = null;
function flyCameraTo(targetVec, posVec, duration = 650) {
    camAnim = {
        startTime: performance.now(),
        duration,
        startTarget: controls.target.clone(),
        endTarget: targetVec.clone(),
        startPos: camera.position.clone(),
        endPos: posVec.clone()
    };
}

const roomCameraPresets = {
    'reception': { floor: 1, target: [-6.0, 1.3, 1.5], cam: [-8.5, 2.3, -3.8] },
    'clinic_t1': { floor: 1, target: [1.6, 1.2, -3.1], cam: [-2.4, 2.2, -1.8] },
    'consult': { floor: 1, target: [-1.6, 1.3, 3.6], cam: [-3.1, 2.0, 2.2] },
    'meeting': { floor: 1, target: [7.2, 1.2, -3.0], cam: [4.2, 2.2, -1.5] },
    'xray': { floor: 1, target: [7.0, 1.3, 3.8], cam: [5.5, 2.0, 1.7] },
    'rhm_t2': { floor: 2, target: [-7.6, Y2 + 1.2, 3.2], cam: [-6.8, Y2 + 2.0, 1.25] },
    'steril': { floor: 2, target: [0.0, Y2 + 1.3, 3.4], cam: [-1.4, Y2 + 2.0, 0.2] },
    'implant': { floor: 2, target: [7.9, Y2 + 1.3, 3.0], cam: [6.2, Y2 + 2.1, 1.4] },
    'aesthetic': { floor: 2, target: [-7.5, Y2 + 1.2, -3.0], cam: [-5.4, Y2 + 2.1, -1.2] },
    'spa': { floor: 2, target: [-2.5, Y2 + 1.2, -3.0], cam: [-4.4, Y2 + 2.1, -1.2] },
    'lounge': { floor: 2, target: [2.5, Y2 + 1.2, -3.0], cam: [0.6, Y2 + 2.1, -1.2] },
    'recovery': { floor: 2, target: [7.8, Y2 + 1.2, -3.2], cam: [5.6, Y2 + 2.0, -1.4] }
};

function gotoRoom(key) {
    const p = roomCameraPresets[key];
    if (!p) return;
    setViewMode(p.floor === 1 ? 'f1' : 'f2');
    flyCameraTo(new THREE.Vector3(...p.target), new THREE.Vector3(...p.cam), 700);
    const meta = roomsData.find(r => r.key === key);
    if (meta) showRoomModal(meta);
    const sidebar = document.querySelector('.nav-sidebar');
    if (sidebar && window.innerWidth <= 768) sidebar.classList.remove('mobile-open');
}

function toggleMobileSidebar() {
    const sidebar = document.querySelector('.nav-sidebar');
    if (sidebar) sidebar.classList.toggle('mobile-open');
}

// Raycaster for Door Clicking & Hover Feedback
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const allDoors = interactiveDoors.flatMap(d => d.meshes);
    const hits = raycaster.intersectObjects(allDoors);
    const pinHits = raycaster.intersectObjects(pinsGroup.children.filter(c => c.userData && c.userData.name));
    canvas.style.cursor = (hits.length > 0 || pinHits.length > 0) ? 'pointer' : 'grab';
});

let downPt = { x: 0, y: 0 };
window.addEventListener('pointerdown', (e) => { downPt = { x: e.clientX, y: e.clientY }; });
window.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y) > 5) return; // Ignore drags
    if (e.target !== canvas) return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);

    const doorHits = raycaster.intersectObjects(interactiveDoors.flatMap(d => d.meshes));
    if (doorHits.length > 0) {
        const doorIdx = doorHits[0].object.userData.doorIdx;
        const door = interactiveDoors[doorIdx];
        if (door) {
            door.isOpen = !door.isOpen;
            door.targetT = door.isOpen ? 1.0 : 0.0;
            showToast(door.name + ': ' + (door.isOpen ? 'ĐÃ MỞ' : 'ĐÃ ĐÓNG'));
            return;
        }
    }

    const pinHits = raycaster.intersectObjects(pinsGroup.children.filter(c => c.userData && c.userData.name));
    if (pinHits.length > 0) {
        showRoomModal(pinHits[0].object.userData);
    }
});

let selectedRoom = null;
function showRoomModal(room) {
    selectedRoom = room;
    document.getElementById('modalTitle').innerText = room.name;
    document.getElementById('modalBadge').innerText = room.badge;
    document.getElementById('modalBadge').className = room.floor === 1 ? 'badge badge-f1' : 'badge badge-f2';
    document.getElementById('modalIconBox').innerText = room.id;
    document.getElementById('modalDesc').innerText = room.desc;
    const ul = document.getElementById('modalEquipment');
    ul.innerHTML = '';
    room.eq.forEach(item => {
        const li = document.createElement('li');
        li.innerText = item;
        ul.appendChild(li);
    });
    document.getElementById('roomModal').classList.add('open');
}
function closeModal() { document.getElementById('roomModal').classList.remove('open'); }
function focusSelectedRoom() { if (selectedRoom && selectedRoom.key) gotoRoom(selectedRoom.key); }

// Ceiling Display Mode: 'smart' (Auto-show when looking inside/up, hide when bird's eye) | 'show' | 'hide'
let ceilingMode = 'smart';
function cycleCeilingMode() {
    if (ceilingMode === 'smart') ceilingMode = 'show';
    else if (ceilingMode === 'show') ceilingMode = 'hide';
    else ceilingMode = 'smart';

    const label = ceilingMode === 'smart' ? 'Trần Tự Động' : (ceilingMode === 'show' ? 'Luôn Hiện Trần' : 'Luôn Ẩn Trần');
    document.getElementById('txt-ceiling').innerText = label;
    showToast('Chế độ trần: ' + label);
}

let currentView = 'both';
let isExploded = false;
function setViewMode(mode) {
    currentView = mode;
    ['both', 'f1', 'f2'].forEach(m => {
        document.getElementById('btn-' + m).classList.toggle('active', m === mode);
    });
    if (mode === 'both') {
        floor1Group.visible = true; floor2Group.visible = true;
        pinsGroup.children.forEach(p => p.visible = showPins);
        floor2Group.position.y = isExploded ? 4.8 : 0;
    } else if (mode === 'f1') {
        floor1Group.visible = true; floor2Group.visible = false;
        pinsGroup.children.forEach(p => { if (p.userData) p.visible = showPins && (p.userData.floor === 1); });
    } else if (mode === 'f2') {
        floor1Group.visible = false; floor2Group.visible = true; floor2Group.position.y = 0;
        pinsGroup.children.forEach(p => { if (p.userData) p.visible = showPins && (p.userData.floor === 2); });
    }
    edgeGroupT1.visible = showEdges && floor1Group.visible;
    edgeGroupT2.visible = showEdges && floor2Group.visible;
    edgeGroupT2.position.y = floor2Group.position.y;
    renderer.shadowMap.needsUpdate = true;
}

function toggleExploded() {
    isExploded = !isExploded;
    setViewMode('both');
    document.getElementById('btn-explode').classList.toggle('active', isExploded);
    floor2Group.position.y = isExploded ? 4.8 : 0;
    edgeGroupT2.position.y = floor2Group.position.y;
    pinsGroup.children.forEach(p => {
        if (p.userData && p.userData.floor === 2) {
            p.position.y = p.userData.pos[1] + 0.9 + (isExploded ? 4.8 : 0);
        }
    });
    renderer.shadowMap.needsUpdate = true;
}

let allDoorsOpen = false;
function toggleAllDoors() {
    allDoorsOpen = !allDoorsOpen;
    interactiveDoors.forEach(d => { d.isOpen = allDoorsOpen; d.targetT = allDoorsOpen ? 1.0 : 0.0; });
    document.getElementById('txt-doors').innerText = allDoorsOpen ? 'Đóng Tất Cả Cửa' : 'Mở Tất Cả Cửa';
    showToast(allDoorsOpen ? 'Đã MỞ toàn bộ 17 cánh cửa' : 'Đã ĐÓNG toàn bộ cửa');
}

let isNightMode = false;
function toggleLightingMode() {
    isNightMode = !isNightMode;
    document.getElementById('txt-light').innerText = isNightMode ? 'Ban Đêm (Bật Đèn)' : 'Ban Ngày';
    if (isNightMode) {
        scene.background.setHex(0x030712);
        skyDome.visible = false;
        ambientLight.intensity = 0.12;
        hemiLight.intensity = 0.18;
        sunLight.intensity = 0.18;
        fillLight.intensity = 0.14;
        MAT.edgeLineMat.opacity = 0.14;
        MAT.logoWall.emissiveIntensity = 0.55;
        MAT.skyPanel.emissiveIntensity = 0.70;
        MAT.worldMapWall.emissiveIntensity = 0.36;
        if (bloomPass) bloomPass.strength = 0.26;
        showToast('Ban Đêm: Bật rực rỡ hệ trần LED hắt sáng & logo');
    } else {
        scene.background.setHex(0x0b1120);
        skyDome.visible = true;
        ambientLight.intensity = 0.16;
        hemiLight.intensity = 0.28;
        sunLight.intensity = 1.08;
        fillLight.intensity = 0.14;
        MAT.edgeLineMat.opacity = 0.18;
        MAT.logoWall.emissiveIntensity = 0.20;
        MAT.skyPanel.emissiveIntensity = 0.38;
        MAT.worldMapWall.emissiveIntensity = 0.14;
        if (bloomPass) bloomPass.strength = 0.11;
        showToast('Ban Ngày: Ánh sáng tương phản kiến trúc 3 sắc độ');
    }
}

let qualityMode = isMobileDevice ? 'smooth' : 'ultra';
function syncQualityUI() {
    const btn = document.getElementById('btn-quality');
    const txt = document.getElementById('txt-quality');
    if (btn) btn.classList.toggle('active', qualityMode === 'ultra');
    if (txt) txt.innerText = qualityMode === 'ultra' ? 'Ultra AAA' : 'Mượt 60FPS';

    const btnRes = document.getElementById('btn-res');
    const txtRes = document.getElementById('txt-res');
    const resLabels = { '2.5x': '2.5x 4K Max', '2.0x': '2.0x Ultra', '1.5x': '1.5x HD', '1.0x': '1.0x Mượt' };
    if (btnRes) btnRes.classList.toggle('active', resMode !== '1.0x');
    if (txtRes) txtRes.innerText = resLabels[resMode] || '2.0x Ultra';

    const btnEdges = document.getElementById('btn-edges');
    if (btnEdges) btnEdges.classList.toggle('active', showEdges);
}

function applyRenderQuality() {
    const px = getEffectivePixelRatio(resMode);
    const desiredShadow = getShadowMapSize(resMode);
    if (desiredShadow !== currentShadowRes) {
        currentShadowRes = desiredShadow;
        sunLight.shadow.mapSize.set(desiredShadow, desiredShadow);
        if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
        renderer.shadowMap.needsUpdate = true;
    }
    renderer.setPixelRatio(px);
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (qualityMode === 'ultra') ensureComposer();
    if (composer) {
        composer.setPixelRatio(px);
        composer.setSize(window.innerWidth, window.innerHeight);
    }
    const invW = 1 / (window.innerWidth * px);
    const invH = 1 / (window.innerHeight * px);
    if (fxaaPass) fxaaPass.material.uniforms['resolution'].value.set(invW, invH);
    if (casPass) casPass.material.uniforms['resolution'].value.set(invW, invH);
    syncQualityUI();
}

function setResolutionMode(mode) {
    if (RES_PRESETS.includes(mode)) resMode = mode;
    applyRenderQuality();
    showToast('Độ phân giải: ' + resMode + (resMode === '2.5x' ? ' (~4K SSAA + 4096 Shadow + CAS)' : ' + CAS Sharpen'));
}

function cycleResolution() {
    const idx = RES_PRESETS.indexOf(resMode);
    resMode = RES_PRESETS[(idx + 1) % RES_PRESETS.length];
    applyRenderQuality();
    const descMap = { '2.5x': '2.5x (~4K Max SSAA)', '2.0x': '2.0x Ultra (2x SSAA)', '1.5x': '1.5x HD', '1.0x': '1.0x Tiết kiệm GPU' };
    showToast('Độ phân giải nội bộ: ' + descMap[resMode]);
}

function toggleEdges() {
    showEdges = !showEdges;
    edgeGroupT1.visible = showEdges && floor1Group.visible;
    edgeGroupT2.visible = showEdges && floor2Group.visible;
    syncQualityUI();
    showToast(showEdges ? 'Đã BẬT đường viền tách khối kiến trúc' : 'Đã TẮT đường viền kiến trúc');
}

function toggleQuality() {
    qualityMode = qualityMode === 'ultra' ? 'smooth' : 'ultra';
    applyRenderQuality();
    showToast(qualityMode === 'ultra' ? 'Ultra AAA: SSAO khe cạnh + Bloom + CAS Sharpen' : 'Chế độ Mượt: Giữ độ nét SSAA, tắt SSAO nặng');
}

let isFanOn = true;
function toggleFan() {
    isFanOn = !isFanOn;
    document.getElementById('btn-fan').classList.toggle('active', isFanOn);
}

let showPins = true;
function togglePins() {
    showPins = !showPins;
    document.getElementById('btn-pins').classList.toggle('active', showPins);
    setViewMode(currentView);
}

function resetCamera() {
    setViewMode('both');
    flyCameraTo(new THREE.Vector3(-1.0, 2.0, 0), new THREE.Vector3(-16.5, 16.5, 18.5), 650);
}
function topDownView() {
    flyCameraTo(new THREE.Vector3(0, 1.5, 0), new THREE.Vector3(0, 27.5, 0.01), 650);
}

let autoRotate = false;
function toggleRotate() {
    autoRotate = !autoRotate;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.0;
    document.getElementById('btn-rotate').classList.toggle('active', autoRotate);
}

function takeScreenshot() {
    renderSceneFrame();
    const a = document.createElement('a');
    a.download = 'NhaKhoa_Pakse_24_11_UltraAAA.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
}

function exportOBJ() {
    const exporter = new THREE.OBJExporter();
    const res1 = exporter.parse(floor1Group);
    const res2 = exporter.parse(floor2Group);
    const result = "# Nha Khoa Ha Noi - Lao (Pakse 24-11)\n" + res1 + "\n" + res2;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([result], { type: 'text/plain' }));
    a.download = 'NhaKhoa_Pakse_24_11_ChiTiet.obj';
    a.click();
    showToast('Đã xuất xong file .OBJ chi tiết cao!');
}

function exportGLTF() {
    const exporter = new THREE.GLTFExporter();
    const expRoot = new THREE.Group();
    expRoot.name = 'NhaKhoa_Pakse_24_11';
    expRoot.add(floor1Group);
    expRoot.add(floor2Group);
    exporter.parse(expRoot, (res) => {
        scene.add(floor1Group);
        scene.add(floor2Group);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(res)], { type: 'application/json' }));
        a.download = 'NhaKhoa_Pakse_24_11_ChiTiet.gltf';
        a.click();
        showToast('Đã xuất xong file .GLTF!');
    }, { binary: false });
}

let toastTimer = null;
function showToast(msg) {
    const t = document.getElementById('toast');
    document.getElementById('toast-msg').innerText = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ----------------------------------------------------------------------------
// AAA POST-PROCESSING PIPELINE (Lazy Init: Auto-Ultra on PC, Light on Mobile)
// ----------------------------------------------------------------------------
let composer = null, ssaoPass = null, bloomPass = null, acesGammaPass = null, fxaaPass = null, casPass = null;
function ensureComposer() {
    if (composer || typeof THREE.EffectComposer === 'undefined' || typeof THREE.SSAOPass === 'undefined') return;
    const pxRatio = renderer.getPixelRatio();
    const rtW = Math.floor(window.innerWidth * pxRatio);
    const rtH = Math.floor(window.innerHeight * pxRatio);
    composer = new THREE.EffectComposer(renderer);
    composer.setPixelRatio(pxRatio);
    composer.setSize(window.innerWidth, window.innerHeight);

    ssaoPass = new THREE.SSAOPass(scene, camera, rtW, rtH);
    ssaoPass.kernelRadius = 0.36;
    ssaoPass.minDistance = 0.00015;
    ssaoPass.maxDistance = 0.012;
    // Skip transparent glass, light halos, edge lines & contact decals during depth/normal AO pass
    ssaoPass.overrideVisibility = function () {
        const cache = this._visibilityCache;
        this.scene.traverse(function (object) {
            cache.set(object, object.visible);
            if (object.isPoints || object.isLine || object.isLineSegments) {
                object.visible = false;
            } else if (object.isMesh && object.material) {
                const m = Array.isArray(object.material) ? object.material[0] : object.material;
                if (m && (m.transparent || m.opacity < 0.99 || m === MAT.skyPanel)) {
                    object.visible = false;
                }
            }
        });
    };
    composer.addPass(ssaoPass);

    bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(rtW, rtH), isNightMode ? 0.26 : 0.11, 0.32, 0.96);
    composer.addPass(bloomPass);

    const ACESSRGBShader = {
        uniforms: {
            tDiffuse: { value: null },
            exposure: { value: renderer.toneMappingExposure }
        },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
            uniform sampler2D tDiffuse;
            uniform float exposure;
            varying vec2 vUv;
            vec3 LinearToSRGB3(vec3 c) {
                return mix(pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) * 1.055 - 0.055, c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308))));
            }
            void main() {
                vec4 tex = texture2D(tDiffuse, vUv);
                vec3 col = tex.rgb * exposure * 0.64;
                col = clamp((col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);
                gl_FragColor = vec4(LinearToSRGB3(col), tex.a);
            }
        `
    };
    acesGammaPass = new THREE.ShaderPass(ACESSRGBShader);
    composer.addPass(acesGammaPass);

    fxaaPass = new THREE.ShaderPass(THREE.FXAAShader);
    fxaaPass.material.uniforms['resolution'].value.set(1 / rtW, 1 / rtH);
    composer.addPass(fxaaPass);

    // 5-Tap AMD CAS Adaptive Sharpening ShaderPass: crisp 4K bevels, seams & textures without edge haloing
    const CASShader = {
        uniforms: {
            tDiffuse: { value: null },
            resolution: { value: new THREE.Vector2(1 / rtW, 1 / rtH) },
            sharpness: { value: 0.58 }
        },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
            uniform sampler2D tDiffuse;
            uniform vec2 resolution;
            uniform float sharpness;
            varying vec2 vUv;
            void main() {
                vec3 c = texture2D(tDiffuse, vUv).rgb;
                vec3 n = texture2D(tDiffuse, vUv + vec2(0.0, resolution.y)).rgb;
                vec3 s = texture2D(tDiffuse, vUv - vec2(0.0, resolution.y)).rgb;
                vec3 e = texture2D(tDiffuse, vUv + vec2(resolution.x, 0.0)).rgb;
                vec3 w = texture2D(tDiffuse, vUv - vec2(resolution.x, 0.0)).rgb;
                vec3 avg = 0.25 * (n + s + e + w);
                float lMax = max(max(dot(c, vec3(0.299, 0.587, 0.114)), dot(n, vec3(0.299, 0.587, 0.114))),
                                 max(dot(s, vec3(0.299, 0.587, 0.114)), max(dot(e, vec3(0.299, 0.587, 0.114)), dot(w, vec3(0.299, 0.587, 0.114)))));
                float lMin = min(min(dot(c, vec3(0.299, 0.587, 0.114)), dot(n, vec3(0.299, 0.587, 0.114))),
                                 min(dot(s, vec3(0.299, 0.587, 0.114)), min(dot(e, vec3(0.299, 0.587, 0.114)), dot(w, vec3(0.299, 0.587, 0.114)))));
                float edgeMask = 1.0 - smoothstep(0.06, 0.34, lMax - lMin);
                vec3 sharp = clamp(c + (c - avg) * sharpness * (0.45 + 0.55 * edgeMask), 0.0, 1.0);
                gl_FragColor = vec4(sharp, 1.0);
            }
        `
    };
    casPass = new THREE.ShaderPass(CASShader);
    composer.addPass(casPass);
}
applyRenderQuality();

// ----------------------------------------------------------------------------
// MAIN RENDER LOOP (60FPS DOOR INTERPOLATION, SMART CEILING, CAMERA FLIGHT)
// ----------------------------------------------------------------------------
window._pauseRenderLoop = false;
function renderSceneFrame() {
    // Smart Ceiling Auto-Visibility: Hide ceiling from high bird's-eye view, show when inside/low angle!
    if (ceilingMode === 'smart') {
        ceilingGroupT1.visible = (camera.position.y < 3.6 && controls.target.y < 3.2) || (currentView === 'both' && !isExploded && camera.position.y < 3.4);
        ceilingGroupT2.visible = (camera.position.y < 6.8 && camera.position.y > 3.1) || (camera.position.y < 6.6 && currentView === 'f2');
    } else if (ceilingMode === 'show') {
        ceilingGroupT1.visible = true;
        ceilingGroupT2.visible = true;
    } else {
        ceilingGroupT1.visible = false;
        ceilingGroupT2.visible = false;
    }

    // Auto-hide 3D room pins when camera is inside a room (prevents pins blocking interior views)
    pinsGroup.visible = showPins && (camera.position.y > 7.5 || camera.position.distanceTo(controls.target) > 9.0);

    // Smooth Door Hinge & Track Animations
    let anyDoorMoved = false;
    interactiveDoors.forEach(d => {
        if (Math.abs(d.currentT - d.targetT) > 0.001) {
            d.currentT += (d.targetT - d.currentT) * 0.14;
            if (d.mode === 'swing') {
                d.pivot.rotation.y = d.currentT * d.openAngle;
            } else {
                d.pivot.position.x = d.currentT * d.slideDist;
            }
            anyDoorMoved = true;
        }
    });
    if (anyDoorMoved) renderer.shadowMap.needsUpdate = true;

    // Fan Rotation
    if (isFanOn) {
        rotatingFans.forEach(f => f.rotation.y += 0.09);
    }

    if (qualityMode === 'ultra' && composer) {
        composer.render();
    } else {
        renderer.render(scene, camera);
    }
}

function animate() {
    requestAnimationFrame(animate);
    if (window._pauseRenderLoop) return;

    // Smooth camera fly-to easing
    if (camAnim) {
        const p = Math.min(1, (performance.now() - camAnim.startTime) / camAnim.duration);
        const ease = 1 - Math.pow(1 - p, 3);
        controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
        if (p >= 1) camAnim = null;
    }

    controls.update();
    renderSceneFrame();
}
requestAnimationFrame(animate);

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    applyRenderQuality();
});
