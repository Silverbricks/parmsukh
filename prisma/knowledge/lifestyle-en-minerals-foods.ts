// Lifestyle Guidance – English seed content: minerals (ls-minerals) and the food library (ls-food-library).
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).
// Intake figures are quoted only from the NHMRC Nutrient Reference Values pages cited with them.

import type { SeedArticle, LifestyleCategorySlug } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nrvCalcium: "Calcium – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/calcium",
  nrvIron: "Iron – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/iron",
  nrvMagnesium: "Magnesium – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/magnesium",
  nrvZinc: "Zinc – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/zinc",
  nrvPotassium: "Potassium – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/potassium",
  nrvIodine: "Iodine – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/iodine",
  nrvSelenium: "Selenium – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/selenium",

  nhsCalcium: "Vitamins and minerals: Calcium – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamins-and-minerals/calcium/",
  nhsIron: "Vitamins and minerals: Iron – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamins-and-minerals/iron/",
  nhsIodine: "Vitamins and minerals: Iodine – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamins-and-minerals/iodine/",
  nhsOthers: "Vitamins and minerals: Others – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamins-and-minerals/others/",
  hdCalcium: "Calcium – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/calcium",
  hdIronDef: "Iron deficiency – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/iron-deficiency",
  hdMagnesium: "Magnesium – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/magnesium",
  hdZinc: "Zinc – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/zinc",
  hdPotassium: "Potassium – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/potassium",
  hdIodine: "Iodine and your health – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/iodine",
  bhcCalcium: "Calcium – Better Health Channel (Victoria State Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/calcium",
  bhcIodine: "Iodine – Better Health Channel (Victoria State Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/iodine",
  mpCalcium: "Calcium – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/calcium.html",
  mpIron: "Iron – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/iron.html",
  mpPotassium: "Potassium – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/potassium.html",
  whoAnaemia: "Anaemia – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/anaemia",
  whoSodium: "Sodium reduction – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/sodium-reduction",
  amb: "Anemia Mukt Bharat – Ministry of Health and Family Welfare, Government of India, accessed 2026. https://www.anemiamuktbharat.info/",
  fsanzIodine: "Iodine fortification – Food Standards Australia New Zealand, accessed 2026. https://www.foodstandards.gov.au/consumer/food-fortification/iodine-fortification",

  whoDiet: "Healthy diet – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
  whoFoodSafety: "Food safety – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/food-safety",
  whoToxins: "Natural toxins in food – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/natural-toxins-in-food",
  whoMycotoxins: "Mycotoxins – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/mycotoxins",
  whoTransFat: "Trans fat – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/trans-fat",
  efhFruit: "Fruit – Eat for Health, Australian Dietary Guidelines (NHMRC), accessed 2026. https://www.eatforhealth.gov.au/food-essentials/five-food-groups/fruit",
  efhVeg: "Vegetables and legumes/beans – Eat for Health, Australian Dietary Guidelines (NHMRC), accessed 2026. https://www.eatforhealth.gov.au/food-essentials/five-food-groups/vegetables-and-legumes-beans",
  efhGrain: "Grain (cereal) foods, mostly wholegrain and/or high cereal fibre – Eat for Health (NHMRC), accessed 2026. https://www.eatforhealth.gov.au/food-essentials/five-food-groups/grain-cereal-foods-mostly-wholegrain-and-or-high-cereal-fibre",
  efhProtein: "Lean meats and poultry, fish, eggs, tofu, nuts and seeds and legumes/beans – Eat for Health (NHMRC), accessed 2026. https://www.eatforhealth.gov.au/food-essentials/five-food-groups/lean-meat-and-poultry-fish-eggs-tofu-nuts-and-seeds-and",
  efhDairy: "Milk, yoghurt, cheese and/or alternatives – Eat for Health (NHMRC), accessed 2026. https://www.eatforhealth.gov.au/food-essentials/five-food-groups/milk-yoghurt-cheese-andor-their-alternatives-mostly-reduced-fat",
  efhFat: "Fat – Eat for Health, Australian Dietary Guidelines (NHMRC), accessed 2026. https://www.eatforhealth.gov.au/food-essentials/fat-salt-sugars-and-alcohol/fat",
  efhSalt: "Salt – Eat for Health, Australian Dietary Guidelines (NHMRC), accessed 2026. https://www.eatforhealth.gov.au/food-essentials/fat-salt-sugars-and-alcohol/salt",
  nhs5aDay: "Why 5 A Day? – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/5-a-day/why-5-a-day/",
  nhsStarchy: "Starchy foods and carbohydrates – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/starchy-foods-and-carbohydrates/",
  nhsDairy: "Milk and dairy products – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/milk-and-dairy-nutrition/",
  nhsFish: "Fish and shellfish – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/fish-and-shellfish-nutrition/",
  nhsMeat: "Meat in your diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/meat-nutrition/",
  nhsFats: "Fat: the facts – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/different-fats-nutrition/",
  nhsVegetarian: "The vegetarian diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegetarian-diet/",
  nhsVegan: "The vegan diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegan-diet/",
  nhsFoodAllergy: "Food allergy – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/food-allergy/",
  hdFoodAllergy: "Food allergies – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/allergies/food-allergies",
  hdFoodSafety: "Food safety – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/food-safety",
  fsanzAllergens: "Food allergies – Food Standards Australia New Zealand, accessed 2026. https://www.foodstandards.gov.au/consumer/foodallergies/allergies",
  fsanzBasics: "Food safety basics – Food Standards Australia New Zealand, accessed 2026. https://www.foodstandards.gov.au/consumer/prevention-of-foodborne-illness/food-safety-basics",
  fsanzEggs: "Salmonella Enteritidis linked to eggs – Food Standards Australia New Zealand, accessed 2026. https://www.foodstandards.gov.au/consumer/prevention-of-foodborne-illness/Salmonella-Enteritidis-linked-to-eggs",
  fsanzMercury: "Mercury in fish – Food Standards Australia New Zealand, accessed 2026. https://www.foodstandards.gov.au/consumer/chemicals/mercury",
  fsanzMilkAlt: "Plant-based milk alternatives – Food Standards Australia New Zealand, accessed 2026. https://www.foodstandards.gov.au/consumer/nutrition/milkaltern",
  bhcNuts: "Nuts and seeds – Better Health Channel (Victoria State Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/nuts-and-seeds",
  bhcFruitVeg: "Fruit and vegetables – Better Health Channel (Victoria State Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/fruit-and-vegetables",
  bhcFat: "Dietary fat – Better Health Channel (Victoria State Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/dietary-fat",
  bhcFish: "Fish – Better Health Channel (Victoria State Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/fish",
  bhcMeat: "Meat and poultry – Better Health Channel (Victoria State Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/meat-and-poultry",
  bhcVeg: "Vegetarian and vegan eating – Better Health Channel (Victoria State Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/vegetarian-and-vegan-eating",
};
const refs = (...lines: string[]) => lines.join("\n");
const NIN = "Dietary Guidelines for Indians – ICMR-National Institute of Nutrition, 2024. https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf";

