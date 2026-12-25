"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import type { ContactForm as ContactFormContent, FormField } from "@/content/site";

type FieldName = FormField["name"];
type FieldErrors = Partial<Record<FieldName, string>>;
type Status = { kind: "idle" | "sending" | "success" | "error"; text: string };

const IDLE: Status = { kind: "idle", text: "" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** One problem in Formspree's reply to a refused message. */
interface FormspreeError {
  field?: string;
  code?: string;
  message?: string;
}

function checkFields(fields: FormField[], data: FormData): FieldErrors {
  const errors: FieldErrors = {};
  for (const { name, type, required, requiredMessage, invalidMessage } of fields) {
    const value = String(data.get(name) ?? "").trim();
    if (required && !value) errors[name] = requiredMessage;
    else if (type === "email" && value && !EMAIL.test(value)) errors[name] = invalidMessage;
  }
  return errors;
}

async function readErrors(response: Response): Promise<FormspreeError[]> {
  try {
    const { errors } = await response.json();
    return Array.isArray(errors) ? errors : [];
  } catch {
    return [];
  }
}

/** Posts to Formspree. Without JavaScript, the browser submits the same form itself. */
export default function ContactForm({ form }: { form: ContactFormContent }) {
  const formRef = useRef<HTMLFormElement>(null);
  const sending = useRef(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>(IDLE);

  // Turned off here, not in the markup, so the browser's own checks stay on without JavaScript.
  useEffect(() => {
    formRef.current!.noValidate = true;
  }, []);

  /** Shows the messages, then moves to the first field that has one. */
  function showErrors(fieldErrors: FieldErrors, text: string) {
    // Rendered at once, so a screen reader finds the message when the field gets focus.
    flushSync(() => {
      setErrors(fieldErrors);
      setStatus(text ? { kind: "error", text } : IDLE);
    });
    const first = form.fields.find(({ name }) => fieldErrors[name]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const element = event.currentTarget;
    const data = new FormData(element);

    const found = checkFields(form.fields, data);
    if (Object.keys(found).length) {
      const incomplete = form.fields.some(({ name, requiredMessage }) => requiredMessage && found[name] === requiredMessage);
      showErrors(found, incomplete ? form.status.incomplete : "");
      return;
    }

    sending.current = true;
    setErrors({});
    setStatus({ kind: "sending", text: form.status.sending });
    try {
      const response = await fetch(form.endpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (response.ok) {
        element.reset();
        setStatus({ kind: "success", text: form.status.success });
        return;
      }

      const refused: FieldErrors = {};
      const general: string[] = [];
      for (const { field, code, message } of await readErrors(response)) {
        const match = form.fields.find(({ name }) => name === field);
        if (match) refused[match.name] = (code === "TYPE_EMAIL" && match.invalidMessage) || message || form.status.failed;
        else if (message) general.push(message);
      }
      showErrors(refused, general.join(", ") || form.status.failed);
    } catch {
      setStatus({ kind: "error", text: form.status.offline });
    } finally {
      sending.current = false;
    }
  }

  /** A message goes away as soon as its field is edited. */
  function handleEdit(name: FieldName) {
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
    if (status.kind === "error" || status.kind === "success") setStatus(IDLE);
  }

  const busy = status.kind === "sending";

  return (
    <form
      ref={formRef}
      className="contact-form"
      action={form.endpoint}
      method="POST"
      aria-label={form.aria}
      onSubmit={handleSubmit}
    >
      {form.fields.map(({ name, type, label, placeholder, required, autoComplete }) => {
        const id = `contact-${name}`;
        const error = errors[name];
        const shared = {
          id,
          name,
          placeholder,
          required,
          autoComplete,
          readOnly: busy,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${id}-error` : undefined,
          onChange: () => handleEdit(name),
        };
        return (
          <div key={name} className={name === "name" || name === "email" ? "field half" : "field"}>
            <label htmlFor={id}>{label}</label>
            {type === "textarea" ? <textarea rows={5} {...shared} /> : <input type={type} {...shared} />}
            {error && <p id={`${id}-error`} className="field-error">{error}</p>}
          </div>
        );
      })}
      {/* Hidden from people. Formspree drops messages where a bot has filled it in. */}
      <input className="form-trap" type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="form-foot">
        {/* Stays focusable while sending, so keyboard users keep their place. */}
        <button className="btn primary" type="submit" aria-disabled={busy || undefined}>
          {busy ? form.submitting : form.submit}
        </button>
        <p className={`form-status ${status.kind}`} role="status">{status.text}</p>
      </div>
    </form>
  );
}
