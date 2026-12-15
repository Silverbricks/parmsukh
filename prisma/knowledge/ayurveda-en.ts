import type { AyurvedaCategorySlug, SeedArticle } from "./types";

/**
 * Ayurveda Knowledge Centre – first English drafts (owner instruction 15 Dec 2026).
 *
 * Written in PARMSUKH's own words from the owner's reference books and public health sources. Nothing is copied from
 * the copyrighted books; they are cited as references. In production these load as IN_REVIEW: a qualified Ayurveda
 * reviewer (BAMS or higher) must check every statement and reference before anything is published. Hindi and Punjabi
 * versions are written after the English is clinically approved, then language-reviewed.
 *
 * Rules kept: no doses, no cure or treatment promises, traditional ideas marked as tradition (T>), the scientific
 * position stated (S>), safety and emergency advice on every page.
 */

const R = {
  svoboda: "Ayurveda: Life, Health and Longevity, Robert E. Svoboda – The Ayurvedic Press, Albuquerque",
  svobodaHidden: "The Hidden Secret of Ayurveda, Robert E. Svoboda – first published 1980, revised edition 2014",
  kshirsagar: "Ayurveda: Ancient Wisdom for a Modern Lifestyle, Dr Suhas Kshirsagar (BAMS, MD Ayurveda), 2014",
  cavanagh: "Everyday Ayurveda: A Practical Guide to Healthy Living, Danny Cavanagh and Carol Willis, 2004",
  choudhury: "A Handbook of Ayurvedic Medicine, Dr Bishnu Choudhury (BAMS, MD Ay, PhD Ay) – Chaukhambha Orientalia, Varanasi, 2015 (Jaikrishnadas Ayurveda Series No. 320)",
  nccih: "Ayurvedic Medicine: In Depth – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  ayush: "Ministry of Ayush – Government of India, accessed 2026. https://ayush.gov.in/",
  turmeric: "Turmeric – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/turmeric",
  ashwagandha: "Ashwagandha – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/ashwagandha",
  ginger: "Ginger – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/ginger",
  saper2004: "Heavy metal content of ayurvedic herbal medicine products (Saper RB et al.) – JAMA, 2004. https://pubmed.ncbi.nlm.nih.gov/15598918/",
  saper2008: "Lead, mercury, and arsenic in US- and Indian-manufactured Ayurvedic medicines sold via the Internet (Saper RB et al.) – JAMA, 2008. https://pubmed.ncbi.nlm.nih.gov/18728265/",
};
const refs = (...r: string[]) => r.join("\n");

