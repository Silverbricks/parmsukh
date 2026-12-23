import type { LibraryDraft } from "./library-content";

const S = {
  nccihHomeo: "NCCIH – Homeopathy: What You Need To Know – https://www.nccih.nih.gov/health/homeopathy",
  nccihAyur: "NCCIH – Ayurvedic Medicine: In Depth – https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  nccihSawPalmetto: "NCCIH – Saw Palmetto: Usefulness and Safety – https://www.nccih.nih.gov/health/saw-palmetto",
  nccihAshwa: "NCCIH – Ashwagandha: Usefulness and Safety – https://www.nccih.nih.gov/health/ashwagandha",
  nccihBlackCohosh: "NCCIH – Black Cohosh: Usefulness and Safety – https://www.nccih.nih.gov/health/black-cohosh",
  nccihRedClover: "NCCIH – Red Clover: Usefulness and Safety – https://www.nccih.nih.gov/health/red-clover",
  nccihSjw: "NCCIH – St. John's Wort: Usefulness and Safety – https://www.nccih.nih.gov/health/st-johns-wort",
  nccihChaste: "NCCIH – Chasteberry: Usefulness and Safety – https://www.nccih.nih.gov/health/chasteberry",
  nccihGinger: "NCCIH – Ginger: Usefulness and Safety – https://www.nccih.nih.gov/health/ginger",
  nccihFenugreek: "NCCIH – Fenugreek: Usefulness and Safety – https://www.nccih.nih.gov/health/fenugreek",
  nccihEpo: "NCCIH – Evening Primrose Oil: Usefulness and Safety – https://www.nccih.nih.gov/health/evening-primrose-oil",
  nhsHairLoss: "NHS – Hair loss – https://www.nhs.uk/conditions/hair-loss/",
  mlpAga: "MedlinePlus Genetics – Androgenetic alopecia – https://medlineplus.gov/genetics/condition/androgenetic-alopecia/",
  mlpMpb: "MedlinePlus Medical Encyclopedia – Male pattern baldness – https://medlineplus.gov/ency/article/001177.htm",
  nhsIrregular: "NHS – Irregular periods – https://www.nhs.uk/conditions/irregular-periods/",
  hdIrregular: "healthdirect Australia – Irregular periods – https://www.healthdirect.gov.au/irregular-periods",
  nhsPcos: "NHS – Polyendocrine metabolic ovarian syndrome (PMOS, formerly PCOS) – https://www.nhs.uk/conditions/polycystic-ovary-syndrome-pcos/",
  nhsPeriodPain: "NHS – Period pain – https://www.nhs.uk/conditions/period-pain/",
  mlpPeriodPain: "MedlinePlus – Period Pain – https://medlineplus.gov/periodpain.html",
  cochraneSupp: "Cochrane – Dietary supplements for dysmenorrhoea (CD002124) – https://www.cochrane.org/CD002124",
  cochraneExercise: "Cochrane – Exercise for dysmenorrhoea (CD004142) – https://www.cochrane.org/CD004142",
  nhsMenopause: "NHS – Menopause and perimenopause – https://www.nhs.uk/conditions/menopause/",
  nhsMenoSymptoms: "NHS – Symptoms of menopause and perimenopause – https://www.nhs.uk/conditions/menopause/symptoms/",
  nhsMenoTreatment: "NHS – Treatment for menopause and perimenopause – https://www.nhs.uk/conditions/menopause/treatment/",
  whoMenopause: "World Health Organization – Menopause (fact sheet) – https://www.who.int/news-room/fact-sheets/detail/menopause",
  hdMenopause: "healthdirect Australia – Menopause: symptoms and treatments – https://www.healthdirect.gov.au/menopause",
  mlpHormones: "MedlinePlus – Hormones – https://medlineplus.gov/hormones.html",
  nhsHypo: "NHS – Underactive thyroid (hypothyroidism) – https://www.nhs.uk/conditions/underactive-thyroid-hypothyroidism/",
  nhsHyper: "NHS – Overactive thyroid (hyperthyroidism) – https://www.nhs.uk/conditions/overactive-thyroid-hyperthyroidism/",
  mlpProlactinoma: "MedlinePlus Medical Encyclopedia – Prolactinoma – https://medlineplus.gov/ency/article/000336.htm",
  nhsPms: "NHS – PMS (premenstrual syndrome) – https://www.nhs.uk/conditions/pre-menstrual-syndrome/",
  mlpPms: "MedlinePlus – Premenstrual Syndrome – https://medlineplus.gov/premenstrualsyndrome.html",
  nhsPregSymptoms: "NHS – Pregnancy symptoms – https://www.nhs.uk/pregnancy/related-conditions/common-symptoms/",
  nhsPregCommon: "NHS – Common health problems in pregnancy – https://www.nhs.uk/pregnancy/common-symptoms/common-health-problems/",
  nhsPregUrgent: "NHS – Pregnancy symptoms you need to get help for – https://www.nhs.uk/pregnancy/common-symptoms/pregnancy-symptoms-you-need-to-get-help-for/",
  nhsPregSickness: "NHS – Vomiting and morning sickness – https://www.nhs.uk/pregnancy/common-symptoms/vomiting-and-morning-sickness/",
  nhsPregHeartburn: "NHS – Indigestion and heartburn in pregnancy – https://www.nhs.uk/pregnancy/common-symptoms/indigestion-and-heartburn/",
  nhsPregBack: "NHS – Back pain in pregnancy – https://www.nhs.uk/pregnancy/common-symptoms/back-pain/",
  nhsPregSwelling: "NHS – Swollen ankles, feet and fingers in pregnancy – https://www.nhs.uk/pregnancy/common-symptoms/swollen-ankles-feet-and-fingers/",
  nhsPregTired: "NHS – Tiredness and sleep problems in pregnancy – https://www.nhs.uk/pregnancy/common-symptoms/tiredness/",
};

const HOMOEO_EVIDENCE =
  "Reliable reviews, including those by NCCIH (US National Institutes of Health), the NHMRC in Australia (2015) and the UK House of Commons Science and Technology Committee, found no good-quality evidence that homoeopathy works better than placebo for any health condition.";

const AYUR_SAFETY =
  "Safety: some Ayurvedic products have been found to contain lead, mercury or arsenic at harmful levels (NCCIH; Saper and colleagues, JAMA 2004 and 2008), so products should only come from reputable, tested sources and be discussed with a doctor. Herbs can also interact with prescribed medicines.";

