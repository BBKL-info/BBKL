// Henter stilling, kampe og snitliste fra Bowlingportalen og gemmer dem i data.json.
// Køres automatisk af GitHub Actions (se update.yml). Kræver Node 18 eller nyere.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

const hold = (page, team = "", age = "2004", group = "15516") =>
  `https://bowlingportalen.dk/DBwF/HoldTurnering/UdskrivStilling/?page=${page}&season=22026&region=2001&agegroup=${age}&group=${group}&team=${team}&match=&club=2724&player=`;
export const URLS = {
  stilling: hold(2), // 6-mands, DT 3. division pulje A
  kampe: hold(3, "104000"), // BBKL 1 (6-mands)
  kampe2: hold(3, "104001"), // BBKL 2 (6-mands)
  stilling4: hold(2, "", "2004", "15522"), // 4-mands
  kampe4: hold(3, "104039", "2004", "15522"),
  stillingU: hold(2, "", "2007", "15533"), // ungdom
  kampeU: hold(3, "104115", "2007", "15533"),
  snit: "https://bowlingportalen.dk/DBwF/Ranglister/Udskriv/?params=,140,22026,06/01/2027,,,2724,,,,,,0,,,0,,,,,",
};

const ENT = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", aelig: "æ", oslash: "ø", aring: "å", AElig: "Æ", Oslash: "Ø", Aring: "Å" };
const dec = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16))).replace(/&([a-zA-Z]+);/g, (m, n) => ENT[n] ?? m);
const clean = (s) => dec(s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
const p2 = (n) => String(n).padStart(2, "0");
export const rows = (html) =>
  [...html.matchAll(/<tr[\s\S]*?<\/tr>/gi)].map((t) => [...t[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => clean(c[1])));

export function parseTid(s) {
  let m = /(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)/i.exec(s);
  if (m) { let h = +m[4] % 12; if (/pm/i.test(m[6])) h += 12; return `${m[3]}-${p2(m[1])}-${p2(m[2])}T${p2(h)}:${m[5]}`; }
  m = /(\d{1,2})[-.](\d{1,2})[-.](\d{4})\s+(\d{1,2}):(\d{2})/.exec(s);
  return m ? `${m[3]}-${p2(m[2])}-${p2(m[1])}T${p2(m[4])}:${m[5]}` : null;
}
export function parseStilling(html) {
  const out = [];
  for (const r of rows(html)) {
    const c = r.filter((x) => x !== "");
    if (c.length >= 7 && /^\d+$/.test(c[0]) && /^\d+-\d+$/.test(c[5])) out.push([c[1], +c[2], +c[3], +c[4], c[5], +c[6]]);
  }
  return out;
}
export function parseKampe(html) {
  const out = [], dash = (x) => (!x || x === "-" ? "" : x);
  for (const r of rows(html)) {
    const iso = parseTid(r[0] || "");
    if (iso && r.length >= 5) out.push([iso, r[2], r[3], dash(r[4]), dash(r[6])]);
  }
  return out;
}
export function parseSnit(html) {
  const out = [], num = (x) => /^\d+([.,]\d+)?$/.test(x || ""), f = (x) => parseFloat(x.replace(",", "."));
  for (const r of rows(html)) {
    const c = r.filter((x) => x !== "");
    const i = c.findIndex((x, k) => k > 0 && /[A-Za-zÆØÅæøå]/.test(x) && !/^\d{6}-/.test(x));
    if (i < 1 || !(num(c[i + 1]) && num(c[i + 2]) && num(c[i + 3]))) continue;
    out.push([c[i].replace(/,\s*[^,]+$/, "").trim(), f(c[i + 1]), f(c[i + 2]), f(c[i + 3])]);
  }
  return out;
}
export function parseMeta(html) {
  const t = clean(html), m = /Periode:\s*(\S+)\s+til\s+(\S+)/.exec(t), u = /Opdateret:\s*(\S+)/.exec(t);
  const d = (s) => { const x = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); return x ? `${p2(x[2])}-${p2(x[1])}-${x[3]}` : s; };
  return m ? `Periode ${d(m[1])} til ${d(m[2])}${u ? `, opdateret ${d(u[1])}` : ""}` : "";
}

async function get(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "BBKL-klubapp/1.0 (daglig opdatering til klubbens medlemmer)", "Accept-Language": "da-DK,da;q=0.9" } });
      if (r.ok) return await r.text();
    } catch {}
    await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
  }
  throw new Error("Kunne ikke hente " + url);
}

export async function main() {
  const old = existsSync("data.json") ? JSON.parse(readFileSync("data.json", "utf8")) : {};
  const next = { ...old };
  next.traeningstider ??= [["Ungdom", "Onsdag 18:00–18:55"], ["Senior", "Onsdag 19:00–21:00"]];
  next.hjemmeside ??= "https://bbkl.dk/";
  next.nyheder ??= [];
  next.afbudsnummer ??= "";
  next.afbudstekst ??= "Jeg kommer ikke til træning, vh. ";
  let ok = 0;
  const jobs = [
    ["stilling", URLS.stilling, parseStilling, 4], ["kampe", URLS.kampe, parseKampe, 6], ["kampe2", URLS.kampe2, parseKampe, 6],
    ["stilling4", URLS.stilling4, parseStilling, 4], ["kampe4", URLS.kampe4, parseKampe, 6],
    ["stillingU", URLS.stillingU, parseStilling, 4], ["kampeU", URLS.kampeU, parseKampe, 6],
  ];
  for (const [key, url, fn, min] of jobs) {
    try {
      const v = fn(await get(url));
      if (v.length >= min) { next[key] = v; ok++; } else console.warn(`${key}: for få rækker (${v.length}), beholder gamle data`);
    } catch (e) { console.warn(`${key}: ${e.message}`); }
  }
  try {
    const html = await get(URLS.snit), v = parseSnit(html);
    if (v.length >= 3) { next.snit = v; next.snitMeta = parseMeta(html) || old.snitMeta; ok++; }
    else console.log("Snitlisten er tom endnu. Beholder den forrige periodes liste.");
  } catch (e) { console.warn("snit: " + e.message); }
  if (!ok) throw new Error("Ingen data kunne hentes");
  // Felter du selv retter står øverst, de automatiske data nedenunder
  const ORDER = ["nyheder", "traeningstider", "hjemmeside", "afbudsnummer", "afbudstekst", "version", "snitMeta", "stilling", "kampe", "kampe2", "stilling4", "kampe4", "stillingU", "kampeU", "snit"];
  const ordered = { _vejledning: "Ret kun de øverste felter: nyheder, traeningstider, hjemmeside, afbudsnummer og afbudstekst. Resten opdateres automatisk af programmet." };
  for (const k of ORDER) if (k in next) ordered[k] = next[k];
  for (const k of Object.keys(next)) if (!(k in ordered) && k !== "traening" && k !== "_vejledning") ordered[k] = next[k];
  const same = (o) => JSON.stringify({ ...o, version: undefined });
  if (same(ordered) === same(old)) { console.log("Ingen ændringer"); return; }
  ordered.version = new Date().toISOString().slice(0, 16).replace(/[T:]/g, "-");
  writeFileSync("data.json", JSON.stringify(ordered, null, 1) + "\n");
  console.log("data.json opdateret");
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error(e.message); process.exit(1); });