export const AYURVEDA_ARTICLES: SeedArticle<AyurvedaCategorySlug>[] = [
  {
    slug: "what-is-ayurveda",
    category: "ay-about",
    sort: 1,
    title: "What is Ayurveda?",
    summary: "Ayurveda is India's traditional system of medicine. This page explains where it comes from, its main ideas, how it is practised and regulated today, and what science does and does not support.",
    seoTitle: "What is Ayurveda? A plain-language introduction",
    seoDescription: "Where Ayurveda comes from, its main ideas, how it is practised and regulated in India today, and what science says – explained simply.",
    body: `Ayurveda is a traditional system of medicine that developed in India over more than two thousand years. The word joins two Sanskrit words: **ayus** (life) and **veda** (knowledge). It is often translated as "the knowledge of life".

i> This page explains Ayurveda for general education. It is not medical advice and does not replace a doctor.

## Life, as Ayurveda describes it

Classical Ayurveda describes life (ayu) as the union of four parts: the **body** (sharira), the **senses** (indriya), the **mind** (sattva) and the **self or soul** (atma). Health is described as a balanced state of all of these, not only the absence of disease.

T> Ayurvedic texts teach that a person is healthy when the body's functional principles (doshas), digestion and metabolism (agni), tissues (dhatus) and waste processes (malas) are in balance, and the mind, senses and self are content.

## The classical texts

Most of what is taught today comes from three classical works, often called the "great three":

- **Charaka Samhita** – mainly about general medicine
- **Sushruta Samhita** – known for its descriptions of surgery
- **Ashtanga Hridaya** – a later summary of the two

These texts describe two aims: to protect the health of healthy people, and to relieve the illness of people who are unwell. Prevention – daily routine, diet, sleep and conduct – is a large part of them.

## The eight branches

Classical Ayurveda is divided into eight branches (Ashtanga Ayurveda): general medicine, children's health, mental health, diseases of the head and neck (eyes, ears, nose and throat), surgery, toxicology, rejuvenation (rasayana) and reproductive health (vajikarana).

## Ayurveda in India today

- Ayurvedic doctors in India study for a five-and-a-half-year degree, the **BAMS** (Bachelor of Ayurvedic Medicine and Surgery), and may go on to an MD or PhD in Ayurveda.
- Ayurveda is overseen by the Government of India's **Ministry of Ayush**, with national bodies for education, practice and research.
- Many families use Ayurvedic food principles, home remedies and products every day, often alongside modern medicine.

## What science says

S> Some Ayurvedic practices – regular routines, mindful eating, gentle exercise and yoga – fit well with general health advice. Most Ayurvedic medicines and therapies have not been tested in large, high-quality trials, and some products have been found to contain harmful metals. Ayurveda's concepts, such as the doshas, are traditional ideas, not medical diagnoses.

## Using Ayurveda sensibly

- Use a qualified, registered Ayurvedic practitioner.
- Tell your doctor and your Ayurvedic practitioner about every medicine and product you take.
- Never stop or change a prescribed medicine without talking to the doctor who prescribed it.
- Buy products only from licensed manufacturers (see [Safety and product quality](/knowledge/ayurveda-safety-and-product-quality)).

E> For chest pain, difficulty breathing, signs of a stroke, severe bleeding or collapse, call your local emergency number now – 112 in India, 000 in Australia.

## Where to go next

- [Doshas and prakriti explained](/knowledge/doshas-and-prakriti)
- [Ayurveda: research and evidence](/knowledge/ayurveda-research-and-evidence)
- [Ayurveda: safety and product quality](/knowledge/ayurveda-safety-and-product-quality)`,
    references: refs(R.choudhury, R.svoboda, R.kshirsagar, R.nccih, R.ayush),
    related: ["doshas-and-prakriti", "ayurveda-research-and-evidence", "ayurveda-safety-and-product-quality"],
  },
  {
    slug: "doshas-and-prakriti",
    category: "ay-doshas",
    sort: 1,
    title: "Doshas and prakriti explained",
    summary: "Vata, Pitta and Kapha are the three doshas of Ayurveda. This page explains what they are said to be, what prakriti (constitution) means, and why these are traditional ideas rather than medical tests.",
    seoTitle: "Vata, Pitta and Kapha: doshas and prakriti explained",
    seoDescription: "The five elements, the three doshas, prakriti and vikriti, agni and ama – Ayurveda's core ideas explained simply, with what science says.",
    body: `The doshas are the best-known idea in Ayurveda. This page explains them in simple words. They are traditional concepts: they help Ayurvedic practitioners describe a person, but they are not things a blood test or scan can measure.

i> Online "dosha quizzes" are for interest only. They cannot diagnose a health problem.

## The five elements

Ayurveda describes everything in nature, including the body, as made from five elements (mahabhutas): **space** (akasha), **air** (vayu), **fire** (tejas or agni), **water** (jala or apas) and **earth** (prithvi).

## The three doshas

The doshas are described as functional principles, each made of two elements:

- **Vata** (space and air) – said to govern movement: breathing, circulation, nerve impulses and elimination. Its qualities are described as dry, light, cold, rough, subtle and mobile.
- **Pitta** (fire and water) – said to govern transformation: digestion, metabolism, body heat and sharpness of mind. Its qualities are described as hot, sharp, light, liquid and slightly oily.
- **Kapha** (water and earth) – said to govern structure and stability: body tissues, lubrication of joints and immunity. Its qualities are described as heavy, slow, cool, oily, smooth and stable.

T> Ayurveda teaches that all three doshas are present in everyone, and that health depends on their balance. "Like increases like": for example, cold, dry weather is said to increase Vata, and opposite qualities are said to restore balance.

## Prakriti and vikriti

- **Prakriti** is a person's constitution – the mix of doshas they are said to be born with, which stays broadly the same through life. Most people are described as having one or two dominant doshas.
- **Vikriti** is the current state – the way the doshas are said to have moved out of balance at a given time.

An Ayurvedic practitioner assesses these by asking about your body, digestion, sleep, energy, mood and habits, and by examining you – for example your pulse, tongue and skin.

## Agni, ama and the tissues

- **Agni** means "fire" and describes digestion and metabolism. Ayurveda places great importance on strong, steady agni.
- **Ama** describes poorly digested material that is said to build up when agni is weak.
- **Dhatus** are the seven body tissues described in Ayurveda: plasma, blood, muscle, fat, bone, marrow and reproductive tissue.

## What science says

S> The doshas, prakriti and ama are not recognised by modern physiology, and research has not shown that dosha types can reliably predict or diagnose disease. Some researchers are studying whether prakriti relates to measurable traits, but this is early research. A dosha description is not a diagnosis and must never delay proper medical tests.

## Using these ideas safely

- Treat dosha descriptions as a way of talking about habits and preferences, not as a diagnosis.
- New, severe or lasting symptoms need a medical assessment, whatever your dosha type.
- Be wary of anyone who sells products based only on an online dosha quiz.

!> Do not use a dosha description to explain away symptoms such as weight loss, a lump, blood in the urine or stools, chest pain or breathlessness. These need a doctor.

## Where to go next

- [What is Ayurveda?](/knowledge/what-is-ayurveda)
- [Daily and seasonal routine in Ayurveda](/knowledge/ayurvedic-daily-and-seasonal-routine)
- [Food and diet in Ayurveda](/knowledge/food-and-diet-in-ayurveda)`,
    references: refs(R.kshirsagar, R.svoboda, R.svobodaHidden, R.cavanagh, R.nccih),
    related: ["what-is-ayurveda", "ayurvedic-daily-and-seasonal-routine", "food-and-diet-in-ayurveda"],
  },
  {
    slug: "ayurvedic-daily-and-seasonal-routine",
    category: "ay-daily-routine",
    sort: 1,
    title: "Daily and seasonal routine in Ayurveda",
    summary: "Dinacharya (daily routine) and ritucharya (seasonal routine) are Ayurveda's guides to everyday living. This page explains the main steps, which parts match general health advice, and which need care.",
    seoTitle: "Dinacharya and ritucharya: Ayurveda's daily routine",
    seoDescription: "Ayurveda's daily routine (dinacharya) and seasonal routine (ritucharya) explained, with what general health advice says and safety tips.",
    body: `Ayurveda gives as much attention to how we live each day as to medicines. A regular routine is said to keep the body in tune with the natural rhythms of the day and the seasons.

## The daily routine (dinacharya)

A traditional daily routine includes:

1. **Wake early** – around sunrise or before, and start the day calmly.
2. **Clean the mouth** – brush your teeth and gently scrape your tongue.
3. **Rinse and wash** – wash your face and eyes with clean water.
4. **Drink water** – a glass of warm water is traditional.
5. **Move** – gentle exercise or yoga suited to your strength.
6. **Self-massage (abhyanga)** – warm oil massaged into the skin before bathing.
7. **Bathe** – after exercise and massage.
8. **Eat at regular times** – with the main meal around midday, when digestion is said to be strongest.
9. **Wind down** – a light evening meal, a calm evening and an early bedtime.

T> Ayurveda teaches that following the daily routine keeps the doshas balanced and agni (digestion) strong, and that the routine should be adjusted to each person's constitution.

## The seasonal routine (ritucharya)

Ayurveda divides the year into six seasons of about two months each: late winter (shishira), spring (vasanta), summer (grishma), monsoon (varsha), autumn (sharad) and early winter (hemanta). Food, clothing, activity and sleep are adjusted for each – for example lighter, cooling food in the hot season and warm, nourishing food in winter.

## What fits with general health advice

S> Regular sleep and wake times, daily physical activity, regular meals, good oral hygiene and time to relax are all supported by general health guidance. There is little research on specific Ayurvedic steps such as oil massage or tongue scraping as health treatments, although they are generally low-risk when done gently.

## Take care with

- **Oil pulling** (swishing oil in the mouth) does not replace brushing, flossing or dental check-ups. Never swallow the oil.
- **Nasal rinsing** (neti): use only boiled-and-cooled, distilled or sterile water, never water straight from the tap.
- **Oil massage**: avoid broken skin, rashes and infections; take care on slippery floors afterwards.
- **Fasting or skipping meals**: talk to your doctor first if you have diabetes, are pregnant, are underweight or take regular medicines.
- **Early rising**: a routine should not cut your sleep short. Most adults need 7–9 hours.

!> A healthy routine supports wellbeing but does not treat illness. If you have new, severe or lasting symptoms, see a doctor rather than changing your routine alone.

## Where to go next

- [Food and diet in Ayurveda](/knowledge/food-and-diet-in-ayurveda)
- [Ayurvedic therapies and Panchakarma](/knowledge/ayurvedic-therapies-and-panchakarma)
- [Doshas and prakriti explained](/knowledge/doshas-and-prakriti)`,
    references: refs(R.kshirsagar, R.cavanagh, R.svoboda, R.nccih),
    related: ["food-and-diet-in-ayurveda", "ayurvedic-therapies-and-panchakarma", "doshas-and-prakriti"],
  },
  {
    slug: "food-and-diet-in-ayurveda",
    category: "ay-diet",
    sort: 1,
    title: "Food and diet in Ayurveda",
    summary: "Ayurveda treats food as the foundation of health. This page explains the six tastes, the importance of digestion, traditional eating habits and how they compare with general nutrition advice.",
    seoTitle: "Food and diet in Ayurveda: the six tastes and digestion",
    seoDescription: "The six tastes, agni, food combinations and mindful eating in Ayurveda – explained simply, alongside general nutrition advice.",
    body: `In Ayurveda, food is seen as the first medicine. What you eat, how much, when and how you eat it are all said to affect health.

## The six tastes (rasa)

Ayurveda groups foods by six tastes, and suggests that a balanced meal includes all six:

- **Sweet** – grains, rice, milk, sweet fruits
- **Sour** – yoghurt, citrus fruits, fermented foods
- **Salty** – salt, sea vegetables
- **Pungent** – ginger, black pepper, chilli, garlic
- **Bitter** – leafy greens such as fenugreek leaves, bitter gourd
- **Astringent** – lentils and pulses, pomegranate, green tea

T> Each taste is said to increase or calm particular doshas. For example, sweet, sour and salty tastes are said to calm Vata, while pungent, bitter and astringent tastes are said to calm Kapha.

## Digestion comes first

Ayurveda teaches that even good food harms you if it is not digested well. Traditional advice to support digestion (agni) includes:

- Eat when you are hungry, and do not overeat – leave some room in the stomach.
- Prefer freshly cooked, warm food.
- Eat in a calm place and chew well, without distractions.
- Make the midday meal the main meal and keep the evening meal light.
- Leave a gap between meals rather than snacking constantly.

## Food combinations

Classical texts list some combinations as "incompatible" (viruddha ahara) – for example milk with fish, or mixing very hot and very cold foods. These rules come from tradition; most have not been studied scientifically.

## What general nutrition advice says

S> Many Ayurvedic food habits match general nutrition guidance: plenty of vegetables, pulses and whole grains, home-cooked meals, sensible portions and eating mindfully. Ayurveda's taste and dosha rules have not been tested as ways to treat disease. Some traditional advice – such as generous ghee or very low-protein diets – may not suit people with heart disease, kidney disease or diabetes.

## Take care

- If you have diabetes, kidney disease, heart disease, food allergies or an eating disorder, or you are pregnant, talk to your doctor or a registered dietitian before changing your diet.
- Do not cut out whole food groups for long periods without professional advice.
- Long fasts and "cleansing" diets can be dangerous for children, older people and people who take regular medicines.

!> Unplanned weight loss, difficulty swallowing, ongoing vomiting, blood in your stools or black stools need a doctor, not a change of diet.

## Where to go next

- [Daily and seasonal routine in Ayurveda](/knowledge/ayurvedic-daily-and-seasonal-routine)
- [Ayurvedic herbs: an introduction](/knowledge/ayurvedic-herbs-an-introduction)
- [Doshas and prakriti explained](/knowledge/doshas-and-prakriti)`,
    references: refs(R.cavanagh, R.kshirsagar, R.svoboda, R.nccih),
    related: ["ayurvedic-daily-and-seasonal-routine", "ayurvedic-herbs-an-introduction", "doshas-and-prakriti"],
  },
  {
    slug: "ayurvedic-herbs-an-introduction",
    category: "ay-herbs",
    sort: 1,
    title: "Ayurvedic herbs: an introduction",
    summary: "Turmeric, ashwagandha, tulsi, triphala, ginger and guduchi are among the best-known Ayurvedic herbs. This page explains their traditional use, what research shows and their safety concerns. It gives no doses.",
    seoTitle: "Ayurvedic herbs: traditional use, research and safety",
    seoDescription: "Turmeric, ashwagandha, tulsi, triphala, ginger and guduchi: traditional use, what research shows and who should be careful. No doses.",
    body: `Herbs are central to Ayurvedic medicine. Many are also everyday foods and spices in Indian kitchens. Being "natural" does not make a herb safe for everyone: herbs contain active substances that can cause side effects and interact with medicines.

!> This page gives no doses and is not a recommendation to take any herb. Talk to your doctor or pharmacist before taking any herbal product, especially if you are pregnant, breastfeeding, giving it to a child, or taking other medicines.

## Turmeric (haridra)

- **Traditional use:** for digestion, skin, joints and wound care.
- **Research:** curcumin, its main substance, has been studied for joint pain and inflammation. Results are mixed, and curcumin is poorly absorbed by the body.
- **Safety:** turmeric in food is generally safe. Concentrated supplements have been linked to rare cases of liver injury, and may interact with blood thinners and some other medicines.

## Ashwagandha

- **Traditional use:** as a rasayana (rejuvenating herb), for strength, sleep and stress.
- **Research:** some small studies suggest it may help with stress and sleep, but most were short and small.
- **Safety:** cases of liver injury have been reported. It may affect thyroid hormone levels, and it is not advised in pregnancy.

## Tulsi (holy basil)

- **Traditional use:** for coughs, colds and stress; widely grown at home and used in prayer.
- **Research:** limited, mostly small studies.
- **Safety:** little is known about its safety in pregnancy or with medicines; it may affect blood sugar and blood clotting.

## Triphala

- **Traditional use:** a mix of three fruits – amalaki, bibhitaki and haritaki – used for digestion and as a gentle laxative.
- **Research:** limited human studies.
- **Safety:** can cause loose stools and stomach cramps; not advised in pregnancy without medical advice.

## Ginger (shunthi when dried)

- **Traditional use:** for digestion, nausea, colds and joint pain.
- **Research:** there is some evidence that ginger may help with nausea, including nausea in pregnancy.
- **Safety:** large amounts may cause heartburn; it may add to the effect of blood thinners. Ask your doctor or midwife before using ginger supplements in pregnancy.

## Guduchi (giloy)

- **Traditional use:** for fevers and to support immunity.
- **Research:** limited human studies.
- **Safety:** doctors in India have reported cases of liver injury linked to guduchi products. Do not use it to treat a fever without a diagnosis.

S> For most Ayurvedic herbs, good-quality human research is limited. A herb having a long traditional use does not show that it is effective or safe for every person.

## Before you take any herb

- Tell your doctor and pharmacist about every herb and supplement you take.
- Stop and get medical advice if you notice yellow skin or eyes, dark urine, unusual tiredness, rash or stomach pain.
- Buy only from licensed manufacturers, and check the label for a licence number.

E> If someone has swallowed a large amount of a herbal product, or has severe symptoms such as difficulty breathing, call your local emergency number – 112 in India, 000 in Australia – or a poisons information centre.

## Where to go next

- [Ayurveda: safety and product quality](/knowledge/ayurveda-safety-and-product-quality)
- [Ayurveda: research and evidence](/knowledge/ayurveda-research-and-evidence)
- [Food and diet in Ayurveda](/knowledge/food-and-diet-in-ayurveda)`,
    references: refs(R.turmeric, R.ashwagandha, R.ginger, R.nccih, R.svoboda, R.kshirsagar),
    related: ["ayurveda-safety-and-product-quality", "ayurveda-research-and-evidence", "food-and-diet-in-ayurveda"],
  },
  {
    slug: "ayurvedic-therapies-and-panchakarma",
    category: "ay-therapies",
    sort: 1,
    title: "Ayurvedic therapies and Panchakarma",
    summary: "Abhyanga, shirodhara and Panchakarma are well-known Ayurvedic therapies. This page explains what they involve, who should provide them and the safety points to check first.",
    seoTitle: "Panchakarma and Ayurvedic therapies: what to expect",
    seoDescription: "What abhyanga, shirodhara and Panchakarma involve, who should provide them, what research shows and the safety points to check first.",
    body: `Ayurvedic treatment is not only medicines. It also includes body therapies, many of them using warm herbal oils. Some are gentle; others, such as Panchakarma, are intensive and need a qualified practitioner.

## Common therapies

- **Abhyanga** – a full-body massage with warm oil.
- **Swedana** – herbal steam or sweating therapy, usually after oil massage.
- **Shirodhara** – a steady stream of warm oil poured over the forehead.
- **Udvartana** – massage with herbal powders.

## What is Panchakarma?

Panchakarma means "five actions". It is described as a purification programme that takes place over days or weeks, in three stages:

1. **Preparation (purvakarma)** – special diet, internal and external oiling (snehana) and sweating (swedana).
2. **Main procedures** – chosen for the person. The classical five are therapeutic vomiting (vamana), therapeutic purging (virechana), medicated enemas (basti), nasal medication (nasya) and, in some traditions, bloodletting (raktamokshana).
3. **Recovery (paschat karma)** – a gradual return to normal food and routine.

T> Ayurveda teaches that Panchakarma removes accumulated doshas and ama from the body, and that it should be followed by a careful recovery diet and rejuvenating care (rasayana).

## What research shows

S> There is little high-quality research on Panchakarma. Some small studies report people feeling better, but they did not compare Panchakarma with other care in a reliable way. The idea of "toxins" being removed has not been measured in a reliable way.

## Safety

!> Vomiting, purging, enemas and long fasting can cause dehydration, low salt levels in the blood, dizziness and fainting. These procedures are not suitable for everyone – for example during pregnancy, for young children, frail older people, or people with heart disease, kidney disease, diabetes or eating disorders – unless a doctor agrees.

- Choose a registered Ayurvedic doctor (BAMS or higher) working in a licensed centre.
- Tell them about every illness, medicine and allergy you have.
- Ask what each procedure involves, how long it lasts and what the risks are.
- Do not stop prescribed medicines for a programme without your doctor's agreement.
- Be careful of hot oils and steam: burns can happen.
- Be wary of "detox" packages that promise to cure serious illnesses.

E> If you feel faint, have severe stomach pain, vomit blood, become confused or stop passing urine during or after a therapy, get medical help straight away – call 112 in India or 000 in Australia.

## Where to go next

- [Ayurveda: safety and product quality](/knowledge/ayurveda-safety-and-product-quality)
- [Daily and seasonal routine in Ayurveda](/knowledge/ayurvedic-daily-and-seasonal-routine)
- [Ayurveda: research and evidence](/knowledge/ayurveda-research-and-evidence)`,
    references: refs(R.cavanagh, R.svoboda, R.kshirsagar, R.nccih),
    related: ["ayurveda-safety-and-product-quality", "ayurvedic-daily-and-seasonal-routine", "ayurveda-research-and-evidence"],
  },
  {
    slug: "ayurveda-research-and-evidence",
    category: "ay-evidence",
    sort: 1,
    title: "Ayurveda: research and evidence",
    summary: "What has scientific research found about Ayurveda? This page explains how evidence is judged, where research is promising, where it is weak, and how to read health claims.",
    seoTitle: "Ayurveda and the scientific evidence – a fair summary",
    seoDescription: "How evidence is judged, what research on Ayurveda has found so far, where it is limited, and how to read claims about Ayurvedic products.",
    body: `Ayurveda has a long history of use, and research into it is growing, especially in India. But long use is not the same as proof. This page explains what research can and cannot tell us.

## How evidence is judged

- **Strongest:** large, well-run randomised controlled trials, and careful reviews that combine several of them.
- **Weaker:** small trials, trials without a comparison group, and studies where people knew what they were taking.
- **Weakest:** personal stories, testimonials and laboratory or animal studies alone.

A product that works in a test tube or in animals may not work, or may not be safe, in people.

## What research has found so far

[evidence:limited] Some small trials suggest that certain Ayurvedic herbal formulas may help with osteoarthritis pain, but larger trials are needed.
[evidence:limited] Some herbs used in Ayurveda, such as turmeric (curcumin) and ashwagandha, have been studied for pain, stress and sleep with mixed results.
[evidence:moderate] Yoga, which is closely linked to Ayurveda, may help with stress, balance, sleep and some kinds of back and neck pain.
[evidence:none] There is no reliable evidence that Ayurveda can cure serious illnesses such as cancer, diabetes, heart disease or infections.

## Why research on Ayurveda is difficult

- Ayurvedic treatment is often individual, so the same illness may be treated differently in different people.
- Many products combine several herbs, and their quality and content can vary.
- Many studies are small, short or have no comparison group.

S> The US National Center for Complementary and Integrative Health notes that most clinical trials of Ayurvedic approaches have been small, had problems with design, or lacked appropriate control groups.

## How to read health claims

- Be cautious of claims that a product cures disease, works for everyone, or is completely safe because it is natural.
- Ask: was it tested in people? How many? Was there a comparison group?
- A celebrity or customer review is not evidence.
- Government recognition of a system of medicine does not mean that every product has been proven to work.

## What this means for you

Ayurvedic lifestyle advice – regular routine, balanced food, activity and rest – can be part of healthy living. For any illness, get a proper diagnosis, and use Ayurvedic treatment only alongside proven medical care, with both practitioners informed.

!> Never stop, reduce or replace a prescribed medicine because of an Ayurvedic product or a research claim without first talking to the doctor who prescribed it.

## Where to go next

- [What is Ayurveda?](/knowledge/what-is-ayurveda)
- [Ayurvedic herbs: an introduction](/knowledge/ayurvedic-herbs-an-introduction)
- [Ayurveda: safety and product quality](/knowledge/ayurveda-safety-and-product-quality)`,
    references: refs(R.nccih, R.turmeric, R.ashwagandha, R.ayush, R.svoboda),
    related: ["what-is-ayurveda", "ayurvedic-herbs-an-introduction", "ayurveda-safety-and-product-quality"],
  },
  {
    slug: "ayurveda-safety-and-product-quality",
    category: "ay-safety",
    sort: 1,
    title: "Ayurveda: safety and product quality",
    summary: "Ayurvedic products can contain active substances and, sometimes, harmful metals. This page explains the main risks, who should be most careful, and how to buy and use products more safely.",
    seoTitle: "Ayurvedic medicines: safety, metals and buying wisely",
    seoDescription: "Heavy metals, interactions, pregnancy and children: the main safety risks of Ayurvedic products and how to buy and use them more safely.",
    body: `Ayurvedic medicines are often thought of as gentle and natural. Many are used safely every day, but they can cause harm. Unlike highly diluted products, Ayurvedic medicines usually contain measurable amounts of herbs, minerals and sometimes metals.

## Metals in some products

Some traditional preparations (called rasa shastra medicines, including bhasmas) deliberately contain metals or minerals such as mercury, lead, arsenic or gold, prepared by special methods. Other products may be contaminated by accident.

S> In a US study published in 2004, about one in five Ayurvedic products bought in Boston shops contained lead, mercury or arsenic. A 2008 study found these metals in about one in five Ayurvedic products bought online, made in both the US and India. Lead poisoning linked to Ayurvedic products has been reported in several countries.

## Other risks

- **Interactions:** some herbs can change how other medicines work – for example blood thinners, diabetes medicines, thyroid medicines and medicines for epilepsy or HIV.
- **Liver injury:** has been reported with some herbal products, including concentrated turmeric, ashwagandha and guduchi.
- **Delayed treatment:** the biggest risk is using Ayurveda instead of effective care for a serious illness.
- **Allergies and skin reactions:** to oils, pastes and powders.

## Who should be most careful

- **Pregnancy and breastfeeding:** many herbs have not been studied for safety. Talk to your doctor or midwife first.
- **Babies and children:** they are more sensitive to metals and other contaminants. Never give a product to a child without medical advice.
- **Older people** and people with kidney or liver disease.
- **Anyone taking regular medicines** or about to have surgery.

## Buying and using products more safely

1. Buy from licensed pharmacies and well-known manufacturers. In India, look for the manufacturing licence number on the label.
2. Check the label for the full list of ingredients, the batch number and the expiry date.
3. Avoid products sold without labels, with unclear ingredients, or with promises to cure serious illness.
4. Be careful with products bought online or brought from abroad.
5. Tell your doctor and pharmacist about everything you take, and keep a list.
6. Do not stop prescribed medicines without talking to your doctor.

!> Stop the product and get medical advice if you notice yellow skin or eyes, dark urine, unusual tiredness, stomach pain, a rash, numbness or tingling, or changes in behaviour – particularly in a child.

## Reporting side effects

If you think an Ayurvedic product has harmed you, tell your doctor and keep the product and its packaging. In India, suspected side effects of Ayurveda, Siddha, Unani and Homoeopathy medicines can be reported to the national pharmacovigilance programme run under the Ministry of Ayush.

E> If someone has swallowed a large amount of a product, or has severe symptoms such as a seizure, collapse or difficulty breathing, call your local emergency number now – 112 in India, 000 in Australia.

## Where to go next

- [Ayurvedic herbs: an introduction](/knowledge/ayurvedic-herbs-an-introduction)
- [Ayurvedic therapies and Panchakarma](/knowledge/ayurvedic-therapies-and-panchakarma)
- [What is Ayurveda?](/knowledge/what-is-ayurveda)`,
    references: refs(R.saper2004, R.saper2008, R.nccih, R.turmeric, R.ashwagandha, R.ayush),
    related: ["ayurvedic-herbs-an-introduction", "ayurvedic-therapies-and-panchakarma", "what-is-ayurveda"],
  },
];
