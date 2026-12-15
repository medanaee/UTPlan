import { DatabaseSync } from "node:sqlite";
import process from "node:process";

const dbPath = process.argv[2] || "./data/app.sqlite";
const dryRun = process.argv.includes("--dry-run");
const db = new DatabaseSync(dbPath);
const sourcePage = "https://ece.ut.ac.ir/%DA%86%D8%A7%D8%B1%D8%AA-%DA%A9%D9%84%DB%8C%D9%87-%DA%AF%D8%B1%D8%A7%DB%8C%D8%B4-%D9%87%D8%A7-%D9%88-%D8%AF%D8%B1%D9%88%D8%B3-%D9%BE%DB%8C%D8%B4%D9%86%D9%87%D8%A7%D8%AF%DB%8C";

const normalize = (value) => String(value || "")
  .replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[ۀة]/g, "ه")
  .replace(/[‌\u200c]/g, " ").replace(/[()،,:؛/\\\-*]/g, " ")
  .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
  .replace(/\s+/g, " ").trim().toLowerCase();

const ceCommon = [
  ["مبانی کامپیوتر و برنامه سازی", "فیزیک 1", "ریاضی 1"],
  ["ریاضی 2", "فیزیک 2", "برنامه نویسی پیشرفته", "ریاضیات گسسته"],
  ["آمار و احتمالات مهندسی", "معادلات دیفرانسیل", "مدارهای الکتریکی (کامپیوتر)", "سیستم‌های دیجیتال 1 (مدارمنطقی)", "ساختمان داده و الگوریتم"],
  ["ریاضیات مهندسی", "آز مدار و اندازه‌گیری", "سیستم‌های دیجیتال 2 (معماری کامپیوتر)", "آز سیستم‌های دیجیتال 1 (آز مدار منطقی)", "نظریه زبان‌ها و ماشین‌ها", "طراحی الگوریتم", "کارگاه کامپیوتر"],
  ["سیگنال‌ها و سیستم‌ها", "سیستم‌های عامل", "طراحی کامپیوتری سیستم‌های دیجیتالی", "هوش مصنوعی", "آز سیستم‌های دیجیتال 2 (آز معماری کامپیوتر)"],
];

const eeCommon = [
  ["مبانی کامپیوتر و برنامه سازی", "فیزیک 1", "ریاضی 1", "مبانی مهندسی برق"],
  ["ریاضی 2", "فیزیک 2", "کارگاه برق"],
  ["آمار و احتمالات مهندسی", "معادلات دیفرانسیل", "اقتصاد مهندسی", "الکترومغناطیس"],
  ["ریاضیات مهندسی", "مدارهای الکتریکی 2 (برق)", "الکترونیک 1", "آز مدار و اندازه‌گیری"],
  ["سیگنال‌ها و سیستم‌ها", "مدارهای الکتریکی 1 (برق)", "ماشین‌های الکتریکی 1", "سیستم‌های دیجیتال 1 (مدارمنطقی)"],
];

