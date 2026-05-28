"use client";

import { useState, useMemo } from "react";
import {
  Download, Mail, CircleCheck, LoaderCircle,
  RefreshCw, Link2Off, CloudUpload, Eye, CalendarDays,
} from "lucide-react";
import { Expense, Category, CATEGORIES, CATEGORY_BG } from "../../types/expense";
import {
  ExportTemplate, ExportFilters, applyTemplate, applyExportFilters,
  performDownload, addHistory, getIntegrations, connectIntegration,
  disconnectIntegration, markSynced, Integration,
} from "../../utils/exportCloud";
import { formatCurrency, formatDate, todayISO } from "../../utils/format";

interface Props {
  expenses: Expense[];
  template: ExportTemplate | null;
  onSwitchTemplates: () => void;
  onExported: () => void;
}

interface CloudService {
  id: string;
  name: string;
  color: string;
  bg: string;
  logo: string;
}

const CLOUD_SERVICES: CloudService[] = [
  { id: "google-sheets", name: "Google Sheets", color: "text-emerald-700", bg: "bg-emerald-50", logo: "GS" },
  { id: "google-drive",  name: "Google Drive",  color: "text-blue-700",    bg: "bg-blue-50",    logo: "GD" },
  { id: "dropbox",       name: "Dropbox",        color: "text-indigo-700",  bg: "bg-indigo-50",  logo: "DB" },
  { id: "onedrive",      name: "OneDrive",       color: "text-sky-700",     bg: "bg-sky-50",     logo: "OD" },
];

const MOCK_EMAILS: Record<string, string> = {
  "google-sheets": "fouad@gmail.com",
  "google-drive":  "fouad@gmail.com",
  "dropbox":       "fouad@dropbox.com",
  "onedrive":      "fouad@outlook.com",
};

function useIntegrations() {
  const [map, setMap] = useState<Record<string, Integration>>(() => getIntegrations());
  const refresh = () => setMap(getIntegrations());
  return { map, refresh };
}

const PREVIEW_LIMIT = 5;

