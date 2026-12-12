/**
 * Retired sections answer "410 Gone" so search engines drop them. PARMSUKH no longer has an Emergency Services
 * section (removed 2026-12-12: PARMSUKH is not an emergency provider, helpline or directory), but anyone arriving
 * from an old link is still told what to do in an emergency.
 */
const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page removed – PARMSUKH</title>
<style>body{font-family:system-ui,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem;line-height:1.5;color:#2b2b2b}
.alert{border:2px solid #b91c1c;background:#fef2f2;color:#7f1d1d;border-radius:.75rem;padding:1rem;font-weight:600}
a{color:#1f4d36}</style>
</head>
<body>
<h1>This page has been removed</h1>
<p class="alert" role="alert">If you think you or someone else is having a medical emergency, call your local emergency number now or go to the nearest emergency department.</p>
<p>PARMSUKH does not provide emergency services or an emergency directory.</p>
<p><a href="/">Go to the PARMSUKH home page</a> · <a href="/contact">Contact us</a></p>
</body>
</html>
`;

export function goneResponse(method = "GET") {
  return new Response(method === "HEAD" ? null : HTML, {
    status: 410,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600", "X-Robots-Tag": "noindex" },
  });
}

export function goneJson() {
  return new Response(JSON.stringify({ error: "gone", message: "This service has been removed." }), {
    status: 410,
    headers: { "Content-Type": "application/json; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