/** Minerals – general education only: no diagnosis, prescription, personalised diet or guaranteed results. Awaiting qualified review. */
export const LIFESTYLE_MINERALS: SeedArticle<LifestyleCategorySlug>[] = [
  // ------------------------------------------------------------------ 1. Calcium
  {
    slug: "calcium",
    category: "ls-minerals",
    sort: 1,
    title: "Calcium",
    summary: "What calcium does for your bones, teeth, muscles and nerves, everyday foods that provide it (including non-dairy options), how much is generally recommended, and when to ask a professional.",
    seoTitle: "Calcium: Why You Need It and Food Sources",
    seoDescription: "What calcium does, dairy and non-dairy food sources, general intake figures with context, risks of too much, and when professional advice may help.",
    facts: `Type: Mineral
Main food sources: Milk, curd (dahi), yoghurt, paneer, cheese, calcium-set tofu, ragi, sesame seeds, leafy greens
Works with: Vitamin D, protein, magnesium`,
    body: `Calcium is the most plentiful mineral in your body. Almost all of it is stored in your bones and teeth. Getting enough from food throughout life helps keep bones strong as you get older.

## What it is

Calcium is a mineral your body cannot make, so it has to come from food and drinks. Your body keeps a small, steady amount in your blood. If you do not eat enough over time, your body draws on the calcium stored in your bones to keep that blood level steady.

## Why your body needs it

- Building and keeping strong **bones and teeth**
- Helping **muscles** contract, including your heart muscle
- Helping **nerves** send messages
- Helping **blood clot** normally

Your body needs [vitamin D](/lifestyle-guidance/nutrition/vitamin-d) to absorb calcium well.

[evidence:strong] Enough calcium and vitamin D across life, together with regular weight-bearing activity, supports bone health.

## Food sources

- Milk, curd (dahi), yoghurt, lassi, buttermilk (chaas), paneer and cheese
- Calcium-set tofu and calcium-fortified plant milks
- Ragi (finger millet) and sesame seeds (til)
- Leafy greens such as methi, kale and broccoli
- Fish eaten with their soft bones, such as tinned salmon or sardines
- Almonds and some pulses, in smaller amounts

## How much is generally recommended

Needs change with age, sex and life stage. The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for adults of:

- **1,000 mg a day** for men aged 19–70 and women aged 19–50
- **1,300 mg a day** for women over 50 and men over 70

Teenagers, and pregnant and breastfeeding women, have their own figures on the same official table. India has its own recommended values from ICMR-NIN. These are guides for groups of healthy people, not personal targets, and individual needs vary. A dietitian can help you work out what fits you.

## Signs linked with low levels

Low calcium intake over many years can contribute to weaker bones (osteoporosis), which often causes no symptoms until a bone breaks. A low level of calcium in the blood is different: it usually comes from a medical condition rather than diet, and can cause muscle cramps or tingling. These signs have many possible causes, so they need a professional assessment rather than guesswork.

## Risks of too much

Too much calcium, usually from supplements rather than food, can cause constipation and may raise the chance of kidney stones in some people. The NHMRC sets an upper level of 2,500 mg a day for adults, counting all sources.

!> Supplements are not a routine part of healthy eating. Only take a calcium supplement if a doctor, dietitian or pharmacist who knows your health and medicines has advised it, and follow their advice on how much and for how long.

## Getting enough from food

- Include a dairy food or a calcium-rich alternative with most meals, such as curd with your roti and dal.
- If you do not drink dairy milk, choose plant milks labelled "calcium-fortified".
- Add ragi roti or ragi porridge to your week.
- Sprinkle sesame seeds on salads, sabzi or chutneys.
- See [dairy and alternatives](/lifestyle-guidance/nutrition/dairy-and-alternatives) for more ideas.

## When professional assessment may be needed

Talk to a doctor if you have broken a bone in a minor fall, have a family history of osteoporosis, went through early menopause, avoid both dairy and its alternatives, or take long-term medicines that can affect bones. A doctor can decide whether a bone density scan or blood test is needed.

## Questions people ask

### Can I get enough calcium without dairy?

Many people do. Calcium-set tofu, fortified plant milks, ragi, sesame and leafy greens all help, but it takes some planning.

### Does tea or coffee stop calcium working?

Large amounts of caffeine may slightly reduce how much calcium you absorb. Moderate amounts are unlikely to matter much in a varied diet.`,
    references: refs(R.nrvCalcium, R.hdCalcium, R.nhsCalcium, R.bhcCalcium),
    related: ["vitamin-d", "dairy-and-alternatives", "magnesium", "protein-rich-foods"],
  },

  // ------------------------------------------------------------------ 2. Iron
  {
    slug: "iron",
    category: "ls-minerals",
    sort: 2,
    title: "Iron",
    summary: "Why your body needs iron, the difference between iron from animal and plant foods, how much is generally recommended, and why tiredness or paleness needs a blood test rather than self-treatment with iron tablets.",
    seoTitle: "Iron: Food Sources, Needs and Anaemia Basics",
    seoDescription: "What iron does, vegetarian and non-vegetarian food sources, how to absorb more from meals, general intake figures, and why anaemia needs a blood test.",
    facts: `Type: Mineral
Main food sources: Pulses, chana, rajma, leafy greens, bajra, ragi, whole grains, eggs, meat, fish, poultry
Works with: Vitamin C (helps absorption), vitamin B12, folate`,
    body: `Iron helps your blood carry oxygen around your body. Low iron is one of the most common nutrition problems in the world, and anaemia remains a public health issue in India, especially for women and children.

## What it is

Iron is a mineral found in two forms in food:

- **Haem iron**, in meat, poultry and fish, which the body absorbs fairly easily
- **Non-haem iron**, in plant foods and eggs, which the body absorbs less easily

## Why your body needs it

- Making **haemoglobin**, the part of red blood cells that carries oxygen
- Supporting energy, concentration and the immune system
- Normal growth and brain development in children
- A healthy pregnancy

## Food sources

- Pulses and legumes: chana, rajma, lobia, moong, masoor and soya
- Leafy greens such as palak, methi and bathua
- Millets such as bajra and ragi, and whole grains
- Nuts, seeds and dried fruit
- Eggs, meat, chicken and fish

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for adults of:

- **8 mg a day** for men aged 19 and over, and women over 50
- **18 mg a day** for women aged 19–50 (needs are higher because of periods)
- **27 mg a day** during pregnancy

The same table notes that people who eat a vegetarian diet may need about 80% more, because plant iron is absorbed less well. India's ICMR-NIN sets its own values. These are guides for groups of healthy people, and individual needs vary.

## Signs linked with low levels

Low iron can lead to iron-deficiency anaemia. Signs linked with it include tiredness, weakness, pale skin, shortness of breath, headaches and getting sick more often. But all of these have many other possible causes.

[evidence:strong] Anaemia mainly affects young children, adolescent girls, women who menstruate, and pregnant and postpartum women.

!> Only a blood test can show whether you have anaemia or low iron, and what is causing it. Do not treat yourself with iron tablets "just in case". Supplements are only for when a doctor, dietitian or pharmacist has advised them, at the amount they set.

## Risks of too much

Too much iron from supplements can cause stomach upset, constipation and nausea. Large amounts are poisonous, and iron tablets are a common cause of accidental poisoning in young children, so keep them locked away. Some people have a genetic condition that makes them store too much iron. The NHMRC upper level for adults is 45 mg a day.

## Getting enough from food

- Eat vitamin C-rich foods with iron-rich meals: amla, guava, oranges, lemon on dal, tomato or capsicum.
- Have tea and coffee between meals rather than with them, as they reduce iron absorption.
- Use fermented and sprouted foods, such as idli, dosa, dhokla and sprouts.
- If you eat meat or fish, even small amounts help your body absorb plant iron.

## When professional assessment may be needed

See a doctor if you feel tired or breathless for weeks, have heavy periods, are pregnant or planning pregnancy, follow a vegetarian or vegan diet and feel unwell, or notice blood in your stools. In India, the government's Anaemia Mukt Bharat programme provides testing and care through health centres.

## Questions people ask

### Does cooking in an iron kadai help?

It may add a little iron to food, but it is not a reliable way to correct low iron. Get tested if you are worried.

### Is jaggery a good source of iron?

Jaggery contains some iron, but it is mostly sugar. Pulses, greens and millets are better everyday choices.`,
    references: refs(R.nrvIron, R.whoAnaemia, R.hdIronDef, R.amb, NIN),
    related: ["vitamin-c", "vitamin-b12", "pulses-and-lentils", "womens-health-and-lifestyle"],
  },

  // ------------------------------------------------------------------ 3. Magnesium
  {
    slug: "magnesium",
    category: "ls-minerals",
    sort: 3,
    title: "Magnesium",
    summary: "What magnesium does for your muscles, nerves, bones and energy, everyday foods rich in it, how much is generally recommended, and why supplements need professional advice.",
    seoTitle: "Magnesium: What It Does and Food Sources",
    seoDescription: "What magnesium does, whole grains, nuts, seeds, pulses and greens as food sources, general intake figures, risks of too much and when to get advice.",
    facts: `Type: Mineral
Main food sources: Whole grains, millets, nuts, seeds, pulses, leafy greens, bananas
Works with: Calcium, potassium, vitamin D`,
    body: `Magnesium is a mineral that takes part in hundreds of processes in your body, from making energy to keeping your heartbeat steady. Most people who eat plenty of whole plant foods get a good amount.

## What it is

Magnesium is a mineral stored mostly in your bones, with the rest in muscles and other soft tissues. Your kidneys help keep the level in your blood steady.

## Why your body needs it

- Turning food into **energy**
- Normal **muscle and nerve** function
- Keeping a steady **heart rhythm**
- Building **bones**, together with calcium and vitamin D
- Helping control **blood sugar** and blood pressure

## Food sources

- Whole grains and millets: whole wheat atta, brown rice, oats, bajra, jowar and ragi
- Nuts and seeds: almonds, cashews, peanuts, pumpkin seeds and flaxseeds
- Pulses: rajma, chana, moong and soya
- Leafy greens such as palak
- Bananas, avocado, curd and dark chocolate, in smaller amounts

Refining grains (white rice, maida) removes much of their magnesium, which is one reason [whole grains](/lifestyle-guidance/nutrition/whole-grains) are worth choosing.

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for adults of:

- **400 mg a day** for men aged 19–30, and **420 mg** for men over 30
- **310 mg a day** for women aged 19–30, and **320 mg** for women over 30

Children, teenagers and pregnant women have their own figures. India's ICMR-NIN sets its own values. These are guides for groups of healthy people, and individual needs vary.

## Signs linked with low levels

Low magnesium from diet alone is uncommon in healthy people. It is more often linked with long-term diarrhoea or vomiting, heavy alcohol use, poorly controlled diabetes, older age, or some medicines. Signs linked with low levels include loss of appetite, nausea, tiredness and weakness, and later muscle cramps or an irregular heartbeat. These signs have many causes, so they need a professional assessment.

## Risks of too much

Magnesium from food is not a concern for healthy people, because the kidneys remove the extra. Supplements and some laxatives and antacids are different: too much can cause diarrhoea, nausea and stomach cramps. The NHMRC sets an upper level of 350 mg a day for adults from supplements only. People with kidney disease can build up dangerous levels.

!> Supplements are not a routine part of healthy eating. Only take a magnesium supplement if a doctor, dietitian or pharmacist who knows your health and medicines has advised it. Long-term use of some medicines can also affect magnesium levels, so tell your doctor about any supplement you take.

## Getting enough from food

- Swap some white rice or maida for whole grains or millets.
- Keep a small handful of unsalted nuts or seeds for snacks.
- Include a pulse dish, such as dal, chana or rajma, most days.
- Add greens to dal, paratha stuffing or sabzi.

[evidence:moderate] Eating patterns rich in whole grains, pulses, nuts and vegetables, which provide magnesium, are linked with better heart health.

## When professional assessment may be needed

Talk to a doctor if you have ongoing muscle cramps, an irregular heartbeat, long-term digestive problems, kidney disease, or take medicines such as diuretics or acid-reducing tablets for a long time.

## Questions people ask

### Will magnesium help me sleep?

Evidence that magnesium supplements improve sleep in healthy people is limited. Good [sleep habits](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene) are a better place to start.

### Are muscle cramps always caused by low magnesium?

No. Cramps have many causes, including dehydration, overuse and some medicines. Ask a doctor if they are frequent.`,
    references: refs(R.nrvMagnesium, R.hdMagnesium, R.nhsOthers),
    related: ["calcium", "potassium", "whole-grains", "nuts-and-seeds"],
  },

  // ------------------------------------------------------------------ 4. Zinc
  {
    slug: "zinc",
    category: "ls-minerals",
    sort: 4,
    title: "Zinc",
    summary: "What zinc does for growth, healing, taste and the immune system, vegetarian and non-vegetarian food sources, how much is generally recommended, and the risks of taking too much.",
    seoTitle: "Zinc: What It Does and Where to Find It",
    seoDescription: "What zinc does, food sources for vegetarians and meat-eaters, general intake figures with context, risks of too much and when professional advice helps.",
    facts: `Type: Mineral
Main food sources: Pulses, whole grains, nuts, seeds, dairy, eggs, meat, poultry, seafood
Works with: Protein, vitamin A, copper (too much zinc can lower copper)`,
    body: `Zinc is a trace mineral, which means your body needs only small amounts. Those small amounts matter for growth, healing and fighting infection.

## What it is

Zinc is a mineral found in cells throughout your body. Your body does not store much of it, so you need a regular supply from food.

## Why your body needs it

- Supporting the **immune system**
- **Wound healing** and making new cells
- Normal **growth** in children and during pregnancy
- Your senses of **taste and smell**
- Helping many enzymes do their jobs

## Food sources

- Pulses and legumes: chana, rajma, moong and soya
- Whole grains and millets
- Nuts and seeds, especially pumpkin seeds, sesame and cashews
- Milk, curd, paneer and cheese
- Eggs
- Meat, chicken and shellfish

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for adults aged 19 and over of:

- **14 mg a day** for men
- **8 mg a day** for women

Children, teenagers, and pregnant and breastfeeding women have their own figures. The same source notes that people eating a vegetarian diet, especially one based mostly on grains and legumes, may need up to 50% more, because substances in these foods (phytates) reduce absorption. India's ICMR-NIN sets its own values. These are guides for groups of healthy people, and needs vary.

## Signs linked with low levels

Signs linked with low zinc include slow growth in children, poor appetite, slow wound healing, more frequent infections, hair loss, and changes in taste or smell. Each of these has many other possible causes. Only a health professional can assess whether zinc is involved.

## Risks of too much

Zinc in food is not known to cause harm. Too much from supplements can cause nausea, vomiting and stomach cramps, and over time can lower copper levels and affect the immune system. The NHMRC upper level for adults is 40 mg a day.

!> Supplements are not a routine part of healthy eating. Only take a zinc supplement, including high-dose lozenges, if a doctor, dietitian or pharmacist who knows your health and medicines has advised it.

## Getting enough from food

- Soak, sprout or ferment pulses and grains: this reduces phytates and may help absorption. Think sprouted moong, idli and dosa.
- Include dairy, eggs or a pulse dish at each main meal.
- Add a spoonful of seeds to breakfast or salads.
- If you eat meat or seafood, modest portions add well-absorbed zinc.

[evidence:moderate] Soaking, sprouting and fermenting grains and legumes reduce phytates, which can improve how much zinc the body absorbs.

## When professional assessment may be needed

Talk to a doctor if a child is not growing as expected, wounds are slow to heal, you have long-term diarrhoea or a gut condition, or you follow a restricted diet and feel unwell. Older adults and people with heavy alcohol use may also be at higher risk.

## Questions people ask

### Should I take zinc every day just in case?

No. Most people can get all the zinc they need from a varied diet. High doses of zinc reduce how much copper your body absorbs, which can lead to anaemia and weaker bones.

### Can vegetarians get enough zinc?

Yes, with planning. Choose a variety of pulses, whole grains, nuts, seeds and dairy, and use soaking, sprouting and fermenting.`,
    references: refs(R.nrvZinc, R.hdZinc, R.nhsOthers),
    related: ["iron", "pulses-and-lentils", "nuts-and-seeds", "vegetarian-diet"],
  },

  // ------------------------------------------------------------------ 5. Potassium
  {
    slug: "potassium",
    category: "ls-minerals",
    sort: 5,
    title: "Potassium",
    summary: "What potassium does for your heart, muscles and blood pressure, everyday foods rich in it, how much is generally recommended, and why people with kidney disease or on some blood-pressure medicines must follow their doctor's advice.",
    seoTitle: "Potassium: Heart, Muscles and Food Sources",
    seoDescription: "What potassium does, fruit, vegetable and pulse sources, general intake figures, and why people with kidney disease must follow their doctor's advice.",
    facts: `Type: Mineral
Main food sources: Fruit, vegetables, pulses, potatoes, curd, milk, nuts
Works with: Sodium (balances it), magnesium`,
    body: `Potassium helps your heart beat steadily and your muscles and nerves work. Eating plenty of fruit, vegetables and pulses is the main way most people get enough.

## What it is

Potassium is a mineral and an electrolyte, which means it carries a tiny electrical charge in your body fluids. Your kidneys control how much stays in your blood and remove the extra in urine.

## Why your body needs it

- Keeping a normal **heartbeat**
- Helping **muscles and nerves** work
- Balancing **fluids** in your body
- Helping to balance the effect of sodium (salt) on **blood pressure**

## Food sources

- Fruit: bananas, oranges, mosambi, papaya, mangoes, melons and dried fruit
- Vegetables: tomatoes, leafy greens, pumpkin, sweet potato and potatoes
- Pulses: rajma, chana, moong and masoor
- Curd, milk and buttermilk
- Nuts and seeds
- Coconut water

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set an Adequate Intake for adults aged 19 and over of:

- **3,800 mg a day** for men
- **2,800 mg a day** for women

These figures are for healthy people. They do **not** apply to people with kidney disease or those taking some medicines, whose needs can be very different. India's ICMR-NIN sets its own values.

!> If you have kidney disease, or take some blood-pressure, heart or diuretic ("water") medicines, potassium can build up to dangerous levels. Follow your doctor's or dietitian's advice on potassium-rich foods, and do not use potassium-based salt substitutes unless your doctor says they are safe for you.

!> Supplements are not a routine part of healthy eating. Only take a potassium supplement if your doctor has prescribed it, and follow their advice on how much and for how long.

## Signs linked with low levels

Low blood potassium is rarely caused by diet alone. It is more often linked with vomiting, diarrhoea or some medicines. Signs can include weakness, muscle cramps, constipation, tiredness and an irregular heartbeat. These signs have many causes and need a professional assessment and blood test.

## Risks of too much

Healthy kidneys remove extra potassium from food, so no upper level is set for dietary potassium. High blood potassium is usually linked with kidney problems or medicines, and can cause dangerous heart rhythm changes. Supplements should be taken only under medical supervision.

E> Sudden chest pain, a very irregular or racing heartbeat, fainting or sudden severe weakness need urgent care: call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Getting enough from food

- Aim for vegetables and fruit at most meals and snacks.
- Include dal, chana or rajma regularly.
- Choose fresh foods over processed foods: they tend to be higher in potassium and lower in salt.
- Read more about [reducing salt](/lifestyle-guidance/special-topics/reducing-salt).

[evidence:strong] Eating patterns rich in vegetables, fruit and pulses, with less salt, help keep blood pressure healthy for most people.

## When professional assessment may be needed

See a doctor if you have kidney disease, take blood-pressure or heart medicines, have prolonged vomiting or diarrhoea, or notice ongoing weakness or palpitations.

## Questions people ask

### Should I eat lots of bananas?

Bananas are one good source, but a variety of fruit, vegetables and pulses is better than relying on one food.

### Are low-sodium salts safe for everyone?

No. Many contain potassium. They can suit some people but may be unsafe with kidney disease or some medicines. Ask your doctor first.`,
    references: refs(R.nrvPotassium, R.hdPotassium, R.mpPotassium, R.whoSodium),
    related: ["reducing-salt", "heart-healthy-eating", "fruits", "vegetables"],
  },

  // ------------------------------------------------------------------ 6. Iodine
  {
    slug: "iodine",
    category: "ls-minerals",
    sort: 6,
    title: "Iodine",
    summary: "Why your thyroid needs iodine, how iodised salt helps protect people in India and elsewhere, how to balance iodised salt with eating less salt overall, and how much is generally recommended.",
    seoTitle: "Iodine: Thyroid Health and Iodised Salt",
    seoDescription: "What iodine does, food sources, why iodised salt matters in India, how to use less salt while keeping it iodised, and when to get professional advice.",
    facts: `Type: Mineral
Main food sources: Iodised salt, seafood, seaweed, milk, curd, eggs, bread made with iodised salt
Works with: Selenium (thyroid health)`,
    body: `Iodine is needed in small amounts to make thyroid hormones, which control how your body uses energy. It is especially important for a baby's brain development during pregnancy and early childhood.

## What it is

Iodine is a trace mineral. The amount in plant foods depends on the soil they grow in, and many regions, including parts of India, have soils low in iodine. That is why many countries add iodine to salt.

## Why your body needs it

- Making **thyroid hormones**, which control metabolism
- Normal **growth and brain development** in babies and children
- A healthy **pregnancy**

## Food sources

- **Iodised salt**: India's dietary guidelines (ICMR-NIN) advise using iodised salt
- Seafood and seaweed
- Milk, curd and eggs
- Bread made with iodised salt (required in Australia and New Zealand)

Plant milks usually contain little iodine unless they are fortified.

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake of:

- **150 micrograms a day** for adults aged 19 and over
- **220 micrograms a day** during pregnancy

Breastfeeding women need more again, and children have lower figures on the same table. India's ICMR-NIN sets its own values. These are guides for groups of healthy people.

## Balancing iodised salt and eating less salt

Too much salt raises blood pressure, but salt is also how most people get iodine. The answer is not to stop using iodised salt. It is to **use less salt overall, and make sure the salt you use is iodised**.

[evidence:strong] WHO advises that all salt eaten should be iodised, and that cutting salt and iodising salt work well together.

- Use iodised salt at home, but use less of it, adding flavour with lemon, herbs and spices.
- Rock salt (sendha namak), sea salt and pink salt are usually not iodised. Check the label.
- Eat fewer salty packaged snacks, pickles and papads.

See [reducing salt](/lifestyle-guidance/special-topics/reducing-salt) for practical tips.

## Signs linked with low levels

Low iodine can lead to a swelling in the neck (goitre) and an underactive thyroid, with signs such as tiredness, weight changes and feeling cold. In pregnancy, low iodine can affect the baby's brain development. These signs have many causes, so they need a professional assessment, often with a blood test.

## Risks of too much

Too much iodine, usually from supplements or large amounts of seaweed, can also upset the thyroid. The NHMRC upper level for adults is 1,100 micrograms a day.

!> Supplements are not a routine part of healthy eating. Some health services advise iodine supplements around pregnancy, but take one only if your doctor or midwife has advised it. People with thyroid conditions should not change their iodine intake without medical advice.

## Getting enough from food

- Buy salt labelled "iodised" and store it in a closed container away from heat and damp.
- Include milk, curd or eggs if you eat them.
- If you eat seafood, include it in your week.

## When professional assessment may be needed

Talk to a doctor if you notice a swelling in your neck, are pregnant or planning pregnancy, have a thyroid condition, or follow a vegan diet without iodised salt.

## Questions people ask

### Is rock salt healthier than iodised salt?

Not for iodine. Rock salt is usually not iodised, and it is still salt. Iodised salt, used sparingly, is the better everyday choice.

### If I am cutting down on salt, will I get too little iodine?

Using less salt is good for blood pressure. Keep the smaller amount you do use iodised, and include other iodine sources such as milk, curd, eggs or seafood if you eat them.`,
    references: refs(R.nrvIodine, R.whoSodium, R.hdIodine, R.nhsIodine, NIN),
    related: ["reducing-salt", "selenium", "fish-and-seafood", "womens-health-and-lifestyle"],
  },

  // ------------------------------------------------------------------ 7. Selenium
  {
    slug: "selenium",
    category: "ls-minerals",
    sort: 7,
    title: "Selenium",
    summary: "What selenium does for your cells, thyroid and immune system, foods that provide it, how much is generally recommended, and why too much from supplements or Brazil nuts can be harmful.",
    seoTitle: "Selenium: What It Does and Food Sources",
    seoDescription: "What selenium does, fish, eggs, grains and nuts as food sources, general intake figures with context, the risks of too much and when to get advice.",
    facts: `Type: Mineral
Main food sources: Fish, seafood, eggs, meat, whole grains, pulses, nuts (especially Brazil nuts), dairy
Works with: Iodine (thyroid health), vitamin E`,
    body: `Selenium is a trace mineral your body needs in very small amounts. Most people who eat a varied diet get enough, and taking too much can cause harm.

## What it is

Selenium is a mineral that becomes part of special proteins in the body. The amount in plant foods depends heavily on the soil they are grown in, so it varies from region to region.

## Why your body needs it

- Helping **protect cells** from damage
- Making and using **thyroid hormones**, together with iodine
- Supporting the **immune system**
- **Reproduction**

## Food sources

- Fish and seafood
- Eggs
- Meat and chicken
- Whole grains, millets and pulses
- Nuts and seeds, especially Brazil nuts, which can be very high
- Milk, curd and paneer, in smaller amounts

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for adults aged 19 and over of:

- **70 micrograms a day** for men
- **60 micrograms a day** for women

Children, teenagers, and pregnant and breastfeeding women have their own figures. Other countries set slightly different values: the NHS, for example, uses 75 micrograms for men aged 19–64. India's ICMR-NIN sets its own values. These are guides for groups of healthy people.

## Signs linked with low levels

Low selenium is uncommon in people who eat a varied diet. It is more likely in areas with very low-selenium soil, in people with some gut or kidney conditions, or with very restricted diets. Effects can be hard to notice and have many other causes, so they need a professional assessment.

## Risks of too much

Too much selenium causes a condition called selenosis. In its mildest form it can lead to loss of hair and nails, and more serious effects can follow. The NHMRC upper level for adults is 400 micrograms a day from food and supplements together.

[evidence:strong] Taking more selenium than you need does not bring extra benefit, and high amounts can be harmful.

!> Supplements are not a routine part of healthy eating. Only take a selenium supplement, including multi-mineral products, if a doctor, dietitian or pharmacist who knows your health and medicines has advised it.

## Getting enough from food

- Eat a variety of foods from all the food groups.
- Vegetarians can rely on whole grains, pulses, dairy, eggs, nuts and seeds.
- Enjoy Brazil nuts only occasionally and in small numbers, because the selenium in each nut can be high.
- Check the labels of any multivitamin or "immunity" product you already take, as many contain selenium and the amounts add up.
- Remember that more is not better: a varied diet is the aim, not a high intake.

## When professional assessment may be needed

Talk to a doctor if you have a thyroid condition, kidney disease (including dialysis), a long-term gut condition, or follow a very restricted diet. Seek help if you notice hair or nail changes after taking any supplement.

## Questions people ask

### Do I need a selenium supplement?

Most people do not. UK health advice is that you should be able to get all the selenium you need from a varied, balanced diet that includes foods such as fish, eggs, meat, nuts or whole grains.

### Do I need selenium for my thyroid?

Your thyroid needs selenium, but most people get enough from food. If you have a thyroid condition, follow your doctor's advice.`,
    references: refs(R.nrvSelenium, R.nhsOthers),
    related: ["iodine", "fish-and-seafood", "nuts-and-seeds", "eggs"],
  },
];

