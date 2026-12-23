import type { LibraryDraft } from "./library-content";

const S = {
  nhsStones: "NHS – Kidney stones – https://www.nhs.uk/conditions/kidney-stones/",
  hdStones: "healthdirect Australia – Kidney stones: treatment, symptoms and diagnosis – https://www.healthdirect.gov.au/kidney-stones",
  niddkStones: "NIDDK, US National Institutes of Health – Kidney stones – https://www.niddk.nih.gov/health-information/urologic-diseases/kidney-stones",
  niddkStoneDiet: "NIDDK, US National Institutes of Health – Eating, diet and nutrition for kidney stones – https://www.niddk.nih.gov/health-information/urologic-diseases/kidney-stones/eating-diet-nutrition",
  mlpStones: "MedlinePlus, US National Library of Medicine – Kidney stones – https://medlineplus.gov/kidneystones.html",
  nhsUti: "NHS – Urinary tract infections (UTIs) – https://www.nhs.uk/conditions/urinary-tract-infections-utis/",
  nhsKidneyInf: "NHS – Kidney infection – https://www.nhs.uk/conditions/kidney-infection/",
  nccihCranberry: "NCCIH, US National Institutes of Health – Cranberry: usefulness and safety – https://www.nccih.nih.gov/health/cranberry",
  cochraneCranberry: "Cochrane – Cranberries for preventing urinary tract infections – https://www.cochrane.org/CD001321",
  nhsIncont: "NHS – Urinary incontinence – https://www.nhs.uk/conditions/urinary-incontinence/",
  mlpIncont: "MedlinePlus, US National Library of Medicine – Urinary incontinence – https://medlineplus.gov/urinaryincontinence.html",
  hdIncont: "healthdirect Australia – Urinary incontinence – https://www.healthdirect.gov.au/urinary-incontinence",
  niddkBladder: "NIDDK, US National Institutes of Health – Bladder control problems (urinary incontinence) – https://www.niddk.nih.gov/health-information/urologic-diseases/bladder-control-problems",
  mlpUrge: "MedlinePlus, US National Library of Medicine – Urge incontinence – https://medlineplus.gov/ency/article/001270.htm",
  nhsBps: "NHS – Bladder pain syndrome (interstitial cystitis) – https://www.nhs.uk/conditions/interstitial-cystitis/",
  mlpDysuria: "MedlinePlus, US National Library of Medicine – Painful urination – https://medlineplus.gov/ency/article/003145.htm",
  nhsSti: "NHS – Sexually transmitted infections (STIs) – https://www.nhs.uk/conditions/sexually-transmitted-infections-stis/",
  nhsCkd: "NHS – Chronic kidney disease – https://www.nhs.uk/conditions/kidney-disease/",
  hdCkd: "healthdirect Australia – Chronic kidney disease (CKD): stages, symptoms and treatment – https://www.healthdirect.gov.au/chronic-kidney-disease",
  niddkCkd: "NIDDK, US National Institutes of Health – Chronic kidney disease (CKD) – https://www.niddk.nih.gov/health-information/kidney-disease/chronic-kidney-disease-ckd",
  niddkCkdManage: "NIDDK, US National Institutes of Health – Managing chronic kidney disease – https://www.niddk.nih.gov/health-information/kidney-disease/chronic-kidney-disease-ckd/managing",
  niddkCkdDiet: "NIDDK, US National Institutes of Health – Healthy eating for adults with chronic kidney disease – https://www.niddk.nih.gov/health-information/kidney-disease/chronic-kidney-disease-ckd/healthy-eating-adults-chronic-kidney-disease",
  niddkRetention: "NIDDK, US National Institutes of Health – Urinary retention – https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-retention",
  hdRetention: "healthdirect Australia – Urinary retention – https://www.healthdirect.gov.au/urinary-retention",
  nhsProstate: "NHS – Enlarged prostate – https://www.nhs.uk/conditions/prostate-enlargement/",
  nccihSawPalmetto: "NCCIH, US National Institutes of Health – Saw palmetto: usefulness and safety – https://www.nccih.nih.gov/health/saw-palmetto",
  nccihHomeo: "NCCIH, US National Institutes of Health – Homeopathy: what you need to know – https://www.nccih.nih.gov/health/homeopathy",
  nccihAyur: "NCCIH, US National Institutes of Health – Ayurvedic medicine: in depth – https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
};

const para = (...p: string[]) => p.join("\n\n");
const qa = (...lines: string[]) => lines.join("\n");

const HOMOEO_EVIDENCE =
  "Reliable reviews, including those by NCCIH (US), the NHMRC (Australia, 2015) and the UK House of Commons Science and Technology Committee, found no good-quality evidence that homoeopathy works better than placebo for any health condition.";
const AYUR_SAFETY =
  "Safety: some Ayurvedic products have been found to contain lead, mercury or arsenic at harmful levels (NCCIH; Saper and colleagues, JAMA 2004 and 2008), and herbs can interact with prescribed medicines. Use only products from a reputable source, tell your doctor and pharmacist about everything you take, and never present a herbal product as a substitute for medical assessment.";

