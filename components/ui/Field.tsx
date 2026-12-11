"use client";

import { useId, useState, type ChangeEvent, type FocusEvent } from "react";
import { cn } from "@/lib/utils/cn";

type Validator = (value: string) => string | null;

type FieldProps = {
  label: string;
  name: string;
  type?: "text" | "email" | "tel" | "url";
  multiline?: boolean;
  required?: boolean;
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel" | "url" | "numeric";
  hint?: string;
  /** Extra rule run after the built-in required/type checks. */
  validate?: Validator;
  defaultValue?: string;
  className?: string;
};

export function validateField(
  value: string,
  { required, type, validate }: Pick<FieldProps, "required" | "type" | "validate">,
): string | null {
  const v = value.trim();
  if (required && !v) return "This field is required.";
  if (v && type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))
    return "Enter an email like name@company.com.";
  if (v && type === "url" && !/^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/.test(v))
    return "Enter a web address like company.com.";
  if (v && type === "tel" && v.replace(/[^\d]/g, "").length < 7)
    return "Enter a phone number with country code.";
  return validate ? validate(v) : null;
}

/**
 * Floating-label field with inline validation (brief §4.6).
 * Validates on blur, then live once the visitor has interacted, so errors never
 * appear while someone is still typing their first attempt.
 */
export function Field({
  label,
  name,
  type = "text",
  multiline = false,
  required = false,
  autoComplete,
  inputMode,
  hint,
  validate,
  defaultValue = "",
  className,
}: FieldProps) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [touched, setTouched] = useState(false);
  const error = touched ? validateField(value, { required, type, validate }) : null;

  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValue(e.target.value);
  const onBlur = (e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.target.value.trim() || required) setTouched(true);
  };

  const control = cn(
    "peer block w-full rounded-tile border bg-surface px-4 pt-6 pb-2 text-body text-fg outline-none",
    "transition-[border-color,box-shadow] duration-(--duration-ui) ease-out-expo",
    "placeholder-transparent focus-visible:outline-none",
    error
      ? "border-error focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--error)_35%,transparent)]"
      : "border-rule hover:border-muted focus:border-focus focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--focus)_30%,transparent)]",
  );

  const shared = {
    id,
    name,
    value,
    onChange,
    onBlur,
    required,
    autoComplete,
    placeholder: label, // enables :placeholder-shown for the float
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: control,
  } as const;

  return (
    <div className={cn("relative", className)}>
      {multiline ? (
        <textarea {...shared} rows={4} className={cn(control, "min-h-32 resize-y")} />
      ) : (
        <input {...shared} type={type} inputMode={inputMode} className={cn(control, "h-14")} />
      )}
      <label
        htmlFor={id}
        className={cn(
          "pointer-events-none absolute top-2 left-4 origin-left text-label tracking-normal text-muted",
          "transition-all duration-(--duration-ui) ease-out-expo",
          "peer-[:placeholder-shown:not(:focus)]:top-4 peer-[:placeholder-shown:not(:focus)]:text-body",
        )}
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="text-accent">
            {" "}
            *
          </span>
        ) : (
          <span className="text-muted"> (optional)</span>
        )}
      </label>
      <div className="min-h-6 px-4 pt-1.5 text-small">
        {error ? (
          <p id={errorId} className="flex items-center gap-1.5 text-error" role="alert">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
              <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 4.5v4.5M8 11v.5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-muted">
            {hint}
          </p>
        ) : null}
      </div>
    </div>
  );
}
