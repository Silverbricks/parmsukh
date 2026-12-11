// Men's Health – English seed content: the 30 Men's Health FAQs.
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedFaq, MensHealthCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, remedy promotion or guaranteed results. Awaiting qualified medical review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nhsEd: "Erection problems (erectile dysfunction) – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/erection-problems-erectile-dysfunction/",
  hdEd: "Erectile dysfunction – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/male-health/erectile-dysfunction",
  niddkEd: "Erectile dysfunction – National Institute of Diabetes and Digestive and Kidney Diseases (NIH), accessed 2026. https://www.niddk.nih.gov/health-information/urologic-diseases/erectile-dysfunction",
  niddkEdCauses: "Symptoms and causes of erectile dysfunction – National Institute of Diabetes and Digestive and Kidney Diseases (NIH), accessed 2026. https://www.niddk.nih.gov/health-information/urologic-diseases/erectile-dysfunction/symptoms-causes",
  hmEd: "Erectile dysfunction – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/erectile-dysfunction",
  fdaTainted: "Sexual enhancement and energy product notifications (hidden ingredients) – US Food and Drug Administration, accessed 2026. https://www.fda.gov/drugs/medication-health-fraud-notifications/sexual-enhancement-and-energy-product-notifications",
  tgaAlerts: "Safety alerts – Therapeutic Goods Administration (Australia), accessed 2026. https://www.tga.gov.au/safety/safety-monitoring-and-information/safety-alerts",
  nhsEjac: "Ejaculation problems – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/ejaculation-problems/",
  hdPe: "Premature ejaculation – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/male-health/premature-ejaculation",
  nhsInfertility: "Infertility – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/infertility/",
  nhsLowSperm: "Low sperm count – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/low-sperm-count/",
  whoInfertility: "Infertility (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/infertility",
  hmInfertility: "Male infertility – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/infertility",
  hdTesticularCancer: "Testicular cancer – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/cancer/testicular-cancer",
  nhsTesticularCancer: "Testicular cancer – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/testicular-cancer/",
  nhsTesticlePain: "Testicle pain – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/testicle-pain/",
  hdTorsion: "Testicular torsion – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/male-health/testicular-torsion",
  nhsSti: "Sexually transmitted infections (STIs) – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/sexually-transmitted-infections-stis/",
  hdSti: "Sexually transmitted infections (STI) – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/sexually-transmitted-infections-sti",
  whoSti: "Sexually transmitted infections (STIs) (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)",
  nhsSexualHealthServices: "Sexual health services – NHS (UK), accessed 2026. https://www.nhs.uk/nhs-services/sexual-health-services/",
  nhsChlamydia: "Chlamydia – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/chlamydia/",
  hmLowT: "Low testosterone (androgen deficiency) – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/low-testosterone",
  hdTestosterone: "Testosterone – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/anatomy/hormones/testosterone",
  nhsMaleMenopause: "The 'male menopause' – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/male-menopause/",
  hdFrequentUrination: "Frequent urination (nocturia) – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/symptoms/frequent-urination",
  nhsEnlargedProstate: "Enlarged prostate – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/enlarged-prostate/",
  niddkRetention: "Urinary retention – National Institute of Diabetes and Digestive and Kidney Diseases (NIH), accessed 2026. https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-retention",
  hdRetention: "Urinary retention – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/symptoms/urinary-retention",
  hmEnlargedProstate: "Enlarged prostate (BPH) – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/enlarged-prostate",
  nhsBloodInUrine: "Blood in urine – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/blood-in-urine/",
  nccihAyurveda: "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (NIH), accessed 2026. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  nccihHomeopathy: "Homeopathy – National Center for Complementary and Integrative Health (NIH), accessed 2026. https://www.nccih.nih.gov/health/homeopathy",
  hdChestPain: "Chest pain – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/symptoms/aches-and-pains/chest-pain",
  hdMensMental: "Men's mental health – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthcare-and-services/mental-health/mens-mental-health",
  teleManas: "Tele-MANAS (14416) – Ministry of Health and Family Welfare, Government of India, accessed 2026. https://telemanas.mohfw.gov.in/",
  lifeline: "Lifeline Australia (13 11 14) – Lifeline, accessed 2026. https://www.lifeline.org.au/",
  whoDepression: "Depressive disorder (depression) (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/depression",
  hmMental: "Mental health – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/mental-health",
  nhsStress: "Stress – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/stress/",
  whoActivity: "Physical activity (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  whoCvd: "Cardiovascular diseases (CVDs) (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)",
  nhsHealthCheck: "NHS Health Check – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/nhs-health-check/",
};

