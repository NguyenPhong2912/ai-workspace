// Sao chép vào bộ nhớ tạm, dùng chung cho hàng nút dưới tin nhắn (MessageActions) và khung mã nguồn (CodeBlock).

// navigator.clipboard chỉ có ở ngữ cảnh an toàn (HTTPS, localhost); AI Gateway On-Premise mở bằng http://<IP nội bộ>
// phải dùng cách cũ là chọn một <textarea> ẩn rồi gọi execCommand('copy').
const legacyCopy = (text) => {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.appendChild(area);
  area.select();
  try { return document.execCommand('copy'); } catch { return false; } finally { area.remove(); }
};

/**
 * Chép văn bản thô, kèm HTML (nếu có) để dán vào Word, Email vẫn giữ tiêu đề, bảng, chữ đậm. Trình duyệt không hỗ trợ
 * ClipboardItem thì chỉ chép văn bản thô. Trả true nếu chép được.
 */
export const copyText = async (text, html) => {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      if (html && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({
          'text/plain': new Blob([text], { type: 'text/plain' }),
          'text/html': new Blob([html], { type: 'text/html' }),
        })]);
      } else {
        await navigator.clipboard.writeText(text);
      }
      return true;
    } catch { /* Bị từ chối quyền hoặc cửa sổ mất tiêu điểm: thử cách cũ */ }
  }
  return legacyCopy(text);
};

const escapeHtml = (s) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * HTML của một tin nhắn đã hiển thị, để sao chép sang Word: bỏ thanh công cụ, số dòng của khung mã nguồn (data-copy-skip) và
 * thay mỗi khung mã nguồn (data-code-raw) bằng <pre> chữ Consolas chứa đúng nội dung gốc (kể cả khi đang xem CSV dạng bảng).
 */
export const messageHtml = (el) => {
  if (!el) return undefined;
  const clone = el.cloneNode(true);
  clone.querySelectorAll('[data-code-raw]').forEach(block => {
    const pre = document.createElement('pre');
    pre.setAttribute('style', 'font-family:Consolas,"Courier New",monospace;font-size:10pt;background:#f1f5f9;padding:6pt;white-space:pre-wrap');
    pre.innerHTML = escapeHtml(block.getAttribute('data-code-raw'));
    block.replaceWith(pre);
  });
  clone.querySelectorAll('[data-copy-skip]').forEach(n => n.remove());
  return clone.innerHTML;
};
