#!/usr/bin/env node
/* ============================================================
   make-cv.js — 홈페이지 내용으로 cv.pdf를 만드는 스크립트
   ------------------------------------------------------------
   사용법:
     node make-cv.js

   index.html(프로필/학력/경력)과 publications.html(논문 목록)을
   읽어서 같은 폴더에 cv.pdf를 새로 만듭니다. (기존 파일 덮어씀)

   - 외부 패키지가 필요 없습니다. Node.js만 있으면 됩니다.
   - 홈페이지 파일은 읽기만 하고 절대 수정하지 않습니다.
   - PDF 기본 폰트(Helvetica) 한계로 한글 등 라틴 문자 이외의
     글자는 '?'로 표시됩니다. 한글 CV가 필요하면 직접 만든
     PDF를 cv.pdf로 올려 주세요.
   ============================================================ */

"use strict";

const fs = require("fs");
const path = require("path");

/* ================= 1. HTML 읽기 ================= */

const ROOT = __dirname;

function readSite(name) {
  const p = path.join(ROOT, name);
  if (!fs.existsSync(p)) {
    console.error("Error: " + name + " not found. Run this script inside the website folder.");
    process.exit(1);
  }
  // 주석 안의 복사용 템플릿이 논문으로 잡히지 않도록 HTML 주석 제거
  return fs.readFileSync(p, "utf8").replace(/<!--[\s\S]*?-->/g, "");
}

const indexHtml = readSite("index.html");
const pubsHtml = readSite("publications.html");

/* ================= 2. HTML 파싱 ================= */

const ENTITIES = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  ndash: "\u2013", mdash: "\u2014", middot: "\u00b7", bull: "\u2022",
  hellip: "\u2026", rarr: "\u2192", larr: "\u2190", copy: "\u00a9",
  eacute: "\u00e9", egrave: "\u00e8", auml: "\u00e4", ouml: "\u00f6",
  uuml: "\u00fc", ccedil: "\u00e7",
};

function decodeEntities(s) {
  return String(s)
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-zA-Z]+);/g, (m, n) => (ENTITIES[n] !== undefined ? ENTITIES[n] : m));
}

