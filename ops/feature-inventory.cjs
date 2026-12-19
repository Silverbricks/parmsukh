// Generates ops/FEATURE-INVENTORY.md: every page, API route and server action, its access check, and the browser tests that open it.
// Usage: node ops/feature-inventory.cjs ops/FEATURE-INVENTORY.md
const fs=require('fs'),path=require('path');
const walk=(d)=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const specs=walk('tests/e2e').filter(f=>f.endsWith('.spec.ts')).map(f=>[path.basename(f),fs.readFileSync(f,'utf8')]);
const units=walk('tests/unit').filter(f=>f.endsWith('.mts')).map(f=>[path.basename(f),fs.readFileSync(f,'utf8')]);
const route=(f,base)=>'/'+path.relative(base,path.dirname(f)).split(path.sep).filter(p=>!/^\(.*\)$/.test(p)).join('/');
const guard=(s)=>{const m=[...s.matchAll(/require(Permission|AnyPermission)\(([^)]*)\)/g)].map(x=>x[2].replace(/["\[\]\s]/g,''));if(m.length)return m.join(' | ');if(/requirePatient\(/.test(s))return 'patient';if(/requireDoctor|doctor:panel|requirePractitioner/.test(s))return 'practitioner';const h=[...s.matchAll(/(requireClinical|myAppointment|practitioner|requireDoctor|requireStaff|caseTokenOk|findInvite|findPractitionerLink|checkCode|verify\w*Signature|limited)\(/g)].map(x=>x[1]);if(h.length)return 'via '+[...new Set(h)].join(', ');if(/getSession\(/.test(s))return 'session-aware';return 'public';};
const covered=(r)=>{const stat=r.replace(/\/\[[^\]]+\].*$/,'').replace(/\/\[[^\]]+\]/g,'');const key=stat==='/'?null:stat;const hits=specs.filter(([_n,s])=>key?s.includes(`"${key}`)||s.includes(`'${key}`)||s.includes('`'+key):/goto\("\/"\)/.test(s)).map(([n])=>n.replace('.spec.ts',''));return hits;};
const rows=[];
for(const f of walk('src/app').filter(f=>/page\.tsx$/.test(f))){const s=fs.readFileSync(f,'utf8');const r=route(f,'src/app');rows.push({kind:'page',r,g:guard(s),t:covered(r)});}
for(const f of walk('src/app/api').filter(f=>/route\.ts$/.test(f))){const s=fs.readFileSync(f,'utf8');const r=route(f,'src/app');const methods=[...s.matchAll(/export async function (GET|POST|PUT|PATCH|DELETE)/g)].map(m=>m[1]).join(',');rows.push({kind:'api '+methods,r,g:guard(s)+(/verify.*Signature|signature/i.test(s)?' +signature':''),t:covered(r)});}
const acts=[];
for(const f of walk('src/app/actions').filter(f=>f.endsWith('.ts'))){const s=fs.readFileSync(f,'utf8');for(const m of s.matchAll(/export async function (\w+)\([^)]*\)[^{]*\{([\s\S]*?)\n\}/g)){const name=m[1];const g=guard(m[2]);const _t=[...specs,...units].filter(([_n,x])=>x.includes(name)).map(([n])=>n);acts.push({file:path.basename(f),name,g});}}
const out=[];
out.push('| Kind | Route | Access | E2E specs that open it |','|---|---|---|---|');
for(const x of rows.sort((a,b)=>a.r.localeCompare(b.r)))out.push(`| ${x.kind} | \`${x.r}\` | ${x.g} | ${x.t.length?x.t.join(', '):'**none found**'} |`);
out.push('','| Action file | Server action | Access check |','|---|---|---|');
for(const a of acts)out.push(`| ${a.file} | ${a.name} | ${a.g} |`);
fs.writeFileSync(process.argv[2],out.join('\n')+'\n');
console.log('pages+api',rows.length,'uncovered',rows.filter(x=>!x.t.length).length,'actions',acts.length,'public actions',acts.filter(a=>a.g==='public').length);
console.log(rows.filter(x=>!x.t.length).map(x=>x.r).join('\n'));
