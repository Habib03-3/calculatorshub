/**
 * Result export helpers: build a PDF and a plain-text share summary from an
 * already-calculated result. Pure functions, no dependencies, no DOM access.
 *
 * payload = {
 *   name: string,                      // calculator name
 *   inputs: [[label, value], ...],     // entered values
 *   primary: string,                   // main result
 *   details: [[label, value], ...],    // result details shown by the calculator
 *   formula?: string,
 *   url?: string,
 *   date?: string
 * }
 */

// Helvetica / Helvetica-Bold advance widths for ASCII 32..126 (1000 units/em).
const W_REG = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const W_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
const LATIN1_W = { 0x85: 1000, 0x91: 222, 0x92: 222, 0x93: 333, 0x94: 333, 0x96: 556, 0x97: 1000, 0xB0: 400, 0xB2: 361, 0xB3: 361, 0xB9: 361, 0xB5: 556, 0xB1: 584, 0xB7: 278, 0xD7: 584, 0xF7: 584, 0xBD: 834, 0xBC: 834, 0xBE: 834 };

const REPLACEMENTS = {
  // Characters in the PDF fonts' WinAnsi (Windows-1252) set keep their look.
  '–': '\x96', '—': '\x97', '‘': '\x91', '’': '\x92', '“': '\x93', '”': '\x94', '…': '\x85',
  '−': '-', '‐': '-', '‑': '-',
  '≈': '~', '≤': '<=', '≥': '>=', '≠': '!=', '√': 'sqrt',
  'π': 'pi', '→': '->', '←': '<-', '∑': 'sum', '∞': 'inf',
  ' ': ' ', ' ': ' ', ' ': ' ', ' ': ' ', ' ': ' ',
  '✓': 'v', '•': '-', 'θ': 'theta', 'Δ': 'delta', 'µ': 'µ'
};

/** Reduce a string to characters the built-in PDF fonts can draw (Latin-1). */
export function toPdfText(value) {
  let out = '';
  for (const ch of String(value ?? '').replace(/\s+/g, ' ')) {
    const code = ch.codePointAt(0);
    if (REPLACEMENTS[ch] !== undefined) out += REPLACEMENTS[ch];
    else if (code >= 32 && code <= 126) out += ch;
    else if (code >= 0xA1 && code <= 0xFF) out += ch;
    else if (code > 126) out += '?';
  }
  return out.trim();
}

function charWidth(ch, bold) {
  const code = ch.charCodeAt(0);
  if (code >= 32 && code <= 126) return (bold ? W_BOLD : W_REG)[code - 32];
  return LATIN1_W[code] ?? 556;
}

export function textWidth(str, size, bold = false) {
  let w = 0;
  for (const ch of str) w += charWidth(ch, bold);
  return (w * size) / 1000;
}

/** Wrap to a max width; very long unbroken strings are split by character. */
export function wrapText(str, size, maxWidth, bold = false) {
  const lines = [];
  let line = '';
  const push = () => { if (line) lines.push(line); line = ''; };
  for (const word of str.split(' ')) {
    if (!word) continue;
    const candidate = line ? line + ' ' + word : word;
    if (textWidth(candidate, size, bold) <= maxWidth) { line = candidate; continue; }
    push();
    if (textWidth(word, size, bold) <= maxWidth) { line = word; continue; }
    for (const ch of word) {
      if (textWidth(line + ch, size, bold) > maxWidth) push();
      line += ch;
    }
  }
  push();
  return lines.length ? lines : [''];
}

const SUPERSCRIPTS = { '\u00B9': '1', '\u00B2': '2', '\u00B3': '3' };
const esc = s => s.replace(/[\\()]/g, m => '\\' + m);
const num = n => (Math.round(n * 100) / 100).toString();
const NAVY = '0.039 0.145 0.349', ORANGE = '0.961 0.510 0.125', INK = '0.059 0.141 0.278',
  MUTED = '0.392 0.455 0.545', SOFT = '0.965 0.976 0.992', RESULT_BG = '0.918 0.949 0.988', LINE = '0.886 0.914 0.949';