const refs = (...lines: string[]) => lines.join("\n");

const CRISIS = "If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).";

export const MENS_FAQS: SeedFaq<MensHealthCategorySlug>[] = [
  // ---- Sexual health
  {
    sort: 1, category: "mh-sexual", question: "Is erectile dysfunction (ED) common?", article: "erectile-dysfunction",
    answer: `Yes. Most men have trouble getting or keeping an erection now and then, often because of tiredness, stress or alcohol, and this is usually nothing to worry about. When it keeps happening, it is called erectile dysfunction, and it becomes more common with age. ED is a common medical problem that doctors see every day, and it can often be treated. Because it can sometimes be an early sign of heart disease or diabetes, it is worth seeing a doctor if it keeps happening.`,
    references: refs(R.nhsEd, R.niddkEd),
  },
  {
    sort: 2, category: "mh-sexual", question: "Can stress cause erection problems?", article: "performance-anxiety",
    answer: `Yes. Stress, anxiety, low mood, relationship worries and worry about sexual performance can all make it harder to get or keep an erection. Physical causes such as high blood pressure, diabetes, some medicines, smoking and alcohol can also play a part, and often there is more than one cause. A doctor can help work out what is going on, and talking therapies or sex therapy can help when stress or anxiety is involved. See also [stress and anxiety in men](/mens-health/stress-and-anxiety-in-men).`,
    references: refs(R.nhsEd, R.niddkEdCauses),
  },
  {
    sort: 3, category: "mh-sexual", question: "Are sexual-performance pills sold online safe?", article: "erectile-dysfunction",
    answer: `Often they are not. Regulators such as the US FDA and Australia's TGA have repeatedly found "natural", "herbal" or "male performance" products that contain hidden prescription medicines or other undeclared ingredients. These can be dangerous, especially for people who take heart medicines such as nitrates, because the combination can cause a sudden, severe drop in blood pressure. Medicines for erection problems should only be prescribed by a doctor after an assessment of whether they are safe for you.`,
    references: refs(R.fdaTainted, R.tgaAlerts),
  },
  {
    sort: 4, category: "mh-sexual", question: "Is premature ejaculation treatable?", article: "premature-ejaculation",
    answer: `Yes. Premature ejaculation is one of the most common sexual concerns in men, and occasional episodes are normal. When it keeps happening and causes distress, a doctor can talk it through confidentially, look for causes and suggest options. These may include behavioural techniques, counselling or sex therapy, and sometimes medicines prescribed by a doctor after assessment.`,
    references: refs(R.nhsEjac, R.hdPe),
  },
  // ---- Reproductive health & fertility
  {
    sort: 5, category: "mh-reproductive", question: "How is male fertility tested?", article: "male-infertility",
    answer: `The main test is a **semen analysis**, which checks the number of sperm, how well they move and their shape. If the first result shows a possible problem, the test is usually repeated after about 3 months, because sperm results can vary. A doctor may also ask about your health, medicines and lifestyle, examine the testicles and order blood tests for hormones. Infertility is a shared concern for a couple, so both partners are usually assessed.`,
    references: refs(R.nhsLowSperm, R.nhsInfertility),
  },
  {
    sort: 6, category: "mh-reproductive", question: "Can lifestyle affect sperm?", article: "low-sperm-count",
    answer: `Yes, it can. Smoking, drinking a lot of alcohol, recreational drugs, being overweight and keeping the testicles too warm have all been linked with poorer sperm. Some medicines and anabolic steroids can also lower sperm production. Healthy habits may help, but they do not replace a fertility assessment if you have been trying for a baby for a year without success.`,
    references: refs(R.nhsLowSperm, R.hmInfertility),
  },
  {
    sort: 7, category: "mh-reproductive", question: "Is a testicular lump always cancer?", article: "testicular-lumps-and-swelling",
    answer: `No. Most lumps in the testicles are not cancer. They can be caused by things like fluid collections or swollen veins. However, any new lump, swelling or change in a testicle should be checked by a doctor promptly. It is not usually an emergency, but don't wait, because testicular cancer is very treatable when it is found early.`,
    references: refs(R.hdTesticularCancer, R.nhsTesticularCancer),
  },
  {
    sort: 8, category: "mh-reproductive", question: "What should I do about sudden pain in a testicle?", article: "testicular-pain",
    answer: `Sudden, severe pain or swelling in a testicle can be **testicular torsion**, where the testicle twists and loses its blood supply. This is an emergency: surgery within hours can save the testicle. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department straight away. Do not wait to see if it settles.`,
    references: refs(R.nhsTesticlePain, R.hdTorsion),
  },
  // ---- Penis & genital health
  {
    sort: 9, category: "mh-genital", question: "How do I know if I have an STI?", article: "sexually-transmitted-infections",
    answer: `Some sexually transmitted infections (STIs) cause signs such as unusual discharge, pain when urinating, sores, blisters, lumps or itching around the genitals or anus. But many STIs cause no signs at all, so you cannot tell by looking or by how you feel. The only way to know is to get tested. If you are worried, see a doctor or a sexual health clinic; any infection found can be treated by a doctor, and sexual partners may need testing too.`,
    references: refs(R.nhsSti, R.hdSti),
  },
  {
    sort: 10, category: "mh-genital", question: "Are STI tests confidential?", article: "sexually-transmitted-infections",
    answer: `Yes. Sexual health clinics and doctors keep STI testing and results confidential. In India, government STI clinics in many hospitals offer free, private testing; in Australia and the UK, sexual health clinics provide free and confidential STI testing. Staff are used to these questions and will not judge you.`,
    references: refs(R.nhsSexualHealthServices, R.hdSti),
  },
  {
    sort: 11, category: "mh-genital", question: "Can you have an STI without symptoms?", article: "chlamydia",
    answer: `Yes. Many STIs, including chlamydia, often cause no symptoms. This means a person can have an infection without knowing it and pass it on to a partner. Regular testing is the only way to know, especially after a new partner or unprotected sex. Untreated infections can cause long-term problems, including fertility problems, so testing is worthwhile.`,
    references: refs(R.nhsSti, R.nhsChlamydia),
  },
  {
    sort: 12, category: "mh-genital", question: "Can natural or home remedies treat an STI?", article: "sexually-transmitted-infections",
    answer: `No. STIs need proper testing and medical treatment, often antibiotics or antiviral medicines prescribed by a doctor. Natural approaches cannot treat them, and delaying treatment can lead to complications and to passing the infection on. Sexual partners may also need testing and treatment. Avoid sex until a doctor says the infection has cleared.`,
    references: refs(R.whoSti, R.nhsSti),
  },
  // ---- Testosterone & hormones
  {
    sort: 13, category: "mh-hormones", question: "What is low testosterone?", article: "low-testosterone",
    answer: `Testosterone is the main male sex hormone. Low testosterone (also called androgen deficiency or hypogonadism) is when the body does not make enough of it, often because of a problem with the testicles or the pituitary gland. People with it may notice low sex drive, erection problems, tiredness, low mood or loss of muscle and body hair, but these signs have many other causes too. It can only be confirmed with blood tests, usually taken in the morning, and an assessment by a doctor.`,
    references: refs(R.hmLowT, R.hdTestosterone),
  },
  {
    sort: 14, category: "mh-hormones", question: "Should I take testosterone boosters?", article: "testosterone-deficiency-symptoms",
    answer: `It is best not to buy "testosterone boosters" or testosterone online. Products sold for "male energy" or performance have been found by regulators to contain hidden medicines, and there is little good evidence that supplements raise testosterone in a useful way. Testosterone therapy is a prescription treatment that needs blood tests and medical monitoring. It is not a fertility treatment, as it can lower sperm production. If you are worried about your hormones, see a doctor.`,
    references: refs(R.hmLowT, R.fdaTainted),
  },
  {
    sort: 15, category: "mh-hormones", question: "Is \"male menopause\" real?", article: "andropause",
    answer: `Not in the way the name suggests. Unlike the menopause in women, testosterone does not suddenly drop in midlife; levels usually fall only slowly and gradually with age. The NHS calls "male menopause" (or andropause) a misleading term. Symptoms often blamed on it, such as low mood, tiredness or low sex drive, are more often linked with stress, sleep, weight, alcohol or health problems, and a small number of men have true low testosterone (late-onset hypogonadism) that a doctor can test for.`,
    references: refs(R.nhsMaleMenopause, R.hmLowT),
  },
  {
    sort: 16, category: "mh-hormones", question: "Does feeling tired all the time mean low testosterone?", article: "low-energy-and-vitality",
    answer: `Not necessarily. Tiredness and low energy have many common causes, including poor sleep, stress, low mood, weight gain, alcohol, anaemia, thyroid problems and diabetes. Low testosterone is only one possibility. A doctor can ask about your symptoms and arrange the right blood tests rather than guessing. See also [fatigue and weakness](/mens-health/fatigue-and-weakness).`,
    references: refs(R.hmLowT, R.hdTestosterone),
  },
  // ---- Prostate & urinary health
  {
    sort: 17, category: "mh-prostate-urinary", question: "Why do I wake up at night to urinate?", article: "frequent-urination",
    answer: `Needing to urinate more than once at night is called **nocturia**. It is common, especially with age, and can be linked to drinking late in the evening, caffeine or alcohol, some medicines, an enlarged prostate, urinary infections, diabetes or other health conditions. A doctor can help find the cause, so it is worth mentioning, especially if it is new, getting worse or affecting your sleep.`,
    references: refs(R.hdFrequentUrination, R.nhsEnlargedProstate),
  },
  {
    sort: 18, category: "mh-prostate-urinary", question: "When is not being able to pass urine an emergency?", article: "difficulty-passing-urine",
    answer: `If you suddenly cannot pass urine at all, especially with a painful, swollen lower tummy, this is **acute urinary retention** and needs urgent same-day medical care. Go to an emergency department, or call 112 in India, 000 in Australia, or your local emergency number if you are very unwell. A slow stream, straining or a feeling that the bladder is not empty are less urgent, but you should still see a doctor about them.`,
    references: refs(R.niddkRetention, R.hdRetention),
  },
  {
    sort: 19, category: "mh-prostate-urinary", question: "Is blood in the urine serious?", article: "blood-in-urine",
    answer: `It always needs checking by a doctor. Blood in urine can be caused by things like a urinary infection, kidney stones or an enlarged prostate, but sometimes it is a sign of a more serious condition such as cancer of the bladder or kidney. It is not usually an emergency, but don't wait: see a doctor promptly, even if it happens only once and there is no pain.`,
    references: refs(R.nhsBloodInUrine),
  },
  {
    sort: 20, category: "mh-prostate-urinary", question: "Does an enlarged prostate mean prostate cancer?", article: "enlarged-prostate",
    answer: `No. An enlarged prostate (benign prostatic hyperplasia, BPH) is a common, non-cancerous condition as men get older. It can cause a weak flow, difficulty starting, needing to go often or getting up at night to urinate. Because these signs can overlap with other conditions, a doctor should check them and can discuss whether any tests are needed.`,
    references: refs(R.nhsEnlargedProstate, R.hmEnlargedProstate),
  },
  // ---- General men's health
  {
    sort: 21, category: "mh-general", question: "Does Ayurveda or Homoeopathy treat erectile dysfunction or infertility?", article: "erectile-dysfunction",
    answer: `There is no reliable scientific evidence that Ayurveda or Homoeopathy treats erectile dysfunction or male infertility. Ayurveda has a long tradition of caring for vitality and reproduction, but most studies are small or poorly designed, and some Ayurvedic preparations have been found to contain harmful amounts of metals such as lead or mercury. The US National Center for Complementary and Integrative Health reports little evidence that Homoeopathy works for any specific health condition. These problems can have medical causes that need assessment, so please see a doctor first and do not delay medical care.`,
    references: refs(R.nccihAyurveda, R.nccihHomeopathy),
  },
  {
    sort: 22, category: "mh-general", question: "Is my private enquiry to PARMSUKH confidential?",
    answer: `PARMSUKH treats private enquiries with care. You can choose to hide your name from the practitioner view, access by staff is limited to the people who need it, and that access is logged. Staff responsible for handling enquiries can still see who the account holder is, so they can contact you. Hiding your name is not the same as being anonymous; if you need to stay anonymous, a free confidential sexual health clinic may suit you better. Read more on [private help](/mens-health/private-help).`,
    references: refs(R.nhsSexualHealthServices),
  },
  {
    sort: 23, category: "mh-general", question: "When should I see a doctor urgently?", article: "testicular-pain",
    answer: `Call 112 in India, 000 in Australia, or your local emergency number for chest pain or severe breathlessness, sudden severe pain or swelling in a testicle, an erection lasting 4 hours or more, or a severe genital injury. Being unable to pass urine needs urgent same-day care. A new testicular lump or blood in the urine is not usually an emergency, but see a doctor promptly.`,
    references: refs(R.nhsTesticlePain, R.hdChestPain),
  },
  {
    sort: 24, category: "mh-general", question: "Can diabetes or heart problems affect erections?", article: "diabetes-and-sexual-health",
    answer: `Yes. Erections depend on healthy blood vessels and nerves, so conditions such as diabetes, high blood pressure, high cholesterol and heart disease can all contribute to erection problems. ED can sometimes be an early warning sign of these conditions. Telling a doctor about erection problems can help pick up and manage them early.`,
    references: refs(R.niddkEdCauses, R.nhsEd),
  },
  // ---- Mental wellness
  {
    sort: 25, category: "mh-mental", question: "How can men look after their mental health?", article: "stress-management-for-men",
    answer: `Stay connected with people you trust, keep active, sleep regularly, limit alcohol and make time for things you enjoy. Talking about how you feel is a strength, not a weakness, and a doctor, counsellor or helpline can help if you are struggling. In India, Tele-MANAS (14416) offers free mental health support.` + " " + CRISIS,
    references: refs(R.hdMensMental, R.teleManas),
  },
  {
    sort: 26, category: "mh-mental", question: "Can depression look different in men?", article: "depression-in-men",
    answer: `It can. As well as sadness, men with depression may notice irritability, anger, tiredness, losing interest in things, poor sleep, drinking more or taking risks. Many men delay getting help, but depression is common and treatable with support such as talking therapies and, where needed, treatment from a doctor.` + " " + CRISIS,
    references: refs(R.whoDepression, R.hmMental),
  },
  {
    sort: 27, category: "mh-mental", question: "Can stress affect my physical health?", article: "stress-and-anxiety-in-men",
    answer: `Yes. Long-term stress can cause headaches, muscle tension, poor sleep, stomach problems, tiredness and lower sex drive, and it can make it harder to keep healthy habits. Regular activity, rest, talking to someone and breaking problems into smaller steps can help. If stress is affecting your daily life, see a doctor or counsellor.` + " " + CRISIS,
    references: refs(R.nhsStress, R.hdMensMental),
  },
  // ---- Lifestyle & fitness
  {
    sort: 28, category: "mh-lifestyle", question: "Can exercise help sexual health?", article: "exercise-and-fitness-for-men",
    answer: `Regular physical activity helps the heart, blood vessels, weight, mood and sleep, all of which support healthy erections and overall sexual health. Losing excess weight and being more active are among the lifestyle changes doctors suggest for erection problems. Start gently and build up, and check with a doctor first if you have a heart condition or other health problem.`,
    references: refs(R.nhsEd, R.whoActivity),
  },
  {
    sort: 29, category: "mh-lifestyle", question: "Do smoking and alcohol affect sexual health and fertility?", article: "smoking-and-substance-use-support",
    answer: `Yes. Smoking damages blood vessels and is linked with erection problems and poorer sperm. Drinking too much alcohol can affect erections and sperm, and recreational drugs and anabolic steroids can harm fertility too. Cutting down or stopping can help, and free support services are available. See [smoking and substance use support](/mens-health/smoking-and-substance-use-support).`,
    references: refs(R.nhsEd, R.nhsLowSperm),
  },
  {
    sort: 30, category: "mh-lifestyle", question: "What regular health checks should men have?", article: "healthy-ageing-for-men",
    answer: `There is no single schedule for everyone. Depending on age, family history and health, checks may include blood pressure, weight and waist, blood sugar, cholesterol, and cancer screening that is offered where you live. Many common conditions, such as high blood pressure and diabetes, cause no symptoms at first. Ask your doctor which checks are right for you and how often.`,
    references: refs(R.nhsHealthCheck, R.whoCvd),
  },
];
