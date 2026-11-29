/**
 * Cỡ chữ và cỡ hiển thị của AI Workspace trong ứng dụng Windows (Tauri 2). Bản Web dùng chức năng phóng to của trình
 * duyệt, bản Android / iOS theo cỡ chữ của hệ điều hành nên không cần. Cả hai mức ghi nhớ trên máy (localStorage) và áp
 * dụng lại khi mở ứng dụng.
 * - Cỡ chữ: chỉ phóng to / thu nhỏ chữ (biến CSS --font-scale, src/index.css), khung và biểu tượng giữ nguyên, giống cỡ chữ
 *   hệ thống trên điện thoại. Phím tắt: Ctrl Shift + / Ctrl Shift - / Ctrl Shift 0.
 * - Cỡ hiển thị: phóng to / thu nhỏ toàn bộ giao diện (Webview.setZoom). Phím tắt: Ctrl + / Ctrl - / Ctrl 0, Ctrl + lăn chuột.
 */
export const ZOOM_LEVELS = [0.8, 0.9, 1, 1.1, 1.2, 1.25, 1.5, 1.75, 2];
export const FONT_LEVELS = [0.85, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.75];

export const zoomSupported = () => typeof window !== 'undefined' && Boolean(window.__TAURI_INTERNALS__);

async function applyZoom(level) {
  try {
    const { getCurrentWebview } = await import('@tauri-apps/api/webview');
    await getCurrentWebview().setZoom(level);
  } catch (error) {
    console.error('[AI Workspace] Không đặt được mức phóng to:', error);
  }
}

const applyFont = (level) => {
  if (level === 1) document.documentElement.style.removeProperty('--font-scale');
  else document.documentElement.style.setProperty('--font-scale', String(level));
};

/** Một mức điều chỉnh có các bậc cố định, ghi nhớ trên máy và báo cho các nút đang hiển thị. */
function createSetting(storageKey, levels, apply) {
  const listeners = new Set();
  let current = 1;
  const set = (level) => {
    if (!levels.includes(level)) return;
    current = level;
    try { localStorage.setItem(storageKey, String(level)); } catch { /* chế độ riêng tư: không ghi nhớ được */ }
    if (zoomSupported()) apply(level);
    listeners.forEach(fn => fn(level));
  };
  return {
    levels,
    get: () => current,
    set,
    step: (direction) => {
      const index = levels.indexOf(current);
      const next = levels[Math.min(Math.max(index + direction, 0), levels.length - 1)];
      if (next !== current) set(next);
    },
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    restore: () => {
      try {
        const value = parseFloat(localStorage.getItem(storageKey));
        current = levels.includes(value) ? value : 1;
      } catch { current = 1; }
      if (current !== 1) apply(current);
    },
  };
}

export const appZoom = createSetting('tara_zoom', ZOOM_LEVELS, applyZoom);
export const fontScale = createSetting('tara_font_scale', FONT_LEVELS, applyFont);

/** Gọi một lần khi khởi động: áp dụng mức đã lưu, gắn phím tắt và Ctrl + lăn chuột. */
export const initZoom = () => {
  if (!zoomSupported()) return;
  appZoom.restore();
  fontScale.restore();
  window.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    // Có Shift: cỡ chữ (dùng e.code vì Shift đổi e.key: "=" thành "+", "-" thành "_", "0" thành ")")
    const target = e.shiftKey ? fontScale : appZoom;
    const code = e.code;
    if (code === 'Equal' || code === 'NumpadAdd' || (!e.shiftKey && (e.key === '+' || e.key === '='))) { e.preventDefault(); target.step(1); }
    else if (code === 'Minus' || code === 'NumpadSubtract' || (!e.shiftKey && e.key === '-')) { e.preventDefault(); target.step(-1); }
    else if (code === 'Digit0' || code === 'Numpad0' || (!e.shiftKey && e.key === '0')) { e.preventDefault(); target.set(1); }
  });
  window.addEventListener('wheel', (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    // Windows đổi Shift + lăn chuột thành cuộn ngang (deltaX)
    (e.shiftKey ? fontScale : appZoom).step((e.deltaY || e.deltaX) < 0 ? 1 : -1);
  }, { passive: false });
};