const charts = [
  { code: "CE_SW", title: "دروس پیشنهادی کارشناسی مهندسی کامپیوتر ـ تمرکز سیستم‌های نرم‌افزاری (شهریور ۱۴۰۳)", base: ceCommon, focus: [
    ["تحلیل و طراحی سیستم‌ها", "اصول طراحی پایگاه داده", "شبکه‌های کامپیوتری", "سیستم‌های نهفته بی‌درنگ"],
    ["مدیریت و کنترل پروژه فناوری اطلاعات", "کامپایلر", "زبان تخصصی", "مهندسی نرم‌افزار", "آزمایشگاه پایگاه داده"],
    ["آز شبکه‌های کامپیوتری", "مبانی امنیت شبکه", "طراحی پیشرفته نرم‌افزار", "آزمون نرم‌افزار", "رایانش توزیع‌شده", "مهندسی اینترنت", "روش پژوهش و ارائه"],
  ]},
  { code: "CE_IT", title: "دروس پیشنهادی کارشناسی مهندسی کامپیوتر ـ تمرکز فناوری اطلاعات (شهریور ۱۴۰۳)", base: ceCommon, focus: [
    ["تحلیل و طراحی سیستم‌ها", "مبانی فناوری اطلاعات", "اصول طراحی پایگاه داده", "کامپایلر", "مبانی امنیت شبکه"],
    ["مدیریت و کنترل پروژه فناوری اطلاعات", "آزمایشگاه پایگاه داده", "آز شبکه‌های کامپیوتری", "اقتصاد مهندسی"],
    ["مدیریت اطلاعات پزشکی", "مبانی یادگیری الکترونیکی", "مبانی تجارت الکترونیکی", "سیستم‌های نهفته بی‌درنگ", "روش پژوهش و ارائه"],
  ]},
  { code: "CE_CN", title: "دروس پیشنهادی کارشناسی مهندسی کامپیوتر ـ تمرکز سیستم و شبکه (شهریور ۱۴۰۳)", base: ceCommon, focus: [
    ["شبکه‌های کامپیوتری", "زبان تخصصی", "کامپایلر"],
    ["آز شبکه‌های کامپیوتری", "انتقال داده‌ها", "مهندسی اینترنت", "مبانی امنیت شبکه‌های کامپیوتری", "مبانی شبکه‌های بی‌سیم"],
    ["سیستم‌های نهفته بی‌درنگ", "مدیریت و کنترل پروژه فناوری اطلاعات", "رایانش توزیع‌شده", "برنامه‌نویسی موازی", "آز امنیت شبکه", "سامانه‌های سایبرفیزیکی و اینترنت اشیا", "روش پژوهش و ارائه"],
  ]},
  { code: "CE_HW", title: "دروس پیشنهادی کارشناسی مهندسی کامپیوتر ـ تمرکز طراحی دیجیتال و معماری کامپیوتر (شهریور ۱۴۰۳)", base: ceCommon, focus: [
    ["طراحی سخت‌افزار برای کاربردهای هوش مصنوعی", "شبکه‌های کامپیوتری", "سامانه‌های اینترنت اشیاء هوشمند"],
    ["برنامه‌نویسی موازی", "VLSI", "مدیریت و کنترل پروژه فناوری اطلاعات", "رایانش توزیع‌شده"],
    ["روش پژوهش و ارائه", "سیستم‌های نهفته بی‌درنگ", "آز شبکه‌های کامپیوتری"],
  ]},
  { code: "EE_CTRL", title: "دروس پیشنهادی کارشناسی مهندسی برق ـ تمرکز کنترل (شهریور ۱۴۰۳)", base: eeCommon, focus: [
    ["مکاترونیک", "ابزار دقیق", "اتوماسیون صنعتی", "آز سیستم‌های کنترل خطی", "مبانی یادگیری ماشین", "جبر خطی"],
    ["مبانی بهینه‌سازی", "کنترل صنعتی", "کنترل دیجیتال و آز", "سیستم‌های هوشمند"],
    ["کنترل مدرن", "آز سیستم‌های دیجیتال 2", "زبان انگلیسی تخصصی"],
  ]},
  { code: "EE_ELC", title: "دروس پیشنهادی کارشناسی مهندسی برق ـ تمرکز الکترونیک (شهریور ۱۴۰۳)", base: eeCommon, focus: [
    ["فیزیک الکترونیک", "آزمایشگاه الکترونیک 2", "الکترونیک صنعتی", "آز ماشین‌های الکتریکی 1"],
    ["مدارهای مخابراتی", "الکترونیک دیجیتال", "الکترونیک 3", "طراحی بر اساس ریزپردازنده", "آز مدار مخابراتی", "آز الکترونیک 3", "آز کنترل خطی"],
    ["فیلتر و سنتز مدار", "پردازش سیگنال‌های دیجیتال", "آز الکترونیک صنعتی", "آز سیستم‌های دیجیتال 2", "زبان انگلیسی تخصصی"],
  ]},
  { code: "EE_SYSDIG", title: "دروس پیشنهادی کارشناسی مهندسی برق ـ تمرکز سیستم‌های دیجیتال (شهریور ۱۴۰۳)", base: eeCommon, focus: [
    ["طراحی در سطح سیستم", "طراحی سیستم‌های نهفته مبتنی بر FPGA", "مبانی الگوریتم‌های طراحی سیستم‌های دیجیتال", "آز سیستم‌های دیجیتال 2"],
    ["طراحی سیستم‌های نهفته مبتنی بر هسته", "شبیه‌ساز شی‌گرای سیستم‌های الکترونیکی", "الکترونیک دیجیتال", "آز سیستم‌های کنترل خطی"],
    ["آز ماشین‌های الکتریکی 1", "زبان انگلیسی تخصصی"],
  ]},
];

