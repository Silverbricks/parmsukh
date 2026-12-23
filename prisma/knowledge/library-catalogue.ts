/**
 * Natural Health & Treatment Library (owner request 22 Dec 2026, decisions 23 Dec 2026): the 84-condition starting
 * catalogue in 9 categories.
 *
 * Owner decisions:
 * - The library is built on the existing Health Conditions module (HealthCondition rows, /health-library).
 * - Conditions that already have a Sexual Health page are not duplicated. Each gets a library entry that links to
 *   that page (`linkTo`); premium content and formulas attach to the entry and appear on the Sexual Health page.
 * - Every other condition gets a full sourced draft (prisma/knowledge/library-en-*.ts). All of them stay In review
 *   until a qualified reviewer approves them. Nothing here is ever published automatically.
 *
 * Two conditions appear in two of the owner's lists (low libido: men and women; enlarged prostate: men and kidney &
 * urinary). Each is one entry listed in both categories, so the 84 listings are 82 entries.
 */

export type LibraryCategory = "MENS" | "WOMENS" | "DIGESTIVE" | "KIDNEY_URINARY" | "HEART_METABOLIC" | "SKIN_HAIR" | "STRESS_SLEEP" | "JOINTS" | "RESPIRATORY";

export type LibraryListing = {
  slug: string;
  name: string;
  category: LibraryCategory;
  /** Other library categories that list this entry. */
  also?: LibraryCategory[];
  /** The existing Sexual Health page this entry links to (no duplicate page). */
  linkTo?: string;
  altNames?: string;
};

const SH = (topic: string, slug: string) => `/sexual-health/${topic}/${slug}`;