/** Men's and women's health: drafted 23 December 2026 for clinical review. Sources checked by the drafter. Nothing here is published until approved. */
export const LIBRARY_MENS_WOMENS: LibraryDraft[] = [
  // ───────────────────────────── Hair loss in men ─────────────────────────────
  {
    slug: "hair-loss-in-men",
    summary:
      "Hair loss in men is very common and has several causes. By far the most frequent is male pattern baldness, which runs in families and is driven by male hormones. Other causes include stress, illness, nutritional problems, some medicines, scalp infections and patchy hair loss called alopecia areata. Some types settle on their own; others are long-lasting but can be slowed.",
    causes:
      "Male pattern baldness (androgenetic alopecia) is the commonest cause and is inherited. Temporary shedding (telogen effluvium) can follow a severe illness, high fever, surgery, major stress, rapid weight loss or crash dieting. Other causes include iron deficiency, an underactive or overactive thyroid, some medicines (for example some cancer treatments), fungal infection of the scalp (tinea capitis), alopecia areata (an autoimmune condition causing round bald patches), tight hairstyles that pull on the hair, and habitual hair pulling.",
    symptoms:
      "Male pattern baldness usually shows as a receding hairline at the temples and thinning on the crown, developing slowly over years. Temporary shedding causes more hair than usual on the pillow, comb or in the shower, with general thinning a few months after a trigger. Alopecia areata causes smooth, round bald patches that can appear quickly. Scalp infection may cause itching, scaling, broken hairs or sore patches.",
    riskFactors:
      "A family history of baldness, increasing age, recent serious illness or surgery, severe stress, poor diet or rapid weight loss, thyroid disease, iron deficiency, certain medicines, autoimmune conditions, and hairstyles that pull on the hair.",
    diagnosis:
      "A doctor or dermatologist usually looks at the pattern of hair loss and the scalp, and asks about family history, recent illness, stress, diet and medicines. A gentle pull test may be done. Blood tests (for example iron stores and thyroid function) may be suggested when another cause is suspected, and a scalp scraping or, rarely, a small skin sample may be taken if infection or scarring is possible.",
    conventionalCare:
      "Treatment depends on the cause. For male pattern baldness, the main medicines are a topical hair-growth lotion or foam (minoxidil) and an oral medicine that blocks the hormone DHT (finasteride); neither works for everyone and the effect fades if they are stopped. Hair transplant surgery is an option for some. Temporary shedding usually recovers once the trigger has passed. Deficiencies and thyroid problems are treated directly. Alopecia areata may be treated with steroid creams or injections, and scalp infections with antifungal medicines. A doctor decides what is suitable.",
    selfCare:
      "Handle hair gently: avoid tight hairstyles, harsh chemical treatments and very hot styling tools. Eat a balanced diet with enough protein, iron-rich foods and fresh fruit and vegetables. Avoid crash diets. Manage stress through regular activity, enough sleep and relaxation. Keep the scalp clean and see a doctor about itching, scaling or soreness. Be cautious of expensive hair clinics and products promising regrowth: the NHS advises seeing a GP first to find the cause.",
    prevention:
      "Inherited male pattern baldness cannot be prevented, though treatment started early may slow it. Other kinds of hair loss can sometimes be reduced by eating well, avoiding crash dieting, treating thyroid problems or iron deficiency, managing stress and avoiding hairstyles that pull on the hair.",
    premiumGuide:
      "Types: hair loss in men falls into a few broad groups. Male pattern baldness is gradual, inherited and follows a typical pattern. Temporary shedding (telogen effluvium) causes diffuse thinning a few months after a shock to the body such as illness, surgery or major stress. Alopecia areata causes round bald patches and can come and go. Less common causes include scalp infection, scarring conditions of the scalp, and hair loss from medicines.\n\nThe usual course: male pattern baldness progresses slowly over years, at a pace that differs between people and families. Temporary shedding usually settles within months once the trigger is gone, and hair regrows. Alopecia areata patches often regrow on their own, but new patches can appear.\n\nLiving with it: hair loss can affect confidence and self-image, especially in younger men. Many men choose to accept it, keep their hair short or shave it. Others try medical treatment or wigs and hairpieces. It is reasonable to talk to a doctor if it is affecting mood or self-esteem.\n\nGeneral dietary guidance: hair needs protein, iron, zinc and other nutrients like any other tissue. A varied diet with pulses, dairy or other protein sources, green leafy vegetables, whole grains, nuts and seeds supports general health. Supplements only help when there is a proven deficiency; taking extra of some nutrients (such as vitamin A or selenium) can itself cause hair loss. A blood test guided by a doctor is better than guessing.\n\nWhat to ask a practitioner: What type of hair loss is this? Are any tests needed? Could any of my medicines be involved? What can realistically be expected from treatment, and what happens if I stop? Are there side effects I should watch for? How long before I can judge whether something is working?",
    naturalApproaches:
      "Many oils, herbs and supplements are marketed for hair loss, but very few have been properly tested and none has been shown to match the medical treatments. Gentle hair care, a balanced diet, correcting a proven deficiency and managing stress are sensible general measures. Natural approaches should not delay seeing a doctor, particularly for sudden, patchy or itchy hair loss.",
    homoeopathyInfo:
      "Homoeopaths traditionally take a detailed history of the person as a whole, including their general health, temperament and the circumstances in which the hair loss began, and choose an individualised remedy on that basis. " +
      HOMOEO_EVIDENCE +
      " Homoeopathy must not delay or replace medical assessment, especially for sudden or patchy hair loss, which may have a treatable cause.",
    ayurvedaInfo:
      "Ayurveda describes hair fall as khalitya and patchy hair loss as indralupta, linked traditionally to excess pitta affecting the scalp. Traditional advice includes regular gentle oil massage of the scalp, a calm daily routine, adequate sleep and a diet that avoids excess spicy, sour and fried food. Herbs traditionally used include bhringraj (Eclipta alba), amla (Indian gooseberry) and brahmi. Research is mostly laboratory or animal work and a few small human studies; there is no reliable evidence that they regrow hair in male pattern baldness. " +
      AYUR_SAFETY,
    herbalInfo:
      "Saw palmetto has been tested in only a few small studies for male pattern hair loss, taken by mouth or applied to the scalp; NCCIH says the evidence is too limited to draw conclusions. It is generally well tolerated but can cause stomach upset or headache. Rosemary oil and pumpkin seed oil have been tried in small studies with uncertain results. No herbal product has been shown to be as effective as the established medical treatments. Check with a doctor or pharmacist before using any herbal product alongside medicines.",
    evidenceLabel: "LIMITED",
    evidenceNote: "Saw palmetto and a few oils have only small, low-quality studies for hair loss, and no natural product has been shown to match the established medical treatments.",
    precautions:
      "Sudden, patchy, itchy, painful or scaly hair loss should be checked by a doctor rather than treated with home remedies. Finasteride is not for women who are or may become pregnant, and crushed or broken tablets should not be handled by them. Some herbal and Ayurvedic products interact with medicines or contain contaminants. High-dose vitamin and mineral supplements can themselves cause hair loss. People with thyroid disease, liver or kidney disease, or who take regular medicines should check before trying supplements.",
    seekHelp:
      "See a doctor if hair loss is sudden, comes out in clumps or patches, is accompanied by itching, burning, scaling or pain, follows a new medicine, occurs with tiredness, weight change or feeling cold, or is causing distress. See a doctor also if hair loss appears in an unusual pattern or at a young age.",
    emergencySigns:
      "hair loss comes with a high fever, a spreading rash, severe swelling of the face or lips, or difficulty breathing (for example after a new medicine); or there is sudden confusion, severe headache or collapse",
    faqs:
      "Q: Is male pattern baldness a sign of illness?\nA: Usually not. It is an inherited pattern and is not a sign of a medical disorder, though it can affect confidence.\nQ: Does stress cause hair loss?\nA: Major stress, illness or surgery can trigger temporary shedding a few months later. Hair usually grows back once the trigger has passed.\nQ: Do hair oils or herbal products regrow hair?\nA: There is little reliable evidence that they do. Saw palmetto has only small, inconclusive studies.\nQ: Will hair loss medicines keep working if stopped?\nA: No. The effect of the main medicines for male pattern baldness fades after they are stopped.",
    sources: [S.nhsHairLoss, S.mlpMpb, S.mlpAga, S.nccihSawPalmetto, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "Hair loss in men: common causes, when to see a doctor, medical treatments and an honest look at herbal, Ayurvedic and homoeopathic approaches.",
  },

  // ───────────────────────────── Male pattern baldness ─────────────────────────────
  {
    slug: "male-pattern-baldness",
    summary:
      "Male pattern baldness (androgenetic alopecia) is the most common form of hair loss in men. It is inherited and linked to the male hormone dihydrotestosterone (DHT), which gradually shrinks hair follicles. It typically causes a receding hairline and thinning on the crown. It is not a sign of illness, and treatment is optional.",
    causes:
      "It is caused by a combination of genes and male hormones. In people who are genetically sensitive, DHT makes hair follicles on the top and front of the scalp shrink over time, so they produce shorter, finer hairs until some stop producing visible hair. Variations in the androgen receptor (AR) gene are known to contribute, and other genes and factors probably play a part.",
    symptoms:
      "Typically a hairline that recedes at the temples into an M shape, thinning on the crown, and eventually a bald area on top with hair remaining at the sides and back. Hair becomes finer and shorter before it is lost. It develops gradually over years and does not usually cause itching or pain.",
    riskFactors:
      "A family history of baldness on either side of the family, increasing age (though it can begin in the late teens or twenties), and male sex hormones. It is very common: a large share of men are affected to some degree by middle age.",
    diagnosis:
      "It is usually recognised from the typical pattern and family history. A doctor may examine the scalp closely. Tests are only needed if the pattern is unusual, the loss is sudden, the scalp is inflamed or itchy, or another cause such as thyroid disease, iron deficiency or a medicine is suspected.",
    conventionalCare:
      "Treatment is optional. The main medical options are a topical hair-growth lotion or foam (minoxidil) and oral medicines that block DHT production (finasteride, and in some countries dutasteride). They can slow loss and regrow some hair in some men, but do not work for everyone and the benefit fades when they are stopped. Hair transplant surgery moves follicles from the back of the scalp to thinning areas. Platelet-rich plasma and laser devices are still being studied. Wigs, hairpieces and hairstyles are other choices. A doctor decides which treatment is suitable.",
    selfCare:
      "Treat the hair gently and avoid harsh chemical treatments and tight styles. Keep a balanced diet and good general health. Be wary of costly clinics and products making strong promises. If choosing medical treatment, give it several months before judging and discuss side effects with a doctor. Many men find that short haircuts or shaving the head make thinning less noticeable.",
    prevention:
      "Because it is inherited, male pattern baldness cannot be prevented. Starting a proven treatment early may slow its progress in some men. A healthy lifestyle supports general hair and scalp health but does not change the underlying genetic pattern.",
    premiumGuide:
      "Stages: doctors often describe male pattern baldness in stages, from slight recession at the temples, through deepening recession and crown thinning, to a large bald area on top with a horseshoe of hair at the sides and back. Not everyone reaches the later stages; the pace varies widely between men and tends to follow family patterns.\n\nThe usual course: the process is gradual and continues throughout life. Treatment can slow or partly reverse it while it is being used, but hair loss usually returns within months of stopping.\n\nLiving with it: male pattern baldness is a normal variation and is not harmful in itself, but it can affect self-esteem, particularly when it starts young. Some men find it helpful to talk about this. Research has linked it with some other conditions, such as heart disease, prostate enlargement and insulin resistance, so it is sensible to keep up with general health checks, though baldness itself does not cause these.\n\nGeneral dietary guidance: no particular food prevents or reverses male pattern baldness. A varied diet with enough protein, iron, zinc, fruit, vegetables, whole grains, pulses and nuts supports overall health. Supplements are only useful if a deficiency is found on testing, and excess vitamin A or selenium can worsen hair loss.\n\nWhat to ask a practitioner: Is this definitely male pattern baldness or could something else be contributing? What are the realistic benefits and possible side effects of each option? How long should I try a treatment before deciding? What happens if I stop? Is a hair transplant suitable for me, and what are the risks?",
    naturalApproaches:
      "Natural products are widely marketed for male pattern baldness, but the evidence is weak. Saw palmetto, rosemary oil and pumpkin seed oil have been tried in small studies with uncertain results. Scalp massage is safe and pleasant but has little evidence. A healthy lifestyle supports general health. Natural approaches should be chosen with realistic expectations.",
    homoeopathyInfo:
      "Homoeopaths traditionally consider the whole person, including family history, constitution and general health, and select an individualised remedy. " +
      HOMOEO_EVIDENCE +
      " It must not delay medical assessment if the hair loss is unusual, sudden or associated with other symptoms.",
    ayurvedaInfo:
      "In Ayurveda, hair fall is described as khalitya, traditionally linked with aggravated pitta dosha reaching the scalp. Traditional guidance includes scalp oiling and massage, avoiding excess heat, spicy, sour and fried food, alcohol and late nights, and keeping a regular routine. Herbs traditionally used include bhringraj (Eclipta alba), amla and brahmi, often in hair oils. Evidence is mainly from laboratory and animal studies and a few small human studies of low quality; there is no reliable evidence they reverse male pattern baldness. " +
      AYUR_SAFETY,
    herbalInfo:
      "Saw palmetto has been studied in only a few small trials for male pattern hair loss, and NCCIH says the evidence is too limited to allow conclusions. It is generally well tolerated, with occasional stomach upset, dizziness or headache. Rosemary oil and pumpkin seed oil have small studies only. Products sold as natural DHT blockers vary in content and quality. Always check with a doctor or pharmacist about interactions, especially if taking other medicines.",
    evidenceLabel: "LIMITED",
    evidenceNote: "Only small, low-quality studies support saw palmetto and a few oils, and none has been shown to work as well as the established medical treatments.",
    precautions:
      "Finasteride and dutasteride must not be used by women who are or might become pregnant, and they should avoid handling broken tablets. These medicines can affect PSA blood test results, so the doctor should know if they are being taken. Minoxidil can irritate the scalp and is not suitable for some people with heart conditions without medical advice. Herbal DHT blockers may contain undeclared ingredients. Anyone with liver or kidney disease, or taking regular medicines, should check before trying supplements.",
    seekHelp:
      "See a doctor if hair loss is sudden, patchy, itchy, painful or scaly, starts after a new medicine, does not follow the typical pattern, or comes with other symptoms such as tiredness or weight change. Also see a doctor if it is affecting mood, or before starting any treatment.",
    emergencySigns:
      "there is a severe allergic reaction to a hair product or medicine, with swelling of the face, lips or throat or difficulty breathing; or there is chest pain, a very fast or irregular heartbeat, fainting or severe dizziness after starting a treatment",
    faqs:
      "Q: Can male pattern baldness be stopped?\nA: It can be slowed and partly reversed in some men with medical treatment, but there is no treatment that makes it go away for good, and the benefit fades when treatment stops.\nQ: Does wearing a cap cause baldness?\nA: No. Caps and hats do not cause male pattern baldness.\nQ: Are natural DHT blockers effective?\nA: There is only limited evidence for products such as saw palmetto, and quality varies.\nQ: Is it inherited from the mother's side?\nA: Genes from both parents play a part.",
    sources: [S.mlpMpb, S.mlpAga, S.nhsHairLoss, S.nccihSawPalmetto, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "Male pattern baldness explained: causes, stages, medical options and what the evidence says about saw palmetto, Ayurveda and homoeopathy.",
  },

  // ───────────────────────────── Irregular periods ─────────────────────────────
  {
    slug: "irregular-periods",
    summary:
      "Periods are called irregular when the time between them, how long they last or how heavy they are keeps changing a lot. Some irregularity is normal, especially in the first years after periods start and in the years before menopause. Persistent irregular periods can also be a sign of an underlying condition such as polycystic ovary syndrome or a thyroid problem, so they are worth checking.",
    causes:
      "Common causes include puberty, the approach of menopause (perimenopause), pregnancy, breastfeeding, hormonal contraception (such as the progestogen-only pill, injection or hormonal coil), losing or gaining a lot of weight, stress, very intense exercise, and eating disorders. Medical causes include polycystic ovary syndrome (PCOS, recently renamed polyendocrine metabolic ovarian syndrome, PMOS, by some bodies), thyroid problems, raised prolactin, and some medicines. Less often, fibroids or other conditions of the womb are involved.",
    symptoms:
      "Periods that come at very different intervals, are missed for months, come more often than usual, last longer than usual, or vary greatly in flow. Depending on the cause, there may also be weight gain, excess facial or body hair, acne, tiredness, hot flushes, or milky discharge from the nipples.",
    riskFactors:
      "Being in the first few years after periods start or approaching menopause, being underweight or overweight, rapid weight change, high levels of exercise, ongoing stress, eating disorders, PCOS, thyroid disease and some medicines.",
    diagnosis:
      "A doctor asks about the pattern of periods (a period diary or app helps), contraception, possible pregnancy, weight, exercise, stress and other symptoms. A pregnancy test is usually the first step. Blood tests may check hormones such as thyroid hormone, prolactin and reproductive hormones, and a pelvic ultrasound may be arranged. Referral to a gynaecologist may follow if needed.",
    conventionalCare:
      "Treatment depends on the cause and the person's wishes, including whether they want to become pregnant. Options include lifestyle measures (weight, exercise, stress), hormonal contraception to regulate bleeding and protect the womb lining, treatment of thyroid problems or raised prolactin, medicines used in PCOS (for example metformin), and fertility treatment when pregnancy is wanted. Surgery is occasionally needed for structural problems. A doctor decides which approach is right.",
    selfCare:
      "Keep a period diary noting dates, flow and symptoms. Aim for a steady, healthy weight through balanced meals and regular activity, avoiding crash diets or extreme exercise. Find ways to manage stress, such as regular exercise, enough sleep, yoga or relaxation. Eat iron-rich foods if periods are heavy. Use contraception if pregnancy is not wanted, as ovulation can still happen when periods are irregular.",
    prevention:
      "Not all causes can be prevented, but keeping a stable, healthy weight, eating well, exercising moderately, managing stress and getting conditions such as thyroid disease treated can help keep cycles more regular.",
    premiumGuide:
      "What counts as irregular: a typical cycle runs from about three to five weeks, and a little variation from month to month is normal. Periods are usually considered irregular when the gap between them keeps changing significantly, periods stop for several months (outside pregnancy or menopause), or bleeding lasts much longer than usual or happens between periods.\n\nCommon patterns: in teenagers, cycles often take a few years to settle. In the late thirties and forties, perimenopause commonly causes cycles to become shorter, longer or unpredictable. In between, persistent irregularity often points to PCOS, thyroid problems, raised prolactin, weight change or stress.\n\nWhy it matters: long gaps without periods can mean ovulation is not happening regularly, which can make pregnancy harder and, over time, may allow the womb lining to thicken. Heavy or prolonged bleeding can lead to iron deficiency. These are reasons to get irregular periods checked rather than ignore them.\n\nLiving with it: tracking cycles makes it easier to spot patterns and to talk to a doctor. Keeping supplies to hand and planning around unpredictable bleeding can ease day-to-day worry.\n\nGeneral dietary guidance: a balanced diet with whole grains, pulses, vegetables, fruit, adequate protein and iron-rich foods supports general health. In PCOS, gradual weight loss when overweight can help periods return, and limiting refined sugar and processed food is often advised. In people who are underweight or exercising heavily, eating enough to meet energy needs is important. Dietary needs vary, so advice for PCOS or eating problems should be personalised with a doctor or dietitian.\n\nWhat to ask a practitioner: What could be causing my irregular periods? Which tests do I need? Do I need to protect my womb lining? How does this affect my fertility, now or later? What are the options if I want, or do not want, to become pregnant?",
    naturalApproaches:
      "Lifestyle measures have the strongest support: achieving a healthy weight, regular moderate exercise, eating enough and managing stress can help periods become more regular, particularly in PCOS or when weight or exercise is a factor. Herbal and traditional remedies have limited evidence. Because irregular periods can signal conditions that need medical care, natural approaches should be used alongside, not instead of, a medical check.",
    homoeopathyInfo:
      "Homoeopaths traditionally take a detailed history of the menstrual pattern alongside the person's general health, emotions and constitution, and choose an individualised remedy. " +
      HOMOEO_EVIDENCE +
      " Homoeopathy must not delay or replace medical assessment, as irregular periods can be caused by conditions such as PCOS, thyroid disease or pregnancy that need proper diagnosis.",
    ayurvedaInfo:
      "Ayurveda discusses menstrual disorders under artava dushti (disturbance of menstruation), with scanty or delayed periods described as artava kshaya, often linked to vata and kapha imbalance. Traditional guidance includes a regular daily routine, warm, freshly cooked food, avoiding excess cold, heavy or processed food, adequate rest and gentle yoga. Herbs traditionally used include shatavari, ashoka and aloe (kumari). Research on these for irregular periods is small and of low quality, and none has been shown to correct underlying causes such as PCOS or thyroid disease. " +
      AYUR_SAFETY +
      " Some herbs should be avoided if pregnancy is possible.",
    herbalInfo:
      "Chasteberry (vitex) is traditionally used for menstrual complaints; research mainly concerns premenstrual symptoms, and NCCIH notes it may not be safe for people with hormone-sensitive conditions or in pregnancy. Cinnamon and spearmint have been tried in small PCOS studies with uncertain results. There is no reliable evidence that any herb regulates periods. St John's wort, sometimes taken for mood, can make hormonal contraception less effective. Always check with a doctor or pharmacist before using herbs, especially with hormonal medicines.",
    evidenceLabel: "LIMITED",
    evidenceNote: "Weight management and exercise have reasonable support in PCOS, but evidence for herbs and traditional remedies in irregular periods is small and of low quality.",
    precautions:
      "Pregnancy should always be ruled out first when a period is missed. Some herbs (including chasteberry) may interfere with hormonal contraception, fertility treatment or hormone-sensitive conditions. St John's wort weakens hormonal contraception. People with thyroid disease, a history of hormone-sensitive cancer, liver or kidney disease, or who are trying to conceive should not take herbal products without medical advice. Very low body weight and over-exercising can cause bone thinning when periods stop.",
    seekHelp:
      "See a doctor if periods are persistently irregular or the usual pattern changes, periods stop for three months or more (and pregnancy has been ruled out), periods last longer than a week, bleeding occurs between periods or after sex, there is weight gain, excess hair growth, acne or tiredness, there are difficulties getting pregnant, or there is any bleeding after the menopause.",
    emergencySigns:
      "there is very heavy bleeding soaking through pads or tampons every hour, with dizziness or fainting; there is severe one-sided lower abdominal pain, especially if pregnancy is possible, or shoulder-tip pain; or there is sudden severe pain with fever or collapse",
    faqs:
      "Q: Can stress make periods irregular?\nA: Yes. Stress, as well as weight change and intense exercise, can affect the hormones that control the cycle.\nQ: Is it possible to get pregnant with irregular periods?\nA: Yes. Ovulation can still happen, so contraception is needed if pregnancy is not wanted.\nQ: Are irregular periods normal before menopause?\nA: Yes, changes in the cycle are a common early sign of perimenopause, but heavy, very frequent or post-menopausal bleeding should be checked.\nQ: Can herbs make periods regular?\nA: There is no reliable evidence that any herb does, and some can interfere with hormonal medicines.",
    sources: [S.nhsIrregular, S.hdIrregular, S.nhsPcos, S.nhsHypo, S.nccihChaste, S.nccihSjw, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "Irregular periods: common causes such as PCOS, thyroid and stress, when to see a doctor, treatment options and natural approaches with honest evidence.",
  },

  // ───────────────────────────── Period pain ─────────────────────────────
  {
    slug: "period-pain",
    summary:
      "Period pain (dysmenorrhoea) is cramping pain in the lower tummy that can spread to the back and thighs, usually starting just before or at the start of a period. It is very common and often normal. Sometimes it is caused by an underlying condition such as endometriosis or fibroids, particularly when pain is severe, worsening or starts later in life.",
    causes:
      "Primary period pain happens when the womb muscle tightens during a period, driven by chemicals called prostaglandins; it usually starts within a few years of periods beginning and often eases with age or after childbirth. Secondary period pain is caused by a condition affecting the womb or pelvis, such as endometriosis, adenomyosis, fibroids or pelvic inflammatory disease. A copper coil can also make periods more painful, especially in the first months.",
    symptoms:
      "Cramping or aching pain in the lower tummy, sometimes spreading to the lower back and thighs, often worst in the first day or two of a period. It may come with headache, nausea, tiredness, bloating or loose stools. Pain from an underlying condition may start before the period, last after it ends, and worsen over time.",
    riskFactors:
      "Being younger, periods that started early, heavy or long periods, smoking, a family history of painful periods, and conditions such as endometriosis, adenomyosis, fibroids or pelvic infection.",
    diagnosis:
      "A doctor asks about the pain, its timing and severity, and other symptoms such as pain during sex, heavy bleeding or bleeding between periods. An examination may be offered, and tests for infection, an ultrasound scan, or referral to a gynaecologist may follow if an underlying condition is suspected. Diagnosing endometriosis sometimes needs keyhole surgery.",
    conventionalCare:
      "Common painkillers such as paracetamol and non-steroidal anti-inflammatory drugs (NSAIDs, such as ibuprofen or mefenamic acid) are the usual first step. Hormonal contraception (combined pill, patch, ring, implant, injection or hormonal coil) can reduce or stop period pain. Transcutaneous electrical nerve stimulation (TENS) may help some people. Underlying conditions are treated specifically, sometimes with surgery. A doctor decides what is suitable.",
    selfCare:
      "Use warmth: a warm bath or a wrapped hot water bottle or heat pad on the tummy. Gently massage the tummy and lower back. Try gentle exercise such as yoga, walking, swimming or cycling. Rest when needed. Cutting down on alcohol and stopping smoking may help. Keep a diary of pain and bleeding to share with a doctor.",
    prevention:
      "Regular physical activity, not smoking and, for some people, hormonal contraception can reduce period pain over time. Getting any underlying condition diagnosed and treated is important when pain is severe or changing.",
    premiumGuide:
      "Types: primary period pain is common, starts in the teenage years and has no underlying disease; it often lessens with age. Secondary period pain is linked to a condition such as endometriosis, adenomyosis, fibroids or pelvic infection; it tends to start later, may get worse over time, and often comes with other symptoms such as heavy bleeding, pain during sex or pain outside periods.\n\nThe usual course: primary period pain is usually worst on the first day or two of bleeding and settles as the period goes on. Many people find it becomes milder through their twenties and after pregnancy. Pain that is getting worse, stops normal activities, or does not respond to painkillers deserves a medical check.\n\nLiving with it: planning ahead helps, such as starting a painkiller suitable for the person at the first sign of pain (following the pack or a pharmacist's advice), keeping a heat pad handy and allowing time for rest. Period pain should not routinely cause missed school or work; if it does, that is a reason to see a doctor, as effective options exist.\n\nGeneral dietary guidance: a balanced diet with plenty of vegetables, fruit, whole grains and pulses, staying well hydrated, and limiting alcohol and very salty or processed food may help with bloating and general wellbeing. Small studies have looked at fish oil, zinc, vitamin B1, ginger and fenugreek, but the evidence is of low quality. Supplements should be discussed with a doctor or pharmacist first.\n\nWhat to ask a practitioner: Is my pain likely to be primary, or could there be an underlying condition? Which painkiller suits me, and how should I use it safely? Would hormonal contraception help? Do I need a scan or a specialist? What should make me come back sooner?",
    naturalApproaches:
      "Heat, gentle exercise and massage are simple measures recommended by the NHS. A Cochrane review found that exercise may reduce period pain, though the evidence is low quality. Another Cochrane review found no high-quality evidence that any dietary supplement helps, with some low-quality signals for ginger, fenugreek, fish oil, zinc and vitamin B1. Natural approaches should not delay seeing a doctor when pain is severe or worsening.",
    homoeopathyInfo:
      "Homoeopaths traditionally record the exact character of the pain (for example cramping or burning), what makes it better or worse, accompanying symptoms and the person's general constitution, and choose an individualised remedy. " +
      HOMOEO_EVIDENCE +
      " Homoeopathy must not delay or replace medical assessment, particularly when pain is severe or getting worse, as conditions such as endometriosis need proper diagnosis.",
    ayurvedaInfo:
      "Ayurveda describes painful menstruation as kashtartava and links it mainly to disturbed vata, especially apana vata, which governs downward movement in the pelvis. Traditional advice includes warm, easily digested food, avoiding cold, dry and heavy food during periods, rest, warm oil massage of the lower back and abdomen, and gentle yoga. Herbs traditionally used include dry ginger (shunthi), fenugreek (methi), ajwain and ashoka. Small trials suggest ginger and fenugreek may ease pain a little, but a Cochrane review rated this evidence low quality. " +
      AYUR_SAFETY,
    herbalInfo:
      "A Cochrane review of 27 trials found no high-quality evidence that any dietary supplement relieves period pain; ginger, fenugreek, valerian, zataria, zinc, fish oil and vitamin B1 showed some low-quality signals of benefit, and safety was poorly reported. Ginger can cause heartburn and may add to the effect of blood thinners. Fenugreek may lower blood sugar and, according to NCCIH, is not safe in pregnancy in amounts greater than those found in food. Always check with a doctor or pharmacist before combining herbs with medicines.",
    evidenceLabel: "LIMITED",
    evidenceNote: "Cochrane reviews found low-quality evidence that exercise and a few supplements such as ginger may ease period pain, and no high-quality evidence for any supplement.",
    precautions:
      "NSAIDs are not suitable for some people, such as those with stomach ulcers, some kidney problems or certain types of asthma; a pharmacist can advise. Ginger and some other herbs may increase bleeding risk with blood thinners. Fenugreek may affect blood sugar in people with diabetes. Do not take herbal products if pregnant or trying to conceive without medical advice. Hot water bottles should be wrapped to avoid burns.",
    seekHelp:
      "See a doctor if period pain is severe or stops normal activities, has got worse or changed, started later in life, does not ease with painkillers, or comes with heavy or irregular bleeding, bleeding between periods, pain during sex, pain when passing urine or stool, unusual discharge, a swollen tummy, loss of appetite or unexplained weight loss. If pelvic pain is severe or worse than usual and painkillers are not helping, get an urgent appointment.",
    emergencySigns:
      "there is sudden severe pain in the tummy or pelvis, especially on one side or if pregnancy is possible; there is pain with fainting, dizziness or shoulder-tip pain; there is very heavy bleeding with feeling faint; or there is severe pain with high fever, vomiting or a rigid, very tender tummy",
    faqs:
      "Q: Is period pain normal?\nA: Mild to moderate cramping is common and usually normal. Pain that stops daily life or is getting worse should be checked.\nQ: Does exercise help period pain?\nA: A Cochrane review found exercise may reduce period pain, though the evidence is low quality.\nQ: Does ginger help?\nA: Some small studies suggest a modest effect, but the evidence is low quality.\nQ: Could painful periods mean endometriosis?\nA: Sometimes. Severe, worsening pain, pain during sex or pain outside periods are reasons to see a doctor.",
    sources: [S.nhsPeriodPain, S.mlpPeriodPain, S.cochraneSupp, S.cochraneExercise, S.nccihGinger, S.nccihFenugreek, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS", "PHYSIOTHERAPY"],
    seoDescription: "Period pain (dysmenorrhoea): causes, self-help, medical treatment, when to see a doctor, and the evidence for exercise, ginger and natural approaches.",
  },

  // ───────────────────────────── Menopause ─────────────────────────────
  {
    slug: "menopause",
    summary:
      "Menopause is when periods stop for good because the ovaries stop releasing eggs and oestrogen levels fall. It is confirmed after 12 months without a period and usually happens between 45 and 55. The years leading up to it, called perimenopause, often bring changes in periods and symptoms such as hot flushes, night sweats, poor sleep and mood changes. It is a natural life stage, and troublesome symptoms can be eased.",
    causes:
      "Natural menopause happens as the ovaries gradually run out of working egg follicles and produce less oestrogen. Menopause can also happen earlier because of surgery to remove the ovaries, cancer treatment such as chemotherapy or radiotherapy, or for reasons that are not always clear, including genetic or autoimmune conditions. Menopause before 40 is called premature ovarian insufficiency.",
    symptoms:
      "Changes to periods (more or less frequent, heavier or lighter), hot flushes and night sweats, sleep problems, low mood, anxiety, irritability, poor memory and brain fog, tiredness, palpitations, joint and muscle aches, headaches, weight gain around the middle, dry skin and thinning hair, vaginal dryness and urinary symptoms such as more frequent urinary infections. Symptoms vary greatly from person to person.",
    riskFactors:
      "Earlier menopause is more likely with smoking, a family history of early menopause, surgery to remove the ovaries, some cancer treatments and certain autoimmune or genetic conditions. Symptoms may be more noticeable with stress, poor sleep, low activity levels and excess alcohol.",
    diagnosis:
      "For people over 45, perimenopause and menopause are usually recognised from symptoms and changes to periods, without blood tests. Blood tests may be used for people under 45, when symptoms are unusual, or after a hysterectomy. Other causes of symptoms, such as thyroid problems, may be checked.",
    conventionalCare:
      "Hormone replacement therapy (HRT) is the most effective treatment for hot flushes and many other symptoms; it replaces oestrogen, with a progestogen to protect the womb in those who still have one, and testosterone may be considered for low sex drive. Local vaginal oestrogen treats vaginal dryness and urinary symptoms. Non-hormonal options include certain antidepressants, clonidine and other non-hormonal medicines for hot flushes, and cognitive behavioural therapy (CBT) for hot flushes, sleep and mood. A doctor weighs the benefits and risks for each person.",
    selfCare:
      "Wear layers and keep the bedroom cool; carry a fan. Notice and reduce triggers for hot flushes such as alcohol, caffeine, spicy food and stress. Stay active with weight-bearing exercise and muscle strengthening to protect bones and help mood and sleep. Keep a regular sleep routine. Eat a balanced diet with calcium-rich foods and get safe sunlight or vitamin D. Stop smoking. Pelvic floor exercises can help with urinary symptoms. Talking to others or using CBT-based self-help can help with mood and coping.",
    prevention:
      "Menopause itself cannot be prevented. Not smoking may avoid an earlier menopause. Long-term health after menopause can be protected by regular exercise, a healthy weight, a balanced diet with enough calcium and vitamin D, limiting alcohol and keeping up with blood pressure, cholesterol and bone health checks.",
    premiumGuide:
      "Stages: perimenopause is the transition, often starting in the forties, when hormone levels fluctuate and periods become irregular; symptoms often begin here. Menopause is the point 12 months after the final period. Postmenopause is the time after that. Contraception is still needed during perimenopause, as pregnancy is possible until menopause is confirmed.\n\nThe usual course: symptoms commonly last several years, and some, such as vaginal dryness, can continue or appear later. Hot flushes usually become less frequent over time. Lower oestrogen after menopause increases the long-term risk of osteoporosis and heart disease, which is why bone and heart health matter in this stage of life.\n\nLiving with it: many people find it helps to understand what is happening, to talk to family, friends or colleagues, and to make small adjustments at home and work, such as access to cool air and water, layered clothing and flexible breaks. Mood changes are common and deserve support; persistent low mood or anxiety should be discussed with a doctor.\n\nGeneral dietary guidance: a balanced diet rich in vegetables, fruit, whole grains, pulses, nuts and seeds supports heart health and weight. Enough calcium from dairy, fortified plant milks, green leafy vegetables, ragi or sesame, plus adequate vitamin D, supports bone health. Limiting alcohol, caffeine and very spicy food may reduce hot flushes for some people. Soy and other plant oestrogen foods have mixed evidence. People with conditions such as diabetes, heart disease or osteoporosis should have their diet personalised with a doctor or dietitian.\n\nWhat to ask a practitioner: Are my symptoms likely to be perimenopause? Is HRT an option for me, and what are its benefits and risks given my health and family history? What non-hormonal options are there? Do I still need contraception? Should my bone health or heart risk be checked?",
    naturalApproaches:
      "Lifestyle measures (exercise, cooling strategies, reducing triggers, good sleep, not smoking) are sensible for everyone. CBT has good evidence for hot flushes and sleep. Herbal products such as black cohosh and red clover are widely sold, but the NHS says there is very little evidence on how well they work or how safe they are, and some interact with medicines. Natural approaches should be discussed with a doctor, especially for anyone with a history of breast cancer or taking other medicines.",
    homoeopathyInfo:
      "Homoeopaths traditionally take a detailed account of the person's symptoms, such as the pattern of flushes, sleep and mood, alongside their general constitution, and choose an individualised remedy. " +
      HOMOEO_EVIDENCE +
      " It must not delay or replace medical assessment, particularly for bleeding after menopause or symptoms that are severe.",
    ayurvedaInfo:
      "Ayurveda describes the end of menstruation as rajonivritti, a natural transition from the pitta stage of life to the vata stage. Symptoms such as dryness, anxiety and poor sleep are traditionally linked to rising vata, and hot flushes and irritability to pitta. Traditional guidance includes a regular routine, warm, nourishing and moderately oily food, avoiding excess spicy and fried food, oil massage, yoga and meditation. Herbs traditionally used include shatavari and ashwagandha. NCCIH notes the evidence for ashwagandha in menopause is insufficient; it should be avoided by people with thyroid disorders and has rare reports of liver injury. Evidence for shatavari is very limited. " +
      AYUR_SAFETY,
    herbalInfo:
      "Black cohosh: a 2023 review summarised by NCCIH suggests extracts may help hot flushes, but rare cases of serious liver injury have been reported and some products contained the wrong herb. Red clover: studies are inconsistent, with no conclusive benefit. St John's wort: small studies suggest it may help hot flushes, but it interacts with many medicines, including hormonal contraception, antidepressants and blood thinners. Soy isoflavones have mixed results. The NHS says there is very little evidence on how well or safely these herbs work. People with a history of breast or other hormone-sensitive cancer should not take plant oestrogen products without specialist advice.",
    evidenceLabel: "LIMITED",
    evidenceNote: "Some herbs such as black cohosh have mixed or modest evidence for hot flushes, with safety concerns, and the overall evidence for natural products in menopause is limited.",
    precautions:
      "Any vaginal bleeding after menopause must be checked by a doctor. Black cohosh has been linked to rare liver injury; stop it and seek advice if there is dark urine, yellowing of the skin or eyes, or unusual tiredness. St John's wort interacts with many medicines. Plant oestrogen products may not be suitable after hormone-sensitive cancer. Ashwagandha is not advised with thyroid disorders. People with liver or kidney disease, on blood thinners or taking regular medicines should check with a doctor before using any herbal product.",
    seekHelp:
      "See a doctor if menopausal symptoms are affecting daily life, symptoms start before 45, periods become much heavier or more frequent, there is bleeding between periods or after sex, there is any vaginal bleeding after 12 months without a period, palpitations occur, or there is persistent low mood or anxiety.",
    emergencySigns:
      "there is chest pain or pressure, especially spreading to the arm, jaw or back; there is sudden breathlessness or a painful, swollen leg; there are signs of stroke such as face drooping, arm weakness or slurred speech; there is very heavy bleeding with fainting; or there are thoughts of suicide or self-harm (in India call Tele-MANAS on 14416, or your local crisis line)",
    faqs:
      "Q: At what age does menopause happen?\nA: Usually between 45 and 55. Before 40 it is called premature ovarian insufficiency and should be assessed by a doctor.\nQ: Is HRT safe?\nA: For many people the benefits outweigh the risks, but this depends on individual health and history. A doctor can explain the balance.\nQ: Do herbal remedies work for hot flushes?\nA: Evidence is limited and mixed, and some herbs carry risks such as liver injury or interactions.\nQ: Is contraception still needed during perimenopause?\nA: Yes, until menopause is confirmed, as pregnancy is still possible.",
    sources: [S.nhsMenopause, S.nhsMenoSymptoms, S.nhsMenoTreatment, S.whoMenopause, S.hdMenopause, S.nccihBlackCohosh, S.nccihRedClover, S.nccihSjw, S.nccihAshwa, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "Menopause and perimenopause symptoms explained: HRT and other treatments, self-care, and the honest evidence on black cohosh, Ayurveda and homoeopathy.",
  },

  // ───────────────────────────── Hormonal imbalance in women ─────────────────────────────
  {
    slug: "hormonal-imbalance-in-women",
    summary:
      "\"Hormonal imbalance\" is an umbrella term rather than a single diagnosis. It is used for symptoms thought to come from hormones being higher or lower than usual. In women it usually refers to specific conditions such as thyroid problems, polycystic ovary syndrome (PCOS), perimenopause, raised prolactin, or less commonly adrenal or pituitary disorders. Finding the actual cause is the key step, because each is assessed and treated differently.",
    causes:
      "The conditions most often meant include an underactive thyroid (hypothyroidism) or overactive thyroid (hyperthyroidism); PCOS (recently renamed polyendocrine metabolic ovarian syndrome, PMOS, by some bodies); perimenopause and menopause; raised prolactin (hyperprolactinaemia), sometimes from a non-cancerous pituitary growth called a prolactinoma or from medicines; and, less commonly, adrenal conditions such as Cushing's syndrome. Pregnancy, breastfeeding, hormonal contraception, significant weight change, intense exercise and stress also affect hormones.",
    symptoms:
      "Symptoms depend on the cause and can include irregular, heavy or absent periods, difficulty getting pregnant, tiredness, weight gain or loss, feeling unusually cold or hot, acne, excess facial or body hair, hair thinning, mood changes, anxiety or low mood, poor sleep, hot flushes, a fast heartbeat, milky nipple discharge, headaches or vision changes. Many of these symptoms are also common for other reasons, which is why testing matters.",
    riskFactors:
      "Family history of thyroid disease, PCOS or early menopause; autoimmune conditions; being in the years around puberty, pregnancy, after childbirth or approaching menopause; excess weight or rapid weight change; some medicines; and previous surgery or radiotherapy affecting the ovaries, thyroid or pituitary gland.",
    diagnosis:
      "A doctor asks about periods, symptoms, medicines, weight and family history, and examines as needed. Blood tests are chosen according to the likely cause, for example thyroid tests (TSH and T4), prolactin, reproductive hormones, testosterone, or blood sugar. An ultrasound of the ovaries, or an MRI scan of the pituitary gland when prolactin is high, may be arranged. Hormone tests sold directly to the public, or saliva tests, are often unhelpful without a doctor's interpretation.",
    conventionalCare:
      "Treatment depends on the specific diagnosis. An underactive thyroid is treated with thyroid hormone replacement (levothyroxine) and regular blood tests; an overactive thyroid with antithyroid medicines, radioactive iodine or surgery. PCOS is managed with lifestyle measures, hormonal contraception, metformin, treatments for excess hair and acne, and fertility treatment if needed. Raised prolactin is often treated with medicines that lower it, rarely surgery. Menopausal symptoms may be treated with HRT or non-hormonal options. A doctor decides on treatment, and prescribed hormone treatments must not be stopped without medical advice.",
    selfCare:
      "Keep a diary of periods and symptoms to share with a doctor. Aim for a healthy weight with balanced meals and regular activity. Prioritise sleep and manage stress. Limit alcohol and stop smoking. Take prescribed medicines as directed and attend follow-up blood tests. Be cautious of products and programmes claiming to balance hormones without a diagnosis.",
    prevention:
      "Many hormone conditions cannot be prevented, but a healthy weight, regular exercise, a balanced diet, not smoking, managing stress and early assessment of symptoms help reduce complications. Adequate iodine through iodised salt supports thyroid health in most people.",
    premiumGuide:
      "Why the term is vague: \"hormonal imbalance\" is widely used online and in marketing, but doctors prefer to name the specific condition. The same symptom, such as tiredness or irregular periods, can come from thyroid disease, PCOS, perimenopause, anaemia, stress or many other causes. Getting the right diagnosis avoids months of trying remedies that do not address the problem.\n\nThe main conditions: thyroid disorders are very common in women; an underactive thyroid causes tiredness, feeling cold, weight gain, constipation and heavy or irregular periods, while an overactive thyroid causes anxiety, weight loss, heat intolerance, tremor and a fast heartbeat. PCOS causes irregular periods, excess hair, acne and weight gain, and is linked with insulin resistance. Perimenopause causes changing periods, hot flushes and mood and sleep changes, usually from the forties. Raised prolactin can cause irregular or absent periods, milky nipple discharge and difficulty getting pregnant; a large prolactinoma can cause headaches or vision changes.\n\nThe usual course: most of these conditions are long-term but can be controlled well with the right treatment and follow-up. Thyroid replacement is usually lifelong. PCOS symptoms often ease after menopause. Perimenopause symptoms usually improve over a few years.\n\nGeneral dietary guidance: a balanced diet with vegetables, fruit, whole grains, pulses, healthy fats and adequate protein supports general hormonal health. In PCOS, managing weight and limiting refined carbohydrates and sugary drinks often helps. People with thyroid disease should ask their doctor about timing their thyroid medicine around food, calcium and iron supplements. Diet in thyroid disease, PCOS or diabetes needs to be personalised with a doctor or dietitian.\n\nWhat to ask a practitioner: Which specific condition could explain my symptoms? Which tests do I need, and what do the results mean? What treatment is recommended and for how long? How will it affect fertility or pregnancy plans? Is it safe to use any natural products alongside my treatment?",
    naturalApproaches:
      "Lifestyle measures such as weight management, regular exercise, good sleep and stress reduction have reasonable support, particularly in PCOS. Products marketed to \"balance hormones\" are not backed by good evidence and may interfere with tests or treatment. Natural approaches never replace prescribed thyroid, PCOS, prolactin or menopause treatment, and stopping prescribed medicine can be dangerous.",
    homoeopathyInfo:
      "Homoeopaths traditionally take a detailed constitutional history, including periods, energy, mood and general health, and select an individualised remedy. " +
      HOMOEO_EVIDENCE +
      " Homoeopathy must not delay or replace medical assessment, blood tests or prescribed treatment for conditions such as thyroid disease, PCOS or raised prolactin.",
    ayurvedaInfo:
      "Ayurveda has no single equivalent of \"hormonal imbalance\"; symptoms are traditionally understood through imbalance of the doshas and disturbance of agni (digestive fire) and of artava (menstruation). Traditional guidance emphasises a regular routine, suitable diet, sleep, yoga and stress reduction. Herbs traditionally used include shatavari, ashwagandha and guduchi. Evidence for these in hormone conditions is small and of low quality. NCCIH advises that ashwagandha is not recommended for people with thyroid disorders, may interact with thyroid medicine, should be avoided in pregnancy and has rare reports of liver injury. " +
      AYUR_SAFETY +
      " Ayurvedic treatment should never replace prescribed thyroid or other hormone treatment.",
    herbalInfo:
      "Chasteberry has some low-to-moderate quality evidence for premenstrual breast symptoms but is not suitable for hormone-sensitive conditions or pregnancy. Black cohosh and red clover have mixed evidence for menopausal hot flushes, with safety concerns for black cohosh (rare liver injury). Ashwagandha may affect thyroid hormone levels and interacts with thyroid medicines. Kelp and iodine supplements can upset thyroid function. St John's wort weakens hormonal contraception. No herb has been shown to correct thyroid disease, PCOS or raised prolactin.",
    evidenceLabel: "INSUFFICIENT",
    evidenceNote: "Because hormonal imbalance covers many different conditions, there is no good evidence that any herbal or traditional remedy corrects it, though lifestyle measures help some conditions such as PCOS.",
    precautions:
      "Natural approaches never replace prescribed thyroid, PCOS, prolactin or menopause treatment; stopping prescribed medicine can be dangerous. Ashwagandha, kelp, iodine and some other supplements can disturb thyroid function or tests. Biotin supplements can interfere with some hormone blood tests, so tell the doctor about any supplements before testing. Herbs with hormone-like effects may not be suitable for those with hormone-sensitive cancers, pregnancy or breastfeeding. People with liver or kidney disease should seek advice before taking herbs.",
    seekHelp:
      "See a doctor if there are persistent irregular or absent periods, difficulty getting pregnant, unexplained weight change or tiredness, excess hair growth or acne, milky nipple discharge, palpitations, heat or cold intolerance, a swelling in the neck, persistent headaches or vision changes, or symptoms of menopause before 45.",
    emergencySigns:
      "there is a sudden severe headache with vision loss or double vision; there is a very fast or irregular heartbeat with chest pain, breathlessness, fever or confusion; there is extreme drowsiness, confusion or collapse in someone with known thyroid or adrenal disease; or there is very heavy bleeding with fainting",
    faqs:
      "Q: Is hormonal imbalance a diagnosis?\nA: Not usually. It is an umbrella term; doctors look for a specific cause such as thyroid disease, PCOS, perimenopause or raised prolactin.\nQ: Can a blood test show hormonal imbalance?\nA: Blood tests can identify specific conditions, but the right tests depend on the symptoms, so a doctor should choose and interpret them.\nQ: Can supplements balance hormones?\nA: There is no good evidence that they do, and some can upset thyroid function or interfere with test results.\nQ: Can I stop thyroid medicine if I feel better?\nA: No. Thyroid treatment is usually long-term and should only be changed by a doctor.",
    sources: [S.mlpHormones, S.nhsHypo, S.nhsHyper, S.nhsPcos, S.mlpProlactinoma, S.nhsMenopause, S.nccihAshwa, S.nccihChaste, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "Hormonal imbalance in women explained: the conditions it usually means (thyroid, PCOS, perimenopause, prolactin), tests, treatment and natural approaches.",
  },

  // ───────────────────────────── PMS ─────────────────────────────
  {
    slug: "premenstrual-syndrome",
    summary:
      "Premenstrual syndrome (PMS) is a group of physical and emotional symptoms that appear in the one to two weeks before a period and ease once the period starts. It is very common and usually mild to moderate. A severe form called premenstrual dysphoric disorder (PMDD) causes marked mood symptoms that seriously affect daily life and relationships.",
    causes:
      "The exact cause is not known. It is thought to involve sensitivity to the normal rise and fall of hormones such as oestrogen and progesterone during the menstrual cycle, possibly affecting brain chemicals such as serotonin. Stress, poor sleep, lack of exercise and other health problems can make symptoms worse.",
    symptoms:
      "Mood swings, irritability, low mood, anxiety or tension, feeling upset or emotional, tiredness or trouble sleeping, bloating, breast tenderness, headaches, cramps, changes in appetite or food cravings, spotty skin or greasy hair, and reduced interest in sex. Symptoms vary from person to person and month to month. In PMDD, mood symptoms are severe and may include hopelessness or thoughts of self-harm.",
    riskFactors:
      "A history of depression or anxiety, a family history of PMS, high stress, smoking, low physical activity and poor sleep. Symptoms can change at different life stages, including in perimenopause.",
    diagnosis:
      "There is no single test. A doctor usually asks for a symptom diary over at least two cycles to see whether symptoms follow the premenstrual pattern and ease after the period starts. Other conditions, such as depression, anxiety, thyroid problems or perimenopause, may need to be considered.",
    conventionalCare:
      "Lifestyle changes are the first step. Simple painkillers can ease cramps and headaches. Hormonal treatments such as certain combined contraceptive pills may help by stopping ovulation. Selective serotonin reuptake inhibitor (SSRI) antidepressants are effective for severe PMS and PMDD, sometimes taken only in the second half of the cycle. Cognitive behavioural therapy (CBT) can help. Specialist referral may be offered for severe symptoms. A doctor decides what is suitable.",
    selfCare:
      "Keep a symptom diary. Exercise regularly. Eat balanced meals, and smaller meals more often if bloating or cravings are a problem. Cut down on salt, caffeine, sugar and alcohol in the premenstrual days. Prioritise sleep. Reduce stress with yoga, meditation or other relaxation. Avoid smoking. Plan demanding tasks, where possible, for the days when symptoms are milder.",
    prevention:
      "PMS cannot always be prevented, but regular exercise, a healthy diet, good sleep, stress management, and not smoking can reduce how severe symptoms are. Tracking cycles helps in planning ahead.",
    premiumGuide:
      "Types: PMS ranges from mild symptoms that are a nuisance to moderate symptoms that affect daily life. PMDD is a severe form in which mood symptoms such as depression, anger, anxiety or hopelessness significantly disrupt work, relationships and wellbeing. PMS can also make existing conditions, such as migraine, depression or anxiety, worse before a period (premenstrual exacerbation).\n\nThe usual course: symptoms follow the cycle, appearing after ovulation and easing within a few days of the period starting. Patterns can change over time, and some people find symptoms worsen in perimenopause. Symptoms stop after menopause.\n\nLiving with it: a symptom diary helps confirm the pattern and plan ahead. Letting family or partners know when symptoms are likely can reduce conflict. Many people benefit from regular exercise and relaxation. If symptoms are affecting relationships, work or mood, effective treatments are available and seeking help is worthwhile.\n\nGeneral dietary guidance: regular balanced meals with whole grains, pulses, vegetables and fruit may help steady energy and mood. Reducing salt may ease bloating, and cutting down on caffeine and alcohol may help with irritability and sleep. Calcium-rich foods and adequate vitamin D support general health; some studies suggest calcium and vitamin B6 may help, though evidence is limited. Supplements should be checked with a doctor or pharmacist, as high amounts of vitamin B6 over a long time can damage nerves.\n\nWhat to ask a practitioner: Do my symptoms fit PMS or PMDD, or could something else be involved? Which lifestyle changes are most likely to help? Would hormonal contraception or an SSRI be suitable? Is CBT available? Are any supplements safe with my other medicines?",
    naturalApproaches:
      "Exercise, stress reduction, sleep and dietary changes are the usual first steps. Some supplements, including calcium and vitamin B6, have shown possible benefit, but evidence is limited. Chasteberry has some evidence for breast tenderness and other symptoms, though better-quality research is needed. Natural approaches should not delay help for severe mood symptoms.",
    homoeopathyInfo:
      "Homoeopaths traditionally take a detailed history of the person's premenstrual symptoms, their emotional and physical pattern, and general constitution, and select an individualised remedy. " +
      HOMOEO_EVIDENCE +
      " Homoeopathy must not delay or replace medical assessment, especially for severe mood symptoms or PMDD.",
    ayurvedaInfo:
      "Classical Ayurveda has no single term for PMS; modern Ayurvedic practitioners usually describe it through dosha imbalance, with irritability linked to pitta, anxiety and pain to vata, and bloating and heaviness to kapha. Traditional guidance includes a regular routine, warm, light food, reducing salt, caffeine and spicy food before the period, oil massage, yoga and pranayama. Herbs traditionally used include shatavari, ashwagandha and brahmi. Evidence for these in PMS is limited to small studies of low quality. Ashwagandha should be avoided in pregnancy and by people with thyroid disorders. " +
      AYUR_SAFETY,
    herbalInfo:
      "Chasteberry (vitex): several low-to-moderate quality studies suggest it may reduce PMS symptoms such as breast tenderness; NCCIH says higher-quality evidence is needed. It may cause nausea, stomach pain or headache, may be unsafe in pregnancy and breastfeeding, and may not be suitable for hormone-sensitive conditions. St John's wort has been studied for PMS without clear benefit, and it weakens hormonal contraception and interacts with antidepressants and many other medicines. NCCIH says there is not enough evidence to show whether evening primrose oil helps PMS.",
    evidenceLabel: "LIMITED",
    evidenceNote: "Chasteberry, calcium and vitamin B6 have some limited evidence for PMS symptoms, but higher-quality studies are needed.",
    precautions:
      "Chasteberry may not be suitable with hormonal contraception, fertility treatment, hormone-sensitive conditions, pregnancy or breastfeeding. St John's wort must not be combined with antidepressants, and it reduces the effect of hormonal contraception. Long-term high-dose vitamin B6 can cause nerve damage. People taking regular medicines, or with liver or kidney disease, should check with a doctor or pharmacist before using supplements.",
    seekHelp:
      "See a doctor if lifestyle changes have not helped after a few months, symptoms affect work, relationships or daily life, mood symptoms are severe, symptoms do not ease after the period starts, or there is persistent low mood or anxiety throughout the month.",
    emergencySigns:
      "there are thoughts of suicide or self-harm, or a plan to act on them (in India call the Tele-MANAS helpline on 14416, or your local crisis line); there is a sudden severe headache unlike any before; or there is severe abdominal pain with fainting or very heavy bleeding",
    faqs:
      "Q: What is the difference between PMS and PMDD?\nA: PMDD is a severe form of PMS in which mood symptoms seriously disrupt daily life. It needs medical assessment and often responds to treatment.\nQ: Does diet affect PMS?\nA: Regular balanced meals and cutting down on salt, caffeine, sugar and alcohol may help some people.\nQ: Is chasteberry effective?\nA: Some studies suggest it may help, especially breast tenderness, but better research is needed and it is not suitable for everyone.\nQ: Will PMS go away?\nA: It stops after menopause, and in the meantime it can usually be controlled with lifestyle changes and, if needed, treatment.",
    sources: [S.nhsPms, S.mlpPms, S.nccihChaste, S.nccihSjw, S.nccihEpo, S.nccihAshwa, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "Premenstrual syndrome (PMS) and PMDD: symptoms, self-care, medical treatment, and honest evidence on chasteberry, Ayurveda and homoeopathy.",
  },

  // ───────────────────────────── Pregnancy health concerns ─────────────────────────────
  {
    slug: "pregnancy-health-concerns",
    summary:
      "Pregnancy brings many changes, and common discomforts such as nausea and vomiting, heartburn, constipation, back pain, swollen ankles and tiredness affect a large number of pregnant women. Most are normal and ease with simple measures, but some symptoms can signal a problem that needs urgent care. Any treatment in pregnancy, including herbal and traditional remedies, should be agreed with the pregnancy care team first.",
    causes:
      "Pregnancy hormones such as progesterone relax muscles and ligaments, slowing the bowel (constipation) and relaxing the valve at the top of the stomach (heartburn). Rising hormones in early pregnancy are linked with nausea and tiredness. The growing baby presses on the stomach and pelvis, and softened ligaments and a changing posture strain the back. Extra fluid and pressure on veins cause swelling in the feet and ankles. Iron supplements can add to constipation.",
    symptoms:
      "Nausea and vomiting (often called morning sickness, but possible at any time of day), mostly in the first trimester; heartburn and indigestion, more common from the second trimester; constipation and sometimes piles; lower back or pelvic pain; gradual swelling of the feet, ankles and fingers, often worse in the evening and later in pregnancy; and tiredness, especially in the first and last trimesters, along with sleep problems.",
    riskFactors:
      "Multiple pregnancy (twins or more), previous severe sickness in pregnancy, a history of reflux or back problems, low physical activity, standing for long periods, hot weather, iron supplements and anaemia can make these discomforts more likely or more troublesome.",
    diagnosis:
      "The midwife, doctor or obstetrician asks about symptoms and checks blood pressure, urine, weight and the baby's growth at antenatal visits. Blood tests may check for anaemia or thyroid problems. Symptoms that are sudden or severe, such as heavy vomiting, sudden swelling or severe headache, are assessed promptly to rule out conditions such as hyperemesis gravidarum or pre-eclampsia.",
    conventionalCare:
      "Simple measures come first. If needed, the pregnancy care team may recommend medicines considered suitable in pregnancy, such as certain antiemetics (anti-sickness medicines) for nausea and vomiting, antacids or alginates for heartburn, fibre supplements or gentle laxatives for constipation, and paracetamol for pain. Severe vomiting (hyperemesis gravidarum) may need hospital care with fluids. Back and pelvic pain may be helped by referral to an obstetric physiotherapist. No medicine should be taken in pregnancy without checking with a midwife, doctor or pharmacist.",
    selfCare:
      "Nausea: rest, eat small, frequent, plain meals, avoid triggering foods and smells, sip fluids little and often, and try ginger in foods or drinks. Heartburn: eat smaller meals, avoid eating late at night, sit upright after eating, cut back on rich, spicy or fatty food and caffeine, and raise the head of the bed. Constipation: eat high-fibre foods, drink plenty of water and stay active. Back pain: use good posture, bend the knees when lifting, wear flat shoes and choose supportive seating and bedding. Swelling: avoid standing for long, rest with feet raised and do foot exercises. Tiredness: rest when possible, eat well and keep gently active. Sleep on the side after 28 weeks.",
    prevention:
      "Not all pregnancy discomforts can be prevented, but staying active with exercise suitable for pregnancy, eating a balanced diet with plenty of fibre and fluids, keeping a healthy posture, resting when needed and attending all antenatal appointments help reduce problems and pick up warning signs early.",
    premiumGuide:
      "By trimester: in the first trimester, nausea, vomiting and tiredness are the most common complaints and often ease by around the middle of pregnancy. In the second trimester, many people feel better, though heartburn, constipation and back pain may begin. In the third trimester, heartburn, back and pelvic pain, swelling, breathlessness and poor sleep are common as the baby grows.\n\nNausea and vomiting: most cases are mild to moderate and settle on their own. A small number develop hyperemesis gravidarum, a severe form causing dehydration and weight loss, which needs medical treatment and sometimes hospital care. Being unable to keep food or fluids down, very dark urine or not passing urine, or feeling faint are reasons to contact the care team the same day.\n\nSwelling and pre-eclampsia: gradual swelling of the feet and ankles is common. Sudden swelling of the face, hands or feet, especially with headache, vision changes or pain below the ribs, can be a sign of pre-eclampsia and needs immediate assessment.\n\nLiving with it: rest, pacing activities and accepting help are important. Telling the midwife about all symptoms, even ones that seem minor, means problems can be spotted early. Low mood or anxiety in pregnancy is common and treatable, and should be mentioned.\n\nGeneral dietary guidance: eat a varied diet with plenty of vegetables, fruit, whole grains, pulses and adequate protein, and drink enough fluids. Follow local advice on folic acid and other recommended supplements, which the care team will discuss. Avoid alcohol, limit caffeine, and follow food-safety guidance on foods to avoid in pregnancy (such as unpasteurised dairy, raw or undercooked meat and eggs, and some fish). Diet needs personalising in conditions such as gestational diabetes or anaemia.\n\nWhat to ask the pregnancy care team: Is this symptom normal at this stage? Which medicines or remedies are safe for me? What warning signs should make me call straight away, and whom should I call? Would a physiotherapist help my back or pelvic pain? Is it safe to take any herbal, Ayurvedic or homoeopathic product?",
    naturalApproaches:
      "Simple measures such as small frequent meals, ginger in food or drink, fibre, fluids, posture and rest are the safest first steps. Ginger has evidence of helping pregnancy nausea, but supplements should only be taken after checking with the care team or pharmacist. Many herbs are unsafe in pregnancy or have never been tested in pregnancy. No herbal, Ayurvedic or homoeopathic product should be taken in pregnancy without the agreement of the pregnancy care team, and natural approaches must never delay assessment of warning signs.",
    homoeopathyInfo:
      "Homoeopaths traditionally take a detailed history of each pregnancy complaint and the person's general constitution, and choose an individualised remedy. " +
      HOMOEO_EVIDENCE +
      " In pregnancy, homoeopathy must never delay or replace antenatal care or assessment of warning signs such as bleeding, severe vomiting, sudden swelling or reduced baby movements, and any product should be discussed with the pregnancy care team first.",
    ayurvedaInfo:
      "Ayurveda describes a month-by-month antenatal regimen called garbhini paricharya, focused on nourishing diet, rest, a calm mind and gentle activity, and describes vomiting in pregnancy as garbhini chhardi. The lifestyle principles (balanced, freshly cooked food, rest, avoiding stress) are broadly in line with modern advice. However, many Ayurvedic herbs and preparations have not been tested for safety in pregnancy, and some are traditionally known to be unsuitable. The concern about lead, mercury or arsenic in some Ayurvedic products (NCCIH; Saper and colleagues, JAMA 2004 and 2008) is especially serious in pregnancy, as these metals can harm the developing baby. Herbs can also interact with medicines. No Ayurvedic product should be taken in pregnancy without the agreement of the pregnancy care team.",
    herbalInfo:
      "Ginger: research shows it may help nausea and vomiting in pregnancy, and NCCIH says ginger supplements may be safe in pregnancy, but advises consulting a health care provider first; the NHS suggests ginger foods or drinks and checking with a pharmacist before taking supplements. Many other herbs are unsafe in pregnancy or untested: for example chasteberry, red clover, ashwagandha and saw palmetto may be unsafe in pregnancy according to NCCIH, and NCCIH says fenugreek is not safe in pregnancy in amounts greater than those found in food, as it has been linked with birth defects. St John's wort interacts with many medicines. Herbal teas and supplements should not be used in pregnancy without the pregnancy care team's agreement.",
    evidenceLabel: "LIMITED",
    evidenceNote: "Ginger has reasonable evidence for pregnancy nausea, but most other herbal and traditional remedies are untested in pregnancy and some are unsafe.",
    precautions:
      "Do not take any medicine, herbal, Ayurvedic or homoeopathic product in pregnancy without checking with the midwife, doctor or pharmacist. Many herbs are unsafe in pregnancy, and some traditional products may contain heavy metals. Do not stop prescribed medicines (for example for epilepsy, thyroid disease, asthma or high blood pressure) without medical advice. Antacids should be taken at a different time from iron and folic acid. Avoid lying flat on the back for long periods later in pregnancy. Those with kidney, liver or heart disease, diabetes or high blood pressure need individual advice.",
    seekHelp:
      "Contact the midwife, doctor or maternity unit the same day if unable to keep food or fluids down for a day, urine is very dark or not passed for several hours, there is a fever, pain or burning when passing urine, persistent heartburn, vaginal bleeding or unusual discharge, itching (especially of hands and feet), back pain in the second or third trimester (it could be early labour), fluid leaking from the vagina, a change in the baby's movements, or low mood or anxiety.",
    emergencySigns:
      "there is heavy vaginal bleeding or severe tummy pain; there is sudden swelling of the face, hands or feet with a severe headache, blurred vision or flashing lights, or pain below the ribs; there is a fit (seizure); there is sudden breathlessness, chest pain or coughing blood; there is back pain with loss of feeling in the legs, bottom or genitals; the baby's movements have stopped or greatly reduced; or there is collapse or fainting",
    faqs:
      "Q: Is it safe to take herbal remedies in pregnancy?\nA: Many herbs are unsafe or untested in pregnancy. Nothing should be taken without the pregnancy care team's agreement.\nQ: Does ginger help morning sickness?\nA: Research suggests it may help. Ginger in food or drink is usually fine; supplements should be checked with a pharmacist or doctor first.\nQ: When is swelling in pregnancy a concern?\nA: Gradual ankle swelling is common, but sudden swelling of the face, hands or feet, especially with headache or vision changes, needs urgent assessment.\nQ: When does morning sickness usually ease?\nA: For most it improves by the middle of pregnancy, but severe vomiting at any stage needs medical help.",
    sources: [S.nhsPregSymptoms, S.nhsPregCommon, S.nhsPregUrgent, S.nhsPregSickness, S.nhsPregHeartburn, S.nhsPregBack, S.nhsPregSwelling, S.nhsPregTired, S.nccihGinger, S.nccihFenugreek, S.nccihChaste, S.nccihHomeo, S.nccihAyur],
    practitionerSystems: ["WELLNESS", "PHYSIOTHERAPY"],
    seoDescription: "Common pregnancy concerns (nausea, heartburn, constipation, back pain, swelling, tiredness): self-care, warning signs and why herbs need care-team approval.",
  },
];
