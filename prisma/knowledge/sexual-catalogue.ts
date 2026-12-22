/**
 * Sexual Health & Reproductive Wellness: the condition catalogue (owner SRS v1.0, 20 Dec 2026).
 *
 * One master page per condition (SRS recommendation 1, "no duplicate condition records"). Every condition name the
 * SRS lists (sections 3–6, 171 entries, several repeated across men's, women's and shared lists) maps to exactly one
 * page: either the page itself or one of its alternative names, which search matches and the page lists. A page
 * belongs to one primary category (its address /sexual-health/<category>/<slug>) and may also appear in others.
 *
 * Pages marked `existing` were Men's Health pages (moved here with permanent redirects); `restore` pages were archived
 * Men's Health pages that the SRS lists again. All content enters the review queue: nothing here is ever published
 * without editorial and clinical review.
 */

export const SH_CATEGORIES = [
  "sh-mens-health", "sh-womens-health", "sh-sexual-performance", "sh-sexual-desire-libido", "sh-sexual-pain-disorders",
  "sh-reproductive-health", "sh-fertility-infertility", "sh-hormonal-health", "sh-sti-genital-infections", "sh-intimacy-wellness",
] as const;
export type ShCategory = (typeof SH_CATEGORIES)[number];

export type ShAudience = "men" | "women" | "all";
export type ShPage = {
  slug: string;
  title: string;
  primary: ShCategory;
  also: ShCategory[];
  audience: ShAudience;
  /** Alternative names (other SRS names and common terms) that lead to this page. */
  aliases: string[];
  /** Needs a prominent emergency box (SRS 11.3). */
  emergency?: boolean;
  /** Sexually transmitted infection (SRS §6 page rules apply). */
  sti?: boolean;
  /** Was a Men's Health page (same slug, moved). */
  existing?: boolean;
  /** Was an archived Men's Health page that the SRS lists again. */
  restore?: boolean;
};

const M: ShCategory = "sh-mens-health";
const W: ShCategory = "sh-womens-health";
const PERF: ShCategory = "sh-sexual-performance";
const LIB: ShCategory = "sh-sexual-desire-libido";
const PAIN: ShCategory = "sh-sexual-pain-disorders";
const REPRO: ShCategory = "sh-reproductive-health";
const FERT: ShCategory = "sh-fertility-infertility";
const HORM: ShCategory = "sh-hormonal-health";
const STI: ShCategory = "sh-sti-genital-infections";
const INT: ShCategory = "sh-intimacy-wellness";

const p = (slug: string, title: string, primary: ShCategory, also: ShCategory[], audience: ShAudience, aliases: string[] = [], extra: Partial<ShPage> = {}): ShPage =>
  ({ slug, title, primary, also, audience, aliases, ...extra });

