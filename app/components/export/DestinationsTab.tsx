"use client";

import { useState } from "react";
import {
  Download, Mail, CircleCheck, LoaderCircle,
  RefreshCw, Link2Off, CloudUpload,
} from "lucide-react";
import { Expense } from "../../types/expense";
import {
  ExportTemplate, applyTemplate, performDownload,
  addHistory, getIntegrations, connectIntegration,
  disconnectIntegration, markSynced, Integration,
} from "../../utils/exportCloud";
import { formatCurrency, todayISO } from "../../utils/format";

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

export default function DestinationsTab({ expenses, template, onSwitchTemplates, onExported }: Props) {
  const data = template ? applyTemplate(expenses, template) : expenses;
  const total = data.reduce((s, e) => s + e.amount, 0);

  const [email, setEmail]               = useState("");
  const [emailState, setEmailState]     = useState<"idle" | "sending" | "sent">("idle");
  const [connecting, setConnecting]     = useState<string | null>(null);
  const [syncing, setSyncing]           = useState<string | null>(null);
  const { map: integrations, refresh }  = useIntegrations();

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
    // Simulate actual file download too
    performDownload(data, template?.format ?? "csv", name);
  }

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
            <span className="text-sm text-indigo-700">No template selected</span>
          )}
        </div>
        <button onClick={onSwitchTemplates} className="text-xs font-medium text-indigo-600 hover:text-indigo-800">
          Change
        </button>
      </div>

      {/* Download */}
      <Section title="Download Locally" icon={<Download size={14} />}>
        <div className="flex gap-2">
          {["csv", "json", "pdf"].map((fmt) => (
            <button
              key={fmt}
              onClick={() => handleDownload(fmt)}
              className="flex-1 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 uppercase transition-colors"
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
            disabled={!email || emailState !== "idle"}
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
            const conn = integrations[svc.id];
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
                        disabled={isSyncing}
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
