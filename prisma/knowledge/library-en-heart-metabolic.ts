import type { LibraryDraft } from "./library-content";

const S = {
  homoeo: "NCCIH – Homeopathy: What You Need To Know – https://www.nccih.nih.gov/health/homeopathy",
  ayur: "NCCIH – Ayurvedic Medicine: In Depth – https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  suppWisely: "NCCIH – Using Dietary Supplements Wisely – https://www.nccih.nih.gov/health/using-dietary-supplements-wisely",
  garlic: "NCCIH – Garlic: Usefulness and Safety – https://www.nccih.nih.gov/health/garlic",
  licorice: "NCCIH – Licorice Root: Usefulness and Safety – https://www.nccih.nih.gov/health/licorice-root",
  redYeast: "NCCIH – Red Yeast Rice: What You Need To Know – https://www.nccih.nih.gov/health/red-yeast-rice",
  diabSupp: "NCCIH – Diabetes and Dietary Supplements: What You Need To Know – https://www.nccih.nih.gov/health/diabetes-and-dietary-supplements",
  fenugreek: "NCCIH – Fenugreek: Usefulness and Safety – https://www.nccih.nih.gov/health/fenugreek",
  cinnamon: "NCCIH – Cinnamon: Usefulness and Safety – https://www.nccih.nih.gov/health/cinnamon",
  greenTea: "NCCIH – Green Tea: Usefulness and Safety – https://www.nccih.nih.gov/health/green-tea",
  ashwagandha: "NCCIH – Ashwagandha: Usefulness and Safety – https://www.nccih.nih.gov/health/ashwagandha",
  nhsBp: "NHS – High blood pressure – https://www.nhs.uk/conditions/high-blood-pressure-hypertension/",
  whoBp: "WHO – Hypertension (fact sheet) – https://www.who.int/news-room/fact-sheets/detail/hypertension",
  nhsChol: "NHS – High cholesterol – https://www.nhs.uk/conditions/high-cholesterol/",
  mlpChol: "MedlinePlus – Cholesterol – https://medlineplus.gov/cholesterol.html",
  nhsT2d: "NHS – Type 2 diabetes – https://www.nhs.uk/conditions/type-2-diabetes/",
  nhsT2dSymptoms: "NHS – Symptoms of type 2 diabetes and how it's diagnosed – https://www.nhs.uk/conditions/type-2-diabetes/symptoms/",
  nhsT2dTreat: "NHS – Treatment for type 2 diabetes – https://www.nhs.uk/conditions/type-2-diabetes/treatment/",
  nhsHypo: "NHS – Low blood sugar (hypoglycaemia) – https://www.nhs.uk/conditions/low-blood-sugar-hypoglycaemia/",
  whoDiab: "WHO – Diabetes (fact sheet) – https://www.who.int/news-room/fact-sheets/detail/diabetes",
  nhsObesity: "NHS – Overweight and obesity in adults – https://www.nhs.uk/conditions/obesity/",
  whoObesity: "WHO – Obesity and overweight (fact sheet) – https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight",
  niddkPre: "NIDDK – Insulin Resistance & Prediabetes – https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/prediabetes-insulin-resistance",
  mlpPre: "MedlinePlus – Prediabetes – https://medlineplus.gov/prediabetes.html",
  nhsUnder: "NHS – Underactive thyroid (hypothyroidism) – https://www.nhs.uk/conditions/underactive-thyroid-hypothyroidism/",
  nhsOver: "NHS – Overactive thyroid (hyperthyroidism) – https://www.nhs.uk/conditions/overactive-thyroid-hyperthyroidism/",
  hdHypo: "healthdirect – Hypothyroidism (underactive thyroid) – https://www.healthdirect.gov.au/hypothyroidism",
  nhsIodine: "NHS – Vitamins and minerals: Iodine – https://www.nhs.uk/conditions/vitamins-and-minerals/iodine/",
  nhsGout: "NHS – Gout – https://www.nhs.uk/conditions/gout/",
  mlpGout: "MedlinePlus – Gout – https://medlineplus.gov/gout.html",
  cochraneGout: "Cochrane – Dietary supplements for chronic gout – https://www.cochrane.org/CD010156",
  nhsMet: "NHS – Metabolic syndrome – https://www.nhs.uk/conditions/metabolic-syndrome/",
  nhlbiMet: "NHLBI – What Is Metabolic Syndrome? – https://www.nhlbi.nih.gov/health/metabolic-syndrome",
  whoAnaemia: "WHO – Anaemia (fact sheet) – https://www.who.int/news-room/fact-sheets/detail/anaemia",
  nhsIda: "NHS – Iron deficiency anaemia – https://www.nhs.uk/conditions/iron-deficiency-anaemia/",
  nhsB12: "NHS – Vitamin B12 or folate deficiency anaemia – https://www.nhs.uk/conditions/vitamin-b12-or-folate-deficiency-anaemia/",
  mlpAnaemia: "MedlinePlus – Anemia – https://medlineplus.gov/anemia.html",
  nhsVitamins: "NHS – Vitamins and minerals – https://www.nhs.uk/conditions/vitamins-and-minerals/",
  nhsVitD: "NHS – Vitamins and minerals: Vitamin D – https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-d/",
  nhsVitA: "NHS – Vitamins and minerals: Vitamin A – https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-a/",
  hdVitD: "healthdirect – Vitamin D deficiency – https://www.healthdirect.gov.au/vitamin-d",
  fdaBiotin: "US FDA – Biotin Interference with Troponin Lab Tests: Assays Subject to Biotin Interference – https://www.fda.gov/medical-devices/in-vitro-diagnostics/biotin-interference-troponin-lab-tests-assays-subject-biotin-interference",
};

/** Evidence statement shared by every homoeopathy section. */
const HOMOEO_EVIDENCE =
  "Reliable reviews, including those by NCCIH (US National Institutes of Health), Australia's NHMRC (2015) and the UK House of Commons Science and Technology Committee, found no good-quality evidence that homoeopathy works better than placebo for any health condition.";

/** Safety statement shared by every Ayurveda section. */
const AYUR_SAFETY =
  "Safety: some Ayurvedic products have been found to contain lead, mercury or arsenic (NCCIH; Saper and colleagues, JAMA 2004 and 2008), and herbs can interact with prescribed medicines. Only use products from a reputable source, tell every doctor and pharmacist about them, and never use them in place of prescribed treatment.";

const NEVER_STOP =
  "Natural approaches never replace prescribed treatment, and stopping or changing prescribed medicine without the prescriber's advice is dangerous.";

