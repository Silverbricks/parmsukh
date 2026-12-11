// Lifestyle Guidance – English seed content: vitamins part 1 (ls-vitamins): vitamin A, B1, B2, B3 and B6.
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).
// Intake figures are quoted only from the NHMRC Nutrient Reference Values pages cited with them.

import type { SeedArticle, LifestyleCategorySlug } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nrvVitA: "Vitamin A – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/vitamin-a",
  nrvThiamin: "Thiamin – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/thiamin",
  nrvRiboflavin: "Riboflavin – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/riboflavin",
  nrvNiacin: "Niacin – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/niacin",
  nrvB6: "Vitamin B6 – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/vitamin-b6",

  nhsVitA: "Vitamins and minerals: Vitamin A – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-a/",
  nhsVitB: "Vitamins and minerals: B vitamins and folic acid – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-b/",
  nhsPregVit: "Pregnancy vitamins and supplements – NHS (UK), accessed 2026. https://www.nhs.uk/pregnancy/keeping-well/pregnancy-vitamins-and-supplements/",
  whoVitADef: "Vitamin A deficiency – World Health Organization (Nutrition Landscape Information System), accessed 2026. https://www.who.int/data/nutrition/nlis/info/vitamin-a-deficiency",
  mpVitA: "Vitamin A – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/002400.htm",
  mpThiamin: "Thiamin – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/002401.htm",
  mpRiboflavin: "Riboflavin – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/002411.htm",
  mpNiacin: "Niacin – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/002409.htm",
  mpB6: "Vitamin B6 – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/002402.htm",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Vitamins (part 1) – general education only: no diagnosis, prescription, personalised diet or guaranteed results. Awaiting qualified review. */
