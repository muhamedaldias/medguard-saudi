#!/usr/bin/env node
// CI check: the seeded demo database (data.js) must stay internally consistent.
// Dangling references here silently break the UI at runtime (blank medicine
// cards, alerts pointing at deleted meds), so this guard keeps the demo data
// trustworthy.
"use strict";

const fs = require("fs");
const path = require("path");

global.window = {};
require(path.join(__dirname, "..", "data.js"));

const seed = global.window.MEDGUARD_SEED;
if (!seed) { console.error("FAIL: window.MEDGUARD_SEED is not defined by data.js"); process.exit(1); }

let failed = false;
const fail = (msg) => { console.error("FAIL: " + msg); failed = true; };

// 1) Required collections exist and are non-empty.
for (const c of ["users", "patients", "drug_catalog", "patient_meds", "dose_logs", "alerts", "appointments", "plan_changes", "reviews"]) {
  if (!Array.isArray(seed[c]) || seed[c].length === 0) fail(`collection is missing or empty: ${c}`);
}
if (failed) process.exit(1);

// 2) IDs are unique within every collection.
for (const c of ["users", "patients", "drug_catalog", "patient_meds"]) {
  const ids = seed[c].map((x) => x.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) fail(`duplicate ids in ${c}: ${[...new Set(dupes)].join(", ")}`);
}

// 3) Referential integrity across collections.
const userIds = new Set(seed.users.map((u) => u.id));
const patientIds = new Set(seed.patients.map((p) => p.id));
const drugIds = new Set(seed.drug_catalog.map((d) => d.id));

for (const p of seed.patients) {
  if (p.caregiver_id && !userIds.has(p.caregiver_id)) fail(`patient ${p.id}: caregiver_id ${p.caregiver_id} not in users`);
  if (p.pharmacist_id && !userIds.has(p.pharmacist_id)) fail(`patient ${p.id}: pharmacist_id ${p.pharmacist_id} not in users`);
  if (p.doctor_id && !userIds.has(p.doctor_id)) fail(`patient ${p.id}: doctor_id ${p.doctor_id} not in users`);
}
for (const m of seed.patient_meds) {
  if (!patientIds.has(m.patient_id)) fail(`patient_med ${m.id}: patient_id ${m.patient_id} not in patients`);
  if (!drugIds.has(m.drug_id)) fail(`patient_med ${m.id}: drug_id ${m.drug_id} not in drug_catalog`);
}
for (const l of seed.dose_logs) {
  if (!seed.patient_meds.some((m) => m.id === l.patient_med_id)) fail(`dose_log ${l.id}: patient_med_id ${l.patient_med_id} not in patient_meds`);
}
for (const a of seed.alerts) {
  if (!patientIds.has(a.patient_id)) fail(`alert ${a.id}: patient_id ${a.patient_id} not in patients`);
  for (const id of a.med_ids || []) {
    if (!seed.patient_meds.some((m) => m.id === id)) fail(`alert ${a.id}: med_ids entry ${id} not in patient_meds`);
  }
}
for (const ap of seed.appointments) {
  if (!patientIds.has(ap.patient_id)) fail(`appointment ${ap.id}: patient_id ${ap.patient_id} not in patients`);
}
for (const r of seed.reviews) {
  if (!patientIds.has(r.patient_id)) fail(`review ${r.id}: patient_id ${r.patient_id} not in patients`);
}
for (const pc of seed.plan_changes) {
  if (!patientIds.has(pc.patient_id)) fail(`plan_change ${pc.id}: patient_id ${pc.patient_id} not in patients`);
}

if (failed) process.exit(1);
console.log(`OK: seed integrity holds (${seed.patients.length} patients, ${seed.patient_meds.length} meds, ${seed.dose_logs.length} dose logs)`);
