export interface Incident {
  id: string;
  title: string;
  severity: "critical" | "warning" | "info";
  service: string;
  acknowledged: boolean;
}

export type ThemeMode = "dark" | "midnight";
