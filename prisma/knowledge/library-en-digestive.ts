import type { LibraryDraft } from "./library-content";

/** Digestive health: drafted 23 December 2026 for clinical review. Sources checked by the drafter. Nothing here is published until approved. */

const S = {
  nhsHeartburn: "NHS – Heartburn and acid reflux – https://www.nhs.uk/conditions/heartburn-and-acid-reflux/",
  nhsIndigestion: "NHS – Indigestion – https://www.nhs.uk/conditions/indigestion/",
  nhsConstipation: "NHS – Constipation – https://www.nhs.uk/conditions/constipation/",
  nhsPiles: "NHS – Piles (haemorrhoids) – https://www.nhs.uk/conditions/piles-haemorrhoids/",
  nhsIbsSymptoms: "NHS – Symptoms of IBS (irritable bowel syndrome) – https://www.nhs.uk/conditions/irritable-bowel-syndrome-ibs/symptoms/",
  nhsIbsDiet: "NHS – Diet, lifestyle and medicines for IBS – https://www.nhs.uk/conditions/irritable-bowel-syndrome-ibs/diet-lifestyle-and-medicines/",
  nhsBloating: "NHS – Bloating – https://www.nhs.uk/conditions/bloating/",
  nhsMasld: "NHS – Non-alcoholic fatty liver disease (NAFLD) – https://www.nhs.uk/conditions/non-alcoholic-fatty-liver-disease/",
  nhsArld: "NHS – Alcohol-related liver disease (ARLD) – https://www.nhs.uk/conditions/alcohol-related-liver-disease-arld/",
  nhsGastritis: "NHS – Gastritis – https://www.nhs.uk/conditions/gastritis/",
  nhsDv: "NHS – Diarrhoea and vomiting – https://www.nhs.uk/conditions/diarrhoea-and-vomiting/",
  nhsDehydration: "NHS – Dehydration – https://www.nhs.uk/conditions/dehydration/",
  niddkReflux: "NIDDK, National Institutes of Health (US) – Acid Reflux (GER & GERD) in Adults – https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults",
  niddkDyspepsia: "NIDDK, National Institutes of Health (US) – Indigestion (Dyspepsia) – https://www.niddk.nih.gov/health-information/digestive-diseases/indigestion-dyspepsia",
  niddkConstipation: "NIDDK, National Institutes of Health (US) – Constipation – https://www.niddk.nih.gov/health-information/digestive-diseases/constipation",
  niddkHaemorrhoids: "NIDDK, National Institutes of Health (US) – Hemorrhoids – https://www.niddk.nih.gov/health-information/digestive-diseases/hemorrhoids",
  niddkIbs: "NIDDK, National Institutes of Health (US) – Irritable Bowel Syndrome (IBS) – https://www.niddk.nih.gov/health-information/digestive-diseases/irritable-bowel-syndrome",
  niddkGas: "NIDDK, National Institutes of Health (US) – Gas in the Digestive Tract – https://www.niddk.nih.gov/health-information/digestive-diseases/gas-digestive-tract",
  niddkNafld: "NIDDK, National Institutes of Health (US) – Nonalcoholic Fatty Liver Disease (NAFLD) & NASH – https://www.niddk.nih.gov/health-information/liver-disease/nafld-nash",
  niddkGastritis: "NIDDK, National Institutes of Health (US) – Gastritis & Gastropathy – https://www.niddk.nih.gov/health-information/digestive-diseases/gastritis-gastropathy",
  hdIndigestion: "healthdirect Australia – Indigestion (dyspepsia) – https://www.healthdirect.gov.au/indigestion",
  hdConstipation: "healthdirect Australia – Constipation – https://www.healthdirect.gov.au/constipation",
  hdIbs: "healthdirect Australia – Irritable bowel syndrome (IBS) – https://www.healthdirect.gov.au/irritable-bowel-syndrome-ibs",
  hdFattyLiver: "healthdirect Australia – Fatty liver – https://www.healthdirect.gov.au/fatty-liver",
  hdGastro: "healthdirect Australia – Gastroenteritis – https://www.healthdirect.gov.au/gastroenteritis",
  whoDiarrhoea: "World Health Organization – Diarrhoeal disease (fact sheet) – https://www.who.int/news-room/fact-sheets/detail/diarrhoeal-disease",
  nccihHomeo: "NCCIH, National Institutes of Health (US) – Homeopathy: What You Need To Know – https://www.nccih.nih.gov/health/homeopathy",
  nccihAyur: "NCCIH, National Institutes of Health (US) – Ayurvedic Medicine: In Depth – https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  nccihPeppermint: "NCCIH, National Institutes of Health (US) – Peppermint Oil: Usefulness and Safety – https://www.nccih.nih.gov/health/peppermint-oil",
  nccihGinger: "NCCIH, National Institutes of Health (US) – Ginger: Usefulness and Safety – https://www.nccih.nih.gov/health/ginger",
  nccihLicorice: "NCCIH, National Institutes of Health (US) – Licorice Root: Usefulness and Safety – https://www.nccih.nih.gov/health/licorice-root",
  nccihTurmeric: "NCCIH, National Institutes of Health (US) – Turmeric: Usefulness and Safety – https://www.nccih.nih.gov/health/turmeric",
  nccihMilkThistle: "NCCIH, National Institutes of Health (US) – Milk Thistle: Usefulness and Safety – https://www.nccih.nih.gov/health/milk-thistle",
  nccihProbiotics: "NCCIH, National Institutes of Health (US) – Probiotics: Usefulness and Safety – https://www.nccih.nih.gov/health/probiotics-what-you-need-to-know",
  nccihAloe: "NCCIH, National Institutes of Health (US) – Aloe Vera: Usefulness and Safety – https://www.nccih.nih.gov/health/aloe-vera",
};

/** Shared homoeopathy wording: traditional approach plus the honest evidence position. No remedies or potencies. */
const homoeo = (complaint: string) =>
  `Homoeopaths traditionally approach ${complaint} by taking a detailed history of the whole person (the exact pattern of symptoms, what makes them better or worse, diet, sleep, mood and general health) and then choosing an individualised remedy, so two people with the same complaint may be given different remedies. Specific remedies are not listed on this page: they belong in practitioner-approved entries, not general condition pages. On the evidence, reliable reviews have not found that homoeopathy works better than placebo for any health condition. The US National Center for Complementary and Integrative Health (NCCIH) says there is little evidence to support it for any specific condition, the Australian National Health and Medical Research Council (NHMRC) review of 2015 found no reliable evidence that it is effective for any health condition, and the UK House of Commons Science and Technology Committee reached a similar conclusion. Homoeopathy must not delay or take the place of medical assessment and treatment, especially when warning signs are present.`;

/** Shared Ayurveda safety wording. */
const AYUR_SAFETY =
  "Safety: some Ayurvedic products have been found to contain lead, mercury or arsenic at levels that can be harmful (NCCIH; Saper and colleagues, JAMA 2004 and 2008). Herbs can also interact with prescribed medicines. Buy only from licensed manufacturers, tell your doctor and pharmacist about everything taken, and do not use Ayurvedic preparations in pregnancy, while breastfeeding or for children without qualified advice. Never stop a prescribed medicine in favour of an Ayurvedic product.";

const HERBAL_GENERAL =
  "Herbal products sold as supplements are not checked for effectiveness before sale, their strength and purity can vary, and 'natural' does not mean harmless. Check with a doctor or pharmacist before using any herb alongside prescribed medicines, in pregnancy or breastfeeding, or with liver or kidney disease.";

