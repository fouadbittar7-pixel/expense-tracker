"use client";

import { useState, useEffect } from "react";
import { X, LayoutTemplate, Send, CalendarClock, Share2, History, CloudUpload } from "lucide-react";
import { Expense } from "../types/expense";
import { ExportTemplate } from "../utils/exportCloud";
import TemplatesTab    from "./export/TemplatesTab";
import DestinationsTab from "./export/DestinationsTab";
import ScheduleTab     from "./export/ScheduleTab";
import ShareTab        from "./export/ShareTab";
import HistoryTab      from "./export/HistoryTab";

type Tab = "templates" | "destinations" | "schedule" | "share" | "history";

interface Props {
  expenses: Expense[];
  onClose: () => void;
}

const NAV: { id: Tab; label: string; Icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { id: "templates",    label: "Templates",    Icon: LayoutTemplate },
  { id: "destinations", label: "Destinations", Icon: Send },
  { id: "schedule",     label: "Schedule",     Icon: CalendarClock },
  { id: "share",        label: "Share & QR",   Icon: Share2 },
  { id: "history",      label: "History",      Icon: History },
];

export default function ExportHub({ expenses, onClose }: Props) {
  const [tab, setTab]           = useState<Tab>("templates");
  const [template, setTemplate] = useState<ExportTemplate | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="flex-1 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer */}
      <div className="relative bg-white w-full max-w-[540px] flex flex-col shadow-2xl animate-slide-in-right">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600">
              <CloudUpload size={16} className="text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Export & Share</h2>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {expenses.length} expenses available
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body: sidebar + content */}
        <div className="flex flex-1 min-h-0 overflow-hidden">

          {/* Sidebar nav */}
          <nav className="w-36 shrink-0 border-r border-gray-100 py-3 flex flex-col gap-0.5 bg-gray-50/50">
            {NAV.map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex flex-col items-center gap-1.5 py-3 px-2 mx-2 rounded-xl text-center transition-all ${
                  tab === id
                    ? "bg-white shadow-sm border border-gray-200 text-indigo-700"
                    : "text-gray-500 hover:text-gray-700 hover:bg-white/60"
                }`}
              >
                <Icon size={18} className={tab === id ? "text-indigo-600" : "text-gray-400"} />
                <span className="text-[11px] font-semibold leading-tight">{label}</span>

                {/* Badge for template selection */}
                {id === "templates" && template && (
                  <span className="text-[9px] bg-indigo-100 text-indigo-700 px-1.5 rounded-full font-semibold">
                    {template.icon}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {tab === "templates" && (
              <TemplatesTab
                expenses={expenses}
                selected={template}
                onSelect={setTemplate}
                onContinue={() => setTab("destinations")}
              />
            )}
            {tab === "destinations" && (
              <DestinationsTab
                expenses={expenses}
                template={template}
                onSwitchTemplates={() => setTab("templates")}
                onExported={() => setTab("history")}
              />
            )}
            {tab === "schedule" && <ScheduleTab />}
            {tab === "share"    && <ShareTab expenses={expenses} template={template} />}
            {tab === "history"  && <HistoryTab />}
          </div>
        </div>

        {/* Footer status bar */}
        <div className="px-5 py-2.5 border-t border-gray-100 bg-gray-50/60 shrink-0 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] text-gray-400">
              {template
                ? <><span className="font-medium text-gray-600">{template.icon} {template.name}</span> selected</>
                : "No template selected"}
            </span>
          </div>
          <span className="text-[11px] text-gray-400">{expenses.length} records</span>
        </div>
      </div>
    </div>
  );
}
