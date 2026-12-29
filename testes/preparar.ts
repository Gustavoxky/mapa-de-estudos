import { afterEach, beforeEach } from "vitest";

if (typeof window !== "undefined") {
  const { cleanup } = await import("@testing-library/react");
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);
}
