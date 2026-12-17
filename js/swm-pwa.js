/* ===== StudywithMinYeol: PWA Lifecycle, Offline Indicator & iPhone Native UX ===== */
(() => {
  const APP_VERSION = 'sm-v22';
  const isStandalone = Boolean(
    window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
  );
  if (isStandalone) document.documentElement.classList.add('swm-standalone');

  // 1. Offline Status Pill
  const offBar = document.createElement('div');
  offBar.id = 'swmOfflineBar';
  offBar.className = 'swm-offline-bar hidden';
  offBar.innerHTML = '📴 Đang dùng Offline — mọi ghi chú & từ vựng vẫn được lưu an toàn trên thiết bị';
  document.body.appendChild(offBar);

  function syncOnlineUi() {
    offBar.classList.toggle('hidden', navigator.onLine !== false);
  }
  window.addEventListener('online', () => { syncOnlineUi(); SWM.toast('Đã kết nối lại Internet ♡', 'ok'); });
  window.addEventListener('offline', () => { syncOnlineUi(); SWM.toast('Đang chuyển sang chế độ Offline — dữ liệu vẫn lưu cục bộ.'); });
  syncOnlineUi();

  // 2. Service Worker Update Notification Banner
  const updBar = document.createElement('div');
  updBar.id = 'swmUpdateBar';
  updBar.className = 'swm-update-bar hidden';
  updBar.innerHTML = `
    <span>✨ Đã có phiên bản StudywithMinYeol mới!</span>
    <button type="button" id="swmApplyUpdate" style="padding:5px 12px;font-size:12px">Cập nhật ngay</button>
    <button type="button" class="icon" id="swmDismissUpdate" aria-label="Đóng">✕</button>
  `;
  document.body.appendChild(updBar);

  let waitingWorker = null;
  document.getElementById('swmDismissUpdate').onclick = () => updBar.classList.add('hidden');
  document.getElementById('swmApplyUpdate').onclick = () => {
    if (waitingWorker) waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    else location.reload();
  };

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      location.reload();
    });
    navigator.serviceWorker.getRegistration().then(reg => {
      if (!reg) return;
      if (reg.waiting) { waitingWorker = reg.waiting; updBar.classList.remove('hidden'); }
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            waitingWorker = nw;
            updBar.classList.remove('hidden');
          }
        });
      });
    }).catch(() => {});
  }

  // 3. One-handed Mobile Quick Add Note FAB (easy right-thumb reach on iPhone)
  const fab = document.createElement('button');
  fab.id = 'swmMobileNoteFab';
  fab.type = 'button';
  fab.className = 'swm-mobile-fab';
  fab.setAttribute('aria-label', 'Quick Add Note');
  fab.title = 'Quick Add Note';
  fab.innerHTML = '＋';
  fab.onclick = () => { if (window.SWMNotebook) SWMNotebook.openQuickAdd('ideas'); };
  document.body.appendChild(fab);

  // 4. iPhone Keyboard Avoidance: gently scroll focused input/textarea into center view
  document.addEventListener('focusin', e => {
    if (window.innerWidth > 767) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
      setTimeout(() => {
        try { e.target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
      }, 280);
    }
  });

  // 5. PWA Status & Update Check Panel inside Settings
  const settingsView = document.getElementById('settingsView');
  if (settingsView && !document.getElementById('swmPwaPanel')) {
    const pwaBox = document.createElement('div');
    pwaBox.id = 'swmPwaPanel';
    pwaBox.innerHTML = `
      <hr style="border:0;border-top:1px solid var(--swm-border);margin:18px 0">
      <h3>📱 Ứng dụng iPhone (PWA) & Phiên bản</h3>
      <div class="notice" style="margin-bottom:10px">
        <b>Chế độ hiện tại:</b> ${isStandalone ? '✅ Đang chạy như Ứng dụng độc lập (Standalone)' : '🌐 Đang mở trên trình duyệt (Safari/Chrome — chọn Chia sẻ → Thêm vào MH chính để cài lên iPhone)'}<br>
        <b>Phiên bản ứng dụng:</b> <code>${APP_VERSION}</code> · <b>Trạng thái mạng:</b> ${navigator.onLine ? '🟢 Trực tuyến' : '🟠 Offline'}
      </div>
      <div class="row">
        <button type="button" class="soft" id="swmCheckUpdateBtn">🔄 Kiểm tra cập nhật mới</button>
      </div>
    `;
    settingsView.insertBefore(pwaBox, settingsView.querySelector('.notice:last-of-type'));
    document.getElementById('swmCheckUpdateBtn').onclick = async () => {
      if (!('serviceWorker' in navigator)) return SWM.toast('Trình duyệt không hỗ trợ Service Worker.');
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        if (!reg) return SWM.toast('Đang chạy ở chế độ file cục bộ — hãy mở qua HTTPS để kiểm tra cập nhật.');
        await reg.update();
        if (reg.waiting) {
          waitingWorker = reg.waiting;
          updBar.classList.remove('hidden');
          SWM.toast('Đã tìm thấy bản cập nhật mới! Bấm “Cập nhật ngay”.', 'ok');
        } else {
          SWM.toast(`Bạn đang dùng phiên bản mới nhất (${APP_VERSION}) ♡`, 'ok');
        }
      } catch (err) {
        SWM.toast('Không thể kiểm tra cập nhật khi offline.', 'err');
      }
    };
  }
})();
