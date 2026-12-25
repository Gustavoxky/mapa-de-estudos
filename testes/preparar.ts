import { afterEach, beforeEach } from "vitest";

if (typeof window !== "undefined") {
  const { cleanup } = await import("@testing-library/react");
  window.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);
}