export const SH_PAGES: ShPage[] = [
  // ---- Men: erection and performance (SRS 3.1)
  p("erectile-dysfunction", "Erectile dysfunction (ED)", M, [PERF], "men", ["Difficulty getting an erection", "Reduced erection hardness", "Impotence"], { existing: true }),
  p("erection-problems", "Difficulty keeping an erection", M, [PERF], "men", ["Difficulty maintaining an erection"], { existing: true }),
  p("morning-erection-problems", "Morning erection problems", M, [PERF], "men", ["Loss of morning erections", "Nocturnal erections"]),
  p("situational-erectile-dysfunction", "Situational erectile dysfunction", M, [PERF], "men", []),
  p("priapism", "Priapism (prolonged erection)", M, [PERF], "men", ["Erection that will not go down"], { emergency: true }),
  p("painful-erection", "Painful erection", M, [PAIN], "men", []),
  p("performance-anxiety", "Sexual performance anxiety", PERF, [M, W], "all", ["Performance anxiety"], { existing: true }),
  p("diabetes-and-sexual-health", "Diabetes and sexual health", PERF, [M, W, HORM], "all", ["Erectile dysfunction associated with diabetes", "Diabetes-associated sexual dysfunction"], { existing: true }),
  // ---- Men: ejaculation (SRS 3.2)
  p("premature-ejaculation", "Premature ejaculation (PE)", M, [PERF], "men", ["Ejaculatory control problems", "Early ejaculation"], { existing: true }),
  p("delayed-ejaculation", "Delayed ejaculation", M, [PERF], "men", [], { existing: true }),
  p("retrograde-ejaculation", "Retrograde ejaculation", M, [FERT], "men", ["Dry orgasm"]),
  p("anejaculation", "Anejaculation (unable to ejaculate)", M, [FERT], "men", []),
  p("sexual-pain", "Pain during sex or ejaculation in men", M, [PAIN], "men", ["Painful ejaculation"], { existing: true }),
  p("reduced-semen-volume", "Reduced semen volume", M, [FERT], "men", ["Weak ejaculation", "Low semen volume"]),
  p("blood-in-semen", "Blood in semen (haematospermia)", M, [REPRO], "men", ["Haematospermia", "Hematospermia"], { existing: true }),
  p("orgasm-difficulties", "Orgasm difficulties in men", M, [PERF], "men", [], { existing: true }),
  // ---- Desire and libido (SRS 3.3, 4.1, 5.2)
  p("low-libido", "Low libido (low sexual desire)", LIB, [M, W], "all", ["Low sexual desire", "Loss of libido", "Absent sexual desire", "Low sex drive", "Sexual desire disorders", "Sexual interest disorders", "Hormone-related changes in sexual desire", "Hypoactive sexual desire disorder"], { existing: true }),
  p("compulsive-sexual-behaviour", "Compulsive sexual behaviour", LIB, [M, W], "all", ["Compulsive sexual behaviour disorder", "Hypersexuality"]),
  p("sexual-aversion", "Sexual aversion", LIB, [M, W], "all", ["Sexual aversion disorder"]),
  p("age-related-sexual-changes", "Age-related changes in sexual desire and function", LIB, [M, W, INT], "all", ["Age-related changes in sexual desire", "Age-associated sexual changes"]),
  p("female-sexual-interest-arousal-disorder", "Female sexual interest/arousal disorder", W, [LIB], "women", ["Female sexual arousal disorder", "Difficulty becoming sexually aroused", "Difficulty experiencing sexual excitement"]),
  p("reduced-sexual-satisfaction", "Reduced sexual satisfaction", INT, [LIB, M, W], "all", []),
  // ---- Penile and genital (SRS 3.4)
  p("peyronies-disease", "Peyronie's disease (curved penis)", M, [PAIN], "men", [], { existing: true }),
  p("phimosis", "Phimosis (foreskin that does not pull back)", M, [REPRO], "men", [], { existing: true }),
  p("tight-foreskin", "Tight foreskin", M, [REPRO], "men", [], { existing: true }),
  p("paraphimosis", "Paraphimosis (stuck retracted foreskin)", M, [REPRO], "men", [], { emergency: true }),
  p("balanitis", "Balanitis (inflamed head of the penis)", M, [STI], "men", ["Balanoposthitis", "Penile inflammation", "Penile infections"], { existing: true }),
  p("penile-pain", "Penile pain", M, [PAIN], "men", []),
  p("penile-skin-irritation", "Penile skin conditions and irritation", M, [REPRO], "men", ["Penile skin disorders"], { existing: true }),
  p("penile-discharge", "Penile discharge", M, [STI], "men", [], { existing: true }),
  p("genital-itching", "Genital itching in men", M, [STI], "men", [], { existing: true }),
  p("genital-sores", "Genital sores and ulcers", STI, [M, W], "all", [], { existing: true }),
  // ---- Testicular and scrotal (SRS 3.5)
  p("testicular-pain", "Testicular pain", M, [PAIN, REPRO], "men", [], { existing: true, emergency: true }),
  p("testicular-lumps-and-swelling", "Testicular lumps and swelling", M, [REPRO], "men", ["Testicular swelling", "Testicular lumps"], { existing: true }),
  p("orchitis", "Orchitis (inflamed testicle)", M, [REPRO], "men", []),
  p("epididymitis", "Epididymitis", M, [REPRO, STI], "men", [], { existing: true }),
  p("varicocele", "Varicocele", M, [FERT], "men", [], { existing: true }),
  p("hydrocele", "Hydrocele", M, [REPRO], "men", []),
  p("testicular-torsion", "Testicular torsion", M, [REPRO], "men", ["Twisted testicle"], { emergency: true }),
  p("undescended-testicle", "Undescended testicle", M, [REPRO, FERT], "men", ["Cryptorchidism"]),
  p("testicular-atrophy", "Testicular atrophy (shrinking testicle)", M, [REPRO, HORM], "men", []),
  p("testicular-cancer", "Testicular cancer", M, [REPRO], "men", []),
  // ---- Male fertility and hormones (SRS 3.6, 3.7)
  p("male-infertility", "Male infertility", FERT, [M], "men", [], { existing: true }),
  p("low-sperm-count", "Low sperm count (oligozoospermia)", FERT, [M], "men", ["Oligospermia"], { existing: true }),
  p("azoospermia", "Azoospermia (no sperm in semen)", FERT, [M], "men", ["Obstructive infertility", "Obstructive azoospermia"]),
  p("poor-sperm-motility", "Poor sperm motility", FERT, [M], "men", [], { existing: true }),
  p("abnormal-sperm-morphology", "Abnormal sperm morphology", FERT, [M], "men", [], { existing: true }),
  p("male-hormonal-fertility-concerns", "Hormones and male fertility", FERT, [M, HORM], "men", [], { existing: true }),
  p("fertility-related-sexual-difficulties", "Sexual difficulties linked to fertility problems", FERT, [M, W, INT], "all", ["Fertility-associated sexual dysfunction", "Fertility-related sexual difficulties"]),
  p("low-testosterone", "Low testosterone (male hypogonadism)", HORM, [M], "men", ["Male hypogonadism", "Testosterone-related disorders", "Androgen deficiency"], { existing: true }),
  p("male-hormonal-imbalance", "Hormonal imbalance in men", HORM, [M], "men", [], { existing: true }),
  p("testosterone-deficiency-symptoms", "Symptoms of testosterone deficiency", HORM, [M], "men", [], { existing: true }),
  p("low-energy-and-vitality", "Low energy and vitality in men", HORM, [M], "men", [], { existing: true }),
  p("loss-of-muscle-mass", "Loss of muscle mass and strength in men", HORM, [M], "men", [], { existing: true }),
  p("reduced-body-hair", "Reduced body or facial hair in men", HORM, [M], "men", [], { existing: true }),
  p("gynaecomastia", "Gynaecomastia (enlarged breast tissue in men)", HORM, [M], "men", [], { existing: true }),
  p("age-related-hormonal-changes", "Age-related hormonal changes in men", HORM, [M], "men", [], { existing: true }),
  p("andropause", "Andropause ('male menopause')", HORM, [M], "men", [], { existing: true }),
  p("hormonal-imbalance-and-sexual-health", "Hormonal imbalance and sexual health", HORM, [M, W], "all", ["Hormonal imbalance", "Hormonal sexual dysfunction"]),
  p("chronic-pelvic-pain", "Chronic pelvic pain", PAIN, [M, W], "all", ["Chronic pelvic pain syndrome", "Chronic prostatitis/chronic pelvic pain syndrome"]),
  p("prostatitis", "Prostatitis", M, [REPRO, PAIN], "men", [], { restore: true }),
  p("enlarged-prostate", "Benign prostatic hyperplasia (enlarged prostate)", M, [REPRO], "men", ["Benign prostatic hyperplasia", "BPH"], { restore: true }),
  p("prostate-cancer", "Prostate cancer", M, [REPRO], "men", []),
  // ---- Women: arousal, lubrication, orgasm (SRS 4.2, 4.3)
  p("vaginal-dryness", "Vaginal dryness", W, [PAIN], "women", ["Inadequate vaginal lubrication", "Pain associated with inadequate lubrication", "Vaginal dryness and irritation"]),
  p("reduced-genital-sensitivity", "Reduced genital sensitivity", W, [PERF], "women", ["Reduced sexual sensation"]),
  p("female-orgasmic-disorder", "Female orgasmic disorder", W, [PERF], "women", ["Anorgasmia", "Delayed orgasm", "Difficulty reaching orgasm", "Reduced orgasm intensity", "Situational orgasm difficulties"]),
  p("painful-orgasm", "Painful orgasm", PAIN, [W, M], "all", ["Dysorgasmia"]),
  // ---- Women: pain and penetration (SRS 4.4, 5.3)
  p("vaginismus", "Vaginismus", W, [PAIN], "women", []),
  p("genito-pelvic-pain-penetration-disorder", "Genito-pelvic pain/penetration disorder", W, [PAIN], "women", ["GPPPD"]),
  p("dyspareunia", "Dyspareunia (pain during sex)", PAIN, [W], "all", ["Superficial vaginal pain", "Deep pain during intercourse", "Pain during sexual activity", "Genital pain", "Pain-associated sexual dysfunction"]),
  p("vulvodynia", "Vulvodynia", W, [PAIN], "women", ["Vestibulodynia"]),
  p("pelvic-floor-muscle-spasm", "Pelvic floor muscle spasm", PAIN, [W], "all", ["Hypertonic pelvic floor"]),
  p("vaginitis", "Vaginitis (vaginal inflammation)", W, [STI], "women", ["Vaginal inflammation", "Vaginal infections"]),
  // ---- Women: menstrual, hormonal, life stages (SRS 4.1, 4.5)
  p("premenstrual-changes-and-sexual-health", "Premenstrual changes and sexual discomfort", W, [HORM], "women", ["Premenstrual sexual discomfort"]),
  p("menopause-and-sexual-health", "Menopause and sexual health", W, [HORM, LIB], "women", ["Menopause-related sexual problems", "Reduced sexual desire during menopause", "Perimenopause-related sexual dysfunction"]),
  p("low-oestrogen", "Low oestrogen", HORM, [W], "women", ["Oestrogen-related disorders", "Low estrogen"]),
  p("premature-ovarian-insufficiency", "Premature ovarian insufficiency", FERT, [W, HORM], "women", ["Premature ovarian failure"]),
  p("postpartum-sexual-health", "Sex and intimacy after childbirth", W, [INT, LIB], "women", ["Postpartum sexual dysfunction", "Reduced sexual interest after childbirth", "Breastfeeding-associated sexual problems"]),
  // ---- Women: reproductive and genital (SRS 4.6)
  p("endometriosis", "Endometriosis", REPRO, [W, PAIN, FERT], "women", ["Endometriosis-associated sexual dysfunction"]),
  p("adenomyosis", "Adenomyosis", REPRO, [W, PAIN], "women", []),
  p("uterine-fibroids", "Uterine fibroids", REPRO, [W], "women", []),
  p("pelvic-inflammatory-disease", "Pelvic inflammatory disease (PID)", STI, [W, REPRO, FERT], "women", [], { emergency: true }),
  p("vulvovaginal-candidiasis", "Vaginal thrush (vulvovaginal candidiasis)", W, [STI], "women", ["Vaginal yeast infection", "Thrush"]),
  p("bacterial-vaginosis", "Bacterial vaginosis", W, [STI], "women", ["BV"]),
  p("cervicitis", "Cervicitis", W, [STI, REPRO], "women", []),
  p("vaginal-discharge", "Vaginal discharge changes", W, [STI], "women", ["Vaginal discharge disorders"]),
  p("pelvic-organ-prolapse", "Pelvic organ prolapse", REPRO, [W], "women", []),
  p("genitourinary-syndrome-of-menopause", "Genitourinary syndrome of menopause (vaginal atrophy)", W, [HORM, PAIN], "women", ["Vaginal atrophy", "Atrophic vaginitis"]),
  p("bartholins-cyst", "Bartholin's cyst", W, [REPRO], "women", ["Bartholin's abscess"]),
  p("vulvar-skin-conditions", "Vulvar skin conditions", W, [REPRO], "women", ["Vulvar skin disorders"]),
  p("lichen-sclerosus", "Lichen sclerosus", REPRO, [W, M], "all", []),
  // ---- Women: fertility (SRS 4.7)
  p("female-infertility", "Female infertility", FERT, [W], "women", []),
  p("ovulation-disorders", "Ovulation disorders", FERT, [W, HORM], "women", ["Anovulation"]),
  p("polycystic-ovary-syndrome", "Polycystic ovary syndrome (PCOS)", HORM, [W, FERT], "women", ["PCOS", "PCOS-associated sexual dysfunction"]),
  p("blocked-fallopian-tubes", "Blocked fallopian tubes", FERT, [W], "women", ["Fallopian tube blockage", "Tubal factor infertility"]),
  p("diminished-ovarian-reserve", "Diminished ovarian reserve", FERT, [W], "women", []),
  p("recurrent-pregnancy-loss", "Recurrent pregnancy loss", FERT, [W], "women", ["Recurrent miscarriage"]),
  p("unexplained-infertility", "Unexplained infertility", FERT, [W, M], "all", []),
  // ---- Shared: psychological, neurological, medicines, chronic disease (SRS 5.1, 5.4–5.6)
  p("depression-and-sexual-health", "Depression and sexual health", INT, [LIB, M, W], "all", ["Depression-associated sexual dysfunction"]),
  p("stress-and-sexual-health", "Stress and sexual health", INT, [LIB, M, W], "all", ["Stress-associated sexual dysfunction"]),
  p("trauma-and-sexual-difficulties", "Trauma and sexual difficulties", INT, [M, W], "all", ["Trauma-associated sexual difficulties"]),
  p("relationship-wellbeing", "Relationships and sexual wellbeing", INT, [M, W], "all", ["Relationship-associated sexual difficulties"], { existing: true }),
  p("thyroid-and-sexual-health", "Thyroid conditions and sexual health", HORM, [M, W], "all", ["Thyroid-related sexual dysfunction"]),
  p("nerve-damage-and-sexual-function", "Nerve damage and sexual function", PERF, [M, W], "all", ["Nerve damage-associated sexual dysfunction", "Neurological sexual dysfunction"]),
  p("spinal-cord-injury-and-sexual-health", "Spinal cord injury and sexual health", PERF, [M, W, FERT], "all", ["Spinal cord injury-associated sexual dysfunction"]),
  p("medication-induced-sexual-dysfunction", "Sexual side effects of medicines", PERF, [LIB, M, W], "all", ["Medication-induced sexual dysfunction"]),
  p("cardiovascular-disease-and-sexual-health", "Heart disease and sexual health", PERF, [M, W], "all", ["Cardiovascular disease-associated sexual dysfunction"]),
  p("chronic-illness-and-sexual-health", "Long-term illness and sexual health", INT, [M, W], "all", ["Chronic disease-associated sexual dysfunction"]),
  // ---- Wellbeing pages
  p("sexual-wellbeing", "Sexual wellbeing", INT, [M], "all", [], { existing: true }),
  p("sexual-wellness-education", "Sexual wellness education", INT, [M, W], "all", [], { existing: true }),
  p("sexual-confidence", "Low sexual confidence", INT, [PERF, M], "all", [], { existing: true }),
  // ---- Sexually transmitted infections (SRS §6)
  p("sexually-transmitted-infections", "Sexually transmitted infections (STIs): an overview", STI, [M, W], "all", ["STIs", "STDs", "Sexually transmitted diseases"], { existing: true, sti: true }),
  p("chlamydia", "Chlamydia", STI, [M, W], "all", [], { existing: true, sti: true }),
  p("gonorrhoea", "Gonorrhoea", STI, [M, W], "all", ["Gonorrhea"], { existing: true, sti: true }),
  p("syphilis", "Syphilis", STI, [M, W], "all", [], { existing: true, sti: true }),
  p("genital-herpes", "Genital herpes (HSV)", STI, [M, W], "all", ["Herpes simplex virus"], { existing: true, sti: true }),
  p("genital-warts", "Genital warts", STI, [M, W], "all", [], { existing: true, sti: true }),
  p("human-papillomavirus", "Human papillomavirus (HPV)", STI, [M, W], "all", ["HPV"], { sti: true }),
  p("hiv", "HIV", STI, [M, W], "all", ["Human immunodeficiency virus"], { sti: true }),
  p("trichomoniasis", "Trichomoniasis", STI, [M, W], "all", [], { sti: true }),
  p("hepatitis-b", "Hepatitis B", STI, [M, W], "all", [], { sti: true }),
  p("hepatitis-c", "Hepatitis C", STI, [M, W], "all", [], { sti: true }),
  p("mycoplasma-genitalium", "Mycoplasma genitalium", STI, [M, W], "all", [], { sti: true }),
  p("pubic-lice", "Pubic lice", STI, [M, W], "all", ["Crabs"], { sti: true }),
  p("scabies", "Scabies (including genital scabies)", STI, [M, W], "all", ["Genital scabies"], { sti: true }),
];

