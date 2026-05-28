import { Expense, Category } from "../types/expense";

// ── Template definitions ────────────────────────────────────────────────────

export interface ExportTemplate {
  id: string;
  name: string;
  tagline: string;
  icon: string;
  format: "csv" | "json" | "pdf";
  badge?: string;
  accent: string;
  sort: "date" | "-amount";
  limit?: number;
}

export const TEMPLATES: ExportTemplate[] = [
  { id: "tax",      name: "Tax Report",        tagline: "Annual summary by category",     icon: "📊", format: "pdf",  badge: "Popular",  accent: "violet", sort: "date" },
  { id: "monthly",  name: "Monthly Summary",   tagline: "Month-by-month breakdown",       icon: "📅", format: "pdf",  accent: "blue",    sort: "date" },
  { id: "category", name: "Category Analysis", tagline: "Spending patterns by type",      icon: "🔍", format: "csv",  accent: "emerald", sort: "date" },
  { id: "complete", name: "Full Export",        tagline: "Every field, every record",      icon: "📦", format: "json", badge: "All data", accent: "gray",   sort: "date" },
  { id: "top10",    name: "Top Expenses",       tagline: "Highest-value transactions",     icon: "⚡", format: "pdf",  badge: "New",      accent: "orange", sort: "-amount", limit: 10 },
  { id: "raw",      name: "Raw Data",           tagline: "Spreadsheet-ready flat file",    icon: "🗃️", format: "csv",  accent: "indigo",  sort: "date" },
];

// ── Filter definitions ──────────────────────────────────────────────────────

export interface ExportFilters {
  dateFrom: string;
  dateTo: string;
  categories: Category[] | null; // null = all categories pass
}

export function applyExportFilters(expenses: Expense[], f: ExportFilters): Expense[] {
  return expenses.filter((e) => {
    if (f.dateFrom && e.date < f.dateFrom) return false;
    if (f.dateTo && e.date > f.dateTo) return false;
    if (f.categories !== null && !f.categories.includes(e.category)) return false;
    return true;
  });
}

export function applyTemplate(expenses: Expense[], t: ExportTemplate): Expense[] {
  const sorted = [...expenses].sort((a, b) =>
    t.sort === "-amount" ? b.amount - a.amount : a.date.localeCompare(b.date)
  );
  return t.limit ? sorted.slice(0, t.limit) : sorted;
}

// ── File builders ───────────────────────────────────────────────────────────