const PAGE_W = 595.28, PAGE_H = 841.89, MARGIN = 48, FOOTER_H = 46;
const CONTENT_W = PAGE_W - MARGIN * 2;

class Doc {
  constructor() { this.pages = []; this.y = 0; this.newPage(); }
  newPage() {
    this.pages.push([]);
    const ops = this.ops;
    // Brand band
    ops.push(`${NAVY} rg 0 ${num(PAGE_H - 62)} ${num(PAGE_W)} 62 re f`);
    ops.push(`${ORANGE} rg 0 ${num(PAGE_H - 65)} ${num(PAGE_W)} 3 re f`);
    this.text(MARGIN, 40, 'CalcucalculatorsHubs', 19, true, '1 1 1');
    const tag = 'Calculation Result';
    this.text(PAGE_W - MARGIN - textWidth(tag, 10), 38, tag, 10, false, '0.85 0.9 0.97');
    this.y = 98;
  }
  get ops() { return this.pages[this.pages.length - 1]; }
  text(x, yTop, str, size, bold = false, color = INK) {
    if (!str) return;
    // Superscript digits are drawn as raised small digits so they never depend on font glyph support.
    const font = bold ? 'F2' : 'F1';
    const body = str.split(/([\u00B9\u00B2\u00B3])/).filter(Boolean).map(part =>
      SUPERSCRIPTS[part]
        ? `${num(size * 0.38)} Ts /${font} ${num(size * 0.65)} Tf (${SUPERSCRIPTS[part]}) Tj 0 Ts /${font} ${size} Tf`
        : `(${esc(part)}) Tj`).join(' ');
    this.ops.push(`BT /${font} ${size} Tf ${color} rg ${num(x)} ${num(PAGE_H - yTop)} Td ${body} ET`);
  }
  rect(x, yTop, w, h, color) { this.ops.push(`${color} rg ${num(x)} ${num(PAGE_H - yTop - h)} ${num(w)} ${num(h)} re f`); }
  ensure(h) { if (this.y + h > PAGE_H - FOOTER_H - 10) this.newPage(); }
  heading(str) {
    this.ensure(40);
    this.y += 10;
    this.text(MARGIN, this.y + 10, str.toUpperCase(), 9.5, true, NAVY);
    this.rect(MARGIN, this.y + 17, CONTENT_W, 1, LINE);
    this.y += 26;
  }
  rows(pairs) {
    const labelW = 200, valueX = MARGIN + labelW + 12, valueW = CONTENT_W - labelW - 24;
    pairs.forEach(([label, value], i) => {
      const l = wrapText(toPdfText(label), 10, labelW - 12), v = wrapText(toPdfText(value), 10, valueW, true);
      const h = Math.max(l.length, v.length) * 13.5 + 9;
      this.ensure(h);
      if (i % 2 === 0) this.rect(MARGIN, this.y, CONTENT_W, h, SOFT);
      l.forEach((t, n) => this.text(MARGIN + 8, this.y + 6 + 10 + n * 13.5 - 2, t, 10, false, MUTED));
      v.forEach((t, n) => this.text(valueX, this.y + 6 + 10 + n * 13.5 - 2, t, 10, true));
      this.y += h;
    });
    this.y += 6;
  }
  paragraph(str, size = 10, color = INK) {
    for (const t of wrapText(toPdfText(str), size, CONTENT_W)) {
      this.ensure(size * 1.5);
      this.text(MARGIN, this.y + size, t, size, false, color);
      this.y += size * 1.5;
    }
    this.y += 4;
  }
}