const aliases = new Map([
  ["مبانی کامپیوتر و برنامه سازی", "مبانی کامپیوتر و برنامه‌نویسی"],
  ["آمار و احتمالات مهندسی", "آمار و احتمال مهندسی"],
  ["سامانه‌های اینترنت اشیاء هوشمند", "سامانه‌های سایبرفیزیکی و اینترنت اشیاء"],
  ["الکترومغناطیس", "تئوری الکترومغناطیس (الکترومغناطیس پیشرفته)"],
  ["مبانی بهینه‌سازی", "بهینه سازی و یادگیری توزیع شده"],
  ["کنترل دیجیتال و آز", "سیستم‌های کنترل دیجیتال"],
  ["آز کنترل خطی", "آز سیستم های کنترل خطی"],
  ["سیستم‌های هوشمند", "یادگیری ماشین"],
  ["آز مدار مخابراتی", "آز مدارهای مخابراتی"],
  ["پردازش سیگنال‌های دیجیتال", "پردازش سیگنال دیجیتال"],
  ["شبیه‌ساز شی‌گرای سیستم‌های الکترونیکی", "شبیه‌سازی شی‌گرای سیستم‌های الکترونیکی"],
  ["کامپایلر یا هوش مصنوعی", "هوش مصنوعی"],
  ["هوش مصنوعی یا کامپایلر", "هوش مصنوعی"],
  ["برنامه نویسی موازی", "برنامه‌نویسی موازی"],
  ["مبانی شبکه های بی سیم", "مبانی شبکه‌های بی‌سیم"],
  ["سامانه های سایبر فیزیکی و اینترنت اشیا", "سامانه‌های سایبرفیزیکی و اینترنت اشیا"],
  ["آزمایشگاه پایگاه داده", "آز پایگاه داده"],
  ["زبان تخصصی", "زبان انگلیسی تخصصی"],
  ["مهندسی نرم افزار", "مهندسی نرم‌افزار"],
  ["طراحی پیشرفته نرم افزار", "طراحی پیشرفته نرم‌افزار"],
  ["آزمون نرم افزار", "آزمون نرم‌افزار"],
  ["VLSI", "طراحی مدارهای مجتمع دیجیتال"],
].map(([from, to]) => [normalize(from), normalize(to)]));

const rows = db.prepare("SELECT id, name FROM courses WHERE deleted_at IS NULL").all();
const byName = new Map(rows.map((r) => [normalize(r.name), r.id]));
const unresolved = [];
const resolve = (name, code) => {
  const key = normalize(name);
  const direct = byName.get(key) || byName.get(normalize(aliases.get(key)));
  if (direct) return direct;
  const candidates = rows.filter((r) => normalize(r.name).includes(key) || key.includes(normalize(r.name)));
  if (candidates.length === 1) return candidates[0].id;
  unresolved.push({ code, name, candidates: candidates.map((r) => r.name) });
  return null;
};

const trackRows = db.prepare("SELECT id, code FROM tracks WHERE deleted_at IS NULL").all();
const trackByCode = new Map(trackRows.map((r) => [r.code, r.id]));
const admin = db.prepare("SELECT id FROM users WHERE role IN ('super_admin','admin') ORDER BY created_at LIMIT 1").get();
if (!admin?.id) throw new Error("No admin user found");

const resolved = charts.map((chart) => ({
  ...chart,
  trackId: trackByCode.get(chart.code),
  terms: [...chart.base, ...chart.focus].map((term) => term.map((name) => resolve(name, chart.code))),
}));
for (const chart of resolved) if (!chart.trackId) unresolved.push({ code: chart.code, name: "track", candidates: [] });
if (unresolved.length) {
  console.error(JSON.stringify({ error: "Unresolved official chart references", unresolved }, null, 2));
  process.exit(1);
}
if (dryRun) {
  console.log(JSON.stringify(resolved.map((c) => ({ code: c.code, terms: c.terms.map((t) => t.length) })), null, 2));
  process.exit(0);
}

const now = new Date().toISOString();
db.exec("BEGIN IMMEDIATE");
try {
  for (const chart of resolved) {
    const existing = db.prepare("SELECT id FROM charts WHERE track_id = ? AND is_approved_template = 1 ORDER BY created_at LIMIT 1").get(chart.trackId);
    const chartId = existing?.id || `ch_official_${chart.trackId}`;
    db.prepare(`INSERT INTO charts (id,user_id,track_id,title,description,waived_course_ids,is_approved_template,created_at,updated_at)
      VALUES (?,?,?, ?,?, '[]',1,?,?) ON CONFLICT(id) DO UPDATE SET user_id=excluded.user_id, title=excluded.title,
      description=excluded.description, is_approved_template=1, updated_at=excluded.updated_at`)
      .run(chartId, admin.id, chart.trackId, chart.title, sourcePage, now, now);
    db.prepare("DELETE FROM chart_courses WHERE term_id IN (SELECT id FROM chart_terms WHERE chart_id = ?)").run(chartId);
    db.prepare("DELETE FROM chart_terms WHERE chart_id = ?").run(chartId);
    chart.terms.forEach((courseIds, i) => {
      const term = i + 1;
      const termId = `term_${chartId}_${term}`;
      db.prepare("INSERT INTO chart_terms (id,chart_id,term_index) VALUES (?,?,?)").run(termId, chartId, term);
      courseIds.forEach((courseId, order) => db.prepare("INSERT INTO chart_courses (id,term_id,course_id,sort_order) VALUES (?,?,?,?)").run(`cc_${chartId}_${term}_${order}`, termId, courseId, order));
    });
    console.log(`Updated ${chart.code}: ${chart.terms.flat().length} courses`);
  }
  db.exec("COMMIT");
} catch (error) {
  db.exec("ROLLBACK");
  throw error;
}
