// ============================================================================
// MODULE 6: APPLICATION CONTROLLER, SMART CEILING, DOOR ANIMATION & EXPORTERS
// ============================================================================

lucide.createIcons();

const canvas = document.getElementById('canvas3d');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1120);
scene.fog = new THREE.FogExp2(0x0b1120, 0.008);

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(-16.5, 16.5, 18.5);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

// Realistic PBR Environment Map (Reflections on Gold, Glass, Chrome, Marble)
scene.environment = createArchitecturalEnv(renderer);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 + 0.08;
controls.minDistance = 1.5;
controls.maxDistance = 55;
controls.target.set(-1.0, 2.0, 0);

// ----------------------------------------------------------------------------
// ARCHITECTURAL LIGHTING RIG
// ----------------------------------------------------------------------------
const ambientLight = new THREE.AmbientLight(0xfff9f0, 0.72);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0xd8cbb8, 0.55);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.25);
sunLight.position.set(-22, 32, -18);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 90;
sunLight.shadow.camera.left = -22;
sunLight.shadow.camera.right = 22;
sunLight.shadow.camera.top = 22;
sunLight.shadow.camera.bottom = -22;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// 2 Strategic Interior PointLights (Keeps shader fast 60FPS while illuminating both floors)
const roomLights = [];
function addRoomLight(x, y, z, color = 0xfff5e4, intensity = 0.85, dist = 22) {
    const l = new THREE.PointLight(color, intensity, dist, 1.2);
    l.position.set(x, y, z);
    scene.add(l);
    roomLights.push({ light: l, baseIntensity: intensity });
}
addRoomLight(-2.0, 2.7, 0.0, 0xfff6e8, 0.75, 22);  // Floor 1 warm interior fill
addRoomLight(-1.0, 6.0, 0.0, 0xfff8ef, 0.75, 22);  // Floor 2 warm interior fill

// ----------------------------------------------------------------------------
// BUILD SCENES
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

// Subtle ground reference grid outside building footprint
const groundGrid = new THREE.GridHelper(36, 36, 0x1e293b, 0x141d2e);
groundGrid.position.y = -0.22;
scene.add(groundGrid);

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
    'rhm_t2': { floor: 2, target: [-7.5, Y2 + 1.2, 3.2], cam: [-5.5, Y2 + 2.1, 1.4] },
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
        const door = doorHits[0].object.userData.doorRef;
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
}

function toggleExploded() {
    isExploded = !isExploded;
    setViewMode('both');
    document.getElementById('btn-explode').classList.toggle('active', isExploded);
    floor2Group.position.y = isExploded ? 4.8 : 0;
    pinsGroup.children.forEach(p => {
        if (p.userData && p.userData.floor === 2) {
            p.position.y = p.userData.pos[1] + 0.9 + (isExploded ? 4.8 : 0);
        }
    });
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
        ambientLight.intensity = 0.28;
        hemiLight.intensity = 0.22;
        sunLight.intensity = 0.25;
        roomLights.forEach(r => r.light.intensity = r.baseIntensity * 1.45);
        showToast('Ban Đêm: Bật rực rỡ hệ trần LED hắt sáng & logo');
    } else {
        scene.background.setHex(0x0b1120);
        ambientLight.intensity = 0.72;
        hemiLight.intensity = 0.55;
        sunLight.intensity = 1.25;
        roomLights.forEach(r => r.light.intensity = r.baseIntensity);
        showToast('Ban Ngày: Ánh sáng mặt trời tự nhiên');
    }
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
    renderer.render(scene, camera);
    const a = document.createElement('a');
    a.download = 'NhaKhoa_Pakse_24_11_HD.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
}

function exportOBJ() {
    const exporter = new THREE.OBJExporter();
    const expScene = new THREE.Scene();
    expScene.add(floor1Group.clone());
    expScene.add(floor2Group.clone());
    const result = exporter.parse(expScene);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([result], { type: 'text/plain' }));
    a.download = 'NhaKhoa_Pakse_24_11_ChiTiet.obj';
    a.click();
    showToast('Đang tải file .OBJ chi tiết cao...');
}

function exportGLTF() {
    const exporter = new THREE.GLTFExporter();
    const expScene = new THREE.Scene();
    expScene.add(floor1Group.clone());
    expScene.add(floor2Group.clone());
    exporter.parse(expScene, (res) => {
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
// MAIN RENDER LOOP (60FPS DOOR INTERPOLATION, SMART CEILING, CAMERA FLIGHT)
// ----------------------------------------------------------------------------
function animate() {
    requestAnimationFrame(animate);

    // Smooth camera fly-to easing
    if (camAnim) {
        const p = Math.min(1, (performance.now() - camAnim.startTime) / camAnim.duration);
        const ease = 1 - Math.pow(1 - p, 3);
        controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
        if (p >= 1) camAnim = null;
    }

    controls.update();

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

    // Smooth Door Hinge & Track Animations
    interactiveDoors.forEach(d => {
        if (Math.abs(d.currentT - d.targetT) > 0.001) {
            d.currentT += (d.targetT - d.currentT) * 0.14;
            if (d.mode === 'swing') {
                d.pivot.rotation.y = d.currentT * d.openAngle;
            } else {
                d.pivot.position.x = d.currentT * d.slideDist;
            }
        }
    });

    // Fan Rotation
    if (isFanOn) {
        rotatingFans.forEach(f => f.rotation.y += 0.09);
    }

    renderer.render(scene, camera);
}
requestAnimationFrame(animate);

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
