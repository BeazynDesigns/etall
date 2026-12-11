import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils/cn";

describe("cn", () => {
  it("keeps custom font sizes and text colors side by side", () => {
    expect(cn("text-h1 text-muted", "text-fg")).toBe("text-h1 text-fg");
    expect(cn("text-body", "text-h2")).toBe("text-h2");
  });
});
