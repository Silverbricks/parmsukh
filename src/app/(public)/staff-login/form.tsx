"use client";
import { useActionState } from "react";
import { staffLogin } from "@/app/actions/auth";
import { FormMessage, Submit } from "@/components/submit";
import { Field } from "@/components/ui";
import { useT } from "@/i18n/client";

export function StaffLoginForm({ next }: { next: string }) {
  const t = useT();
  const [state, action] = useActionState(staffLogin, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field label={t("auth.form.email")} name="email" type="email" required autoComplete="username" />
      <Field label={t("auth.form.password")} name="password" type="password" required autoComplete="current-password" />
      <FormMessage state={state} />
      <Submit pendingText={t("auth.staff.signingIn")} className="btn-primary w-full">{t("auth.staff.signIn")}</Submit>
    </form>
  );
}
