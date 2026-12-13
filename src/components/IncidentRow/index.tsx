import { memo } from "react";
import type { Incident } from "../../types";
import { useTheme } from "../ThemeContext";

interface IncidentRowProps {
  item: Incident;
  onAcknowledge: (id: string) => void;
}

const InnerBadge = ({ service }: { service: string }) => {
  console.count("InnerBadge render");
  return <p className="text-xs text-slate-500 mt-0.5">Service: {service}</p>;
};

export const IncidentRow = ({ item, onAcknowledge }: IncidentRowProps) => {
  const { theme } = useTheme();
  console.log("render IncidentRow");
  return (
    <div
      className={`flex items-center justify-between p-3.5 rounded-xl border hover:border-slate-700 transition ${
        theme === "midnight"
          ? `${item.acknowledged ? "bg-indigo-950/60" : "bg-purple-700/30"}  border-indigo-800/70`
          : "bg-slate-950/70 border-slate-800/80"
      } ${item.acknowledged ? "" : ""}`}
    >
      <div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-indigo-400">{item.id}</span>
          <span className="text-sm font-medium">{item.title}</span>
        </div>
        <InnerBadge service={item.service} />
      </div>
      <button
        className="px-3 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
        onClick={() => onAcknowledge(item.id)}
      >
        Acknowledge
      </button>
    </div>
  );
};

export const MemoizedIncidentRow = memo(IncidentRow);
