const CONDITION_OPTIONS = {
  device: ["mobile", "tablet", "desktop"],
  time: ["morning", "afternoon", "evening", "night"],
  day: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
  default: [],
};

const TYPE_LABELS = {
  device: { label: "Device", color: "bg-sky-100 text-sky-700 border-sky-200" },
  time: { label: "Time of Day", color: "bg-amber-100 text-amber-700 border-amber-200" },
  day: { label: "Day of Week", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  default: { label: "Default (fallback)", color: "bg-gray-100 text-gray-600 border-gray-200" },
};

export default function RuleBuilder({ rules, onChange }) {
  const addRule = () => {
    onChange([...rules, { condition_type: "device", condition_value: "mobile", destination_url: "" }]);
  };

  const removeRule = (i) => onChange(rules.filter((_, idx) => idx !== i));

  const updateRule = (i, field, value) => {
    const updated = rules.map((r, idx) => {
      if (idx !== i) return r;
      const next = { ...r, [field]: value };
      if (field === "condition_type") {
        next.condition_value = CONDITION_OPTIONS[value][0] || null;
      }
      return next;
    });
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-700">
          Redirect Rules
          <span className="ml-2 text-xs text-slate-400 font-normal">evaluated top → bottom, first match wins</span>
        </p>
        <button
          type="button"
          onClick={addRule}
          className="text-xs px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-medium border border-indigo-200 transition-colors"
        >
          + Add Rule
        </button>
      </div>

      {rules.length === 0 && (
        <div className="text-center py-6 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 text-sm">
          No rules yet — URL will always go to the default destination.
        </div>
      )}

      {rules.map((rule, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${TYPE_LABELS[rule.condition_type]?.color}`}>
              {i + 1}
            </span>

            <select
              value={rule.condition_type}
              onChange={(e) => updateRule(i, "condition_type", e.target.value)}
              className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              {Object.entries(TYPE_LABELS).map(([val, { label }]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>

            {rule.condition_type !== "default" && (
              <>
                <span className="text-slate-400 text-sm">=</span>
                <select
                  value={rule.condition_value || ""}
                  onChange={(e) => updateRule(i, "condition_value", e.target.value)}
                  className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 capitalize"
                >
                  {CONDITION_OPTIONS[rule.condition_type].map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </>
            )}

            <button
              type="button"
              onClick={() => removeRule(i)}
              className="ml-auto text-slate-300 hover:text-red-400 transition-colors text-lg leading-none"
            >
              ×
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 shrink-0">→ redirect to</span>
            <input
              type="url"
              placeholder="https://destination.com"
              value={rule.destination_url}
              onChange={(e) => updateRule(i, "destination_url", e.target.value)}
              required
              className="flex-1 text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