/** Kidney and urinary health: drafted 2026-12-23 for clinical review. Sources checked by the drafter. Nothing here is published until approved. */
export const LIBRARY_KIDNEY_URINARY: LibraryDraft[] = [
  // ------------------------------------------------------------------ kidney stones
  {
    slug: "kidney-stones",
    summary:
      "Kidney stones are hard, pebble-like lumps that form in the kidneys when minerals and salts in the urine crystallise. Small stones often pass on their own, but a stone that blocks the flow of urine can cause severe pain, infection and kidney damage. Treatment depends on the stone's size, its location and its type, and a stone that is causing a blockage must not be left untreated.",
    causes:
      "Stones form when urine contains more of certain substances (such as calcium, oxalate, uric acid or cystine) than it can keep dissolved. Common contributors are not drinking enough fluid, a diet high in salt or animal protein, obesity, some bowel conditions and surgery, gout, repeated urinary infections (which can cause struvite stones), some medicines, and inherited conditions such as cystinuria. Most stones are calcium-based; others are uric acid, struvite or cystine stones.",
    symptoms:
      "Small stones may cause no symptoms. A stone moving down the ureter (the tube from kidney to bladder) can cause renal colic: sudden, severe pain in the side or back, below the ribs, that may spread to the lower tummy or groin and comes in waves. Other signs include feeling restless, nausea or vomiting, blood in the urine (pink, red or brown), needing to pass urine often or urgently, and pain when passing urine. Fever or shivering alongside stone pain suggests infection behind a blocked kidney.",
    riskFactors:
      "Stones are more likely in people who have had a stone before, have a family history, live in hot climates or work in hot conditions (common in much of India), drink little fluid, are overweight, have diabetes, gout, high blood pressure or inflammatory bowel disease, have had weight-loss surgery, or take certain medicines or high-dose supplements.",
    diagnosis:
      "A doctor asks about the pain and checks urine for blood and infection. Blood tests look at kidney function, calcium and uric acid. Imaging confirms the stone, its size and its location: a low-dose CT scan is commonly used, and ultrasound is often used in pregnancy and children. If a stone is passed or removed, it can be sent to a laboratory to find its type, which guides prevention. People with repeat stones may have urine collected over a full day to look for the cause.",
    conventionalCare:
      "Treatment depends on the stone's size, location and type, and on whether it is causing a blockage or infection, so a doctor decides. Many small stones pass on their own with pain relief (often anti-inflammatory painkillers when kidney function allows) and fluids; some people are given an alpha-blocker medicine to help a stone in the ureter pass. Stones that are large, do not pass or cause repeated pain may be treated with shock wave lithotripsy, ureteroscopy with laser fragmentation, or percutaneous nephrolithotomy (keyhole surgery through the back) for large kidney stones. A blocked kidney with infection is an emergency and is drained urgently with a stent or a nephrostomy tube. To prevent new stones, doctors may prescribe medicines matched to the stone type, such as thiazide diuretics, citrate treatment or allopurinol. Natural approaches never take the place of this care, and stopping prescribed medicine can be dangerous.",
    selfCare:
      "While waiting for a small stone to pass, follow the treating doctor's advice on fluids and pain relief, keep active if comfortable, and use a strainer if asked so the stone can be tested. Seek urgent help at once for fever, uncontrolled pain, vomiting or being unable to pass urine. For prevention, drinking enough fluid to keep urine pale is the single most important step for most people, but the right amount must be agreed with a doctor, especially for anyone with heart failure or kidney disease who may have a fluid limit. Do not start high-dose vitamin C or calcium supplements without advice.",
    prevention:
      "Prevention depends on stone type, so it is worth asking which type was found. General measures include enough fluid (mainly water) spread through the day, less salt and fewer processed foods, moderate amounts of animal protein, a healthy weight, and getting calcium from food rather than cutting it out. People with calcium oxalate stones may be advised to limit very high-oxalate foods; people with uric acid stones may be advised to reduce animal protein. Anyone who has had stones should have a personalised plan from their doctor or dietitian.",
    premiumGuide: para(
      "Types: about four in five stones contain calcium, usually calcium oxalate. Uric acid stones are linked with gout, high animal-protein diets, obesity and diabetes. Struvite stones form after certain urinary infections and can grow large quickly. Cystine stones come from a rare inherited condition. Knowing the type matters, because the advice for one type can be wrong for another.",
      "The usual course: many small stones pass within days to a few weeks. Larger stones, or stones stuck in the ureter, may need a procedure. A stone that blocks the flow of urine must not be left untreated: a blocked kidney can become infected (a medical emergency that can lead to sepsis) and long-standing blockage can permanently damage the kidney, even if the pain settles. Pain going away does not always mean the stone has passed, so follow-up imaging may be needed.",
      "Urgent signs: go to an emergency department at once for fever or chills with stone pain, severe pain that pain relief does not control, repeated vomiting so fluids cannot be kept down, or being unable to pass urine. People with a single kidney, a kidney transplant, or who are pregnant need especially prompt review.",
      "Living with it: after a first stone, around half of people have another within some years. Prevention plans work best when they are based on the stone analysis and urine tests. Keep a water bottle to hand in hot weather and at work, and drink more when sweating heavily, unless a doctor has set a fluid limit.",
      "Diet: general principles are plenty of fluid, less salt, moderate animal protein, enough calcium from food, and plenty of vegetables and fruit. Beyond that, diet must be personalised to the stone type and to other health conditions. For example, cutting out dairy can increase calcium oxalate stones in some people, while some high-oxalate foods (such as spinach, nuts and wheat bran) may need limiting for others. People with chronic kidney disease or heart failure may have fluid or potassium limits that override general advice.",
      "Questions to ask a practitioner: What type of stone was it, and how was that found? Is the stone still there, and is it blocking the kidney? What size is it and is it likely to pass? What warning signs mean I should come straight back? How much should I drink each day, given my other conditions? Which foods should I limit for my stone type? Do I need preventive medicine or urine tests? Is any herbal product I am considering safe with my medicines and kidney function?",
    ),
    naturalApproaches:
      "Natural approaches can support prevention (fluids, diet and weight) but cannot be relied on to remove a stone, and they never take the place of medical assessment. A stone that is blocking the kidney needs medical treatment. Traditional remedies promoted as 'stone dissolving' have not been shown to dissolve stones in good-quality trials.",
    homoeopathyInfo:
      "Homoeopaths traditionally choose an individualised remedy based on the whole person and the pattern of symptoms, rather than treating the stone itself. " +
      HOMOEO_EVIDENCE +
      " Homoeopathy cannot dissolve or remove a stone, and it must not delay or take the place of medical assessment, imaging and treatment, especially when there is severe pain, fever or a blocked kidney.",
    ayurvedaInfo:
      "Ayurveda describes urinary stones as ashmari and links them to imbalance of the doshas, with advice on fluids, avoiding holding urine, and lighter, less heavy food. Herbs traditionally used include Patharchatta (Bryophyllum pinnatum), Pashanabheda (Bergenia ligulata), Gokshura (Tribulus terrestris), Varuna (Crataeva nurvala) and Punarnava (Boerhavia diffusa). Research is mostly laboratory and animal work with a few small, low-quality human studies: these herbs are not proven to dissolve kidney stones, and they must not be used to put off treatment of a stone that is blocking the kidney. " +
      AYUR_SAFETY +
      " Some herbs act as diuretics and may not be suitable for people with kidney disease, heart failure or low blood pressure.",
    herbalInfo:
      "No herbal medicine has been shown in reliable trials to dissolve kidney stones or prevent them as well as prescribed treatment. Citrus juices contain citrate, which in theory helps prevent some calcium stones; small studies give mixed results, and prescribed citrate treatment is the tested option. High-dose vitamin C supplements can raise oxalate in the urine and may increase calcium oxalate stones. Herbal 'stone-busting' teas and powders are often untested and can interact with medicines or contain diuretic or harmful ingredients. Check any product with a doctor or pharmacist, especially with kidney disease, pregnancy, blood thinners or diabetes medicines.",
    evidenceLabel: "TRADITIONAL",
    evidenceNote:
      "Fluids and diet matched to stone type are supported for prevention, but traditional herbs are not proven to dissolve stones and homoeopathy has no reliable evidence beyond placebo.",
    precautions:
      "Do not rely on any herbal or homoeopathic product to remove a stone. Anti-inflammatory painkillers may not be suitable with kidney disease, stomach ulcers, some heart conditions, late pregnancy or blood thinners: ask a doctor. Fluid advice must be personalised for people with heart failure or chronic kidney disease. Pregnancy, a single kidney, a kidney transplant, diabetes or a weakened immune system need prompt medical review for any stone pain. Avoid high-dose vitamin C or calcium supplements unless advised. Diuretic herbs may lower blood pressure or upset salt balance.",
    seekHelp:
      "See a doctor promptly for pain in the side or back that comes in waves, blood in the urine, pain on passing urine with side pain, or a suspected stone. Book a review after any stone to plan prevention, and return quickly if pain comes back, a stone has not passed within the time the doctor expected, or there are repeated urinary infections.",
    emergencySigns:
      "there is fever, chills or shivering with stone or side pain; severe pain that pain relief does not control; repeated vomiting so fluids cannot be kept down; inability to pass urine at all; or very little urine with a single kidney or kidney transplant",
    faqs: qa(
      "Q: Can a kidney stone be dissolved with herbs or home remedies?",
      "A: No herb or home remedy has been shown to reliably dissolve kidney stones. Some uric acid stones can be dissolved with prescribed medical treatment. A stone that is blocking the kidney needs medical care.",
      "Q: Does treatment depend on the stone?",
      "A: Yes. Treatment depends on the stone's size, where it is in the urinary tract, its type, and whether it is causing a blockage or infection. A doctor decides between waiting for it to pass, medicine, or a procedure.",
      "Q: How much water should someone with kidney stones drink?",
      "A: Enough to keep urine pale is a common general aim, but the right amount should be agreed with a doctor, because people with heart or kidney conditions may need a fluid limit.",
      "Q: Should people with calcium stones avoid dairy?",
      "A: Not usually. Getting enough calcium from food can lower the risk of calcium oxalate stones. Diet advice should be based on stone type and personalised by a doctor or dietitian.",
    ),
    sources: [S.nhsStones, S.hdStones, S.niddkStones, S.niddkStoneDiet, S.mlpStones, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription:
      "Kidney stones: causes, symptoms, urgent signs, treatment by stone size, location and type, prevention, and honest evidence on herbal and Ayurvedic remedies.",
  },

  // ------------------------------------------------------------------ recurrent UTIs
  {
    slug: "recurrent-utis",
    summary:
      "A urinary tract infection (UTI) is an infection of the bladder (cystitis), the urethra or, more seriously, the kidneys. UTIs are called recurrent when they keep coming back, often defined as two in six months or three in a year. Repeated infections deserve a medical review to look for a cause and plan prevention.",
    causes:
      "Most UTIs are caused by bacteria from the bowel entering the urethra and travelling up to the bladder. Recurrence is more likely with sexual activity, use of spermicides, falling oestrogen after menopause, not emptying the bladder fully (for example with an enlarged prostate, pelvic organ prolapse or nerve problems), kidney or bladder stones, a urinary catheter, constipation, and diabetes.",
    symptoms:
      "Typical signs are burning or pain when passing urine, needing to pass urine often or urgently (including at night), cloudy or strong-smelling urine, blood in the urine, and pain in the lower tummy. Fever, chills, feeling sick and pain in the back or side suggest the infection may have reached the kidneys. Older or frail people may instead become confused or more incontinent. Children may have fever, vomiting or bedwetting.",
    riskFactors:
      "Women are affected far more often than men because the urethra is shorter. Risk is higher with frequent sex, new sexual partners, spermicide use, menopause, pregnancy, diabetes, a catheter, kidney stones, problems emptying the bladder, a weakened immune system and a history of UTIs in childhood. In men, any UTI is less common and is usually investigated.",
    diagnosis:
      "A doctor asks about symptoms and checks a urine sample, usually sent for culture to identify the bacteria and which antibiotics will work. For recurrent infections, the doctor may examine the abdomen and pelvis, check blood sugar and kidney function, and arrange an ultrasound or referral to a urologist or gynaecologist to look for stones, incomplete emptying or other causes.",
    conventionalCare:
      "Each infection is usually treated with an antibiotic chosen by the doctor, ideally guided by urine culture. For recurrent UTIs, a doctor may suggest preventive measures, vaginal oestrogen for people after menopause, a single antibiotic taken after sex, a low-dose preventive antibiotic course for some months, methenamine (a non-antibiotic preventive), or referral to a specialist. Kidney infections may need hospital treatment. Natural products can be discussed alongside, but should not be used instead of antibiotics for an active infection.",
    selfCare:
      "During an infection, rest, drink enough fluid to keep urine pale unless a doctor has set a fluid limit, and use simple pain relief that is safe for you. Limit bladder irritants such as alcohol and caffeine. Keep a diary of infections, symptoms and possible triggers to share with the doctor. Do not use leftover antibiotics or antibiotics bought without a prescription, as this encourages resistance.",
    prevention:
      "Helpful general habits include drinking enough fluid, passing urine when the urge comes and emptying the bladder fully, passing urine soon after sex, wiping front to back, avoiding spermicides and perfumed products in the genital area, treating constipation, and keeping blood sugar well controlled in diabetes. Cranberry products or D-mannose may help some people (see below), after checking with a doctor.",
    premiumGuide: para(
      "Types: lower UTIs affect the bladder and urethra. Upper UTIs (pyelonephritis) affect the kidneys and are more serious. Recurrent UTI may mean new infections with different bacteria, or relapse of the same infection that was not fully cleared. Some people have long-lasting bladder symptoms without a clear infection on standard tests, and these need specialist review.",
      "The usual course: a bladder infection treated with the right antibiotic usually settles within a few days. Recurrent infections often follow a pattern, for example after sex or around menopause, and a pattern helps the doctor choose prevention. Men, pregnant women, children and people with kidney problems should always be assessed by a doctor because infection is more likely to be complicated.",
      "Living with recurrent UTIs: frequent infections can affect work, sleep, relationships and mood. A clear plan agreed with the doctor (what to do at the first sign, when to send a urine sample, which prevention to try) reduces worry and helps avoid unnecessary antibiotics. A urine test before treatment is important when infections keep coming back, so resistant bacteria are found.",
      "Diet and fluids: drinking enough fluid to pass pale urine regularly is a sensible general principle, unless a doctor has advised a fluid limit for heart or kidney disease. Sugary drinks and very large amounts of cranberry juice add sugar, which matters for people with diabetes. Good blood sugar control in diabetes lowers infection risk. There is no special diet that prevents UTIs.",
      "Questions to ask a practitioner: Have my urine samples been cultured, and which bacteria were found? Is there a reason my bladder is not emptying fully? Would vaginal oestrogen, methenamine or another preventive option suit me? Should I try cranberry or D-mannose, and are they safe with my medicines? When should I seek urgent care?",
    ),
    naturalApproaches:
      "Some natural products have been studied for preventing repeat infections, mainly cranberry. They are prevention aids at best: they do not treat an active infection, and a suspected kidney infection needs prompt medical care.",
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy based on the person's overall symptoms and constitution. " +
      HOMOEO_EVIDENCE +
      " Homoeopathy must not delay or take the place of urine testing and antibiotics for an active infection, as an untreated bladder infection can spread to the kidneys.",
    ayurvedaInfo:
      "Ayurveda groups painful, burning urination under mutrakrichchha and relates it mainly to aggravated pitta, with advice on adequate fluids, cooling foods and avoiding very spicy, sour or fermented foods. Herbs traditionally used include Gokshura (Tribulus terrestris), Punarnava (Boerhavia diffusa), Varuna (Crataeva nurvala) and sandalwood. Human research is limited to small, low-quality studies, and none shows these herbs can treat an infection in place of antibiotics. " +
      AYUR_SAFETY,
    herbalInfo:
      "Cranberry is the best-studied option. A Cochrane review found cranberry products may reduce the chance of repeat symptomatic UTIs in women with recurrent infections, in children, and in people after some bladder procedures, but showed little or no benefit in older people in care homes, people with bladder-emptying problems or pregnant women. NCCIH notes the evidence is inconsistent and that cranberry does not treat an active infection. People taking warfarin should talk to their doctor first, as evidence on an interaction is conflicting, and cranberry drinks can be high in sugar. D-mannose is mentioned by the NHS as possibly helping prevent repeat cystitis, but trial results are mixed. Bearberry (uva ursi) is sometimes promoted but can harm the liver with longer use and is not suitable in pregnancy, breastfeeding or kidney disease.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Cranberry products have modest evidence for preventing repeat UTIs in some groups, while other herbal, Ayurvedic and homoeopathic approaches lack reliable evidence.",
    precautions:
      "Natural products do not treat an active infection. Men, pregnant women, children, older people, people with diabetes, a catheter, kidney disease or a weakened immune system should always see a doctor for UTI symptoms. Cranberry products: talk to a doctor first if taking warfarin or other blood thinners or if pregnant, and watch sugar content with diabetes. Avoid bearberry with kidney or liver disease, in pregnancy and breastfeeding. Avoid repeated self-treatment with antibiotics.",
    seekHelp:
      "See a doctor for every suspected UTI in men, children, pregnancy and older adults; for symptoms that do not improve within a couple of days or worsen; for blood in the urine; for fever or back or side pain; and for infections that keep coming back (two in six months or three in a year), so the cause can be looked for.",
    emergencySigns:
      "there is confusion, drowsiness or difficulty speaking; high fever with shaking chills; severe pain in the back or side with vomiting; fast breathing, a racing heart or cold, blotchy skin; or no urine passed all day",
    faqs: qa(
      "Q: Does cranberry juice treat a UTI?",
      "A: No. Cranberry does not treat an active infection. Some evidence suggests cranberry products may reduce repeat infections in some groups, so it may be discussed as prevention.",
      "Q: When is a UTI called recurrent?",
      "A: Usually when there are two infections in six months or three in a year. This deserves a medical review and urine culture.",
      "Q: Can repeated UTIs damage the kidneys?",
      "A: Most bladder infections do not, but an infection that spreads to the kidneys can be serious and, if repeated or untreated, can cause scarring. Fever and side pain need prompt care.",
      "Q: Are long courses of antibiotics the only option?",
      "A: No. Depending on the cause, a doctor may suggest habit changes, vaginal oestrogen after menopause, an antibiotic only after sex, a non-antibiotic preventive, or specialist referral.",
    ),
    sources: [S.nhsUti, S.nhsKidneyInf, S.nccihCranberry, S.cochraneCranberry, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription:
      "Recurrent urinary tract infections: causes, warning signs, medical prevention options and the honest evidence on cranberry, D-mannose, Ayurveda and herbs.",
  },

  // ------------------------------------------------------------------ urinary incontinence
  {
    slug: "urinary-incontinence",
    summary:
      "Urinary incontinence is the unintentional leaking of urine. It is very common, especially in women after childbirth and menopause and in older adults, but it is not a normal part of ageing that must be put up with. Pelvic floor exercises, bladder training and other treatments help many people.",
    causes:
      "Stress incontinence happens when the pelvic floor muscles and urethral support are weakened, for example by pregnancy and childbirth, menopause, obesity, long-term coughing or prostate surgery. Urge incontinence is usually due to an overactive bladder muscle. Overflow incontinence happens when the bladder does not empty fully, for example with an enlarged prostate, constipation or nerve damage. Temporary leakage can come from a urinary infection, some medicines or constipation.",
    symptoms:
      "Leaking urine when coughing, sneezing, laughing, lifting or exercising (stress); a sudden, strong urge to pass urine followed by leakage before reaching the toilet (urge); frequent dribbling with a feeling that the bladder never empties (overflow); or a mix of these. Some people leak at night or cannot get to the toilet in time because of mobility or memory problems.",
    riskFactors:
      "Risk increases with pregnancy and vaginal birth, menopause, older age, obesity, smoking, chronic cough, constipation, family history, prostate enlargement or prostate surgery, diabetes, stroke, Parkinson's disease, multiple sclerosis, dementia and some medicines such as diuretics and sedatives.",
    diagnosis:
      "A doctor or continence nurse asks about the type of leakage and its triggers, and may ask for a bladder diary of drinks, toilet visits and leaks over a few days. Tests may include a urine test for infection, a physical or pelvic examination, a prostate check in men, a scan to measure urine left in the bladder after emptying, and sometimes urodynamic tests of bladder pressure.",
    conventionalCare:
      "Management depends on the type. First steps are usually supervised pelvic floor muscle training (often with a pelvic health physiotherapist), bladder training, and lifestyle changes. If these are not enough, a doctor may suggest medicines that calm an overactive bladder (antimuscarinic drugs or beta-3 agonists), vaginal oestrogen after menopause, devices such as vaginal pessaries, bulking injections, or surgery such as sling procedures for stress incontinence. Overflow incontinence is treated by addressing the cause and sometimes by catheter use. A doctor decides what is suitable.",
    selfCare:
      "Pelvic floor exercises, ideally taught by a physiotherapist and done regularly for at least a few months, help many people with stress and mixed incontinence. Keep drinking enough fluid, as concentrated urine can irritate the bladder; cut down on caffeine, fizzy drinks and alcohol; avoid constipation; stop smoking; and work towards a healthy weight. Use proper continence pads rather than period pads, and look after the skin to avoid soreness.",
    prevention:
      "Pelvic floor exercises during and after pregnancy, a healthy weight, not smoking, treating chronic cough and constipation, and staying active all lower the risk. Avoiding heavy straining and lifting with good technique also helps protect the pelvic floor.",
    premiumGuide: para(
      "Types: stress incontinence (leaks with effort or pressure), urge incontinence (leaks with sudden urgency, usually from an overactive bladder), mixed incontinence, overflow incontinence (a bladder that does not empty), functional incontinence (difficulty reaching the toilet because of mobility or memory problems), and temporary incontinence from infection or medicines.",
      "The usual course: incontinence often improves a great deal with the right treatment. Pelvic floor training usually needs regular practice for around three months before the full benefit shows. If leakage does not improve, further assessment and other treatments are available, so it is worth going back to the doctor.",
      "Living with it: many people feel embarrassed and avoid exercise, travel or social life. Planning toilet stops, carrying spare pads and clothing, and wearing clothing that is easy to remove can help in the meantime. Talking to a continence nurse or pelvic health physiotherapist can make a large difference. Leakage can affect sex and relationships, and this can be discussed openly with a practitioner.",
      "Diet and fluids: drinking too little makes urine concentrated and can irritate the bladder, while very large volumes worsen urgency. Spreading fluids through the day and reducing late-evening drinks may help night-time leaks. Caffeine, alcohol, fizzy drinks and artificial sweeteners worsen symptoms for some people. A high-fibre diet helps prevent constipation, which strains the pelvic floor. People with heart or kidney conditions should follow their doctor's fluid advice.",
      "Questions to ask a practitioner: What type of incontinence is this? Could a pelvic health physiotherapist help? Could any of my medicines be contributing? Is my bladder emptying properly? What are my options if exercises do not help?",
    ),
    naturalApproaches:
      "The best-supported non-drug approaches are pelvic floor muscle training and bladder training, which are part of standard care. Weight loss helps stress incontinence in people who are overweight. Herbal products have little reliable evidence.",
    homoeopathyInfo:
      "Homoeopaths traditionally choose an individualised remedy based on the person's symptoms and general state. " +
      HOMOEO_EVIDENCE +
      " Homoeopathy should not delay assessment for causes such as infection, prostate enlargement or nerve problems.",
    ayurvedaInfo:
      "Ayurveda relates urinary problems to the mutravaha srotas (urinary channels) and often to vata imbalance, especially in older age, with advice on regular routine, avoiding cold, and gentle yoga practices that engage the pelvic floor. Herbs such as Gokshura (Tribulus terrestris) and Shilajit are traditionally used for urinary weakness, but there is no good-quality evidence that they reduce incontinence. " +
      AYUR_SAFETY,
    herbalInfo:
      "No herbal medicine has strong evidence for urinary incontinence. A few herbal extracts, such as pumpkin seed products, have been tried for urgency in small studies with weak and inconsistent results. Herbs with a diuretic effect (for example dandelion) may make frequency and leakage worse. Check any product with a pharmacist, especially if taking medicines for the bladder, blood pressure or diabetes.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Pelvic floor and bladder training are well supported, but herbal, Ayurvedic and homoeopathic remedies have little or no reliable evidence for incontinence.",
    precautions:
      "New leakage with back pain, leg weakness or numbness needs urgent assessment. Do not restrict fluids heavily, as this can cause dehydration and urinary infections. Some bladder medicines can cause confusion in older people or worsen glaucoma and constipation. Diuretic herbs and some supplements can worsen symptoms. In pregnancy and after childbirth, take advice before starting any herbal product.",
    seekHelp:
      "See a doctor if leakage affects daily life, starts suddenly, comes with pain or burning, blood in the urine, a feeling that the bladder does not empty, or a lump or bulge in the vagina, and for any new incontinence in men or after surgery.",
    emergencySigns:
      "there is sudden loss of bladder or bowel control together with back pain, numbness around the bottom or genitals, or weakness in the legs; inability to pass urine with a painful, swollen lower tummy; or fever with confusion",
    faqs: qa(
      "Q: Is incontinence just part of getting older?",
      "A: It is more common with age, but it is not inevitable and is often treatable. A medical review is worthwhile.",
      "Q: Do pelvic floor exercises really work?",
      "A: Yes, for many people with stress or mixed incontinence, especially when taught by a physiotherapist and practised regularly for a few months.",
      "Q: Should someone drink less to stop leaking?",
      "A: Cutting fluids too much can irritate the bladder and cause infections. It is usually better to spread fluids through the day and reduce caffeine and alcohol.",
      "Q: Can men have incontinence?",
      "A: Yes, often related to the prostate or prostate surgery. New symptoms in men should be checked by a doctor.",
    ),
    sources: [S.nhsIncont, S.mlpIncont, S.hdIncont, S.niddkBladder, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["PHYSIOTHERAPY", "AYURVEDA", "HERBAL", "HOMOEOPATHY"],
    seoDescription:
      "Urinary incontinence: types, causes, pelvic floor and bladder training, medical treatment, and the honest evidence on natural remedies.",
  },

  // ------------------------------------------------------------------ bladder problems
  {
    slug: "bladder-problems",
    summary:
      "Overactive bladder is a common condition in which the bladder muscle squeezes too often or without warning, causing a sudden urge to pass urine, frequent trips to the toilet (including at night) and sometimes leakage. Other bladder problems with similar symptoms include bladder pain syndrome and incomplete emptying, so a check-up helps find the right approach.",
    causes:
      "Often no single cause is found. Contributing factors include ageing, menopause, nerve conditions (stroke, Parkinson's disease, multiple sclerosis, spinal problems), prostate enlargement, diabetes, constipation, being overweight, and bladder irritants such as caffeine and alcohol. Infection, bladder stones and, rarely, bladder cancer can cause similar symptoms and need to be ruled out.",
    symptoms:
      "A sudden, strong need to pass urine that is hard to put off (urgency), passing urine more often than usual, waking at night to pass urine, and sometimes urge incontinence. Bladder pain syndrome adds pain or pressure in the lower tummy that eases after passing urine and flares from time to time. Weak flow and a feeling of incomplete emptying suggest a different problem, such as prostate enlargement.",
    riskFactors:
      "More common with older age, after menopause, in people with nerve conditions, diabetes or prostate enlargement, with obesity, constipation and high intake of caffeine, alcohol or fizzy drinks, and with some medicines such as diuretics.",
    diagnosis:
      "A doctor takes a history, reviews medicines and may ask for a bladder diary. A urine test checks for infection and blood, blood sugar may be checked, and a scan can measure urine left after emptying. Specialist tests such as urodynamics or cystoscopy (a camera look inside the bladder) may be used when the diagnosis is unclear, there is blood in the urine, or first treatments have not helped.",
    conventionalCare:
      "Usually starts with bladder training, sensible fluid and caffeine habits, and pelvic floor exercises. If symptoms continue, a doctor may prescribe antimuscarinic medicines or beta-3 agonists, or vaginal oestrogen after menopause. Specialist options include bladder botulinum toxin injections and nerve stimulation. Bladder pain syndrome may be managed with pain medicines, physiotherapy and bladder treatments. A doctor decides which is suitable.",
    selfCare:
      "Bladder training means gradually increasing the time between toilet visits to retrain the bladder, ideally with guidance. Reduce caffeine, alcohol and fizzy drinks; avoid drinking large amounts at once; reduce drinks in the evening if night-time trips are a problem; prevent constipation; and keep a food and drink diary to spot triggers. Do not cut fluids so much that urine becomes dark.",
    prevention:
      "Not always preventable, but a healthy weight, regular activity, avoiding constipation, moderate caffeine and alcohol, good diabetes control and pelvic floor exercises may lower the risk or severity.",
    premiumGuide: para(
      "Types: overactive bladder with or without leakage; bladder pain syndrome (interstitial cystitis), with pain and urgency that flares and settles; and voiding problems, where the bladder does not empty properly (common with prostate enlargement). These can overlap, and the right treatment depends on which is present.",
      "The usual course: overactive bladder is usually long-lasting but often improves well with bladder training and, if needed, medicine. Improvement from bladder training builds over several weeks. Bladder pain syndrome tends to come and go with flare-ups and is managed rather than removed for good.",
      "Living with it: planning journeys around toilets, wearing easy clothing and using continence products can reduce anxiety while treatment works. Night-time trips disturb sleep and raise the risk of falls in older people, so a clear path and night light help. Let the doctor know if symptoms affect mood, work or relationships.",
      "Diet and fluids: common irritants are caffeine (tea, coffee, cola, energy drinks), alcohol, fizzy drinks and, for some people, artificial sweeteners, spicy food and citrus. People with bladder pain syndrome often benefit from a food and drink diary to find personal triggers. Fluid should be enough to keep urine pale, spread through the day. People with heart or kidney conditions should follow their doctor's fluid advice.",
      "Questions to ask a practitioner: Is this overactive bladder, a prostate problem, or something else? Is my bladder emptying fully? Could my medicines be contributing? How do I do bladder training correctly? What are the side effects of bladder medicines, especially for memory in older people?",
    ),
    naturalApproaches:
      "Bladder training, pelvic floor exercises and reducing bladder irritants are the best-supported non-drug measures. Herbal and other natural products have only weak evidence.",
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy based on the overall symptom picture. " +
      HOMOEO_EVIDENCE +
      " Homoeopathy must not delay checks for infection, blood in the urine or prostate problems.",
    ayurvedaInfo:
      "Ayurveda considers urinary frequency and urgency as disturbances of the mutravaha srotas (urinary channels), often linked to vata, with advice on routine, warm and regular meals, avoiding cold and irritant drinks, and calming practices such as yoga and breathing exercises. Herbs such as Gokshura (Tribulus terrestris) and Punarnava (Boerhavia diffusa) are traditionally used for urinary complaints, but there is no reliable evidence they help overactive bladder, and Punarnava is traditionally regarded as a diuretic, which could increase frequency. " +
      AYUR_SAFETY,
    herbalInfo:
      "A few herbal extracts, such as pumpkin seed products, have been tried for overactive bladder in small studies, with weak and inconsistent results. Saw palmetto has been studied for prostate-related urinary symptoms, and NCCIH concludes it is probably not helpful. Diuretic herbs and teas may make frequency worse. Check any product with a pharmacist, particularly with blood thinners, diabetes or blood pressure medicines.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Bladder training and lifestyle changes are supported, while herbal, Ayurvedic and homoeopathic remedies have weak or no reliable evidence for overactive bladder.",
    precautions:
      "Blood in the urine, unexplained weight loss, pain, or a weak stream in men needs medical assessment before any natural approach. Some bladder medicines can affect memory and worsen constipation or glaucoma. Do not restrict fluids excessively. Diuretic herbs may worsen symptoms. People with diabetes should have blood sugar checked, as high sugar causes frequent urination.",
    seekHelp:
      "See a doctor if urgency or frequency disrupts daily life or sleep, for any blood in the urine, pain or burning, fever, a weak stream or feeling of incomplete emptying, new thirst with frequent urination (possible diabetes), or symptoms that start suddenly.",
    emergencySigns:
      "there is inability to pass urine with a painful, swollen lower tummy; fever with back or side pain and vomiting; heavy blood in the urine with clots; or sudden loss of bladder control with back pain, numbness around the bottom or leg weakness",
    faqs: qa(
      "Q: What is bladder training?",
      "A: A structured way of gradually lengthening the time between toilet visits so the bladder holds more and urgency settles. It works best with guidance from a nurse or physiotherapist.",
      "Q: Can tea and coffee make bladder symptoms worse?",
      "A: Yes, caffeine is a common bladder irritant. Cutting down gradually is often worth trying.",
      "Q: Is frequent urination always overactive bladder?",
      "A: No. It can also be caused by infection, diabetes, prostate enlargement or medicines, so a check-up is important.",
    ),
    sources: [S.nhsIncont, S.mlpUrge, S.mlpIncont, S.nhsBps, S.nccihSawPalmetto, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["PHYSIOTHERAPY", "AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription:
      "Overactive bladder and other bladder problems: urgency, frequency and night-time trips, bladder training, medical options and natural remedy evidence.",
  },

  // ------------------------------------------------------------------ painful urination
  {
    slug: "painful-urination",
    summary:
      "Painful urination (dysuria) is pain, burning or stinging when passing urine. It is a symptom rather than a condition in itself. The most common cause is a urinary tract infection, but sexually transmitted infections, skin irritation, menopause changes, stones and prostate problems can also cause it, so persistent pain should be checked.",
    causes:
      "Common causes include bladder infection (cystitis), inflammation of the urethra, sexually transmitted infections such as chlamydia, gonorrhoea and genital herpes, vaginal thrush or other vaginal infections, irritation from perfumed soaps, bubble baths or spermicides, thinning of vaginal tissue after menopause, prostate infection (prostatitis), kidney or bladder stones, bladder pain syndrome, and bladder irritation after radiotherapy.",
    symptoms:
      "Burning, stinging or pain at the start, during or at the end of passing urine. It may come with needing to pass urine often or urgently, cloudy or bloody urine, discharge from the penis or vagina, itching or sores in the genital area, lower tummy pain, or fever and back pain if the kidneys are involved.",
    riskFactors:
      "More common in women, during pregnancy, after menopause, in sexually active people (especially with new or multiple partners and without condoms), in people with diabetes, a catheter, kidney stones or prostate enlargement, and with use of irritating hygiene products.",
    diagnosis:
      "A doctor asks about the pain, other symptoms and sexual health, and usually tests a urine sample for infection. Depending on the picture, swabs or urine tests for sexually transmitted infections, a genital or pelvic examination, a pregnancy test, blood tests, or imaging for stones may be arranged.",
    conventionalCare:
      "Treatment depends on the cause: antibiotics for bacterial urinary or sexually transmitted infections (with partner treatment for STIs), antifungal treatment for thrush, antiviral medicine for herpes, vaginal oestrogen for menopause-related changes, and specific care for stones or prostate problems. Simple pain relief may help while the cause is treated. A doctor decides the right treatment once the cause is known.",
    selfCare:
      "Drink enough fluid to keep urine pale unless a doctor has set a limit, avoid perfumed soaps, bubble baths and douches, wear breathable cotton underwear, and limit alcohol and caffeine while symptoms last. Avoid sex until the cause is known and treated. Do not take leftover antibiotics.",
    prevention:
      "Using condoms and having regular sexual health checks, gentle genital hygiene without perfumed products, passing urine after sex, staying well hydrated, and managing diabetes reduce the risk of the common causes.",
    premiumGuide: para(
      "Common patterns: burning with frequency and urgency often points to a bladder infection. Pain with discharge, sores or a new sexual partner suggests a sexually transmitted infection. Pain with itching and vaginal discharge may be thrush. Pain with fever and back or side pain suggests a kidney infection. Pain with a weak stream in men may relate to the prostate. These are only patterns: testing is needed to be sure.",
      "The usual course: most causes settle quickly once treated. Pain that keeps returning, or continues despite negative infection tests, needs further assessment for causes such as bladder pain syndrome, menopause-related changes, stones or prostatitis.",
      "Sexual health: many sexually transmitted infections cause few symptoms, and some can cause infertility or other harm if untreated. Confidential testing is available at sexual health clinics and through doctors. Partners may need testing and treatment too.",
      "Diet and fluids: enough fluid to keep urine pale is a sensible general principle, unless a doctor has advised a fluid limit. Some people find caffeine, alcohol, spicy food and acidic drinks worsen burning. There is no special diet that treats the cause.",
      "Questions to ask a practitioner: What is causing the pain? Do I need tests for sexually transmitted infections? Does my partner need treatment? What should I do if it comes back? Is any natural product I am using safe in pregnancy or with my medicines?",
    ),
    naturalApproaches:
      "Natural approaches can only ease comfort (fluids, avoiding irritants); they do not treat the infections that commonly cause painful urination. Finding the cause comes first.",
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy based on the character of the pain and the person's overall symptoms. " +
      HOMOEO_EVIDENCE +
      " Homoeopathy must not delay testing and treatment for urinary or sexually transmitted infections, which can cause serious complications if left untreated.",
    ayurvedaInfo:
      "Ayurveda describes painful, difficult urination as mutrakrichchha, usually linked to aggravated pitta, and advises cooling foods and drinks, adequate fluids, and avoiding very spicy, sour, salty or fermented foods and alcohol. Herbs traditionally used include Gokshura (Tribulus terrestris), Punarnava (Boerhavia diffusa), coriander seed and sandalwood. There is little good-quality human research, and none shows these can treat infections. " +
      AYUR_SAFETY,
    herbalInfo:
      "No herbal product has been shown to treat the causes of painful urination. Cranberry does not treat an active urinary infection, although it may help prevent repeat UTIs in some groups. Alkalinising sachets and herbal teas may ease burning for some people but do not clear infection. Bearberry (uva ursi) can harm the liver with longer use and is unsuitable in pregnancy and kidney disease. Check with a pharmacist before using any product during pregnancy or with other medicines.",
    evidenceLabel: "INSUFFICIENT",
    evidenceNote:
      "No natural remedy has reliable evidence for treating the causes of painful urination; testing and targeted treatment of the cause are needed.",
    precautions:
      "Painful urination in pregnancy, in men, in children, or with diabetes, kidney disease or a weakened immune system should always be checked by a doctor. Do not self-treat suspected sexually transmitted infections with herbal products. Avoid bearberry in pregnancy, breastfeeding and kidney or liver disease. Check any natural product with a doctor or pharmacist if taking blood thinners.",
    seekHelp:
      "See a doctor if pain lasts more than a day or two, keeps returning, comes with blood in the urine, fever, back or side pain, or discharge from the penis or vagina, if there are genital sores, if pregnant, or after possible exposure to a sexually transmitted infection.",
    emergencySigns:
      "there is high fever with shaking chills and back or side pain; confusion or drowsiness; repeated vomiting; inability to pass urine with severe lower tummy pain; or severe stone-type pain that pain relief does not control",
    faqs: qa(
      "Q: Is burning when passing urine always a UTI?",
      "A: No. It is commonly a UTI, but sexually transmitted infections, thrush, skin irritation, menopause changes, stones and prostate problems can cause it too.",
      "Q: Does drinking more water help?",
      "A: Staying well hydrated may ease burning, but it does not treat the cause. If pain lasts more than a day or two, see a doctor.",
      "Q: Should a sexual partner be tested?",
      "A: If a sexually transmitted infection is found or suspected, partners usually need testing and treatment too, to avoid reinfection.",
    ),
    sources: [S.mlpDysuria, S.nhsUti, S.nhsSti, S.nhsKidneyInf, S.nccihCranberry, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY"],
    seoDescription:
      "Painful or burning urination: common causes from UTIs to STIs, when to see a doctor, warning signs, and the honest evidence on natural remedies.",
  },

  // ------------------------------------------------------------------ chronic kidney disease
  {
    slug: "chronic-kidney-disease",
    summary:
      "Chronic kidney disease (CKD) is a long-term condition in which the kidneys gradually lose their ability to filter waste and extra fluid from the blood. It usually causes no symptoms in the early stages and is found through blood and urine tests. There is no treatment that reverses the damage, but treatment can slow it down and control complications, which is why prescribed care is essential.",
    causes:
      "The most common causes are diabetes and high blood pressure. Others include glomerulonephritis (inflammation of the kidney filters), polycystic kidney disease and other inherited conditions, repeated kidney infections, blockages to urine flow such as recurrent stones or an enlarged prostate, long-term use of some medicines such as anti-inflammatory painkillers and lithium, and harm from toxic substances, including some herbal products.",
    symptoms:
      "Early CKD usually has no symptoms. Later signs can include tiredness, swollen ankles, feet or hands, shortness of breath, feeling sick, poor appetite, itchy skin, muscle cramps, passing more or less urine than usual, foamy or bloody urine, trouble sleeping and difficulty concentrating.",
    riskFactors:
      "Diabetes, high blood pressure, heart disease, obesity, smoking, older age, a family history of kidney disease, South Asian, Black or Aboriginal and Torres Strait Islander background, previous acute kidney injury, kidney stones, and long-term use of medicines or products that can harm the kidneys.",
    diagnosis:
      "CKD is found with a blood test that estimates how well the kidneys filter (eGFR) and a urine test for protein (albumin to creatinine ratio). Tests are repeated over at least three months to confirm the condition is long-term. Ultrasound, blood pressure checks and, sometimes, a kidney biopsy help find the cause. The results give a stage, which guides how often monitoring is needed.",
    conventionalCare:
      "Care aims to slow progression and protect the heart. It usually includes controlling blood pressure and blood sugar, medicines that protect the kidneys (such as ACE inhibitors, angiotensin receptor blockers and SGLT2 inhibitors where suitable), statins for heart risk, treatment of anaemia, bone and mineral problems and high potassium, regular monitoring, and a dietitian-guided eating plan. Advanced CKD may need dialysis or a kidney transplant. A kidney doctor (nephrologist) and the care team decide on treatment. Natural approaches never take the place of prescribed treatment, and stopping prescribed medicine is dangerous.",
    selfCare:
      "Take prescribed medicines as directed, keep appointments and blood tests, check blood pressure if advised, stop smoking, stay active, and keep a healthy weight. Tell every doctor, pharmacist and practitioner about the kidney condition, and check every new medicine, supplement, herbal or Ayurvedic product with the kidney team before taking it, because many are cleared by the kidneys and can build up or cause harm. Avoid anti-inflammatory painkillers unless the kidney team says they are safe. Follow the fluid, salt, potassium and phosphorus advice given personally.",
    prevention:
      "The best protection is good control of diabetes and blood pressure, not smoking, a healthy weight, regular activity, limiting salt, avoiding regular use of anti-inflammatory painkillers, avoiding unregulated herbal products, and regular kidney checks for people at higher risk.",
    premiumGuide: para(
      "Stages: CKD is staged from 1 to 5 by eGFR, and by the amount of protein in the urine. Early stages usually need monitoring and risk-factor control; stage 4 involves planning for possible kidney replacement treatment; stage 5 is kidney failure, when dialysis, transplant or supportive (conservative) care is considered.",
      "The usual course: many people with mild CKD never reach kidney failure, especially when blood pressure and diabetes are well controlled. Heart disease is a bigger risk than kidney failure for many, which is why heart protection is part of care. Sudden illness, dehydration or some medicines can cause a sudden drop in kidney function, so the care team may advise pausing certain medicines during vomiting or diarrhoea (sick day rules).",
      "Natural products and the kidneys: many herbs and some Ayurvedic and traditional products can harm the kidneys or build up when the kidneys cannot clear them. Herbs containing aristolochic acid have caused kidney failure, and some Ayurvedic products contain heavy metals. Potassium-rich remedies, potassium-based salt substitutes, coconut water and some herbal preparations can raise potassium to dangerous levels that affect the heart. Diuretic herbs can upset fluid and salt balance. Star fruit is harmful in advanced kidney disease. Nothing should be taken without the kidney team's agreement.",
      "Living with it: CKD can be tiring and worrying. Understanding test results, keeping a list of medicines, and having one pharmacy check all products helps. Support from a dietitian, kidney nurse and patient groups is valuable. Mood and sleep problems are common and deserve attention.",
      "Diet: diet in CKD must be personalised by the kidney team or a renal dietitian, because needs change with the stage and blood results. General principles are less salt and fewer processed foods. Some people need to limit potassium, phosphorus or fluid, while others do not; some need moderate protein, while people on dialysis often need more. Do not cut out food groups or follow generic 'kidney cleanse' plans, which can be harmful.",
      "Questions to ask a practitioner: What stage is my CKD and what is causing it? What are my eGFR and urine protein results, and how have they changed? What blood pressure and blood sugar targets should I aim for? Do I need to limit fluid, potassium, phosphorus or protein? Which painkillers and products are safe for me? What are the sick day rules for my medicines?",
    ),
    naturalApproaches:
      "Lifestyle measures (no smoking, activity, healthy weight, less salt) support prescribed care. No herbal, Ayurvedic or homoeopathic product has been shown to repair kidney function, and some products can cause serious harm in CKD. Nothing should be added without the kidney team's agreement, and natural approaches never take the place of prescribed treatment.",
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy based on the person's overall symptoms. " +
      HOMOEO_EVIDENCE +
      " Homoeopathy cannot restore kidney function, must not delay or take the place of nephrology care, and prescribed medicines must never be stopped in favour of it. Tell the kidney team about any remedy being used.",
    ayurvedaInfo:
      "Ayurveda has no single classical disease that matches CKD; practitioners consider the mutravaha srotas (urinary channels) and the person's doshas, and focus on diet and routine. Herbs such as Punarnava (Boerhavia diffusa), Gokshura (Tribulus terrestris) and Varuna (Crataeva nurvala) are traditionally used for urinary and swelling complaints, but there is no good-quality evidence that they slow CKD. Several have diuretic effects, and many herbal products are rich in potassium or are cleared by the kidneys, which can be dangerous in CKD. Some Ayurvedic products contain lead, mercury or arsenic (NCCIH; Saper and colleagues, JAMA 2004 and 2008), and metals are especially harmful when the kidneys are already damaged. No Ayurvedic product should be used without the kidney team's agreement, and prescribed treatment must never be stopped.",
    herbalInfo:
      "No herb has reliable evidence for slowing CKD. Important harms: herbs containing aristolochic acid have caused kidney failure and cancer; liquorice raises blood pressure and upsets potassium; St John's wort and many other herbs interact with medicines used in CKD and after transplant; diuretic herbs disturb fluid and salt balance; and high-potassium products can be dangerous. Supplements such as high-dose vitamin C, creatine and some minerals may also need avoiding. All supplements and herbal products must be checked with the kidney team and pharmacist first.",
    evidenceLabel: "INSUFFICIENT",
    evidenceNote:
      "No herbal, Ayurvedic or homoeopathic approach has reliable evidence for slowing chronic kidney disease, and several natural products can harm the kidneys.",
    precautions:
      "Never stop prescribed medicines. Check every medicine, supplement and herbal or Ayurvedic product with the kidney team first, as many can harm the kidneys, build up in the blood or raise potassium. Avoid anti-inflammatory painkillers unless approved. Avoid potassium-based salt substitutes and potassium-rich remedies unless advised. Follow personalised fluid limits. Pregnancy with CKD needs specialist care. Kidney transplant recipients must avoid herbs that interact with anti-rejection medicines, such as St John's wort.",
    seekHelp:
      "See a doctor for kidney checks if there is diabetes, high blood pressure, heart disease or a family history of kidney disease. People with CKD should contact their care team for new swelling, breathlessness, much less urine than usual, a rise in blood pressure, persistent vomiting or diarrhoea, or before starting any new product.",
    emergencySigns:
      "there is severe breathlessness or difficulty breathing; chest pain or a very irregular or slow heartbeat; sudden severe weakness or muscle paralysis (possible high potassium); confusion, drowsiness or seizures; little or no urine for many hours; or vomiting blood",
    faqs: qa(
      "Q: Can herbal or Ayurvedic medicine reverse kidney disease?",
      "A: No product has been shown to reverse CKD, and some herbs and traditional products can damage the kidneys or raise potassium dangerously. Check everything with the kidney team.",
      "Q: Should people with CKD drink lots of water?",
      "A: Not necessarily. Some people with CKD need to limit fluids. The right amount should be set by the kidney team.",
      "Q: Are bananas and coconut water bad for the kidneys?",
      "A: They are high in potassium. Some people with CKD need to limit potassium and others do not, depending on blood tests. A renal dietitian can advise.",
      "Q: Is it safe to stop blood pressure medicine if kidney function improves?",
      "A: No. Stopping prescribed medicine can be dangerous. Any change must be decided with the doctor.",
    ),
    sources: [S.nhsCkd, S.hdCkd, S.niddkCkd, S.niddkCkdManage, S.niddkCkdDiet, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["WELLNESS", "AYURVEDA", "HERBAL", "HOMOEOPATHY"],
    seoDescription:
      "Chronic kidney disease: causes, stages, tests, treatment, personalised diet, and why herbs and Ayurvedic products need the kidney team's agreement.",
  },

  // ------------------------------------------------------------------ urinary retention
  {
    slug: "urinary-retention",
    summary:
      "Urinary retention means the bladder does not empty fully or at all. Acute urinary retention, a sudden inability to pass any urine, is a medical emergency that usually causes painful swelling of the lower tummy and needs urgent drainage. Chronic retention develops slowly, may cause few symptoms, and can lead to infections and kidney damage if not treated.",
    causes:
      "Retention happens when something blocks the outflow of urine or the bladder muscle cannot squeeze well enough. Common causes are an enlarged prostate in men, severe constipation, urinary infection, bladder or urethral narrowing (stricture), stones, some tumours, nerve problems from diabetes, stroke, Parkinson's disease, multiple sclerosis or spinal injury, recent surgery or anaesthesia, childbirth, and medicines such as some decongestants, antihistamines, opioid painkillers, anticholinergic drugs and some antidepressants.",
    symptoms:
      "Acute: sudden inability to pass urine despite a strong urge, with pain and swelling in the lower tummy. Chronic: weak or interrupted stream, difficulty starting, straining, a feeling of incomplete emptying, frequent passing of small amounts, getting up at night, dribbling or leakage (overflow), and repeated urinary infections. Some people with chronic retention have no obvious symptoms.",
    riskFactors:
      "Most common in older men with prostate enlargement. Other risks include constipation, recent surgery, childbirth, diabetes, nerve conditions, spinal problems, pelvic organ prolapse in women, and taking or starting medicines that affect the bladder, including over-the-counter cold remedies.",
    diagnosis:
      "A doctor examines the abdomen and may use a bladder scan to measure the urine in the bladder. Urine and blood tests check for infection and kidney function. Further tests may include a prostate examination, ultrasound of the kidneys, flow tests, cystoscopy and nerve assessment, depending on the likely cause.",
    conventionalCare:
      "Acute retention is treated urgently by draining the bladder with a catheter. The cause is then treated: for example, constipation, infection or a medicine side effect. For prostate enlargement, doctors may use alpha-blockers or 5-alpha reductase inhibitors, a trial without catheter, or surgery such as prostate resection. Chronic retention may be managed with intermittent self-catheterisation, a long-term catheter, treatment of the cause, or surgery. A urologist usually guides care.",
    selfCare:
      "Self-care is only for chronic symptoms under medical supervision: avoid constipation with fibre, fluids and activity, take time to empty the bladder fully (double voiding), avoid holding urine for long periods, and check with a pharmacist before taking cold and flu medicines, antihistamines or sleeping tablets. Anyone using a catheter should follow the care team's hygiene advice.",
    prevention:
      "Treat prostate symptoms early, prevent constipation, avoid medicines that can trigger retention when possible, limit alcohol, and pass urine regularly rather than holding it for long periods.",
    premiumGuide: para(
      "Types: acute retention comes on suddenly and is painful; it is an emergency. Chronic retention develops over months or years, often with little pain, and may only be found when a large amount of urine is left in the bladder or when kidney function is affected.",
      "Why urgent treatment matters: a bladder that cannot empty becomes stretched and painful, and back pressure can damage the kidneys. Retained urine also makes infections more likely. Acute retention must never be managed at home with herbs, homoeopathy or waiting: it needs urgent medical drainage.",
      "The usual course: after acute retention, a catheter is usually left in for a short time while the cause is treated, followed by a trial without the catheter. Some people pass urine normally again; others need longer-term catheter use or surgery. Chronic retention is monitored and treated to protect the kidneys.",
      "Living with it: intermittent self-catheterisation can sound daunting but is often learned quickly and gives independence. Keep a list of medicines that can worsen retention and share it with every prescriber. Watch for signs of infection and for leaking around a catheter.",
      "Diet and fluids: a high-fibre diet and enough fluid help prevent constipation, a common trigger. Avoid drinking large amounts quickly, especially alcohol, which can trigger retention in men with prostate enlargement. People with heart or kidney disease should follow personal fluid advice.",
      "Questions to ask a practitioner: What is causing the retention? Is my kidney function affected? Do I need a catheter, and for how long? Which medicines should I avoid? What symptoms mean I should go straight to hospital?",
    ),
    naturalApproaches:
      "There is no natural approach for acute retention, which needs urgent medical drainage. For chronic symptoms, preventing constipation and avoiding triggering medicines are sensible general measures. Herbal products studied for prostate symptoms have not shown reliable benefit.",
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy based on the person's overall symptoms. " +
      HOMOEO_EVIDENCE +
      " Being unable to pass urine is an emergency: homoeopathy must never delay emergency care, catheter drainage or investigation of the cause.",
    ayurvedaInfo:
      "Classical Ayurveda describes obstruction or retention of urine as mutraghata, linked mainly to vata disturbance, and uses diet, routine and herbs such as Gokshura (Tribulus terrestris), Punarnava (Boerhavia diffusa) and Varuna (Crataeva nurvala). There is no reliable evidence these herbs relieve urinary retention, and diuretic herbs can make a blocked bladder fill faster and more painfully. Complete inability to pass urine needs emergency medical care, not herbal treatment. " +
      AYUR_SAFETY,
    herbalInfo:
      "Saw palmetto has been widely studied for urinary symptoms of an enlarged prostate; NCCIH concludes it is probably not helpful, as well-designed trials found little or no benefit. Other herbal products for prostate symptoms have weak evidence. Diuretic herbs and teas can worsen retention. Some decongestant and antihistamine-containing remedies can trigger retention. Herbal products should never be used to treat retention itself.",
    evidenceLabel: "INSUFFICIENT",
    evidenceNote:
      "No herbal, Ayurvedic or homoeopathic remedy has reliable evidence for urinary retention, and acute retention always needs urgent medical drainage.",
    precautions:
      "Complete inability to pass urine is an emergency. Men with prostate enlargement should avoid decongestants and some antihistamines unless a doctor approves, and should limit large amounts of alcohol. Diuretic herbs can worsen a blocked bladder. People with a catheter should not use herbal products inserted into or near the urinary tract. Check every new medicine with a pharmacist.",
    seekHelp:
      "See a doctor soon for a weak stream, straining, difficulty starting, feeling that the bladder does not empty, dribbling, frequent night-time urination or repeated urinary infections, and after starting any new medicine that seems to affect passing urine.",
    emergencySigns:
      "there is complete inability to pass urine, especially with pain or swelling in the lower tummy; retention with fever, chills or confusion; retention with new back pain, numbness around the bottom or genitals, or leg weakness; or very little urine with vomiting and drowsiness",
    faqs: qa(
      "Q: Is being unable to pass urine an emergency?",
      "A: Yes. Sudden complete inability to pass urine needs urgent medical care, usually catheter drainage, at an emergency department.",
      "Q: Can medicines cause urinary retention?",
      "A: Yes. Some decongestants, antihistamines, opioid painkillers, anticholinergic drugs and antidepressants can cause it, especially in men with an enlarged prostate.",
      "Q: Does saw palmetto help?",
      "A: Well-designed trials found saw palmetto probably does not help urinary symptoms from an enlarged prostate, and no herb should be used for retention.",
    ),
    sources: [S.hdRetention, S.niddkRetention, S.nhsProstate, S.nhsIncont, S.nccihSawPalmetto, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY"],
    seoDescription:
      "Urinary retention: acute inability to pass urine is an emergency. Causes, symptoms, catheter and prostate treatment, and natural remedy evidence.",
  },
];
