export const metadata = { title: "Privacy Policy" };

export default function Privacy() {
  return (
    <div className="container-p max-w-3xl py-12 text-sm leading-relaxed text-charcoal-700">
      <h1 className="text-4xl font-semibold">Privacy Policy</h1>
      <p className="mt-2 text-xs text-charcoal-500">Draft – must be reviewed by a legal adviser against the Digital Personal Data Protection Act 2023 and applicable rules before launch.</p>
      <h2 className="mt-6 text-xl font-semibold">What we collect</h2>
      <p>Account and contact details, the people you manage in My Family (name, date of birth and relationship only), your appointment bookings and any short note you add to a booking, your orders and delivery addresses, and coded health-guidance answers if you are signed in. We do not keep clinical or treatment records, and health guidance never stores what you type.</p>
      <h2 className="mt-6 text-xl font-semibold">How it is used</h2>
      <p>Only to arrange your appointments, deliver your orders, send booking and order emails, and meet legal obligations. Marketing messages are sent only with your separate consent.</p>
      <h2 className="mt-6 text-xl font-semibold">Who can see it</h2>
      <p>A practitioner sees only the bookings made with them: who is attending, when and where, and your booking note. Reception, store and order staff see only the administrative information they need. Records created before December 2026 (case histories, consultation summaries and uploaded reports) are no longer shown to practitioners; they stay in your data download and are kept only as long as the law requires.</p>
      <h2 className="mt-6 text-xl font-semibold">Your rights</h2>
      <p>You can view your information in your dashboard, withdraw consent, download a copy of your data, and request correction or deletion from the Privacy &amp; Consent page. See the <a href="/privacy-centre" className="underline">Privacy Centre</a> for a plain-language summary.</p>
    </div>
  );
}
