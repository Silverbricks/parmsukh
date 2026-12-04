import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, Notice, PageHeader } from "@/components/ui";
import { saveSettings, sendTestEmail } from "@/app/actions/admin";
import { checkEmailConfig } from "@/lib/email";

export default async function Settings() {
  await requirePermission("clinic:manage");
  const s = Object.fromEntries((await db.clinicSetting.findMany()).map((x) => [x.key, x.value]));
  const emailProblems = await checkEmailConfig();
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Clinic settings" />
      <div className="card space-y-3">
        <h2 className="section-title">Email delivery</h2>
        <p className="text-sm text-charcoal-700">Patients need email to register, confirm their address and reset passwords. Guests need it for booking and checkout codes.</p>
        {emailProblems.length
          ? <ul className="list-disc rounded-lg bg-red-50 py-2 pl-8 pr-3 text-sm text-red-800">{emailProblems.map((p) => <li key={p}>{p}</li>)}</ul>
          : <p className="rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800">Settings look complete. Send a test email to confirm the connection works.</p>}
        <ActionForm action={sendTestEmail} submit="Check connection & send test email" pendingText="Checking…" submitClass="btn-outline"><span /></ActionForm>
      </div>
      <div className="card">
        <ActionForm action={saveSettings} submit="Save settings">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Clinic name" name="clinic_name" defaultValue={s.clinic_name} />
            <Field label="Phone" name="clinic_phone" defaultValue={s.clinic_phone} />
            <Field label="Address" name="clinic_address" defaultValue={s.clinic_address} className="md:col-span-2" hint="Verify the PIN code before printing it on official documents." />
            <Field label="Email" name="clinic_email" defaultValue={s.clinic_email} />
            <Field label="Opening hours" name="opening_hours" defaultValue={s.opening_hours} />
            <Field label="Clinic holidays (YYYY-MM-DD, comma separated)" name="holidays" defaultValue={s.holidays} className="md:col-span-2" hint="No appointments can be booked on these dates." />
            <Field label="Invoice prefix" name="invoice_prefix" defaultValue={s.invoice_prefix} />
            <Field label="GSTIN" name="gstin" defaultValue={s.gstin} />
          </div>
        </ActionForm>
      </div>
      <Notice tone="warn">
        <b>Integrations not yet connected:</b> payment gateway (Razorpay / PayU), SMS / WhatsApp provider, email service, video consultation provider.
        The system currently uses a test payment option and queues notifications in the database. Configure provider API keys via environment variables when ready.
      </Notice>
    </div>
  );
}
