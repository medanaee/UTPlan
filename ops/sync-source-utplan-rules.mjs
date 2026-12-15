import { DatabaseSync } from "node:sqlite";

const dbPath = process.argv[2] || "./data/app.sqlite";
const dryRun = process.argv.includes("--dry-run");
const sourceUrl = "https://raw.githubusercontent.com/Mohammad-Khoshroo/UT-PLAN/main/informations/template.json";

const normalize = (value) => String(value || "")
  .normalize("NFC")
  .replace(/[يى]/g, "ی")
  .replace(/ك/g, "ک")
  .replace(/[ۀة]/g, "ه")
  .replace(/[\u200c\u200f\u200e]/g, "")
  .replace(/[()،,:;؛/\\\-]/g, " ")
  .replace(/[۰-۹]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
  .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit))
  .replace(/\s+/g, " ")
  .trim()
  .toLowerCase();

const source = await (await fetch(sourceUrl)).json();
const db = new DatabaseSync(dbPath);
const rows = db.prepare("SELECT id, name, code FROM courses WHERE deleted_at IS NULL").all();

const byName = new Map();
for (const row of rows) {
  const key = normalize(row.name);
  const list = byName.get(key) || [];
  list.push(row);
  byName.set(key, list);
}

const aliases = new Map([
  [normalize("فیزیک عمومی ۱"), normalize("فیزیک ۱")],
  [normalize("فیزیک عمومی ۲"), normalize("فیزیک ۲")],
  [normalize("تربیت بدنی و ورزش"), normalize("تربیت بدنی")],
  [normalize("زبان انگلیسی عمومی"), normalize("زبان انگلیسی")],
  [normalize("سیستم‌های دیجیتال ۱"), normalize("سیستم‌های دیجیتال ۱ (مدارمنطقی)")],
  [normalize("سیستم‌های دیجیتال ۲"), normalize("سیستم‌های دیجیتال ۲ (معماری کامپیوتر)")],
  [normalize("مدارهای الکتریکی"), normalize("مدارهای الکتریکی (کامپیوتر)")],
  [normalize("امنیت شبکه"), normalize("مبانی امنیت شبکه های کامپیوتری")],
  [normalize("انقلاب اسلامی"), normalize("انقلاب اسلامی ایران")],
  [normalize("هوش مصنوعی در سامانه‌های نهفته"), normalize("هوش مصنوعی در سامانه‌های نهفته (Embedded AI)")],
  [normalize("آز سیستم‌های دیجیتال ۱"), normalize("آز سیستم‌های دیجیتال ۱ (آز مدار منطقی)")],
  [normalize("آز سیستم‌های دیجیتال ۲"), normalize("آز سیستم‌های دیجیتال ۲ (آز معماری کامپیوتر)")],
]);

function resolveCourse(name) {
  const originalKey = normalize(name);
  const key = aliases.get(originalKey) || originalKey;
  const exact = byName.get(key) || [];
  if (exact.length === 1) return exact[0];
  const fuzzy = rows.filter((row) => {
    const rowKey = normalize(row.name);
    return rowKey.includes(key) || key.includes(rowKey);
  });
  return fuzzy.length === 1 ? fuzzy[0] : null;
}

const unresolved = [];
const ambiguous = [];
const resolved = [];
for (const item of source) {
  const course = resolveCourse(item.name);
  if (!course) {
    const candidates = rows.filter((row) => {
      const a = normalize(row.name);
      const b = normalize(item.name);
      return a.includes(b) || b.includes(a);
    });
    if (candidates.length > 1) ambiguous.push({ source: item.name, candidates: candidates.map((c) => c.name) });
    else unresolved.push(item.name);
    continue;
  }
  resolved.push({ item, course });
}

console.log(JSON.stringify({
  sourceCourses: source.length,
  matched: resolved.length,
  unresolved,
  ambiguous,
  prerequisiteRelations: resolved.reduce((n, r) => n + (r.item.prerequisites || []).length, 0),
  corequisiteRelations: resolved.reduce((n, r) => n + (r.item.corequisites || []).length, 0),
  recommendedRelations: resolved.reduce((n, r) => n + (r.item.recommendedPrerequisites || []).length, 0),
}, null, 2));

if (dryRun || unresolved.length || ambiguous.length) process.exit(unresolved.length || ambiguous.length ? 1 : 0);

const sourceByCode = new Map(source.map((item) => [item.code, item]));
const resolvedBySourceCode = new Map(resolved.map(({ item, course }) => [item.code, course]));
const relationTypes = [
  ["prerequisites", "prerequisite"],
  ["corequisites", "corequisite"],
  ["recommendedPrerequisites", "recommended"],
];

db.exec("BEGIN IMMEDIATE");
try {
  for (const { course, item } of resolved) {
    db.prepare("DELETE FROM prerequisites WHERE course_id = ?").run(course.id);
    for (const [field, type] of relationTypes) {
      for (const sourceName of item[field] || []) {
        const requiredSource = sourceByCode.get(sourceName);
        const required = requiredSource
          ? resolvedBySourceCode.get(requiredSource.code)
          : resolveCourse(sourceName);
        if (!required || required.id === course.id) continue;
        db.prepare(
          "INSERT OR IGNORE INTO prerequisites (id, course_id, required_course_id, type) VALUES (?, ?, ?, ?)"
        ).run(`src_${crypto.randomUUID().replaceAll("-", "").slice(0, 20)}`, course.id, required.id, type);
      }
    }
  }
  db.exec("COMMIT");
} catch (error) {
  db.exec("ROLLBACK");
  throw error;
}

console.log(`Synchronized source rules for ${resolved.length} courses.`);
