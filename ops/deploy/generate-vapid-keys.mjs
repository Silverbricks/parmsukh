// Browser push keys (Addendum AD phase 3, AD03). Run ON THE SERVER, once per environment (staging and production each get
// their own pair), and append the output straight to that environment's .env file:
//
//   node ops/deploy/generate-vapid-keys.mjs mailto:<contact address> >> .env
//
// The private key must never be pasted into chat, email, tickets or the repository. Re-running makes a new pair, which
// stops every existing browser subscription: members then turn browser notifications on again.
import crypto from "node:crypto";

const subject = process.argv[2] ?? "";
if (!/^(mailto:|https:\/\/)/.test(subject)) {
  console.error("Usage: node ops/deploy/generate-vapid-keys.mjs mailto:<contact address>   (or an https:// contact page)");
  process.exit(1);
}
const ecdh = crypto.createECDH("prime256v1");
ecdh.generateKeys();
process.stdout.write(`VAPID_PUBLIC_KEY=${ecdh.getPublicKey().toString("base64url")}\nVAPID_PRIVATE_KEY=${ecdh.getPrivateKey().toString("base64url")}\nVAPID_SUBJECT=${subject}\n`);
