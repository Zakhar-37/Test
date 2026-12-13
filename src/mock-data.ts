import { type Incident } from "./types";

export const INITIAL_INCIDENTS: Incident[] = Array.from(
  { length: 1500 },
  (_, i) => ({
    id: `INC-${1000 + i}`,
    title:
      i % 3 === 0
        ? `High latency spike on cluster-${i}`
        : `Memory threshold warning node-${i}`,
    severity: i % 7 === 0 ? "critical" : i % 3 === 0 ? "warning" : "info",
    service: i % 2 === 0 ? "auth-gateway" : "billing-worker",
    acknowledged: false,
  }),
);
