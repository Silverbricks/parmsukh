"use client";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { FormMessage, Submit } from "./submit";
import { useT } from "@/i18n/client";

type State = { error?: string; message?: string; ok?: boolean } | null;

/**
 * Generic form bound to a server action returning { error } | { message }.
 * It submits through onSubmit rather than the form's `action` attribute: React 19 clears a form after every action
 * submitted that way, so a refused save would wipe what the person typed. Here the fields keep their values on an
 * error, and are cleared only after a success when resetOnSuccess is set. The browser's own checks (required, type,
 * maxLength) still run first, because the submit event only fires once they pass.
 */
export function ActionForm({ action, children, submit, pendingText, className = "space-y-4", resetOnSuccess = false, submitClass = "btn-primary", encType, id }:
  { action: (s: State, fd: FormData) => Promise<State>; children: React.ReactNode; submit?: string; pendingText?: string; className?: string; resetOnSuccess?: boolean; submitClass?: string; encType?: string; id?: string }) {
  const t = useT();
  const [state, act, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (resetOnSuccess && state?.message) ref.current?.reset(); }, [state, resetOnSuccess]);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    const fd = new FormData(e.currentTarget, submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement ? submitter : undefined);
    startTransition(() => act(fd));
  };
  return (
    <form ref={ref} id={id} onSubmit={onSubmit} className={className} encType={encType} aria-busy={pending}>
      {children}
      <FormMessage state={state} />
      <Submit className={submitClass} pending={pending} pendingText={pendingText ?? t("common.saving")}>{submit ?? t("common.save")}</Submit>
    </form>
  );
}
