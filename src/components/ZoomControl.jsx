// Cỡ chữ và cỡ hiển thị của AI Workspace trong ứng dụng Windows (không hiện trên bản Web: dùng chức năng của trình duyệt;
// Android / iOS: theo cỡ chữ của hệ điều hành). Bấm vào phần trăm để về 100%.
import { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { appZoom, fontScale, zoomSupported } from '../services/appZoom';

function Stepper({ setting, label, title, name }) {
  const [level, setLevel] = useState(setting.get);
  useEffect(() => setting.subscribe(setLevel), [setting]);
  const btn = 'p-1 rounded-md text-fg-muted hover:text-fg-strong hover:bg-hover disabled:opacity-40 disabled:hover:bg-transparent';
  const { levels } = setting;
  return (
    <div className="flex items-center justify-between gap-1 text-[11px] text-fg-muted" title={title}>
      <span>{label}</span>
      <div className="flex items-center gap-0.5 border border-line rounded-lg bg-elevated px-0.5">
        <button type="button" className={btn} onClick={() => setting.step(-1)} disabled={level <= levels[0]} aria-label={`Giảm ${name}`}>
          <Minus size={12} />
        </button>
        <button type="button" onClick={() => setting.set(1)} aria-label={`${name}: ${Math.round(level * 100)}%, bấm để về 100%`}
          className="min-w-[3rem] px-1 py-0.5 rounded-md font-mono font-semibold text-fg hover:bg-hover">
          {Math.round(level * 100)}%
        </button>
        <button type="button" className={btn} onClick={() => setting.step(1)} disabled={level >= levels[levels.length - 1]} aria-label={`Tăng ${name}`}>
          <Plus size={12} />
        </button>
      </div>
    </div>
  );
}

export default function ZoomControl({ className = '' }) {
  if (!zoomSupported()) return null;
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <Stepper setting={fontScale} label="Cỡ chữ" name="cỡ chữ"
        title="Phóng to / thu nhỏ chữ, khung giữ nguyên (Ctrl Shift + / Ctrl Shift - / Ctrl Shift 0, hoặc Ctrl Shift + lăn chuột)" />
      <Stepper setting={appZoom} label="Cỡ hiển thị" name="cỡ hiển thị"
        title="Phóng to / thu nhỏ toàn bộ giao diện (Ctrl + / Ctrl - / Ctrl 0, hoặc Ctrl + lăn chuột)" />
    </div>
  );
}