/** Heart, metabolism and blood: drafted 23 Dec 2026 for clinical review. Sources checked by the drafter. Nothing here is published until approved. */
export const LIBRARY_HEART_METABOLIC: LibraryDraft[] = [
  // ───────────────────────────── High blood pressure ─────────────────────────────
  {
    slug: "high-blood-pressure",
    summary:
      "High blood pressure (hypertension) means the force of blood pushing against the artery walls stays higher than it should. It usually causes no symptoms, so many people do not know about it until it is measured. Over years it strains the heart, brain, kidneys and eyes and raises the risk of heart attack, stroke and kidney disease. It can be controlled with lifestyle changes and, often, prescribed medicine. " + NEVER_STOP,
    causes:
      "In most adults there is no single cause; it develops slowly through a mix of age, genes and lifestyle. Contributing factors include a diet high in salt, being overweight, too little physical activity, smoking, drinking too much alcohol and long-term stress. Less often it is caused by another condition, such as kidney disease or a hormone problem, or by some medicines (for example certain painkillers, decongestants and some hormonal medicines).",
    symptoms:
      "Most people with high blood pressure feel completely well, which is why it is called a silent condition. The only reliable way to find it is to have it measured. Very high blood pressure can cause severe headache, chest pain, dizziness, breathlessness, nausea, blurred vision, confusion, nosebleeds or an irregular heartbeat; these need urgent care.",
    riskFactors:
      "Older age; close relatives with high blood pressure; South Asian, Black African or Black Caribbean background; being overweight; a salty diet with few fruits and vegetables; inactivity; smoking; heavy drinking; diabetes; kidney disease; and long-term stress.",
    diagnosis:
      "Blood pressure is measured with a cuff on the upper arm. Because a single reading can be high from nerves or rushing, doctors usually confirm it with repeated readings, home monitoring or a 24-hour ambulatory monitor. They may also check blood and urine tests, an ECG and an eye examination to look for effects on the kidneys, heart and eyes and to estimate overall heart risk.",
    conventionalCare:
      "Doctors start with lifestyle changes: less salt, a healthy weight, regular activity, less alcohol and stopping smoking. Many people also need medicine, chosen by a doctor according to the reading, age, ethnicity and other conditions. Common groups include ACE inhibitors, angiotensin receptor blockers, calcium channel blockers and thiazide-type diuretics; beta blockers and others are used in some situations. More than one medicine is often needed, and treatment is usually long term with regular checks.",
    selfCare:
      "Cut down on salt, including hidden salt in pickles, papads, namkeen, sauces, bread and ready meals. Eat plenty of vegetables, fruit, pulses and whole grains. Aim to be active most days. Keep to a healthy weight and waist size. Limit alcohol and caffeine, and stop smoking. Find regular ways to unwind, such as walking, breathing exercises or yoga. If the doctor recommends home monitoring, use a validated machine, keep a written record and take it to appointments. Take prescribed medicine regularly, even when feeling well.",
    prevention:
      "Keep salt low from childhood, stay active, maintain a healthy weight, eat a diet rich in vegetables and fruit, avoid tobacco and limit alcohol. Adults should have their blood pressure checked regularly, more often if they have a family history, diabetes or kidney disease.",
    premiumGuide:
      "Types: most high blood pressure is called primary (essential) hypertension, which develops gradually without a single cause. Secondary hypertension is caused by another condition, such as kidney disease, an adrenal or thyroid problem, sleep apnoea or a medicine, and is more likely in young people or when the pressure is very high or hard to control. Doctors also describe stages according to how high the readings are, and a hypertensive emergency when very high pressure is damaging organs.\n\nThe usual course: high blood pressure tends to rise slowly with age. Left untreated, it quietly damages blood vessels over many years. Even a small reduction lowers the risk of stroke and heart attack. Once medicine is started it is usually continued long term, but the type and amount may change over time, and some people who make large lifestyle changes may need less. Only the prescriber should make those changes.\n\nLiving with it: treat blood pressure as one part of overall heart health, together with cholesterol, blood sugar, weight and smoking. Keep regular reviews, including blood tests the doctor asks for, because some medicines affect the kidneys or potassium. If a medicine causes side effects such as dizziness, swollen ankles or a cough, tell the doctor rather than stopping it; there are usually alternatives.\n\nGeneral dietary guidance: reduce salt step by step so taste buds adjust; cook with herbs, lemon and spices instead. Build meals around vegetables, fruit, pulses, whole grains, nuts and low-fat dairy, with less fried food, processed meat and sweets. Watch hidden salt in restaurant and packaged food. People with kidney disease, or who take certain blood pressure medicines, may need to limit potassium, so salt substitutes and big changes in diet should be checked with the doctor first; diet advice needs personalising in these cases.\n\nWhat to ask a practitioner: What is my target blood pressure? Should I monitor at home, and how? Which lifestyle changes will help me most? What side effects should I watch for? Can any herbal or Ayurvedic product I use interact with my medicine?",
    naturalApproaches:
      "Lifestyle measures are the best-supported natural approach: less salt, a diet rich in vegetables and fruit, regular physical activity, weight loss when needed, less alcohol and stopping smoking all lower blood pressure, and health authorities recommend them for everyone with high blood pressure. Yoga, breathing practices and meditation may help with stress, although their direct effect on blood pressure is modest and studies vary in quality. No herb or supplement has been shown to control high blood pressure on its own. " + NEVER_STOP,
    homoeopathyInfo:
      "Homoeopaths traditionally take a detailed history of the person's symptoms, temperament and general health and select an individualised remedy rather than a fixed treatment for blood pressure. " + HOMOEO_EVIDENCE + " Homoeopathy must not delay or replace blood pressure measurement, medical assessment or prescribed treatment, and prescribed blood pressure medicine should never be stopped in favour of it.",
    ayurvedaInfo:
      "Classical Ayurvedic texts do not describe high blood pressure as a single disease. Modern Ayurvedic practitioners often interpret it in terms of disturbed vata and pitta dosha and the circulation of rakta (blood), and focus on daily routine (dinacharya), sleep, a light diet low in salt and oily food, physical activity, yoga and calming practices. Herbs traditionally used include arjuna bark, ashwagandha, brahmi and sarpagandha (Indian snakeroot). Research on these herbs is limited, mostly small and of low quality. Sarpagandha contains reserpine, a strong drug-like substance that can cause depression, a stuffy nose and other side effects and must not be used without medical supervision. " + AYUR_SAFETY,
    herbalInfo:
      "Garlic supplements may reduce blood pressure to a small extent according to NCCIH, but the evidence is limited, and garlic may increase bleeding risk, especially with blood thinners or before surgery. Hibiscus tea has been tested in small trials with modest results. Liquorice (mulethi) can raise blood pressure and lower potassium, and large or long-term use has been linked to serious heart rhythm problems, so it is best avoided by people with high blood pressure. Some products sold for blood pressure may interact with prescribed medicines; St John's wort, for example, interacts with many medicines. Always check with a doctor or pharmacist first.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Salt reduction, physical activity, weight loss and limiting alcohol are well supported, but herbal, Ayurvedic and homoeopathic products have little reliable evidence and cannot take the place of prescribed medicine.",
    precautions:
      "Never stop or reduce blood pressure medicine without the prescriber's advice; blood pressure can rise sharply. Avoid liquorice products and check decongestants, painkillers such as NSAIDs, and herbal products with a pharmacist. Garlic and some other supplements can increase bleeding with blood thinners. Salt substitutes contain potassium and may be unsafe with kidney disease or certain blood pressure medicines. High blood pressure in pregnancy needs prompt specialist care; many herbs are not known to be safe in pregnancy. People with kidney or liver disease should not use herbal or Ayurvedic products without medical advice.",
    seekHelp:
      "See a doctor for a check if blood pressure has not been measured in the last few years, if home readings are repeatedly high, if medicine causes side effects, or if there is a new headache, blurred vision or swelling. Pregnant women with a raised reading, headache, vision changes or swelling should be seen the same day.",
    emergencySigns:
      "there is chest pain or tightness that may spread to the arm, jaw or back, sudden weakness or numbness of the face, arm or leg, slurred speech or a drooping face, sudden confusion or loss of vision, a sudden severe headache, severe breathlessness, or very high readings together with any of these symptoms",
    faqs:
      "Q: Can high blood pressure be felt?\nA: Usually not. Most people feel normal, which is why regular checks are important.\nQ: If my readings become normal, can I stop my tablets?\nA: Normal readings often show the treatment is working. Stopping medicine without the doctor's advice is dangerous; the doctor decides whether any change is safe.\nQ: Do herbal remedies lower blood pressure?\nA: A few, such as garlic, have shown small effects in studies, but none has been shown to control high blood pressure alone, and some, such as liquorice, raise it.\nQ: How much does salt matter?\nA: A lot. Cutting salt is one of the most effective lifestyle changes and helps medicines work better.",
    sources: [S.nhsBp, S.whoBp, S.garlic, S.licorice, S.homoeo, S.ayur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "High blood pressure: causes, checks, conventional treatment, lifestyle steps and an honest look at herbal, Ayurvedic and homoeopathic approaches.",
  },

  // ───────────────────────────── High cholesterol ─────────────────────────────
  {
    slug: "high-cholesterol",
    summary:
      "High cholesterol means there is too much of certain fats (lipids) in the blood, especially LDL cholesterol. Over time these fats build up in the walls of the arteries and raise the risk of heart attack and stroke. It usually causes no symptoms and is found by a blood test. It can be lowered with diet, activity and, when needed, prescribed medicine. " + NEVER_STOP,
    causes:
      "Common causes include a diet high in saturated fat, too little physical activity, being overweight, smoking and drinking too much alcohol. It can also run in families; inherited forms that start young are called familial hypercholesterolaemia. Other conditions, such as an underactive thyroid, diabetes, kidney or liver disease, and some medicines can raise blood fats too.",
    symptoms:
      "High cholesterol itself usually causes no symptoms. It is found with a blood test. In some inherited forms there may be yellowish fatty deposits around the eyes or in tendons, or a pale ring around the coloured part of the eye at a young age. The first sign of a problem may be a heart attack or stroke, which is why testing matters.",
    riskFactors:
      "A family history of high cholesterol or early heart disease, older age, being male, having been through the menopause, South Asian or sub-Saharan African origin, being overweight, inactivity, smoking, a diet high in saturated fat, diabetes, kidney disease and an underactive thyroid.",
    diagnosis:
      "A blood test (lipid profile) measures total cholesterol, LDL ('bad') and HDL ('good') cholesterol and triglycerides. Doctors usually combine this with age, blood pressure, smoking, diabetes and family history to estimate the overall risk of heart disease and stroke over the coming years. Very high levels or a strong family history may lead to testing of relatives or a specialist referral.",
    conventionalCare:
      "Lifestyle changes come first for most people. When the overall risk is high, or cholesterol is very high, doctors usually prescribe statins. Other medicines include ezetimibe, PCSK9 inhibitors and other lipid-lowering medicines for people who need further lowering or cannot take statins. People with inherited forms may need specialist care. The doctor decides which treatment suits each person, and lifestyle changes continue alongside medicine.",
    selfCare:
      "Swap foods high in saturated fat (ghee, butter, fatty meat, fried snacks, biscuits, pastries) for foods with unsaturated fats such as nuts, seeds and vegetable oils, used sparingly. Eat more fibre from oats, barley, pulses, vegetables and fruit. Be active most days, keep a healthy weight, stop smoking and limit alcohol. Take prescribed medicine regularly and report muscle pain or other side effects to the doctor.",
    prevention:
      "A balanced diet low in saturated fat, regular activity, a healthy weight and not smoking help keep cholesterol down. Adults should ask about a cholesterol check, earlier if a close relative had high cholesterol or heart disease at a young age.",
    premiumGuide:
      "Types: cholesterol is carried in the blood in packages called lipoproteins. LDL carries cholesterol to the tissues and, in excess, builds up in artery walls. HDL carries cholesterol back to the liver. Triglycerides are another blood fat that rises with excess weight, alcohol, sugary food and poorly controlled diabetes. Doctors talk about primary high cholesterol (often inherited, such as familial hypercholesterolaemia) and secondary high cholesterol caused by another condition or a medicine.\n\nThe usual course: cholesterol builds up silently in the arteries over decades. Lowering LDL reduces the chance of heart attack and stroke. Lifestyle changes can make a real difference within a few months, but people with an inherited form or a high overall risk usually also need long-term medicine. Medicine works only while it is taken; when it stops, cholesterol usually rises again.\n\nLiving with it: think about the whole heart risk picture, including blood pressure, blood sugar, smoking and weight. Keep follow-up blood tests the doctor asks for. If statins seem to cause muscle aches, tell the doctor rather than stopping; a different statin or amount often helps.\n\nGeneral dietary guidance: use less ghee, butter, coconut and palm oil and fewer fried and bakery foods. Choose whole grains, oats, pulses, vegetables, fruit, nuts and seeds, and fish if eaten. Foods with added plant sterols or stanols can lower LDL a little for some people, but they are not a substitute for prescribed medicine. People with diabetes, kidney disease or very high triglycerides may need personalised advice from a dietitian.\n\nWhat to ask a practitioner: What is my overall heart risk? What LDL level should I aim for? Should my family be tested? How long before I recheck? Is any supplement I take safe with my medicine?",
    naturalApproaches:
      "Dietary change is the best-supported natural approach: replacing saturated fat with unsaturated fat, eating more soluble fibre (oats, barley, pulses) and adding plant sterols or stanols can lower LDL cholesterol. Regular activity raises HDL and lowers triglycerides. Supplements have weaker or mixed evidence and can carry risks. " + NEVER_STOP,
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy based on the whole person rather than the blood test result alone. " + HOMOEO_EVIDENCE + " Homoeopathy must not delay or replace cholesterol testing, heart risk assessment or prescribed treatment.",
    ayurvedaInfo:
      "Ayurveda links excess body fat and blood fats to disturbed medo dhatu (fat tissue) and weak digestive fire (agni), often discussed under medoroga, with kapha imbalance. Traditional advice emphasises a light diet, less oily and heavy food, regular exercise, avoiding daytime sleep and maintaining a daily routine. Herbs traditionally used include guggulu (guggul), arjuna, garlic, fenugreek and triphala. Research is mostly small and of low quality; a US trial published in JAMA in 2003 found that guggul did not lower LDL cholesterol and some people developed skin rashes. " + AYUR_SAFETY,
    herbalInfo:
      "Garlic supplements may lower total and LDL cholesterol to a small extent (NCCIH) and may increase bleeding risk. Red yeast rice can contain monacolin K, which is chemically identical to the statin lovastatin; products vary greatly in content, some contain citrinin, a toxin that can harm the kidneys, and it can cause statin-like side effects such as muscle, liver and kidney damage and interact with medicines. It should not be combined with statins or used without medical advice. Soluble fibre such as psyllium and oat beta-glucan has evidence for modest LDL lowering. Fish oil lowers triglycerides but has little effect on LDL.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Dietary change, fibre and plant sterols have reasonable evidence for modest LDL lowering, but herbal and Ayurvedic products have weak or mixed evidence and homoeopathy has none beyond placebo.",
    precautions:
      "Do not stop statins or other cholesterol medicine without the prescriber's advice. Do not take red yeast rice with statins. Garlic, fish oil and some herbs may increase bleeding with blood thinners. Statins and red yeast rice are not used in pregnancy. People with liver or kidney disease need medical advice before any supplement. Grapefruit can interact with some statins; check with a pharmacist.",
    seekHelp:
      "Ask a doctor about a cholesterol test if aged over 40, if there is a family history of high cholesterol or early heart disease, or if there is diabetes, high blood pressure or a kidney condition. See a doctor if muscle pain, weakness or dark urine develops while taking cholesterol medicine.",
    emergencySigns:
      "there is chest pain, pressure or tightness that may spread to the arm, jaw, neck or back, sudden breathlessness with sweating or nausea, sudden weakness or numbness of the face, arm or leg, slurred speech, a drooping face, or sudden loss of vision",
    faqs:
      "Q: Can thin people have high cholesterol?\nA: Yes. Genes play a large part, so people of any size can have high cholesterol.\nQ: Is ghee bad for cholesterol?\nA: Ghee is high in saturated fat, which raises LDL cholesterol in many people, so health authorities suggest using it sparingly.\nQ: Is red yeast rice a natural alternative to statins?\nA: It can contain the same chemical as a statin, the amount varies widely, and some products contain a kidney toxin. It is not a safe swap for prescribed medicine.\nQ: Can I stop my statin once my cholesterol is normal?\nA: Usually the normal result shows the medicine is working. Stopping it without the doctor's advice lets cholesterol rise again.",
    sources: [S.nhsChol, S.mlpChol, S.redYeast, S.garlic, S.homoeo, S.ayur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "High cholesterol explained: causes, tests, statins and diet, plus an honest look at garlic, red yeast rice, Ayurveda and homoeopathy.",
  },

  // ───────────────────────────── Type 2 diabetes ─────────────────────────────
  {
    slug: "type-2-diabetes",
    summary:
      "Type 2 diabetes is a long-term condition in which the hormone insulin does not work properly or there is not enough of it, so blood sugar (glucose) stays too high. Over years, high blood sugar can damage the eyes, kidneys, nerves, feet, heart and blood vessels. It can be controlled with diet, activity, weight management and prescribed medicine, and good control greatly lowers the risk of complications. " + NEVER_STOP,
    causes:
      "Type 2 diabetes develops when the body becomes resistant to insulin and the pancreas can no longer make enough to keep blood sugar normal. Excess body weight (especially around the waist), physical inactivity, unhealthy diet, ageing and genes all contribute. It runs strongly in families and is more common in people of South Asian, African and African-Caribbean origin, often at a younger age and lower body weight.",
    symptoms:
      "Many people have no symptoms for years. When symptoms happen they can include feeling very tired, passing urine more often, constant thirst, losing weight without trying, blurred vision, cuts or wounds that heal slowly, and itching around the genitals or repeated thrush. Symptoms often develop gradually and may be mistaken for getting older or being busy.",
    riskFactors:
      "Being overweight, a large waist, inactivity, a family history of diabetes, South Asian, African or African-Caribbean background, increasing age, previous diabetes in pregnancy (gestational diabetes), polycystic ovary syndrome, prediabetes, high blood pressure and high cholesterol.",
    diagnosis:
      "Diabetes is diagnosed with blood tests: HbA1c (average blood sugar over about three months), a fasting blood glucose test or, in some cases, an oral glucose tolerance test. Doctors also check blood pressure, cholesterol, kidney function, eyes and feet, because diabetes affects all of these.",
    conventionalCare:
      "Treatment starts with diet, activity and weight management, with education and support. Most people also need medicine. Doctors commonly use metformin, SGLT2 inhibitors, GLP-1 receptor agonists, DPP-4 inhibitors, sulfonylureas and, when needed, insulin. Treatment also aims to control blood pressure and cholesterol. Regular checks include HbA1c, kidney tests, eye screening and foot checks. The doctor decides which medicines suit each person.",
    selfCare:
      "Eat regular balanced meals built around vegetables, pulses, whole grains and protein, with fewer sugary drinks, sweets and refined starch such as white rice, maida and white bread. Be active most days and break up long periods of sitting. Aim for gradual weight loss if overweight. Take medicine as prescribed. If advised, check blood sugar at home and know the signs of low blood sugar. Check the feet daily for cuts, blisters or colour change. Do not smoke, keep alcohol low, and attend eye, foot and kidney checks.",
    prevention:
      "For people at risk, keeping a healthy weight, regular physical activity, a diet with plenty of fibre and few sugary drinks, and not smoking can prevent or delay type 2 diabetes. Regular blood tests in people at higher risk find it early.",
    premiumGuide:
      "Stages: type 2 diabetes usually follows a period of insulin resistance and prediabetes, when blood sugar is higher than normal but not yet in the diabetes range. After diagnosis, it often changes over the years; many people need more or different medicine with time, which is part of the condition, not a personal failure. Some people with recent diabetes who lose a large amount of weight can bring blood sugar back to the normal range (remission), but this needs medical supervision and ongoing checks.\n\nComplications: long-term high blood sugar can damage the small blood vessels of the eyes (retinopathy), kidneys (nephropathy) and nerves (neuropathy), and raise the risk of heart attack, stroke and foot ulcers. Good control of blood sugar, blood pressure and cholesterol and not smoking reduce these risks.\n\nLiving with it day to day: learn how food, activity, illness and stress affect blood sugar. People taking insulin or sulfonylureas need to know the signs of low blood sugar (shakiness, sweating, hunger, confusion) and what to do. During illness with vomiting, diarrhoea or fever, contact a doctor for sick-day advice rather than stopping medicine on your own.\n\nGeneral dietary guidance: fill half the plate with vegetables, a quarter with protein (dal, pulses, eggs, fish, paneer, chicken) and a quarter with whole grains such as brown rice, millets, whole-wheat roti or oats. Limit sweets, fruit juice, sugary drinks and fried snacks; whole fruit in moderate portions is usually fine. Meal timing, portions and carbohydrate amounts depend on the medicines taken and need personalising by a doctor or dietitian, especially for people on insulin, during fasting (such as religious fasts) or with kidney disease. Do not start a very strict diet without advice.\n\nWhat to ask a practitioner: What is my target HbA1c? Do I need to check my sugar at home? Can my medicine cause low sugar? How often should my eyes, feet and kidneys be checked? Is any herb or supplement I am using safe with my medicines?",
    naturalApproaches:
      "Weight loss, regular physical activity and a balanced high-fibre diet are strongly supported by evidence and are part of standard care. Yoga and structured exercise may help blood sugar and wellbeing, although studies vary in quality. Several herbs and spices have been studied with mixed, mostly low-quality results, and herbs that lower blood sugar can cause dangerously low sugar (hypoglycaemia) when taken with diabetes medicines. " + NEVER_STOP,
    homoeopathyInfo:
      "Homoeopaths traditionally choose an individualised remedy based on the person's overall symptoms and constitution rather than on blood sugar alone. " + HOMOEO_EVIDENCE + " Homoeopathy must not delay or replace medical assessment, blood sugar monitoring or prescribed diabetes medicine, and insulin or tablets must never be stopped in favour of it.",
    ayurvedaInfo:
      "Ayurveda describes diabetes under prameha, a group of urinary disorders, with madhumeha ('honey urine') the form closest to diabetes. It is linked to kapha imbalance, overeating heavy and sweet food, inactivity and excess sleep. Traditional management stresses diet (less sweet, heavy and oily food), regular exercise, yoga and daily routine. Herbs traditionally used include gudmar (Gymnema), bitter gourd (karela), fenugreek (methi), jamun seed, turmeric (haridra) and amalaki. NCCIH notes that a small short-term trial of an Ayurvedic formulation suggested benefit but study designs were not adequate to draw firm conclusions; overall the evidence is small and low quality. Herbs that lower blood sugar can add to the effect of diabetes medicines and cause hypoglycaemia. " + AYUR_SAFETY,
    herbalInfo:
      "NCCIH reports that research on herbal supplements for diabetes is limited and has not proven any of them effective. Cinnamon studies are hard to interpret and it is unclear whether it helps; cassia cinnamon contains coumarin, which may harm the liver in sensitive people. Fenugreek may lower blood sugar but many studies were not high quality; it is not safe in pregnancy beyond food amounts and can cause digestive upset and allergy. Bitter gourd (bitter melon) has limited research. Chromium has mixed findings with occasional reports of kidney and liver harm. Because these can all lower blood sugar, combining them with insulin, sulfonylureas or other diabetes medicines can cause hypoglycaemia; always tell the doctor and monitor blood sugar.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Lifestyle change is well proven, but herbs such as cinnamon, fenugreek and bitter gourd have only small or low-quality studies, carry a risk of low blood sugar with medicines, and homoeopathy has no evidence beyond placebo.",
    precautions:
      "Never stop or reduce insulin or diabetes tablets without medical advice; very high blood sugar can become life-threatening. Blood-sugar-lowering herbs (bitter gourd, fenugreek, cinnamon, gudmar, chromium and others) can cause hypoglycaemia with diabetes medicines. Some Ayurvedic and 'herbal' diabetes products have been found to contain undeclared prescription drugs or heavy metals. Diabetes in pregnancy needs specialist care; fenugreek is unsafe in pregnancy beyond food amounts. People with kidney or liver disease need medical advice before any supplement. Foot wounds should never be treated with home remedies alone.",
    seekHelp:
      "See a doctor if there is constant thirst, frequent urination, unexplained weight loss, blurred vision, slow-healing wounds or repeated infections; if blood sugar readings stay above the target agreed with the doctor; if there are frequent low sugar episodes; or if a foot sore, colour change or numbness develops.",
    emergencySigns:
      "a person with diabetes is confused, very drowsy, having a seizure or unconscious, low blood sugar does not improve after taking sugar, there is vomiting with deep fast breathing, fruity-smelling breath or severe tummy pain, there is extreme thirst with confusion, or there is chest pain or sudden weakness of the face, arm or leg",
    faqs:
      "Q: Can type 2 diabetes go away?\nA: It can be controlled, and some people who lose a lot of weight early on bring their blood sugar back to normal (remission), but it can return, so regular checks continue.\nQ: Can bitter gourd or methi replace my tablets?\nA: No. Their effects are uncertain, and combined with medicines they can make blood sugar fall too low. Stopping medicine is dangerous.\nQ: Is fruit allowed?\nA: Whole fruit in sensible portions is usually part of a healthy diet; fruit juice raises sugar quickly. A dietitian can personalise advice.\nQ: Why are eye and foot checks needed?\nA: Diabetes can damage the eyes and feet without early symptoms, and checks find problems while they are treatable.",
    sources: [S.nhsT2d, S.nhsT2dSymptoms, S.nhsT2dTreat, S.nhsHypo, S.whoDiab, S.diabSupp, S.fenugreek, S.cinnamon, S.homoeo, S.ayur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "Type 2 diabetes: signs, tests, treatment and diet, with honest evidence on bitter gourd, methi, cinnamon, Ayurveda and the risk of low sugar.",
  },

  // ───────────────────────────── Obesity ─────────────────────────────
  {
    slug: "obesity",
    summary:
      "Obesity is a long-term condition in which excess body fat builds up to a level that can harm health. It raises the risk of type 2 diabetes, heart disease, stroke, high blood pressure, fatty liver, joint problems, sleep apnoea and some cancers. It results from a mix of environment, lifestyle, genes and health conditions, not simply willpower. Even modest weight loss can improve health, and support is available.",
    causes:
      "Weight gain happens when more energy is taken in from food and drink than the body uses over time. Environments with easy access to cheap, high-fat, high-sugar food and little room for activity are major drivers. Genes, poor sleep, stress, some medicines (such as steroids, some antidepressants and some diabetes and epilepsy medicines), an underactive thyroid, polycystic ovary syndrome, Cushing's syndrome and menopause can also contribute.",
    symptoms:
      "Obesity itself is defined by measurement rather than symptoms, but people may notice breathlessness, tiredness, joint and back pain, snoring or daytime sleepiness, sweating, skin problems and low mood. Some notice that weight gathers mainly around the waist, which carries the higher health risk.",
    riskFactors:
      "Family history, inactive work or lifestyle, diets high in processed food and sugary drinks, short sleep, stress, certain medicines, hormonal conditions, menopause, quitting smoking without support, and some ethnic backgrounds (such as South Asian), in whom health risks start at a lower body weight.",
    diagnosis:
      "Doctors usually use body mass index (BMI) together with waist measurement or waist-to-height ratio; waist should ideally be less than half of height. Lower BMI thresholds apply to people of South Asian, Chinese and some other backgrounds because health risks rise at lower weights. BMI cannot tell fat from muscle, so the doctor also considers blood pressure, blood sugar, cholesterol and other health problems, and may check for causes such as an underactive thyroid.",
    conventionalCare:
      "Care starts with support for diet, activity and behaviour change, often through weight management programmes that may include coaching, cognitive behavioural therapy and group support. Some people are offered weight-loss medicines, such as GLP-1 receptor agonists, GIP/GLP-1 agonists or orlistat, alongside lifestyle change. Bariatric (weight-loss) surgery may be offered for severe obesity, especially with diabetes or other conditions. Related conditions such as diabetes and high blood pressure are treated at the same time. A doctor decides which options are suitable.",
    selfCare:
      "Set realistic goals; steady loss is easier to keep off. Eat regular meals with plenty of vegetables, pulses and protein, choose whole grains, and cut down on sugary drinks, sweets, fried snacks and large portions. Build activity into the day, such as walking, cycling or yoga, and reduce sitting. Sleep well and find non-food ways to cope with stress. Keeping a food and activity diary can help. Seek support early; weight stigma is common, and kindness to oneself helps long-term change.",
    prevention:
      "Healthy family eating habits, limiting sugary drinks and ultra-processed food, regular activity, enough sleep and limited screen time help prevent excess weight gain in children and adults. Regular checks of weight and waist help spot gradual gain early.",
    premiumGuide:
      "Classes: doctors describe overweight and several classes of obesity based on BMI, with lower cut-offs for South Asian and some other populations. Fat stored around the waist (central obesity) carries more risk for diabetes and heart disease than fat stored elsewhere. Obesity in childhood often continues into adulthood, so early family support matters.\n\nThe usual course: weight often rises slowly over years. The body resists weight loss by increasing hunger and lowering energy use, which is why many people regain weight after a diet. This is biology, not weakness. Long-term support, sometimes with medicine or surgery, helps people keep weight off. Losing even five to ten percent of body weight can lower blood pressure, blood sugar and joint pain.\n\nLiving with it: focus on health gains, such as better sleep, energy, fitness and blood results, not only the number on the scale. Joint pain and breathlessness can make exercise hard; walking, swimming, cycling, chair exercises or physiotherapy-guided programmes are good starting points. Low mood and comfort eating are common; talking therapies can help.\n\nGeneral dietary guidance: no single diet works best for everyone; the best plan is one that can be kept up. Useful principles are smaller portions, more vegetables and fibre, enough protein, fewer sugary drinks and snacks, less fried and processed food, and mindful eating without screens. Very low calorie diets, meal replacements and fasting plans should only be used with medical or dietetic supervision, especially for people taking diabetes or blood pressure medicine, who may need their medicine adjusted; these plans need personalising.\n\nWhat to ask a practitioner: What is a healthy target for me? Are any of my medicines or health conditions affecting my weight? Am I eligible for a weight management programme, medicine or surgery? How should my diabetes or blood pressure medicine change as I lose weight?",
    naturalApproaches:
      "Diet change, regular physical activity, better sleep and behavioural support are the evidence-based natural approaches and are part of mainstream care. Yoga and mindfulness may help with stress and eating habits, although effects on weight are modest. Weight-loss supplements have weak evidence, and some products sold as natural have been found to contain hidden prescription drugs or other unlisted ingredients.",
    homoeopathyInfo:
      "Homoeopaths traditionally consider the person's overall constitution, appetite, habits and emotional state when choosing an individualised remedy. " + HOMOEO_EVIDENCE + " Homoeopathy must not delay or replace medical assessment, investigation of causes such as thyroid disease, or proven weight management support.",
    ayurvedaInfo:
      "Ayurveda describes obesity as sthaulya or medoroga, an excess of medo dhatu (fat tissue) linked to kapha imbalance, heavy and oily food, overeating, daytime sleep and inactivity. Traditional management focuses on a lighter diet, regular exercise (vyayama), avoiding daytime sleep, routine and, in some traditions, dry powder massage (udvartana). Herbs traditionally used include guggulu, triphala, musta and vidanga. Studies are generally small and of low quality, and no Ayurvedic herb has been shown to produce meaningful long-term weight loss on its own. " + AYUR_SAFETY,
    herbalInfo:
      "NCCIH reports that green tea may have a modest effect on body weight, but liver injury has been reported, mainly with concentrated green tea extracts in tablet or capsule form. Garcinia, raspberry ketone, bitter orange and many other 'fat burner' products have little reliable evidence; stimulant products can raise heart rate and blood pressure. Some weight-loss supplements have been found to contain undeclared prescription drugs. Fibre supplements may help fullness but evidence for weight loss is modest. Check any product with a pharmacist, especially with heart, liver or kidney conditions.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Diet, activity and behavioural support are well proven, but weight-loss herbs and supplements have weak evidence and some carry safety risks, and homoeopathy has no evidence beyond placebo.",
    precautions:
      "Avoid weight-loss products that promise rapid results or are sold online without clear ingredients; some contain hidden drugs or stimulants. Green tea extracts have been linked to liver injury. Very low calorie diets and fasting can cause low blood sugar or other problems in people taking diabetes or blood pressure medicine and should be supervised. Weight-loss products and dieting are not advised in pregnancy or breastfeeding. People with heart, liver or kidney disease or an eating disorder need medical advice before any weight-loss plan.",
    seekHelp:
      "See a doctor for support with weight, especially if there is breathlessness, loud snoring with daytime sleepiness, joint pain limiting activity, signs of diabetes (thirst, frequent urination), low mood or binge eating, or unexplained rapid weight gain or loss.",
    emergencySigns:
      "there is chest pain or pressure, sudden severe breathlessness, sudden weakness or numbness of the face, arm or leg or slurred speech, a fast or pounding heartbeat with fainting after taking a weight-loss product, or yellowing of the skin or eyes with dark urine and severe tummy pain",
    faqs:
      "Q: Is obesity just about willpower?\nA: No. Genes, environment, sleep, stress, medicines and hormones all play a part, and the body actively resists weight loss.\nQ: Do slimming teas or fat burners work?\nA: Good evidence is lacking, and some have contained hidden drugs or stimulants that can be harmful.\nQ: How much weight loss makes a difference?\nA: Losing five to ten percent of body weight can improve blood pressure, blood sugar and joint pain.\nQ: Are weight-loss medicines safe?\nA: Approved medicines can help some people when prescribed and monitored by a doctor, who weighs the benefits and side effects.",
    sources: [S.nhsObesity, S.whoObesity, S.greenTea, S.suppWisely, S.homoeo, S.ayur],
    practitionerSystems: ["AYURVEDA", "WELLNESS", "PHYSIOTHERAPY", "HOMOEOPATHY", "HERBAL"],
    seoDescription: "Obesity: causes, BMI and waist checks, treatment options and diet principles, with honest evidence on weight-loss herbs, Ayurveda and homoeopathy.",
  },

  // ───────────────────────────── Insulin resistance and prediabetes ─────────────────────────────
  {
    slug: "insulin-resistance",
    summary:
      "Insulin resistance means the body's muscle, fat and liver cells do not respond well to insulin, so the pancreas has to make more to keep blood sugar normal. Over time blood sugar can rise above normal but not yet into the diabetes range; this is called prediabetes. Prediabetes usually has no symptoms, but it raises the risk of type 2 diabetes and heart disease. Lifestyle change can often bring blood sugar back to normal and prevent or delay diabetes.",
    causes:
      "The exact cause is not fully understood. Excess weight, especially around the waist, physical inactivity, ageing, genes and smoking all contribute. Poor sleep, some medicines such as steroids, and hormonal conditions such as polycystic ovary syndrome are linked with insulin resistance.",
    symptoms:
      "Usually there are no symptoms, which is why blood tests in people at risk are important. Some people have darker, velvety patches of skin in body folds such as the neck or armpits, or skin tags. When blood sugar rises further, symptoms of diabetes such as thirst, frequent urination and tiredness may appear.",
    riskFactors:
      "Being overweight, a large waist, age over about 35 to 45, a parent or sibling with diabetes, South Asian, African or African-Caribbean background, inactivity, previous diabetes in pregnancy, polycystic ovary syndrome, high blood pressure, high cholesterol or triglycerides, and metabolic syndrome.",
    diagnosis:
      "Prediabetes is found with blood tests: HbA1c, fasting blood glucose or an oral glucose tolerance test, with results above normal but below the diabetes range. Doctors may also check blood pressure, cholesterol and triglycerides. Tests that measure insulin resistance directly are mainly used in research rather than routine care.",
    conventionalCare:
      "The main treatment is a structured lifestyle programme focused on modest weight loss, regular physical activity and healthy eating; many countries offer diabetes prevention programmes. Large studies have shown lifestyle change lowers the risk of developing type 2 diabetes. Some people, such as those with obesity or previous diabetes in pregnancy, may be offered metformin. Doctors also manage blood pressure and cholesterol and repeat blood tests regularly.",
    selfCare:
      "Move more: brisk walking, cycling, yoga or other activity most days, plus some muscle-strengthening work. Reduce sugary drinks, sweets and refined starch, and eat more vegetables, pulses, whole grains and protein. Aim for gradual weight loss if overweight. Sleep well and manage stress. Stop smoking. Keep follow-up blood tests.",
    prevention:
      "Staying active, keeping a healthy weight and waist, eating a fibre-rich diet with few sugary drinks and not smoking lower the risk. People with risk factors should ask about regular blood sugar testing.",
    premiumGuide:
      "What it is: insulin resistance is a process rather than a single diagnosis; prediabetes is the stage at which blood tests show sugar levels above normal but below the diabetes range. Prediabetes is common; in many countries about one in three adults has it, often without knowing.\n\nThe usual course: without change, many people with prediabetes go on to develop type 2 diabetes within some years. With lifestyle change, many return to normal blood sugar. In a large US study, losing about five to seven percent of body weight with more activity reduced the risk of diabetes, and benefits lasted many years.\n\nLiving with it: think of prediabetes as an early warning and an opportunity. Small, lasting changes matter more than short bursts of dieting. Regular movement helps muscles use sugar even before weight changes. Recheck blood tests as the doctor advises, usually at least yearly.\n\nGeneral dietary guidance: build meals around vegetables, pulses, whole grains such as millets, oats or whole-wheat roti, and protein; cut down on sugary drinks, sweets, fried snacks and large portions of white rice or maida. Pairing carbohydrate with protein and fibre helps steady blood sugar. Personal plans depend on weight, other conditions and medicines and are best made with a doctor or dietitian, especially for people with kidney disease or those taking blood-sugar-lowering medicine.\n\nWhat to ask a practitioner: What do my test results mean? How often should I be retested? Is there a diabetes prevention programme near me? Would medicine help in my situation? Should my blood pressure and cholesterol be checked?",
    naturalApproaches:
      "Lifestyle change (more activity, modest weight loss and a healthy diet) is the best-proven way to reverse prediabetes and is part of standard care. Better sleep and stress management may help. Herbs and spices such as cinnamon, fenugreek and bitter gourd have been studied, mainly in type 2 diabetes, with small or low-quality results; they do not replace lifestyle change and can lower blood sugar too far with diabetes medicines.",
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy based on the person's overall symptoms and constitution. " + HOMOEO_EVIDENCE + " Homoeopathy must not delay blood testing, medical follow-up or proven lifestyle programmes.",
    ayurvedaInfo:
      "Ayurveda would usually consider insulin resistance and prediabetes as early stages of prameha, linked to kapha imbalance, heavy and sweet food, overeating and inactivity. Traditional advice stresses daily exercise, a light diet, avoiding daytime sleep, and yoga. Herbs traditionally used include gudmar (Gymnema), fenugreek (methi), bitter gourd (karela), turmeric and amalaki; research is small and of low quality and mostly in people who already have diabetes. " + AYUR_SAFETY,
    herbalInfo:
      "NCCIH reports that herbal supplements studied for blood sugar, including fenugreek, bitter melon and cinnamon, have not been proven effective, and studies are limited. Cassia cinnamon contains coumarin, which may harm the liver in sensitive people. Fenugreek is not safe in pregnancy beyond food amounts. Chromium has mixed results. Anyone taking diabetes medicine such as metformin should tell the doctor before using any of these, because they may add to its effect.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Lifestyle programmes are well proven to prevent or delay diabetes, but herbal and Ayurvedic products have only small low-quality studies, and homoeopathy has no evidence beyond placebo.",
    precautions:
      "Do not rely on herbs or supplements instead of lifestyle change and follow-up blood tests. If metformin or another medicine is prescribed, do not stop it without advice. Blood-sugar-lowering herbs can add to the effect of diabetes medicines. Fenugreek and many herbs are not advised in pregnancy; prediabetes or high sugar in pregnancy needs medical care. People with liver or kidney disease should get medical advice before any supplement.",
    seekHelp:
      "Ask a doctor for a blood sugar test if there are risk factors such as a family history of diabetes, being overweight, previous diabetes in pregnancy or polycystic ovary syndrome. See a doctor promptly if thirst, frequent urination, unexplained weight loss, blurred vision or repeated infections develop.",
    emergencySigns:
      "there is extreme thirst with confusion or drowsiness, vomiting with deep fast breathing or fruity-smelling breath, sudden chest pain, sudden weakness or numbness of the face, arm or leg, or fainting or a seizure",
    faqs:
      "Q: Is prediabetes the same as diabetes?\nA: No. Blood sugar is above normal but below the diabetes range, and it can often return to normal with lifestyle change.\nQ: How much weight loss helps?\nA: Studies found that losing around five to seven percent of body weight with more activity lowered the risk of diabetes.\nQ: Can methi or cinnamon reverse prediabetes?\nA: Evidence is limited and low quality. They are not a substitute for activity, diet and regular testing.\nQ: How often should I be retested?\nA: Usually at least once a year, or as the doctor advises.",
    sources: [S.niddkPre, S.mlpPre, S.diabSupp, S.cinnamon, S.fenugreek, S.homoeo, S.ayur],
    practitionerSystems: ["AYURVEDA", "WELLNESS", "HERBAL", "HOMOEOPATHY"],
    seoDescription: "Insulin resistance and prediabetes: risk factors, blood tests, lifestyle steps that lower diabetes risk, and honest evidence on herbs and Ayurveda.",
  },

  // ───────────────────────────── Thyroid disorders ─────────────────────────────
  {
    slug: "thyroid-disorders",
    summary:
      "The thyroid is a small gland in the neck that makes hormones controlling the body's metabolism. An underactive thyroid (hypothyroidism) makes too little hormone and slows the body down; an overactive thyroid (hyperthyroidism) makes too much and speeds it up. Both are common, especially in women, and both can be controlled with medical treatment and regular blood tests. " + NEVER_STOP,
    causes:
      "Underactive thyroid is most often caused by Hashimoto's disease, where the immune system attacks the thyroid; other causes include thyroid surgery or radiotherapy, treatment for an overactive thyroid, some medicines and iodine deficiency, which remains important in parts of India and elsewhere. Overactive thyroid is most often caused by Graves' disease, an autoimmune condition, and also by thyroid nodules, thyroid inflammation, some medicines such as amiodarone, and too much iodine.",
    symptoms:
      "Underactive thyroid: tiredness, feeling cold, weight gain, constipation, poor concentration, low mood, dry skin and hair, hair loss, a hoarse voice and irregular or heavy periods, usually developing slowly. Overactive thyroid: nervousness, anxiety, irritability, poor sleep, feeling hot and sweaty, a fast or irregular heartbeat, trembling, weight loss, and sometimes a swelling in the neck (goitre) or eye changes in Graves' disease.",
    riskFactors:
      "Being female, a family history of thyroid disease, other autoimmune conditions such as type 1 diabetes or vitiligo, being after pregnancy, older age, previous neck radiotherapy or thyroid surgery, low or very high iodine intake, and some medicines such as lithium and amiodarone.",
    diagnosis:
      "Thyroid problems are diagnosed with blood tests, mainly thyroid-stimulating hormone (TSH) and thyroxine (T4), sometimes with T3 and thyroid antibodies. The doctor may examine the neck and arrange an ultrasound or other scan if there is a lump or swelling. Biotin supplements can interfere with some thyroid blood tests, so tell the doctor about all supplements before testing.",
    conventionalCare:
      "Underactive thyroid is treated with thyroid hormone replacement (levothyroxine), usually for life, with the amount adjusted using regular blood tests. Overactive thyroid may be treated with anti-thyroid medicines, beta blockers for symptoms, radioactive iodine treatment or surgery, usually chosen with an endocrinologist. Pregnancy needs closer monitoring and often a change in treatment. A doctor decides the treatment and its adjustment.",
    selfCare:
      "Take thyroid medicine exactly as prescribed and keep regular blood tests. Thyroid hormone tablets are usually taken on an empty stomach and apart from calcium, iron and some other medicines and supplements; ask a pharmacist how this applies. Eat a balanced diet, use iodised salt in normal amounts, stay active and get enough sleep. Report palpitations, unusual tiredness or weight change to the doctor, as the treatment may need adjusting.",
    prevention:
      "Most thyroid disease cannot be prevented, but using iodised salt helps prevent iodine deficiency, and avoiding high-dose iodine or kelp supplements avoids iodine-related thyroid problems. People planning pregnancy should ask about iodine needs and thyroid testing, particularly with a family history.",
    premiumGuide:
      "Types: hypothyroidism (underactive) includes Hashimoto's thyroiditis, thyroid problems after surgery or radioiodine, and iodine deficiency. Subclinical hypothyroidism means TSH is slightly raised while T4 is normal; doctors decide whether to treat based on symptoms, levels, age and pregnancy plans. Hyperthyroidism (overactive) includes Graves' disease, toxic nodules and thyroiditis, which may be temporary. Thyroid nodules and goitre are separate issues that may or may not affect hormone levels and sometimes need tests to rule out cancer.\n\nThe usual course: underactive thyroid is usually permanent and managed well with daily hormone replacement, with blood tests until the right amount is found and then usually yearly. Overactive thyroid may settle with anti-thyroid medicine, but can come back, and some people later need radioiodine or surgery, after which they often need hormone replacement.\n\nLiving with it: symptoms can take weeks to improve after treatment starts or changes. Pregnancy changes thyroid hormone needs, so anyone with a thyroid condition who is planning pregnancy or becomes pregnant should tell their doctor promptly. Many medicines, supplements and foods (calcium, iron, soy, high-fibre meals) can affect the absorption of thyroid tablets; keeping a consistent routine helps blood results stay stable.\n\nGeneral dietary guidance: a balanced diet with normal use of iodised salt is suitable for most people. Avoid iodine, kelp or seaweed supplements unless a doctor advises them, because too much iodine can upset thyroid function. Cooked cabbage-family vegetables and soy are fine in normal food amounts for most people; very large amounts or supplements may matter and need personal advice. People with Graves' disease being treated with radioiodine may be given a temporary low-iodine diet by their specialist.\n\nWhat to ask a practitioner: Which type of thyroid problem do I have, and what caused it? How often do I need blood tests? How should I take my tablets around food and other medicines? What should I do if I plan pregnancy? Could any supplement I take affect my thyroid or my test results?",
    naturalApproaches:
      "Natural approaches cannot correct a thyroid hormone imbalance. A balanced diet with adequate iodine, good sleep, stress management and regular activity support general wellbeing. Some supplements can harm thyroid function or interfere with tests: iodine and kelp products can upset thyroid function, ashwagandha is not recommended for people with thyroid disorders, and biotin can distort thyroid blood test results. " + NEVER_STOP,
    homoeopathyInfo:
      "Homoeopaths traditionally take a whole-person history and choose an individualised remedy rather than treating the thyroid result directly. " + HOMOEO_EVIDENCE + " Homoeopathy must not delay thyroid blood tests, specialist care or prescribed treatment, and thyroid hormone replacement or anti-thyroid medicine must never be stopped in favour of it.",
    ayurvedaInfo:
      "Classical Ayurveda describes neck swellings under galaganda (goitre) and related conditions, but does not describe thyroid hormone disorders in modern terms. Modern Ayurvedic practitioners often interpret underactive thyroid in terms of kapha and vata imbalance and weak agni (digestive and metabolic fire), and overactive thyroid in terms of pitta. Herbs traditionally used include kanchanar (Bauhinia variegata), guggulu and ashwagandha. Research is very limited and of low quality. Ashwagandha has been reported to affect thyroid hormone levels; NCCIH advises that it is not recommended for people with thyroid disorders, may interact with thyroid medicine, should be avoided in pregnancy, and has been linked to rare liver injury. " + AYUR_SAFETY,
    herbalInfo:
      "Kelp, seaweed and other iodine-containing products can upset thyroid function, either making an underactive or an overactive thyroid worse, and should be avoided unless a doctor advises them. Ashwagandha is not recommended for people with thyroid disorders (NCCIH). Selenium has been studied in autoimmune thyroiditis with mixed results and should only be taken with medical advice. Biotin, found in many hair, skin and nail supplements, can interfere with thyroid blood tests and lead to wrong results. Supplements marketed for 'thyroid support' may contain thyroid hormone or iodine without clear labelling.",
    evidenceLabel: "INSUFFICIENT",
    evidenceNote:
      "There is no reliable evidence that herbal, Ayurvedic or homoeopathic products can treat thyroid disorders, and some products such as kelp, iodine and ashwagandha may upset thyroid function.",
    precautions:
      "Never stop thyroid hormone or anti-thyroid medicine without medical advice. Avoid kelp, seaweed and iodine supplements unless prescribed. Ashwagandha is not recommended with thyroid disorders and is not advised in pregnancy or breastfeeding. Tell the doctor about biotin before blood tests. Calcium, iron and some other supplements can reduce absorption of thyroid tablets. Pregnancy changes thyroid needs and requires prompt medical review. People with heart disease need careful thyroid management. People with liver disease should avoid herbal products unless advised.",
    seekHelp:
      "See a doctor for blood tests if there is ongoing tiredness, unexplained weight change, feeling unusually cold or hot, palpitations, trembling, changes in periods, a swelling or lump in the neck, or eye bulging or irritation. Tell the doctor promptly about pregnancy or plans for pregnancy.",
    emergencySigns:
      "there is a very fast or irregular heartbeat with chest pain, breathlessness or fainting, high fever with confusion or agitation in someone with an overactive thyroid, severe drowsiness, confusion or very low body temperature in someone with an underactive thyroid, a sore throat with high fever while taking anti-thyroid medicine, or a neck swelling that makes breathing or swallowing difficult",
    faqs:
      "Q: Will I need thyroid tablets for life?\nA: For most people with an underactive thyroid, yes. Regular blood tests make sure the amount is right.\nQ: Can kelp or iodine supplements help my thyroid?\nA: Not usually. Too much iodine can upset thyroid function, so they should only be used if a doctor advises them.\nQ: Is ashwagandha safe with thyroid problems?\nA: NCCIH advises it is not recommended for people with thyroid disorders and it may interact with thyroid medicine.\nQ: Can supplements affect my thyroid blood test?\nA: Yes. Biotin, common in hair and nail products, can give misleading results. Tell the doctor about all supplements.",
    sources: [S.nhsUnder, S.nhsOver, S.hdHypo, S.nhsIodine, S.ashwagandha, S.fdaBiotin, S.homoeo, S.ayur],
    practitionerSystems: ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS"],
    seoDescription: "Underactive and overactive thyroid: signs, blood tests, treatment, diet and iodine, with safety warnings on kelp, ashwagandha and supplements.",
  },

  // ───────────────────────────── Gout ─────────────────────────────
  {
    slug: "gout",
    summary:
      "Gout is a type of arthritis caused by too much uric acid in the blood. The uric acid can form sharp crystals in a joint, causing sudden attacks (flares) of severe pain, swelling, heat and redness, most often in the big toe. Attacks usually settle within one to two weeks, but repeated untreated attacks can damage joints. Gout can be controlled well with treatment and lifestyle changes.",
    causes:
      "Uric acid is made when the body breaks down purines, found in the body and in some foods. Gout develops when the kidneys do not remove enough uric acid or the body makes too much. Genes, excess weight, alcohol (especially beer and spirits), sugary drinks, purine-rich food, dehydration, kidney problems and some medicines, including diuretics, can raise uric acid. Attacks can be triggered by heavy drinking, a large meal, illness with fever, dehydration, injury or surgery.",
    symptoms:
      "A gout attack causes sudden, severe pain in a joint, often starting at night, with hot, swollen, red or shiny skin over the joint. The big toe is most common, but the ankle, foot, knee, wrist, fingers and elbow can be affected. Even light touch from bedclothes may hurt. With long-standing gout, hard lumps of uric acid (tophi) may form under the skin.",
    riskFactors:
      "Being male, increasing age, being after the menopause, being overweight, drinking alcohol, a diet high in red meat, organ meat, some seafood and sugary drinks, a family history, high blood pressure, high cholesterol, diabetes, kidney disease, and taking diuretics or certain other medicines.",
    diagnosis:
      "Doctors diagnose gout from the history and examination of the joint, often with a blood test for uric acid (which can be normal during an attack). Fluid may be taken from the joint to look for crystals and rule out infection. Ultrasound or other imaging may help. The doctor may also check kidney function, blood sugar, cholesterol and blood pressure.",
    conventionalCare:
      "Attacks are usually treated with anti-inflammatory painkillers (NSAIDs), colchicine or corticosteroids, chosen according to other health conditions. For people with frequent attacks, tophi, joint damage or kidney stones, doctors prescribe long-term uric-acid-lowering medicines such as allopurinol or febuxostat, which must be taken regularly even when there are no symptoms. The doctor reviews other medicines that raise uric acid.",
    selfCare:
      "During an attack: take prescribed medicine promptly, rest and raise the limb, cool the joint with an ice pack wrapped in a cloth for short periods, keep bedclothes off it and drink plenty of water unless a doctor has advised otherwise. Long term: lose weight gradually if needed (avoid crash diets and fasting, which can trigger attacks), limit alcohol and sugary drinks, stay well hydrated, stay active with low-impact exercise and keep taking uric-acid-lowering medicine.",
    prevention:
      "Keeping a healthy weight, limiting alcohol and sugary drinks, eating less red meat, organ meat and certain seafood, staying hydrated and taking prescribed uric-acid-lowering treatment help prevent further attacks.",
    premiumGuide:
      "Stages: some people have high uric acid with no symptoms. Acute gout means sudden attacks that settle between episodes. Without treatment, attacks may become more frequent and longer and spread to more joints. Chronic gout can lead to tophi, ongoing joint pain and joint damage. Gout is also linked with kidney stones, kidney disease and heart disease.\n\nThe usual course: a first attack often settles within days to two weeks. Many people have another attack within a year or two. Uric-acid-lowering treatment, taken long term, dissolves crystals over time and reduces attacks. Attacks may happen more often in the first months after starting this treatment, so doctors often give additional medicine to cover that period; this does not mean the treatment is failing.\n\nLiving with it: keep a note of attacks and possible triggers. Have regular uric acid blood tests while treatment is adjusted. Do not stop uric-acid-lowering medicine during an attack unless the doctor advises it. Look after heart health too, as gout often occurs alongside high blood pressure, diabetes and high cholesterol.\n\nGeneral dietary guidance: diet alone rarely controls gout but helps. Limit beer, spirits and sugary drinks, red meat, organ meat (liver, kidney) and some seafood such as anchovies, sardines and shellfish. Vegetables, including those once thought to be high in purines, pulses in normal amounts, low-fat dairy, whole grains and plenty of water are generally fine. People with kidney disease, diabetes or other conditions need personalised advice on protein and fluids.\n\nWhat to ask a practitioner: Do I need long-term uric-acid-lowering treatment? What uric acid level should I aim for? What should I take during an attack? Do any of my medicines raise uric acid? Should my kidneys be checked?",
    naturalApproaches:
      "Weight management, limiting alcohol and sugary drinks, eating less purine-rich meat and seafood, and good hydration are sensible measures recommended by health services, although they rarely control gout alone. A Cochrane review found only low-quality evidence for dietary supplements such as vitamin C and enriched skim milk powder in chronic gout. Cherries are popular, but good-quality trials are lacking. Rest, raising the joint and cold packs help during attacks.",
    homoeopathyInfo:
      "Homoeopaths traditionally choose an individualised remedy based on the character of the pain, the affected joints and the person's overall symptoms. " + HOMOEO_EVIDENCE + " Homoeopathy must not delay medical assessment (a hot swollen joint can also be infection) or replace pain relief and uric-acid-lowering treatment prescribed by a doctor.",
    ayurvedaInfo:
      "Ayurveda describes a condition called vatarakta, involving vata dosha and rakta (blood), that is often compared with gout. Traditional management includes avoiding heavy, sour, fermented and very salty foods, alcohol and excess meat, keeping a regular routine and, in some traditions, purification therapies. Herbs traditionally used include guduchi (giloy), punarnava, amalaki and turmeric. Research is small and of low quality. Reports from India have linked giloy to liver injury in some people. " + AYUR_SAFETY,
    herbalInfo:
      "Few herbal products have been tested in good trials for gout. A Cochrane review found low-quality evidence that vitamin C lowered uric acid less than allopurinol, by an amount probably not clinically important, and no clear benefit from enriched skim milk powder in reducing attacks. Cherry products are widely promoted, but reliable trial evidence is lacking. Turmeric supplements may interact with blood thinners. Some products sold for joint pain contain hidden anti-inflammatory drugs or steroids; check with a pharmacist.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Lifestyle measures help alongside medical treatment, but supplements and herbs have only low-quality evidence and homoeopathy has no evidence beyond placebo.",
    precautions:
      "A hot, swollen joint with fever may be an infection, which is an emergency. Do not stop uric-acid-lowering medicine without the doctor's advice. NSAIDs are unsafe for some people with kidney disease, stomach ulcers, heart failure or those taking blood thinners. Avoid crash diets and fasting, which can trigger attacks. Giloy and some other herbal products have been linked to liver injury. People with kidney or liver disease, and pregnant women, should get medical advice before using any herbal product.",
    seekHelp:
      "See a doctor for any sudden painful, swollen joint, if attacks keep coming back, if lumps appear around joints or ears, if there is kidney stone pain, or if pain does not settle within a few days of treatment.",
    emergencySigns:
      "a hot, swollen, painful joint comes with a high temperature, shivering or feeling very unwell (possible joint infection), there is severe pain in the side or back with fever or vomiting (possible kidney stone infection), or a rash, swelling of the face or difficulty breathing develops after a new medicine",
    faqs:
      "Q: Is gout caused only by diet?\nA: No. Genes and how the kidneys handle uric acid matter most; diet and alcohol can raise the risk and trigger attacks.\nQ: Should I stop allopurinol during an attack?\nA: Usually not. Uric-acid-lowering medicine is normally continued; the doctor will advise.\nQ: Do cherries help gout?\nA: They are popular, but good-quality trials are lacking.\nQ: Can gout be controlled?\nA: Yes. With long-term treatment and lifestyle changes, most people have few or no attacks.",
    sources: [S.nhsGout, S.mlpGout, S.cochraneGout, S.homoeo, S.ayur],
    practitionerSystems: ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "PHYSIOTHERAPY", "WELLNESS"],
    seoDescription: "Gout: causes, attacks, treatment with uric-acid-lowering medicine, diet principles, and honest evidence on supplements, Ayurveda and homoeopathy.",
  },

  // ───────────────────────────── Metabolic syndrome ─────────────────────────────
  {
    slug: "metabolic-syndrome",
    summary:
      "Metabolic syndrome is a group of linked health problems: a large waist, high blood pressure, high blood sugar, high triglycerides and low HDL ('good') cholesterol. Having three or more together greatly raises the risk of type 2 diabetes, heart disease and stroke. It usually causes no symptoms and is found through check-ups and blood tests. Lifestyle change is the main treatment, with medicine for individual problems when needed. " + NEVER_STOP,
    causes:
      "Metabolic syndrome is closely linked to insulin resistance and excess fat around the tummy. Contributing factors include being overweight, little physical activity, a diet high in saturated fat and refined carbohydrate, smoking, heavy alcohol use, genes and ageing. It is more common in people of South Asian and Hispanic background.",
    symptoms:
      "There are usually no symptoms. A large waist may be the only visible sign. If blood sugar becomes high, there may be thirst, frequent urination and tiredness. Some people have darkened skin patches in body folds linked to insulin resistance.",
    riskFactors:
      "Excess weight around the waist, inactivity, a diet high in saturated fat and sugar, smoking, heavy drinking, older age, South Asian or Hispanic background, a family history of diabetes, polycystic ovary syndrome, previous diabetes in pregnancy and fatty liver disease.",
    diagnosis:
      "Doctors check waist measurement, blood pressure, fasting blood sugar or HbA1c, triglycerides and HDL cholesterol. Metabolic syndrome is usually diagnosed when three or more of these are outside healthy limits; the waist cut-offs are lower for South Asian people. The doctor may also check the liver and kidneys.",
    conventionalCare:
      "Lifestyle change comes first: weight loss, regular physical activity, healthier eating and stopping smoking. Doctors treat each risk factor as needed with medicines for blood pressure, cholesterol (such as statins), blood sugar (such as metformin) and sometimes weight. Regular reviews check progress. The doctor decides which medicines are needed.",
    selfCare:
      "Aim for gradual weight loss if overweight, focusing on waist size. Be active most days and reduce long periods of sitting. Eat more vegetables, fruit, pulses and whole grains and less saturated fat, fried food, sweets and sugary drinks. Stop smoking and limit alcohol. Take prescribed medicines regularly and keep follow-up checks.",
    prevention:
      "Keeping a healthy weight and waist, regular physical activity, a balanced diet, not smoking and limiting alcohol reduce the risk. Regular health checks help find high blood pressure, sugar or cholesterol early.",
    premiumGuide:
      "What it includes: the five features are a large waist (central obesity), raised blood pressure, raised fasting blood sugar, raised triglycerides and low HDL cholesterol. Doctors use slightly different definitions, and lower waist cut-offs apply to South Asian populations, who develop metabolic problems at lower body weights.\n\nThe usual course: without change, metabolic syndrome often progresses to type 2 diabetes and raises the risk of heart attack and stroke. It is also linked to fatty liver disease, gout, sleep apnoea, polycystic ovary syndrome and some fertility problems. Each feature improves with lifestyle change, and even modest weight loss and more activity can reverse some or all of them.\n\nLiving with it: treat it as a set of connected problems. Improving one area, such as activity, often helps the others. Track waist size, weight, blood pressure and blood results with the doctor. Sleep, stress and alcohol all affect blood sugar and blood pressure.\n\nGeneral dietary guidance: a Mediterranean-style or traditional Indian diet rich in vegetables, pulses, whole grains, nuts, seeds and modest amounts of healthy oils suits most people. Limit sugary drinks, sweets, refined flour, fried snacks, processed meats and excess salt. Portion size matters. People already taking medicines for diabetes or blood pressure, or with kidney disease, need personalised dietary advice.\n\nWhat to ask a practitioner: Which features of metabolic syndrome do I have? What targets should I aim for? Do I need medicine for any of them? Should I be checked for fatty liver, sleep apnoea or diabetes? How often should I be reviewed?",
    naturalApproaches:
      "Weight loss, regular physical activity, a healthy diet, stopping smoking and limiting alcohol are the evidence-based approaches and form the core of mainstream care. Yoga and stress management may help wellbeing and some measures, though studies vary. Herbs and supplements studied for blood pressure, cholesterol or blood sugar have small or uncertain effects and can interact with medicines. " + NEVER_STOP,
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy based on the whole person rather than the separate test results. " + HOMOEO_EVIDENCE + " Homoeopathy must not delay or replace medical assessment, monitoring of blood pressure, blood sugar and cholesterol, or prescribed treatment.",
    ayurvedaInfo:
      "There is no single classical Ayurvedic term for metabolic syndrome. Modern practitioners often relate it to medoroga and early prameha, with kapha imbalance and impaired agni, linked to heavy food, overeating, daytime sleep and inactivity. Traditional advice centres on a light diet, daily exercise, routine and yoga. Herbs traditionally used include guggulu, triphala, turmeric, fenugreek and arjuna; research is small and of low quality. " + AYUR_SAFETY,
    herbalInfo:
      "Garlic may lower blood pressure and cholesterol to a small extent (NCCIH) and can increase bleeding risk. Herbal products studied for blood sugar, such as cinnamon, fenugreek and bitter melon, have not been proven effective and can lower sugar too far with diabetes medicines. Red yeast rice acts like a statin, varies widely in content and can be contaminated. Liquorice raises blood pressure. Green tea extracts have been linked to liver injury. Check every product with a doctor or pharmacist.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Lifestyle change is well proven to improve metabolic syndrome, but herbal and Ayurvedic products have small or uncertain effects and homoeopathy has no evidence beyond placebo.",
    precautions:
      "Do not stop medicines for blood pressure, cholesterol or blood sugar without advice. Several herbs interact with these medicines: blood-sugar-lowering herbs can cause hypoglycaemia, red yeast rice must not be combined with statins, garlic may increase bleeding, and liquorice raises blood pressure. Pregnant women and people with kidney or liver disease should get medical advice before any supplement.",
    seekHelp:
      "See a doctor for a health check if waist size is increasing, there is a family history of diabetes or early heart disease, or there are signs such as thirst, frequent urination or loud snoring with daytime sleepiness. Keep regular reviews once any feature is found.",
    emergencySigns:
      "there is chest pain or pressure that may spread to the arm, jaw or back, sudden breathlessness, sudden weakness or numbness of the face, arm or leg, slurred speech, sudden loss of vision, or confusion with extreme thirst or vomiting",
    faqs:
      "Q: Is metabolic syndrome a disease?\nA: It is a cluster of risk factors that together raise the risk of diabetes, heart disease and stroke.\nQ: Can it be reversed?\nA: Often, at least in part. Weight loss, activity and a healthy diet improve each feature.\nQ: Why does waist size matter?\nA: Fat around the tummy is closely linked to insulin resistance and heart risk.\nQ: Can herbs treat it?\nA: Some have small effects on single features, but none treats the syndrome, and several interact with medicines.",
    sources: [S.nhsMet, S.nhlbiMet, S.garlic, S.diabSupp, S.homoeo, S.ayur],
    practitionerSystems: ["AYURVEDA", "WELLNESS", "HERBAL", "HOMOEOPATHY"],
    seoDescription: "Metabolic syndrome: the five warning signs, risks, tests, lifestyle treatment and honest evidence on herbs, Ayurveda and homoeopathy.",
  },

  // ───────────────────────────── Anaemia ─────────────────────────────
  {
    slug: "anaemia",
    summary:
      "Anaemia means there are too few healthy red blood cells or too little haemoglobin, the protein that carries oxygen around the body. It causes tiredness, breathlessness and pale skin. It is very common in India, especially in women, children and during pregnancy. Anaemia is a sign of an underlying problem, so the cause must be found; it can signal hidden bleeding or another illness. " + NEVER_STOP,
    causes:
      "The most common cause is iron deficiency, from low iron in the diet, increased needs in pregnancy and childhood, or blood loss through heavy periods, childbirth or bleeding in the stomach or bowel (from ulcers, piles, NSAID painkillers, inflammation or, less often, cancer). Other causes include low vitamin B12 or folate, infections such as malaria, hookworm and tuberculosis, long-term illnesses such as kidney disease, and inherited blood disorders such as thalassaemia and sickle cell disease.",
    symptoms:
      "Common signs include tiredness, weakness, breathlessness on exertion, a pounding or fast heartbeat, headaches, dizziness, feeling cold and pale skin or pale inner eyelids. Iron deficiency may also cause brittle or spoon-shaped nails, a sore tongue, hair loss, restless legs or cravings to eat non-food items such as ice or clay. Vitamin B12 deficiency can cause pins and needles, memory problems and low mood.",
    riskFactors:
      "Heavy periods, pregnancy, young children, vegetarian or vegan diets low in iron or B12, poor diet, frequent blood donation, regular use of NSAIDs or aspirin, stomach or bowel conditions, coeliac disease, intestinal worms, malaria, kidney disease, older age, some medicines such as proton pump inhibitors and metformin (for B12), and a family history of inherited blood disorders.",
    diagnosis:
      "Anaemia is confirmed with a full blood count, which measures haemoglobin and red cell size. Further tests may include ferritin and iron studies, vitamin B12 and folate, kidney function, a stool test for hidden blood, tests for infections or thalassaemia, and sometimes endoscopy or colonoscopy to look for bleeding, especially in men and in women after the menopause.",
    conventionalCare:
      "Treatment depends on the cause. Iron deficiency is treated with iron supplements by mouth, or iron given into a vein when tablets do not work or are not tolerated, while the cause of iron loss is found and treated. B12 deficiency is often treated with injections and folate deficiency with folic acid. Infections, heavy periods, ulcers and other causes are treated directly. Severe anaemia may need a blood transfusion. A doctor decides the treatment and repeats blood tests to check recovery.",
    selfCare:
      "Follow the treatment plan and keep follow-up blood tests. Eat iron-rich foods such as green leafy vegetables, pulses, dried fruit, fortified cereals and, for those who eat them, meat, fish and eggs. Have vitamin C-rich foods such as citrus fruit, amla or tomato with meals to help iron absorption, and avoid tea and coffee around meal times. Keep iron supplements out of reach of children; iron overdose can be fatal in children.",
    prevention:
      "A varied diet rich in iron, folate and B12; treating heavy periods; deworming and malaria prevention where advised; iron and folic acid in pregnancy as recommended by health services; and checking for anaemia in high-risk groups help prevent it.",
    premiumGuide:
      "Types: iron deficiency anaemia is the most common. Vitamin B12 and folate deficiency cause larger red cells (megaloblastic anaemia); pernicious anaemia is an autoimmune cause of B12 deficiency. Anaemia of chronic disease occurs with long-term inflammation, infection or kidney disease. Haemolytic anaemias occur when red cells are destroyed too quickly. Inherited forms include thalassaemia and sickle cell disease, which are common in some communities in India.\n\nWhy the cause matters: anaemia is a sign, not a final diagnosis. In men and in women after the menopause, iron deficiency is often caused by slow bleeding from the stomach or bowel, which may need investigation to rule out ulcers or cancer. Taking iron without finding the cause can hide a serious problem. People with thalassaemia trait can look like they have iron deficiency on simple tests but should not take iron unless it is truly low.\n\nThe usual course: with treatment, haemoglobin usually starts rising within weeks, and iron stores take several months to refill, so treatment often continues after blood counts return to normal. B12 deficiency caused by absorption problems may need lifelong treatment.\n\nGeneral dietary guidance: include iron-rich foods every day, pair them with vitamin C, and leave a gap between meals and tea or coffee. Cooking in iron utensils may add a little iron. Vegetarians and vegans should include pulses, greens, fortified foods and a reliable B12 source. Dietary needs vary in pregnancy, kidney disease and inherited blood disorders and need personalising.\n\nWhat to ask a practitioner: What type of anaemia is it and what caused it? Do I need tests to look for bleeding? How long will treatment last? When will my blood be rechecked? Should my family be tested for thalassaemia?",
    naturalApproaches:
      "A balanced diet rich in iron, folate and vitamin B12, with vitamin C to help iron absorption and less tea or coffee at meals, supports recovery and prevention, as recommended by WHO and the NHS. Diet alone may be too slow to correct established anaemia, and no herb replaces finding the cause and taking the treatment a doctor prescribes. " + NEVER_STOP,
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy based on the person's symptoms and constitution. " + HOMOEO_EVIDENCE + " Homoeopathy must not delay blood tests, investigation for bleeding or other causes, or treatment with iron, vitamin B12 or folic acid when these are needed.",
    ayurvedaInfo:
      "Ayurveda describes pandu roga, a condition of pallor that is often compared with anaemia, linked to pitta imbalance and weak digestion. Traditional management focuses on nourishing diet, treating digestion and herbs such as punarnava, amalaki, guduchi and manjishtha. Some traditional preparations contain processed iron or other metals (bhasmas such as lauha or mandura bhasma); these products can contain lead, mercury or arsenic and must not be used without the supervision of a qualified practitioner and a doctor. Evidence for Ayurvedic treatments in anaemia is small and of low quality. " + AYUR_SAFETY,
    herbalInfo:
      "No herb has been shown to treat anaemia reliably. Foods such as amla (Indian gooseberry), citrus fruit and tomato provide vitamin C that helps iron absorption, and green leafy vegetables, dates, jaggery and pulses provide some iron, but they correct established deficiency slowly at best. Tea and coffee reduce iron absorption. 'Blood tonics' and herbal iron products vary in quality and content; some contain heavy metals or unlisted ingredients. Iron should only be taken when a blood test shows it is needed.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Iron-rich diet and vitamin C support recovery and prevention, but herbal and Ayurvedic products have weak evidence, metal-based preparations carry safety risks, and homoeopathy has no evidence beyond placebo.",
    precautions:
      "Do not take iron without a blood test: excess iron is harmful, and people with thalassaemia or haemochromatosis can be harmed by it. Never stop prescribed iron, B12 or folic acid without advice. Keep iron away from children. Anaemia in men and in women after the menopause needs investigation for bleeding. Pregnancy anaemia needs medical care. Metal-containing Ayurvedic preparations can cause poisoning. People with kidney or liver disease should get medical advice before supplements.",
    seekHelp:
      "See a doctor if there is ongoing tiredness, breathlessness, palpitations or pale skin; heavy or long periods; black or bloody stools; unexplained weight loss; pins and needles or memory problems; or if anaemia does not improve with treatment.",
    emergencySigns:
      "there is chest pain, severe breathlessness at rest, fainting or collapse, vomiting blood or material that looks like coffee grounds, black tarry or heavily bloody stools, very heavy bleeding, or sudden confusion",
    faqs:
      "Q: Is anaemia just a lack of iron?\nA: Often, but not always. B12 or folate deficiency, infections, long-term illness and inherited blood disorders can also cause it, so the cause must be found.\nQ: Can I take iron tablets without a test?\nA: It is best not to. Iron is harmful in excess and can hide a serious problem such as bleeding.\nQ: Do beetroot, pomegranate or jaggery fix anaemia?\nA: They are healthy foods but do not reliably correct established anaemia. Treatment and finding the cause matter most.\nQ: How long does it take to recover?\nA: Haemoglobin usually starts to rise within weeks, but rebuilding iron stores takes months.",
    sources: [S.whoAnaemia, S.nhsIda, S.nhsB12, S.mlpAnaemia, S.homoeo, S.ayur],
    practitionerSystems: ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS"],
    seoDescription: "Anaemia: causes including hidden bleeding, signs, blood tests, treatment and iron-rich diet, with honest evidence on Ayurveda and herbs.",
  },

  // ───────────────────────────── Vitamin deficiencies ─────────────────────────────
  {
    slug: "vitamin-deficiencies",
    summary:
      "Vitamin deficiencies happen when the body does not get or absorb enough of a vitamin it needs. In India and Australia, vitamin D and vitamin B12 deficiency are among the most common, and folate deficiency matters in pregnancy. Deficiencies can cause tiredness, weak bones, nerve problems and anaemia. Testing guides treatment, because taking too much of some vitamins, especially the fat-soluble vitamins A, D, E and K, can be harmful.",
    causes:
      "Common causes include a limited or restricted diet, little sun exposure (vitamin D), vegetarian or vegan diets without a reliable B12 source, problems absorbing nutrients (coeliac disease, inflammatory bowel disease, stomach surgery, pernicious anaemia), heavy alcohol use, kidney or liver disease, increased needs in pregnancy and some medicines, such as metformin and proton pump inhibitors (B12) and some epilepsy medicines (vitamin D and folate).",
    symptoms:
      "Signs depend on the vitamin and are often vague. Vitamin D: bone and muscle pain, weakness, and in children soft bones (rickets). Vitamin B12: tiredness, pale skin, pins and needles, memory problems, low mood and a sore tongue. Folate: tiredness and anaemia. Vitamin A: poor night vision and dry eyes. Vitamin C: bleeding gums and slow wound healing. Many people have no obvious symptoms.",
    riskFactors:
      "Little time outdoors or skin covered for cultural reasons, darker skin, older age, being housebound, pregnancy and breastfeeding, vegetarian or vegan diets, restrictive eating, alcohol misuse, bowel and stomach conditions, weight-loss surgery, kidney or liver disease, and long-term use of certain medicines.",
    diagnosis:
      "A doctor considers diet, symptoms, medicines and medical history, then may order blood tests such as vitamin D, vitamin B12, folate and a full blood count. Further tests may look for a cause, such as coeliac disease or pernicious anaemia, or check bones if vitamin D is very low. Results guide whether supplements are needed and which kind.",
    conventionalCare:
      "Doctors treat confirmed deficiencies with supplements by mouth or injection, chosen and adjusted according to blood tests, and treat the underlying cause, such as an absorption problem or a medicine side effect. B12 deficiency due to poor absorption may need regular injections. Health services also recommend some supplements for specific groups, such as folic acid before and in early pregnancy and vitamin D for people with little sun exposure. The doctor decides the treatment and how long it lasts.",
    selfCare:
      "Eat a varied, balanced diet with vegetables, fruit, whole grains, pulses, dairy or fortified alternatives, and eggs, fish or meat for those who eat them. Get safe regular sunlight on the skin, balancing this with protection from sunburn. Vegetarians and vegans need a reliable B12 source, such as dairy, fortified foods or a supplement. Take supplements only as advised by a health professional and follow the label; more is not better.",
    prevention:
      "A balanced diet, safe sun exposure, fortified foods where useful, and supplements recommended by health services for specific groups (such as pregnancy) prevent most deficiencies. People with risk factors should ask about testing rather than taking high-strength supplements without advice.",
    premiumGuide:
      "Types: water-soluble vitamins (B group and C) are not stored in large amounts, so deficiency can develop when intake or absorption falls, while excess is usually passed in urine, though some, such as vitamin B6, can still cause harm at high intakes over time. Fat-soluble vitamins (A, D, E and K) are stored in the body, so excess builds up and can be harmful: too much vitamin D can raise blood calcium and damage the kidneys and heart, too much vitamin A over many years may weaken bones and is harmful in pregnancy, and vitamin E and K supplements can affect bleeding and blood thinners.\n\nThe usual course: most deficiencies improve over weeks to months with the right treatment, although nerve damage from long-standing B12 deficiency may not fully recover, which is why early treatment matters. If the cause continues, such as an absorption problem, treatment may need to be ongoing.\n\nLiving with it: keep follow-up blood tests so treatment can be adjusted or stopped. Tell every doctor and pharmacist about all vitamins and supplements, as some interact with medicines; vitamin K affects warfarin, and biotin can distort some blood tests. Choose products from reputable sources; NCCIH warns that labels may not match contents.\n\nGeneral dietary guidance: vitamin D comes mainly from sunlight, with smaller amounts from oily fish, egg yolks and fortified foods. B12 comes from animal foods and fortified foods. Folate comes from green leafy vegetables, pulses and fortified grains. Vitamin A comes from dairy, eggs and orange and dark-green vegetables; pregnant women should avoid liver and liver products. Amounts depend on age, pregnancy, health and test results and need personalising by a doctor, pharmacist or dietitian.\n\nWhat to ask a practitioner: Which deficiency do I have and why? Do I need a supplement, and for how long? When should I be retested? Could my medicines be affecting my vitamin levels? Are any of my current supplements unnecessary or risky?",
    naturalApproaches:
      "A varied diet, safe sun exposure and treating the underlying cause are the foundation. Supplements are effective when a deficiency is confirmed, but should be guided by testing and professional advice because high intakes, especially of fat-soluble vitamins, can cause harm. Herbal and homoeopathic products do not correct vitamin deficiencies.",
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy based on the person's overall symptoms. " + HOMOEO_EVIDENCE + " Homoeopathic products contain little or no vitamin content and cannot correct a deficiency; they must not delay testing or proper replacement treatment.",
    ayurvedaInfo:
      "Ayurveda does not describe vitamin deficiencies as such, but emphasises nourishing food, strong digestion (agni) and daily routine, including time in morning sunlight. Foods such as amla, a traditional source of vitamin C, and seasonal fruits and vegetables are valued. There is little research on Ayurvedic treatments for vitamin deficiencies, and they do not replace testing and replacement where a deficiency is confirmed. " + AYUR_SAFETY,
    herbalInfo:
      "Herbal products are not a reliable way to correct vitamin deficiencies. Vitamin supplements themselves are well studied: they help when a deficiency is confirmed, but most research shows multivitamins do not prevent heart disease, cancer or diabetes in people who are not deficient. Supplement quality varies, and some products have contained undeclared ingredients. Vitamin K and high-dose vitamin E can interact with blood thinners; biotin interferes with some lab tests; St John's wort and other herbs interact with many medicines.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Vitamin replacement guided by testing is well established, but herbal, Ayurvedic and homoeopathic products have no reliable evidence for correcting deficiencies.",
    precautions:
      "Do not take high-strength vitamin supplements without testing and advice. Too much vitamin D can raise calcium and harm the kidneys and heart; too much vitamin A can harm bones and is dangerous in pregnancy. People with kidney disease, liver disease, sarcoidosis or high calcium need medical advice before vitamin D. Vitamin K and E affect blood thinners. Keep supplements away from children. Pregnant women should ask a doctor or midwife which supplements are recommended.",
    seekHelp:
      "See a doctor if there is ongoing tiredness, bone or muscle pain, pins and needles, numbness, memory problems, sore tongue, bleeding gums or poor night vision, or if a restricted diet, pregnancy, bowel condition or long-term medicine increases the risk of deficiency.",
    emergencySigns:
      "there is sudden severe weakness, difficulty walking or loss of balance, severe confusion, vomiting with extreme thirst and confusion after taking high-strength vitamin supplements, a child has swallowed adult vitamin or iron supplements, or there is heavy bleeding that will not stop",
    faqs:
      "Q: Should everyone take a multivitamin?\nA: Most people get what they need from a balanced diet. Supplements are useful for specific groups or confirmed deficiencies.\nQ: Can I take too much vitamin D?\nA: Yes. Long-term excess can raise blood calcium and harm the kidneys and heart. Testing and advice guide the right amount.\nQ: Why do vegetarians need to think about B12?\nA: B12 comes mainly from animal foods, so vegetarians and especially vegans need dairy, fortified foods or a supplement.\nQ: Do I need a blood test before taking vitamins?\nA: For high-strength or long-term supplements, testing helps decide whether they are needed and avoids harm.",
    sources: [S.nhsVitamins, S.nhsVitD, S.nhsVitA, S.hdVitD, S.nhsB12, S.suppWisely, S.homoeo, S.ayur],
    practitionerSystems: ["WELLNESS", "AYURVEDA", "HERBAL", "HOMOEOPATHY"],
    seoDescription: "Vitamin D, B12 and other deficiencies: causes, signs, testing, treatment and why taking too much of fat-soluble vitamins can be harmful.",
  },
];
