/* ===== StudywithMinYeol: Footwear Technical Workspace & Interactive 3D Shoe Anatomy (sm-v50) =====
 * - Clear top-level folder in Sidebar & Mobile Menu ('👟 Chuyên ngành Giày & 3D')
 * - 100% Offline 3D Athletic Sneaker Canvas Renderer with 18 distinct sculpted anatomical parts
 * - Direct Leader-Line Callout Labels (Vietnamese + Traditional Chinese 繁體) on the 3D shoe
 * - Click any part -> highlights exact 3D component, dims surrounding layers (auto X-Ray/Explode for internal parts),
 *   smoothly rotates camera to optimal angle, and explains exact location & function in plain Vietnamese
 * - 3 Technical Diagrams viewer + 278 Traditional Chinese (繁體) Glossary + 80 English Terms
 */
(() => {
  const LAYER_META = {
    upper:    { label: 'Mặt giày (Upper)',        color: '#9b6bce' },
    internal: { label: 'Lớp bên trong (Internal)', color: '#d97706' },
    midsole:  { label: 'Đế trung (Midsole)',      color: '#2563eb' },
    outsole:  { label: 'Đế ngoài (Outsole)',      color: '#0f766e' },
    last:     { label: 'Phom giày (Shoe Last)',   color: '#be185d' }
  };

  // Map each of the 47 diagram codes (#01..#47) to a sculpted 3D mesh group + optimal camera angle + plain Vietnamese spatial description
  const PART_INFO = {
    '#01': { mesh: 'toe_box',         cam: [0.55, 0.28], desc: 'Phần đầu phía trước cùng của mặt giày, bao bọc và bảo vệ các ngón chân.' },
    '#02': { mesh: 'vamp',            cam: [0.42, 0.45], desc: 'Mảnh vải/da chính phủ trên mu bàn chân trước, nối liền từ mũi giày lên tới vùng dây giày.' },
    '#03': { mesh: 'laces',           cam: [0.25, 0.72], desc: 'Hệ thống dây đan chéo trên mu giày dùng để siết chặt và cố định bàn chân.' },
    '#04': { mesh: 'tongue_label',    cam: [0.15, 0.75], desc: 'Tem thương hiệu / tem vải may hoặc ép ngay đỉnh trên cùng của lưỡi giày.' },
    '#05': { mesh: 'tongue',          cam: [0.18, 0.68], desc: 'Miếng đệm mềm nằm ngay dưới hàng dây giày, bảo vệ mu bàn chân khỏi cọ xát.' },
    '#06': { mesh: 'collar',          cam: [-0.55, 0.55], desc: 'Vòng miệng mở phía trên để xỏ chân vào, có đệm mút êm ôm quanh mắt cá chân.' },
    '#07': { mesh: 'toe_bumper',      cam: [0.78, 0.16], desc: 'Lớp vật liệu phụ bọc viền sát mũi giày phía trước để tăng độ bền và chống trầy.' },
    '#08': { mesh: 'eyestay',         cam: [0.35, 0.52], desc: 'Hai dải viền chạy dọc hai bên lưỡi giày, nơi đục các lỗ xỏ dây giày.' },
    '#09': { mesh: 'quarter',         cam: [0.05, 0.18], desc: 'Hai mảng thân giày lớn ở hai bên hông (má trong và má ngoài), nối mũi giày với gót giày.' },
    '#10': { mesh: 'insole',          cam: [0.25, 0.65], desc: 'Tấm đệm lót rời đặt bên trong lòng giày, tiếp xúc trực tiếp với lòng bàn chân.' },
    '#11': { mesh: 'pull_tab',        cam: [-2.45, 0.32], desc: 'Quai vải nhỏ nhô lên ở đỉnh sau gót giúp cầm tay kéo xỏ giày nhanh.' },
    '#12': { mesh: 'collar_lining',   cam: [-0.65, 0.62], desc: 'Lớp vải lót mềm mặt trong của cổ giày, ôm trực tiếp quanh cổ chân.' },
    '#13': { mesh: 'quarter_overlay', cam: [0.05, 0.16], desc: 'Miếng trang trí / khung hỗ trợ ép nổi hoặc may dọc hai bên hông thân giày.' },
    '#14': { mesh: 'heel_counter',    cam: [-2.25, 0.25], desc: 'Miếng nhựa/vật liệu cứng hình chữ U ẩn bên trong gót sau giúp giữ phom gót không bị bẹp.' },
    '#15': { mesh: 'heel_outer',      cam: [-2.55, 0.22], desc: 'Phần mặt ngoài phía sau cùng của giày, bao bọc gót chân.' },
    '#16': { mesh: 'midsole',         cam: [0.12, -0.05], desc: 'Toàn bộ cụm đế bên dưới (gồm đế trung MD + đế cao su RB) nâng đỡ bàn chân.' },
    '#17': { mesh: 'midsole',         cam: [-0.15, 0.05], desc: 'Lớp xốp đàn hồi dày (EVA/MD) nằm giữa mặt giày và đế cao su, giúp giảm chấn khi chạy.' },
    '#18': { mesh: 'strobel',         cam: [0.25, 0.55], desc: 'Tấm vải đế trung may nối kín với mép dưới mặt giày (may la-băng), nằm ngay dưới đệm lót.' },
    '#19': { mesh: 'carbon_plate',    cam: [0.35, -0.42], desc: 'Tấm sợi carbon cứng đặt kẹp giữa đế trung để chống xoắn và tạo lực đẩy.' },
    '#20': { mesh: 'air_cushion',     cam: [-0.55, 0.05], desc: 'Túi khí / bầu hơi đàn hồi đặt trong vùng gót của đế trung giúp giảm sốc.' },
    '#21': { mesh: 'outsole',         cam: [0.25, -1.12], desc: 'Lớp đế cao su cứng dưới cùng tiếp xúc trực tiếp mặt đất, chống trượt và chống mài mòn.' },
    '#22': { mesh: 'toe_box',         cam: [0.65, 0.25], desc: 'Vùng mũi giày phía trước (nhìn góc nghiêng/cắt ngang).' },
    '#23': { mesh: 'vamp',            cam: [0.45, 0.42], desc: 'Lớp vải lưới 3 lớp thoáng khí cấu tạo nên mảng mũi và thân giày.' },
    '#24': { mesh: 'eyestay',         cam: [-0.35, 0.55], desc: 'Lớp gia cố bên trong dải lỗ xỏ dây để dây giày không làm rách lỗ.' },
    '#25': { mesh: 'eyestay',         cam: [-0.25, 0.52], desc: 'Các quai dây đai nhỏ thay thế hoặc hỗ trợ lỗ xỏ dây dọc theo miếng mắt giày.' },
    '#26': { mesh: 'tongue',          cam: [-0.25, 0.58], desc: 'Hai cánh vải nối hai bên mép lưỡi giày vào thân trong, giúp lưỡi giày không bị lệch.' },
    '#27': { mesh: 'tongue',          cam: [-0.15, 0.65], desc: 'Lớp vải lót mặt trong của lưỡi giày, tiếp xúc với mu bàn chân.' },
    '#28': { mesh: 'insole',          cam: [-0.35, 0.62], desc: 'Đệm lót giày bên trong (nhìn từ phía cổ giày vào).' },
    '#29': { mesh: 'collar_lining',   cam: [-1.15, 0.58], desc: 'Lớp lót và gia cố vòng bên trong cổ giày ôm gót chân.' },
    '#30': { mesh: 'heel_outer',      cam: [-2.35, 0.18], desc: 'Miếng ốp bọc ngoài vùng gót sau tạo điểm nhấn và tăng độ cứng.' },
    '#31': { mesh: 'toe_bumper',      cam: [0.95, 0.08], desc: 'Gờ cao su/nhựa nhô lên ở đầu mũi giày bảo vệ chống va đập phía trước.' },
    '#32': { mesh: 'outsole_front',   cam: [0.55, -1.15], desc: 'Mảng đế cao su bám đường ở phần nửa bàn chân trước (dưới mũi).' },
    '#33': { mesh: 'outsole',         cam: [0.25, -1.25], desc: 'Các đường vân, gai nổi trên mặt đáy cao su tạo độ ma sát chống trơn.' },
    '#34': { mesh: 'outsole_front',   cam: [0.45, -1.22], desc: 'Các rãnh cắt ngang dưới mũi đế giúp đế giày dễ uốn cong theo bước chạy.' },
    '#35': { mesh: 'carbon_plate',    cam: [0.15, -1.08], desc: 'Miếng chèn ổn định vùng vòm giữa đế (eo đế) chống vặn xoắn.' },
    '#36': { mesh: 'outsole',         cam: [-0.15, -0.95], desc: 'Phần eo hẹp ở giữa thân/đế giày (eo trong và eo ngoài) ôm theo vòm bàn chân.' },
    '#37': { mesh: 'outsole',         cam: [0.05, -0.88], desc: 'Đường viền mép chu vi xung quanh rìa đế giày.' },
    '#38': { mesh: 'outsole_heel',    cam: [-0.65, -1.15], desc: 'Mảng cao su chịu mài mòn cao đặt dưới gót sau (nơi tiếp đất đầu tiên).' },
    '#39': { mesh: 'quarter',         cam: [0.22, 0.35], desc: 'Toàn bộ phần thân trên của đôi giày (tách lớp trên cùng trong sơ đồ lắp ráp).' },
    '#40': { mesh: 'toe_puff',        cam: [0.68, 0.32], desc: 'Miếng chèn cứng định hình đặt ẩn bên trong mũi giày giúp mũi luôn căng tròn.' },
    '#41': { mesh: 'insole',          cam: [0.25, 0.52], desc: 'Tấm đệm lót nằm trên cùng bên trong lòng giày (lớp #41 khi tách lớp).' },
    '#42': { mesh: 'strobel',         cam: [0.25, 0.44], desc: 'Lớp vải đế trung (may la-băng) ngăn cách đệm lót với đế trung MD.' },
    '#43': { mesh: 'midsole',         cam: [0.22, 0.12], desc: 'Khối đế trung EVA/MD giảm chấn nằm giữa vải đế trung và đế cao su.' },
    '#44': { mesh: 'carbon_plate',    cam: [0.22, -0.18], desc: 'Tấm carbon chống xoắn kẹp trong lòng đế trung (thấy rõ nhất khi tách lớp).' },
    '#45': { mesh: 'outsole',         cam: [0.22, -0.55], desc: 'Tấm đế cao su ngoài nằm ở lớp đáy dưới cùng.' },
    '#46': { mesh: 'heel_counter',    cam: [-2.15, 0.28], desc: 'Miếng cảng bào định hình gót nằm ẩn ở lớp trong gót sau.' },
    '#47': { mesh: 'shoe_last',       cam: [0.35, 0.32], desc: 'Khuôn phom 3D mô phỏng hình bàn chân dùng để gò (vô phom) tạo dáng cho cả đôi giày.' }
  };

  // Key 10 landmark labels shown in "Nhãn chính" mode so the 3D shoe is instantly understandable
  const CORE_LABELS = ['#01', '#02', '#03', '#05', '#06', '#09', '#11', '#15', '#17', '#21'];

  // State
  let fwTab = '3d';
  let selectedCode = '#01';
  let layerFilter = 'all';
  let labelMode = 'core'; // 'core' | 'selected' | 'all'
  let explodeAmt = 0; // 0..1
  let xrayMode = false;
  let showLast = false;

  // Camera spherical coordinates (yaw, pitch, zoom)
  let camYaw = 0.42;
  let camPitch = 0.26;
  let targetYaw = 0.42;
  let targetPitch = 0.26;
  let camZoom = 1.05;

  // Glossary filters
  let zhCat = '';
  let zhQ = '';
  let enCat = '';
  let enQ = '';
  let diagIdx = 1;

  // Animation & canvas refs
  let canvasEl = null;
  let rafId = 0;
  let hitTargets = []; // [{ code, x, y, r }]
  let hoveredCode = '';
  let isDragging = false;
  let lastPtrX = 0;
  let lastPtrY = 0;

  function escH(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function getData() {
    return window.SWM_FOOTWEAR_DATA || { zhTerms: [], enTerms: [], parts: [], zhCategories: [], enCategories: [] };
  }

  function getPart(code) {
    const parts = getData().parts || [];
    return parts.find(p => p.code === code) || parts[0] || null;
  }

  // ===== 3D SNEAKER GEOMETRY GENERATOR (Sculpted Anatomical Polygons) =====
  // Coordinate system: X = heel (-1.35) -> toe (+1.45), Y = bottom (-0.52) -> top (+0.82), Z = inner (-0.48) -> outer (+0.48)
  function makeBox(cx, cy, cz, sx, sy, sz, meshId, baseColor, layer, explodeY, taperX = 0) {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const fz = hz * (1 - taperX);
    const v = [
      [cx - hx, cy - hy, cz - hz], // 0 back-bot-in
      [cx + hx, cy - hy, cz - fz], // 1 front-bot-in
      [cx + hx, cy + hy, cz - fz], // 2 front-top-in
      [cx - hx, cy + hy, cz - hz], // 3 back-top-in
      [cx - hx, cy - hy, cz + hz], // 4 back-bot-out
      [cx + hx, cy - hy, cz + fz], // 5 front-bot-out
      [cx + hx, cy + hy, cz + fz], // 6 front-top-out
      [cx - hx, cy + hy, cz + hz]  // 7 back-top-out
    ];
    const faces = [
      [0, 3, 2, 1], // inner (-z)
      [4, 5, 6, 7], // outer (+z)
      [3, 7, 6, 2], // top (+y)
      [0, 1, 5, 4], // bottom (-y)
      [1, 2, 6, 5], // front (+x)
      [0, 4, 7, 3]  // back (-x)
    ];
    return faces.map(f => ({
      pts: f.map(i => v[i]),
      meshId,
      color: baseColor,
      layer,
      explodeY
    }));
  }

  // Lofted anatomical profile builder along X for realistic sneaker curves
  function makeLoft(slices, meshId, baseColor, layer, explodeY, capEnds = true) {
    // Each slice: { x, yBot, yTop, wBot, wTop }
    const polys = [];
    const rings = slices.map(s => [
      [s.x, s.yBot, -s.wBot], // 0 bot-in
      [s.x, s.yBot,  s.wBot], // 1 bot-out
      [s.x, s.yTop,  s.wTop], // 2 top-out
      [s.x, s.yTop, -s.wTop]  // 3 top-in
    ]);
    for (let i = 0; i < rings.length - 1; i++) {
      const a = rings[i], b = rings[i + 1];
      // Bottom
      polys.push({ pts: [a[0], b[0], b[1], a[1]], meshId, color: baseColor, layer, explodeY });
      // Outer side (+z)
      polys.push({ pts: [a[1], b[1], b[2], a[2]], meshId, color: baseColor, layer, explodeY });
      // Top
      polys.push({ pts: [a[2], b[2], b[3], a[3]], meshId, color: baseColor, layer, explodeY });
      // Inner side (-z)
      polys.push({ pts: [a[3], b[3], b[0], a[0]], meshId, color: baseColor, layer, explodeY });
    }
    if (capEnds && rings.length >= 2) {
      const first = rings[0], last = rings[rings.length - 1];
      polys.push({ pts: [first[0], first[1], first[2], first[3]], meshId, color: baseColor, layer, explodeY });
      polys.push({ pts: [last[3], last[2], last[1], last[0]], meshId, color: baseColor, layer, explodeY });
    }
    return polys;
  }

  function buildSneakerGeometry() {
    const polys = [];
    const push = arr => { for (let i = 0; i < arr.length; i++) polys.push(arr[i]); };

    // 1. OUTSOLE — Heel Crash Pad (#38), Waist/Mid (#21/#36), Forefoot Rubber (#32/#34)
    push(makeLoft([
      { x: -1.32, yBot: -0.47, yTop: -0.41, wBot: 0.24, wTop: 0.27 },
      { x: -0.95, yBot: -0.50, yTop: -0.42, wBot: 0.37, wTop: 0.39 },
      { x: -0.58, yBot: -0.49, yTop: -0.41, wBot: 0.35, wTop: 0.37 }
    ], 'outsole_heel', '#1f2937', 'outsole', -0.56));

    push(makeLoft([
      { x: -0.58, yBot: -0.49, yTop: -0.41, wBot: 0.35, wTop: 0.37 },
      { x: -0.15, yBot: -0.46, yTop: -0.39, wBot: 0.30, wTop: 0.32 },
      { x:  0.32, yBot: -0.49, yTop: -0.41, wBot: 0.40, wTop: 0.42 }
    ], 'outsole', '#334155', 'outsole', -0.54));

    push(makeLoft([
      { x:  0.32, yBot: -0.49, yTop: -0.41, wBot: 0.40, wTop: 0.42 },
      { x:  0.88, yBot: -0.48, yTop: -0.40, wBot: 0.42, wTop: 0.44 },
      { x:  1.28, yBot: -0.41, yTop: -0.34, wBot: 0.31, wTop: 0.33 },
      { x:  1.45, yBot: -0.30, yTop: -0.24, wBot: 0.16, wTop: 0.18 }
    ], 'outsole_front', '#0f766e', 'outsole', -0.56));

    // 2. MIDSOLE (EVA/MD Foam) (#16/#17/#43)
    push(makeLoft([
      { x: -1.36, yBot: -0.40, yTop: -0.08, wBot: 0.29, wTop: 0.32 },
      { x: -0.92, yBot: -0.41, yTop: -0.06, wBot: 0.41, wTop: 0.40 },
      { x: -0.22, yBot: -0.38, yTop: -0.08, wBot: 0.36, wTop: 0.36 },
      { x:  0.42, yBot: -0.40, yTop: -0.11, wBot: 0.44, wTop: 0.43 },
      { x:  1.02, yBot: -0.38, yTop: -0.13, wBot: 0.42, wTop: 0.40 },
      { x:  1.44, yBot: -0.24, yTop: -0.10, wBot: 0.20, wTop: 0.18 }
    ], 'midsole', '#f1f5f9', 'midsole', -0.22));

    // 3. CARBON FIBER PLATE / SHANK (#19/#35/#44)
    push(makeLoft([
      { x: -0.62, yBot: -0.31, yTop: -0.26, wBot: 0.22, wTop: 0.22 },
      { x: -0.05, yBot: -0.29, yTop: -0.24, wBot: 0.24, wTop: 0.24 },
      { x:  0.58, yBot: -0.31, yTop: -0.26, wBot: 0.26, wTop: 0.26 }
    ], 'carbon_plate', '#111827', 'midsole', -0.37));

    // 4. AIR CUSHION WINDOW (#20)
    push(makeBox(-0.88, -0.24, 0, 0.48, 0.14, 0.72, 'air_cushion', '#38bdf8', 'midsole', -0.22, 0.05));

    // 5. STROBEL BOARD (#18/#42)
    push(makeLoft([
      { x: -1.16, yBot: -0.06, yTop: -0.02, wBot: 0.28, wTop: 0.28 },
      { x: -0.20, yBot: -0.06, yTop: -0.02, wBot: 0.29, wTop: 0.29 },
      { x:  0.75, yBot: -0.08, yTop: -0.04, wBot: 0.34, wTop: 0.34 },
      { x:  1.26, yBot: -0.08, yTop: -0.04, wBot: 0.20, wTop: 0.20 }
    ], 'strobel', '#fef3c7', 'internal', 0.04));

    // 6. INSOLE / SOCKLINER (#10/#28/#41)
    push(makeLoft([
      { x: -1.12, yBot:  0.04, yTop:  0.12, wBot: 0.26, wTop: 0.28 },
      { x: -0.22, yBot:  0.02, yTop:  0.09, wBot: 0.27, wTop: 0.29 },
      { x:  0.72, yBot:  0.00, yTop:  0.07, wBot: 0.33, wTop: 0.34 },
      { x:  1.24, yBot:  0.01, yTop:  0.06, wBot: 0.18, wTop: 0.19 }
    ], 'insole', '#f59e0b', 'internal', 0.20));

    // 7. HEEL COUNTER (Cảng bào #14/#46) — Rigid U-cup inside heel
    push(makeLoft([
      { x: -1.26, yBot: -0.02, yTop: 0.46, wBot: 0.27, wTop: 0.24 },
      { x: -0.96, yBot: -0.02, yTop: 0.38, wBot: 0.34, wTop: 0.30 },
      { x: -0.74, yBot: -0.02, yTop: 0.26, wBot: 0.33, wTop: 0.30 }
    ], 'heel_counter', '#ea580c', 'internal', 0.32));

    // 8. TOE PUFF (#40) — Internal stiffener dome
    push(makeLoft([
      { x: 0.92, yBot: -0.04, yTop: 0.18, wBot: 0.34, wTop: 0.28 },
      { x: 1.24, yBot: -0.04, yTop: 0.10, wBot: 0.24, wTop: 0.18 }
    ], 'toe_puff', '#fb923c', 'internal', 0.34));

    // 9. UPPER — TOE BUMPER / OVERLAY (#07/#31)
    push(makeLoft([
      { x: 1.04, yBot: -0.12, yTop: 0.08, wBot: 0.41, wTop: 0.37 },
      { x: 1.34, yBot: -0.11, yTop: 0.06, wBot: 0.28, wTop: 0.23 },
      { x: 1.48, yBot: -0.09, yTop: 0.02, wBot: 0.14, wTop: 0.11 }
    ], 'toe_bumper', '#7c3aed', 'upper', 0.42));

    // 10. UPPER — TOE BOX (#01/#22)
    push(makeLoft([
      { x: 0.86, yBot: -0.06, yTop: 0.24, wBot: 0.42, wTop: 0.36 },
      { x: 1.18, yBot: -0.04, yTop: 0.17, wBot: 0.34, wTop: 0.26 },
      { x: 1.42, yBot: -0.02, yTop: 0.07, wBot: 0.19, wTop: 0.13 }
    ], 'toe_box', '#c4b5fd', 'upper', 0.44));

    // 11. UPPER — VAMP (#02/#23)
    push(makeLoft([
      { x: 0.36, yBot: -0.06, yTop: 0.46, wBot: 0.43, wTop: 0.33 },
      { x: 0.88, yBot: -0.06, yTop: 0.25, wBot: 0.42, wTop: 0.35 }
    ], 'vamp', '#ddd6fe', 'upper', 0.44));

    // 12. UPPER — QUARTER (Shoe Body #09/#39)
    push(makeLoft([
      { x: -0.92, yBot: -0.06, yTop: 0.56, wBot: 0.41, wTop: 0.34 },
      { x: -0.35, yBot: -0.06, yTop: 0.54, wBot: 0.41, wTop: 0.34 },
      { x:  0.36, yBot: -0.06, yTop: 0.46, wBot: 0.43, wTop: 0.34 }
    ], 'quarter', '#a78bfa', 'upper', 0.44));

    // 13. UPPER — QUARTER OVERLAY / SIDE TRIM (#13) — both sides
    push(makeBox(-0.08, 0.19,  0.41, 0.72, 0.16, 0.06, 'quarter_overlay', '#ec4899', 'upper', 0.46, 0.15));
    push(makeBox(-0.08, 0.19, -0.41, 0.72, 0.16, 0.06, 'quarter_overlay', '#ec4899', 'upper', 0.46, 0.15));

    // 14. UPPER — HEEL OUTER & FOXING (#15/#30)
    push(makeLoft([
      { x: -1.34, yBot: -0.06, yTop: 0.58, wBot: 0.30, wTop: 0.25 },
      { x: -0.92, yBot: -0.06, yTop: 0.56, wBot: 0.41, wTop: 0.34 }
    ], 'heel_outer', '#8b5cf6', 'upper', 0.44));

    // 15. UPPER — EYESTAY (#08/#24/#25) — raised strips on both sides of laces
    push(makeBox(0.28, 0.46,  0.24, 0.66, 0.12, 0.09, 'eyestay', '#6d28d9', 'upper', 0.48, 0.12));
    push(makeBox(0.28, 0.46, -0.24, 0.66, 0.12, 0.09, 'eyestay', '#6d28d9', 'upper', 0.48, 0.12));

    // 16. UPPER — TONGUE (#05/#26/#27) & TONGUE LABEL (#04)
    push(makeLoft([
      { x: -0.14, yBot: 0.52, yTop: 0.76, wBot: 0.21, wTop: 0.19 },
      { x:  0.18, yBot: 0.44, yTop: 0.62, wBot: 0.22, wTop: 0.21 },
      { x:  0.54, yBot: 0.30, yTop: 0.42, wBot: 0.21, wTop: 0.20 }
    ], 'tongue', '#f472b6', 'upper', 0.58));
    push(makeBox(-0.05, 0.72, 0, 0.14, 0.07, 0.22, 'tongue_label', '#be185d', 'upper', 0.62));

    // 17. UPPER — SHOELACES (#03) — 4 crisp cross-straps
    [0.52, 0.38, 0.24, 0.10].forEach((lx, idx) => {
      const ly = 0.43 + idx * 0.065;
      push(makeBox(lx, ly, 0, 0.06, 0.04, 0.46, 'laces', '#ffffff', 'upper', 0.56));
    });

    // 18. UPPER — ANKLE COLLAR (#06) & COLLAR LINING (#12/#29)
    push(makeLoft([
      { x: -1.24, yBot: 0.55, yTop: 0.68, wBot: 0.28, wTop: 0.25 },
      { x: -0.78, yBot: 0.52, yTop: 0.65, wBot: 0.35, wTop: 0.31 },
      { x: -0.34, yBot: 0.50, yTop: 0.62, wBot: 0.32, wTop: 0.28 }
    ], 'collar', '#7c3aed', 'upper', 0.50));
    push(makeBox(-0.78, 0.57, 0, 0.58, 0.14, 0.44, 'collar_lining', '#fda4af', 'upper', 0.50));

    // 19. UPPER — HEEL PULL TAB (#11)
    push(makeBox(-1.26, 0.72, 0, 0.11, 0.18, 0.12, 'pull_tab', '#ec4899', 'upper', 0.54));

    // 20. SHOE LAST (Phom giày #47) — Foot-shaped form shown when selected or toggled
    push(makeLoft([
      { x: -1.06, yBot: 0.08, yTop: 0.74, wBot: 0.23, wTop: 0.20 },
      { x: -0.42, yBot: 0.06, yTop: 0.62, wBot: 0.26, wTop: 0.22 },
      { x:  0.34, yBot: 0.04, yTop: 0.42, wBot: 0.31, wTop: 0.25 },
      { x:  1.12, yBot: 0.04, yTop: 0.19, wBot: 0.26, wTop: 0.20 },
      { x:  1.34, yBot: 0.05, yTop: 0.12, wBot: 0.14, wTop: 0.10 }
    ], 'shoe_last', '#fb7185', 'last', 0.78));

    return polys;
  }

  const SHOE_POLYS = buildSneakerGeometry();

  // ===== 3D PROJECTION & SHADING HELPERS =====
  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  function rotPoint(p, yaw, pitch, expY) {
    const x = p[0], y = p[1] + expY, z = p[2];
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    return [x1, y2, z2];
  }

  function projectPoint(p3, w, h, zoom) {
    const fov = 4.6;
    const dist = 4.6;
    const sc = (Math.min(w, h) * 0.42 * zoom * fov) / (dist - p3[2]);
    return [w * 0.5 + p3[0] * sc, h * 0.52 - p3[1] * sc, p3[2]];
  }

  function shadeColor(hex, intensity, isSelected) {
    if (isSelected) {
      // Vivid glowing coral-gold highlight for the selected part
      const pulse = 0.88 + 0.12 * Math.sin(performance.now() * 0.006);
      const r = Math.min(255, Math.round(255 * pulse));
      const g = Math.min(255, Math.round((105 + 85 * intensity) * pulse));
      const b = Math.min(255, Math.round((45 + 35 * intensity) * pulse));
      return `rgb(${r},${g},${b})`;
    }
    const [r, g, b] = hexToRgb(hex);
    const k = 0.48 + 0.58 * intensity;
    return `rgb(${Math.min(255, Math.round(r * k))},${Math.min(255, Math.round(g * k))},${Math.min(255, Math.round(b * k))})`;
  }

  function draw3DScene() {
    if (!canvasEl || !document.body.contains(canvasEl)) {
      rafId = 0;
      return;
    }

    // Smooth camera easing
    camYaw += (targetYaw - camYaw) * 0.14;
    camPitch += (targetPitch - camPitch) * 0.14;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvasEl.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(300, Math.round(rect.height));
    if (canvasEl.width !== w * dpr || canvasEl.height !== h * dpr) {
      canvasEl.width = w * dpr;
      canvasEl.height = h * dpr;
    }

    const ctx = canvasEl.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    // Studio pastel gradient background
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#fdf9ff');
    bg.addColorStop(0.65, '#f6f0ff');
    bg.addColorStop(1, '#efe7fb');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle ground shadow ellipse
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.82, w * 0.30 * camZoom, h * 0.055 * camZoom, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(109, 63, 179, 0.10)';
    ctx.fill();
    ctx.restore();

    const selInfo = PART_INFO[selectedCode] || PART_INFO['#01'];
    const selMesh = selInfo.mesh;
    const selPart = getPart(selectedCode);
    const isInternalSel = selPart && (selPart.layer === 'internal' || selPart.layer === 'last');

    // Light direction (normalized)
    const lx = 0.35, ly = 0.72, lz = 0.60;

    // Transform & depth-sort polygons
    const renderList = [];
    for (let i = 0; i < SHOE_POLYS.length; i++) {
      const poly = SHOE_POLYS[i];
      if (poly.layer === 'last' && !showLast && selMesh !== 'shoe_last') continue;
      if (layerFilter !== 'all' && poly.layer !== layerFilter && poly.meshId !== selMesh) continue;

      const exp = poly.explodeY * explodeAmt;
      const rPts = poly.pts.map(p => rotPoint(p, camYaw, camPitch, exp));
      const p2 = rPts.map(p => projectPoint(p, w, h, camZoom));

      // Compute face normal for lighting
      const ax = rPts[1][0] - rPts[0][0], ay = rPts[1][1] - rPts[0][1], az = rPts[1][2] - rPts[0][2];
      const bx = rPts[2][0] - rPts[0][0], by = rPts[2][1] - rPts[0][1], bz = rPts[2][2] - rPts[0][2];
      let nx = ay * bz - az * by;
      let ny = az * bx - ax * bz;
      let nz = ax * by - ay * bx;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      nx /= nLen; ny /= nLen; nz /= nLen;

      const depth = (rPts[0][2] + rPts[1][2] + rPts[2][2] + rPts[3][2]) * 0.25;
      const dot = Math.abs(nx * lx + ny * ly + nz * lz);
      renderList.push({ p2, depth, dot, poly });
    }

    renderList.sort((a, b) => a.depth - b.depth);

    for (let i = 0; i < renderList.length; i++) {
      const { p2, dot, poly } = renderList[i];
      const isSel = poly.meshId === selMesh;

      let alpha = 1;
      if (xrayMode && !isSel) {
        alpha = poly.layer === 'upper' ? 0.16 : 0.32;
      } else if (isInternalSel && !isSel && poly.layer === 'upper') {
        // Automatically make outer upper semi-transparent when inspecting an internal part (e.g. Cảng bào, Đệm lót, Vải đế trung)
        alpha = 0.24;
      } else if (poly.layer === 'last' && !isSel) {
        alpha = 0.45;
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(p2[0][0], p2[0][1]);
      ctx.lineTo(p2[1][0], p2[1][1]);
      ctx.lineTo(p2[2][0], p2[2][1]);
      ctx.lineTo(p2[3][0], p2[3][1]);
      ctx.closePath();
      ctx.fillStyle = shadeColor(poly.color, dot, isSel);
      ctx.fill();
      ctx.lineWidth = isSel ? 1.35 : 0.65;
      ctx.strokeStyle = isSel ? '#9a3412' : 'rgba(51, 35, 84, 0.22)';
      ctx.stroke();
      ctx.restore();
    }

    // Exploded layer helper labels on the left margin when explodeAmt > 0.25
    if (explodeAmt > 0.25) {
      const layerBands = [
        { y: 0.46 * explodeAmt + 0.32, txt: 'Mặt giày (Upper)', col: '#7c3aed' },
        { y: 0.16 * explodeAmt + 0.04, txt: 'Lót & Vải đế trung', col: '#d97706' },
        { y: -0.24 * explodeAmt - 0.22, txt: 'Đế trung MD + Carbon', col: '#2563eb' },
        { y: -0.56 * explodeAmt - 0.44, txt: 'Đế cao su (Outsole)', col: '#0f766e' }
      ];
      ctx.save();
      ctx.font = '700 11px system-ui, -apple-system, sans-serif';
      layerBands.forEach(b => {
        const pt = projectPoint([0, b.y, 0], w, h, camZoom);
        ctx.fillStyle = b.col;
        ctx.fillText('▸ ' + b.txt, 12, Math.max(22, Math.min(h - 14, pt[1])));
      });
      ctx.restore();
    }

    // ===== ANATOMICAL CALLOUT PINS & LEADER LINES =====
    const parts = getData().parts || [];
    hitTargets = [];
    const pinsToDraw = [];

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (p.layer === 'last' && !showLast && p.code !== selectedCode) continue;
      if (layerFilter !== 'all' && p.layer !== layerFilter && p.code !== selectedCode) continue;

      const isSel = p.code === selectedCode;
      const isHov = p.code === hoveredCode;
      const isCore = CORE_LABELS.includes(p.code);

      const showPin = isSel || isHov || (labelMode === 'all') || (labelMode === 'core' && isCore);
      if (!showPin) continue;

      const r3 = rotPoint(p.pos, camYaw, camPitch, p.explodeY * explodeAmt);
      const pr = projectPoint(r3, w, h, camZoom);
      pinsToDraw.push({ part: p, x: pr[0], y: pr[1], z: pr[2], isSel, isHov });
    }

    // Draw non-selected first, selected on top
    pinsToDraw.sort((a, b) => (a.isSel ? 1 : 0) - (b.isSel ? 1 : 0) || a.z - b.z);

    for (let i = 0; i < pinsToDraw.length; i++) {
      const item = pinsToDraw[i];
      const { part, x, y, isSel, isHov } = item;
      const lm = LAYER_META[part.layer] || LAYER_META.upper;
      const showFullBadge = isSel || isHov || labelMode === 'core';

      // Anchor dot directly on the 3D shoe surface
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, isSel ? 7 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isSel ? '#ea580c' : lm.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      if (showFullBadge) {
        // Compute smart callout offset away from shoe center so label doesn't block the shoe
        const dx = x < w * 0.5 ? -1 : 1;
        const dy = y < h * 0.52 ? -1 : 1;
        const offX = dx * (isSel ? 36 : 24);
        const offY = dy * (isSel ? 28 : 20);
        const bx = Math.max(76, Math.min(w - 76, x + offX));
        const by = Math.max(22, Math.min(h - 20, y + offY));

        // Leader line
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(bx, by);
        ctx.strokeStyle = isSel ? '#ea580c' : 'rgba(91, 33, 182, 0.55)';
        ctx.lineWidth = isSel ? 2 : 1.2;
        ctx.stroke();

        // Pill text: "#01 Mũi giày · 鞋頭"
        const shortVi = part.vi.split('/')[0].split('(')[0].trim();
        const labelTxt = `${part.code} ${shortVi} · ${part.zh.split('/')[0].trim()}`;
        ctx.font = isSel ? '700 12px system-ui, -apple-system, sans-serif' : '600 10.5px system-ui, -apple-system, sans-serif';
        const tw = ctx.measureText(labelTxt).width;
        const pw = tw + 14;
        const ph = isSel ? 24 : 20;
        const px = Math.max(6, Math.min(w - pw - 6, bx - pw / 2));
        const py = by - ph / 2;

        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 999);
        ctx.fillStyle = isSel ? '#ea580c' : 'rgba(255, 255, 255, 0.94)';
        ctx.fill();
        ctx.lineWidth = isSel ? 1.5 : 1;
        ctx.strokeStyle = isSel ? '#fff7ed' : lm.color;
        ctx.stroke();

        ctx.fillStyle = isSel ? '#ffffff' : '#1f1635';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelTxt, px + pw / 2, py + ph / 2 + 0.5);

        hitTargets.push({ code: part.code, x: px + pw / 2, y: py + ph / 2, r: Math.max(pw / 2, 20), px, py, pw, ph });
      }
      hitTargets.push({ code: part.code, x, y, r: 14 });
      ctx.restore();
    }

    // Subtle helper hint in bottom-right corner
    ctx.save();
    ctx.font = '500 11px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = 'rgba(76, 29, 149, 0.6)';
    ctx.textAlign = 'right';
    ctx.fillText('Kéo để xoay 360° · Cuộn để phóng to · Bấm vào nhãn để xem chi tiết', w - 12, h - 10);
    ctx.restore();

    ctx.restore();
    rafId = requestAnimationFrame(draw3DScene);
  }

  function start3DLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    canvasEl = document.getElementById('swmShoe3DCanvas');
    if (!canvasEl) return;

    const findHit = (cx, cy) => {
      for (let i = hitTargets.length - 1; i >= 0; i--) {
        const t = hitTargets[i];
        if (t.pw && cx >= t.px && cx <= t.px + t.pw && cy >= t.py && cy <= t.py + t.ph) return t.code;
        if (Math.hypot(cx - t.x, cy - t.y) <= t.r) return t.code;
      }
      return '';
    };

    let dragMoved = false;
    canvasEl.onpointerdown = e => {
      isDragging = true;
      dragMoved = false;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      canvasEl.setPointerCapture && canvasEl.setPointerCapture(e.pointerId);
    };
    canvasEl.onpointermove = e => {
      const r = canvasEl.getBoundingClientRect();
      const cx = e.clientX - r.left, cy = e.clientY - r.top;
      if (isDragging) {
        const dx = e.clientX - lastPtrX;
        const dy = e.clientY - lastPtrY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
        targetYaw += dx * 0.01;
        targetPitch = Math.max(-1.45, Math.min(1.45, targetPitch + dy * 0.01));
        lastPtrX = e.clientX;
        lastPtrY = e.clientY;
      } else {
        hoveredCode = findHit(cx, cy);
        canvasEl.style.cursor = hoveredCode ? 'pointer' : 'grab';
      }
    };
    canvasEl.onpointerup = e => {
      isDragging = false;
      if (!dragMoved) {
        const r = canvasEl.getBoundingClientRect();
        const hit = findHit(e.clientX - r.left, e.clientY - r.top);
        if (hit) selectPart(hit);
      }
    };
    canvasEl.onwheel = e => {
      e.preventDefault();
      camZoom = Math.max(0.65, Math.min(1.75, camZoom + (e.deltaY < 0 ? 0.08 : -0.08)));
    };

    rafId = requestAnimationFrame(draw3DScene);
  }

  function selectPart(code) {
    const p = getPart(code);
    if (!p) return;
    selectedCode = p.code;
    const info = PART_INFO[p.code];
    if (info && info.cam) {
      targetYaw = info.cam[0];
      targetPitch = info.cam[1];
    }
    if (p.layer === 'last') showLast = true;
    if (p.layer === 'internal' && explodeAmt < 0.35) {
      // Gently separate layers so internal parts (Cảng bào, Đệm lót, Vải đế trung) are immediately visible
      explodeAmt = 0.45;
      const sl = document.getElementById('swmFwExplode');
      if (sl) sl.value = String(Math.round(explodeAmt * 100));
    }
    updateSelectedCard();
    // Highlight active item in list
    document.querySelectorAll('.swm-fw-part-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.fwSelect === selectedCode);
    });
  }

  function updateSelectedCard() {
    const box = document.getElementById('swmFwSelectedCard');
    if (!box) return;
    const p = getPart(selectedCode);
    if (!p) return;
    const lm = LAYER_META[p.layer] || LAYER_META.upper;
    const info = PART_INFO[p.code] || { desc: 'Bộ phận cấu thành giày thể thao.' };
    box.innerHTML = `
      <div class="swm-fw-sel-top">
        <span class="pill" style="background:${lm.color};color:#fff;font-weight:700">${escH(p.code)}</span>
        <span class="pill" style="background:#fff0f6;color:#9d2458">🇹🇼 繁體 Phồn thể</span>
        <span class="pill">${escH(lm.label)}</span>
        <span class="small" style="color:var(--muted)">Sơ đồ ${p.diagram}</span>
      </div>
      <div class="swm-fw-sel-main">
        <div>
          <div class="swm-fw-sel-zh">${escH(p.zh)} <span class="swm-fw-sel-py">${escH(p.py)}</span></div>
          <div class="swm-fw-sel-vi">🇻🇳 ${escH(p.vi)}</div>
          <div class="swm-fw-sel-en">🇬🇧 ${escH(p.en)}</div>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <button type="button" class="soft swm-xs-btn" data-say="${escH(p.zh)}" data-lang="zh-TW">🔊 Đọc 繁體</button>
          <button type="button" class="soft swm-xs-btn" data-say="${escH(p.en)}" data-lang="en">🔊 Đọc EN</button>
          <button type="button" class="secondary swm-xs-btn" data-fw-jump-diag="${p.diagram}">🖼️ Xem Sơ đồ ${p.diagram}</button>
        </div>
      </div>
      <div class="swm-fw-sel-desc">📍 <b>Vị trí &amp; Chức năng:</b> ${escH(info.desc)}</div>
    `;
  }

  // ===== RENDER FOOTWEAR WORKSPACE (#footwearView) =====
  function renderFootwear() {
    const el = document.getElementById('footwearView');
    if (!el) return;
    const data = getData();
    const parts = data.parts || [];
    const zhTerms = data.zhTerms || [];
    const enTerms = data.enTerms || [];

    let body = '';

    if (fwTab === '3d') {
      const filteredParts = parts.filter(p => layerFilter === 'all' || p.layer === layerFilter);
      body = `
        <div class="swm-fw-3d-layout">
          <div class="panel swm-fw-3d-stage" style="margin-bottom:0">
            <div class="swm-fw-controls">
              <div class="row" style="gap:6px;flex-wrap:wrap">
                <button type="button" class="secondary swm-xs-btn" data-fw-cam="0.42,0.26">👟 Góc 3/4</button>
                <button type="button" class="secondary swm-xs-btn" data-fw-cam="0.05,0.14">➡️ Mặt ngoài</button>
                <button type="button" class="secondary swm-xs-btn" data-fw-cam="-2.50,0.22">🔙 Gót sau</button>
                <button type="button" class="secondary swm-xs-btn" data-fw-cam="0.18,0.85">⬇️ Từ trên</button>
                <button type="button" class="secondary swm-xs-btn" data-fw-cam="0.25,-1.18">⬆️ Lật đế dưới</button>
                <button type="button" class="${xrayMode ? '' : 'soft'} swm-xs-btn" id="swmFwXrayBtn">👁️ X-Ray</button>
                <button type="button" class="${showLast ? '' : 'soft'} swm-xs-btn" id="swmFwLastBtn">🦶 Phom giày</button>
              </div>
              <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px">
                <label class="small" style="display:flex;align-items:center;gap:6px;margin:0">
                  💥 Tách lớp:
                  <input type="range" id="swmFwExplode" min="0" max="100" value="${Math.round(explodeAmt * 100)}" style="width:120px">
                </label>
                <select id="swmFwLabelMode" style="width:auto;padding:4px 8px;font-size:12px">
                  <option value="core" ${labelMode === 'core' ? 'selected' : ''}>🏷️ 10 bộ phận chính</option>
                  <option value="selected" ${labelMode === 'selected' ? 'selected' : ''}>🎯 Chỉ bộ phận đang chọn</option>
                  <option value="all" ${labelMode === 'all' ? 'selected' : ''}>📌 Tất cả nhãn lớp đang xem</option>
                </select>
              </div>
            </div>
            <div class="swm-fw-canvas-wrap">
              <canvas id="swmShoe3DCanvas" class="swm-fw-canvas"></canvas>
            </div>
            <div id="swmFwSelectedCard" class="swm-fw-sel-card"></div>
          </div>

          <div class="panel swm-fw-part-rail" style="margin-bottom:0">
            <h4 style="margin:0 0 8px">📋 Chọn bộ phận (${filteredParts.length}/${parts.length})</h4>
            <div class="chips" style="margin-bottom:8px">
              <button type="button" class="chip ${layerFilter === 'all' ? 'on' : ''}" data-fw-layer="all">Tất cả</button>
              <button type="button" class="chip ${layerFilter === 'upper' ? 'on' : ''}" data-fw-layer="upper">Mặt giày</button>
              <button type="button" class="chip ${layerFilter === 'internal' ? 'on' : ''}" data-fw-layer="internal">Bên trong</button>
              <button type="button" class="chip ${layerFilter === 'midsole' ? 'on' : ''}" data-fw-layer="midsole">Đế trung</button>
              <button type="button" class="chip ${layerFilter === 'outsole' ? 'on' : ''}" data-fw-layer="outsole">Đế ngoài</button>
              <button type="button" class="chip ${layerFilter === 'last' ? 'on' : ''}" data-fw-layer="last">Phom</button>
            </div>
            <div class="swm-fw-part-list">
              ${filteredParts.map(p => {
                const lm = LAYER_META[p.layer] || LAYER_META.upper;
                return `<button type="button" class="swm-fw-part-btn ${p.code === selectedCode ? 'active' : ''}" data-fw-select="${escH(p.code)}">
                  <span class="swm-fw-dot" style="background:${lm.color}"></span>
                  <span class="swm-fw-code">${escH(p.code)}</span>
                  <span class="swm-fw-names"><b>${escH(p.zh)}</b> · ${escH(p.vi)}<br><span class="small">${escH(p.en)}</span></span>
                </button>`;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (fwTab === 'diagrams') {
      const diagParts = parts.filter(p => p.diagram === diagIdx);
      body = `
        <div class="panel">
          <div class="panel-head">
            <h3>🖼️ Sơ đồ Giải phẫu Giày Kỹ thuật (Bản vẽ #01 – #47)</h3>
            <div class="seg">
              <button type="button" class="${diagIdx === 1 ? 'on' : ''}" data-fw-diag="1">Sơ đồ 1 (#01–#21)</button>
              <button type="button" class="${diagIdx === 2 ? 'on' : ''}" data-fw-diag="2">Sơ đồ 2 (#22–#38)</button>
              <button type="button" class="${diagIdx === 3 ? 'on' : ''}" data-fw-diag="3">Sơ đồ 3 (#39–#47)</button>
            </div>
          </div>
          <div class="swm-fw-diag-wrap">
            <img src="./images/footwear-diagram-${diagIdx}.png" alt="Sơ đồ kỹ thuật giày ${diagIdx}" class="swm-fw-diag-img">
          </div>
          <h4 style="margin:14px 0 8px">Bảng chú thích Sơ đồ ${diagIdx} (Bấm mã để xem nổi bật trên 3D)</h4>
          <div class="table-wrap"><table>
            <thead><tr><th style="width:70px">Mã</th><th>繁體中文 (Phồn thể)</th><th>Pinyin</th><th>Tiếng Việt</th><th>English</th><th style="width:92px">3D</th></tr></thead>
            <tbody>${diagParts.map(p => `<tr>
              <td><span class="pill">${escH(p.code)}</span></td>
              <td><strong style="font-size:16px">${escH(p.zh)}</strong> <button class="icon" data-say="${escH(p.zh)}" data-lang="zh-TW">🔊</button></td>
              <td class="small">${escH(p.py)}</td>
              <td><b>${escH(p.vi)}</b></td>
              <td class="small">${escH(p.en)}</td>
              <td><button type="button" class="soft swm-xs-btn" data-fw-go3d="${escH(p.code)}">🧊 Xem 3D</button></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>
      `;
    } else if (fwTab === 'zh') {
      const q = zhQ.trim().toLowerCase();
      const list = zhTerms.filter(t =>
        (!zhCat || t.cat === zhCat) &&
        (!q || [t.zh, t.py, t.en, t.vi, t.note, t.cat].some(s => String(s || '').toLowerCase().includes(q)))
      );
      body = `
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3 style="margin-bottom:2px">🇹🇼 Kho Từ vựng Chuyên ngành Giày · 繁體中文 (${zhTerms.length} từ)</h3>
              <div class="small" style="color:var(--muted)">Chữ Phồn thể (Traditional Chinese) — đã đồng bộ sang tab <b>Chinese · HSK &amp; 繁體 → 👟 Chuyên ngành Giày · 繁體</b> (tách riêng khỏi HSK).</div>
            </div>
            <button type="button" class="soft swm-xs-btn" data-fw-open-zh-center="1">🀄 Mở trong Chinese Center</button>
          </div>
          <div class="row" style="margin-bottom:10px;gap:8px;flex-wrap:wrap">
            <input id="fwZhQ" value="${escH(zhQ)}" placeholder="🔍 Tìm Phồn thể, Pinyin, tiếng Việt, English, #01..." style="min-width:220px;flex:1">
            <select id="fwZhCat" style="width:auto;max-width:260px">
              <option value="">Tất cả nhóm (${zhTerms.length})</option>
              ${(data.zhCategories || []).map(c => `<option value="${escH(c)}" ${zhCat === c ? 'selected' : ''}>${escH(c)}</option>`).join('')}
            </select>
          </div>
          <div class="table-wrap"><table>
            <thead><tr><th style="width:42px"></th><th>繁體中文</th><th>Pinyin</th><th>Tiếng Việt</th><th>English</th><th style="width:110px">Sơ đồ / 3D</th></tr></thead>
            <tbody>${list.map(t => {
              const c0 = (t.codes && t.codes[0]) || '';
              return `<tr>
                <td><button class="icon" data-say="${escH(t.zh)}" data-lang="zh-TW">🔊</button></td>
                <td><strong style="font-size:17px">${escH(t.zh)}</strong></td>
                <td class="small">${escH(t.py)}</td>
                <td><b>${escH(t.vi)}</b>${t.note ? `<div class="small" style="color:var(--muted)">${escH(t.note)}</div>` : ''}</td>
                <td class="small" style="color:var(--accent);font-weight:600">${escH(t.en)}</td>
                <td>${c0 ? `<button type="button" class="soft swm-xs-btn" data-fw-go3d="${escH(c0)}">🧊 3D ${escH(c0)}</button>` : `<span class="small">${escH(t.cat.replace(/^\d+\.\s*/, ''))}</span>`}</td>
              </tr>`;
            }).join('')}</tbody>
          </table></div>
        </div>
      `;
    } else if (fwTab === 'en') {
      const q = enQ.trim().toLowerCase();
      const list = enTerms.filter(t =>
        (!enCat || t.cat === enCat) &&
        (!q || [t.en, t.zh, t.py, t.vi, t.note, t.cat].some(s => String(s || '').toLowerCase().includes(q)))
      );
      body = `
        <div class="panel">
          <div class="panel-head">
            <h3>🇬🇧 Thuật ngữ Chuyên ngành Giày Tiếng Anh (${enTerms.length} từ)</h3>
          </div>
          <div class="row" style="margin-bottom:10px;gap:8px;flex-wrap:wrap">
            <input id="fwEnQ" value="${escH(enQ)}" placeholder="🔍 Tìm English (MD, RB, Lasting, Strobel...), Phồn thể, tiếng Việt..." style="min-width:220px;flex:1">
            <select id="fwEnCat" style="width:auto;max-width:260px">
              <option value="">Tất cả nhóm (${enTerms.length})</option>
              ${(data.enCategories || []).map(c => `<option value="${escH(c)}" ${enCat === c ? 'selected' : ''}>${escH(c)}</option>`).join('')}
            </select>
          </div>
          <div class="table-wrap"><table>
            <thead><tr><th style="width:42px"></th><th>English</th><th>繁體中文 &amp; Pinyin</th><th>Tiếng Việt</th><th style="width:100px">3D</th></tr></thead>
            <tbody>${list.map(t => {
              const c0 = (t.codes && t.codes[0]) || '';
              return `<tr>
                <td><button class="icon" data-say="${escH(t.en)}" data-lang="en">🔊</button></td>
                <td><b>${escH(t.en)}</b></td>
                <td><span style="font-size:15px;font-weight:600">${escH(t.zh)}</span> <span class="small">(${escH(t.py)})</span></td>
                <td>${escH(t.vi)}${t.note ? `<div class="small" style="color:var(--muted)">${escH(t.note)}</div>` : ''}</td>
                <td>${c0 ? `<button type="button" class="soft swm-xs-btn" data-fw-go3d="${escH(c0)}">🧊 3D ${escH(c0)}</button>` : '—'}</td>
              </tr>`;
            }).join('')}</tbody>
          </table></div>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div>
            <h3 style="margin-bottom:3px">👟 Thư mục Chuyên ngành Giày &amp; Mô hình 3D Giải phẫu</h3>
            <div class="small" style="color:var(--muted)">47 bộ phận 3D có đường chỉ dẫn &amp; giải thích vị trí · 3 sơ đồ kỹ thuật · 278 từ <b>繁體中文 (Phồn thể)</b> tách riêng khỏi HSK · 80 thuật ngữ Tiếng Anh</div>
          </div>
          <span class="pill" style="background:#fff0f6;color:#9d2458">🇹🇼 Phồn thể · 3D Interactive</span>
        </div>
        <div class="seg" style="margin-top:8px">
          <button type="button" class="${fwTab === '3d' ? 'on' : ''}" data-fw-tab="3d">🧊 Mô hình 3D Giày (${parts.length})</button>
          <button type="button" class="${fwTab === 'diagrams' ? 'on' : ''}" data-fw-tab="diagrams">🖼️ Sơ đồ Kỹ thuật (3)</button>
          <button type="button" class="${fwTab === 'zh' ? 'on' : ''}" data-fw-tab="zh">🇹🇼 Phồn thể (${zhTerms.length})</button>
          <button type="button" class="${fwTab === 'en' ? 'on' : ''}" data-fw-tab="en">🇬🇧 Tiếng Anh (${enTerms.length})</button>
        </div>
      </div>
      ${body}
    `;

    if (fwTab === '3d') {
      updateSelectedCard();
      start3DLoop();
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  // Event delegation
  document.addEventListener('click', e => {
    const tabBtn = e.target.closest('[data-fw-tab]');
    if (tabBtn) { fwTab = tabBtn.dataset.fwTab; renderFootwear(); return; }

    const layerBtn = e.target.closest('[data-fw-layer]');
    if (layerBtn) { layerFilter = layerBtn.dataset.fwLayer; renderFootwear(); return; }

    const selBtn = e.target.closest('[data-fw-select]');
    if (selBtn) { selectPart(selBtn.dataset.fwSelect); return; }

    const camBtn = e.target.closest('[data-fw-cam]');
    if (camBtn) {
      const [y, p] = camBtn.dataset.fwCam.split(',').map(Number);
      targetYaw = y; targetPitch = p;
      return;
    }

    if (e.target.id === 'swmFwXrayBtn') {
      xrayMode = !xrayMode;
      e.target.className = (xrayMode ? '' : 'soft') + ' swm-xs-btn';
      return;
    }
    if (e.target.id === 'swmFwLastBtn') {
      showLast = !showLast;
      e.target.className = (showLast ? '' : 'soft') + ' swm-xs-btn';
      return;
    }

    const diagBtn = e.target.closest('[data-fw-diag]');
    if (diagBtn) { diagIdx = Number(diagBtn.dataset.fwDiag) || 1; renderFootwear(); return; }

    const jumpDiag = e.target.closest('[data-fw-jump-diag]');
    if (jumpDiag) {
      diagIdx = Number(jumpDiag.dataset.fwJumpDiag) || 1;
      fwTab = 'diagrams';
      renderFootwear();
      return;
    }

    const go3d = e.target.closest('[data-fw-go3d]');
    if (go3d) {
      fwTab = '3d';
      selectedCode = go3d.dataset.fwGo3d;
      renderFootwear();
      selectPart(selectedCode);
      return;
    }

    const openZhCenter = e.target.closest('[data-fw-open-zh-center]');
    if (openZhCenter) {
      setView('chinese');
      setTimeout(() => {
        const b = document.querySelector('[data-zh-tab="footwear_zh"]');
        if (b) b.click();
      }, 30);
    }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'swmFwExplode') {
      explodeAmt = Number(e.target.value) / 100;
    } else if (e.target.id === 'fwZhQ') {
      zhQ = e.target.value;
      renderFootwear();
      const inp = document.getElementById('fwZhQ');
      if (inp) { inp.focus(); inp.setSelectionRange(zhQ.length, zhQ.length); }
    } else if (e.target.id === 'fwEnQ') {
      enQ = e.target.value;
      renderFootwear();
      const inp = document.getElementById('fwEnQ');
      if (inp) { inp.focus(); inp.setSelectionRange(enQ.length, enQ.length); }
    }
  });

  document.addEventListener('change', e => {
    if (e.target.id === 'swmFwLabelMode') {
      labelMode = e.target.value;
    } else if (e.target.id === 'fwZhCat') {
      zhCat = e.target.value;
      renderFootwear();
    } else if (e.target.id === 'fwEnCat') {
      enCat = e.target.value;
      renderFootwear();
    }
  });

  SWM.registerView('footwear', renderFootwear);

  window.SWM_FOOTWEAR = {
    renderFootwear,
    openTab: tab => { fwTab = tab || '3d'; renderFootwear(); },
    focusPart: code => {
      fwTab = '3d';
      selectedCode = code || '#01';
      renderFootwear();
      selectPart(selectedCode);
    }
  };
})();
