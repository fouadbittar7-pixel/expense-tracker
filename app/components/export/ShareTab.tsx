"use client";

import { useState, useEffect, useRef } from "react";
import { Link, Copy, QrCode, Trash2, CircleCheck, LoaderCircle, ShieldCheck } from "lucide-react";
import { Expense } from "../../types/expense";
import {
  TEMPLATES, ExportTemplate, applyTemplate,
  addShare, getShares, removeShare, ShareLink,
  generateQRModules,
} from "../../utils/exportCloud";

interface Props {
  expenses: Expense[];
  template: ExportTemplate | null;
}

const EXPIRY_OPTIONS = [
  { label: "24 hours",  days: 1 },
  { label: "7 days",    days: 7 },
  { label: "30 days",   days: 30 },
  { label: "Never",     days: null },
];

function QRCanvas({ url }: { url: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const modules = generateQRModules(url);
    const size    = modules.length;
    const px      = Math.floor(canvas.width / (size + 2));
    const offset  = Math.floor((canvas.width - size * px) / 2);
    const ctx     = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#111827";
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (modules[y][x]) ctx.fillRect(offset + x * px, offset + y * px, px, px);
      }
    }
  }, [url]);
  return <canvas ref={ref} width={180} height={180} className="rounded-lg" />;
}

export default function ShareTab({ expenses, template }: Props) {
  const [selectedTpl, setSelectedTpl]   = useState<ExportTemplate | null>(template);
  const [expiryDays,  setExpiryDays]    = useState<number | null>(7);
  const [password,    setPassword]      = useState(false);
  const [creating,    setCreating]      = useState(false);
  const [shares,      setShares]        = useState<ShareLink[]>(() => getShares());
  const [copied,      setCopied]        = useState<string | null>(null);
  const [activeQR,    setActiveQR]      = useState<string | null>(null);

  const tpl = selectedTpl ?? TEMPLATES[0];
  const data = applyTemplate(expenses, tpl);

  async function handleCreate() {
    setCreating(true);
    await new Promise((r) => setTimeout(r, 900));
    const share = addShare({
      url: `https://expenses.app/share/${Math.random().toString(36).slice(2, 10)}`,
      templateName: tpl.name,
      recordCount: data.length,
      createdAt: new Date().toISOString(),
      expiresAt: expiryDays ? new Date(Date.now() + expiryDays * 86400000).toISOString() : null,
      passwordProtected: password,
    });
    setShares(getShares());
    setActiveQR(share.id);
    setCreating(false);
  }

  function handleCopy(url: string, id: string) {
    navigator.clipboard.writeText(url).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }

  function handleDelete(id: string) {
    removeShare(id);
    setShares(getShares());
    if (activeQR === id) setActiveQR(null);
  }

  const activeShare = shares.find((s) => s.id === activeQR);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h3 className="text-base font-semibold text-gray-900">Share & Export Links</h3>
        <p className="text-sm text-gray-500 mt-0.5">
          Generate a shareable read-only link with an optional QR code.
        </p>
      </div>

      {/* Create link panel */}
      <div className="rounded-xl border border-gray-200 p-4 space-y-4">
        {/* Template picker */}
        <div>
          <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest block mb-2">Template</label>
          <div className="flex flex-wrap gap-1.5">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTpl(t)}
                className={`text-xs px-2.5 py-1 rounded-full border font-medium transition-colors ${
                  tpl.id === t.id
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                {t.icon} {t.name}
              </button>
            ))}
          </div>
        </div>

        {/* Expiry */}
        <div>
          <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest block mb-2">Link Expiry</label>
          <div className="flex gap-2">
            {EXPIRY_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                onClick={() => setExpiryDays(opt.days)}
                className={`flex-1 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  expiryDays === opt.days
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Password toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck size={15} className="text-gray-400" />
            <span className="text-sm text-gray-700">Password protection</span>
          </div>
          <button
            onClick={() => setPassword(!password)}
            className={`relative w-9 h-5 rounded-full transition-colors ${password ? "bg-indigo-600" : "bg-gray-300"}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${password ? "translate-x-4" : "translate-x-0"}`} />
          </button>
        </div>

        <button
          onClick={handleCreate}
          disabled={creating}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60"
        >
          {creating ? <LoaderCircle size={15} className="animate-spin" /> : <Link size={15} />}
          {creating ? "Generating…" : `Generate Link · ${data.length} records`}
        </button>
      </div>

      {/* Active shares */}
      {shares.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
            Active Links ({shares.length})
          </p>
          {shares.map((s) => (
            <div
              key={s.id}
              className={`rounded-xl border p-3 space-y-2 transition-colors cursor-pointer ${
                activeQR === s.id ? "border-indigo-300 bg-indigo-50/60" : "border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => setActiveQR(activeQR === s.id ? null : s.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <QrCode size={14} className="text-gray-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate">{s.templateName}</p>
                    <p className="text-[11px] text-gray-400">
                      {s.recordCount} records
                      {s.passwordProtected && " · 🔒"}
                      {s.expiresAt && ` · expires ${new Date(s.expiresAt).toLocaleDateString()}`}
                      {!s.expiresAt && " · never expires"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleCopy(s.url, s.id); }}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    title="Copy link"
                  >
                    {copied === s.id ? <CircleCheck size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(s.id); }}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                    title="Delete link"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* URL display */}
              <p className="text-[10px] text-gray-400 font-mono truncate bg-gray-50 px-2 py-1 rounded">
                {s.url}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* QR code panel */}
      {activeShare && (
        <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-gray-50 border border-gray-200">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">QR Code</p>
          <QRCanvas url={activeShare.url} />
          <p className="text-[11px] text-gray-400 text-center">
            Scan to open <span className="font-semibold">{activeShare.templateName}</span>
          </p>
        </div>
      )}

      {shares.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          <QrCode size={32} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">No active links yet</p>
        </div>
      )}
    </div>
  );
}
