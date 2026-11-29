#!/usr/bin/env node
// Adds VeriFIT publications from the FIT BUT publication database to
// _bibliography/verifit.bib, with BibTeX records taken from DBLP.
//
// Usage:  node scripts/sync-bib.mjs
//
// 1. Reads the group's publication list on fit.vut.cz.
// 2. Skips publications already in the .bib (matched by the `fit` field).
// 3. For each new one, downloads its FIT detail page (title, DOI, authors, PDF)
//    and looks it up in DBLP via the DBLP SPARQL endpoint (by DOI, then by
//    title). The BibTeX entry is built from the DBLP record in the format of
//    DBLP's own BibTeX export. (dblp.org's .bib export itself is behind a bot
//    check, the SPARQL endpoint is not.)
// 4. Publications not in DBLP get an entry built from FIT's own BibTeX.
//
// Existing entries are never modified (except that a further FIT id may be
// added to their `fit` field), so manual fixes in the .bib are kept.
// No dependencies; needs Node 18+ (global fetch).

import { readFile, writeFile } from 'node:fs/promises';

const FIT = 'https://www.fit.vut.cz';
const LIST_URL = `${FIT}/research/group/verifit/publication-results/.en`;
const SPARQL = 'https://sparql.dblp.org/sparql';
const BIB = new URL('../_bibliography/verifit.bib', import.meta.url);
const UA = 'verifit.github.io publication sync';
const DELAY_MS = 250;
const LIMIT = Number(process.env.LIMIT || 0); // for testing: process at most LIMIT new publications

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.error(...a);

async function get(url, headers = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, ...headers } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await sleep(DELAY_MS);
      return await res.text();
    } catch (err) {
      if (attempt >= 3) throw new Error(`${url.slice(0, 120)}: ${err.message}`);
      await sleep(2000 * attempt);
    }
  }
}

// ---------------------------------------------------------------- text utils
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—' };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
    : ENTITIES[e.toLowerCase()] ?? m);
const text = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const titleCase = (s) => s.toLowerCase().replace(/(^|[\s\-'])(\p{L})/gu, (m, p, c) => p + c.toUpperCase());

// ---------------------------------------------------------------- FIT
function parseFitList(html) {
  const out = [];
  const yearRe = /<li class="list-timeline__item">\s*<p class="list-timeline__date[^"]*">(\d{4})<\/p>([\s\S]*?)<\/li>/g;
  const entryRe = /<p>[\s\S]*?<a class="list-links__link font-bold" href="https:\/\/www\.fit\.vut\.cz\/research\/result\/(c\d+)\/(?:\.en|\.cs)?">Detail<\/a>\s*<\/p>/g;
  for (const [, year, block] of html.matchAll(yearRe)) {
    for (const [, id] of block.matchAll(entryRe)) out.push({ id, year: Number(year) });
  }
  return out;
}

function fitFields(html) {
  const out = {};
  const re = /b-detail__subtitle[^>]*>\s*([^<]+?)\s*<\/div>\s*<\/div>\s*<div[^>]*>\s*<div class="b-detail__content[^"]*">([\s\S]*?)<\/div>\s*<\/div>/g;
  for (const [, label, content] of html.matchAll(re)) out[label.trim()] = content;
  return out;
}

function parseFitDetail(html) {
  const title = text((html.match(/<h1 class="b-detail__title"[^>]*>([\s\S]*?)<\/h1>/) || [, ''])[1]);
  const annot = text((html.match(/<span class="b-detail__annot-item">([\s\S]*?)<\/span>/) || [, ''])[1]);
  const f = fitFields(html);
  // Authors: "Surname Given[, titles]" separated by <br>; the citation ("ABDULLA, P.; ...")
  // tells where the surname ends.
  const raws = (f.Authors || '').split(/<br\s*\/?>/i)
    .map((p) => text((p.match(/<a [^>]*>([\s\S]*?)<\/a>/) || [, p])[1]).split(',')[0].trim()).filter(Boolean);
  const i = title ? annot.indexOf(` ${title}`) : -1;
  const cited = i > 0 ? annot.slice(0, i).split(/;\s*/).map((a) => a.split(',').map((x) => x.trim())) : [];
  const authors = raws.map((raw, k) => {
    const [sn, ini = ''] = cited[k] || [];
    if (sn && raw.toUpperCase().startsWith(sn.toUpperCase() + ' ')) return `${raw.slice(sn.length + 1)} ${raw.slice(0, sn.length)}`;
    if (sn && raw.toUpperCase() === sn.toUpperCase()) return `${ini} ${titleCase(sn)}`.trim();
    return raw;
  });
  const doi = decode((html.match(/href="https?:\/\/(?:dx\.)?doi\.org\/([^"]+)"/) || [, ''])[1]);
  const pdf = (html.match(/href="(https:\/\/www\.fit\.vut\.cz\/research\/result-file\/[^"]+\.pdf)"/i) || [, ''])[1];
  // FIT's own BibTeX (non-FIT authors are empty there, so authors are replaced later)
  const bibText = decode((html.match(/(@\w+\{BUT\d+,[\s\S]*?\n\})/) || [, ''])[1].replace(/<[^>]+>/g, ''));
  return { title, type: text(f.Type || ''), authors, doi, pdf, bibText };
}

// ---------------------------------------------------------------- DBLP
const P = 'PREFIX dblp: <https://dblp.org/rdf/schema#> ';
async function sparql(q) {
  const body = await get(`${SPARQL}?query=${encodeURIComponent(P + q)}`, { Accept: 'application/sparql-results+json' });
  return JSON.parse(body).results.bindings.map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])));
}
const sq = (s) => '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';

