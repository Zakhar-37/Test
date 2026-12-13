import { memo, useMemo } from "react";

function blockMainThread(ms: number) {
  const start = performance.now();
  while (performance.now() - start < ms) {
    // Искусственная нагрузка CPU (~1ms на карточку)
  }
}

const SlowNodeCard = memo(function SlowNodeCard({
  node,
}: {
  node: { id: string; region: string; latency: number; cpu: number };
}) {
  blockMainThread(3); // 3ms на КАЖДЫЙ отдельный Fiber-компонент (350 * 3ms = ~1050ms)
  return (
    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-1.5">
      <div className="flex justify-between font-mono text-slate-300">
        <span>{node.id}</span>
        <span
          className={node.latency > 130 ? "text-rose-400" : "text-emerald-400"}
        >
          {node.latency}ms
        </span>
      </div>
      <div className="text-[11px] text-slate-500">{node.region}</div>
    </div>
  );
});

export const HeavyAnalyticsTab = memo(function HeavyAnalyticsTab() {
  console.log("here");
  const nodes = useMemo(
    () =>
      Array.from({ length: 350 }, (_, i) => ({
        id: `NODE-${2000 + i}`,
        region:
          i % 3 === 0
            ? "eu-central-1"
            : i % 3 === 1
              ? "us-east-1"
              : "ap-south-1",
        latency: 20 + ((i * 29) % 160),
        cpu: (i * 17) % 100,
      })),
    [],
  );

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Cluster Telemetry (350 Nodes)
          </h2>
          <p className="text-xs text-slate-400">
            Heavy render (~350ms) — switches in background without freezing UI
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          350 Active Nodes
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 max-h-[580px] overflow-y-auto pr-1">
        {nodes.map((node) => {
          return <SlowNodeCard key={node.id} node={node} />;
        })}
      </div>
    </div>
  );
});