export const LIFESTYLE_VITAMINS_1: SeedArticle<LifestyleCategorySlug>[] = [
  // ------------------------------------------------------------------ 1. Vitamin A
  {
    slug: "vitamin-a",
    category: "ls-vitamins",
    sort: 1,
    title: "Vitamin A",
    summary: "What vitamin A does for your eyes, skin and immune system, vegetarian and non-vegetarian food sources, how much is generally recommended, why too much can be harmful (especially in pregnancy), and when to ask a professional.",
    seoTitle: "Vitamin A: What It Does and Food Sources",
    seoDescription: "What vitamin A does, plant and animal food sources, general intake figures with context, risks of too much, pregnancy cautions and when to get advice.",
    facts: `Type: Fat-soluble vitamin (stored in the body)
Main food sources: Carrots, pumpkin, sweet potato, mango, papaya, spinach and other leafy greens, milk, curd, cheese, eggs, oily fish
Two forms: Retinol (animal foods) and beta-carotene (plant foods, which the body converts)`,
    body: `Vitamin A helps you see in dim light, keeps your skin and the linings of your body healthy, and helps your immune system work properly. A varied diet with colourful fruit and vegetables gives most people what they need.

## What it is

Vitamin A is a fat-soluble vitamin, which means your body can store it, mostly in the liver. Food provides it in two forms:

- **Retinol** (preformed vitamin A), found in animal foods such as milk, cheese, eggs, fish and liver
- **Beta-carotene** and similar plant pigments, found in orange, yellow and dark green vegetables and fruit, which your body converts into vitamin A as needed

## Why your body needs it

- Helping your eyes **see in dim light**
- Keeping **skin** and the linings of the nose, mouth and gut healthy
- Helping your **immune system** fight infection

[evidence:strong] Not getting enough vitamin A over time can cause night blindness and raise the risk of serious infections, especially in young children.

## Food sources

**Vegetarian sources**
- Carrots, pumpkin (kaddu), sweet potato (shakarkandi) and red capsicum
- Spinach (palak), methi, sarson ka saag, amaranth and other dark leafy greens
- Ripe mango, papaya and apricots
- Milk, curd (dahi), paneer and cheese

**Non-vegetarian sources**
- Eggs and oily fish such as salmon, sardines or mackerel
- Liver, which is a very rich source (see the cautions below)

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for adults aged 19 and over of:

- **900 µg a day** (as retinol equivalents) for men
- **700 µg a day** for women
- **800 µg a day** during pregnancy for women aged 19–50

Children, teenagers and breastfeeding women have their own figures on the same table, and ICMR-NIN sets values for India. These are guides for groups, not personal targets; individual needs vary.

## Signs linked with low levels

Difficulty seeing in low light (night blindness) is one of the first signs of vitamin A deficiency. The World Health Organization notes it is still a public health problem in parts of South-East Asia and Africa, mainly in young children and pregnant women. Poor night vision and frequent infections have many possible causes, so they need a professional check rather than guesswork.

## Risks of too much

Retinol can build up in the body. Too much over time may harm the liver and, according to the NHS, may weaken bones in later life. The NHMRC sets an upper level of **3,000 µg a day** of preformed vitamin A for adults. Beta-carotene from food does not cause vitamin A poisoning, though very large amounts can turn the skin slightly yellow.

!> **If you are pregnant or planning a pregnancy:** too much vitamin A can harm a developing baby. The NHS advises avoiding liver and liver products, cod liver oil and supplements containing vitamin A (retinol) during pregnancy unless a doctor advises otherwise. Talk to your doctor or midwife before taking any supplement.

## Getting enough from food

- Add a colourful vegetable to most meals, such as gajar-matar sabzi, pumpkin curry or palak dal.
- Enjoy seasonal mango or papaya as a snack.
- Cook leafy greens with a little oil or ghee; vitamin A is better absorbed with some fat.
- See [vegetables](/lifestyle-guidance/nutrition/vegetables) and [fruits](/lifestyle-guidance/nutrition/fruits) for more ideas.

## When professional assessment may be needed

See a doctor if you notice trouble seeing at night, very dry eyes or frequent infections. Ask before taking any supplement or fish liver oil, especially if you are pregnant, older, or have liver problems.

## Questions people ask

### Do carrots really help eyesight?

Carrots provide beta-carotene, which your body turns into vitamin A for night vision. Eating more than you need will not sharpen normal eyesight.

### Is it safe to eat liver?

Liver is very high in vitamin A. The NHS advises not eating it more than once a week, and avoiding it completely during pregnancy.`,
    references: refs(R.nrvVitA, R.nhsVitA, R.nhsPregVit, R.whoVitADef, R.mpVitA),
    related: ["vegetables", "fruits", "womens-health-and-lifestyle", "vitamin-d"],
  },

  // ------------------------------------------------------------------ 2. Vitamin B1 (thiamin)
  {
    slug: "vitamin-b1-thiamin",
    category: "ls-vitamins",
    sort: 2,
    title: "Vitamin B1 (thiamin)",
    summary: "What thiamin (vitamin B1) does for energy and nerves, everyday Indian foods that provide it, how much is generally recommended, why heavy drinking raises the risk of low levels, and when to ask a professional.",
    seoTitle: "Vitamin B1 (Thiamin): Role and Food Sources",
    seoDescription: "What thiamin does, wholegrain, pulse and nut sources, general intake figures with context, who is more at risk of low levels, and when to get advice.",
    facts: `Type: Water-soluble B vitamin (little is stored)
Main food sources: Whole wheat atta, brown or unpolished rice, millets, dal and other pulses, peas, nuts, seeds, eggs, fish, pork
Needed for: Turning food into energy, healthy nerves`,
    body: `Thiamin, also called vitamin B1, helps your body turn the food you eat into energy and keeps your nerves working well. Your body cannot store much of it, so it needs a regular supply from everyday foods.

## What it is

Thiamin is one of the water-soluble B vitamins. Any extra your body does not use leaves in the urine, so it is best to eat thiamin-containing foods regularly. It is found mainly in cereal foods, especially whole grains, and in pulses, nuts and seeds.

## Why your body needs it

- Helping your cells **release energy from carbohydrates**, which fuel the brain and nerves
- Keeping the **nervous system** healthy
- Supporting normal **muscle** contraction and nerve signals

## Food sources

**Vegetarian sources**
- Whole wheat atta (roti, chapati), whole grain breads and fortified breakfast cereals
- Brown or hand-pounded rice, millets such as bajra, jowar and ragi
- Dal, rajma, chana and other pulses; fresh or dried peas
- Nuts and seeds such as peanuts, sunflower and sesame seeds
- Some fruits, such as bananas and oranges

**Non-vegetarian sources**
- Eggs, fish such as trout and tuna, and pork

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for adults aged 19 and over of:

- **1.2 mg a day** for men
- **1.1 mg a day** for women
- **1.4 mg a day** during pregnancy and breastfeeding

Children and teenagers have their own figures on the same table, and ICMR-NIN sets values for India. These are guides for groups, not personal targets; needs vary, for example with very high activity levels.

## Signs linked with low levels

Early signs of low thiamin are vague and easy to miss. A lack of thiamin can lead to tiredness, weakness, confusion and nerve damage. Severe deficiency causes beriberi, which was once common where people ate mostly polished white rice, and can cause serious brain conditions called Wernicke's encephalopathy and Korsakoff syndrome.

[evidence:strong] Heavy alcohol use is a leading cause of thiamin deficiency, because alcohol needs thiamin to be processed and makes it harder to absorb from food.

These signs have many possible causes and need a professional check.

## Risks of too much

There are no known harmful effects from thiamin in food. The NHMRC has not been able to set an upper level. Not enough is known about the long-term effects of high-dose supplements.

i> Most people can get all the thiamin they need from a varied diet. Supplements are not a routine part of healthy eating; take one only if a doctor or dietitian has advised it.

## Getting enough from food

- Choose whole wheat atta, multigrain roti or millets over highly refined flour (maida) most of the time.
- Mix brown or unpolished rice with white rice, or rotate in millets like bajra or jowar.
- Include dal, chana or rajma at most main meals.
- See [whole grains](/lifestyle-guidance/nutrition/whole-grains) and [pulses and lentils](/lifestyle-guidance/nutrition/pulses-and-lentils) for more ideas.

## When professional assessment may be needed

See a doctor if you drink alcohol heavily, eat very little, or have a health condition that limits what you can eat or absorb, and you notice confusion, unsteady walking, numbness or ongoing weakness. Sudden confusion or unsteadiness in someone who drinks heavily needs urgent medical care: call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Questions people ask

### Does white rice have thiamin?

Some, but whole grain (brown or hand-pounded) rice provides more. Beriberi was once common in communities living mainly on polished white rice with little else. Eating rice with dal, vegetables and some whole grains through the week helps balance things out.

### Will extra thiamin give me more energy?

Thiamin helps release energy from food, but if you already get enough, extra will not make you feel more energetic.`,
    references: refs(R.nrvThiamin, R.nhsVitB, R.mpThiamin),
    related: ["whole-grains", "pulses-and-lentils", "alcohol-and-health", "vitamin-b2-riboflavin"],
  },

  // ------------------------------------------------------------------ 3. Vitamin B2 (riboflavin)
  {
    slug: "vitamin-b2-riboflavin",
    category: "ls-vitamins",
    sort: 3,
    title: "Vitamin B2 (riboflavin)",
    summary: "What riboflavin (vitamin B2) does for energy, skin and eyes, dairy and non-dairy food sources, how much is generally recommended, how to store foods so less is lost, and when to ask a professional.",
    seoTitle: "Vitamin B2 (Riboflavin): Role and Food Sources",
    seoDescription: "What riboflavin does, dairy, egg and plant food sources, general intake figures with context, signs linked with low levels, and when to get advice.",
    facts: `Type: Water-soluble B vitamin (little is stored)
Main food sources: Milk, curd, yoghurt, paneer, eggs, mushrooms, green leafy vegetables, pulses, nuts, fortified cereals
Good to know: Light can destroy riboflavin, so store milk away from direct sunlight`,
    body: `Riboflavin, also called vitamin B2, helps your body release energy from food and keeps your skin, eyes and nervous system healthy. Milk and milk products are among the main sources in many diets.

## What it is

Riboflavin is a water-soluble B vitamin. Your body cannot store much of it, and any extra leaves in the urine, so you need a regular supply from food. It works closely with other B vitamins: for example, your body needs riboflavin to activate [vitamin B6](/lifestyle-guidance/nutrition/vitamin-b6) and to make [niacin](/lifestyle-guidance/nutrition/vitamin-b3-niacin) from protein.

## Why your body needs it

- Helping release **energy** from carbohydrates, protein and fat
- Keeping **skin, eyes** and the **nervous system** healthy
- Helping to make **red blood cells**
- Supporting normal **growth**

## Food sources

**Vegetarian sources**
- Milk, curd (dahi), plain yoghurt, buttermilk (chaas) and paneer
- Mushrooms
- Green leafy vegetables such as palak and methi
- Dal, rajma, chana and other pulses
- Nuts such as almonds and peanuts
- Fortified breakfast cereals and breads

**Non-vegetarian sources**
- Eggs, lean meat, and organ meats such as liver and kidney

If you do not eat dairy, fortified cereals, pulses, nuts, mushrooms and leafy greens can help fill the gap. A dietitian can help you plan a vegan diet.

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for adults of:

- **1.3 mg a day** for men aged 19–70 (1.6 mg over 70)
- **1.1 mg a day** for women aged 19–70 (1.3 mg over 70)
- **1.4 mg a day** in pregnancy and **1.6 mg a day** when breastfeeding

Children and teenagers have their own figures on the same table, and ICMR-NIN sets values for India. These are guides for groups, not personal targets; individual needs vary.

## Signs linked with low levels

Low riboflavin is uncommon where milk, eggs and fortified foods are widely eaten. Severe deficiency can cause cracks and sores at the corners of the mouth, a sore throat and tongue, skin problems and anaemia. These signs have many possible causes and need a professional check.

## Risks of too much

There are no known harmful effects from riboflavin in food, and the NHMRC has not been able to set an upper level. Any extra your body does not need leaves in the urine. Not enough is known about long-term high-dose supplements.

[evidence:strong] People who eat a varied diet that includes dairy, eggs or a good mix of plant foods generally get enough riboflavin without supplements.

i> Light can break down riboflavin. Store milk in opaque containers or packets, away from direct sunlight.

## Getting enough from food

- Have curd, chaas or a glass of milk with a meal each day if you eat dairy.
- Add mushrooms to sabzi, pulao or omelettes.
- Include dal or chana at most main meals.
- See [dairy and alternatives](/lifestyle-guidance/nutrition/dairy-and-alternatives) and [eggs](/lifestyle-guidance/nutrition/eggs) for more ideas.

## When professional assessment may be needed

Talk to a doctor if you have ongoing cracks at the corners of your mouth, a sore tongue or unexplained tiredness, or if you avoid dairy and eggs, or have a condition that affects how you absorb food. Ask before starting any supplement.

## Questions people ask

### Does cooking or storage affect riboflavin?

Riboflavin is broken down by light. Foods like milk keep more of it when stored in opaque containers away from sunlight, rather than in clear containers left in the light.

### Can vegans get enough riboflavin?

Yes, with planning. Fortified cereals, mushrooms, pulses, nuts and leafy greens all help.`,
    references: refs(R.nrvRiboflavin, R.nhsVitB, R.mpRiboflavin),
    related: ["dairy-and-alternatives", "eggs", "vegan-diet", "vitamin-b1-thiamin"],
  },

  // ------------------------------------------------------------------ 4. Vitamin B3 (niacin)
  {
    slug: "vitamin-b3-niacin",
    category: "ls-vitamins",
    sort: 4,
    title: "Vitamin B3 (niacin)",
    summary: "What niacin (vitamin B3) does for energy, skin, nerves and digestion, vegetarian and non-vegetarian food sources, how much is generally recommended, why high-dose supplements can cause harm, and when to ask a professional.",
    seoTitle: "Vitamin B3 (Niacin): Role and Food Sources",
    seoDescription: "What niacin does, how protein helps your body make it, food sources, general intake figures with context, risks of high doses and when to get advice.",
    facts: `Type: Water-soluble B vitamin (little is stored)
Main food sources: Peanuts, pulses, whole wheat atta, rice, milk, eggs, fish, chicken, lean meat
Good to know: Your body can also make niacin from tryptophan, a building block of protein`,
    body: `Niacin, also called vitamin B3, helps your body turn food into energy and keeps your skin, nerves and digestive system working well. It is found in a wide range of foods, and your body can also make some from protein.

## What it is

Niacin is a water-soluble B vitamin. Your body cannot store much of it, so you need it regularly from food. Food contains two forms, nicotinic acid and nicotinamide. Your body can also make niacin from **tryptophan**, an amino acid found in protein foods, which is why intake is often measured in "niacin equivalents".

## Why your body needs it

- Helping turn food into **energy**
- Keeping **skin** healthy
- Supporting the **nervous system** and **digestive system**

## Food sources

**Vegetarian sources**
- Peanuts and peanut chutney
- Dal, chana, rajma and other legumes
- Whole wheat atta and other wheat flour, and rice
- Milk and curd (dahi), which also provide tryptophan
- Fortified breads and breakfast cereals

**Non-vegetarian sources**
- Chicken, fish, eggs and lean meat

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for adults aged 19 and over, measured as niacin equivalents, of:

- **16 mg a day** for men
- **14 mg a day** for women
- **18 mg a day** during pregnancy and **17 mg a day** when breastfeeding

Children and teenagers have their own figures on the same table, and ICMR-NIN sets values for India. These are guides for groups, not personal targets; individual needs vary.

## Signs linked with low levels

Severe niacin deficiency causes **pellagra**, sometimes described by the "three Ds": dermatitis (a rough, sunburn-like rash on skin exposed to the sun), diarrhoea and, in severe cases, confusion or dementia. Pellagra was historically seen in communities eating mostly maize (makki) with little else, because maize is low in available niacin and tryptophan. Pellagra largely disappeared in those places once maize flour began to be fortified with niacin.

These signs have many possible causes and need a professional check.

## Risks of too much

Niacin from ordinary food is not known to cause harm. High doses of nicotinic acid from supplements or fortified products can cause flushing (redness, warmth, itching or tingling of the skin), and taking high doses for a long time can damage the liver. The NHMRC sets an upper level of **35 mg a day** of nicotinic acid from fortified foods or supplements for adults.

!> High-dose niacin is sometimes prescribed by doctors for specific conditions and needs medical monitoring. Do not take niacin supplements on your own, and do not change any prescribed medicine without talking to your doctor.

[evidence:strong] A varied diet with enough protein generally provides the niacin most healthy people need.

## Getting enough from food

- Pair rotis or rice with dal, chana or rajma at most meals.
- If makki ki roti is a staple in winter, enjoy it alongside dal, sarson ka saag, curd or other protein foods rather than on its own.
- See [protein-rich foods](/lifestyle-guidance/meal-planning/protein-rich-foods) and [pulses and lentils](/lifestyle-guidance/nutrition/pulses-and-lentils) for more ideas.

## When professional assessment may be needed

See a doctor if you have a sunburn-like rash on sun-exposed skin together with diarrhoea or confusion, or if you eat a very limited diet. Speak to your doctor or pharmacist before taking any niacin supplement, especially if you have liver problems, diabetes or stomach ulcers.

## Questions people ask

### What is the "niacin flush"?

It is redness, warmth and tingling of the face, neck or chest that can follow a high dose of nicotinic acid. It does not happen with niacin from ordinary food.

### Is nicotinamide in skin creams the same thing?

Nicotinamide (also called niacinamide) is a form of vitamin B3. Its use in skin products is a different topic from getting enough niacin from food.`,
    references: refs(R.nrvNiacin, R.nhsVitB, R.mpNiacin),
    related: ["protein-rich-foods", "pulses-and-lentils", "nuts-and-seeds", "vitamin-b6"],
  },

  // ------------------------------------------------------------------ 5. Vitamin B6
  {
    slug: "vitamin-b6",
    category: "ls-vitamins",
    sort: 5,
    title: "Vitamin B6",
    summary: "What vitamin B6 does for energy, blood, nerves and immunity, vegetarian and non-vegetarian food sources, how much is generally recommended, why too much from supplements can damage nerves, and when to ask a professional.",
    seoTitle: "Vitamin B6: Role, Food Sources and Safety",
    seoDescription: "What vitamin B6 does, food sources such as chickpeas, peanuts and bananas, general intake figures, nerve risks of high doses and when to get advice.",
    facts: `Type: Water-soluble B vitamin
Main food sources: Chickpeas (chana), soya, peanuts, oats, whole grains, bananas, milk, chicken, fish
Good to know: Too much from supplements over time can damage nerves`,
    body: `Vitamin B6, also called pyridoxine, helps your body use the energy in protein and carbohydrates, make red blood cells, and keep nerves and the immune system working well. It is found in a wide variety of foods, so most people who eat a varied diet get enough.

## What it is

Vitamin B6 is a water-soluble B vitamin. It is found in many plant and animal foods, and the bacteria that live naturally in your bowel can also make some. The more protein you eat, the more vitamin B6 your body uses to process it.

## Why your body needs it

- Helping your body use and store **energy from protein and carbohydrates**
- Helping make **haemoglobin**, the part of red blood cells that carries oxygen
- Supporting normal **nerve** function
- Helping the **immune system** make antibodies
- Helping keep **blood sugar** within its normal range

## Food sources

**Vegetarian sources**
- Chickpeas (kabuli chana and kala chana), soya beans and other legumes
- Peanuts and other nuts
- Oats, wheatgerm and whole grains such as whole wheat atta
- Bananas
- Milk and fortified breakfast cereals

**Non-vegetarian sources**
- Chicken, fish such as tuna and salmon, and pork

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for adults of:

- **1.3 mg a day** for men and women aged 19–50
- **1.7 mg a day** for men over 50 and **1.5 mg a day** for women over 50
- **1.9 mg a day** in pregnancy and **2.0 mg a day** when breastfeeding

Children and teenagers have their own figures on the same table, and ICMR-NIN sets values for India. These are guides for groups, not personal targets; individual needs vary.

## Signs linked with low levels

Clinical vitamin B6 deficiency is rare. When it does occur it can cause a type of anaemia, a sore tongue and mouth, skin rashes, confusion, low mood or irritability, and numbness or tingling in the hands and feet. These signs have many possible causes and need a professional check.

## Risks of too much

Vitamin B6 from food is not known to cause harm. Taking large amounts as supplements, especially for months or years, can damage nerves (peripheral neuropathy). This can cause loss of feeling, numbness or tingling in the arms and legs, or trouble coordinating movement. It often improves after the supplement is stopped, but in some cases the damage can be permanent. The NHMRC sets an upper level of **50 mg a day** for adults.

!> Do not take vitamin B6 supplements unless a doctor has advised it. If you use any supplement, check the label for vitamin B6, remember that amounts from more than one product add up, and tell your doctor or pharmacist about everything you take. If you notice numbness or tingling while taking a supplement, see a doctor promptly.

[evidence:strong] Nerve damage has been reported in people taking high-dose vitamin B6 supplements over long periods.

## Getting enough from food

- Add chana, rajma or soya chunks to sabzi, pulao or salads a few times a week.
- Have oats or dalia for breakfast with milk and a sliced banana.
- See [plant proteins](/lifestyle-guidance/nutrition/plant-proteins) and [protein-rich foods](/lifestyle-guidance/meal-planning/protein-rich-foods) for more ideas.

## When professional assessment may be needed

See a doctor if you have ongoing numbness, tingling or burning in your hands or feet, especially if you take any vitamin or energy supplement. Ask a doctor before taking vitamin B6 for any reason, including during pregnancy, so they can advise on a safe amount.

## Questions people ask

### Can I get too much vitamin B6 from food?

No harm has been linked with vitamin B6 from ordinary food. The problems come from high-dose supplements.

### Do vegetarians get enough vitamin B6?

Usually, yes. Chickpeas, soya, peanuts, whole grains, bananas and milk are all good vegetarian sources.`,
    references: refs(R.nrvB6, R.nhsVitB, R.mpB6),
    related: ["plant-proteins", "protein-rich-foods", "vitamin-b3-niacin", "vegetarian-diet"],
  },
];