async function record(uri) {
  const rows = await sparql(`SELECT ?pred ?o WHERE { <${uri}> ?pred ?o FILTER(STRSTARTS(STR(?pred), "https://dblp.org/rdf/schema#")) }`);
  const r = {};
  for (const { pred, o } of rows) (r[pred.split('#')[1]] ??= []).push(o);
  const sigs = await sparql(`SELECT ?ord ?name ?kind WHERE { <${uri}> dblp:hasSignature ?s . ?s dblp:signatureOrdinal ?ord ; dblp:signatureDblpName ?name ; a ?kind FILTER(?kind IN (dblp:AuthorSignature, dblp:EditorSignature)) }`);
  sigs.sort((a, b) => a.ord - b.ord);
  const name = (s) => s.name.replace(/\s+\d{4}$/, ''); // "Yu-Fang Chen 0001" -> "Yu-Fang Chen"
  r.authors = sigs.filter((s) => s.kind.endsWith('#AuthorSignature')).map(name);
  r.editors = sigs.filter((s) => s.kind.endsWith('#EditorSignature')).map(name);
  return r;
}

async function findDblp(pub) {
  let cands = [];
  if (pub.doi) {
    const doi = pub.doi.replace(/\\/g, '').trim(); // FIT sometimes escapes "_" as "\_"
    // DBLP keeps the publisher's spelling, which may differ in case (e.g. LIPICS)
    for (const d of new Set([doi, doi.toLowerCase(), doi.toUpperCase()])) {
      cands = await sparql(`SELECT ?p WHERE { ?p dblp:doi <https://doi.org/${encodeURI(d)}> }`);
      if (cands.length) return cands[0].p;
    }
  }
  if (!pub.title) return null;
  const t = pub.title.replace(/[.\s]+$/, '');
  cands = await sparql(`SELECT ?p ?y ?j WHERE { VALUES ?t { ${sq(t + '.')} ${sq(t)} ${sq(t + '?')} } ?p dblp:title ?t ; dblp:yearOfPublication ?y . OPTIONAL { ?p dblp:publishedInJournal ?j } }`);
  // Titles often differ slightly (case, accents, punctuation): compare folded titles
  // against all DBLP publications of the group members.
  if (!cands.length && memberIndex) cands = memberIndex.get(fold(t)) || [];
  // Last resort: one title extends the other, e.g. FIT adds a subtitle in parentheses
  // ("When Simulation Meets Antichains (On Checking ...)" vs "When Simulation Meets Antichains.")
  if (!cands.length && memberIndex) {
    const ft = fold(t);
    for (const [k, v] of memberIndex) {
      const [short, long] = k.length < ft.length ? [k, ft] : [ft, k];
      // (not arXiv preprints: with a different title they are rather a different publication)
      if (short.length >= 20 && long.startsWith(short + ' ')) cands.push(...v.filter((c) => c.j !== 'CoRR'));
    }
  }
  cands = cands.filter((c) => Math.abs(Number(c.y) - pub.year) <= 1);
  if (!cands.length) return null;
  // prefer the published version over the arXiv (CoRR) one, then the same year
  cands.sort((a, b) => (a.j === 'CoRR') - (b.j === 'CoRR') || Math.abs(a.y - pub.year) - Math.abs(b.y - pub.year));
  return cands[0].p;
}

