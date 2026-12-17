#!/bin/sh
# Staging sandbox inbox: the newest emails and texts the staging site "sent" (they never left the server).
# Usage on the server:  sh ops/staging/inbox.sh [count]     (default 10 of each)
# TEST data only: staging never holds real customers, so showing subjects and codes here is safe.
N="${1:-10}"
docker compose -f /opt/parmsukh-staging/ops/staging/docker-compose.staging.yml exec -T sandbox node -e '
const fs = require("fs"), n = Number(process.argv[1]);
for (const [title, dir, line] of [
  ["EMAIL", "/sandbox/mail", (m) => `${[].concat(m.to).join(",")}  ${m.subject}`],
  ["SMS", "/sandbox/sms", (s) => `${s.to}  ${s.body ?? JSON.stringify(s.vars)}`],
]) {
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).sort().slice(-n) : [];
  console.log(`== ${title} (${files.length})`);
  for (const f of files) console.log(new Date(Number(f.split("-")[0])).toISOString(), line(JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8"))));
}' "$N"
