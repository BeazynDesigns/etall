import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { Segmented } from "@/components/os/Segmented";

function Harness() {
  const [v, setV] = useState<"grid" | "list">("grid");
  return (
    <Segmented
      label="View"
      value={v}
      onChange={setV}
      options={[
        { value: "grid", label: "Grid" },
        { value: "list", label: "List" },
      ]}
    />
  );
}

describe("<Segmented>", () => {
  it("is a radiogroup with roving tabindex and arrow-key selection", () => {
    render(<Harness />);
    const grid = screen.getByRole("radio", { name: "Grid" });
    const list = screen.getByRole("radio", { name: "List" });
    expect(grid).toHaveAttribute("aria-checked", "true");
    expect(list).toHaveAttribute("tabindex", "-1");

    fireEvent.keyDown(grid, { key: "ArrowRight" });
    expect(list).toHaveAttribute("aria-checked", "true");
    expect(list).toHaveFocus();

    fireEvent.keyDown(list, { key: "ArrowRight" }); // wraps
    expect(grid).toHaveAttribute("aria-checked", "true");
  });
});