// fold(title) -> [{p, y, j}] for all DBLP publications of group members. Members'
// DBLP ids are taken from the DBLP entries already in the .bib whose author names
// match _data/people.yml.
let memberIndex = null;
async function buildMemberIndex(bib) {
  const people = await readFile(new URL('../_data/people.yml', import.meta.url), 'utf8');
  const members = new Set([...people.matchAll(/^\s*- name:\s*(.+?)\s*$/gm)].map((m) => fold(m[1])));
  const recs = [...new Set([...bib.matchAll(/^@\w+\{DBLP:([^,]+),/gm)].map((m) => m[1]))];
  const pids = new Set();
  for (let i = 0; i < recs.length; i += 50) {
    const vals = recs.slice(i, i + 50).map((r) => `<https://dblp.org/rec/${r}>`).join(' ');
    for (const { c, n } of await sparql(`SELECT DISTINCT ?c ?n WHERE { VALUES ?r { ${vals} } ?r dblp:authoredBy ?c . ?c dblp:primaryCreatorName ?n }`)) {
      if (members.has(fold(n.replace(/\s+\d{4}$/, '')))) pids.add(c);
    }
  }
  memberIndex = new Map();
  if (!pids.size) return;
  const vals = [...pids].map((c) => `<${c}>`).join(' ');
  const rows = await sparql(`SELECT DISTINCT ?p ?t ?y ?j WHERE { VALUES ?c { ${vals} } ?p dblp:authoredBy ?c ; dblp:title ?t ; dblp:yearOfPublication ?y . OPTIONAL { ?p dblp:publishedInJournal ?j } }`);
  for (const r of rows) {
    const k = fold(r.t);
    if (!memberIndex.has(k)) memberIndex.set(k, []);
    memberIndex.get(k).push(r);
  }
  log(`DBLP: ${pids.size} group members, ${rows.length} publications indexed for title matching.`);
}

// Use FIT's spelling (with diacritics) for authors whose names match after folding;
// DBLP names are Latin-1 only ("Ondrej Lengál").
function fixNames(names, fitNames) {
  const byFold = new Map(fitNames.map((n) => [fold(n), n]));
  return names.map((n) => byFold.get(fold(n)) ?? n);
}

async function dblpEntry(uri, pub) {
  const r = await record(uri);
  const key = uri.replace('https://dblp.org/rec/', '');
  const type = (r.bibtexType?.[0] || '').split('#')[1]?.toLowerCase() || 'misc';
  const first = (k) => r[k]?.[0];
  const f = {};
  if (r.authors.length) f.author = fixNames(r.authors, pub.authors).join(' and ');
  if (r.editors.length) f.editor = fixNames(r.editors, pub.authors).join(' and ');
  f.title = first('title')?.replace(/\.$/, '');
  if (type === 'article') {
    f.journal = first('publishedInJournal');
    f.volume = first('publishedInJournalVolume');
    f.number = first('publishedInJournalVolumeIssue');
  } else if (first('publishedAsPartOf')) {
    const parent = await record(first('publishedAsPartOf'));
    if (parent.editors.length) f.editor = fixNames(parent.editors, pub.authors).join(' and ');
    f.booktitle = parent.title?.[0];
    f.series = parent.publishedInSeries?.[0];
    f.volume = parent.publishedInSeriesVolume?.[0];
    f.publisher = parent.publishedBy?.[0];
  } else {
    f.series = first('publishedInSeries');
    f.volume = first('publishedInSeriesVolume');
    f.publisher = first('publishedBy');
    f.school = first('thesisAcceptedBySchool');
    const isbn = first('isbn');
    if (isbn) f.isbn = isbn.replace('urn:isbn:', '');
  }
  f.pages = first('pagination')?.replace(/-/g, '--');
  f.year = first('yearOfPublication');
  const doi = first('doi');
  if (doi) f.doi = doi.replace(/^https?:\/\/doi\.org\//, '');
  else if (first('primaryDocumentPage')) f.url = first('primaryDocumentPage');
  f.biburl = `https://dblp.org/rec/${key}.bib`;
  f.bibsource = 'dblp computer science bibliography, https://dblp.org';
  return { type, key: `DBLP:${key}`, fields: f };
}

// Entry for publications that are not in DBLP, from FIT's BibTeX.
function fitEntry(pub) {
  const m = pub.bibText.match(/^@(\w+)\{BUT(\d+),([\s\S]*)\}$/);
  const f = {};
  if (m) {
    for (const [, k, v] of m[3].matchAll(/(\w+)="((?:[^"\\]|\\.)*)"/g)) f[k.toLowerCase()] = v.replace(/\{\}( and )?/g, '').trim();
  }
  f.author = pub.authors.join(' and ');
  f.title ||= pub.title;
  f.year ||= String(pub.year);
  if (pub.doi) f.doi = pub.doi;
  delete f.editor; // FIT leaves non-FIT editors empty
  if (/^\d+$/.test(f.pages || '')) delete f.pages; // a page count (books, theses), not a page range
  return { type: (m?.[1] || 'misc').toLowerCase(), key: `FIT:${pub.id}`, fields: f };
}

// ---------------------------------------------------------------- BibTeX output
const ORDER = ['author', 'editor', 'title', 'booktitle', 'journal', 'series', 'volume', 'number', 'pages',
  'publisher', 'school', 'address', 'isbn', 'year', 'doi', 'url', 'pdf', 'fit', 'biburl', 'bibsource'];
function format({ type, key, fields }) {
  const keys = Object.keys(fields).filter((k) => fields[k] != null && fields[k] !== '')
    .sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99));
  const w = Math.max(...keys.map((k) => k.length));
  return `@${type}{${key},\n` + keys.map((k) => `  ${k.padEnd(w)} = {${fields[k]}}`).join(',\n') + '\n}\n';
}