export default function DestinationsTab({ expenses, template, onSwitchTemplates, onExported }: Props) {
  const [dateFrom, setDateFrom]           = useState("");
  const [dateTo, setDateTo]               = useState("");
  const [selectedCats, setSelectedCats]   = useState<Set<Category>>(() => new Set(CATEGORIES));
  const [showPreview, setShowPreview]     = useState(false);
  const [email, setEmail]                 = useState("");
  const [emailState, setEmailState]       = useState<"idle" | "sending" | "sent">("idle");
  const [connecting, setConnecting]       = useState<string | null>(null);
  const [syncing, setSyncing]             = useState<string | null>(null);
  const { map: integrations, refresh }    = useIntegrations();

  const allCatsSelected = selectedCats.size === CATEGORIES.length;
  const hasActiveFilters = !!(dateFrom || dateTo || !allCatsSelected);

  const exportFilters: ExportFilters = useMemo(() => ({
    dateFrom,
    dateTo,
    categories: allCatsSelected ? null : [...selectedCats],
  }), [dateFrom, dateTo, selectedCats, allCatsSelected]);

  // Filter first by date/category, then apply template (sort + limit)
  const filteredBase = useMemo(() => applyExportFilters(expenses, exportFilters), [expenses, exportFilters]);
  const data  = useMemo(() => template ? applyTemplate(filteredBase, template) : filteredBase, [filteredBase, template]);
  const total = useMemo(() => data.reduce((s, e) => s + e.amount, 0), [data]);

  function toggleCategory(cat: Category) {
    setSelectedCats((prev) => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  }

  function clearFilters() {
    setDateFrom("");
    setDateTo("");
    setSelectedCats(new Set(CATEGORIES));
  }

  async function handleDownload(fmt: string) {
    const name = `${template?.id ?? "expenses"}-${todayISO()}`;
    performDownload(data, fmt, name);
    addHistory({ templateName: template?.name ?? "Manual", destination: "Download", format: fmt.toUpperCase(), recordCount: data.length, totalAmount: total, timestamp: new Date().toISOString() });
    onExported();
  }

  async function handleEmail() {
    if (!email) return;
    setEmailState("sending");
    await delay(1400);
    addHistory({ templateName: template?.name ?? "Manual", destination: `Email (${email})`, format: template?.format.toUpperCase() ?? "CSV", recordCount: data.length, totalAmount: total, timestamp: new Date().toISOString() });
    setEmailState("sent");
    setTimeout(() => setEmailState("idle"), 3000);
    onExported();
  }

  async function handleConnect(svc: CloudService) {
    setConnecting(svc.id);
    await delay(1600);
    connectIntegration(svc.id, MOCK_EMAILS[svc.id] ?? "user@example.com");
    refresh();
    setConnecting(null);
  }

  async function handleSync(svc: CloudService) {
    const name = `${template?.id ?? "expenses"}-${todayISO()}`;
    setSyncing(svc.id);
    await delay(1200);
    markSynced(svc.id);
    refresh();
    addHistory({ templateName: template?.name ?? "Manual", destination: svc.name, format: template?.format.toUpperCase() ?? "CSV", recordCount: data.length, totalAmount: total, timestamp: new Date().toISOString() });
    setSyncing(null);
    onExported();
    performDownload(data, template?.format ?? "csv", name);
  }

  const previewRows = data.slice(0, PREVIEW_LIMIT);
  const overflow    = data.length - previewRows.length;

  return (
    <div className="p-6 space-y-7">

      {/* Template banner */}
      <div className="flex items-center justify-between py-2 px-3.5 bg-indigo-50 rounded-xl border border-indigo-100">
        <div className="flex items-center gap-2">
          {template ? (
            <>
              <span className="text-lg">{template.icon}</span>
              <div>
                <span className="text-sm font-semibold text-indigo-900">{template.name}</span>
                <span className="text-xs text-indigo-500 ml-2">
                  {data.length} records · {formatCurrency(total)}
                </span>
              </div>
            </>
          ) : (
            <span className="text-sm text-indigo-700">No template — exporting all expenses</span>
          )}
        </div>
        <button onClick={onSwitchTemplates} className="text-xs font-medium text-indigo-600 hover:text-indigo-800">
          Change
        </button>
      </div>

      {/* Filters */}
      <Section title="Refine Export" icon={<CalendarDays size={14} />}>
        {/* Date range */}
        <div className="flex gap-2 mb-3">
          <div className="flex-1">
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">From</label>
            <input
              type="date"
              value={dateFrom}
              max={dateTo || todayISO()}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
            />
          </div>
          <div className="flex-1">
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">To</label>
            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              max={todayISO()}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
            />
          </div>
        </div>

        {/* Category chips */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => toggleCategory(cat)}
              className={`text-[11px] px-2.5 py-1 rounded-full border font-medium transition-colors ${
                selectedCats.has(cat)
                  ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                  : "border-gray-200 text-gray-400 hover:border-gray-300"
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            onClick={() => setSelectedCats(allCatsSelected ? new Set() : new Set(CATEGORIES))}
            className="text-[11px] px-2.5 py-1 rounded-full border border-dashed border-gray-300 text-gray-400 hover:border-indigo-400 hover:text-indigo-600 transition-colors font-medium"
          >
            {allCatsSelected ? "None" : "All"}
          </button>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-[11px] px-2.5 py-1 rounded-full text-rose-500 hover:text-rose-700 font-medium transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {/* Preview bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-medium">
              {data.length} record{data.length !== 1 ? "s" : ""}
            </span>
            {data.length > 0 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-medium">
                {formatCurrency(total)}
              </span>
            )}
            {data.length === 0 && (
              <span className="text-[11px] text-rose-500 font-medium">No matching expenses</span>
            )}
          </div>
          {data.length > 0 && (
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Eye size={12} />
              {showPreview ? "Hide" : "Preview"}
            </button>
          )}
        </div>

        {/* Mini preview table */}
        {showPreview && data.length > 0 && (
          <div className="mt-2 rounded-lg border border-gray-100 overflow-hidden text-xs">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Date</th>
                  <th className="text-left px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Category</th>
                  <th className="text-right px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {previewRows.map((e) => (
                  <tr key={e.id} className="hover:bg-gray-50/60">
                    <td className="px-3 py-1.5 text-gray-500 whitespace-nowrap">{formatDate(e.date)}</td>
                    <td className="px-3 py-1.5">
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${CATEGORY_BG[e.category]}`}>
                        {e.category}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-right font-semibold text-gray-800 tabular-nums">
                      {formatCurrency(e.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {overflow > 0 && (
              <p className="text-center text-[10px] text-gray-400 py-1.5 bg-gray-50 border-t border-gray-100">
                +{overflow} more · all {data.length} will be exported
              </p>
            )}
          </div>
        )}
      </Section>

      {/* Download */}
      <Section title="Download Locally" icon={<Download size={14} />}>
        <div className="flex gap-2">
          {["csv", "json", "pdf"].map((fmt) => (
            <button
              key={fmt}
              onClick={() => handleDownload(fmt)}
              disabled={data.length === 0}
              className="flex-1 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 uppercase transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {fmt}
            </button>
          ))}
        </div>
      </Section>

      {/* Email */}
      <Section title="Send via Email" icon={<Mail size={14} />}>
        <div className="flex gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="recipient@example.com"
            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
          />
          <button
            onClick={handleEmail}
            disabled={!email || emailState !== "idle" || data.length === 0}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              emailState === "sent"
                ? "bg-emerald-600 text-white"
                : "bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40"
            }`}
          >
            {emailState === "sending" ? (
              <LoaderCircle size={14} className="animate-spin" />
            ) : emailState === "sent" ? (
              <><CircleCheck size={14} /> Sent!</>
            ) : (
              "Send"
            )}
          </button>
        </div>
        {emailState === "sent" && (
          <p className="text-xs text-emerald-700 mt-1.5">
            ✓ Report delivered to {email}
          </p>
        )}
      </Section>

      {/* Cloud integrations */}
      <Section title="Cloud Integrations" icon={<CloudUpload size={14} />}>
        <div className="space-y-2.5">
          {CLOUD_SERVICES.map((svc) => {
            const conn         = integrations[svc.id];
            const isConnecting = connecting === svc.id;
            const isSyncing    = syncing    === svc.id;
            return (
              <div key={svc.id} className="flex items-center justify-between py-2.5 px-3 rounded-xl border border-gray-200 bg-white hover:border-gray-300 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold ${svc.bg} ${svc.color}`}>
                    {svc.logo}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{svc.name}</p>
                    {conn ? (
                      <p className="text-xs text-gray-400">{conn.email} · {conn.lastSync ? `synced ${timeAgoShort(conn.lastSync)}` : "never synced"}</p>
                    ) : (
                      <p className="text-xs text-gray-400">Not connected</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {conn ? (
                    <>
                      <button
                        onClick={() => handleSync(svc)}
                        disabled={isSyncing || data.length === 0}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60"
                      >
                        {isSyncing ? <LoaderCircle size={12} className="animate-spin" /> : <RefreshCw size={12} />}
                        {isSyncing ? "Syncing…" : "Export"}
                      </button>
                      <button
                        onClick={() => { disconnectIntegration(svc.id); refresh(); }}
                        className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                        title="Disconnect"
                      >
                        <Link2Off size={14} />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleConnect(svc)}
                      disabled={isConnecting}
                      className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-60"
                    >
                      {isConnecting ? <LoaderCircle size={12} className="animate-spin" /> : null}
                      {isConnecting ? "Connecting…" : "Connect"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-3">
        <span className="text-gray-400">{icon}</span>
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">{title}</p>
      </div>
      {children}
    </div>
  );
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

function timeAgoShort(iso: string): string {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}
