import { afterEach, beforeEach, expect, jest, test } from "@jest/globals";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";
import { ThemeProvider } from "./components/ThemeContext";
import type { Incident } from "./types";

jest.mock("./mock-data", () => ({
  INITIAL_INCIDENTS: [
    {
      id: "INC-1000",
      title: "High latency spike",
      severity: "critical",
      service: "auth-gateway",
      acknowledged: false,
    },
    {
      id: "INC-1001",
      title: "Memory threshold warning",
      severity: "warning",
      service: "billing-worker",
      acknowledged: false,
    },
  ] satisfies Incident[],
}));

globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

beforeEach(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "count").mockImplementation(() => {});

  render(
    <ThemeProvider>
      <App />
    </ThemeProvider>,
  );
});

afterEach(() => {
  jest.restoreAllMocks();
});

test("adds an incident to the feed and clears the form", () => {
  const title = screen.getByRole<HTMLInputElement>("textbox", {
    name: "Incident Title",
  });

  fireEvent.change(title, { target: { value: "Redis connection timeout" } });
  fireEvent.click(screen.getByRole("button", { name: "Dispatch Incident" }));

  expect(screen.getByText("Redis connection timeout")).toBeTruthy();
  expect(title.value).toBe("");
});

test("filters the feed by service name regardless of case", async () => {
  expect(screen.getByText("High latency spike")).toBeTruthy();
  expect(screen.getByText("Memory threshold warning")).toBeTruthy();

  fireEvent.change(screen.getByPlaceholderText(/filter .* incidents/i), {
    target: { value: "BILLING" },
  });

  await waitFor(() => {
    expect(screen.queryByText("High latency spike")).toBeNull();
  });
  expect(screen.getByText("Memory threshold warning")).toBeTruthy();
});
