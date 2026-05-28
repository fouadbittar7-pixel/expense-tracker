"use client";

import { useState } from "react";
import { History, FileText, Braces, Printer, Mail, CloudUpload, Trash2, RefreshCw } from "lucide-react";
import { ExportRecord, getHistory, clearHistory, timeAgo } from "../../utils/exportCloud";
import { formatCurrency } from "../../utils/format";

const FMT_ICON: Record<string, React.ReactNode> = {
  CSV:  <FileText size={14} className="text-emerald-600" />,
  JSON: <Braces   size={14} className="text-blue-600" />,
  PDF:  <Printer  size={14} className="text-orange-600" />,
};

const DEST_ICON: Record<string, React.ReactNode> = {
  Download: <FileText   size={12} />,
  Email:    <Mail       size={12} />,
};

function destIcon(dest: string) {
  if (dest.startsWith("Email")) return <Mail size={12} />;
  if (dest === "Download")       return <FileText size={12} />;
  return <CloudUpload size={12} />;
}

const FMT_BG: Record<string, string> = {
  CSV:  "bg-emerald-50",
  JSON: "bg-blue-50",
  PDF:  "bg-orange-50",
};

export default function HistoryTab() {
  const [records, setRecords] = useState<ExportRecord[]>(() => getHistory());

  function handleClear() {
    clearHistory();
    setRecords([]);
  }

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20 gap-3 text-gray-400">
        <History size={36} className="opacity-30" />
        <div className="text-center">
          <p className="text-sm font-medium text-gray-500">No export history yet</p>
          <p className="text-xs text-gray-400 mt-1">
            Your exports will appear here as you use the other tabs.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Export History</h3>
          <p className="text-sm text-gray-500 mt-0.5">{records.length} export{records.length !== 1 ? "s" : ""} logged</p>
        </div>
        <button
          onClick={handleClear}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 transition-colors px-2 py-1 rounded-lg hover:bg-red-50"
        >
          <Trash2 size={13} />
          Clear all
        </button>
      </div>

      {/* Timeline */}
      <div className="relative">
        <div className="absolute left-[22px] top-0 bottom-0 w-px bg-gray-100" />
        <div className="space-y-3">
          {records.map((r) => {
            const fmt    = r.format.toUpperCase();
            const fmtBg  = FMT_BG[fmt] ?? "bg-gray-50";
            const fmtIcon = FMT_ICON[fmt] ?? <FileText size={14} className="text-gray-500" />;
            return (
              <div key={r.id} className="relative flex items-start gap-4 pl-2">
                {/* Timeline dot */}
                <div className={`relative z-10 w-[22px] h-[22px] rounded-full flex items-center justify-center shrink-0 mt-1 border-2 border-white shadow-sm ${fmtBg}`}>
                  {fmtIcon}
                </div>

                {/* Card */}
                <div className="flex-1 bg-white rounded-xl border border-gray-100 p-3 min-w-0 hover:border-gray-200 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{r.templateName}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="flex items-center gap-1 text-[11px] text-gray-500">
                          {destIcon(r.destination)}
                          {r.destination}
                        </span>
                        <span className="text-[10px] text-gray-300">·</span>
                        <span className="text-[11px] text-gray-500">
                          {r.recordCount} records
                        </span>
                        <span className="text-[10px] text-gray-300">·</span>
                        <span className="text-[11px] font-medium text-gray-700">
                          {formatCurrency(r.totalAmount)}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className={`inline-block text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${fmtBg}`}>
                        {r.format}
                      </span>
                      <p className="text-[11px] text-gray-400 mt-1">{timeAgo(r.timestamp)}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