// ---------------------------------------------------------------- main
async function main() {
  let bib = '';
  try { bib = await readFile(BIB, 'utf8'); } catch { /* first run */ }
  const known = new Set([...bib.matchAll(/^\s*fit\s*=\s*\{([^}]*)\}/gm)].flatMap((m) => m[1].split(/\s*,\s*/)));
  const keys = new Set([...bib.matchAll(/^@\w+\{([^,]+),/gm)].map((m) => m[1]));

  const list = parseFitList(await get(LIST_URL));
  if (list.length === 0) throw new Error('No publications found on the FIT page; its layout may have changed.');
  const todo = list.filter((p) => !known.has(p.id)).slice(0, LIMIT || undefined);
  log(`FIT lists ${list.length} publications, ${todo.length} not in the .bib yet.`);

  if (todo.length && bib) await buildMemberIndex(bib);

  const added = [];
  const stats = { dblp: 0, fit: 0, merged: 0 };
  let bibChanged = false;
  for (const item of todo) {
    const pub = { ...item, ...parseFitDetail(await get(`${FIT}/research/result/${item.id}/.en`)) };
    let entry;
    try {
      const uri = await findDblp(pub);
      if (uri) entry = await dblpEntry(uri, pub);
    } catch (err) {
      log(`  ${item.id}: DBLP lookup failed (${err.message}); using FIT data`);
    }
    if (!entry) { entry = fitEntry(pub); stats.fit++; } else stats.dblp++;
    // Two FIT records can be the same DBLP publication: add the FIT id to the existing entry.
    const dup = added.find((e) => e.key === entry.key);
    if (dup) { dup.fields.fit += `, ${item.id}`; stats.merged++; continue; }
    if (keys.has(entry.key)) {
      // The only change ever made to an existing entry: record the additional FIT id.
      const re = new RegExp(`(@\\w+\\{${entry.key.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')},[\\s\\S]*?\\bfit\\s*=\\s*\\{)([^}]*)\\}`);
      bib = bib.replace(re, (m, a, ids) => `${a}${ids}, ${item.id}}`);
      bibChanged = true; stats.merged++;
      log(`  ${item.id}: same as ${entry.key} (already in the .bib), FIT id added to it`);
      continue;
    }
    entry.fields.fit = item.id;
    if (pub.pdf) entry.fields.pdf = pub.pdf;
    entry.year = item.year;
    added.push(entry);
    log(`  ${item.id} -> ${entry.key}`);
  }

  if (!added.length && !bibChanged) { log('Nothing to add.'); return; }
  added.sort((a, b) => b.year - a.year);
  const header = bib ? '' : `% Publications of the VeriFIT group, rendered on the Publications page.
%
% Entries are added by scripts/sync-bib.mjs from the FIT publication database
% (${LIST_URL.replace(/\.en$/, '')}); the BibTeX
% records come from DBLP (key DBLP:...) or, for publications not in DBLP, from FIT
% (key FIT:...). Existing entries are never changed by the script, so fix them here.
%
% Extra fields: fit = FIT record id(s), pdf = full text on fit.vut.cz.

`;
  // New entries go to the top (after the header comment block).
  const headEnd = bib.search(/^@/m);
  const before = headEnd >= 0 ? bib.slice(0, headEnd) : bib;
  const after = headEnd >= 0 ? bib.slice(headEnd) : '';
  await writeFile(BIB, header + before + added.map(format).join('\n') + (after ? '\n' + after : ''));
  log(`Added ${added.length} entries (${stats.dblp} from DBLP, ${stats.fit} from FIT, ${stats.merged} merged duplicates).`);
  console.log(added.length);
}

main().catch((err) => { log(err.message); process.exit(1); });