function stripTags(s) {
  return decodeEntities(String(s).replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function first(re, src) {
  const m = src.match(re);
  return m ? stripTags(m[1]) : "";
}

/* --- 프로필 --- */

const name = first(/<h1[^>]*>([\s\S]*?)<\/h1>/, indexHtml) || "Your Name";

const roleBlock = indexHtml.match(/class="profile-role"[^>]*>([\s\S]*?)<\/p>/);
const roleLines = roleBlock
  ? roleBlock[1].split(/<br[^>]*>/).map(stripTags).filter(Boolean)
  : [];

const intro = first(/class="profile-intro"[^>]*>([\s\S]*?)<\/p>/, indexHtml);
const email = (indexHtml.match(/href="mailto:([^"]+)"/) || [, ""])[1];

const interests = [];
{
  const b = indexHtml.match(/class="interest-list"[^>]*>([\s\S]*?)<\/ul>/);
  if (b) {
    const re = /<li[^>]*>([\s\S]*?)<\/li>/g;
    let m;
    while ((m = re.exec(b[1]))) {
      const t = stripTags(m[1]);
      if (t) interests.push(t);
    }
  }
}

const links = [];
{
  const b = indexHtml.match(/class="profile-links"[^>]*>([\s\S]*?)<\/p>/);
  if (b) {
    const re = /<a\s[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
    let m;
    while ((m = re.exec(b[1]))) {
      const label = stripTags(m[2]);
      if (label) links.push({ url: m[1], label });
    }
  }
}

/* --- Education / Experience --- */

function cvItems(sectionTitle) {
  const sec = indexHtml.match(
    new RegExp("<h2[^>]*>\\s*" + sectionTitle + "\\s*</h2>([\\s\\S]*?)</section>")
  );
  if (!sec) return [];
  return sec[1]
    .split(/class="cv-item"/)
    .slice(1)
    .map((chunk) => ({
      period: first(/class="cv-period"[^>]*>([\s\S]*?)<\/div>/, chunk),
      title: first(/class="cv-title"[^>]*>([\s\S]*?)<\/div>/, chunk),
      org: first(/class="cv-org"[^>]*>([\s\S]*?)<\/div>/, chunk),
    }))
    .filter((it) => it.period || it.title || it.org);
}

const education = cvItems("Education");
const experience = cvItems("Experience");

/* --- 논문 목록 (본인 이름 <strong>은 굵게 유지) --- */

function authorRuns(html) {
  const marked = String(html)
    .replace(/<strong[^>]*>/g, "\u0001")
    .replace(/<\/strong>/g, "\u0002")
    .replace(/<[^>]*>/g, " ");
  const flat = decodeEntities(marked).replace(/[ \t\r\n]+/g, " ");
  const runs = [];
  let bold = false;
  let buf = "";
  for (const ch of flat) {
    if (ch === "\u0001" || ch === "\u0002") {
      if (buf) runs.push({ t: buf, bold });
      buf = "";
      bold = ch === "\u0001";
    } else {
      buf += ch;
    }
  }
  if (buf) runs.push({ t: buf, bold });
  if (runs.length) {
    runs[0].t = runs[0].t.replace(/^\s+/, "");
    runs[runs.length - 1].t = runs[runs.length - 1].t.replace(/\s+$/, "");
  }
  return runs.filter((r) => r.t !== "");
}

const pubYears = [];
{
  const parts = pubsHtml.split(/<h2 class="pub-year"[^>]*>/);
  for (let i = 1; i < parts.length; i++) {
    const m = parts[i].match(/^([\s\S]*?)<\/h2>([\s\S]*)/);
    if (!m) continue;
    const year = stripTags(m[1]);
    const entries = [];
    const re = /<article class="publication"[^>]*>([\s\S]*?)<\/article>/g;
    let a;
    while ((a = re.exec(m[2]))) {
      const chunk = a[1];
      const authorsHtml = (chunk.match(/class="pub-authors"[^>]*>([\s\S]*?)<\/p>/) || [, ""])[1];
      entries.push({
        title: first(/class="pub-title"[^>]*>([\s\S]*?)<\/h3>/, chunk),
        authors: authorRuns(authorsHtml),
        venue: first(/class="pub-venue"[^>]*>([\s\S]*?)<\/p>/, chunk),
        note: first(/class="pub-note"[^>]*>([\s\S]*?)<\/p>/, chunk),
      });
    }
    if (entries.length) pubYears.push({ year, entries });
  }
}

/* ================= 3. 글자 폭 계산 (Helvetica AFM) ================= */

const HELV = (
  "278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 " +
  "556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 " +
  "1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 " +
  "667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 " +
  "333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 " +
  "556 556 333 500 278 556 500 722 500 500 500 334 260 334 584"
).split(" ").map(Number);

const HELVB = (
  "278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 " +
  "556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 " +
  "975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 " +
  "667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 " +
  "333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 " +
  "611 611 389 556 333 611 556 778 556 556 500 389 280 389 584"
).split(" ").map(Number);

const EXTRA_W = {
  "\u2013": 556, "\u2014": 1000, "\u00b7": 278, "\u2022": 350,
  "\u2018": 222, "\u2019": 222, "\u201c": 333, "\u201d": 333, "\u2026": 1000,
};

function charWidth(ch, bold) {
  const c = ch.charCodeAt(0);
  if (c >= 32 && c <= 126) return (bold ? HELVB : HELV)[c - 32];
  if (EXTRA_W[ch] !== undefined) return EXTRA_W[ch];
  return bold ? 620 : 600;
}

function measure(s, size, bold) {
  let w = 0;
  for (const ch of String(s)) w += charWidth(ch, bold);
  return (w / 1000) * size;
}

/* ================= 4. PDF 문자열 인코딩 ================= */

let nonLatinFound = false;

function toWinAnsi(s) {
  let out = "";
  for (const ch of String(s)) {
    const c = ch.codePointAt(0);
    if (c <= 0xff) out += ch;
    else if (c === 0x2013) out += "\x96";
    else if (c === 0x2014) out += "\x97";
    else if (c === 0x2018) out += "\x91";
    else if (c === 0x2019) out += "\x92";
    else if (c === 0x201c) out += "\x93";
    else if (c === 0x201d) out += "\x94";
    else if (c === 0x2022) out += "\x95";
    else if (c === 0x2026) out += "\x85";
    else if (c === 0x2192) out += "->";
    else {
      out += "?";
      nonLatinFound = true;
    }
  }
  return out;
}

function pdfStr(s) {
  return toWinAnsi(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/* ================= 5. 페이지 레이아웃 엔진 ================= */

const PAGE_W = 595.28; // A4
const PAGE_H = 841.89;
const M = 56;                    // 여백
const CW = PAGE_W - M * 2;       // 본문 너비

const BLACK = "0 0 0 rg";
const GRAY = "0.4 0.4 0.4 rg";
const ACCENT = "0.1 0.34 0.63 rg";

const fmt = (n) => String(Math.round(n * 100) / 100);

const pages = [];
let page = null;
let y = 0;

function newPage() {
  page = { ops: [], annots: [] };
  pages.push(page);
  y = PAGE_H - M;
}

function ensure(h) {
  if (y - h < M) newPage();
}

function put(x, baseline, size, font, color, str) {
  page.ops.push(
    "BT " + color + " /" + font + " " + size + " Tf " +
    fmt(x) + " " + fmt(baseline) + " Td (" + pdfStr(str) + ") Tj ET"
  );
}

function rule(yy) {
  page.ops.push("0.85 G 0.9 w " + fmt(M) + " " + fmt(yy) + " m " + fmt(M + CW) + " " + fmt(yy) + " l S");
}

function addLink(x1, x2, baseline, size, url) {
  page.annots.push({ rect: [x1, baseline - 3, x2, baseline + size], url });
}

function wrap(str, size, bold, width) {
  const words = String(str).split(" ").filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (line && measure(t, size, bold) > width) {
      lines.push(line);
      line = w;
    } else {
      line = t;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function para(str, opts) {
  const size = opts.size;
  const font = opts.font || "F1";
  const color = opts.color || BLACK;
  const leading = opts.leading;
  const bold = font === "F2";
  for (const ln of wrap(str, size, bold, CW)) {
    ensure(leading);
    y -= leading;
    put(M, y, size, font, color, ln);
  }
}

/* 굵은 구간(<strong>)이 섞인 텍스트 줄바꿈 */
function layoutRuns(runs, size, width) {
  const toks = [];
  for (const r of runs) {
    for (const piece of r.t.split(/(\s+)/)) {
      if (piece) toks.push({ t: piece, bold: r.bold });
    }
  }
  const lines = [];
  let line = [];
  let w = 0;
  for (const tk of toks) {
    const tw = measure(tk.t, size, tk.bold);
    if (w + tw > width && line.length && tk.t.trim() !== "") {
      lines.push(line);
      line = [];
      w = 0;
    }
    if (line.length === 0 && tk.t.trim() === "") continue;
    line.push(tk);
    w += tw;
  }
  if (line.length) lines.push(line);
  return lines.length ? lines : [[]];
}

function paraRuns(runs, size, leading, color) {
  for (const line of layoutRuns(runs, size, CW)) {
    ensure(leading);
    y -= leading;
    let cx = M;
    for (const tk of line) {
      if (tk.t.trim() !== "") put(cx, y, size, tk.bold ? "F2" : "F1", color, tk.t);
      cx += measure(tk.t, size, tk.bold);
    }
  }
}

function heading(title, keep) {
  ensure(keep || 80); // 제목이 페이지 맨 아래에 홀로 남지 않도록
  y -= 28;
  put(M, y, 12.5, "F2", BLACK, title);
  y -= 7;
  rule(y);
  y -= 3;
}

/* ================= 6. CV 내용 그리기 ================= */

newPage();

/* 이름 */
y -= 26;
put(M, y, 21, "F2", BLACK, name);

/* 직위 / 소속 */
y -= 6;
for (const r of roleLines) {
  y -= 14.5;
  put(M, y, 10, "F1", GRAY, r);
}

/* 연락처 + 외부 링크 (클릭 가능) */
if (email || links.length) {
  const SEP = "  \u00b7  ";
  y -= 20;
  let cx = M;
  const segs = [];
  if (email) segs.push({ text: email, color: BLACK, url: "mailto:" + email });
  for (const l of links) segs.push({ text: l.label, color: ACCENT, url: l.url });
  segs.forEach((s, i) => {
    const sepW = i === 0 ? 0 : measure(SEP, 9.5, false);
    const w = measure(s.text, 9.5, false);
    if (cx > M && cx + sepW + w > M + CW) {
      y -= 14;
      cx = M;
    } else if (i > 0) {
      put(cx, y, 9.5, "F1", GRAY, SEP);
      cx += sepW;
    }
    put(cx, y, 9.5, "F1", s.color, s.text);
    if (s.url) addLink(cx, cx + w, y, 9.5, s.url);
    cx += w;
  });
}

/* 한 줄 소개 */
if (intro) {
  y -= 8;
  para(intro, { size: 10, font: "F3", color: GRAY, leading: 14 });
}

/* Research Interests */
if (interests.length) {
  heading("Research Interests", 70);
  para(interests.join("  \u00b7  "), { size: 10, leading: 14.5 });
}

/* Education / Experience — 연도 왼쪽, 내용 오른쪽 */
function cvSection(title, items) {
  if (!items.length) return;
  heading(title, 90);
  y -= 4;
  const leftW = 104;
  const gap = 14;
  const rx = M + leftW + gap;
  const rw = CW - leftW - gap;
  for (const it of items) {
    const tLines = wrap(it.title || "", 10, true, rw);
    const oLines = it.org ? wrap(it.org, 9.5, false, rw) : [];
    ensure(14 + (tLines.length - 1) * 13.5 + oLines.length * 13 + 7);
    y -= 14;
    if (it.period) put(M, y, 9.5, "F1", GRAY, it.period);
    put(rx, y, 10, "F2", BLACK, tLines[0]);
    for (const ln of tLines.slice(1)) {
      y -= 13.5;
      put(rx, y, 10, "F2", BLACK, ln);
    }
    for (const ln of oLines) {
      y -= 13;
      put(rx, y, 9.5, "F1", GRAY, ln);
    }
    y -= 7;
  }
}

cvSection("Education", education);
cvSection("Experience", experience);

/* Publications — 연도별 */
let pubCount = 0;
if (pubYears.length) {
  heading("Publications", 110);
  for (const g of pubYears) {
    ensure(85); // 연도 제목이 페이지 맨 아래에 홀로 남지 않도록
    y -= 20;
    put(M, y, 11, "F2", BLACK, g.year);
    y -= 2;
    for (const e of g.entries) {
      pubCount++;
      const tLines = wrap(e.title || "", 10, true, CW);
      const aCount = e.authors.length ? layoutRuns(e.authors, 9.5, CW).length : 0;
      const vLines = e.venue ? wrap(e.venue, 9.5, false, CW) : [];
      ensure(tLines.length * 13.5 + aCount * 13 + vLines.length * 13 + (e.note ? 12 : 0) + 9);
      for (const ln of tLines) {
        y -= 13.5;
        put(M, y, 10, "F2", BLACK, ln);
      }
      if (e.authors.length) paraRuns(e.authors, 9.5, 13, BLACK);
      for (const ln of vLines) {
        y -= 13;
        put(M, y, 9.5, "F3", GRAY, ln);
      }
      if (e.note) {
        y -= 12;
        put(M, y, 8.5, "F1", GRAY, e.note);
      }
      y -= 9;
    }
  }
}

/* 마지막 업데이트 날짜 */
const updated = new Date().toLocaleString("en-US", { month: "long", year: "numeric" });
ensure(30);
y -= 24;
put(M, y, 8.5, "F1", GRAY, "Last updated: " + updated);

/* 페이지 번호 (2쪽 이상일 때만) */
if (pages.length > 1) {
  pages.forEach((p, i) => {
    const s = i + 1 + " / " + pages.length;
    const w = measure(s, 8.5, false);
    p.ops.push("BT " + GRAY + " /F1 8.5 Tf " + fmt((PAGE_W - w) / 2) + " 30 Td (" + pdfStr(s) + ") Tj ET");
  });
}

/* ================= 7. PDF 파일로 저장 ================= */

const objs = [null]; // 1번부터 시작
const add = (body) => {
  objs.push(body);
  return objs.length - 1;
};

const f1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
const f2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
const f3 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>");
const pagesObj = add(null); // 자리만 잡아두고 아래에서 채움

const kids = pages.map((p) => {
  const stream = p.ops.join("\n");
  const c = add("<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream");
  const annots = p.annots.map((a) =>
    add(
      "<< /Type /Annot /Subtype /Link /Rect [" + a.rect.map(fmt).join(" ") + "] " +
      "/Border [0 0 0] /A << /S /URI /URI (" + pdfStr(a.url) + ") >> >>"
    )
  );
  return add(
    "<< /Type /Page /Parent " + pagesObj + " 0 R /MediaBox [0 0 595.28 841.89] " +
    "/Resources << /Font << /F1 " + f1 + " 0 R /F2 " + f2 + " 0 R /F3 " + f3 + " 0 R >> >> " +
    "/Contents " + c + " 0 R" +
    (annots.length ? " /Annots [" + annots.map((n) => n + " 0 R").join(" ") + "]" : "") +
    " >>"
  );
});

objs[pagesObj] =
  "<< /Type /Pages /Kids [" + kids.map((k) => k + " 0 R").join(" ") + "] /Count " + kids.length + " >>";
const catalog = add("<< /Type /Catalog /Pages " + pagesObj + " 0 R >>");

let pdf = "%PDF-1.4\n";
const off = [];
for (let i = 1; i < objs.length; i++) {
  off[i] = pdf.length;
  pdf += i + " 0 obj\n" + objs[i] + "\nendobj\n";
}
const xrefPos = pdf.length;
pdf += "xref\n0 " + objs.length + "\n0000000000 65535 f \n";
for (let i = 1; i < objs.length; i++) {
  pdf += String(off[i]).padStart(10, "0") + " 00000 n \n";
}
pdf += "trailer\n<< /Size " + objs.length + " /Root " + catalog + " 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF";

fs.writeFileSync(path.join(ROOT, "cv.pdf"), Buffer.from(pdf, "latin1"));

/* ================= 8. 결과 출력 ================= */

console.log('Read index.html: name "' + name + '", ' + education.length + " education, " + experience.length + " experience item(s)");
console.log("Read publications.html: " + pubCount + " publication(s) in " + pubYears.length + " year group(s)");
if (nonLatinFound) {
  console.log("Warning: non-Latin characters (e.g. Korean) were replaced with '?' — PDF core fonts support Latin scripts only.");
}
console.log("Created cv.pdf (" + pages.length + " page" + (pages.length > 1 ? "s" : "") + ")");