export const LIBRARY_DIGESTIVE: LibraryDraft[] = [
  // ───────────────────────────── Acidity and heartburn ─────────────────────────────
  {
    slug: "acidity",
    summary:
      "Acidity and heartburn describe a burning feeling in the chest or upper tummy, often after meals, caused by stomach acid rising into the food pipe (oesophagus). It is a symptom rather than a disease. Occasional heartburn is very common and usually settles with simple changes. When reflux happens often or causes damage over a long time it is called gastro-oesophageal reflux disease (GERD), and heartburn is also one part of the wider picture of indigestion.",
    causes:
      "The ring of muscle at the bottom of the oesophagus normally stops stomach contents coming back up. Heartburn happens when acid slips past it. Common triggers include large or late meals, fatty, fried or spicy food, coffee, alcohol, chocolate, tomatoes and fizzy drinks, smoking, being overweight, pregnancy, stress, tight clothing around the waist, some painkillers such as ibuprofen and aspirin, and a hiatus hernia (where part of the stomach pushes up into the chest). Often there is no single clear cause.",
    symptoms:
      "A burning feeling rising from the upper tummy into the chest, often after eating or when lying down or bending over; a sour or bitter taste in the mouth; bringing up food or acid (regurgitation); burping; a feeling of fullness; sometimes a hoarse voice, cough or sore throat, especially in the morning.",
    riskFactors:
      "Heartburn is more likely with excess weight around the waist, pregnancy, smoking, regular alcohol, large evening meals, eating close to bedtime, a hiatus hernia, stress, and regular use of anti-inflammatory painkillers. It becomes more common with age.",
    diagnosis:
      "Occasional heartburn is usually recognised from the description of symptoms alone. A doctor or pharmacist asks about triggers, medicines and warning signs. If heartburn happens most days, does not settle with treatment, or comes with warning signs such as difficulty swallowing or weight loss, a doctor may arrange tests such as a check for H. pylori infection or a camera test of the stomach (endoscopy). Chest pain should always be checked to rule out a heart problem.",
    conventionalCare:
      "Mild, occasional heartburn is usually managed with lifestyle changes and pharmacy medicines such as antacids and alginates for short-term relief. If symptoms are frequent, a doctor may prescribe acid-reducing medicines such as proton pump inhibitors or H2 receptor antagonists for a set period, and test for and treat H. pylori infection when appropriate. Medicines that may be causing heartburn are reviewed. A doctor decides which treatment suits each person, and prescribed medicines should not be stopped without talking to the doctor first.",
    selfCare:
      "Eat smaller meals more often rather than large meals, and finish the evening meal three to four hours before bed. Notice and limit personal triggers such as fried, fatty or very spicy food, coffee, alcohol and fizzy drinks. Stop smoking. Aim for a healthy weight, as even modest weight loss can help. Avoid tight belts and waistbands. Raising the head end of the bed (rather than stacking pillows) can ease night-time symptoms. Find ways to relax, as stress can make symptoms feel worse. Ask a pharmacist before taking painkillers.",
    prevention:
      "Regular, moderate-sized meals, a healthy weight, not smoking, keeping alcohol low, leaving a gap between eating and lying down, and avoiding known trigger foods all reduce the chance of heartburn returning.",
    premiumGuide: `How acidity, GERD and indigestion overlap: these three terms are often mixed up. Acidity or heartburn is a symptom: the burning feeling when acid rises into the oesophagus. GERD (gastro-oesophageal reflux disease) is the long-term condition in which reflux happens often or causes complications such as inflammation of the oesophagus. Indigestion (dyspepsia) is a broader term for discomfort in the upper tummy, which may include heartburn, fullness, bloating and nausea. One person can have all three at once. This page covers occasional heartburn; the GERD and indigestion pages cover those conditions.

The usual course: most people get heartburn now and then, usually after a heavy or late meal. It often settles within hours and responds well to simple changes. Heartburn that happens on most days, wakes a person at night, or keeps returning after treatment needs a doctor's review, as it may be GERD or another problem such as a stomach ulcer.

Living with it day to day: keeping a short food and symptom diary for a couple of weeks can show which foods, drinks, meal times or situations bring it on. Triggers vary a lot between people, so there is no single list everyone must avoid. Many people find that the timing and size of meals matter as much as the type of food.

General dietary guidance: regular meals at steady times, plenty of vegetables, whole grains and pulses, lean protein, and less fried, fatty and heavily spiced food suit most people. Water is a better choice than fizzy drinks. Alcohol and coffee are common triggers. Milk may soothe briefly but can make acid production rise afterwards, so it is not a reliable fix. People with diabetes, kidney disease or other conditions should get personalised dietary advice.

Pregnancy: heartburn is common in later pregnancy. Some pharmacy medicines are suitable but others are not, so always ask a midwife, doctor or pharmacist first, and avoid herbal products without advice.

What to ask a practitioner: Could my medicines be causing this? Do I need a test for H. pylori? How long should I use an acid-reducing medicine, and how should I stop it? Which symptoms mean I should come back sooner?`,
    naturalApproaches:
      "Lifestyle measures (meal size and timing, weight, stopping smoking, less alcohol, raising the head of the bed) are the best-supported natural approaches for heartburn. Some people try herbal teas or traditional remedies, but good-quality research on herbs for heartburn is scarce. Some herbs, including peppermint and ginger, can themselves cause heartburn in some people.",
    homoeopathyInfo: homoeo("acidity and heartburn"),
    ayurvedaInfo: `In Ayurveda, sour, burning acidity is traditionally described as amlapitta, linked to an aggravated pitta dosha and weak or disturbed digestive fire (agni). Traditional advice focuses on regular meal times, avoiding very sour, salty, spicy, fried and fermented foods, alcohol and late meals, eating calmly, and cooling foods. Herbs traditionally used include amalaki (Indian gooseberry), yashtimadhu (liquorice root) and shatavari. Research on these for heartburn is limited to small studies, mostly of low quality, so it is not known whether they help. Liquorice containing glycyrrhizin can raise blood pressure, lower potassium and cause an irregular heartbeat, especially in people with high blood pressure, heart or kidney disease. ${AYUR_SAFETY}`,
    herbalInfo: `Few herbs have been studied well for heartburn. Liquorice root has been used traditionally for stomach complaints, but NCCIH reports it is unclear whether liquorice products help digestive symptoms, and liquorice containing glycyrrhizin can raise blood pressure and cause heart rhythm problems. A deglycyrrhizinated form (DGL) has the glycyrrhizin removed, but evidence that it helps heartburn is lacking. Peppermint and ginger, often used for other digestive complaints, can cause or worsen heartburn. ${HERBAL_GENERAL}`,
    evidenceLabel: "TRADITIONAL",
    evidenceNote:
      "Lifestyle changes help many people with heartburn, but herbal, Ayurvedic and homoeopathic remedies for it rest mainly on tradition, with little good-quality research.",
    precautions:
      "Chest pain is not always heartburn: a heart attack can feel like indigestion, so new, severe or unusual chest pain needs urgent checking. Anti-inflammatory painkillers such as ibuprofen and aspirin can worsen acid problems. Antacids can affect how some other medicines are absorbed, so ask a pharmacist about timing. In pregnancy, check every medicine and herbal product with a midwife, doctor or pharmacist. People with high blood pressure, heart or kidney disease should avoid liquorice products. Long-term reliance on pharmacy medicines without a review is not advised.",
    seekHelp:
      "See a doctor if heartburn happens on most days or for more than three weeks, does not improve with pharmacy medicines and lifestyle changes, keeps coming back, or comes with food sticking when swallowing, frequent vomiting, unexplained weight loss, a lump in the tummy, or signs of anaemia such as unusual tiredness or paleness. People over 55 with new or persistent symptoms should be checked promptly.",
    emergencySigns:
      "there is chest pain that is crushing, heavy or spreads to the arm, jaw, neck or back, or comes with breathlessness, sweating, nausea or dizziness; vomit contains blood or looks like coffee grounds; stools are black and sticky; there is sudden, severe tummy pain; or swallowing becomes impossible",
    faqs: `Q: Is acidity the same as GERD?
A: Not quite. Acidity or heartburn is a symptom. GERD is the long-term condition in which reflux happens often or causes damage. Frequent heartburn may be a sign of GERD and should be checked by a doctor.
Q: Can heartburn be mistaken for a heart problem?
A: Yes. Pain from a heart attack can feel like indigestion. Chest pain that is severe, spreads to the arm or jaw, or comes with breathlessness or sweating needs an emergency call.
Q: Does cold milk help acidity?
A: It may soothe for a short while, but it is not a reliable treatment and can sometimes make symptoms return later.
Q: Is it safe to take antacids for a long time?
A: Pharmacy antacids are meant for short-term relief. Needing them often is a reason to see a doctor.`,
    sources: [S.nhsHeartburn, S.niddkReflux, S.nhsIndigestion, S.hdIndigestion, S.nccihLicorice, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS"],
    seoDescription: "Acidity and heartburn: causes, triggers, self-care, when chest pain is an emergency, and what natural approaches can and cannot do.",
  },

  // ───────────────────────────── GERD ─────────────────────────────
  {
    slug: "gerd",
    summary:
      "Gastro-oesophageal reflux disease (GERD, also called GORD) is a long-term condition in which stomach contents flow back into the food pipe (oesophagus) often enough to cause repeated symptoms or damage. Heartburn and regurgitation are the main symptoms. GERD differs from occasional heartburn by how often it happens and its risk of complications, and it often overlaps with indigestion. It can be controlled with lifestyle changes and medical treatment.",
    causes:
      "GERD usually develops when the ring of muscle at the lower end of the oesophagus (the lower oesophageal sphincter) is weak or relaxes at the wrong times. Contributing factors include excess weight, especially around the waist, a hiatus hernia, pregnancy, smoking, alcohol, large or late meals, slow stomach emptying, and some medicines, including anti-inflammatory painkillers and some medicines for blood pressure, asthma and anxiety.",
    symptoms:
      "Heartburn on several days a week; acid or food coming back into the throat or mouth; a sour taste; pain or discomfort in the upper tummy or behind the breastbone; symptoms worse after meals, when lying down or bending; a long-lasting cough, hoarse voice or sore throat; a feeling of a lump in the throat; bad breath; and in some people, worsening asthma or disturbed sleep.",
    riskFactors:
      "Excess weight, pregnancy, smoking, a hiatus hernia, regular alcohol, eating large meals late at night, connective tissue disorders such as scleroderma, older age, and regular use of anti-inflammatory painkillers all increase the risk of GERD.",
    diagnosis:
      "GERD is often recognised from typical symptoms and how they respond to acid-reducing treatment. A doctor will ask about warning signs. If symptoms do not improve, are severe, or warning signs are present, tests may include an endoscopy (a thin camera passed into the oesophagus and stomach), a test for H. pylori, monitoring of acid levels in the oesophagus over a day or two, or tests of how the oesophagus muscles work.",
    conventionalCare:
      "Treatment starts with lifestyle changes. Doctors commonly prescribe proton pump inhibitors for a course, then review whether a lower level of treatment or as-needed use is enough; H2 receptor antagonists, antacids and alginates are other options. Some people need long-term treatment. If medicines do not control symptoms, or for a large hiatus hernia, a specialist may discuss surgery or endoscopic procedures to strengthen the valve. People with complications such as Barrett's oesophagus may be offered regular endoscopy checks. A doctor decides the right plan, and prescribed medicines should not be stopped suddenly without advice.",
    selfCare:
      "Keep a healthy weight; losing excess weight is one of the most effective changes. Eat smaller meals and finish eating two to three hours or more before lying down. Raise the head end of the bed with blocks or a wedge rather than extra pillows. Stop smoking and keep alcohol low. Identify and limit personal trigger foods and drinks. Avoid tight clothing at the waist. Take time over meals and manage stress. Ask a pharmacist or doctor before using anti-inflammatory painkillers.",
    prevention:
      "A healthy weight, not smoking, moderate alcohol, avoiding late heavy meals, regular physical activity and reviewing medicines that worsen reflux all lower the risk of GERD developing or flaring.",
    premiumGuide: `GERD compared with acidity and indigestion: occasional heartburn is a symptom almost everyone gets at some point. GERD is the long-term disease, where reflux happens regularly (often on two or more days a week) or causes harm. Indigestion is the wider term for upper tummy discomfort, which may or may not involve reflux. Many people with GERD also describe indigestion, and the advice on all three pages overlaps.

Types: some people have reflux symptoms with visible inflammation of the oesophagus on endoscopy (erosive oesophagitis). Many have symptoms but a normal-looking oesophagus (non-erosive reflux disease). Some have mainly throat or voice symptoms, sometimes called laryngopharyngeal reflux.

Possible complications: over years, acid can inflame the oesophagus, cause narrowing (a stricture) that makes swallowing difficult, or lead to Barrett's oesophagus, a change in the lining that slightly increases the risk of oesophageal cancer. Most people with GERD never develop these, but persistent or changing symptoms should be reviewed.

The usual course: GERD tends to come and go. Many people control it well with lifestyle changes and medicine, and some can reduce or stop medicine over time under medical guidance. Others need long-term treatment. Symptoms often return if weight increases or trigger habits return.

Living with it day to day: planning the evening meal earlier, raising the bed head, and keeping a symptom diary are practical steps. Bending, heavy lifting and tight waistbands soon after meals can bring symptoms on.

General dietary guidance: regular, moderate meals built around vegetables, whole grains, pulses and lean protein, with less fried and fatty food, suit most people. Common triggers include alcohol, coffee, chocolate, citrus, tomatoes, peppermint, spicy dishes and fizzy drinks, but triggers vary, so avoid cutting out whole food groups without reason. People with other conditions such as diabetes or kidney disease need personalised dietary advice from a doctor or dietitian.

What to ask a practitioner: Do I need an endoscopy? How long should I take acid-reducing medicine, and how should I reduce it? Are any of my other medicines making reflux worse? Is surgery worth discussing? Which symptoms should make me come back quickly?`,
    naturalApproaches:
      "Weight loss, meal timing, raising the bed head, stopping smoking and limiting alcohol are the natural measures with the best support for GERD. Herbal, Ayurvedic and homoeopathic approaches have not been shown in good-quality studies to control GERD or prevent its complications, and they should only be used alongside medical care, not in place of it.",
    homoeopathyInfo: homoeo("long-term reflux"),
    ayurvedaInfo: `Ayurveda traditionally groups reflux and sour burning under amlapitta, an imbalance of pitta dosha with weakened digestion (mandagni). Traditional care emphasises regular, early meals, avoiding sour, salty, spicy, fermented and fried foods and alcohol, not lying down after eating, and calming practices. Herbs traditionally used include amalaki, yashtimadhu (liquorice) and guduchi. Research is limited to small studies that are mostly low quality, and none shows that these herbs prevent complications such as Barrett's oesophagus. Liquorice with glycyrrhizin can raise blood pressure and affect heart rhythm. Guduchi (giloy) products have been linked by some Indian liver specialists to cases of liver injury, a link that is still debated. ${AYUR_SAFETY}`,
    herbalInfo: `No herb has good evidence for controlling GERD. Liquorice root has a long traditional use for the stomach, but NCCIH says it is unclear whether it helps digestive symptoms, and glycyrrhizin can raise blood pressure and cause an irregular heartbeat. Peppermint relaxes the lower oesophageal valve and can make reflux worse. Ginger can cause heartburn in some people. ${HERBAL_GENERAL}`,
    evidenceLabel: "INSUFFICIENT",
    evidenceNote:
      "Lifestyle measures help GERD, but there is not enough good-quality evidence that herbal, Ayurvedic or homoeopathic remedies control it or prevent its complications.",
    precautions:
      "Do not stop prescribed acid-reducing medicines suddenly without advice, as symptoms can rebound. Long-term acid-reducing treatment should be reviewed regularly by a doctor. Chest pain should never be assumed to be reflux. Liquorice products are unsafe for people with high blood pressure, heart or kidney disease, or those taking diuretics or heart medicines. In pregnancy, check every medicine and herbal product with a midwife or doctor. Peppermint can worsen reflux.",
    seekHelp:
      "See a doctor if reflux symptoms occur on most days, wake a person at night, persist despite treatment, or return quickly after stopping medicine; or with difficulty or pain when swallowing, food sticking, repeated vomiting, unexplained weight loss, a persistent cough or hoarse voice, or signs of anaemia. Anyone over 55 with new, persistent reflux should see a doctor promptly.",
    emergencySigns:
      "there is chest pain that is crushing or spreads to the arm, jaw, neck or back, or comes with breathlessness, sweating or dizziness; vomit contains blood or looks like coffee grounds; stools are black and tarry; food is stuck and even saliva cannot be swallowed; or there is sudden severe tummy pain",
    faqs: `Q: How is GERD different from ordinary acidity?
A: Acidity or heartburn is a symptom that most people get now and then. GERD is the long-term condition where reflux happens regularly or causes damage to the oesophagus.
Q: Can GERD be treated without medicine?
A: Some people control mild GERD with weight loss, meal timing and other lifestyle changes. Others need medicine. A doctor can help decide.
Q: Is it safe to take acid-reducing medicine for years?
A: Some people need long-term treatment, and doctors weigh the benefits against possible risks. The plan should be reviewed regularly rather than stopped or continued without advice.
Q: Does GERD lead to cancer?
A: Most people with GERD never develop cancer. Long-standing reflux can cause Barrett's oesophagus, which slightly raises the risk, so persistent symptoms deserve a check.`,
    sources: [S.niddkReflux, S.nhsHeartburn, S.hdIndigestion, S.nhsIndigestion, S.nccihLicorice, S.nccihPeppermint, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS"],
    seoDescription: "GERD (GORD): long-term acid reflux explained, how it differs from heartburn, complications, treatment and honest evidence on natural approaches.",
  },

  // ───────────────────────────── Constipation ─────────────────────────────
  {
    slug: "constipation",
    summary:
      "Constipation means passing stools less often than usual, or passing hard, dry or lumpy stools that are difficult to push out, sometimes with a feeling of not being fully emptied. It is common at all ages, especially in pregnancy, after childbirth and in older people. Most constipation improves with more fibre, fluids, activity and good toilet habits.",
    causes:
      "Common causes include too little fibre, not drinking enough fluids, low physical activity or long periods of sitting or lying down, ignoring the urge to go, changes in routine or travel, stress and anxiety, and pregnancy. Many medicines cause constipation, including opioid painkillers, some antidepressants, iron supplements and some antacids. Conditions such as an underactive thyroid, diabetes, Parkinson's disease, irritable bowel syndrome and, rarely, bowel cancer or a blockage can also cause it.",
    symptoms:
      "Going to the toilet less often than usual; hard, dry or lumpy stools; straining; pain when passing stools; a feeling that the bowel has not fully emptied; tummy ache, bloating or feeling sick; and sometimes leaking of loose stool around a hard blockage (faecal impaction), especially in older people.",
    riskFactors:
      "Constipation is more likely in women, during pregnancy and after childbirth, in people over 65, in those who are inactive or bed-bound, with a low-fibre diet or low fluid intake, with certain medicines, and in people with conditions affecting the nerves or hormones.",
    diagnosis:
      "A doctor usually diagnoses constipation from the description of bowel habits, diet, medicines and general health, and may examine the tummy and sometimes the back passage. Blood tests may check for thyroid problems, diabetes or anaemia. Further tests, such as a colonoscopy, are arranged if there are warning signs, a sudden change in bowel habit in an older adult, or a family history of bowel cancer.",
    conventionalCare:
      "First steps are diet, fluid and activity changes. If these are not enough, a pharmacist or doctor may suggest a laxative for a short time: bulk-forming laxatives (such as ispaghula husk), osmotic laxatives, stimulant laxatives or stool softeners, chosen to suit the person. Medicines causing constipation may be reviewed. For long-term or severe constipation, doctors may prescribe other medicines, refer for pelvic floor retraining (biofeedback), or treat faecal impaction with suppositories or enemas. A doctor decides the right approach.",
    selfCare:
      "Gradually increase fibre from fruit, vegetables, whole grains, pulses, oats and linseed, adding it slowly to limit wind. Drink plenty of fluids through the day, as fibre needs water to work. Be active every day; even a regular walk helps. Respond to the urge to go and allow unhurried time on the toilet, ideally at the same time each day, often after breakfast. Resting the feet on a low stool so the knees are above the hips can make passing stools easier.",
    prevention:
      "A fibre-rich diet, enough fluids, regular physical activity, a regular toilet routine, not delaying when the urge comes, and reviewing medicines that cause constipation help prevent it from coming back.",
    premiumGuide: `Types: short-term constipation often follows a change in diet, travel, illness or a new medicine and settles within days or weeks. Long-term (chronic) constipation lasts months. Some people have slow movement through the bowel; others have difficulty coordinating the pelvic floor muscles to push stools out. Constipation can also be one pattern of irritable bowel syndrome.

The usual course: most people improve with diet and lifestyle changes within a few days to several weeks. Laxatives are meant for short-term use unless a doctor advises otherwise. Long-term constipation in older people, people with limited mobility, or those on opioid painkillers often needs a planned approach with a doctor.

Living with it day to day: a regular routine helps. The body's natural urge to empty the bowel is often strongest after waking and after meals. Allowing time for this, rather than rushing, makes a difference. Keeping a simple diary of meals, fluids and bowel habits can help a practitioner see patterns.

General dietary guidance: fibre comes from fruit (including fruits such as apples, pears, prunes, apricots and berries), vegetables, pulses, whole grains, oats, and seeds such as linseed. Increase fibre gradually over a few weeks and drink more fluid as fibre goes up; adding fibre without fluid can make constipation worse. Alcohol can be dehydrating. People with kidney or heart conditions who have been told to limit fluids, and people with diabetes, swallowing problems or bowel conditions, need personalised advice before changing fibre or fluids.

Children and pregnancy: constipation is common in children and in pregnancy. Diet and fluid changes are considered safe in pregnancy. Some laxatives are suitable in pregnancy and for children, but always ask a doctor, midwife or pharmacist first, and do not give herbal laxatives to children without advice.

What to ask a practitioner: Could any of my medicines be causing this? Which type of laxative suits me and for how long? Do I need any tests? Would a dietitian or pelvic floor physiotherapist help?`,
    naturalApproaches:
      "Dietary fibre, fluids and physical activity are the best-supported natural approaches. Soluble fibre such as psyllium (isabgol, ispaghula) is a natural product that is also used as a licensed bulk-forming laxative. Probiotics show some benefit for constipation in adults in reviews, but which types work best is not clear. Stimulant herbal laxatives such as senna, aloe latex and cascara can cause cramps and should not be used long term without medical advice.",
    homoeopathyInfo: homoeo("constipation"),
    ayurvedaInfo: `Ayurveda traditionally describes constipation as vibandha, often linked to an aggravated vata dosha (dryness and irregularity). Traditional advice includes warm, cooked, moist foods, adequate fluids, regular meal and toilet times, regular movement, and avoiding dry, cold and processed foods. Herbs traditionally used include triphala (a traditional blend of three fruits), haritaki and isabgol (psyllium husk). Psyllium has good evidence as a bulk-forming fibre. Research on triphala and haritaki for constipation is limited to small studies, mostly of low quality, so their benefit is uncertain. Some Ayurvedic laxative preparations act as stimulants and are not suitable for long-term use, in pregnancy or for children without advice. ${AYUR_SAFETY}`,
    herbalInfo: `Psyllium (ispaghula) is the best-studied natural product for constipation and is used in licensed bulk-forming laxatives; it must be taken with plenty of fluid and can affect the absorption of some medicines if taken at the same time. Probiotics: NCCIH reports reviews showing some benefit for adult constipation, especially with certain Bifidobacterium strains, though the evidence in children is mixed. Senna is a stimulant laxative used in licensed medicines and is meant for short-term use. Aloe latex was removed from US over-the-counter laxatives in 2002 because of a lack of safety data; it can cause cramps and diarrhoea, and oral aloe leaf extracts have been linked to liver injury. ${HERBAL_GENERAL}`,
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Fibre, fluids and activity are well supported and psyllium works as a bulk laxative, but evidence for other herbal, Ayurvedic and homoeopathic remedies is limited or absent.",
    precautions:
      "Do not stop prescribed medicines that may cause constipation without talking to the doctor. Bulk-forming fibre needs plenty of fluid and is not suitable for people with a bowel blockage or difficulty swallowing. Long-term stimulant laxative use, including herbal stimulants such as senna and aloe, should only be under medical advice. Check laxatives and herbal products with a doctor, midwife or pharmacist in pregnancy, while breastfeeding, for children, and in kidney or heart disease. Do not try to remove impacted stool yourself.",
    seekHelp:
      "See a doctor if constipation does not improve with self-care, keeps coming back, or is long-lasting; if there is blood in the stool, unexplained weight loss, ongoing tummy pain or bloating, or constant tiredness; if a sudden change in bowel habit lasts more than a few weeks, especially over the age of 50 or with a family history of bowel cancer; or if a medicine may be the cause.",
    emergencySigns:
      "there is severe tummy pain with a swollen, hard tummy and no stools or wind passing; there is repeated vomiting, especially green or brown vomit; there is heavy bleeding from the back passage or large clots; or an older or frail person becomes confused or very unwell alongside constipation",
    faqs: `Q: How often should a person open their bowels?
A: It varies. Anywhere from a few times a day to a few times a week can be normal. A change from a person's usual pattern matters more than a fixed number.
Q: Are natural laxatives safer than medicines?
A: Not necessarily. Herbal stimulant laxatives such as senna and aloe can cause cramps, and aloe latex has safety concerns. Psyllium fibre is a gentle option, but it needs plenty of fluid.
Q: Can constipation be a sign of something serious?
A: Usually it is not, but blood in the stool, weight loss, or a lasting change in bowel habits should be checked by a doctor.
Q: Does drinking more water help?
A: Enough fluid helps, especially when increasing fibre, because fibre needs water to soften stools.`,
    sources: [S.nhsConstipation, S.niddkConstipation, S.hdConstipation, S.nccihProbiotics, S.nccihAloe, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS", "PHYSIOTHERAPY"],
    seoDescription: "Constipation: causes, fibre and fluid tips, laxative types, warning signs, and the honest evidence on psyllium, triphala and other natural options.",
  },

  // ───────────────────────────── Piles ─────────────────────────────
  {
    slug: "piles",
    summary:
      "Piles (haemorrhoids) are swollen blood vessels in and around the back passage (anus and lower rectum). They are very common and often linked to straining and constipation. Many people have bright red bleeding, itching or a lump. Most piles get better with simple self-care within days, but rectal bleeding should always be checked by a doctor to rule out other causes.",
    causes:
      "The exact cause is not fully understood, but piles develop when pressure on the veins around the anus increases. This is linked to constipation and straining, sitting on the toilet for long periods, long-lasting diarrhoea, a low-fibre diet, heavy lifting, pregnancy and childbirth, being overweight, and ageing, as the supporting tissues weaken.",
    symptoms:
      "Bright red blood on the toilet paper or in the toilet after passing a stool; itching or irritation around the anus; a soft lump or lumps that may come out of the anus and go back in; mucus on underwear or toilet paper; a feeling of not having fully emptied the bowel; and discomfort or pain, which can be severe if a clot forms in an external pile.",
    riskFactors:
      "Constipation, straining, a low-fibre diet, pregnancy, older age, obesity, a family history of piles, long periods of sitting, frequent heavy lifting and long-lasting diarrhoea all make piles more likely.",
    diagnosis:
      "A doctor asks about symptoms and bowel habits and examines the area, often including a gentle internal examination with a gloved finger or a short viewing tube (proctoscope). Because bleeding from the back passage can have other causes, including bowel cancer, a doctor may arrange further tests such as a colonoscopy, especially in older people or when there are other warning signs.",
    conventionalCare:
      "Most piles are managed with self-care: softening stools with fibre and fluids, avoiding straining, and short-term pharmacy creams, ointments or suppositories to ease itching and pain. If piles persist, hospital treatments include rubber band ligation, sclerotherapy (injection), and infrared or electrical coagulation, usually without an overnight stay. Large or persistent piles may need surgery, such as haemorrhoidectomy, stapled haemorrhoidopexy or haemorrhoidal artery ligation. Piles can return after treatment. A doctor decides which option suits each person.",
    selfCare:
      "Keep stools soft with plenty of fibre and fluids. Do not strain, and do not sit on the toilet longer than needed. Respond to the urge to go promptly. Keep the area clean and dry, patting rather than rubbing. A warm bath can ease itching and pain, and an ice pack wrapped in a towel can help discomfort. A pile can sometimes be gently pushed back in. Avoid painkillers containing codeine, which cause constipation, and avoid ibuprofen if piles are bleeding. Cut back on alcohol and caffeine.",
    prevention:
      "A high-fibre diet, enough fluids, regular exercise, a healthy weight, not straining, avoiding long periods on the toilet, and treating constipation or diarrhoea early all reduce the chance of piles developing or returning.",
    premiumGuide: `Types: internal piles form inside the lower rectum. They are usually painless and their main sign is bright red bleeding; larger ones can come out of the anus (prolapse) and may go back on their own, need pushing back, or stay out. External piles form under the skin around the anus and mainly cause itching and discomfort. If a blood clot forms in an external pile (a thrombosed pile), it becomes suddenly very painful and swollen.

The usual course: small piles often settle within a few days to a week with self-care. Piles commonly come back, particularly if constipation continues. Piles during pregnancy often improve after the baby is born.

Living with it day to day: toilet habits matter as much as diet. Going when the urge comes, not straining, not reading or using a phone on the toilet, and using a footstool to raise the knees can all reduce pressure. Moist, unperfumed wipes or water can be gentler than dry toilet paper. Prolonged sitting on hard surfaces can increase discomfort.

General dietary guidance: fibre from vegetables, fruit, pulses, whole grains and oats, together with enough fluids through the day, keeps stools soft. Increase fibre gradually to limit wind. Very spicy food and alcohol may worsen discomfort for some people. People with other conditions that affect diet or fluid intake should get personalised advice.

Why bleeding should be checked: bright red blood is common with piles, but bleeding from the back passage can also come from fissures, inflammatory bowel disease, polyps or bowel cancer. Do not assume bleeding is due to piles, especially if it is dark, mixed in with the stool, comes with a change in bowel habit or weight loss, or occurs in someone over 50.

What to ask a practitioner: Are these piles, or could something else be causing the bleeding? Do I need any tests? Which cream or treatment is suitable, and for how long? Would banding or another procedure help? How can I stop them coming back?`,
    naturalApproaches:
      "Increasing fibre and fluids to soften stools is the best-supported natural approach and helps both symptoms and prevention. Warm baths and good toilet habits ease symptoms. Plant-based compounds called flavonoids have been studied for piles with mixed results. Ayurvedic surgeons offer kshara sutra and kshara karma procedures, which need trained practitioners. Herbal creams have little reliable evidence.",
    homoeopathyInfo: homoeo("piles"),
    ayurvedaInfo: `In Ayurveda, piles are called arsha, and are traditionally linked to weak digestion and constipation with vitiated doshas. Traditional care combines diet and lifestyle (fibre-rich, warm, easily digested food, buttermilk, avoiding straining and long sitting), medicines, and in some cases procedures. Kshara karma (applying a herbal alkaline paste) and kshara sutra (a medicated thread used to tie off tissue) are traditional Ayurvedic surgical techniques; kshara sutra has been studied mainly for anal fistula, and evidence for piles is limited to small trials. These procedures must only be done by trained, registered practitioners. Herbs traditionally used include haritaki, triphala and isabgol; apart from the fibre in psyllium, research is limited and mostly low quality. ${AYUR_SAFETY}`,
    herbalInfo: `Psyllium (ispaghula) fibre softens stools and is a sensible, well-tolerated way to reduce straining. Witch hazel is often used in creams for its soothing effect, but there is little good research for piles. Flavonoid products (from citrus and other plants) have been studied for piles, with some trials suggesting symptom relief but with mixed quality. Stimulant herbal laxatives such as senna and aloe can cause loose stools and irritation and are not a good choice for piles without advice. ${HERBAL_GENERAL}`,
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Fibre and good toilet habits are well supported for piles, but evidence for herbal, Ayurvedic and homoeopathic remedies is limited and of low quality.",
    precautions:
      "Rectal bleeding should always be checked by a doctor, not assumed to be piles. Avoid codeine-based painkillers, which worsen constipation, and ibuprofen if piles are bleeding. Do not use steroid-containing creams for more than a short period unless a doctor advises. People taking blood thinners should report rectal bleeding to their doctor. In pregnancy, check creams, laxatives and herbal products with a midwife, doctor or pharmacist. Ayurvedic procedures for piles should only be carried out by trained, registered practitioners.",
    seekHelp:
      "See a doctor if there is any bleeding from the back passage that has not been checked before, if symptoms do not improve after about a week of self-care or keep coming back, if there is a new lump or change around the anus, if blood is dark or mixed in the stool, or if there is a change in bowel habit or weight loss. Get an urgent appointment for a very painful swollen lump, pus, fever or painless bleeding.",
    emergencySigns:
      "bleeding from the back passage will not stop, or there is a lot of blood or large clots; there is severe pain; stools are black or maroon; or there is bleeding with dizziness, fainting, a fast heartbeat or pale, clammy skin",
    faqs: `Q: Do piles always need treatment?
A: No. Many small piles settle within days with softer stools and good toilet habits. Persistent or large piles may need a procedure.
Q: Is bleeding from the bottom always piles?
A: No. It can have other causes, including bowel cancer, so new rectal bleeding should be checked by a doctor.
Q: Can piles come back after treatment?
A: Yes, especially if constipation and straining continue. Diet and toilet habits help keep them away.
Q: Are Ayurvedic procedures for piles safe?
A: Procedures such as kshara sutra should only be done by trained, registered practitioners, and evidence for piles is limited. Discuss options with a doctor too.`,
    sources: [S.nhsPiles, S.niddkHaemorrhoids, S.nhsConstipation, S.hdConstipation, S.nccihAloe, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS"],
    seoDescription: "Piles (haemorrhoids): symptoms, causes, self-care, treatments from banding to surgery, why bleeding needs checking, and natural approaches.",
  },

  // ───────────────────────────── IBS ─────────────────────────────
  {
    slug: "irritable-bowel-syndrome",
    summary:
      "Irritable bowel syndrome (IBS) is a common, long-term condition of the gut that causes repeated tummy pain or cramps, bloating, and changes in bowel habits such as diarrhoea, constipation or both. The gut looks normal on tests, but it works in an oversensitive way. IBS is usually lifelong but symptoms come and go, and they can be controlled with diet, lifestyle, stress management and medicines.",
    causes:
      "The exact cause is unknown. IBS is thought to involve a mix of oversensitive gut nerves, changes in how the gut muscles move food along, altered communication between the gut and the brain, changes in gut bacteria, and sometimes a previous gut infection. Flare-ups are often triggered by certain foods and drinks (such as fatty or spicy food, caffeine and alcohol), stress and anxiety, hormonal changes around periods, and antibiotics.",
    symptoms:
      "Tummy pain or cramps, often worse after eating and easing after opening the bowels; bloating and a swollen feeling; diarrhoea, sometimes urgent; constipation and straining; alternating diarrhoea and constipation; wind; mucus in the stool; a feeling of incomplete emptying; tiredness; nausea; backache; and sometimes needing to pass urine often.",
    riskFactors:
      "IBS often starts between the teens and the 40s and is more common in women. A family history, anxiety, depression or past stressful experiences, and a previous bout of gastroenteritis all make IBS more likely.",
    diagnosis:
      "There is no single test for IBS. A doctor looks for a typical pattern of symptoms over several months, examines the tummy, and usually arranges simple tests to rule out other conditions, such as blood tests for coeliac disease and anaemia and a stool test for bowel inflammation. Further tests are needed if there are warning signs such as weight loss, rectal bleeding or symptoms starting later in life.",
    conventionalCare:
      "Management usually combines diet and lifestyle changes with medicines matched to the main symptoms: antispasmodics for cramps, fibre supplements or laxatives for constipation, and anti-diarrhoeal medicines for diarrhoea. Low-dose antidepressant medicines are sometimes used to calm gut pain. Psychological therapies such as cognitive behavioural therapy (CBT) and gut-directed hypnotherapy can help. A dietitian may guide a low FODMAP diet. A doctor decides the right plan, and it often takes some trial to find what works.",
    selfCare:
      "Eat regular meals and do not skip meals or eat too quickly. Keep a food and symptom diary to spot triggers. Limit fatty, spicy and processed foods, caffeine, alcohol and fizzy drinks. Avoid sugar-free products containing sorbitol. Adjust fibre: soluble fibre such as oats and linseed tends to suit constipation, while some people with diarrhoea do better with less insoluble fibre such as bran. Exercise regularly and make time for relaxation, as stress often triggers flares. Probiotics can be tried for a few weeks to see if they help.",
    prevention:
      "IBS cannot be fully prevented, but regular meals, knowing personal trigger foods, regular exercise, enough sleep and managing stress can reduce how often flares happen.",
    premiumGuide: `Types: IBS is often grouped by the main bowel pattern: IBS with constipation (IBS-C), IBS with diarrhoea (IBS-D), and mixed IBS (IBS-M), where both occur. Some people's pattern changes over time. Knowing the type helps guide treatment.

The usual course: IBS is usually long-term, with flares and calmer periods. It does not damage the bowel or lead to cancer, and it does not shorten life, but it can affect work, travel, sleep and mood. Many people find that a combination of approaches works better than any single change.

Living with it day to day: noticing patterns helps. A diary of meals, stress, sleep, periods and symptoms over a few weeks can reveal triggers. Planning ahead, such as knowing where toilets are, can reduce anxiety about flares. Regular movement, including walking and yoga, helps some people. Talking therapies are not a sign that symptoms are imaginary; they work on the gut-brain connection, which is a real part of IBS.

General dietary guidance: first-line advice is regular meals, limiting fatty and spicy foods, caffeine, alcohol and fizzy drinks, avoiding sorbitol sweeteners, and adjusting fibre to the bowel pattern. Some vegetables and pulses (such as cabbage, onions and beans) cause wind. If first-line advice does not help, a low FODMAP diet can be tried. FODMAPs are types of carbohydrate that are poorly absorbed and ferment in the gut. This diet is complex, involves a strict phase and then gradually reintroducing foods, and should be done with a dietitian so that nutrition is not affected. It needs personalising and should not be followed long term without guidance.

What to ask a practitioner: Have other conditions such as coeliac disease been ruled out? Which type of IBS fits my pattern? Should I see a dietitian about a low FODMAP diet? Would CBT or gut-directed hypnotherapy help? Which medicines suit my main symptoms?`,
    naturalApproaches:
      "Diet changes, regular exercise, stress reduction, psychological therapies and some natural products have research behind them for IBS. Peppermint oil has the best evidence among herbal products for relieving overall IBS symptoms and tummy pain. Soluble fibre such as psyllium helps some people, especially with constipation. Probiotics may help some people, but which types work best is unclear. Yoga and relaxation help some people manage symptoms.",
    homoeopathyInfo: homoeo("irritable bowel syndrome"),
    ayurvedaInfo: `Ayurveda traditionally links IBS-like symptoms to grahani, a disorder of the small intestine and digestive fire (agni), often with vata imbalance and a stress component. Traditional care emphasises regular, warm, easily digested meals, buttermilk (takra), calming routines, yoga and meditation. Herbs traditionally used include bilva (bael fruit), kutaja, musta and dhanyaka (coriander). Research on these herbs for IBS is limited to small studies, mostly of low quality, and results are inconsistent, so their benefit is not established. Yoga has some small studies suggesting it may ease IBS symptoms. ${AYUR_SAFETY}`,
    herbalInfo: `Peppermint oil: NCCIH reports a review of controlled studies in which peppermint oil was better than placebo for overall IBS symptoms and tummy pain, and a US gastroenterology guideline recommends it. It can cause heartburn, so enteric-coated capsules are often used, and it is not a good choice for people with reflux. Psyllium (soluble fibre) can help, especially for constipation-predominant IBS. Probiotics: reviews suggest possible benefits for overall symptoms and pain, but no clear conclusions about which strains help; they carry more risk for people who are very ill or have weakened immunity. ${HERBAL_GENERAL}`,
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Peppermint oil, soluble fibre and some probiotics have moderate evidence for easing IBS symptoms, but Ayurvedic and homoeopathic remedies lack reliable evidence.",
    precautions:
      "IBS symptoms can overlap with coeliac disease, inflammatory bowel disease and bowel or ovarian cancer, so a doctor should confirm the diagnosis, especially for new symptoms after the age of 50. Peppermint oil can worsen heartburn and reflux. Probiotics should be discussed with a doctor by people with weakened immunity or serious illness. Restrictive diets should be supervised by a dietitian, particularly for anyone with a history of eating disorders, diabetes, or in pregnancy. Do not stop prescribed medicines without advice.",
    seekHelp:
      "See a doctor if IBS-type symptoms have lasted more than a few weeks and have not been checked; if symptoms change noticeably; or urgently if there is unexplained weight loss, blood from the back passage or bloody diarrhoea, a lump or swelling in the tummy, ongoing bloating in women over 50, fever, night-time symptoms that wake a person, or signs of anaemia such as breathlessness and paleness.",
    emergencySigns:
      "there is sudden, severe tummy pain; there is heavy bleeding from the back passage; there is vomiting blood or vomit that looks like coffee grounds; there are signs of severe dehydration such as confusion, very little urine or fainting; or the tummy is swollen and hard with no stools or wind passing",
    faqs: `Q: Is IBS serious?
A: IBS does not damage the bowel or cause cancer, but it can affect quality of life. Warning signs such as bleeding or weight loss need checking because they are not caused by IBS.
Q: What is the low FODMAP diet?
A: It is a structured diet that limits certain poorly absorbed carbohydrates and then reintroduces them to find triggers. It is best done with a dietitian.
Q: Does stress cause IBS?
A: Stress does not cause IBS on its own, but it can trigger flares because the gut and brain are closely connected.
Q: Does peppermint oil help IBS?
A: Studies suggest it eases overall symptoms and pain for some people, but it can cause heartburn.`,
    sources: [S.nhsIbsSymptoms, S.nhsIbsDiet, S.niddkIbs, S.hdIbs, S.nccihPeppermint, S.nccihProbiotics, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS", "PHYSIOTHERAPY"],
    seoDescription: "Irritable bowel syndrome (IBS): symptoms, types, triggers, low FODMAP diet, treatments and the evidence on peppermint oil, probiotics and Ayurveda.",
  },

  // ───────────────────────────── Bloating ─────────────────────────────
  {
    slug: "bloating",
    summary:
      "Bloating is a feeling of fullness, tightness or swelling in the tummy, sometimes with visible swelling, wind and discomfort. It is very common and usually harmless, often linked to gas from food, swallowed air or constipation. Bloating that is frequent, persistent or comes with other symptoms can be a sign of a condition that needs checking.",
    causes:
      "Common causes are gas produced when gut bacteria break down some carbohydrates (for example from beans, lentils, cabbage, onions and some sweeteners), swallowing air when eating quickly, chewing gum or drinking fizzy drinks, constipation, large or fatty meals, and hormonal changes around periods. Bloating is also common in irritable bowel syndrome, food intolerances such as lactose intolerance, and coeliac disease. Less often, persistent bloating is a sign of a serious condition such as ovarian cancer or fluid in the abdomen.",
    symptoms:
      "A full, tight or swollen tummy; visible swelling that often worsens through the day; rumbling noises; passing wind or burping more than usual; tummy discomfort or cramps; and sometimes feeling full quickly when eating.",
    riskFactors:
      "Bloating is more likely with irritable bowel syndrome, constipation, food intolerances, eating quickly, fizzy drinks, a sudden increase in fibre, hormonal changes around periods and menopause, and some medicines.",
    diagnosis:
      "A doctor asks about diet, bowel habits, periods and other symptoms, and examines the tummy. Depending on the picture, tests may include blood tests for coeliac disease or anaemia, a stool test, tests for lactose intolerance, a scan, and in women with persistent bloating a blood test (CA125) and pelvic ultrasound to check for ovarian problems.",
    conventionalCare:
      "Treatment depends on the cause. Common approaches include treating constipation with fibre or laxatives, managing irritable bowel syndrome, avoiding foods that cause intolerance after proper assessment, and pharmacy products such as simeticone for trapped wind. A dietitian may guide a low FODMAP diet. A doctor decides whether tests or treatment are needed.",
    selfCare:
      "Eat slowly with the mouth closed, and have smaller meals more often. Cut down on fizzy drinks, chewing gum, alcohol and caffeine. Notice and limit foods that cause wind for you, such as beans, lentils, cabbage and onions, and sugar-free products containing sorbitol. Increase fibre gradually rather than suddenly. Treat constipation. Exercise regularly, as movement helps gas pass. Gently massaging the tummy can help some people.",
    prevention:
      "Eating slowly, avoiding fizzy drinks and gum, increasing fibre gradually, staying active and preventing constipation can reduce how often bloating occurs.",
    premiumGuide: `What causes the feeling: bloating can come from extra gas, from slow movement of gas and stool through the gut, or from a gut that is more sensitive to normal amounts of gas, as happens in irritable bowel syndrome. Sometimes the tummy muscles relax and push outwards after meals, making the tummy look bigger.

The usual course: occasional bloating after a large meal or certain foods is normal and settles within hours. Bloating that is present most days, gets steadily worse, or comes with other symptoms needs a doctor's review.

When to think about other causes: bloating with diarrhoea, weight loss or tiredness may point to coeliac disease or another absorption problem. Persistent bloating in women, especially over 50, can be a sign of ovarian cancer and should always be checked. Bloating with a swelling that does not go down overnight, or with fluid build-up, can be a sign of liver or other disease.

Living with it day to day: a food and symptom diary over a few weeks often helps. Note what was eaten, how quickly, stress levels, bowel habits and where in the menstrual cycle symptoms occur. Avoid cutting out lots of foods on guesswork, as this can lead to a poor diet without solving the problem.

General dietary guidance: regular meals eaten slowly, plenty of water, fibre increased gradually, and fewer fizzy drinks, very fatty meals and sugar alcohols (such as sorbitol) suit most people. Foods that commonly cause wind include beans, lentils, cabbage, broccoli, cauliflower and onions, but these are healthy foods and many people tolerate them in smaller amounts. If bloating is linked to IBS, a low FODMAP diet with a dietitian can help; it needs personalising. Do not cut out gluten before being tested for coeliac disease, as this can make the test unreliable.

What to ask a practitioner: Could this be IBS, constipation or a food intolerance? Do I need a test for coeliac disease? Should a woman with persistent bloating have ovarian checks? Would a dietitian help?`,
    naturalApproaches:
      "Eating habits, gradual fibre changes, exercise and treating constipation are the most useful natural approaches. Peppermint oil has evidence for easing bloating as part of IBS. Traditional kitchen spices such as fennel, cumin, ajwain and ginger are widely used after meals, but good research on them for bloating is limited.",
    homoeopathyInfo: homoeo("bloating and wind"),
    ayurvedaInfo: `Ayurveda describes gas and abdominal distension as adhmana or anaha, usually linked to vata imbalance and weak digestion (mandagni). Traditional advice includes warm, freshly cooked meals, eating at regular times, not overeating, avoiding cold, dry and heavy foods, and gentle walking after meals. Spices traditionally used include hingu (asafoetida), ajwain, jeera (cumin), saunf (fennel) and shunthi (dry ginger). These are common in Indian cooking and are generally safe in food amounts, but research on them for bloating is limited to small studies of low quality. Concentrated preparations and supplements are different from food use and can carry risks. ${AYUR_SAFETY}`,
    herbalInfo: `Peppermint oil has evidence for reducing overall IBS symptoms, including bloating, but can cause heartburn. Ginger is used for digestive complaints; NCCIH notes research supports it mainly for pregnancy nausea, and it can cause tummy discomfort and heartburn. Fennel, caraway and chamomile are traditional remedies for wind, with little good-quality research. Activated charcoal is sometimes used but can reduce the absorption of medicines. ${HERBAL_GENERAL}`,
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Peppermint oil has some evidence for bloating within IBS, but most herbal, Ayurvedic and homoeopathic remedies for bloating rely on tradition rather than reliable research.",
    precautions:
      "Persistent bloating should not be self-treated for long without a check, especially in women over 50, because it can be an early sign of ovarian cancer. Do not cut out gluten before coeliac testing. Peppermint oil can worsen heartburn. Charcoal products can stop medicines working properly. In pregnancy, check herbal products with a midwife, doctor or pharmacist.",
    seekHelp:
      "See a doctor if bloating happens regularly or persists despite diet changes, or if it comes with unexplained weight loss, blood in the stool, a change in bowel habits, feeling full quickly, needing to pass urine more often, a lump in the tummy, vomiting, fever or ongoing pain. Women who have bloating on most days should be checked.",
    emergencySigns:
      "the tummy is swollen with sudden, severe pain; there is vomiting blood or vomit that looks like coffee grounds; there is severe difficulty breathing; or no stools or wind can be passed and there is repeated vomiting",
    faqs: `Q: Is bloating normal?
A: Occasional bloating after meals is common and harmless. Bloating that happens most days or comes with other symptoms should be checked.
Q: Which foods cause bloating?
A: Common ones include beans, lentils, cabbage, onions, fizzy drinks and sugar-free sweeteners, but triggers vary from person to person.
Q: Can bloating be a sign of cancer?
A: Rarely. Persistent bloating in women can be a sign of ovarian cancer, which is why it should be checked rather than ignored.
Q: Do ajwain or fennel help?
A: They are traditional after-meal spices and generally safe in food amounts, but there is little reliable research on them for bloating.`,
    sources: [S.nhsBloating, S.niddkGas, S.nhsIbsSymptoms, S.nccihPeppermint, S.nccihGinger, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS"],
    seoDescription: "Bloating: common causes, simple self-care, when tummy swelling needs a check, and the evidence on peppermint oil and traditional spices.",
  },

  // ───────────────────────────── Fatty liver ─────────────────────────────
  {
    slug: "fatty-liver-disease",
    summary:
      "Fatty liver disease means too much fat has built up in the liver. There are two main kinds: metabolic dysfunction-associated steatotic liver disease (MASLD, previously called NAFLD), linked to excess weight, diabetes and other metabolic problems, and alcohol-related fatty liver, caused by drinking. Some people have both. It usually causes no symptoms early on and is often found by chance. Early stages can improve with lifestyle change, but untreated disease can progress to scarring (cirrhosis).",
    causes:
      "MASLD is linked to excess weight, especially around the waist, insulin resistance and type 2 diabetes, high blood pressure, high cholesterol or triglycerides, and inactivity. Alcohol-related fatty liver is caused by drinking more alcohol than the liver can safely process. Other causes include some medicines (such as corticosteroids), viral hepatitis, rapid weight loss, and rarely acute fatty liver of pregnancy. Some herbal and dietary supplements can also injure the liver.",
    symptoms:
      "Most people have no symptoms in the early stages. Some notice tiredness, feeling generally unwell, or a dull ache under the right ribs. If the disease progresses to severe damage, signs can include yellowing of the skin and eyes (jaundice), swelling of the tummy or legs, itching, easy bruising, vomiting blood or black stools, and confusion.",
    riskFactors:
      "Excess weight, type 2 diabetes or prediabetes, high blood pressure, high cholesterol, polycystic ovary syndrome, an inactive lifestyle, a diet high in sugary drinks and processed foods, age over 50, smoking and regular heavy drinking all increase the risk. People of South Asian heritage can develop metabolic problems at a lower body weight.",
    diagnosis:
      "Fatty liver is often found on blood tests or an ultrasound done for another reason. A doctor asks about alcohol, medicines and supplements, checks weight, waist size and blood pressure, and arranges blood tests to look at liver function and rule out other liver diseases. Scores calculated from blood tests and special scans that measure liver stiffness (such as elastography) help assess scarring. A liver biopsy is occasionally needed.",
    conventionalCare:
      "The main treatment is lifestyle change: gradual weight loss, healthier eating, regular physical activity, and cutting down or stopping alcohol. For alcohol-related disease, stopping alcohol is the most important step, with medical support for anyone dependent on alcohol. Doctors also treat linked conditions such as diabetes, high blood pressure and high cholesterol, and review medicines. People with significant scarring are referred to a liver specialist, who may consider specific medicines, weight-loss medicines or surgery for obesity, and regular monitoring. A doctor decides the right plan.",
    selfCare:
      "Aim for gradual, steady weight loss if overweight, through healthier eating and more activity; even modest weight loss can reduce liver fat. Be active most days, including both aerobic exercise and strength work. Cut down on sugary drinks, sweets and processed foods. Keep alcohol within low-risk limits or stop altogether, and stop completely in alcohol-related disease. Stop smoking. Keep diabetes, blood pressure and cholesterol well controlled. Check every supplement and herbal product with a doctor or pharmacist before use.",
    prevention:
      "A healthy weight, regular exercise, a balanced diet low in sugary drinks and processed food, low alcohol intake, and good control of diabetes, blood pressure and cholesterol help prevent fatty liver or stop it progressing.",
    premiumGuide: `Alcohol-related versus metabolic fatty liver: both look similar on a scan, but the causes differ. MASLD (metabolic dysfunction-associated steatotic liver disease, formerly NAFLD) is linked to weight, blood sugar, blood pressure and cholesterol. Alcohol-related fatty liver is caused by drinking. Many people have both, and alcohol makes metabolic fatty liver worse. A doctor will ask honestly about alcohol because it changes the advice.

Stages: in MASLD, fat builds up in the liver first (simple fatty liver), and most people stay at this stage. Some develop inflammation (MASH, previously NASH), then scarring (fibrosis), and a small number develop severe scarring (cirrhosis), which can lead to liver failure or liver cancer. Alcohol-related liver disease moves through fatty liver, alcohol-related hepatitis and cirrhosis.

The usual course: fatty liver can improve and fat can clear when the cause is addressed. Stopping alcohol allows early alcohol-related fatty liver to recover. Weight loss through diet and exercise can reduce fat, inflammation and even some scarring in MASLD. Cirrhosis usually cannot be reversed, but stopping further damage still matters.

Living with it day to day: regular check-ups help track liver health. Heart disease is actually the commonest serious problem in people with MASLD, so heart health matters too. Anyone who drinks heavily should not stop suddenly without medical advice, because alcohol withdrawal can be dangerous.

General dietary guidance: a Mediterranean-style pattern suits most people: vegetables, fruit, pulses, whole grains, nuts, fish and healthy oils, with fewer sugary drinks, sweets, refined carbohydrates, fried foods and processed meat. Gradual weight loss is safer than crash dieting, which can stress the liver. People with diabetes, kidney disease or cirrhosis need personalised advice, as needs for protein, salt and carbohydrate differ.

Supplements and the liver: some herbal and dietary supplements can harm the liver. Reports include highly absorbable curcumin (turmeric) products, aloe leaf extracts, and some products marketed for weight loss or bodybuilding. 'Liver cleanse' or 'detox' products have no proven benefit and some carry risk.

What to ask a practitioner: Is my fatty liver metabolic, alcohol-related or both? Is there any scarring, and how is that checked? How often should my liver be monitored? Are my medicines and supplements safe for my liver?`,
    naturalApproaches:
      "The best-supported approaches are themselves natural: weight loss through diet, regular physical activity and stopping alcohol. No herbal product has been shown to reliably treat fatty liver. Milk thistle and turmeric have been studied with conflicting or limited results, and some herbal products can harm the liver, so supplements should be checked with a doctor first.",
    homoeopathyInfo: homoeo("fatty liver"),
    ayurvedaInfo: `Classical Ayurveda has no exact term for fatty liver; practitioners usually relate it to disorders of the liver (yakrit), kapha and meda (fat tissue) imbalance, and weak digestion. Traditional advice includes light, freshly cooked food, avoiding heavy, oily and sweet foods and alcohol, regular exercise and yoga. Herbs traditionally used include bhumyamalaki (Phyllanthus), kutki, punarnava and guduchi. Research on these for fatty liver is small and mostly low quality, so their benefit is not established. Guduchi (giloy) products have been linked by some Indian liver specialists to cases of liver injury, a link that is debated. Because the liver processes herbs and metals, people with liver disease are especially vulnerable to contaminated or harmful products. ${AYUR_SAFETY}`,
    herbalInfo: `Milk thistle (silymarin) is the herb most often promoted for the liver, but NCCIH reports that trials in liver diseases, including fatty liver, have had conflicting results or were too limited to draw conclusions, and NCCIH-funded studies did not show benefit. Turmeric: early research in fatty liver suggests possible benefit but results are inconsistent, and highly bioavailable curcumin products have been linked to liver injury. Oral aloe leaf extracts have been linked to hepatitis. Some herbal products, including some weight-loss supplements and green tea extract, can harm the liver. Signs of liver injury include tiredness, nausea, poor appetite, dark urine and yellow skin or eyes; stop the product and seek medical advice if they appear. ${HERBAL_GENERAL}`,
    evidenceLabel: "INSUFFICIENT",
    evidenceNote:
      "Weight loss, exercise and stopping alcohol are well supported, but no herbal, Ayurvedic or homoeopathic remedy has reliable evidence for fatty liver, and some herbal products can harm the liver.",
    precautions:
      "Some herbal and dietary supplements can injure the liver, so check every product with a doctor or pharmacist. Avoid 'liver detox' products. People who drink heavily should not stop suddenly without medical advice, because withdrawal can cause seizures. Paracetamol and other medicines may need adjusting in advanced liver disease, so ask a doctor. Avoid crash diets. People with diabetes, high blood pressure or high cholesterol should keep taking prescribed medicines; stopping them is dangerous. In pregnancy, seek urgent care for any new liver symptoms.",
    seekHelp:
      "See a doctor if blood tests or a scan have shown fatty liver, to check for scarring and linked conditions; if there is ongoing tiredness or discomfort under the right ribs; if alcohol is hard to cut down; or after starting any supplement if there is nausea, dark urine or loss of appetite. Seek prompt care for yellowing of the skin or eyes, swelling of the tummy or legs, or unexplained bruising.",
    emergencySigns:
      "there is vomiting blood or vomit that looks like coffee grounds; stools are black and tarry; there is new confusion, extreme drowsiness or difficulty waking; skin or eyes turn yellow with fever or severe tummy pain; or there are seizures or severe confusion while stopping alcohol",
    faqs: `Q: Can fatty liver go away?
A: Early fatty liver can improve and the fat can clear with weight loss, exercise and stopping alcohol. Severe scarring (cirrhosis) usually cannot be reversed.
Q: Is fatty liver only caused by alcohol?
A: No. The most common type, MASLD, is linked to weight, diabetes, blood pressure and cholesterol, and occurs in people who drink little or no alcohol.
Q: Do liver detox products help?
A: There is no good evidence that they help, and some herbal products can harm the liver.
Q: Is milk thistle useful?
A: Studies have given conflicting or limited results, and it has not been shown to treat fatty liver.`,
    sources: [S.nhsMasld, S.nhsArld, S.hdFattyLiver, S.niddkNafld, S.nccihMilkThistle, S.nccihTurmeric, S.nccihAloe, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["WELLNESS", "AYURVEDA", "HOMOEOPATHY", "HERBAL"],
    seoDescription: "Fatty liver disease (MASLD and alcohol-related): causes, stages, lifestyle treatment, and why some herbal products can harm the liver.",
  },

  // ───────────────────────────── Gastritis ─────────────────────────────
  {
    slug: "gastritis",
    summary:
      "Gastritis is inflammation of the stomach lining. It can come on suddenly (acute) or last a long time (chronic). Common causes are H. pylori infection, anti-inflammatory painkillers and alcohol. It can cause upper tummy pain, indigestion and nausea, though some people have no symptoms. Most gastritis improves once the cause is treated, but untreated it can lead to ulcers or bleeding.",
    causes:
      "The most common cause worldwide is infection with Helicobacter pylori (H. pylori) bacteria, which is common in India. Other causes include regular use of anti-inflammatory painkillers such as ibuprofen and aspirin, drinking too much alcohol, severe stress from serious illness, injury or surgery, bile reflux, stomach surgery, and autoimmune gastritis, in which the immune system attacks the stomach lining. Researchers have not found that diet alone plays an important role in most cases.",
    symptoms:
      "Gnawing or burning pain or discomfort in the upper tummy; indigestion; feeling full and bloated, or full after a small amount of food; nausea and vomiting; and reduced appetite. Many people have no symptoms. Bleeding from the stomach can cause black stools or vomiting blood.",
    riskFactors:
      "H. pylori infection, regular use of anti-inflammatory painkillers, heavy alcohol use, smoking, older age, serious illness or major surgery, and autoimmune conditions such as type 1 diabetes or thyroid disease all raise the risk.",
    diagnosis:
      "A doctor asks about symptoms, medicines and alcohol. H. pylori can be tested with a breath, stool or blood test. An upper endoscopy (a thin camera passed into the stomach) with small tissue samples (biopsies) is the main test to confirm gastritis, find the cause and check for complications. Blood tests can check for anaemia and low vitamin B12.",
    conventionalCare:
      "Treatment depends on the cause. H. pylori infection is treated with a combination of antibiotics and an acid-reducing medicine, followed by a test to confirm it has cleared. Acid-reducing medicines such as proton pump inhibitors, H2 receptor antagonists, antacids and alginates ease symptoms and help healing. Painkillers causing gastritis are reviewed, and alcohol is stopped if it is the cause. Autoimmune gastritis may need vitamin B12 and iron treatment and monitoring. A doctor decides the right treatment.",
    selfCare:
      "Avoid or limit alcohol. Talk to a doctor or pharmacist before taking ibuprofen, aspirin or other anti-inflammatory painkillers. Stop smoking. Eat smaller, regular meals and limit foods and drinks that make symptoms worse, such as coffee, spicy, acidic or fatty foods. Do not eat within three to four hours of bedtime. Manage stress where possible. Complete any H. pylori treatment as prescribed.",
    prevention:
      "Good hand hygiene and safe food and water reduce the spread of H. pylori. Avoiding unnecessary anti-inflammatory painkillers, keeping alcohol low and not smoking reduce the risk of gastritis.",
    premiumGuide: `Types: acute gastritis comes on suddenly, often after alcohol, anti-inflammatory painkillers or a severe illness, and usually settles once the cause is removed. Chronic gastritis develops slowly, most often from H. pylori or autoimmune disease, and may cause few symptoms. Erosive gastritis wears away the lining and is more likely to bleed. Some stomach lining damage with little inflammation is called gastropathy.

How gastritis relates to indigestion and acidity: gastritis is one possible cause of indigestion. The symptoms can feel like acidity, but gastritis is about inflammation of the stomach lining itself, which usually needs a test (such as for H. pylori or an endoscopy) to confirm.

The usual course: most acute gastritis improves within days to weeks once the trigger is removed. H. pylori gastritis improves after successful treatment. Untreated, gastritis can lead to stomach ulcers, bleeding, and with long-term H. pylori or autoimmune gastritis, a higher risk of stomach cancer and problems absorbing iron and vitamin B12.

Living with it day to day: completing H. pylori treatment as prescribed matters, as stopping early can lead to treatment failure and resistance. People who need regular anti-inflammatory painkillers for another condition should discuss stomach protection with their doctor.

General dietary guidance: no single diet heals gastritis, but regular moderate meals and limiting alcohol, coffee and very spicy, acidic or fatty foods can reduce symptoms for many people. People with autoimmune gastritis may need advice on iron and vitamin B12, which needs personalising. Safe drinking water and food hygiene help prevent H. pylori spread.

What to ask a practitioner: Should I be tested for H. pylori? Do I need an endoscopy? Are any of my medicines causing this? Do I need stomach protection if I must take painkillers? Should my iron or vitamin B12 be checked?`,
    naturalApproaches:
      "Stopping alcohol, avoiding anti-inflammatory painkillers where possible, not smoking and eating regular, moderate meals are the main natural measures. No herbal product has been shown to clear H. pylori reliably on its own. Some probiotics have been studied alongside antibiotic treatment for H. pylori, mainly to reduce side effects, but should only be used with medical treatment.",
    homoeopathyInfo: homoeo("gastritis"),
    ayurvedaInfo: `Ayurveda traditionally describes gastritis-like burning and pain within amlapitta and related conditions, linked to aggravated pitta dosha. Traditional care includes regular meals, avoiding sour, salty, very spicy and fermented foods and alcohol, and cooling foods. Herbs traditionally used include yashtimadhu (liquorice), amalaki and shatavari. Research is limited to small, mostly low-quality studies, and there is no reliable evidence that these herbs clear H. pylori or prevent ulcers. Liquorice with glycyrrhizin can raise blood pressure and cause heart rhythm problems. ${AYUR_SAFETY}`,
    herbalInfo: `Liquorice root has been used traditionally for the stomach; NCCIH says it is unclear whether it helps digestive symptoms, and glycyrrhizin can raise blood pressure and affect heart rhythm. Probiotics have been studied alongside standard H. pylori treatment, mainly for reducing side effects, but they do not replace antibiotics. Turmeric and ginger can themselves cause stomach upset or acid reflux in some people. ${HERBAL_GENERAL}`,
    evidenceLabel: "INSUFFICIENT",
    evidenceNote:
      "There is not enough reliable evidence that herbal, Ayurvedic or homoeopathic remedies heal gastritis or clear H. pylori, which needs medical treatment.",
    precautions:
      "Anti-inflammatory painkillers, including aspirin, can worsen gastritis and cause bleeding; ask a doctor before taking them, but do not stop aspirin prescribed for the heart without advice. Complete H. pylori treatment as prescribed. People with high blood pressure, heart or kidney disease should avoid liquorice products. Black stools can also be caused by iron supplements, but should still be reported. In pregnancy, check all medicines and herbal products with a doctor or midwife.",
    seekHelp:
      "See a doctor if upper tummy pain or indigestion lasts more than a week or keeps coming back, or if there is loss of appetite, feeling full after a very small meal, unexplained weight loss, a lump in the tummy, difficulty or pain swallowing, persistent vomiting, or signs of anaemia such as tiredness and breathlessness.",
    emergencySigns:
      "there is vomiting of bright red blood or vomit that looks like coffee grounds; stools are black, sticky and very smelly; there is sudden, severe tummy or chest pain; or there is fainting, dizziness or a fast heartbeat with tummy pain",
    faqs: `Q: Is gastritis the same as acidity?
A: Not exactly. Acidity describes a burning symptom. Gastritis is inflammation of the stomach lining, which can cause similar symptoms and is usually confirmed with tests.
Q: Can gastritis be caused by an infection?
A: Yes. H. pylori bacteria are the most common cause and are treated with antibiotics and acid-reducing medicine.
Q: Does spicy food cause gastritis?
A: Diet does not seem to cause most gastritis, but spicy, acidic or fatty food can make symptoms worse for some people.
Q: Can gastritis be serious?
A: Untreated, it can lead to ulcers or bleeding, so persistent symptoms and warning signs need a doctor's review.`,
    sources: [S.nhsGastritis, S.niddkGastritis, S.nhsIndigestion, S.nccihLicorice, S.nccihProbiotics, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS"],
    seoDescription: "Gastritis: stomach lining inflammation from H. pylori, painkillers or alcohol. Symptoms, tests, treatment, danger signs and natural approaches.",
  },

  // ───────────────────────────── Diarrhoea ─────────────────────────────
  {
    slug: "diarrhoea",
    summary:
      "Diarrhoea means passing loose or watery stools more often than is normal for a person. Most short-term diarrhoea is caused by a stomach bug or food poisoning and settles within about a week. The main danger is dehydration, especially in babies, young children, older people and those with other health conditions. Replacing lost fluids and salts, including with oral rehydration solution, is the most important treatment.",
    causes:
      "Short-term diarrhoea is usually caused by viruses (such as norovirus and rotavirus), bacteria (including from contaminated food or water) or parasites. It can also be caused by medicines, especially antibiotics, food intolerance, anxiety, and too much alcohol. Longer-lasting diarrhoea can be due to irritable bowel syndrome, coeliac disease, inflammatory bowel disease, an overactive thyroid, or rarely bowel cancer.",
    symptoms:
      "Frequent loose or watery stools; tummy cramps and pain; urgency; nausea or vomiting; fever; and loss of appetite. Signs of dehydration include thirst, a dry mouth, dark yellow or strong-smelling urine, passing urine less often, dizziness, tiredness, and in babies fewer wet nappies, a sunken soft spot on the head, sunken eyes and few or no tears.",
    riskFactors:
      "Diarrhoea is more likely with unsafe drinking water, poor sanitation, eating undercooked or contaminated food, travel, contact with someone who is ill, recent antibiotics, and a weakened immune system. Babies, young children, older adults, pregnant women and people with long-term illnesses are at greater risk of dehydration.",
    diagnosis:
      "Most short-term diarrhoea does not need tests. A doctor checks for dehydration and asks about food, travel, contacts and medicines. Stool tests may be arranged if diarrhoea is severe, bloody, lasts more than a week, follows travel or hospital treatment, or in people with weakened immunity. Long-lasting diarrhoea may need blood tests, stool tests for inflammation, and sometimes a colonoscopy.",
    conventionalCare:
      "The cornerstone of treatment is replacing fluids and salts, using oral rehydration solution (ORS) when dehydration is a risk, and continuing to eat and breastfeed. For children in many countries, health authorities such as WHO recommend zinc alongside ORS, as advised by a health professional. Anti-diarrhoeal medicines may be used by adults in some situations but not for young children or for bloody diarrhoea. Antibiotics are only used for certain bacterial or parasitic infections. Severe dehydration is treated in hospital with fluids through a drip. A doctor decides the right treatment.",
    selfCare:
      "Drink plenty of fluids, taking small, frequent sips if feeling sick. Use oral rehydration solution from a pharmacy, made up exactly as the pack directions say, if there are signs of dehydration or for people at higher risk. Avoid fruit juice, fizzy drinks, sports drinks and sugary drinks, which can make diarrhoea worse. Keep breastfeeding or formula feeding babies as normal, at the usual strength. Eat when able, starting with plain food. Wash hands well with soap and water, and stay off work or school until 48 hours after the last episode.",
    prevention:
      "Safe drinking water, good sanitation, handwashing with soap after using the toilet and before handling food, careful food hygiene, breastfeeding babies, and rotavirus vaccination for infants help prevent diarrhoea. Take care with food and water when travelling.",
    premiumGuide: `Types: acute diarrhoea lasts less than two weeks and is usually caused by an infection. Persistent diarrhoea lasts two to four weeks, and chronic diarrhoea lasts longer than four weeks and needs investigation. Bloody diarrhoea (dysentery) suggests certain bacterial or parasitic infections or inflammation and needs medical review.

Dehydration warning signs: early signs include thirst, a dry mouth, dark urine and passing less urine. In babies, watch for fewer wet nappies, a sunken soft spot, sunken eyes, few or no tears, and unusual drowsiness or irritability. Severe dehydration signs include very little or no urine, sunken eyes, being unable to drink or drinking poorly, cold hands and feet, a fast heartbeat, rapid breathing, confusion, extreme sleepiness, and skin that goes back very slowly when pinched. Severe dehydration is an emergency.

Oral rehydration in general terms: oral rehydration solution contains a balanced mix of salts and sugar that helps the gut absorb water. It replaces lost fluid and salts far better than plain water, juice or soft drinks. Ready-made sachets from a pharmacy should be mixed with clean, safe water exactly as the pack directions say, because a mix that is too strong or too weak can be harmful. Give small amounts often, especially to children who are vomiting. If unsure how much to give, ask a pharmacist, nurse or doctor.

The usual course: most diarrhoea from a stomach bug settles in five to seven days, and vomiting in one or two days. Diarrhoea lasting more than a week, or recurring, should be checked.

Living with it day to day: prevent spread by washing hands, cleaning toilets and surfaces, not sharing towels, and not preparing food for others while ill.

General dietary guidance: continue eating when possible; there is no need to starve the gut. Plain, easily digested foods such as rice, khichdi, curd or yoghurt, bananas, toast and soups are often tolerated. Avoid fatty, very spicy and sugary foods until recovered. People with diabetes, kidney disease or heart failure, and babies, need personalised advice about fluids and food.

What to ask a practitioner: Is my child dehydrated? Is oral rehydration solution enough, or are other treatments needed? Is zinc advised for my child? Do I need a stool test? When can I return to work or school?`,
    naturalApproaches:
      "Oral rehydration solution and continued feeding are the most important and best-supported measures. Probiotics have reasonable evidence for reducing the chance of diarrhoea linked to antibiotics, and some for shortening infectious diarrhoea, but which types work best is unclear. Traditional foods such as curd, buttermilk and rice water are widely used for comfort; they are not a substitute for oral rehydration solution when dehydration is a risk.",
    homoeopathyInfo: homoeo("diarrhoea"),
    ayurvedaInfo: `Ayurveda describes diarrhoea as atisara, traditionally linked to weak digestive fire (agni) and disturbed doshas. Traditional care stresses rest, light food such as thin rice gruel (peya) and buttermilk (takra), and replacing fluids. Herbs traditionally used include bilva (bael fruit), kutaja, musta and pomegranate rind. Research on these herbs for diarrhoea is limited to small, mostly low-quality studies, so their benefit is not established. Traditional fluids do not replace oral rehydration solution when there are signs of dehydration, and Ayurvedic preparations should not be given to babies or young children without medical advice. ${AYUR_SAFETY}`,
    herbalInfo: `Probiotics: NCCIH reports moderate-quality evidence that probiotics taken with antibiotics lower the chance of antibiotic-associated diarrhoea and C. difficile diarrhoea, though the best types and duration are unclear. They carry more risk for people who are seriously ill, have weakened immunity, or for premature babies. Other herbs promoted for diarrhoea have little good-quality research. Herbal or 'natural' stop-diarrhoea products should not be given to children without advice, and none should delay rehydration or medical care. ${HERBAL_GENERAL}`,
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Oral rehydration is well established and probiotics have moderate evidence for antibiotic-associated diarrhoea, but herbal, Ayurvedic and homoeopathic remedies lack reliable evidence.",
    precautions:
      "Do not give anti-diarrhoeal medicines to children unless a doctor advises, and avoid them with bloody diarrhoea or fever. Do not give aspirin to children under 16. Make up oral rehydration solution exactly as the pack says. People taking medicines for diabetes, blood pressure, heart failure or kidney disease (such as diuretics or metformin) should ask a doctor or pharmacist whether any medicines need pausing during diarrhoea; do not stop them without advice. Diarrhoea can stop the contraceptive pill working. Probiotics need caution in people with weakened immunity.",
    seekHelp:
      "Get medical advice if a baby under 12 months has diarrhoea, a child stops feeding, or a child under five shows any sign of dehydration; if signs of dehydration continue despite oral rehydration solution; if fluids cannot be kept down; if there is blood or mucus in the stool or bleeding from the back passage; if there is high fever or worsening tummy pain; if diarrhoea lasts more than seven days or vomiting more than two days; or after recent hospital treatment, antibiotics or travel abroad.",
    emergencySigns:
      "there are signs of severe dehydration such as little or no urine, confusion, extreme drowsiness or difficulty waking, cold hands and feet, or fainting; skin, lips or tongue look blue, grey, pale or blotchy; breathing is fast or difficult; a child cannot keep any fluids down or has blood in the stool; there is vomit that is green or contains blood; or there is sudden severe tummy pain, a stiff neck or a severe headache",
    faqs: `Q: What is the most important treatment for diarrhoea?
A: Replacing lost fluids and salts. Oral rehydration solution from a pharmacy, made up exactly as the pack says, works better than plain water or juice when dehydration is a risk.
Q: Should food be stopped during diarrhoea?
A: No. Eating plain food when able and continuing to breastfeed or bottle feed babies helps recovery.
Q: How long does diarrhoea last?
A: Diarrhoea from a stomach bug usually settles in five to seven days. Longer than a week should be checked by a doctor.
Q: Do probiotics help?
A: They may lower the chance of diarrhoea when taking antibiotics, but which types work best is unclear and they do not replace rehydration.`,
    sources: [S.nhsDv, S.nhsDehydration, S.whoDiarrhoea, S.hdGastro, S.nccihProbiotics, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS"],
    seoDescription: "Diarrhoea: causes, dehydration warning signs, oral rehydration in general terms, when to get urgent help, and the evidence on natural remedies.",
  },

  // ───────────────────────────── Indigestion ─────────────────────────────
  {
    slug: "indigestion",
    summary:
      "Indigestion (dyspepsia) is pain, burning or discomfort in the upper tummy or lower chest, often with fullness, bloating, burping or nausea, usually after eating or drinking. It is very common and usually mild. Indigestion overlaps with heartburn and GERD, since acid reflux is a frequent cause, but it is a broader term: it also includes upper tummy discomfort from other causes, such as stomach ulcers, gastritis or a sensitive stomach (functional dyspepsia).",
    causes:
      "Indigestion is often caused by stomach acid irritating the stomach lining or oesophagus. Triggers include large, fatty or spicy meals, eating quickly, coffee, alcohol, chocolate and fizzy drinks, smoking, being overweight, pregnancy, stress and anxiety, and medicines such as anti-inflammatory painkillers, some blood pressure and osteoporosis medicines. Underlying causes include GERD, gastritis, H. pylori infection, stomach ulcers, gallstones, and rarely stomach cancer. When no cause is found it is called functional dyspepsia.",
    symptoms:
      "Pain or discomfort in the upper tummy; heartburn (burning in the chest); feeling uncomfortably full during or after a meal; feeling full early; bloating; burping and wind; nausea or vomiting; and bringing up food or bitter fluid. Lower tummy pain or back pain is not usually indigestion.",
    riskFactors:
      "Indigestion is more likely with excess weight, smoking, regular alcohol, large or late meals, stress and anxiety, pregnancy, H. pylori infection, a hiatus hernia, and regular use of anti-inflammatory painkillers.",
    diagnosis:
      "Indigestion is usually diagnosed from symptoms. A doctor asks about meals, medicines, alcohol and warning signs, and may test for H. pylori with a breath or stool test and check blood for anaemia. An endoscopy may be arranged for people with warning signs, symptoms that do not respond to treatment, or older people with new symptoms. An ultrasound may be used if gallstones are suspected.",
    conventionalCare:
      "Mild indigestion often settles with lifestyle changes and pharmacy medicines such as antacids and alginates. Doctors may prescribe acid-reducing medicines such as proton pump inhibitors or H2 receptor antagonists, test for and treat H. pylori, and review medicines that may be causing symptoms. For functional dyspepsia, medicines that help stomach emptying, low-dose medicines that calm gut nerves, or psychological therapies may be used. A doctor decides which treatment is suitable.",
    selfCare:
      "Eat smaller meals slowly, and avoid eating within three to four hours of bedtime. Limit rich, fatty and spicy foods, alcohol, coffee, tea and fizzy drinks if they trigger symptoms. Stop smoking. Aim for a healthy weight and exercise regularly. Raise the head and shoulders in bed if symptoms are worse at night. Avoid ibuprofen and aspirin unless prescribed, and ask a pharmacist for advice. Find ways to manage stress.",
    prevention:
      "Regular, moderate meals eaten slowly, a healthy weight, not smoking, keeping alcohol and caffeine low, and avoiding unnecessary anti-inflammatory painkillers can help prevent indigestion.",
    premiumGuide: `How indigestion relates to acidity and GERD: indigestion is the umbrella term for upper tummy discomfort. Heartburn (acidity) is one symptom that can be part of indigestion. GERD is a long-term condition in which acid reflux is frequent or causes damage, and it is one of the commonest causes of indigestion. Other causes include gastritis, stomach ulcers and functional dyspepsia. So one person may describe the same problem as acidity, gas or indigestion, and a practitioner will look at the overall pattern.

Types: indigestion with a clear cause (such as an ulcer, H. pylori, reflux or a medicine) is managed by treating that cause. Functional dyspepsia means symptoms continue but tests are normal; it is common, often long-term, and linked to a sensitive stomach and slower emptying. It can be uncomfortable but is not dangerous.

The usual course: occasional indigestion after a heavy meal settles on its own. Indigestion that keeps returning should be reviewed. Functional dyspepsia tends to come and go, often flaring with stress or certain foods.

Living with it day to day: a food and symptom diary helps identify triggers. Eating in a calm setting, chewing well and not lying down after meals help many people. Anxiety and low mood are linked with indigestion, and managing stress can ease symptoms.

General dietary guidance: smaller, regular meals with less fatty, fried and very spicy food suit most people. For functional dyspepsia, some people find that fizzy drinks, coffee, fruit juice and greasy foods make symptoms worse. Avoid cutting out many foods without guidance; a doctor or dietitian can help personalise changes, particularly for people with diabetes, kidney disease or a restricted diet.

Heart warning: pain from a heart attack can feel like indigestion. Chest discomfort with breathlessness, sweating, nausea, dizziness, or pain spreading to the arm, jaw, neck or back should be treated as an emergency.

What to ask a practitioner: What is likely to be causing my indigestion? Should I be tested for H. pylori? Do I need an endoscopy? Are my medicines contributing? What should I do if symptoms come back?`,
    naturalApproaches:
      "Meal habits, weight management, stopping smoking, less alcohol and stress reduction are the best-supported natural approaches. Peppermint and caraway oil combinations have been studied in Europe for functional dyspepsia with some positive results, but evidence is limited. Ginger is traditionally used for digestion but has little research for indigestion. Psychological therapies can help functional dyspepsia.",
    homoeopathyInfo: homoeo("indigestion"),
    ayurvedaInfo: `In Ayurveda, indigestion is described as ajirna (incomplete digestion), linked to weak digestive fire (agnimandya), and sour, burning indigestion overlaps with amlapitta. Traditional advice includes eating only when hungry, not overeating, eating at regular times, avoiding heavy, oily and cold food, and taking warm water. Spices and herbs traditionally used include shunthi (dry ginger), ajwain, jeera (cumin), hingu (asafoetida) and pippali (long pepper). These are common kitchen spices and generally safe in food amounts, but research on them for indigestion is limited to small studies, mostly of low quality. ${AYUR_SAFETY}`,
    herbalInfo: `Peppermint: NCCIH notes peppermint oil is mostly studied for IBS; it can cause heartburn, so it is not suitable when reflux is the main problem. Ginger: NCCIH lists indigestion only as a traditional use without supporting research, and ginger can cause heartburn and tummy discomfort. Liquorice: it is unclear whether it helps digestive symptoms, and glycyrrhizin can raise blood pressure. Turmeric can cause stomach upset and acid reflux in some people. ${HERBAL_GENERAL}`,
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Lifestyle measures help indigestion and a few herbal combinations show some promise for functional dyspepsia, but evidence is limited and homoeopathy has no reliable support.",
    precautions:
      "Indigestion-like pain can be a heart attack, so new, severe or unusual chest discomfort needs urgent checking. Anti-inflammatory painkillers can cause indigestion and ulcers. Antacids can affect the absorption of other medicines. Peppermint can worsen reflux. Liquorice is unsafe for people with high blood pressure, heart or kidney disease. In pregnancy, check medicines and herbal products with a midwife, doctor or pharmacist. Do not stop prescribed medicines without advice.",
    seekHelp:
      "See a doctor if indigestion keeps coming back or does not improve with self-care, or if there is unintentional weight loss, difficulty or pain when swallowing, repeated vomiting, a lump in the tummy, signs of anaemia, blood in vomit or stools, or a close family history of stomach or oesophageal cancer. People over 55 with new, persistent indigestion should be seen promptly.",
    emergencySigns:
      "there is chest pain that is crushing or spreads to the arm, jaw, neck or back, or comes with breathlessness, sweating, nausea or dizziness; there is vomiting blood or vomit that looks like coffee grounds; stools are black and sticky; or there is sudden, severe tummy pain",
    faqs: `Q: What is the difference between indigestion, acidity and GERD?
A: Indigestion is the broad term for upper tummy discomfort. Acidity or heartburn is a burning symptom that can be part of it. GERD is a long-term reflux condition and a common cause of indigestion.
Q: What is functional dyspepsia?
A: It means indigestion symptoms continue but tests show no clear cause. It is common and can be uncomfortable, but it is not dangerous.
Q: Can indigestion be a heart attack?
A: Sometimes heart pain feels like indigestion. Chest pain with breathlessness, sweating or pain spreading to the arm or jaw needs an emergency call.
Q: Do kitchen spices like ajwain help?
A: They are traditional and generally safe in food amounts, but reliable research for indigestion is limited.`,
    sources: [S.nhsIndigestion, S.niddkDyspepsia, S.hdIndigestion, S.nhsHeartburn, S.nccihGinger, S.nccihPeppermint, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS"],
    seoDescription: "Indigestion (dyspepsia): causes, how it differs from acidity and GERD, self-care, warning signs and the evidence on natural remedies.",
  },
];