/** Food library – general education only: no diagnosis, prescription, personalised diet or guaranteed results. Awaiting qualified review. */
export const LIFESTYLE_FOODS: SeedArticle<LifestyleCategorySlug>[] = [
  // ------------------------------------------------------------------ 1. Fruits
  {
    slug: "fruits",
    category: "ls-food-library",
    sort: 1,
    title: "Fruits",
    summary: "What counts as fruit, what fruit offers in general terms, easy ways to enjoy it, who should take care, and how to buy, store and wash it safely.",
    seoTitle: "Fruits: Nutrition, Everyday Use and Food Safety",
    seoDescription: "What fruit offers, fresh, frozen and dried options, simple ways to eat more, allergy notes, and how to buy, store and wash fruit safely.",
    facts: `Food group: Fruit
Rich in: Fibre, vitamin C, potassium, folate, natural plant compounds
Common allergens: None common (a few people react to fruits such as kiwi or peach)
Storage: Most at room temperature until ripe, then in the fridge; cut fruit always in the fridge`,
    body: `Fruit is one of the easiest healthy foods to add to your day. It is naturally sweet, needs little or no cooking, and comes in many seasonal choices.

## What this food group includes

- Fresh fruit: banana, apple, guava, papaya, orange, mosambi, mango, pomegranate, grapes, berries and melons
- Indian seasonal fruits such as amla, jamun, chikoo, sitaphal and ber
- Frozen fruit without added sugar
- Tinned fruit in juice rather than syrup
- Dried fruit such as raisins, dates, figs and apricots, in small amounts

## Nutrition in general terms

Fruit gives you fibre, vitamins (especially vitamin C), minerals such as potassium, and water. Whole fruit is generally a better choice than juice, because juice loses much of the fibre and its sugars are absorbed more quickly. Dried fruit is nutritious but concentrated, so small portions go a long way.

[evidence:strong] Eating plenty of fruit and vegetables is linked with a lower risk of heart disease, stroke and some other long-term conditions.

i> WHO advises that everyone older than 10 years eat at least 400 grams of fruit and vegetables a day, with smaller amounts for younger children. Most of that can come from vegetables, with fruit adding variety.

## Ways to prepare and use

- Add chopped fruit to breakfast porridge, daliya or curd.
- Keep a bowl of washed fruit where you can see it.
- Have fruit chaat with a squeeze of lemon and a pinch of chaat masala.
- Blend fruit with curd for a lassi or smoothie, with no added sugar.
- Choose seasonal and local fruit: it is often cheaper and fresher.

## Allergies and who should take care

Fruit allergies are uncommon, but some people react to fruits such as kiwi, peach or banana, sometimes linked with pollen allergies. People with diabetes can enjoy fruit as part of their meal plan, and a dietitian can help with portions. People with kidney disease may be advised to limit high-potassium fruits, so follow your care team's advice. Whole grapes and other small round fruits are a choking risk for young children: cut them into small pieces.

## Buying, storing and food safety

- Choose fruit that is firm and free of bruises, mould or cuts.
- Wash fruit under running water before eating or cutting, even if you will peel it.
- Store cut fruit covered in the fridge and eat it within a day or so.
- Avoid cut fruit sold uncovered on the street, especially in hot weather.

## Questions people ask

### Is fruit juice as good as whole fruit?

Not quite. Juice has less fibre and more concentrated sugar. Whole fruit is the better everyday choice.

### Is the sugar in fruit bad for me?

Sugar inside whole fruit comes with fibre, water and nutrients, which is different from added sugar. Most people benefit from eating more whole fruit, not less.`,
    references: refs(R.whoDiet, R.efhFruit, R.nhs5aDay, R.bhcFruitVeg),
    related: ["vegetables", "vitamin-c", "dietary-fibre", "healthy-snacks-and-drinks"],
  },

  // ------------------------------------------------------------------ 2. Vegetables
  {
    slug: "vegetables",
    category: "ls-food-library",
    sort: 2,
    title: "Vegetables",
    summary: "What counts as vegetables, what they offer in general terms, practical ways to eat more of them in Indian and everyday meals, and how to wash, store and cook them safely.",
    seoTitle: "Vegetables: Nutrition, Cooking and Storage",
    seoDescription: "What vegetables offer, ideas for sabzi, dal, salads and snacks, who should take care, and how to buy, wash, store and cook vegetables safely.",
    facts: `Food group: Vegetables
Rich in: Fibre, vitamins A, C, K and folate, potassium, magnesium, plant compounds
Common allergens: None common
Storage: Most in the fridge crisper; onions, potatoes and pumpkin in a cool, dry, dark place`,
    body: `Vegetables are the foundation of healthy eating in almost every food guide in the world. They add colour, crunch and flavour, and you can rarely eat too many.

## What this food group includes

- Leafy greens: palak, methi, sarson, bathua, lettuce and cabbage
- Other green vegetables: lauki, tori, bhindi, beans, peas, broccoli and capsicum
- Orange and red vegetables: carrot, pumpkin, tomato and beetroot
- Starchy vegetables: potato, sweet potato, arbi and corn
- Onion, garlic, mushrooms, cauliflower and baingan
- Frozen and tinned vegetables (choose low-salt tinned options)

## Nutrition in general terms

Vegetables are low in energy for their size and high in fibre, vitamins and minerals. Different colours provide different nutrients, so variety matters more than any single "superfood". Starchy vegetables such as potato are nutritious but more filling and energy-dense, so balance them with other vegetables.

[evidence:strong] Diets high in vegetables are linked with lower risk of heart disease, stroke and some cancers, and help with healthy weight and bowel habits.

i> WHO advises that everyone older than 10 years eat at least 400 grams of fruit and vegetables a day, with smaller amounts for younger children.

## Ways to prepare and use

- Fill half your plate with vegetables at lunch and dinner.
- Add extra vegetables to dal, khichdi, pulao, upma and poha.
- Stuff parathas with grated vegetables or greens.
- Steam, stir-fry or cook sabzi with a little oil instead of deep-frying.
- Keep a salad of cucumber, tomato, onion and carrot on the table.

See [healthy cooking methods](/lifestyle-guidance/special-topics/healthy-cooking-methods) for more ideas.

## Allergies and who should take care

Vegetable allergies are uncommon. People taking blood-thinning medicines such as warfarin may be advised to keep their intake of leafy greens (rich in vitamin K) steady from week to week, rather than avoid them. People with kidney disease may need to limit some high-potassium vegetables. In both cases, follow your doctor's or dietitian's advice.

## Buying, storing and food safety

- Choose firm, fresh-looking vegetables without mould or soft spots.
- Wash vegetables well under running water, and wash leafy greens leaf by leaf to remove soil.
- Keep raw vegetables away from raw meat, and use clean boards and knives.
- Cooked vegetable dishes should go in the fridge within about two hours.
- Frozen vegetables are a good, affordable option when fresh ones are expensive.

## Questions people ask

### Are frozen vegetables less healthy than fresh?

No. They are usually frozen soon after picking and keep most of their nutrients.

### Does cooking destroy all the nutrients?

Some vitamins are lost with long cooking in lots of water, but others become easier to absorb. Mix raw and lightly cooked vegetables.`,
    references: refs(R.whoDiet, R.efhVeg, R.nhs5aDay, R.fsanzBasics),
    related: ["fruits", "dietary-fibre", "healthy-cooking-methods", "vitamin-k"],
  },

  // ------------------------------------------------------------------ 3. Whole grains
  {
    slug: "whole-grains",
    category: "ls-food-library",
    sort: 3,
    title: "Whole grains and millets",
    summary: "What whole grains and millets such as bajra, jowar and ragi are, how they differ from refined grains, easy ways to use them, who should take care, and how to store them.",
    seoTitle: "Whole Grains and Millets: Bajra, Jowar, Ragi",
    seoDescription: "What whole grains and millets offer, how to use atta, bajra, jowar and ragi, gluten and coeliac notes, and how to store grains safely.",
    facts: `Food group: Grain (cereal) foods
Rich in: Fibre, B vitamins, iron, magnesium, zinc, carbohydrate for energy
Common allergens: Wheat (gluten); barley, rye and oats also contain gluten-related proteins
Storage: Airtight containers in a cool, dry place; whole-grain flours keep best in the fridge in hot weather`,
    body: `Grains such as wheat, rice and millets are staple foods across India and the world. Choosing whole grains more often is one of the simplest changes most people can make.

## What this food group includes

- Whole wheat atta, daliya (broken wheat) and whole-wheat bread
- Brown, red or hand-pounded rice
- Millets: **bajra** (pearl millet), **jowar** (sorghum), **ragi** (finger millet), and smaller millets such as foxtail and kodo
- Oats, barley, maize (makki) and quinoa

A whole grain keeps all three parts of the seed: the bran, germ and endosperm. Refined grains, such as maida and white rice, have the bran and germ removed.

## Nutrition in general terms

Whole grains provide carbohydrate for energy along with fibre, B vitamins and minerals such as iron, magnesium and zinc. Ragi is notable for its calcium. Refining removes much of the fibre and many nutrients.

[evidence:strong] Eating mostly whole grains rather than refined grains is linked with lower risk of heart disease, type 2 diabetes and bowel cancer.

India's dietary guidelines (ICMR-NIN) encourage diversifying staples with millets and choosing whole grains for a good share of cereals.

## Ways to prepare and use

- Make rotis from whole wheat atta, or mix in bajra, jowar or ragi flour.
- Try makki di roti with sarson da saag in winter, as many Punjabi homes do.
- Use daliya or oats for breakfast porridge or savoury upma.
- Make ragi dosa, ragi porridge or jowar bhakri.
- Mix brown rice or millets with white rice while getting used to the taste.

## Allergies and who should take care

Wheat is a common allergen. People with coeliac disease cannot eat gluten, found in wheat, barley and rye.

i> If you think gluten upsets you, see a doctor before cutting it out: tests for coeliac disease work best while you are still eating gluten. Millets and rice are naturally gluten-free, but can be contaminated during processing. If you suddenly eat much more fibre, increase it gradually and drink enough fluids.

## Buying, storing and food safety

- Look for "whole grain" or "whole wheat" as the first ingredient.
- Store grains and flours in airtight containers to keep out insects and moisture.
- Whole-grain flours contain natural oils and can go stale faster: buy smaller amounts.
- Throw away grains that smell musty or show mould, as moulds can produce harmful toxins.
- Cool leftover cooked rice quickly and refrigerate it.

## Questions people ask

### Are millets better than wheat or rice?

Each has its strengths. Variety is best: rotating millets, whole wheat and rice gives a wider range of nutrients.

### Should I avoid gluten to be healthier?

Only people with coeliac disease or a diagnosed sensitivity need to avoid gluten. For others, whole grains with gluten are healthy choices.`,
    references: refs(NIN, R.efhGrain, R.nhsStarchy, R.whoMycotoxins),
    related: ["carbohydrates-explained", "dietary-fibre", "traditional-indian-diet", "magnesium"],
  },

  // ------------------------------------------------------------------ 4. Pulses and lentils
  {
    slug: "pulses-and-lentils",
    category: "ls-food-library",
    sort: 4,
    title: "Pulses and lentils",
    summary: "What pulses, dals and legumes offer, everyday ways to cook them, why rajma must be soaked and boiled well, who should take care, and how to store them.",
    seoTitle: "Pulses and Lentils: Dal, Chana, Rajma and More",
    seoDescription: "What pulses and lentils offer, ways to cook dal, chana and rajma, allergy and digestion notes, and how to soak, cook and store them safely.",
    facts: `Food group: Legumes (counted with vegetables and with protein foods)
Rich in: Protein, fibre, folate, iron, zinc, magnesium, potassium
Common allergens: Soy, peanut and lupin are legumes that commonly cause allergy
Storage: Dry pulses in airtight containers in a cool, dry place; cooked dal in the fridge`,
    body: `Pulses are the dried seeds of legume plants. In India they are part of daily meals as dal, and they are among the most nutritious and affordable foods anywhere.

## What this food group includes

- Lentils and split pulses: toor (arhar), moong, masoor, urad and chana dal
- Whole pulses: rajma (kidney beans), kala chana, kabuli chana (chickpeas), lobia, moth and whole moong
- Soya beans, and peas
- Sprouts made from moong, chana or moth

## Nutrition in general terms

Pulses are rich in protein and fibre, and provide iron, zinc, folate and magnesium, with little fat. They are an important protein source for vegetarians. Eating dal with roti or rice gives a good mix of protein building blocks.

[evidence:strong] Diets that include legumes regularly are linked with better heart health and help with healthy blood sugar levels.

## Ways to prepare and use

- Cook a different dal through the week: moong, masoor, toor and mixed dal.
- Add chana or rajma to salads, wraps and pulao.
- Make sprouts chaat with onion, tomato and lemon.
- Try besan chilla, dhokla, idli or dosa, which use pulses and fermentation.
- Rinse tinned chickpeas or beans to remove some of the salt.

## Allergies and who should take care

Soy, peanut (a legume) and lupin are common allergens; some people also react to chickpeas or lentils. Pulses can cause wind and bloating at first. Soaking, cooking well and increasing amounts slowly usually helps. People with kidney disease may be given specific advice about pulses because of their potassium and phosphorus.

!> Raw or undercooked red kidney beans (rajma) contain a natural toxin that can cause severe vomiting and diarrhoea even from a few beans. Soak dried rajma, throw away the soaking water, then boil them well until soft. Slow cookers on low heat may not get hot enough.

## Buying, storing and food safety

- Buy pulses from a shop with good turnover, and check for insects, stones and dampness.
- Store dry pulses in airtight containers.
- Sprouts can carry germs: make them with clean water and containers, and cook them lightly if feeding young children, older adults or pregnant women.
- Refrigerate cooked dal within about two hours and reheat it until steaming hot.

## Questions people ask

### Is soaking necessary?

Soaking shortens cooking time and may make pulses easier to digest. For rajma and other large dried beans, soaking and then boiling well is important for safety.

### Is dal enough protein for vegetarians?

Dal is a good source, especially when eaten with grains, dairy, nuts or seeds across the day.`,
    references: refs(R.whoToxins, NIN, R.efhVeg, R.fsanzAllergens),
    related: ["plant-proteins", "protein-explained", "iron", "vegetarian-diet"],
  },

  // ------------------------------------------------------------------ 5. Nuts and seeds
  {
    slug: "nuts-and-seeds",
    category: "ls-food-library",
    sort: 5,
    title: "Nuts and seeds",
    summary: "What nuts and seeds offer, simple ways to use them, serious allergy and choking risks, and how to store them so they stay fresh and safe.",
    seoTitle: "Nuts and Seeds: Nutrition, Allergies and Storage",
    seoDescription: "What nuts and seeds offer, ways to add them to meals, peanut and tree nut allergy, choking risks for young children, and safe storage.",
    facts: `Food group: Protein foods (nuts and seeds)
Rich in: Healthy unsaturated fats, protein, fibre, vitamin E, magnesium, zinc
Common allergens: Peanuts, tree nuts and sesame
Storage: Airtight containers in a cool, dark place or the fridge; throw away if mouldy or rancid`,
    body: `Nuts and seeds are small, filling and packed with nutrients. A small handful most days fits well into a healthy eating pattern for most people.

## What this food group includes

- Tree nuts: almonds, walnuts, cashews, pistachios, hazelnuts and Brazil nuts
- Peanuts (groundnuts), which are actually a legume
- Seeds: sesame (til), flaxseed (alsi), pumpkin, sunflower, chia and melon seeds
- Nut and seed butters, such as peanut butter and tahini

## Nutrition in general terms

Nuts and seeds contain mostly unsaturated fats, plus protein, fibre, vitamin E and minerals such as magnesium and zinc. They are energy-dense, so a small handful is a sensible portion. Plain, unsalted nuts are a better choice than salted, sugared or fried ones.

[evidence:strong] Regularly eating unsalted nuts is linked with a lower risk of heart disease.

## Ways to prepare and use

- Keep a small container of unsalted nuts for snacks.
- Sprinkle seeds on salads, raita, daliya or sabzi.
- Add crushed peanuts to poha or chaat.
- Make til or flaxseed chutney powder.
- Use nut butters on whole-grain toast, checking for no added sugar or salt.

## Allergies and who should take care

Peanuts, tree nuts and sesame are among the most common causes of serious food allergy, and reactions can be life-threatening.

E> Signs of a severe allergic reaction (anaphylaxis) include difficulty breathing, swelling of the tongue or throat, wheeze, or collapse. Use an adrenaline injector if one has been prescribed, and call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

Whole nuts are a choking risk for children under about five: use nut butters or finely ground nuts instead. Ask your doctor about introducing allergenic foods to babies.

## Buying, storing and food safety

- Buy from shops with good turnover and check the use-by date.
- Store in airtight containers away from heat and light; the fridge helps in hot weather.
- Throw away nuts that are mouldy, shrivelled or taste bitter or stale: mould on nuts can produce harmful toxins.
- Check labels for "may contain" warnings if you have an allergy.

## Questions people ask

### Will eating nuts make me gain weight?

In sensible portions, nuts are part of many healthy eating patterns. Watch portions of salted, fried or sugar-coated nuts.

### Are Brazil nuts good for me?

They are nutritious but very high in selenium, so enjoy them only occasionally and in small numbers.`,
    references: refs(R.bhcNuts, R.efhProtein, R.fsanzAllergens, R.hdFoodAllergy, R.whoMycotoxins),
    related: ["oils-and-healthy-fats", "dietary-fats-explained", "healthy-snacks-and-drinks", "selenium"],
  },

  // ------------------------------------------------------------------ 6. Dairy and alternatives
  {
    slug: "dairy-and-alternatives",
    category: "ls-food-library",
    sort: 6,
    title: "Dairy and alternatives",
    summary: "What milk, curd, paneer, cheese and plant-based alternatives offer, how to use them, milk allergy and lactose intolerance, and how to store dairy safely.",
    seoTitle: "Dairy and Alternatives: Milk, Curd, Paneer",
    seoDescription: "What dairy foods and plant milks offer, everyday uses, milk allergy and lactose intolerance, choosing fortified alternatives and safe storage.",
    facts: `Food group: Milk, yoghurt, cheese and/or alternatives
Rich in: Calcium, protein, iodine, vitamin B12, riboflavin (dairy); fortified alternatives vary
Common allergens: Milk; soy (in soy milk and tofu); tree nuts (in nut milks)
Storage: In the fridge at 5°C or colder; plant milks after opening as the label says`,
    body: `Milk and milk products are part of everyday Indian food, from morning tea to curd with lunch. Plant-based alternatives can also fit in, if you choose them well.

## What this food group includes

- Milk (cow, buffalo or goat), curd (dahi), yoghurt, buttermilk (chaas) and lassi
- Paneer, cheese and khoa
- Plant-based alternatives: soy, almond, oat and rice milks, and soy yoghurt
- Calcium-set tofu, which can stand in for dairy

Butter, cream and ghee are mostly fat, so they belong with fats rather than in this group.

## Nutrition in general terms

Dairy foods provide calcium, protein, iodine, vitamin B12 and riboflavin. Lower-fat options keep the calcium while reducing saturated fat for most adults. Plant milks vary a lot: soy milk is closest to cow's milk in protein, while rice and almond milks are often low in protein. Choose alternatives with added calcium.

[evidence:strong] Milk, curd and cheese, or calcium-fortified alternatives, help people meet their calcium needs for healthy bones.

i> Plant-based milks are not suitable as the main drink for babies and young children unless a doctor or dietitian has advised it.

## Ways to prepare and use

- Have curd or raita with lunch or dinner.
- Use plain curd instead of cream in curries.
- Choose plain chaas over sugary drinks in hot weather.
- Add paneer or tofu to sabzi, wraps or pulao.
- Use fortified soy milk in tea or porridge if you avoid dairy.

## Allergies and who should take care

Cow's milk allergy is most common in babies and young children; many grow out of it. Lactose intolerance is different: it is a difficulty digesting milk sugar, causing bloating or loose stools. Many people with lactose intolerance can manage curd, hard cheese or small amounts of milk. Get a proper diagnosis before cutting out dairy, and a dietitian can help you replace its nutrients.

## Buying, storing and food safety

- Choose pasteurised milk, or boil loose milk before use; avoid raw milk, especially for children, pregnant women and older adults.
- Keep dairy in the fridge at 5°C or colder and do not leave it out for long.
- Check use-by dates, and buy paneer from clean, refrigerated stores.
- Home-set curd should be made with clean utensils and kept cool.

## Questions people ask

### Is full-fat or low-fat milk better?

Most adults can choose reduced-fat options. Children under two usually need full-fat milk. Ask a dietitian about your family's needs.

### Is curd better than milk?

Both are nutritious. Curd may be easier for some people with lactose intolerance.`,
    references: refs(R.efhDairy, R.nhsDairy, R.fsanzMilkAlt, R.fsanzBasics),
    related: ["calcium", "vitamin-b12", "plant-proteins", "iodine"],
  },

  // ------------------------------------------------------------------ 7. Eggs
  {
    slug: "eggs",
    category: "ls-food-library",
    sort: 7,
    title: "Eggs",
    summary: "What eggs offer in general terms, easy ways to cook them, egg allergy, and how to buy, store and cook eggs safely to avoid food poisoning.",
    seoTitle: "Eggs: Nutrition, Cooking and Food Safety",
    seoDescription: "What eggs offer, quick ways to cook them, egg allergy notes, and how to buy, store and cook eggs safely to lower the risk of Salmonella.",
    facts: `Food group: Protein foods (eggs)
Rich in: Protein, vitamin B12, vitamin D, riboflavin, iodine, selenium, choline
Common allergens: Egg
Storage: In the fridge in their carton; do not use cracked or dirty eggs`,
    body: `Eggs are an affordable, quick and versatile protein food. For people who eat them, they suit breakfast, lunch, dinner and packed meals.

## What this food group includes

- Hen eggs, the most common, and duck or quail eggs
- Dishes made mainly from egg: boiled eggs, bhurji, omelettes, egg curry and egg paratha

People who follow a vegetarian diet that excludes eggs can find similar nutrients in [dairy](/lifestyle-guidance/nutrition/dairy-and-alternatives) and [plant proteins](/lifestyle-guidance/nutrition/plant-proteins).

## Nutrition in general terms

Eggs provide good-quality protein and a range of nutrients, including vitamin B12, vitamin D, riboflavin, iodine and selenium. Most of the fat, vitamins and cholesterol are in the yolk. The way you cook eggs, and what you serve them with, matters as much as the eggs themselves.

[evidence:moderate] For most healthy people, eggs can be part of a heart-healthy eating pattern; people with high cholesterol, diabetes or heart disease should ask their doctor or dietitian how eggs fit their needs.

## Ways to prepare and use

- Boil, poach or scramble eggs with little oil or butter.
- Make egg bhurji with onion, tomato, capsicum and spinach.
- Add a boiled egg to salads, wraps or lunch boxes.
- Serve egg curry with plenty of vegetables and whole-grain roti.

## Allergies and who should take care

Egg allergy is one of the most common food allergies in young children, and many outgrow it. Egg can be hidden in baked goods, sauces, noodles and desserts, so people with egg allergy should read labels and follow their doctor's advice. Ask your doctor about introducing egg to babies.

!> Pregnant women, babies, young children, older adults and people with weakened immune systems should eat eggs only when fully cooked, with firm whites and yolks, and avoid raw-egg foods such as homemade mayonnaise and uncooked batter.

## Buying, storing and food safety

- Buy clean eggs with no cracks.
- Store eggs in the fridge, in their carton.
- Do not use dirty or cracked eggs.
- Wash your hands after handling raw eggs.
- Keep raw egg away from ready-to-eat food, and cook egg dishes thoroughly.

## Questions people ask

### Are brown eggs healthier than white eggs?

No. Shell colour depends on the breed of hen, not nutrition.

### How many eggs can I eat?

There is no single number that suits everyone. It depends on your overall diet and health. A dietitian can advise you.`,
    references: refs(R.fsanzEggs, R.efhProtein, R.fsanzAllergens, R.hdFoodSafety),
    related: ["protein-rich-foods", "vitamin-b12", "healthy-breakfast-ideas", "food-safety-at-home"],
  },

  // ------------------------------------------------------------------ 8. Fish and seafood
  {
    slug: "fish-and-seafood",
    category: "ls-food-library",
    sort: 8,
    title: "Fish and seafood",
    summary: "What fish and seafood offer, healthy ways to cook them, mercury advice for pregnancy and young children, shellfish and fish allergy, and how to buy and store seafood safely.",
    seoTitle: "Fish and Seafood: Nutrition, Mercury and Safety",
    seoDescription: "What fish and seafood offer, healthy cooking ideas, mercury advice for pregnancy and children, allergy notes, and how to store seafood safely.",
    facts: `Food group: Protein foods (fish and seafood)
Rich in: Protein, omega-3 fats (oily fish), iodine, selenium, vitamin B12, vitamin D
Common allergens: Fish, crustaceans (prawns, crab) and molluscs (squid, mussels)
Storage: Fridge at 5°C or colder and use within a day or two, or freeze`,
    body: `Fish and seafood are popular in coastal India and around the world. For people who eat them, they are a valuable source of protein and healthy fats.

## What this food group includes

- Oily fish: sardines (mathi), mackerel (bangda), salmon, hilsa and tuna
- White fish: pomfret, rohu, catla, surmai and basa
- Shellfish: prawns, crab, lobster, mussels, clams and squid
- Tinned fish, such as sardines, salmon or tuna

## Nutrition in general terms

Fish provides protein, iodine, selenium and vitamin B12. Oily fish also gives omega-3 fats and some vitamin D. Fish eaten with soft bones, such as tinned sardines, adds calcium.

[evidence:strong] Eating fish, especially oily fish, regularly as part of a balanced diet is linked with better heart health.

## Ways to prepare and use

- Grill, bake, steam or pan-fry fish with a little oil, instead of deep-frying.
- Make fish curry with tomato, coconut or mustard, as is traditional in many regions.
- Add tinned fish to sandwiches, salads or rice.
- Serve fish with vegetables and whole grains.

## Allergies and who should take care

Fish and shellfish are common causes of food allergy, and reactions can be severe. Someone allergic to one type may react to others. If you have a seafood allergy, follow your doctor's advice and check labels.

!> Some large predatory fish, such as shark (flake), swordfish and marlin, can contain more mercury. Pregnant women, women planning pregnancy and young children are advised to limit these fish; see the official advice from your national food authority. Most other fish are fine to enjoy.

## Buying, storing and food safety

- Fresh fish should smell of the sea, not sour or fishy, with firm flesh and bright eyes.
- Keep seafood cold from the shop to home, and refrigerate or freeze it quickly.
- Thaw frozen fish in the fridge, not on the bench.
- Cook fish until it flakes easily and is opaque.
- Pregnant women, older adults and people with weakened immune systems should avoid raw fish dishes and raw shellfish.

## Questions people ask

### Is tinned fish healthy?

Yes. Tinned sardines, salmon and tuna are convenient and nutritious. Choose options in spring water or olive oil, and check the salt.

### What if I do not eat fish?

Vegetarians can get protein, iodine and other nutrients from other foods. Flaxseed, walnuts and soya provide a plant omega-3 fat.`,
    references: refs(R.fsanzMercury, R.nhsFish, R.bhcFish, R.fsanzAllergens),
    related: ["iodine", "heart-healthy-eating", "dietary-fats-explained", "selenium"],
  },

  // ------------------------------------------------------------------ 9. Meat and poultry
  {
    slug: "meat-and-poultry",
    category: "ls-food-library",
    sort: 9,
    title: "Meat and poultry",
    summary: "What meat and poultry offer, choosing lean cuts and limiting processed meat, healthier cooking methods, and how to handle and cook meat safely.",
    seoTitle: "Meat and Poultry: Nutrition and Safe Cooking",
    seoDescription: "What meat and chicken offer, lean cuts versus processed meat, healthier cooking, and how to store, handle and cook meat and poultry safely.",
    facts: `Food group: Protein foods (lean meat and poultry)
Rich in: Protein, iron, zinc, vitamin B12, niacin
Common allergens: None common
Storage: Fridge at 5°C or colder, below ready-to-eat foods; or freeze`,
    body: `Meat and poultry are traditional parts of many Punjabi, Indian and international dishes. For people who eat them, choosing lean cuts and cooking them well makes them a useful part of a balanced diet.

## What this food group includes

- Poultry: chicken, turkey and duck
- Red meat: goat (mutton), lamb, beef and pork
- Organ meats such as liver
- Processed meats: sausages, salami, ham, bacon and some kebabs and nuggets

## Nutrition in general terms

Meat and poultry provide protein, easily absorbed iron, zinc and vitamin B12. Lean cuts are lower in saturated fat. Processed meats are often high in salt and saturated fat.

[evidence:strong] Eating a lot of red and processed meat is linked with a higher risk of bowel cancer, so guidelines suggest limiting red meat and eating little processed meat.

## Ways to prepare and use

- Choose lean cuts and trim visible fat; remove skin from chicken.
- Grill, roast, bake or make tandoori-style dishes rather than deep-frying.
- Make curries with plenty of vegetables and less oil or cream.
- Use smaller portions of meat and add pulses or vegetables to stretch a dish.
- Avoid charring or burning meat.

## Allergies and who should take care

Meat allergy is uncommon. People with gout, kidney disease or high cholesterol may be given specific advice on meat. Liver is very high in vitamin A, so pregnant women are usually advised to avoid it; check with your doctor or midwife.

## Buying, storing and food safety

!> Poultry and minced meat must be cooked right through. Food safety authorities advise cooking poultry and mince to at least 75°C in the centre, with no pink meat and clear juices.

- Keep raw meat in a sealed container on the lowest shelf of the fridge, so juices cannot drip onto other food.
- Use separate boards and knives for raw meat, or wash them well in hot soapy water.
- Do not wash raw chicken: it splashes germs around the kitchen.
- Thaw meat in the fridge.
- Cool leftovers quickly and eat them within a day or two.

## Questions people ask

### Is chicken healthier than red meat?

Lean chicken is lower in saturated fat than many red meats, but both can fit into a balanced diet in moderate portions.

### Do I need meat to be healthy?

No. Well-planned vegetarian diets can meet nutritional needs, with attention to iron, zinc and vitamin B12.`,
    references: refs(R.nhsMeat, R.bhcMeat, R.fsanzBasics, R.efhProtein),
    related: ["protein-explained", "iron", "food-safety-at-home", "vitamin-b12"],
  },

  // ------------------------------------------------------------------ 10. Plant proteins
  {
    slug: "plant-proteins",
    category: "ls-food-library",
    sort: 10,
    title: "Plant proteins: tofu, soya, chana and more",
    summary: "What plant protein foods such as tofu, soya chunks, chana and other pulses offer, how they compare with paneer, ways to cook them, allergy notes, and safe storage.",
    seoTitle: "Plant Proteins: Tofu, Soya, Chana vs Paneer",
    seoDescription: "What tofu, soya, chana and other plant proteins offer, how they compare with paneer, cooking ideas, soy allergy and how to store them safely.",
    facts: `Food group: Protein foods (plant sources)
Rich in: Protein, fibre (except tofu, which has little), iron, zinc, folate, magnesium
Common allergens: Soy, peanut, wheat (in seitan); milk (in paneer)
Storage: Tofu and paneer in the fridge in water or sealed; dry soya chunks and pulses in airtight containers`,
    body: `Plant proteins are the backbone of vegetarian eating in India. Combining a few different sources across the day helps you get enough protein without meat.

## What this food group includes

- **Tofu** (bean curd) and tempeh
- **Soya** chunks, soya granules and edamame (green soya beans)
- **Chana** (chickpeas and black chickpeas), besan (gram flour) and roasted chana
- Other pulses: rajma, moong, masoor and lobia
- Peanuts, nuts and seeds
- Seitan, made from wheat gluten

## Nutrition in general terms

Soya foods have more protein than most other plant foods and contain all the essential amino acids. Chana and other pulses also give fibre, iron and folate. Plant iron and zinc are absorbed less well than from animal foods, so pair them with vitamin C-rich foods.

**How paneer compares:** paneer is a dairy food, not a plant food. It is rich in protein and calcium but much higher in saturated fat than tofu, and has no fibre. Tofu is lower in fat, and calcium-set tofu can also be a good calcium source. Both can fit into a balanced diet.

[evidence:strong] Well-planned vegetarian and vegan diets that include a variety of plant proteins can meet protein needs at all life stages.

## Ways to prepare and use

- Use tofu in place of paneer in bhurji, tikka or palak dishes.
- Soak soya chunks in hot water, squeeze them, then add to pulao or curry.
- Make chana chaat, chole or roasted chana for snacks.
- Make besan chilla with vegetables for breakfast.
- Combine pulses with grains, such as rajma chawal or dal roti.

## Allergies and who should take care

Soy and peanut are common allergens, and seitan contains wheat gluten, which is unsuitable for people with coeliac disease. People with thyroid conditions who take thyroid medicine may be advised about timing of soya foods; ask your doctor. People new to pulses may notice wind at first: increase amounts slowly.

i> People who eat no animal foods at all need a reliable source of vitamin B12, which plants do not provide. Talk to a doctor or dietitian about how to get it.

## Buying, storing and food safety

- Keep tofu and paneer refrigerated and use by the date on the pack, or within a few days once opened.
- Store opened tofu covered in fresh water in the fridge, changing the water daily.
- Keep dry soya chunks and pulses in airtight containers.
- Soak and boil dried rajma and large beans thoroughly before eating.

## Questions people ask

### Is soya safe to eat regularly?

For most people, soya foods are a healthy part of a varied diet. Ask your doctor if you have a thyroid condition or soy allergy.

### Do I need to combine proteins at every meal?

No. Eating a variety of plant proteins across the day is enough.`,
    references: refs(R.nhsVegetarian, R.nhsVegan, R.bhcVeg, R.efhProtein, R.fsanzAllergens),
    related: ["pulses-and-lentils", "protein-rich-foods", "vegetarian-diet", "vegan-diet"],
  },

  // ------------------------------------------------------------------ 11. Oils and healthy fats
  {
    slug: "oils-and-healthy-fats",
    category: "ls-food-library",
    sort: 11,
    title: "Oils and healthy fats",
    summary: "The difference between unsaturated, saturated and trans fats, how to choose and use cooking oils, ghee and butter, and how to store oils and avoid reusing them for deep-frying.",
    seoTitle: "Oils and Healthy Fats: Choosing and Using Them",
    seoDescription: "Unsaturated, saturated and trans fats explained, choosing cooking oils, ghee and butter in moderation, and how to store oils and avoid reusing frying oil.",
    facts: `Food group: Fats and oils (use in small amounts)
Rich in: Energy, essential fats, vitamin E (vegetable oils)
Common allergens: None common (peanut and sesame oils may matter for people with those allergies)
Storage: Cool, dark place with the lid on; do not reuse oil for repeated deep-frying`,
    body: `Some fat is essential: it helps your body absorb vitamins A, D, E and K and gives flavour to food. The type of fat matters more than avoiding fat altogether.

## What this food group includes

- Vegetable oils: mustard (sarson), groundnut, sesame (til), sunflower, rice bran, soybean, canola and olive oils
- Ghee, butter and cream
- Coconut oil and palm oil
- Vanaspati and some margarines (which may contain trans fats)
- Foods rich in healthy fats: nuts, seeds, avocado and oily fish

## Nutrition in general terms

- **Unsaturated fats** (most vegetable oils, nuts, seeds and fish) are the healthier choice.
- **Saturated fats** (ghee, butter, cream, coconut and palm oil, fatty meat) should be limited.
- **Trans fats** (partially hydrogenated oils such as some vanaspati, and some fried and baked snacks) are the most harmful and best avoided.

All fats and oils are energy-dense, so small amounts go a long way.

[evidence:strong] Replacing saturated and trans fats with unsaturated fats lowers the risk of heart disease.

## Ways to prepare and use

- Measure oil with a spoon rather than pouring from the bottle.
- Rotate between two or three vegetable oils for a mix of fats.
- Use ghee or butter sparingly, for flavour rather than as the main cooking fat.
- Steam, grill, bake, roast or stir-fry instead of deep-frying.
- Read labels and avoid products listing "partially hydrogenated" oils.

See [dietary fats explained](/lifestyle-guidance/nutrition/dietary-fats-explained) for more detail.

## Allergies and who should take care

Refined oils rarely cause allergy, but people with peanut or sesame allergy should check with their doctor before using cold-pressed peanut or sesame oils. People with high cholesterol or heart disease should follow their doctor's or dietitian's advice on fats.

## Buying, storing and food safety

- Buy oils in sealed containers from trusted brands, and check the label.
- Store oils away from the stove, heat and sunlight, with the lid closed.
- Throw away oil that smells or tastes rancid.
- Avoid reusing oil again and again for deep-frying: it breaks down and forms harmful compounds.

!> Never leave hot oil unattended, and keep children away from the stove. If oil catches fire, turn off the heat and cover the pan with a lid; never pour water on burning oil.

## Questions people ask

### Is ghee healthy?

Ghee is a traditional fat with a lovely flavour, but it is high in saturated fat. Small amounts can fit into a balanced diet.

### Is one cooking oil the best?

No single oil is best. Using a variety of unsaturated oils in small amounts is a sensible approach.`,
    references: refs(R.whoDiet, R.whoTransFat, R.efhFat, R.nhsFats, R.bhcFat),
    related: ["dietary-fats-explained", "heart-healthy-eating", "healthy-cooking-methods", "nuts-and-seeds"],
  },

  // ------------------------------------------------------------------ 12. Herbs and spices
  {
    slug: "herbs-and-spices",
    category: "ls-food-library",
    sort: 12,
    title: "Herbs and spices",
    summary: "How culinary herbs and spices add flavour and help you use less salt, sugar and fat, ways to use them in everyday cooking, traditional beliefs explained honestly, and how to buy and store them safely.",
    seoTitle: "Herbs and Spices: Flavour, Cooking and Storage",
    seoDescription: "Using culinary herbs and spices to cut salt, sugar and fat, everyday cooking ideas, traditional beliefs explained honestly, and safe buying and storage.",
    facts: `Food group: Flavourings (used in small amounts)
Rich in: Flavour and aroma; small amounts of plant compounds
Common allergens: None common (rare reactions to some spices occur)
Storage: Airtight containers away from heat, light and damp; fresh herbs in the fridge`,
    body: `Herbs and spices are the heart of Indian cooking. Used well, they make food delicious while helping you use less salt, sugar and fat. This page is about cooking with them, not using them as medicine.

## What this food group includes

- Fresh herbs: dhaniya (coriander leaves), pudina (mint), curry leaves, methi leaves, basil and dill
- Whole spices: jeera (cumin), rai (mustard seed), saunf (fennel), ajwain, elaichi (cardamom), laung (cloves), dalchini (cinnamon) and kali mirch (black pepper)
- Ground spices: haldi (turmeric), dhaniya powder, lal mirch (chilli) and spice blends such as garam masala and chaat masala
- Fresh roots and bulbs: ginger and garlic

## Nutrition in general terms

Herbs and spices are used in small amounts, so they add little energy or nutrition to a meal. Their main value is flavour, which makes vegetables, pulses and whole grains more enjoyable and helps you rely less on salt.

[evidence:strong] Eating less salt helps keep blood pressure healthy, and herbs and spices are a practical way to add flavour without it.

T> Many families use spices such as haldi in milk, ajwain water or ginger tea as home remedies. These are traditional customs, and good scientific evidence that they prevent or treat illness is lacking.

[evidence:traditional] Spices such as turmeric, ginger and ajwain are widely believed to support digestion and health; this belief comes from tradition rather than reliable studies.

!> Concentrated spice or herbal supplements, capsules and extracts are not the same as cooking spices. They can interact with medicines, including blood thinners, so talk to a doctor or pharmacist before taking them.

## Ways to prepare and use

- Temper (tadka) dal with jeera, rai, garlic and curry leaves.
- Finish dishes with fresh dhaniya, pudina or a squeeze of lemon instead of extra salt.
- Use cinnamon or cardamom to flavour porridge and kheer with less sugar.
- Make your own spice blends to avoid added salt in some ready-made masalas.

## Allergies and who should take care

Spice allergies are uncommon but possible. Chilli can upset some people's stomachs or worsen reflux. People taking blood-thinning medicines should mention large or regular amounts of any herb or spice to their doctor.

## Buying, storing and food safety

- Buy from trusted brands with clear labels and seals; very bright colours in loose spices can be a sign of adulteration.
- Keep spices in airtight containers away from the stove, sunlight and damp.
- Throw away spices that are clumpy, mouldy or have lost their aroma, as moulds on spices can produce harmful toxins.
- Wash fresh herbs well and store them in the fridge.

## Questions people ask

### Can spices replace salt completely?

They can greatly reduce how much salt you need. Use iodised salt in small amounts and let spices carry the flavour.

### Is it safe to eat a lot of turmeric?

Turmeric used in cooking is part of a normal diet. High-dose supplements are different and need professional advice.`,
    references: refs(R.whoSodium, R.efhSalt, R.whoMycotoxins, NIN),
    related: ["reducing-salt", "healthy-cooking-methods", "traditional-indian-diet", "iodine"],
  },
];
