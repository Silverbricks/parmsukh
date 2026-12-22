/**
 * Sentence case for headings and SEO titles (house style, owner content check 15 Dec 2026): capital on the first word
 * and after "?" / "!" / "." only; a word after ":" or "–" starts lower case. Proper nouns, acronyms, words with digits
 * and the names in KEEP keep their capitals.
 */
const KEEP = new Set([
  "I", "India", "Indian", "Indians", "Ayurveda", "Ayurvedic", "Hindi", "Punjabi", "English", "PARMSUKH", "Parmsukh", "Dr",
  "Mediterranean", "DASH", "Kegel", "Pilates", "Tai", "Chi", "Diwali", "Ramadan", "Navratri", "Karva", "Chauth", "Lohri",
  "Parkinson's", "Alzheimer's", "Peyronie's", "Bell's", "Achilles", "Osgood-Schlatter", "Sever's", "De", "Quervain's",
  "Raynaud's", "Crohn's", "Hashimoto's", "Graves'", "Klinefelter", "Fournier's", "Morton's", "Baker's", "Paget's",
  "Tinel's", "Dupuytren's", "Guillain-Barré", "McKenzie", "Bobath", "Australia", "Australian", "UK", "US", "WHO",
  "Hahnemann", "Samuel", "Kent", "Hering", "Boericke", "Asia", "South", "Asian", "Punjab", "Yoga", "Pranayama", "Vata", "Pitta", "Kapha", "Panchakarma", "Dosha", "Doshas",
  "Mgen", // Mycoplasma genitalium, as CDC and the Australian STI guidelines abbreviate it
]);

/** Words before a capital letter that is a name, not the article "a": vitamin A, hepatitis A, type A, group A. */
const LETTER_AFTER = /^(vitamin|hepatitis|type|group|grade|plan|step)$/i;

/** One word or hyphen part: lower case unless it is a kept name, an acronym or contains digits. */
function lowerPart(p: string, prev: string) {
  if (!p) return p;
  if (KEEP.has(p) || KEEP.has(p.replace(/[’']s$/, ""))) return p;
  if (/\d/.test(p) || /^[A-Z]{2,}s?$/.test(p) || /[a-z][A-Z]/.test(p)) return p; // ED, PSA, STIs, B12, McKenzie
  if (/^[A-Z]$/.test(p)) return p === "A" && !LETTER_AFTER.test(prev) ? "a" : p;
  if (/^[A-Z][a-zà-ÿ'’]*$/.test(p)) return p.toLowerCase();
  return p;
}

export function sentenceCase(s: string) {
  let start = true;
  let prev = "";
  return s.replace(/[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9'’-]*|[?!.:–—]/g, (w) => {
    if (/^[?!.]$/.test(w)) { start = true; return w; }
    if (/^[:–—]$/.test(w)) { start = false; return w; }
    const parts = w.split("-");
    const out = parts.map((p, i) => (i === 0 && start ? p : lowerPart(p, i === 0 ? prev : parts[i - 1]))).join("-");
    start = false;
    prev = w;
    return out;
  });
}