/** Build the PDF file bytes (Uint8Array) for one calculation result. */
export function buildResultPdf(payload) {
  const name = toPdfText(payload.name) || 'Calculator';
  const primary = toPdfText(payload.primary);
  if (!primary) throw new Error('No calculated result to export.');
  const doc = new Doc();

  for (const t of wrapText(name, 21, CONTENT_W, true)) {
    doc.text(MARGIN, doc.y + 18, t, 21, true, NAVY); doc.y += 27;
  }
  if (payload.date) { doc.text(MARGIN, doc.y + 8, toPdfText(payload.date), 9, false, MUTED); doc.y += 14; }

  // Result highlight box
  const rLines = wrapText(primary, 17, CONTENT_W - 36, true);
  const boxH = 30 + rLines.length * 23 + 8;
  doc.y += 8; doc.ensure(boxH);
  doc.rect(MARGIN, doc.y, CONTENT_W, boxH, RESULT_BG);
  doc.rect(MARGIN, doc.y, 4, boxH, ORANGE);
  doc.text(MARGIN + 18, doc.y + 20, 'YOUR RESULT', 8.5, true, '0.659 0.294 0');
  rLines.forEach((t, i) => doc.text(MARGIN + 18, doc.y + 42 + i * 23, t, 17, true, NAVY));
  doc.y += boxH + 6;

  const inputs = (payload.inputs || []).filter(([l, v]) => toPdfText(l) && toPdfText(v) !== '');
  if (inputs.length) { doc.heading('Entered values'); doc.rows(inputs); }
  const details = (payload.details || []).filter(([l]) => toPdfText(l));
  if (details.length) { doc.heading('Result details'); doc.rows(details); }
  if (payload.formula && toPdfText(payload.formula)) { doc.heading('Formula used'); doc.paragraph(payload.formula); }

  // Footers (need the final page count)
  const total = doc.pages.length;
  doc.pages.forEach((ops, i) => {
    const url = toPdfText(payload.url || '');
    ops.push(`${LINE} rg ${MARGIN} ${num(FOOTER_H - 4)} ${num(CONTENT_W)} 1 re f`);
    const put = (x, y, s, size, color) => ops.push(`BT /F1 ${size} Tf ${color} rg ${num(x)} ${y} Td (${esc(s)}) Tj ET`);
    put(MARGIN, FOOTER_H - 18, 'Tools and estimates are provided for informational purposes.', 8, MUTED);
    if (url) put(MARGIN, FOOTER_H - 30, wrapText(url, 8, CONTENT_W - 90)[0], 8, '0.09 0.408 0.718');
    const pg = `Page ${i + 1} of ${total}`;
    put(PAGE_W - MARGIN - textWidth(pg, 8), FOOTER_H - 18, pg, 8, MUTED);
  });

  // Assemble PDF objects. Every character is Latin-1, so 1 char === 1 byte.
  const objs = [];
  const add = body => { objs.push(body); return objs.length; };
  add('<< /Type /Catalog /Pages 2 0 R >>');
  add('PAGES');
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const kids = [];
  doc.pages.forEach(ops => {
    const content = ops.join('\n');
    const cId = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cId} 0 R >>`));
  });
  objs[1] = `<< /Type /Pages /Count ${kids.length} /Kids [${kids.map(k => k + ' 0 R').join(' ')}] >>`;
  const infoId = add(`<< /Title (${esc(name + ' - Result')}) /Producer (CalcucalculatorsHubs) /Creator (CalcucalculatorsHubs) >>`);

  let out = '%PDF-1.4\n';
  const offsets = [];
  objs.forEach((body, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${body}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${xref}\n%%EOF`;

  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
  return bytes;
}

/** Plain-text summary used for sharing / copy fallback (URL is added by the caller). */
export function buildShareText(payload) {
  const lines = [`${payload.name} - CalcucalculatorsHubs`, '', `Result: ${payload.primary}`];
  const inputs = (payload.inputs || []).filter(([l, v]) => l && v !== '');
  if (inputs.length) { lines.push('', 'Inputs:'); inputs.forEach(([l, v]) => lines.push(`- ${l}: ${v}`)); }
  return lines.join('\n');
}
