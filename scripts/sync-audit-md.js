#!/usr/bin/env node
/**
 * Генерирует tz/RSO-audit.md напрямую из tz/data/reference.json (SSOT D04-v12).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ref = JSON.parse(fs.readFileSync(path.join(ROOT, 'tz', 'data', 'reference.json'), 'utf8'));

const ORDER = [
  ['OrgType', 'Типы организаций'],
  ['VenueType', 'Типы спортивных объектов'],
  ['Category', 'Товары и услуги'],
  ['Specialization', 'Специализации'],
  ['Sport', 'Виды спорта'],
  ['SportDirection', 'Направления спорта'],
  ['Country', 'Страны'],
  ['CompanySize', 'Размер компании'],
  ['CompanyAge', 'Срок работы компании'],
  ['PublicationType', 'Типы запросов и предложений'],
  ['BrandRestriction', 'Ограничения по брендам'],
  ['AccessRule', 'Правила доступа'],
  ['WorkFormat', 'Формат работы'],
  ['UserTag', 'Теги пользователей'],
  ['OrgTag', 'Теги организаций'],
];

const totalItems = ORDER.reduce((s, [k]) => s + (ref.items[k] || []).length, 0);
const totalConds = (ref.items.PublicationType || []).reduce((s, x) => s + (x.options || []).length, 0);

const lines = [];
lines.push(`# Реестр РСО · ${ORDER.length} справочников и ${totalItems} значений`);
lines.push('');
lines.push(`Редакция 12 · \`RSO-D04 v12\`. Внутри \`PublicationType\` вложены ${totalConds} вариантов условий (отдельный справочник \`OfferFormat\` убран). Единый источник — \`data/reference.json\` (\`proto/reference-data.js\`).`);
lines.push('');
lines.push('| Справочник | Код | Записей |');
lines.push('|---|---|---:|');
for (const [code, title] of ORDER) {
  lines.push(`| ${title} | \`${code}\` | ${(ref.items[code] || []).length} |`);
}
lines.push(`| **Итого** | **${ORDER.length}** | **${totalItems}** |`);

const specTypes = new Set((ref.conditions && ref.conditions['Offer.specializationCodes']) || []);
const brandTypes = new Set((ref.conditions && ref.conditions['Offer.brandRestrictionCodes']) || []);
const catTypes = new Set((ref.conditions && ref.conditions['Offer.categoryCodes']) || ['goods', 'service_product']);
const audTypes = new Set((ref.conditions && ref.conditions['Offer.audienceCodes']) || []);
const CAT_KIND_LBL = { GOOD: 'Товар', SERVICE: 'Услуга', BOTH: 'Товар и услуга' };

for (const [code, title] of ORDER) {
  const arr = ref.items[code] || [];
  lines.push('');
  lines.push(`## ${title} · \`${code}\` · ${arr.length}`);
  lines.push('');
  if (code === 'PublicationType') {
    for (const pt of arr) {
      lines.push(`### ${pt.name} · \`${pt.code}\``);
      const sides = Array.isArray(pt.owners) ? pt.owners.join(', ') : (Array.isArray(pt.ownerTypes) ? pt.ownerTypes.join(', ') : 'USER, ORG');
      const scopeSides = Array.isArray(pt.sides) ? (pt.sides.length === 1 && pt.sides[0] === 'REQUEST' ? 'Только запросы (Request)' : 'Запросы и предложения') : 'Запросы и предложения';
      lines.push(`- **Группа:** ${pt.group || '—'} · **Разделы:** ${scopeSides} · **Поле условий:** ${pt.optionLabel || 'Условие'} · **Стороны:** ${sides}`);
      if (pt.requestLabel) lines.push(`- **Ищу:** ${pt.requestLabel}${pt.requestExample ? ` (пример: ${pt.requestExample})` : ''}`);
      if (pt.offerLabel) lines.push(`- **Предлагаю:** ${pt.offerLabel}${pt.offerExample ? ` (пример: ${pt.offerExample})` : ''}`);
      if (pt.cta) lines.push(`- **Кнопка CTA (Offer):** «${pt.cta}»`);
      if (pt.hint) lines.push(`- **Подсказка:** ${pt.hint}`);
      lines.push(`- **Категории товаров/услуг (0–5):** ${catTypes.has(pt.code) ? (pt.code === 'goods' ? 'Да (товары)' : 'Да (услуги)') : 'Нет'}`);
      lines.push(`- **Целевая аудитория (0–18):** ${audTypes.has(pt.code) ? 'Да' : 'Нет'}`);
      lines.push(`- **Специализации (0–3):** ${specTypes.has(pt.code) ? 'Да' : 'Нет'}`);
      lines.push(`- **Ограничения брендов:** ${brandTypes.has(pt.code) ? 'Да' : 'Нет'}`);
      lines.push('');
      lines.push('| Условие | Код | Описание |');
      lines.push('|---|---|---|');
      for (const opt of pt.options || []) {
        lines.push(`| ${opt.name} | \`${opt.code}\` | ${opt.desc || '—'} |`);
      }
      lines.push('');
    }
  } else if (code === 'Country') {
    lines.push('| Название | Код | Столица | Реквизиты РФ |');
    lines.push('|---|---|---|---|');
    for (const it of arr) {
      lines.push(`| ${it.name} | \`${it.code}\` | ${it.capital || '—'} | ${it.requiresRuRequisites ? 'Да' : 'Нет'} |`);
    }
  } else if (code === 'Category') {
    lines.push('| Группа | Название | Код | Тип | Описание |');
    lines.push('|---|---|---|---|---|');
    for (const it of arr) {
      lines.push(`| ${it.group || '—'} | ${it.name} | \`${it.code}\` | ${CAT_KIND_LBL[it.kind] || '—'} | ${it.desc || '—'} |`);
    }
  } else {
    lines.push('| Группа | Название | Код | Описание |');
    lines.push('|---|---|---|---|');
    for (const it of arr) {
      lines.push(`| ${it.group || '—'} | ${it.name} | \`${it.code}\` | ${it.desc || '—'} |`);
    }
  }
}

fs.writeFileSync(path.join(ROOT, 'tz', 'RSO-audit.md'), lines.join('\n') + '\n', 'utf8');
console.log(`SYNC_AUDIT_OK: ${ORDER.length} dicts, ${totalItems} items, ${totalConds} conditions written to tz/RSO-audit.md`);
