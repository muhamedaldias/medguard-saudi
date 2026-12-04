#!/usr/bin/env node
// CI check: the ar and en translation tables inside app.js must stay in sync.
// Every key present in one language must exist in the other so the language
// toggle never renders "undefined" or a raw key in either direction.
"use strict";

const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const match = src.match(/const T = \{[\s\S]*?\}\};/);
if (!match) {
  console.error("FAIL: could not locate the T translation table in app.js");
  process.exit(1);
}

// Evaluate just the object literal (no browser globals needed).
const table = eval("(" + match[0].slice("const T = ".length, -1) + ")");
if (!table || !table.ar || !table.en) {
  console.error("FAIL: translation table must define both ar and en");
  process.exit(1);
}

// Core keys every branch of the app is expected to provide in both languages.
const REQUIRED = ["home", "reset", "cancel", "langBtn", "takeIt", "logged", "close"];

const ar = Object.keys(table.ar).sort();
const en = Object.keys(table.en).sort();
let failed = false;

const onlyAr = ar.filter((k) => !en.includes(k));
const onlyEn = en.filter((k) => !ar.includes(k));
if (onlyAr.length) { console.error("FAIL: keys missing in en: " + onlyAr.join(", ")); failed = true; }
if (onlyEn.length) { console.error("FAIL: keys missing in ar: " + onlyEn.join(", ")); failed = true; }

for (const k of REQUIRED) {
  if (!(k in table.ar)) { console.error(`FAIL: required ar key missing: ${k}`); failed = true; }
  if (!(k in table.en)) { console.error(`FAIL: required en key missing: ${k}`); failed = true; }
}

// Empty strings would render as blank UI labels.
for (const [lang, keys] of [["ar", ar], ["en", en]]) {
  for (const k of keys) {
    const v = table[lang][k];
    if (typeof v === "string" && !v.trim()) { console.error(`FAIL: empty ${lang} value for key: ${k}`); failed = true; }
  }
}

if (failed) process.exit(1);
console.log(`OK: ${ar.length} ar keys, ${en.length} en keys, fully symmetric`);
