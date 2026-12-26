#!/usr/bin/env node
/**
 * Быстрая детерминированная проверка консистентности репозитория rso-preview:
 * 1) синтаксис всех .js файлов (proto/, events/, scripts/);
 * 2) точное совпадение proto/reference-data.js (window.RSO_D04) и tz/data/reference.json;
 * 3) покрытие всех 260 значений и 42 условий в tz/RSO-audit.md и tz/specs/RSO-D04.md;
 * 4) идентичность tz/specs/RSO-11.md и events/RSO-11-Events-TZ.md;
 * 5) отсутствие устаревших цифр и противоречивых хвостов «Уточнение D04 · редакция 11» в действующих ТЗ.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const errors = [];
const fail = (msg) => errors.push(msg);

function walk(dir, extList, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === '.git' || ent.name === '_archive' || ent.name === 'node_modules') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, extList, out);
    else if (extList.some((ext) => ent.name.endsWith(ext))) out.push(full);
  }
  return out;
}

// 1. JS syntax check
for (const jsFile of walk(ROOT, ['.js'])) {
  try {
    new vm.Script(fs.readFileSync(jsFile, 'utf8'), { filename: path.relative(ROOT, jsFile) });
  } catch (e) {
    fail(`JS syntax error in ${path.relative(ROOT, jsFile)}: ${e.message}`);
  }
}

// 2. SSOT check: proto/reference-data.js vs tz/data/reference.json
const refJsPath = path.join(ROOT, 'proto', 'reference-data.js');
const refJsonPath = path.join(ROOT, 'tz', 'data', 'reference.json');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(refJsPath, 'utf8'), ctx);
const d04 = ctx.window.RSO_D04;
const refJson = JSON.parse(fs.readFileSync(refJsonPath, 'utf8'));

if (!d04 || !d04.rawItems) {
  fail('window.RSO_D04.rawItems is missing in proto/reference-data.js');
} else {
  if (JSON.stringify(d04.rawItems) !== JSON.stringify(refJson.items)) {
    fail('Mismatch between window.RSO_D04.rawItems (proto/reference-data.js) and tz/data/reference.json.items');
  }
  for (const key of ['version','limits','conditions','modes']) {
    if (JSON.stringify(d04[key]) !== JSON.stringify(refJson[key])) fail('D04 mismatch: '+key);
  }
  const types=d04.rawItems.PublicationType;
  const counts=[d04.userOfferKinds(),d04.offerKindCodes(),d04.requestKinds().map(x=>x.code)];
  const expected=[[6,32],[8,39],[9,42]];
  counts.forEach((codes,i)=>{
    const n=types.filter(x=>codes.includes(x.code)).reduce((sum,t)=>sum+t.options.length,0);
    if (codes.length!==expected[i][0] || n!==expected[i][1]) fail('PublicationType owners/options mismatch: '+i);
  });
  const dictKeys = Object.keys(d04.rawItems);
  let totalItems = 0;
  let totalConds = 0;
  for (const k of dictKeys) {
    totalItems += d04.rawItems[k].length;
    for (const it of d04.rawItems[k]) {
      if (Array.isArray(it.options)) totalConds += it.options.length;
    }
  }
  if (dictKeys.length !== 15) fail(`Expected 15 dictionaries, got ${dictKeys.length}`);
  if (totalItems !== 260) fail(`Expected 260 dictionary items, got ${totalItems}`);
  if (totalConds !== 42) fail(`Expected 42 PublicationType conditions, got ${totalConds}`);

  // 3. Check every code & condition in tz/RSO-audit.md and tz/specs/RSO-D04.md
  for (const relDoc of ['tz/RSO-audit.md', 'tz/specs/RSO-D04.md']) {
    const txt = fs.readFileSync(path.join(ROOT, relDoc), 'utf8');
    for (const [dname, arr] of Object.entries(d04.rawItems)) {
      for (const it of arr) {
        if (!txt.includes('`' + it.code + '`')) fail(`${relDoc}: missing code ${dname}.${it.code}`);
        for (const opt of it.options || []) {
          if (!txt.includes('`' + opt.code + '`')) fail(`${relDoc}: missing condition ${dname}.${it.code}.${opt.code}`);
        }
      }
    }
  }
}

// 4. RSO-11 single text check
const rso11Tz = path.join(ROOT, 'tz', 'specs', 'RSO-11.md');
const rso11Ev = path.join(ROOT, 'events', 'RSO-11-Events-TZ.md');
if (!fs.existsSync(rso11Tz)) fail('Missing tz/specs/RSO-11.md');
else if (fs.existsSync(rso11Ev)) {
  const norm = (s) => s.replace(/\r\n/g, '\n').trim();
  if (norm(fs.readFileSync(rso11Tz, 'utf8')) !== norm(fs.readFileSync(rso11Ev, 'utf8'))) {
    fail('tz/specs/RSO-11.md and events/RSO-11-Events-TZ.md differ — keep them identical');
  }
}

// 5. Forbidden stale patterns in active TZ docs (excluding historical changelog & QA archive row)
const forbidden = [
  { re: /38[`*]* +(?:вложенных +)?(?:услов|вариант)/i, label: 'stale PublicationType count' },
  { re: /У организации specializationCodes содержит/i, label: 'Organization cannot have Specialization' },
  { re: /^#{2,3}\s*Уточнение D04\s*·\s*редакция 11/m, label: 'appended tail "## Уточнение D04 · редакция 11"' },
  { re: /Category\s*[—=:]\s*50\b/i, label: 'stale "Category = 50"' },
  { re: /`?OrgType`?\s*[—=:]\s*1[567]\b/i, label: 'stale "OrgType = 15/16/17"' },
  { re: /15\s+(ролей|типов(\s+организаций)?)\s+`?OrgType`?/i, label: 'stale "15 ролей/типов OrgType"' },
  { re: /34\s+(услов|вариант)/i, label: 'stale "34 условия"' },
  { re: /\|\s*\*\*Итого\*\*\s*\|\s*\*\*15\*\*\s*\|\s*\*\*25[89]\*\*/i, label: 'stale audit total 258/259' },
  { re: /0–5\s+независимо от команды|собственным специализациям компании|У компании есть отдельные специализации|можно выбрать до пяти специализаций/i, label: 'stale claim that Organization has Specialization' },
];
for (const mdFile of walk(path.join(ROOT, 'tz'), ['.md'])) {
  const rel = path.relative(ROOT, mdFile).replace(/\\/g, '/');
  if (rel.includes('FINAL_CHANGELOG') || rel.endsWith('QA.md') || rel.endsWith('coverage.md')) continue;
  const txt = fs.readFileSync(mdFile, 'utf8');
  for (const rule of forbidden) {
    if (rule.re.test(txt)) fail(`${rel}: contains ${rule.label}`);
  }
}

if (errors.length) {
  console.error(`VERIFY_CANON_FAILED (${errors.length} issues):`);
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}
console.log('VERIFY_CANON_OK: JS syntax clean, 15 dicts / 260 items / 42 conditions synced across code & TZ.');