/**
 * Every condition name in the SRS (sections 3–6), in its order. The catalogue test checks that each one leads to
 * exactly one page (its title or one of its alternative names) and that no page is listed twice.
 */
export const SRS_CONDITION_NAMES: string[] = [
  // 3.1
  "Erectile Dysfunction (ED)", "Difficulty Getting an Erection", "Difficulty Maintaining an Erection", "Reduced Erection Hardness", "Morning Erection Problems",
  "Performance Anxiety", "Situational Erectile Dysfunction", "Priapism", "Painful Erection", "Erectile Dysfunction Associated with Diabetes",
  // 3.2
  "Premature Ejaculation", "Delayed Ejaculation", "Retrograde Ejaculation", "Anejaculation", "Painful Ejaculation", "Weak Ejaculation",
  "Reduced Semen Volume", "Ejaculatory Control Problems", "Haematospermia (Blood in Semen)",
  // 3.3
  "Low Sexual Desire", "Loss of Libido", "Absent Sexual Desire", "Compulsive Sexual Behaviour", "Sexual Aversion", "Age-Related Changes in Sexual Desire",
  // 3.4
  "Peyronie's Disease", "Phimosis", "Paraphimosis", "Balanitis", "Balanoposthitis", "Penile Pain", "Penile Inflammation", "Penile Skin Disorders",
  "Penile Discharge", "Genital Warts", "Genital Herpes", "Penile Infections",
  // 3.5
  "Testicular Pain", "Testicular Swelling", "Orchitis", "Epididymitis", "Varicocele", "Hydrocele", "Testicular Torsion", "Undescended Testicle",
  "Testicular Atrophy", "Testicular Lumps", "Testicular Cancer",
  // 3.6
  "Male Infertility", "Oligospermia", "Azoospermia", "Poor Sperm Motility", "Abnormal Sperm Morphology", "Low Testosterone", "Hormonal Imbalance",
  "Obstructive Infertility", "Fertility-Associated Sexual Dysfunction",
  // 3.7
  "Chronic Pelvic Pain Syndrome", "Prostatitis", "Benign Prostatic Hyperplasia", "Prostate Cancer", "Male Hypogonadism", "Hormonal Sexual Dysfunction",
  // 4.1
  "Low Sexual Desire", "Loss of Libido", "Absent Sexual Desire", "Female Sexual Interest/Arousal Disorder", "Reduced Sexual Interest After Childbirth",
  "Reduced Sexual Desire During Menopause", "Sexual Aversion", "Difficulty Experiencing Sexual Excitement", "Reduced Sexual Satisfaction",
  "Hormone-Related Changes in Sexual Desire",
  // 4.2
  "Female Sexual Arousal Disorder", "Vaginal Dryness", "Inadequate Vaginal Lubrication", "Difficulty Becoming Sexually Aroused", "Reduced Genital Sensitivity",
  "Reduced Sexual Sensation", "Pain Associated with Inadequate Lubrication",
  // 4.3
  "Female Orgasmic Disorder", "Anorgasmia", "Delayed Orgasm", "Difficulty Reaching Orgasm", "Reduced Orgasm Intensity", "Painful Orgasm", "Situational Orgasm Difficulties",
  // 4.4
  "Vaginismus", "Genito-Pelvic Pain/Penetration Disorder", "Dyspareunia", "Superficial Vaginal Pain", "Deep Pain During Intercourse", "Vulvodynia",
  "Vestibulodynia", "Pelvic Floor Muscle Spasm", "Vaginal Dryness and Irritation", "Vaginal Inflammation",
  // 4.5
  "Premenstrual Sexual Discomfort", "PCOS-Associated Sexual Dysfunction", "Endometriosis-Associated Sexual Dysfunction", "Menopause-Related Sexual Problems",
  "Perimenopause-Related Sexual Dysfunction", "Hormonal Imbalance", "Low Oestrogen", "Premature Ovarian Insufficiency", "Postpartum Sexual Dysfunction",
  "Breastfeeding-Associated Sexual Problems",
  // 4.6
  "Endometriosis", "Adenomyosis", "Uterine Fibroids", "Pelvic Inflammatory Disease", "Vaginal Infections", "Vulvovaginal Candidiasis", "Bacterial Vaginosis",
  "Genital Herpes", "Genital Warts", "Cervicitis", "Vaginal Discharge Disorders", "Pelvic Organ Prolapse", "Vaginal Atrophy",
  "Genitourinary Syndrome of Menopause", "Bartholin's Cyst", "Vulvar Skin Disorders", "Lichen Sclerosus",
  // 4.7
  "Female Infertility", "Ovulation Disorders", "Polycystic Ovary Syndrome (PCOS)", "Fallopian Tube Blockage", "Diminished Ovarian Reserve",
  "Premature Ovarian Insufficiency", "Recurrent Pregnancy Loss", "Unexplained Infertility", "Fertility-Related Sexual Difficulties",
  // 5.1
  "Performance Anxiety", "Depression-Associated Sexual Dysfunction", "Stress-Associated Sexual Dysfunction", "Trauma-Associated Sexual Difficulties",
  "Sexual Aversion", "Relationship-Associated Sexual Difficulties",
  // 5.2
  "Low Libido", "Sexual Desire Disorders", "Reduced Sexual Satisfaction", "Sexual Interest Disorders",
  // 5.3
  "Genital Pain", "Pain During Sexual Activity", "Chronic Pelvic Pain", "Pain-Associated Sexual Dysfunction",
  // 5.4
  "Hormonal Imbalance", "Thyroid-Related Sexual Dysfunction", "Testosterone-Related Disorders", "Oestrogen-Related Disorders",
  // 5.5
  "Nerve Damage-Associated Sexual Dysfunction", "Neurological Sexual Dysfunction", "Spinal Cord Injury-Associated Sexual Dysfunction",
  // 5.6
  "Medication-Induced Sexual Dysfunction", "Diabetes-Associated Sexual Dysfunction", "Cardiovascular Disease-Associated Sexual Dysfunction",
  "Chronic Disease-Associated Sexual Dysfunction", "Age-Associated Sexual Changes",
  // 6
  "Chlamydia", "Gonorrhoea", "Syphilis", "Genital Herpes (HSV)", "Human Papillomavirus (HPV)", "HIV", "Trichomoniasis", "Hepatitis B", "Hepatitis C",
  "Mycoplasma genitalium", "Pubic Lice", "Genital Scabies",
];

/** Lower-case words only, so "Peyronie's Disease" and "Peyronie's disease (curved penis)" compare by their words. */
export const nameKey = (s: string) => s.toLowerCase().replace(/[’']/g, "'").replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9']+/g, " ").trim();

/** Which page an SRS name leads to: a page whose title (without brackets), bracketed name, or an alternative name matches. */
export function pageForName(name: string, pages: ShPage[] = SH_PAGES): ShPage[] {
  const k = nameKey(name);
  const inner = (name.match(/\(([^)]*)\)/)?.[1] ?? "");
  const keys = new Set([k, nameKey(inner)].filter(Boolean));
  return pages.filter((pg) => {
    const names = [pg.title, pg.title.match(/\(([^)]*)\)/)?.[1] ?? "", ...pg.aliases].map(nameKey).filter(Boolean);
    return names.some((n) => keys.has(n));
  });
}
