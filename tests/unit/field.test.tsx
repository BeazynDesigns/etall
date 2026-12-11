import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Field, validateField } from "@/components/ui/Field";

describe("validateField", () => {
  it("requires a value when required", () => {
    expect(validateField("  ", { required: true })).toMatch(/required/);
    expect(validateField("Ada", { required: true })).toBeNull();
  });
  it("checks email shape", () => {
    expect(validateField("ada@", { type: "email" })).toMatch(/email/);
    expect(validateField("ada@beazyn.com", { type: "email" })).toBeNull();
  });
  it("leaves optional empty fields alone", () => {
    expect(validateField("", { type: "email" })).toBeNull();
  });
});

describe("<Field>", () => {
  it("shows an announced error only after blur, wired via aria-describedby", () => {
    render(<Field label="Work email" name="email" type="email" required />);
    const input = screen.getByLabelText(/work email/i);
    expect(screen.queryByRole("alert")).toBeNull();

    fireEvent.change(input, { target: { value: "nope" } });
    expect(screen.queryByRole("alert")).toBeNull();

    fireEvent.blur(input);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(/email like/i);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.getAttribute("aria-describedby")).toContain(alert.id);

    fireEvent.change(input, { target: { value: "ada@beazyn.com" } });
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
