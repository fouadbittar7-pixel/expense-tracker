"use client";

import { useState } from "react";
import { CalendarClock, CircleCheck, Zap } from "lucide-react";
import { TEMPLATES, ScheduleConfig, getSchedule, saveSchedule, nextRunLabel } from "../../utils/exportCloud";

export default function ScheduleTab() {
  const [cfg, setCfg] = useState<ScheduleConfig>(() => getSchedule());
  const [saved, setSaved] = useState(false);

  function update<K extends keyof ScheduleConfig>(key: K, val: ScheduleConfig[K]) {
    setCfg((prev) => ({ ...prev, [key]: val }));
    setSaved(false);
  }

  function handleSave() {
    saveSchedule(cfg);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const HOURS = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h3 className="text-base font-semibold text-gray-900">Automatic Exports</h3>
        <p className="text-sm text-gray-500 mt-0.5">
          Set up recurring exports delivered straight to your inbox.
        </p>
      </div>

      {/* Enable toggle */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${cfg.enabled ? "bg-indigo-100" : "bg-gray-200"}`}>
            <Zap size={16} className={cfg.enabled ? "text-indigo-600" : "text-gray-400"} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">Scheduled exports</p>
            <p className="text-xs text-gray-500">
              {cfg.enabled ? nextRunLabel(cfg) : "Currently disabled"}
            </p>
          </div>
        </div>
        <button
          onClick={() => update("enabled", !cfg.enabled)}
          className={`relative w-11 h-6 rounded-full transition-colors ${cfg.enabled ? "bg-indigo-600" : "bg-gray-300"}`}
        >
          <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${cfg.enabled ? "translate-x-5" : "translate-x-0"}`} />
        </button>
      </div>

      {/* Frequency */}
      <Field label="Frequency" icon={<CalendarClock size={13} />}>
        <div className="flex gap-2">
          {(["daily", "weekly", "monthly"] as const).map((f) => (
            <button
              key={f}
              onClick={() => update("frequency", f)}
              className={`flex-1 py-2 rounded-lg border text-xs font-semibold capitalize transition-colors ${
                cfg.frequency === f
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </Field>

      {/* Day of week (weekly only) */}
      {cfg.frequency === "weekly" && (
        <Field label="Day of Week">
          <select
            value={cfg.dayOfWeek}
            onChange={(e) => update("dayOfWeek", Number(e.target.value))}
            className={selectCls}
          >
            {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
          </select>
        </Field>
      )}

      {/* Day of month (monthly only) */}
      {cfg.frequency === "monthly" && (
        <Field label="Day of Month">
          <select
            value={cfg.dayOfMonth}
            onChange={(e) => update("dayOfMonth", Number(e.target.value))}
            className={selectCls}
          >
            {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </Field>
      )}

      {/* Time */}
      <Field label="Send at">
        <select value={cfg.hour} onChange={(e) => update("hour", Number(e.target.value))} className={selectCls}>
          {HOURS.map((h) => (
            <option key={h} value={h}>{String(h).padStart(2, "0")}:00</option>
          ))}
        </select>
      </Field>

      {/* Template */}
      <Field label="Template">
        <select value={cfg.templateId} onChange={(e) => update("templateId", e.target.value)} className={selectCls}>
          {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.icon} {t.name}</option>)}
        </select>
      </Field>

      {/* Format */}
      <Field label="Format">
        <div className="flex gap-2">
          {(["csv", "json", "pdf"] as const).map((f) => (
            <button
              key={f}
              onClick={() => update("format", f)}
              className={`flex-1 py-2 rounded-lg border text-xs font-semibold uppercase transition-colors ${
                cfg.format === f
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </Field>

      {/* Email */}
      <Field label="Deliver to">
        <input
          type="email"
          value={cfg.email}
          onChange={(e) => update("email", e.target.value)}
          placeholder="you@example.com"
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
        />
      </Field>

      {/* Save */}
      <button
        onClick={handleSave}
        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
          saved
            ? "bg-emerald-600 text-white"
            : "bg-indigo-600 hover:bg-indigo-700 text-white"
        }`}
      >
        {saved ? <><CircleCheck size={15} /> Saved!</> : "Save Schedule"}
      </button>

      {cfg.enabled && cfg.email && (
        <p className="text-xs text-center text-gray-400">
          Next delivery: <span className="font-medium text-gray-600">{nextRunLabel(cfg)}</span>
        </p>
      )}
    </div>
  );
}

const selectCls = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-white";

function Field({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-2">
        {icon && <span className="text-gray-400">{icon}</span>}
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">{label}</label>
      </div>
      {children}
    </div>
  );
}