export const LIBRARY_LISTINGS: LibraryListing[] = [
  // A. Men's health (12)
  { slug: "erectile-dysfunction", name: "Erectile dysfunction (ED)", category: "MENS", linkTo: SH("mens-health", "erectile-dysfunction"), altNames: "Impotence, male impotency" },
  { slug: "premature-ejaculation", name: "Premature ejaculation (PE)", category: "MENS", linkTo: SH("mens-health", "premature-ejaculation"), altNames: "Early ejaculation" },
  { slug: "low-libido", name: "Low libido (low sexual desire)", category: "MENS", also: ["WOMENS"], linkTo: SH("sexual-desire-libido", "low-libido"), altNames: "Low sex drive, loss of libido" },
  { slug: "male-infertility", name: "Male infertility", category: "MENS", linkTo: SH("fertility-infertility", "male-infertility") },
  { slug: "low-testosterone", name: "Low testosterone", category: "MENS", linkTo: SH("hormonal-health", "low-testosterone"), altNames: "Male hypogonadism" },
  { slug: "enlarged-prostate", name: "Prostate enlargement (BPH)", category: "MENS", also: ["KIDNEY_URINARY"], linkTo: SH("mens-health", "enlarged-prostate"), altNames: "Enlarged prostate, benign prostatic hyperplasia" },
  { slug: "prostatitis", name: "Prostatitis", category: "MENS", linkTo: SH("mens-health", "prostatitis") },
  { slug: "hair-loss-in-men", name: "Hair loss in men", category: "MENS", altNames: "Male hair loss, thinning hair in men" },
  { slug: "male-pattern-baldness", name: "Male pattern baldness", category: "MENS", altNames: "Androgenetic alopecia, receding hairline" },
  { slug: "varicocele", name: "Varicocele", category: "MENS", linkTo: SH("mens-health", "varicocele") },
  { slug: "testicular-pain", name: "Testicular pain", category: "MENS", linkTo: SH("mens-health", "testicular-pain") },
  { slug: "performance-anxiety", name: "Sexual performance anxiety", category: "MENS", linkTo: SH("sexual-performance", "performance-anxiety") },

  // B. Women's health (12; low libido is listed from men's health)
  { slug: "polycystic-ovary-syndrome", name: "Polycystic ovary syndrome (PCOS)", category: "WOMENS", linkTo: SH("hormonal-health", "polycystic-ovary-syndrome"), altNames: "PCOS, PCOD" },
  { slug: "irregular-periods", name: "Irregular periods", category: "WOMENS" },
  { slug: "period-pain", name: "Menstrual pain (period pain)", category: "WOMENS", altNames: "Dysmenorrhoea, painful periods" },
  { slug: "menopause", name: "Menopause symptoms", category: "WOMENS", altNames: "Perimenopause, hot flushes" },
  { slug: "female-infertility", name: "Female infertility", category: "WOMENS", linkTo: SH("fertility-infertility", "female-infertility") },
  { slug: "vaginitis", name: "Vaginal infections", category: "WOMENS", linkTo: SH("womens-health", "vaginitis"), altNames: "Vaginitis" },
  { slug: "endometriosis", name: "Endometriosis", category: "WOMENS", linkTo: SH("reproductive-health", "endometriosis") },
  { slug: "uterine-fibroids", name: "Uterine fibroids", category: "WOMENS", linkTo: SH("reproductive-health", "uterine-fibroids") },
  { slug: "hormonal-imbalance-in-women", name: "Hormonal imbalance in women", category: "WOMENS" },
  { slug: "premenstrual-syndrome", name: "Premenstrual syndrome (PMS)", category: "WOMENS", altNames: "PMS, PMDD" },
  { slug: "pregnancy-health-concerns", name: "Common health concerns in pregnancy", category: "WOMENS", altNames: "Pregnancy-related health concerns, morning sickness" },

  // C. Digestive health (10)
  { slug: "acidity", name: "Acidity and heartburn", category: "DIGESTIVE", altNames: "Acid reflux, heartburn, amlapitta" },
  { slug: "gerd", name: "Gastro-oesophageal reflux disease (GERD)", category: "DIGESTIVE", altNames: "GORD, GERD, reflux disease" },
  { slug: "constipation", name: "Constipation", category: "DIGESTIVE" },
  { slug: "piles", name: "Piles (haemorrhoids)", category: "DIGESTIVE", altNames: "Haemorrhoids, hemorrhoids, arsha" },
  { slug: "irritable-bowel-syndrome", name: "Irritable bowel syndrome (IBS)", category: "DIGESTIVE", altNames: "IBS" },
  { slug: "bloating", name: "Bloating", category: "DIGESTIVE", altNames: "Wind, gas, abdominal distension" },
  { slug: "fatty-liver-disease", name: "Fatty liver disease", category: "DIGESTIVE", altNames: "MASLD, NAFLD, non-alcoholic fatty liver disease" },
  { slug: "gastritis", name: "Gastritis", category: "DIGESTIVE", altNames: "Stomach inflammation" },
  { slug: "diarrhoea", name: "Diarrhoea", category: "DIGESTIVE", altNames: "Diarrhea, loose motions" },
  { slug: "indigestion", name: "Indigestion", category: "DIGESTIVE", altNames: "Dyspepsia" },

  // D. Kidney and urinary health (8; enlarged prostate is listed from men's health)
  { slug: "kidney-stones", name: "Kidney stones", category: "KIDNEY_URINARY", altNames: "Renal stones, urolithiasis, pathri" },
  { slug: "recurrent-utis", name: "Recurrent urinary tract infections (UTIs)", category: "KIDNEY_URINARY", altNames: "Recurrent UTI, cystitis" },
  { slug: "urinary-incontinence", name: "Urinary incontinence", category: "KIDNEY_URINARY", altNames: "Bladder leakage" },
  { slug: "bladder-problems", name: "Overactive bladder and other bladder problems", category: "KIDNEY_URINARY", altNames: "Overactive bladder, urgency, frequent urination" },
  { slug: "painful-urination", name: "Painful urination", category: "KIDNEY_URINARY", altNames: "Dysuria, burning urination" },
  { slug: "chronic-kidney-disease", name: "Chronic kidney disease (CKD)", category: "KIDNEY_URINARY", altNames: "CKD, kidney failure" },
  { slug: "urinary-retention", name: "Urinary retention", category: "KIDNEY_URINARY", altNames: "Unable to pass urine" },

  // E. Heart and metabolic health (10)
  { slug: "high-blood-pressure", name: "High blood pressure", category: "HEART_METABOLIC", altNames: "Hypertension, BP" },
  { slug: "high-cholesterol", name: "High cholesterol", category: "HEART_METABOLIC", altNames: "Hyperlipidaemia, dyslipidaemia" },
  { slug: "type-2-diabetes", name: "Type 2 diabetes", category: "HEART_METABOLIC", altNames: "Diabetes, sugar, madhumeha" },
  { slug: "obesity", name: "Obesity", category: "HEART_METABOLIC", altNames: "Overweight, weight management" },
  { slug: "insulin-resistance", name: "Insulin resistance and prediabetes", category: "HEART_METABOLIC", altNames: "Prediabetes" },
  { slug: "thyroid-disorders", name: "Thyroid disorders", category: "HEART_METABOLIC", altNames: "Hypothyroidism, hyperthyroidism, underactive thyroid, overactive thyroid" },
  { slug: "gout", name: "Gout", category: "HEART_METABOLIC", altNames: "High uric acid" },
  { slug: "metabolic-syndrome", name: "Metabolic syndrome", category: "HEART_METABOLIC" },
  { slug: "anaemia", name: "Anaemia", category: "HEART_METABOLIC", altNames: "Anemia, low haemoglobin, iron deficiency" },
  { slug: "vitamin-deficiencies", name: "Vitamin deficiencies", category: "HEART_METABOLIC", altNames: "Vitamin D deficiency, vitamin B12 deficiency" },

  // F. Skin, hair and beauty (10)
  { slug: "acne", name: "Acne", category: "SKIN_HAIR", altNames: "Pimples, spots" },
  { slug: "eczema", name: "Eczema (atopic dermatitis)", category: "SKIN_HAIR", altNames: "Atopic dermatitis" },
  { slug: "psoriasis", name: "Psoriasis", category: "SKIN_HAIR" },
  { slug: "pigmentation", name: "Skin pigmentation", category: "SKIN_HAIR", altNames: "Hyperpigmentation, dark spots" },
  { slug: "melasma", name: "Melasma", category: "SKIN_HAIR", altNames: "Chloasma" },
  { slug: "hair-fall", name: "Hair fall", category: "SKIN_HAIR", altNames: "Hair loss, hair shedding, telogen effluvium" },
  { slug: "dandruff", name: "Dandruff", category: "SKIN_HAIR", altNames: "Seborrhoeic dermatitis of the scalp" },
  { slug: "fungal-skin-infections", name: "Fungal skin infections", category: "SKIN_HAIR", altNames: "Ringworm, tinea, athlete's foot" },
  { slug: "premature-greying", name: "Premature greying of hair", category: "SKIN_HAIR", altNames: "Early grey hair, canities" },
  { slug: "dry-skin", name: "Dry skin", category: "SKIN_HAIR", altNames: "Xerosis" },

  // G. Brain, sleep and mental wellbeing (8)
  { slug: "migraine", name: "Migraine", category: "STRESS_SLEEP" },
  { slug: "tension-headache", name: "Tension headaches", category: "STRESS_SLEEP", altNames: "Tension-type headache" },
  { slug: "insomnia", name: "Insomnia", category: "STRESS_SLEEP", altNames: "Sleeplessness, trouble sleeping" },
  { slug: "stress", name: "Stress", category: "STRESS_SLEEP" },
  { slug: "anxiety", name: "Anxiety", category: "STRESS_SLEEP", altNames: "Generalised anxiety disorder, worry" },
  { slug: "depression", name: "Depression", category: "STRESS_SLEEP", altNames: "Low mood" },
  { slug: "memory-concerns", name: "Memory concerns", category: "STRESS_SLEEP", altNames: "Forgetfulness, memory loss" },
  { slug: "nerve-pain", name: "Nerve pain (neuropathic pain)", category: "STRESS_SLEEP", altNames: "Neuropathy, neuralgia" },

  // H. Bones, joints and muscles (8)
  { slug: "arthritis", name: "Arthritis", category: "JOINTS", altNames: "Joint pain, gathiya" },
  { slug: "osteoarthritis", name: "Osteoarthritis", category: "JOINTS" },
  { slug: "rheumatoid-arthritis", name: "Rheumatoid arthritis", category: "JOINTS", altNames: "RA, amavata" },
  { slug: "back-pain", name: "Back pain", category: "JOINTS", altNames: "Lower back pain, backache" },
  { slug: "sciatica", name: "Sciatica", category: "JOINTS" },
  { slug: "cervical-spondylosis", name: "Cervical spondylosis", category: "JOINTS", altNames: "Neck arthritis, neck pain" },
  { slug: "osteoporosis", name: "Osteoporosis", category: "JOINTS", altNames: "Weak bones" },
  { slug: "joint-stiffness", name: "Joint stiffness", category: "JOINTS", altNames: "Stiff joints" },

  // I. Respiratory health (6)
  { slug: "asthma", name: "Asthma", category: "RESPIRATORY" },
  { slug: "allergic-rhinitis", name: "Allergic rhinitis (hay fever)", category: "RESPIRATORY", altNames: "Hay fever, nasal allergy" },
  { slug: "sinusitis", name: "Sinusitis", category: "RESPIRATORY", altNames: "Sinus infection" },
  { slug: "chronic-bronchitis", name: "Chronic bronchitis", category: "RESPIRATORY", altNames: "COPD" },
  { slug: "cough", name: "Cough", category: "RESPIRATORY", altNames: "Persistent cough" },
  { slug: "sleep-apnoea", name: "Sleep apnoea", category: "RESPIRATORY", altNames: "Obstructive sleep apnoea, sleep apnea, snoring" },
];

/** Listings per category, counting entries listed in two categories in both (the owner's 84). */
export const listingCount = (c: LibraryCategory) => LIBRARY_LISTINGS.filter((l) => l.category === c || l.also?.includes(c)).length;