export function buildCSV(expenses: Expense[]): string {
  const h = ["Date", "Category", "Amount", "Description"];
  const rows = expenses.map((e) => [
    e.date, e.category, e.amount.toFixed(2),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  return [h, ...rows].map((r) => r.join(",")).join("\n");
}

export function buildJSON(expenses: Expense[]): string {
  return JSON.stringify(
    expenses.map((e) => ({ date: e.date, category: e.category, amount: e.amount, description: e.description })),
    null, 2
  );
}

export function buildPrintHTML(expenses: Expense[], title: string): string {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const byCategory: Record<string, number> = {};
  for (const e of expenses) {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  }
  const catRows = Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a)
    .map(([cat, amt]) => `<tr><td>${cat}</td><td class="num">$${amt.toFixed(2)}</td></tr>`)
    .join("");
  const dataRows = expenses
    .map((e) => `<tr><td>${e.date}</td><td>${e.category}</td><td class="num">$${e.amount.toFixed(2)}</td><td>${e.description.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</td></tr>`)
    .join("");
  return `<!DOCTYPE html><html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#111;padding:36px 40px;font-size:13px;line-height:1.5}
    h1{font-size:22px;font-weight:700;color:#1e1b4b;margin-bottom:2px}
    .sub{color:#6b7280;font-size:12px;margin-bottom:28px}
    .stats{display:flex;gap:20px;margin-bottom:28px}
    .stat{background:#eef2ff;border-radius:10px;padding:14px 18px;min-width:120px}
    .stat .lbl{font-size:10px;text-transform:uppercase;letter-spacing:.07em;color:#6366f1;font-weight:600;display:block}
    .stat .val{font-size:20px;font-weight:700;color:#1e1b4b;margin-top:3px;display:block}
    section{margin-bottom:28px}
    h2{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#9ca3af;border-bottom:1px solid #e5e7eb;padding-bottom:7px;margin-bottom:12px}
    table{width:100%;border-collapse:collapse}
    thead th{background:#4f46e5;color:#fff;padding:9px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.05em;font-weight:600}
    thead th.num,tbody td.num,tfoot td.num{text-align:right}
    tbody tr:nth-child(even){background:#f9fafb}
    tbody td{padding:8px 12px;border-bottom:1px solid #f3f4f6;vertical-align:top}
    tfoot td{padding:9px 12px;font-weight:700;background:#f3f4f6;border-top:2px solid #e5e7eb}
    .cat-table{width:auto;min-width:260px}
    @media print{body{padding:20px}}
  </style>
</head>
<body>
  <h1>${title}</h1>
  <p class="sub">Generated ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} &nbsp;&middot;&nbsp; ${expenses.length} records</p>
  <div class="stats">
    <div class="stat"><span class="lbl">Records</span><span class="val">${expenses.length}</span></div>
    <div class="stat"><span class="lbl">Total Spent</span><span class="val">$${total.toFixed(2)}</span></div>
    <div class="stat"><span class="lbl">Avg per Record</span><span class="val">$${expenses.length ? (total / expenses.length).toFixed(2) : "0.00"}</span></div>
  </div>
  <section>
    <h2>Breakdown by Category</h2>
    <table class="cat-table">
      <thead><tr><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${catRows}</tbody>
    </table>
  </section>
  <section>
    <h2>All Expenses</h2>
    <table>
      <thead><tr><th>Date</th><th>Category</th><th class="num">Amount</th><th>Description</th></tr></thead>
      <tbody>${dataRows}</tbody>
      <tfoot><tr><td colspan="2">Total</td><td class="num">$${total.toFixed(2)}</td><td>${expenses.length} records</td></tr></tfoot>
    </table>
  </section>
  <script>window.addEventListener("load", () => setTimeout(() => window.print(), 400));</script>
</body>
</html>`;
}

export function downloadFile(content: string, mimeType: string, filename: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function performDownload(expenses: Expense[], format: string, name: string): void {
  if (format === "csv")  downloadFile(buildCSV(expenses),  "text/csv",         `${name}.csv`);
  else if (format === "json") downloadFile(buildJSON(expenses), "application/json", `${name}.json`);
  else {
    const url = URL.createObjectURL(new Blob([buildPrintHTML(expenses, name)], { type: "text/html" }));
    window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
}

// ── QR code ─────────────────────────────────────────────────────────────────

export function generateQRModules(text: string): boolean[][] {
  const size = 25;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (r: number, c: number) => {
    for (let dy = 0; dy < 7; dy++) for (let dx = 0; dx < 7; dx++) {
      const outer = dy === 0 || dy === 6 || dx === 0 || dx === 6;
      const inner = dy >= 2 && dy <= 4 && dx >= 2 && dx <= 4;
      grid[r + dy][c + dx] = outer || inner;
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) { grid[6][i] = i % 2 === 0; grid[i][6] = i % 2 === 0; }

  let hash = 5381;
  for (const c of text) hash = (((hash << 5) + hash) + c.charCodeAt(0)) | 0;

  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if ((x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8)) continue;
    if (x === 6 || y === 6) continue;
    grid[y][x] = (Math.abs((hash ^ (x * 0x9e3779b9)) ^ (y * 0x6b5a4bcb)) % 3) !== 0;
  }
  return grid;
}

// ── Types ────────────────────────────────────────────────────────────────────

export interface ExportRecord {
  id: string;
  templateName: string;
  destination: string;
  format: string;
  recordCount: number;
  totalAmount: number;
  timestamp: string;
}

export interface ScheduleConfig {
  enabled: boolean;
  frequency: "daily" | "weekly" | "monthly";
  dayOfWeek: number;
  dayOfMonth: number;
  hour: number;
  email: string;
  templateId: string;
  format: "csv" | "json" | "pdf";
}

export interface ShareLink {
  id: string;
  url: string;
  templateName: string;
  recordCount: number;
  createdAt: string;
  expiresAt: string | null;
  passwordProtected: boolean;
  views: number;
}

export interface Integration {
  email: string;
  connectedAt: string;
  lastSync?: string;
}

// ── localStorage helpers ─────────────────────────────────────────────────────

function load<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; }
  catch { return fallback; }
}

const HISTORY_KEY      = "expense-export-history";
const SCHEDULE_KEY     = "expense-export-schedule";
const SHARES_KEY       = "expense-export-shares";
const INTEGRATIONS_KEY = "expense-integrations";

export const DEFAULT_SCHEDULE: ScheduleConfig = {
  enabled: false, frequency: "weekly", dayOfWeek: 1,
  dayOfMonth: 1, hour: 9, email: "", templateId: "complete", format: "csv",
};

export function getHistory(): ExportRecord[]    { return load(HISTORY_KEY, []); }
export function addHistory(r: Omit<ExportRecord, "id">): ExportRecord {
  const rec = { ...r, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` };
  localStorage.setItem(HISTORY_KEY, JSON.stringify([rec, ...getHistory()].slice(0, 50)));
  return rec;
}
export function clearHistory(): void { localStorage.removeItem(HISTORY_KEY); }

export function getSchedule(): ScheduleConfig  { return load(SCHEDULE_KEY, DEFAULT_SCHEDULE); }
export function saveSchedule(s: ScheduleConfig): void { localStorage.setItem(SCHEDULE_KEY, JSON.stringify(s)); }

export function getShares(): ShareLink[]        { return load(SHARES_KEY, []); }
export function addShare(s: Omit<ShareLink, "id" | "views">): ShareLink {
  const share: ShareLink = { ...s, id: Math.random().toString(36).slice(2, 12), views: 0 };
  localStorage.setItem(SHARES_KEY, JSON.stringify([share, ...getShares()].slice(0, 20)));
  return share;
}
export function removeShare(id: string): void {
  localStorage.setItem(SHARES_KEY, JSON.stringify(getShares().filter((s) => s.id !== id)));
}

export function getIntegrations(): Record<string, Integration> { return load(INTEGRATIONS_KEY, {}); }
export function connectIntegration(service: string, email: string): void {
  const m = getIntegrations();
  m[service] = { email, connectedAt: new Date().toISOString() };
  localStorage.setItem(INTEGRATIONS_KEY, JSON.stringify(m));
}
export function disconnectIntegration(service: string): void {
  const m = getIntegrations();
  delete m[service];
  localStorage.setItem(INTEGRATIONS_KEY, JSON.stringify(m));
}
export function markSynced(service: string): void {
  const m = getIntegrations();
  if (m[service]) { m[service].lastSync = new Date().toISOString(); localStorage.setItem(INTEGRATIONS_KEY, JSON.stringify(m)); }
}

// ── Formatting helpers ───────────────────────────────────────────────────────

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function nextRunLabel(s: ScheduleConfig): string {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const pad = (n: number) => String(n).padStart(2, "0");
  const t = `${pad(s.hour)}:00`;
  if (s.frequency === "daily")   return `Every day at ${t}`;
  if (s.frequency === "weekly")  return `Every ${days[s.dayOfWeek]} at ${t}`;
  return `Monthly on the ${s.dayOfMonth}${["th","st","nd","rd"][Math.min(s.dayOfMonth % 10, 3)] ?? "th"} at ${t}`;
}
