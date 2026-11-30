// Ngôn ngữ của khung mã nguồn (CodeBlock): tên hiển thị, đuôi tệp khi Tải về, tô màu cú pháp bằng highlight.js (chỉ nạp các
// ngôn ngữ thường gặp để gói ứng dụng nhỏ), nhận diện và tách CSV / TSV để xem dạng bảng.
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import c from 'highlight.js/lib/languages/c';
import cpp from 'highlight.js/lib/languages/cpp';
import csharp from 'highlight.js/lib/languages/csharp';
import css from 'highlight.js/lib/languages/css';
import diff from 'highlight.js/lib/languages/diff';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import go from 'highlight.js/lib/languages/go';
import ini from 'highlight.js/lib/languages/ini';
import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import markdown from 'highlight.js/lib/languages/markdown';
import nginx from 'highlight.js/lib/languages/nginx';
import php from 'highlight.js/lib/languages/php';
import powershell from 'highlight.js/lib/languages/powershell';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';

Object.entries({ bash, c, cpp, csharp, css, diff, dockerfile, go, ini, java, javascript, json, markdown, nginx, php, powershell,
  python, sql, typescript, xml, yaml }).forEach(([name, lang]) => hljs.registerLanguage(name, lang));

// tên sau ``` (chữ thường) -> { label, ext, hl: ngôn ngữ highlight.js }
const LANGS = {
  python: ['Python', 'py', 'python'], py: ['Python', 'py', 'python'],
  javascript: ['JavaScript', 'js', 'javascript'], js: ['JavaScript', 'js', 'javascript'], jsx: ['JSX', 'jsx', 'javascript'],
  mjs: ['JavaScript', 'mjs', 'javascript'], typescript: ['TypeScript', 'ts', 'typescript'], ts: ['TypeScript', 'ts', 'typescript'],
  tsx: ['TSX', 'tsx', 'typescript'], json: ['JSON', 'json', 'json'], jsonc: ['JSON', 'json', 'json'],
  bash: ['Shell', 'sh', 'bash'], sh: ['Shell', 'sh', 'bash'], shell: ['Shell', 'sh', 'bash'], zsh: ['Shell', 'sh', 'bash'],
  console: ['Shell', 'sh', 'bash'], powershell: ['PowerShell', 'ps1', 'powershell'], ps1: ['PowerShell', 'ps1', 'powershell'],
  ps: ['PowerShell', 'ps1', 'powershell'], bat: ['Batch', 'bat', null], cmd: ['Batch', 'bat', null],
  sql: ['SQL', 'sql', 'sql'], html: ['HTML', 'html', 'xml'], xml: ['XML', 'xml', 'xml'], svg: ['SVG', 'svg', 'xml'],
  css: ['CSS', 'css', 'css'], java: ['Java', 'java', 'java'], c: ['C', 'c', 'c'], h: ['C', 'h', 'c'],
  cpp: ['C++', 'cpp', 'cpp'], 'c++': ['C++', 'cpp', 'cpp'], csharp: ['C#', 'cs', 'csharp'], cs: ['C#', 'cs', 'csharp'],
  go: ['Go', 'go', 'go'], golang: ['Go', 'go', 'go'], php: ['PHP', 'php', 'php'], yaml: ['YAML', 'yaml', 'yaml'],
  yml: ['YAML', 'yml', 'yaml'], ini: ['INI', 'ini', 'ini'], toml: ['TOML', 'toml', 'ini'], env: ['.env', 'env', 'ini'],
  conf: ['Cấu hình', 'conf', 'ini'], dockerfile: ['Dockerfile', 'Dockerfile', 'dockerfile'], docker: ['Dockerfile', 'Dockerfile', 'dockerfile'],
  nginx: ['nginx', 'conf', 'nginx'], markdown: ['Markdown', 'md', 'markdown'], md: ['Markdown', 'md', 'markdown'],
  diff: ['Diff', 'diff', 'diff'], patch: ['Diff', 'patch', 'diff'],
  csv: ['CSV', 'csv', null], tsv: ['TSV', 'tsv', null], text: ['Văn bản', 'txt', null], txt: ['Văn bản', 'txt', null],
  plaintext: ['Văn bản', 'txt', null], log: ['Nhật ký', 'log', null],
};

const parseCsv = (text, delimiter) => {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; } else if (ch === '"') quoted = false; else field += ch;
    } else if (ch === '"' && field === '') quoted = true;
    else if (ch === delimiter) { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.length > 1 || r[0] !== '');
};

/** Bảng CSV / TSV: [[ô]] nếu mọi dòng có cùng số cột (>= 2); null nếu không phải bảng. */
export const csvTable = (text, delimiter) => {
  const delims = delimiter ? [delimiter] : [',', ';', '\t'];
  for (const d of delims) {
    const rows = parseCsv(text, d);
    if (rows.length >= 2 && rows[0].length >= 2 && rows.every(r => r.length === rows[0].length)) return rows;
  }
  return null;
};

/** Ngôn ngữ của khung mã nguồn theo tên sau ``` (không có tên: nhận diện CSV, còn lại là văn bản). */
export const codeLanguage = (name, text) => {
  const key = String(name || '').trim().toLowerCase();
  const known = LANGS[key];
  if (known) {
    const [label, ext, hl] = known;
    const delimiter = key === 'tsv' ? '\t' : null;
    return { key, label, ext, hl, table: key === 'csv' || key === 'tsv' ? csvTable(text, delimiter) : null };
  }
  if (key) return { key, label: key.toUpperCase(), ext: 'txt', hl: hljs.getLanguage(key) ? key : null, table: null };
  const table = text.split('\n').length >= 2 ? csvTable(text) : null;
  return table ? { key: 'csv', label: 'CSV', ext: 'csv', hl: null, table } : { key: '', label: 'Văn bản', ext: 'txt', hl: null, table: null };
};

/** HTML đã tô màu (highlight.js tự thoát ký tự đặc biệt), hoặc null khi không tô màu được. */
export const highlightHtml = (text, hl) => {
  if (!hl || text.length > 200000) return null;
  try { return hljs.highlight(text, { language: hl, ignoreIllegals: true }).value; } catch { return null; }
};
