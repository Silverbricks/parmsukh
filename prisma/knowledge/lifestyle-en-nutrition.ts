// Lifestyle Guidance – English seed content: nutrition basics, macronutrients, fibre and digestion, hydration.
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedArticle, LifestyleCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, personalised diet or guaranteed results. Awaiting qualified review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  whoDiet: "Healthy diet (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
  whoCarbs: "Carbohydrate intake for adults and children: WHO guideline – World Health Organization, 2023. https://www.who.int/publications/i/item/9789240073593",
  whoFats: "Saturated fatty acid and trans-fatty acid intake for adults and children: WHO guideline – World Health Organization, 2023. https://www.who.int/publications/i/item/9789240073630",
  whoTrans: "Trans fat (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/trans-fat",
  whoDiarrhoea: "Diarrhoeal disease (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/diarrhoeal-disease",
  whoHeat: "Climate change, heat and health – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/climate-change-heat-and-health",
  ninDgi: "Dietary Guidelines for Indians – ICMR-National Institute of Nutrition, 2024. https://www.nin.res.in/dietaryguidelines/",
  fssai: "Food Safety and Standards Authority of India (FSSAI) – Government of India, accessed 2026. https://www.fssai.gov.in/",
  efhFoodGroups: "The five food groups – Eat for Health (NHMRC, Australian Government), accessed 2026. https://www.eatforhealth.gov.au/food-essentials/five-food-groups",
  efhServes: "Serve sizes – Eat for Health (NHMRC, Australian Government), accessed 2026. https://www.eatforhealth.gov.au/food-essentials/how-much-do-we-need-each-day/serve-sizes",
  efhHowMuch: "How much do we need each day? – Eat for Health (NHMRC, Australian Government), accessed 2026. https://www.eatforhealth.gov.au/food-essentials/how-much-do-we-need-each-day",
  efhDiscretionary: "Discretionary food and drink choices – Eat for Health (NHMRC, Australian Government), accessed 2026. https://www.eatforhealth.gov.au/food-essentials/discretionary-food-and-drink-choices",
  efhFat: "Fat – Eat for Health (NHMRC, Australian Government), accessed 2026. https://www.eatforhealth.gov.au/food-essentials/fat-salt-sugars-and-alcohol/fat",
  efhLabels: "How to understand food labels – Eat for Health (NHMRC, Australian Government), accessed 2026. https://www.eatforhealth.gov.au/eating-well/how-understand-food-labels",
  nrvProtein: "Nutrient Reference Values: Protein – NHMRC / Eat for Health (Australian Government), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/protein",
  nrvFibre: "Nutrient Reference Values: Dietary fibre – NHMRC / Eat for Health (Australian Government), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/dietary-fibre",
  nrvEnergy: "Nutrient Reference Values: Dietary energy – NHMRC / Eat for Health (Australian Government), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/dietary-energy",
  hsr: "Health Star Rating system – Australian Government, accessed 2026. https://www.healthstarrating.gov.au/",
  nhsEatwell: "The Eatwell Guide – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/the-eatwell-guide/",
  nhsLabels: "How to read food labels – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/how-to-read-food-labels/",
  nhsStarchy: "Starchy foods and carbohydrates – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/starchy-foods-and-carbohydrates/",
  nhsSugar: "Sugar: the facts – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/how-does-sugar-in-our-diet-affect-our-health/",
  nhsFibre: "How to get more fibre into your diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/digestive-health/how-to-get-more-fibre-into-your-diet/",
  nhsFats: "Fat: the facts – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/different-fats-nutrition/",
  nhsCalories: "Understanding calories – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/understanding-calories/",
  nhsDigestion: "Good foods to help your digestion – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/digestive-health/good-foods-to-help-your-digestion/",
  nhsConstipation: "Constipation – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/constipation/",
  nhsBowelCancer: "Symptoms of bowel cancer – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/bowel-cancer/symptoms/",
  nhsProbiotics: "Probiotics – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/probiotics/",
  nhsDehydration: "Dehydration – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/dehydration/",
  nhsDrinks: "Water, drinks and your health – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/",
  nhsHeat: "Heat exhaustion and heatstroke – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/heat-exhaustion-heatstroke/",
  hdKilojoules: "Kilojoules – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/kilojoules",
  hdConstipation: "Constipation – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/gastro-intestinal-illnesses/constipation",
  hdProbiotics: "Probiotics – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/probiotics",
  hdDehydration: "Dehydration – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/dehydration",
  hdWater: "Drinking water and your health – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/drinking-water-and-your-health",
  hdHeatstroke: "Heatstroke – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/weather-and-environment/heatstroke",
  bhcHealthyEating: "Healthy eating – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/healthy-eating",
  bhcLabels: "Food labels – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/food-labels",
  bhcProtein: "Protein – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/protein",
  bhcCarbsGi: "Carbohydrates and the glycaemic index – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/carbohydrates-and-the-glycaemic-index",
  bhcFat: "Dietary fat – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/dietary-fat",
  bhcFibre: "Dietary fibre – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/dietary-fibre",
  bhcConstipation: "Constipation – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/constipation",
  bhcWater: "Water – a vital nutrient – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/water-a-vital-nutrient",
  bhcHeat: "Heat-related health problems – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/heat-related-health-problems",
  nccihProbiotics: "Probiotics: usefulness and safety – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/probiotics-usefulness-and-safety",
  mlpProteins: "Dietary proteins – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/dietaryproteins.html",
  mlpCarbs: "Carbohydrates – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/carbohydrates.html",
  mlpFats: "Dietary fats – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/dietaryfats.html",
};
const refs = (...lines: string[]) => lines.join("\n");

export const LIFESTYLE_NUTRITION: SeedArticle<LifestyleCategorySlug>[] = [
  // ------------------------------------------------------------------ Nutrition basics
  {
    slug: "what-is-nutrition",
    category: "ls-nutrition-basics",
    sort: 1,
    title: "What is nutrition?",
    summary: "Nutrition is how the food and drink you take in gives your body energy and the building blocks it needs. Learn what a balanced diet means, the difference between macronutrients and micronutrients, and why variety matters.",
    seoTitle: "What Is Nutrition? Balanced Diet and Nutrients Explained",
    seoDescription: "A plain-language guide to nutrition: what a balanced diet is, macronutrients and micronutrients, and why eating a variety of foods matters.",
    facts: `Macronutrients: carbohydrates, protein and fats (needed in larger amounts)
Micronutrients: vitamins and minerals (needed in small amounts)
Also important: fibre and water
Key idea: variety across the food groups, most days`,
    body: `Nutrition is the way your body takes in food and drink and uses it to grow, move, repair itself and stay well. Good nutrition is not about one "super" food or a strict rule. It is about the overall pattern of what you eat over days and weeks.

## What it is

Food contains **nutrients**: substances your body needs but cannot make in large enough amounts on its own. They are often grouped like this:

- **Macronutrients** are needed in larger amounts and give your body energy. They are [carbohydrates](/lifestyle-guidance/nutrition/carbohydrates-explained), [protein](/lifestyle-guidance/nutrition/protein-explained) and [fats](/lifestyle-guidance/nutrition/dietary-fats-explained).
- **Micronutrients** are vitamins and minerals. You need only small amounts, but they do important jobs, such as helping make blood, keeping bones strong and supporting the immune system.
- **Fibre** and **water** are not counted as energy sources in the usual way, but your body needs both every day.

A **balanced diet** means eating a mix of foods that together give you enough of each nutrient, without too much of the things that can harm health over time, such as added sugar, salt and certain fats.

## Why it matters

What you eat affects how you feel today and your health in later life. The World Health Organization (WHO) says a healthy diet helps protect against malnutrition in all its forms and against long-term conditions such as heart disease, stroke, type 2 diabetes and some cancers.

[evidence:strong] Eating patterns rich in vegetables, fruits, pulses, whole grains and nuts, and lower in added sugar, salt and saturated and trans fats, are linked with better long-term health in many large studies and official guidelines.

## How it affects your body

- **Energy:** carbohydrates, fats and protein fuel everything from breathing to walking.
- **Growth and repair:** protein and many minerals help build and repair muscles, skin and other tissues.
- **Protection:** vitamins, minerals and fibre support the immune system, digestion and heart health.
- **Mood and focus:** regular, balanced meals help keep energy steady through the day.

## Why variety matters

No single food has every nutrient you need. Dal gives protein and fibre; green leafy sabzi gives folate and other vitamins; curd and milk give calcium; fruit gives vitamin C. Eating a range of foods from each [food group](/lifestyle-guidance/nutrition/understanding-food-groups), and a range of colours of vegetables and fruit, makes it more likely you get what you need.

i> Dietary guidelines from India (ICMR-National Institute of Nutrition), Australia (Eat for Health) and the UK (NHS Eatwell Guide) all share the same core message: plenty of vegetables, fruit, pulses and whole grains, with variety.

## Everyday habits that help

1. Build most meals around vegetables, pulses or other protein foods, and whole grains (for example roti made with whole wheat or millets, brown or parboiled rice).
2. Have fruit as a regular snack.
3. Choose water as your usual drink.
4. Cook at home when you can, using less salt, sugar and oil.
5. Eat at fairly regular times so you are not overly hungry.

## Common mistakes

- Thinking a single food or supplement can make up for an unbalanced diet.
- Cutting out whole food groups without a medical reason or advice from a dietitian.
- Relying on packaged snacks and sugary drinks for energy.

## When to get professional advice

Talk to a doctor or accredited dietitian if you have a long-term condition (such as diabetes, kidney disease or a heart condition), are pregnant or breastfeeding, are planning a big change in how you eat, or have lost weight without trying. Your needs may be different from general advice.

## Questions people ask

### Do I need to take vitamin tablets to be healthy?

Most people can get the nutrients they need from a varied diet. Some groups, such as pregnant women, may be advised to take specific supplements by their doctor. Ask a health professional before starting any supplement.

### Is there one perfect diet?

No. Many different eating patterns can be healthy. What they share is variety, plenty of plant foods and limited highly processed foods. See [balanced diet explained](/lifestyle-guidance/healthy-diet/balanced-diet-explained).

### Is home-cooked Indian food healthy?

It can be very healthy, especially when it includes dal, sabzi, whole grains and curd. Watch the amount of oil, ghee, salt and sugar used, and how often fried foods appear.`,
    references: refs(R.whoDiet, R.ninDgi, R.efhFoodGroups, R.nhsEatwell),
    related: ["understanding-food-groups", "balanced-diet-explained", "portion-sizes-and-food-quality", "carbohydrates-explained"],
  },
  {
    slug: "understanding-food-groups",
    category: "ls-nutrition-basics",
    sort: 2,
    title: "Understanding food groups",
    summary: "Food groups sort foods by the main nutrients they provide. Learn the main groups used in Indian, Australian and UK guidelines, what each one gives your body, and simple ways to include them every day.",
    seoTitle: "Food Groups Explained: What Each Group Gives You",
    seoDescription: "The main food groups, what nutrients each provides, vegetarian options, and easy ways to include all groups in Indian and everyday meals.",
    facts: `Main groups: vegetables and pulses, fruit, grains, protein foods, milk and alternatives
Also: small amounts of healthy oils, nuts and seeds
Limit: foods high in added sugar, salt and saturated fat
Vegetarian: pulses, dairy, nuts, seeds and soy cover protein needs`,
    body: `Food groups are a simple way to sort foods that give similar nutrients. If you eat from each group most days, you are more likely to get a balanced mix of what your body needs.

## What it is

Different countries draw their groups slightly differently, but they are very similar. The Australian Dietary Guidelines use **five food groups**:

1. **Vegetables and legumes/beans** (pulses such as dal, chana, rajma)
2. **Fruit**
3. **Grain (cereal) foods**, mostly wholegrain or high in fibre (wheat, rice, millets, oats)
4. **Lean meats and poultry, fish, eggs, tofu, nuts and seeds, and legumes/beans**
5. **Milk, yoghurt, cheese and/or alternatives**, mostly reduced fat

The ICMR-National Institute of Nutrition's Dietary Guidelines for Indians (2024) use a similar "my plate" idea, with vegetables and fruits filling a large share of the plate, plus cereals and millets, pulses and other protein foods, milk and curd, and small amounts of nuts, seeds and oils.

Foods that do not fit the groups, such as sweets, fried snacks, sugary drinks and alcohol, are called **discretionary** or "sometimes" foods.

## Why it matters

Each group gives a different set of nutrients:

- **Vegetables and pulses:** fibre, vitamins (such as folate and vitamin C), minerals and, for pulses, protein.
- **Fruit:** fibre, vitamin C and many plant compounds.
- **Grains:** energy, fibre (in whole grains) and B vitamins.
- **Protein foods:** protein, iron, zinc and, in animal foods, vitamin B12.
- **Milk, curd and alternatives:** calcium and protein.

[evidence:strong] National guidelines in India, Australia and the UK recommend eating from all the main food groups every day for good health.

## How it affects your body

Missing a group over a long time can leave gaps. For example, a diet low in vegetables and fruit is often low in fibre and some vitamins; a diet without dairy or fortified alternatives may be low in calcium.

## Everyday habits that help

- **Breakfast:** vegetable poha or upma with a glass of milk, or oats with fruit and nuts.
- **Lunch:** roti, dal, a seasonal sabzi, salad and curd.
- **Dinner:** rice or millet roti with rajma or chana, or fish or chicken, plus vegetables.
- **Snacks:** fruit, roasted chana, a handful of unsalted nuts.

A quick check at the end of the day: did you have vegetables or pulses, fruit, a grain food (ideally whole grain), a protein food, and milk, curd or an alternative? If one group was missing, try to include it tomorrow. Small, steady changes are easier to keep than big overhauls.

i> For vegetarians, pulses, dairy, soy, nuts and seeds can meet protein needs. Vegans should plan carefully for vitamin B12, calcium and iron, ideally with a dietitian's help.

## Common mistakes

- Filling most of the plate with rice or roti and only a small spoon of vegetables.
- Counting fruit juice as fruit: whole fruit keeps its fibre.
- Thinking "no food groups are missing" because a dish has a little of everything, when portions of vegetables are very small.

## When to get professional advice

See an accredited dietitian or doctor if you need to avoid a food group because of allergy, intolerance or a medical condition, so you can replace the nutrients safely.

## Questions people ask

### Are potatoes a vegetable?

Potatoes are vegetables, but because they are starchy, some guides (such as the NHS Eatwell Guide) group them with starchy foods. Enjoy them, but also include plenty of other vegetables.

### Where do ghee and oil fit?

They are not a separate food group. Small amounts of oils help you absorb some vitamins. See [dietary fats explained](/lifestyle-guidance/nutrition/dietary-fats-explained).

### How many serves do I need?

It depends on your age, sex, life stage and activity. Official tables, such as Eat for Health's recommended serves, give guidance for different groups.`,
    references: refs(R.efhFoodGroups, R.ninDgi, R.nhsEatwell, R.efhDiscretionary),
    related: ["what-is-nutrition", "portion-sizes-and-food-quality", "balanced-diet-explained", "vegetarian-diet"],
  },
  {
    slug: "calories-and-energy",
    category: "ls-nutrition-basics",
    sort: 3,
    title: "Calories and energy",
    summary: "Calories and kilojoules measure the energy in food and drink. Learn what they are, why energy needs differ from person to person, and why the quality of your food matters as much as the number.",
    seoTitle: "Calories and Kilojoules Explained in Plain Language",
    seoDescription: "What calories and kilojoules are, why energy needs vary between people, and why food quality matters as well as quantity.",
    facts: `1 kilocalorie (calorie) = 4.2 kilojoules
Energy comes from: carbohydrates, protein, fat (and alcohol)
Needs vary by: age, sex, body size, activity, pregnancy, health
Labels: energy is shown per serve and per 100 g or 100 mL`,
    body: `Your body needs energy for everything it does, even sleeping. That energy comes from food and drink and is measured in **calories** or **kilojoules**.

## What it is

- A **kilocalorie** (often just called a "calorie" or kcal) and a **kilojoule** (kJ) are two units for the same thing, like kilometres and miles.
- One kilocalorie equals 4.2 kilojoules. Indian and UK labels usually show kcal; Australian labels show kJ (sometimes kcal as well).
- Energy comes from **carbohydrates**, **protein** and **fat**. Alcohol also provides energy but no useful nutrients.

## Why it matters

Over time, if you take in more energy than your body uses, the extra is stored, mostly as body fat. If you take in less, your body uses its stores. This balance is one part of body weight, but it is not the whole story: sleep, stress, medicines, health conditions and genes also play a part. See [what affects body weight](/lifestyle-guidance/weight-management/what-affects-body-weight).

!> PARMSUKH does not give personal calorie targets. Energy needs differ a lot between people. If you need a target for a medical reason, an accredited dietitian or doctor can work one out with you.

## How it affects your body

Your energy needs depend on:

- **Age and sex**
- **Body size**
- **How active you are**
- **Life stage**, such as growth in childhood, pregnancy and breastfeeding
- **Health conditions** and some medicines

Children and teenagers need energy to grow. They should never be given adult weight-loss calorie limits.

## Quality matters, not just quantity

Two snacks can have the same calories but very different effects. A bowl of roasted chana gives protein and fibre and keeps you full. A sugary drink with the same energy gives little else and does not fill you up.

[evidence:strong] WHO recommends keeping free sugars below 10% of total energy intake, with further benefit below 5%, and keeping total fat to 30% or less of energy, mostly from unsaturated fats.

Foods with lots of energy but few nutrients are sometimes called "empty calories": sweets, fried snacks, sugary drinks and alcohol. Foods with fewer calories for their size, such as vegetables, fruit, dal and soups, let you eat a satisfying amount while getting plenty of nutrients.

## Everyday habits that help

1. Choose foods that are filling and nutritious: vegetables, pulses, whole grains, fruit, curd.
2. Notice drinks: sweet tea, soft drinks, juices and lassi with added sugar can add a lot of energy.
3. Use the per 100 g column on labels to compare similar foods. See [reading nutrition labels](/lifestyle-guidance/nutrition/reading-nutrition-labels).
4. Eat slowly and stop when comfortably full.
5. Keep active: movement uses energy and supports health in many other ways.

## Common mistakes

- Counting calories but ignoring nutrition.
- Skipping meals and then overeating later.
- Following very low-energy diets without medical supervision.
- Believing "low fat" always means "low energy": some low-fat foods have added sugar.

## When to get professional advice

Talk to a doctor or accredited dietitian if you have unplanned weight loss or gain, a medical condition affected by diet, a history of disordered eating, or if you are worried about a child's growth.

## Questions people ask

### Is counting calories necessary?

For most people, no. Focusing on balanced meals, portion sizes and regular activity is usually enough. Some people use energy tracking with professional guidance.

### Do calories at night count more?

The body uses energy across the whole day. Regular meal times may help appetite and sleep, but research on meal timing is still developing.

### Is "2,000 calories" on labels my target?

No. It is a reference figure used on some labels to compare foods. Your own needs may be higher or lower.`,
    references: refs(R.hdKilojoules, R.nhsCalories, R.whoDiet, R.nrvEnergy),
    related: ["portion-sizes-and-food-quality", "reading-nutrition-labels", "what-affects-body-weight", "sustainable-weight-management"],
  },
  {
    slug: "portion-sizes-and-food-quality",
    category: "ls-nutrition-basics",
    sort: 4,
    title: "Portion sizes and food quality",
    summary: "How much you eat and what kind of food you choose both matter. Learn simple ways to judge portions using your plate and hands, and how to pick better-quality foods without strict rules.",
    seoTitle: "Portion Sizes and Food Quality: A Simple Guide",
    seoDescription: "Easy ways to judge portion sizes, the plate method, and how to choose good-quality foods for Indian and everyday meals.",
    facts: `Plate idea: about half vegetables and fruit, a quarter grains, a quarter protein
Serve sizes: official guides use standard serves to compare
Quality: whole, minimally processed foods most of the time
Needs vary: age, sex, activity and life stage`,
    body: `Portion size is how much food you put on your plate. Food quality is how nourishing that food is. Together they shape your diet more than any single "good" or "bad" food.

## What it is

A **portion** is what you actually eat at one time. A **serve** is a standard amount used in guidelines to describe how much of a food group you need. For example, Eat for Health describes one serve of vegetables as about half a cup of cooked vegetables or cooked dried beans, peas or lentils, or one cup of green leafy or raw salad vegetables.

**Food quality** describes how much useful nutrition a food gives. Whole and minimally processed foods, such as vegetables, pulses, whole grains, fruit, nuts, eggs, fish and plain curd, are usually higher quality than heavily processed foods with lots of added sugar, salt or fat.

## Why it matters

Portion sizes in restaurants and packaged foods have grown over time. Large plates and "family" packs can lead us to eat more than we need without noticing.

[evidence:moderate] Studies show people tend to eat more when offered bigger portions or larger packages, so simple changes to plate and serving size can help.

## How it affects your body

Eating more energy than you use, day after day, can lead to weight gain. Eating too little, or eating low-quality foods, can leave gaps in nutrients. Better-quality foods tend to be more filling because of their fibre and protein.

## Everyday habits that help

**Use the plate method:**

- Fill about **half** the plate with vegetables (sabzi, salad) and some fruit.
- About a **quarter** with grains, ideally whole grains: roti, millet roti, brown or parboiled rice.
- About a **quarter** with protein: dal, chana, rajma, paneer, tofu, eggs, fish or chicken.
- Add curd or a glass of milk, and use small amounts of oil.

**Use your hands as a rough guide** (they grow with you): a fist of grains, a palm of protein, two handfuls of vegetables. This is a rough guide only, not a rule.

**Other ideas:**

1. Serve food in the kitchen rather than putting big dishes on the table.
2. Use a smaller plate or katori.
3. Eat slowly and wait a few minutes before taking a second helping.
4. Split restaurant meals or take half home.
5. At festivals and gatherings, take a small portion of the dishes you most enjoy rather than a large helping of everything.

i> Children need smaller portions than adults. Let them listen to their own hunger and fullness, and avoid forcing them to finish the plate.

## Common mistakes

- Judging portion by the packet: a packet of chips or biscuits may contain several serves.
- Large rice or roti portions with only a little dal and sabzi.
- Thinking "healthy" foods have no limit: nuts and ghee are nutritious but energy-dense.
- Eating straight from the packet while watching a screen.

## When to get professional advice

If you have diabetes, kidney disease, a heart condition or a history of disordered eating, an accredited dietitian can help you plan portions safely for your needs.

## Questions people ask

### How many rotis should I eat?

It depends on your age, activity, size and health. Rather than a fixed number, try filling half your plate with vegetables first, then add roti and dal to satisfy hunger.

### Is it okay to have sweets?

Yes, occasionally and in small portions. They are "sometimes" foods, not everyday foods.

### Are frozen vegetables lower quality?

No. Frozen vegetables and pulses are usually nutritious and convenient. Check labels for added salt or sauces.`,
    references: refs(R.efhServes, R.efhHowMuch, R.ninDgi, R.nhsEatwell),
    related: ["understanding-food-groups", "calories-and-energy", "meal-planning-basics", "balanced-diet-explained"],
  },
  {
    slug: "reading-nutrition-labels",
    category: "ls-nutrition-basics",
    sort: 5,
    title: "Reading nutrition labels",
    summary: "Food labels can help you compare products and choose ones with less salt, sugar and saturated fat and more fibre. Learn how to read Indian (FSSAI) and Australian labels in general terms.",
    seoTitle: "How to Read Nutrition Labels: India and Australia",
    seoDescription: "How to read packaged food labels in India and Australia: the nutrition panel, per 100 g column, ingredients list, dates and front-of-pack symbols.",
    facts: `Compare: use the per 100 g (or 100 mL) column
Ingredients: listed in order of weight, largest first
India: FSSAI logo and licence number, veg/non-veg symbol, nutrition information
Australia: Nutrition Information Panel, Health Star Rating (voluntary)`,
    body: `Packaged foods carry a lot of information. Knowing where to look helps you choose foods that fit a healthy diet, and spot clever marketing.

## What it is

Most packaged foods in India and Australia must show:

- **Name of the food** and who made it
- **Ingredients list**, in order of weight (the first ingredient is the largest)
- **Nutrition information**: energy, protein, carbohydrate, sugars, fat, saturated fat and sodium (salt), often with more nutrients such as fibre
- **Date marking**: "use by" or "best before"
- **Allergens**, such as milk, nuts, wheat (gluten), soy or eggs

**In India**, food labels are regulated by the Food Safety and Standards Authority of India (FSSAI). Look for the FSSAI logo and licence number, the green (vegetarian) or brown (non-vegetarian) symbol, and the nutrition information table.

**In Australia and New Zealand**, packaged foods carry a **Nutrition Information Panel**, showing amounts per serve and per 100 g (or 100 mL). Many also show a voluntary **Health Star Rating** on the front, from half a star to five stars.

## Why it matters

[evidence:moderate] Using nutrition panels to compare similar foods helps people choose products with less saturated fat, salt and added sugar, and more fibre, as recommended by national guidelines.

## How to read the label

1. **Look at the serving size.** The packet may contain several serves.
2. **Use the per 100 g column to compare** similar products, such as two breakfast cereals or two brands of namkeen. Serve sizes vary, but 100 g is the same for both.
3. **Check sodium.** Lower is better. Packaged snacks, pickles, instant noodles and sauces are often high in salt.
4. **Check sugars.** The label shows total sugars, which includes natural sugars in milk and fruit. Look at the ingredients for added sugars: sugar, jaggery, glucose, syrup, honey, dextrose and many other names.
5. **Check saturated fat and trans fat.** Choose lower saturated fat. Look for hydrogenated or partially hydrogenated oils and vanaspati in the ingredients.
6. **Look for fibre.** Higher fibre is usually better in breads, cereals and atta products.
7. **Read the ingredients list.** If sugar, refined flour (maida) or oil is near the top, that food has a lot of it.

S> The Health Star Rating is useful for comparing similar packaged foods, such as one muesli with another. It is less useful for comparing different types of foods, and fresh foods without labels are often the healthiest choices.

## Common mistakes

- Trusting front-of-pack claims like "natural", "multigrain", "baked not fried" or "no added sugar" without reading the panel. "No added sugar" can still be high in natural sugar; "multigrain" may still be mostly refined flour.
- Comparing per-serve numbers between products with different serve sizes.
- Forgetting that a "low fat" product can be high in sugar or salt.
- Confusing **best before** (quality) with **use by** (safety). Do not eat food after its use-by date.

## When to get professional advice

If you have a food allergy, coeliac disease, diabetes, kidney disease or high blood pressure, ask a dietitian or doctor which parts of the label matter most for you. Always check allergen statements carefully.

## Questions people ask

### What does "% Daily Value" or "%DI" mean?

It shows how much of a reference amount one serve provides. The reference is for an average adult, so your own needs may differ. It is most useful for comparing products.

### Is sodium the same as salt?

Salt is sodium chloride. Labels list sodium. Lower-sodium choices help reduce salt intake. See [reducing salt](/lifestyle-guidance/special-topics/reducing-salt).

### Do fresh foods need labels?

Fresh vegetables, fruit and unpackaged foods usually have no panel. They are often the best choices anyway.`,
    references: refs(R.fssai, R.efhLabels, R.bhcLabels, R.hsr, R.nhsLabels),
    related: ["calories-and-energy", "reducing-salt", "reducing-added-sugar", "portion-sizes-and-food-quality"],
  },

  // ------------------------------------------------------------------ Macronutrients
  {
    slug: "carbohydrates-explained",
    category: "ls-macronutrients",
    sort: 1,
    title: "Carbohydrates explained",
    summary: "Carbohydrates are the body's main source of energy. Learn the difference between simple and complex carbohydrates, why whole grains and fibre matter, how to limit refined sugar, and better everyday sources.",
    seoTitle: "Carbohydrates Explained: Whole Grains, Fibre and Sugar",
    seoDescription: "Simple vs complex carbohydrates, whole grains, fibre, refined sugar and better carbohydrate sources for Indian and everyday meals.",
    facts: `Main job: energy, especially for brain and muscles
Better sources: whole grains, millets, pulses, vegetables, fruit, milk
Limit: added (free) sugars and refined flour
WHO: free sugars below 10% of energy, ideally below 5%`,
    body: `Carbohydrates ("carbs") are found in grains, pulses, vegetables, fruit, milk and sugar. They are the body's main source of energy. The type and quality of carbohydrate matters more than cutting carbs out.

## What it is

- **Simple carbohydrates (sugars)** include glucose, fructose (in fruit) and lactose (in milk), and table sugar, jaggery and honey.
- **Complex carbohydrates (starches)** are long chains of sugars found in rice, wheat, millets, potatoes and pulses.
- **Fibre** is a type of carbohydrate your body cannot fully digest. It helps digestion and keeps you full. See [dietary fibre](/lifestyle-guidance/nutrition/dietary-fibre).

**Whole grains** keep all parts of the grain (bran, germ and endosperm), so they contain more fibre, vitamins and minerals. Examples: whole-wheat atta, brown or red rice, oats, jowar, bajra, ragi and other millets, dalia.

**Refined grains** have the bran and germ removed. Examples: maida, white bread, most biscuits.

**Free sugars** are sugars added to foods and drinks plus those in honey, syrups and fruit juice. Sugars inside whole fruit and plain milk are not counted as free sugars.

## Why it matters

[evidence:strong] WHO recommends that adults and children limit free sugars to less than 10% of total energy intake, and suggests further reducing to below 5% for extra benefit. WHO's 2023 carbohydrate guideline recommends that carbohydrate come mainly from whole grains, vegetables, fruits and pulses.

Too much free sugar is linked to tooth decay and unhealthy weight gain. Diets rich in whole grains and fibre are linked to lower risk of heart disease, type 2 diabetes and bowel cancer.

## How it affects your body

Your body breaks most carbohydrates down into glucose, which enters the blood and is used for energy. Refined carbs and sugary drinks are absorbed quickly and can cause a faster rise in blood glucose. Whole grains, pulses and high-fibre foods are digested more slowly, giving steadier energy.

i> The glycaemic index (GI) ranks foods by how quickly they raise blood glucose. It can be a useful extra tool, but overall food quality and portion size matter more than GI alone.

## Everyday habits that help

1. Swap maida for whole-wheat atta, or mix in millet flours.
2. Try brown, red or parboiled rice sometimes, or mix with white rice.
3. Add dal, chana or rajma to meals: they give carbohydrate with protein and fibre.
4. Eat whole fruit rather than juice.
5. Reduce sugar in tea and coffee gradually.
6. Keep sweets, mithai and sugary drinks for occasional treats.

## Common mistakes

- Cutting out all carbohydrates. This can mean missing fibre, B vitamins and energy, and is hard to keep up.
- Thinking jaggery, honey or "raw" sugar is much healthier than white sugar. They are all still free sugars.
- Believing "multigrain" always means whole grain. Check the ingredients.
- Very large portions of rice or roti with little vegetables or protein.

## When to get professional advice

If you have diabetes, prediabetes or are at risk of them, talk to your doctor or an accredited dietitian about carbohydrate amounts and timing. Do not change your diabetes medicines or prescribed eating plan on your own.

## Questions people ask

### Is rice bad for you?

No. Rice is a staple for billions of people. Choose sensible portions, pair it with dal, vegetables and protein, and try less-polished varieties sometimes.

### Are low-carb diets better?

Some people with specific conditions use them under medical guidance. There is no single diet that is right for everyone. Balanced eating with good-quality carbs suits most people.

### Is fruit too sugary?

Whole fruit contains natural sugar along with fibre, vitamins and water. Guidelines encourage eating fruit every day.`,
    references: refs(R.whoCarbs, R.whoDiet, R.nhsStarchy, R.nhsSugar, R.bhcCarbsGi),
    related: ["dietary-fibre", "whole-grains", "reducing-added-sugar", "low-sugar-eating"],
  },
  {
    slug: "protein-explained",
    category: "ls-macronutrients",
    sort: 2,
    title: "Protein explained",
    summary: "Protein helps build and repair muscles, skin, blood and many other tissues. Learn about animal and plant proteins, good vegetarian and vegan sources, protein for muscle health and recovery, and what official reference values say.",
    seoTitle: "Protein Explained: Animal, Plant and Vegetarian Sources",
    seoDescription: "What protein does, animal and plant sources, vegetarian and vegan options, muscle health and official protein reference values.",
    facts: `Main job: build and repair body tissues; make enzymes and hormones
Animal sources: milk, curd, paneer, eggs, fish, chicken, meat
Plant sources: dal, chana, rajma, soy, tofu, nuts, seeds, whole grains
Australian RDI (19–70 yrs): 0.84 g/kg body weight men, 0.75 g/kg women; higher over 70`,
    body: `Protein is in every cell of your body. It helps build muscles, bones, skin, hair and blood, and it makes enzymes and hormones. Most people who eat a varied diet get enough protein, but some groups need to plan more carefully.

## What it is

Proteins are made of smaller units called **amino acids**. Some amino acids are "essential", meaning you must get them from food.

- **Animal proteins** (milk, curd, paneer, cheese, eggs, fish, chicken, meat) contain all essential amino acids in good amounts.
- **Plant proteins** (dal, chana, rajma, soy, tofu, peanuts, nuts, seeds, whole grains and millets) can also meet needs. Eating a mix over the day, such as dal with rice or roti, provides a good balance of amino acids.

## Why it matters

Your body uses protein to repair tissues every day, fight infection, and keep muscles working. Needs are higher during growth, pregnancy and breastfeeding, and in older age.

[evidence:strong] Australia's Nutrient Reference Values set a Recommended Dietary Intake (RDI) for adults aged 19–70 of about 0.84 g of protein per kg of body weight a day for men and 0.75 g per kg for women. For adults over 70 the RDI is higher: about 1.07 g/kg for men and 0.94 g/kg for women. These are population reference values for healthy people, not personal targets. Needs differ for children, pregnancy, breastfeeding and some health conditions; see the official table.

WHO notes that protein making up about 10–15% of total daily energy is generally enough for adults.

## How it affects your body

- **Muscle health:** muscles need protein plus regular activity, especially strength exercise, to stay strong.
- **Recovery:** after illness, surgery or hard exercise, the body uses protein for repair.
- **Feeling full:** protein-rich meals tend to keep you satisfied longer.
- **Ageing:** older adults can lose muscle more easily, so enough protein and regular strength activity matter more with age. See [fitness for older adults](/lifestyle-guidance/exercise/fitness-for-older-adults).

## Everyday habits that help

**Vegetarian ideas:** dal or sambar with each main meal; chana, rajma or lobia curries; curd or buttermilk; paneer bhurji; besan chilla; sprouts chaat; peanuts or roasted chana as snacks.

**Vegan ideas:** soy chunks, tofu, tempeh, all pulses, peanuts, nuts, seeds (pumpkin, sunflower, flax), and whole grains. Vegans should plan for vitamin B12, calcium and iron with a dietitian.

**Non-vegetarian ideas:** eggs, fish, chicken. Choose lean cuts and limit processed meats.

Spread protein across the day rather than eating most of it at one meal.

i> After exercise, a normal balanced meal or snack (for example curd with fruit, or dal and roti) is enough for most people. Protein powders are not needed for general fitness.

## Common mistakes

- Thinking vegetarians cannot get enough protein. Planned vegetarian diets can meet needs.
- Relying on protein shakes or bars instead of food.
- Eating mainly cereals with only a little dal.
- Choosing processed meats such as sausages and salami often: these are linked to higher health risks.

## When to get professional advice

Talk to your doctor or an accredited dietitian before increasing protein if you have kidney disease, as you may need a specific amount. Get advice too if you are losing weight or muscle without trying, recovering from illness, or eating a vegan diet during pregnancy.

## Questions people ask

### Do I need protein supplements to build muscle?

Most people can meet their needs from food. Regular strength exercise matters more. Supplements are not routinely needed.

### Is too much protein harmful?

For healthy people, moderately higher intakes from food are generally fine. People with kidney disease may need to limit protein; follow your doctor's advice.

### Is paneer a good protein?

Yes. Paneer gives protein and calcium, but it is also high in saturated fat, so enjoy it in sensible portions alongside pulses and other sources.`,
    references: refs(R.nrvProtein, R.whoDiet, R.bhcProtein, R.mlpProteins, R.ninDgi),
    related: ["plant-proteins", "protein-rich-foods", "vegetarian-diet", "strength-training-basics"],
  },
  {
    slug: "dietary-fats-explained",
    category: "ls-macronutrients",
    sort: 3,
    title: "Dietary fats explained",
    summary: "Fats give energy, help absorb some vitamins and are part of every cell. Learn about saturated, unsaturated and trans fats, omega-3 and omega-6, cooking oils including ghee and mustard oil, and nuts and seeds.",
    seoTitle: "Dietary Fats Explained: Good Fats, Ghee and Cooking Oils",
    seoDescription: "Saturated, unsaturated and trans fats, omega-3 and omega-6, cooking oils, ghee and mustard oil, and nuts and seeds, explained simply.",
    facts: `Choose more: unsaturated fats (nuts, seeds, most vegetable oils, fish)
Limit: saturated fat (ghee, butter, cream, coconut and palm oil, fatty meat)
Avoid: industrial trans fat (partially hydrogenated oils, vanaspati)
WHO: total fat 30% or less of energy; saturated below 10%; trans below 1%`,
    body: `Fat is not the enemy. Your body needs some fat to work well. What matters most is the **type** of fat and the **amount**.

## What it is

- **Unsaturated fats** are usually liquid at room temperature. They include:
  - **Monounsaturated fats**: in groundnut (peanut), mustard, olive and rice bran oils, avocado and most nuts.
  - **Polyunsaturated fats**: in sunflower, soybean, safflower and sesame oils, walnuts, flaxseed and fish. These include the essential **omega-3** and **omega-6** fats your body cannot make.
- **Saturated fats** are usually solid at room temperature: ghee, butter, cream, full-fat cheese, fatty meat, coconut oil and palm oil.
- **Trans fats**: industrial trans fats come from partially hydrogenated oils. WHO lists vanaspati, vegetable shortening, some margarines, fried foods and baked goods such as biscuits as common sources.

**Omega-3 fats** are found in oily fish (such as sardines, mackerel and salmon) and in plant foods such as flaxseed, walnuts, chia seeds and mustard and soybean oils. **Omega-6 fats** are found in many vegetable oils, nuts and seeds.

## Why it matters

[evidence:strong] WHO recommends adults keep total fat to 30% or less of energy, saturated fat below 10% and trans fat below 1%, and replace saturated and trans fats with unsaturated fats, especially polyunsaturated fats.

Too much saturated and trans fat can raise LDL ("bad") cholesterol, which increases the risk of heart disease and stroke. Trans fats are the most harmful, and many countries, including India, now limit them in foods.

## How it affects your body

Fats give energy, help you absorb vitamins A, D, E and K, and form part of cell walls and hormones. Fat is energy-dense, so even healthy oils add up quickly.

i> Swapping is the key idea. Replacing some saturated fat (such as ghee, butter or fatty meat) with unsaturated fat (such as vegetable oils, nuts, seeds or fish) helps heart health more than simply cutting fat and eating more refined carbohydrates instead.

## Cooking oils, ghee and mustard oil

T> In many Indian homes, ghee is valued as a traditional, nourishing food, and mustard oil is a favourite in Punjabi, Bengali and other kitchens.

- **Ghee and butter** are high in saturated fat. They can be part of a balanced diet in small amounts, but are best not used as the main everyday cooking fat.
- **Mustard oil** is mostly unsaturated and contains some plant omega-3. Like any oil, use it in measured amounts.
- **Rotating or mixing oils** (for example groundnut, mustard, rice bran, sesame, soybean) is suggested by the ICMR-NIN guidelines to get a balance of fats.
- **Coconut and palm oil** are high in saturated fat.
- **Reuse of frying oil** many times is best avoided.

## Nuts and seeds

A small handful of unsalted nuts (almonds, walnuts, peanuts) or seeds (flax, sesame, pumpkin, sunflower) gives unsaturated fats, protein and fibre. They are energy-dense, so a small amount is enough.

## Everyday habits that help

1. Measure oil with a spoon rather than pouring from the bottle.
2. Use cooking methods that need less oil: steaming, roasting, grilling, tadka with a small amount of oil.
3. Keep deep-fried foods (pakoras, puris, samosas) for occasional treats.
4. Check labels for "partially hydrogenated" oils and vanaspati.
5. If you eat fish, include oily fish sometimes.

## Common mistakes

- Choosing "fat-free" products that are high in sugar.
- Believing coconut oil or ghee are "healthy" in unlimited amounts.
- Thinking all fats are bad and avoiding nuts and healthy oils.

## When to get professional advice

If you have high cholesterol, heart disease or diabetes, ask your doctor or an accredited dietitian about the best fats and amounts for you. Do not stop cholesterol-lowering medicines in favour of diet changes.

## Questions people ask

### Is ghee good or bad?

Neither. It is a traditional food high in saturated fat. Small amounts in a balanced diet are fine for most people.

### Do I need fish oil capsules?

Most people do not need them routinely. Eating fish, nuts and seeds is a good way to get omega-3s. Ask a doctor before starting any supplement.

### What is the best cooking oil?

No single oil is best. Use a variety of unsaturated oils in small amounts.`,
    references: refs(R.whoFats, R.whoTrans, R.efhFat, R.nhsFats, R.bhcFat),
    related: ["oils-and-healthy-fats", "nuts-and-seeds", "heart-healthy-eating", "healthy-cooking-methods"],
  },

  // ------------------------------------------------------------------ Fibre and digestion
  {
    slug: "dietary-fibre",
    category: "ls-fibre-digestion",
    sort: 1,
    title: "Dietary fibre",
    summary: "Fibre is the part of plant foods your body cannot fully digest. It keeps bowels regular, feeds gut bacteria and supports heart health. Learn the types of fibre, how much is recommended and easy ways to eat more.",
    seoTitle: "Dietary Fibre: Why It Matters and How to Eat More",
    seoDescription: "What dietary fibre is, soluble and insoluble fibre, official intake guidance, and easy Indian and everyday foods to get more fibre.",
    facts: `Found in: whole grains, millets, pulses, vegetables, fruit, nuts, seeds
WHO: at least 25 g naturally occurring fibre a day for people over 10
Australia (adults): Adequate Intake 30 g a day men, 25 g a day women
Tip: increase slowly and drink fluids`,
    body: `Fibre is found only in plant foods. Unlike most of what you eat, it passes through your stomach and small intestine largely undigested. That is exactly why it is so useful.

## What it is

There are two main types, and most plant foods contain both:

- **Soluble fibre** absorbs water and forms a gel. It is found in oats, barley, pulses (dal, rajma, chana), apples, citrus fruit and psyllium (isabgol).
- **Insoluble fibre** adds bulk and helps food move through the gut. It is found in whole-wheat atta, bran, millets, nuts, seeds, and the skins of vegetables and fruit.

**Resistant starch**, found in cooled cooked rice and potatoes, under-ripe bananas and pulses, also acts like fibre.

## Why it matters

[evidence:strong] WHO recommends that people over 10 years of age eat at least 25 g of naturally occurring dietary fibre a day, with lower amounts for younger children. Australia's Nutrient Reference Values set an Adequate Intake for adults of 30 g a day for men and 25 g a day for women.

Diets high in fibre are linked to lower risk of heart disease, stroke, type 2 diabetes and bowel cancer. Most people eat less fibre than recommended.

## How it affects your body

- **Bowel health:** fibre softens and bulks up stools, helping prevent [constipation](/lifestyle-guidance/nutrition/constipation-and-bowel-habits).
- **Gut bacteria:** some fibres feed helpful bacteria in the large bowel. See [gut health and digestion](/lifestyle-guidance/nutrition/gut-health-and-digestion).
- **Blood glucose and cholesterol:** soluble fibre can slow sugar absorption and help lower LDL cholesterol.
- **Fullness:** high-fibre foods help you feel satisfied.

## Everyday habits that help

1. Choose whole-wheat or millet roti over maida-based breads.
2. Add a bowl of dal, sambar, chana or rajma to most meals.
3. Fill half your plate with vegetables and salad.
4. Eat whole fruit, with the skin where it is edible (apple, pear, guava).
5. Snack on roasted chana, sprouts, nuts or seeds.
6. Add oats, dalia or flaxseed to breakfast.

**A simple high-fibre day might look like:** oats or vegetable dalia with fruit for breakfast; whole-wheat roti, rajma, a green sabzi and salad for lunch; a guava or a handful of roasted chana as a snack; and millet roti or brown rice with dal and mixed vegetables for dinner. This is an example of variety, not a set meal plan.

**Reading labels:** for breads, atta and breakfast cereals, compare the fibre per 100 g and choose the higher one. See [reading nutrition labels](/lifestyle-guidance/nutrition/reading-nutrition-labels).

i> Increase fibre slowly over a few weeks and drink enough fluids. A sudden big increase can cause wind and bloating while your gut adjusts.

## Common mistakes

- Relying on fibre supplements instead of foods.
- Choosing juice instead of whole fruit.
- Adding lots of bran quickly without enough fluids.
- Assuming "brown" bread is whole grain: check that whole wheat is the first ingredient.

## When to get professional advice

See a doctor if you have ongoing bloating, pain, diarrhoea or changes in bowel habit. People with some bowel conditions (such as inflammatory bowel disease or after bowel surgery) may need a specific fibre plan from a doctor or dietitian.

## Questions people ask

### Is isabgol (psyllium) safe to use?

Psyllium is a soluble fibre that some people use for constipation. Take it with plenty of water and check with a pharmacist or doctor if you take other medicines or have a bowel condition.

### Can children eat high-fibre foods?

Yes, as part of a varied diet. Children need less fibre than adults. Avoid adding bran or supplements for children without advice.

### Do cooked vegetables lose fibre?

Cooking softens fibre but does not remove much of it. Both raw and cooked vegetables are good choices.`,
    references: refs(R.whoDiet, R.nrvFibre, R.nhsFibre, R.bhcFibre),
    related: ["gut-health-and-digestion", "constipation-and-bowel-habits", "high-fibre-eating", "whole-grains"],
  },
  {
    slug: "gut-health-and-digestion",
    category: "ls-fibre-digestion",
    sort: 2,
    title: "Gut health and digestion",
    summary: "Your gut breaks down food, absorbs nutrients and is home to trillions of bacteria. Learn how digestion works, what supports a healthy gut, common myths, and symptoms that need a doctor.",
    seoTitle: "Gut Health and Digestion: What Really Helps",
    seoDescription: "How digestion works, the gut microbiome, everyday habits that support gut health, common myths, and when digestive symptoms need a doctor.",
    facts: `Gut: mouth, oesophagus, stomach, small and large intestine
Microbiome: trillions of bacteria, mostly in the large bowel
Helps: fibre, variety of plant foods, fluids, activity, regular meals
See a doctor: blood in stool, weight loss without trying, ongoing changes`,
    body: `"Gut health" is a popular phrase. In simple terms, it means your digestive system works comfortably and does its job: breaking down food, absorbing nutrients and getting rid of waste.

## What it is

The digestive system runs from the mouth to the bottom. Food is chewed, mixed with stomach acid, broken down further and absorbed in the small intestine. What is left, including fibre, moves into the large bowel (colon), where water is absorbed and stools form.

The large bowel is home to trillions of bacteria and other microbes, known as the **gut microbiome**. They help break down some fibres and make substances that may support bowel and overall health.

## Why it matters

Comfortable digestion affects how you feel each day. Common problems such as heartburn, bloating, wind, constipation and diarrhoea are usually short-lived and linked to diet, stress or routine. Ongoing symptoms can be a sign of a condition that needs checking.

[evidence:moderate] A diet rich in fibre and a variety of plant foods is linked to a more diverse gut microbiome. Research on exactly how this affects long-term health is still developing.

## How it affects your body

- Fibre and fluid help stools move regularly.
- Fatty, very spicy or large meals can trigger heartburn in some people.
- Stress and anxiety can affect the gut, causing pain or changes in bowel habit.
- Physical activity helps the bowel move.
- Some medicines (for example certain pain relievers or iron tablets) can affect digestion. Do not stop prescribed medicines; talk to your doctor or pharmacist.

## Everyday habits that help

1. **Eat plenty of fibre** from whole grains, pulses, vegetables and fruit. See [dietary fibre](/lifestyle-guidance/nutrition/dietary-fibre).
2. **Aim for variety** of plant foods across the week.
3. **Drink enough fluids**, mostly water.
4. **Eat at regular times** and do not rush meals.
5. **Stay active**: a walk after meals helps many people.
6. **Include fermented foods** such as curd if you enjoy them. See [prebiotics, probiotics and fermented foods](/lifestyle-guidance/nutrition/prebiotics-probiotics-and-fermented-foods).
7. **Limit alcohol** and avoid smoking.
8. **Manage stress** and get enough sleep.

T> Many Indian households use jeera, ajwain, saunf or hing to ease digestion after meals. These are part of food culture; strong scientific evidence for most digestive benefits is limited, and they should not delay seeing a doctor for persistent symptoms.

## Common mistakes

- Buying expensive "gut detox" or "cleanse" products: the bowel and liver clean the body naturally, and these products have no reliable evidence.
- Cutting out many foods because of bloating without advice. This can lead to a less healthy diet.
- Ignoring ongoing symptoms because they seem minor.

## When to get professional advice

See a doctor if you have:

- Blood in your stools or black, tarry stools
- Weight loss without trying
- A change in bowel habit lasting more than a few weeks
- Ongoing heartburn, difficulty swallowing or vomiting
- Severe or persistent tummy pain

E> Seek urgent medical help for severe tummy pain, vomiting blood, or heavy bleeding from the bottom. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Questions people ask

### What is irritable bowel syndrome (IBS)?

IBS is a common condition causing tummy pain, bloating and changes in bowel habit. A doctor should confirm it, as other conditions can look similar.

### Is curd good for digestion?

Many people find curd easy to digest, and it provides protein and calcium. Evidence for specific gut benefits varies.

### Should I avoid spicy food?

Only if it bothers you. Some people find spicy or fatty foods trigger heartburn.`,
    references: refs(R.nhsDigestion, R.nhsFibre, R.nhsBowelCancer, R.whoDiet),
    related: ["dietary-fibre", "prebiotics-probiotics-and-fermented-foods", "constipation-and-bowel-habits", "managing-everyday-stress"],
  },
  {
    slug: "constipation-and-bowel-habits",
    category: "ls-fibre-digestion",
    sort: 3,
    title: "Constipation and bowel habits",
    summary: "Normal bowel habits vary from person to person. Learn what constipation is, common causes, everyday habits that help, and the warning signs that mean you should see a doctor.",
    seoTitle: "Constipation and Healthy Bowel Habits",
    seoDescription: "What normal bowel habits are, causes of constipation, fibre, fluids and routine that help, and red-flag symptoms that need a doctor.",
    facts: `Constipation: pooing fewer than 3 times a week, or hard, difficult stools
Helps: fibre, fluids, activity, not ignoring the urge
Red flags: blood in stool, weight loss without trying, lasting change, severe pain
Older adults and people with dementia: may not report constipation`,
    body: `Bowel habits differ a lot between people. Some go two or three times a day; others every two or three days. What matters is what is normal **for you**, and noticing changes.

## What it is

The NHS describes constipation as not pooing at least three times in a week, or pooing less often than usual, with stools that are hard, dry or lumpy, straining or pain, or a feeling of not fully emptying the bowel. You may also feel bloated or have a tummy ache.

## Why it matters

Constipation is very common and usually not serious. But it can be uncomfortable and, if it lasts, can lead to piles (haemorrhoids) or small tears around the bottom. In older adults it may cause confusion or falls, and it can be missed in people with dementia or learning disabilities.

## Common causes

- Not enough fibre
- Not drinking enough fluids
- Not moving much, or long periods of sitting or bed rest
- Ignoring the urge to go, or changes in routine (travel, shift work)
- Stress or anxiety
- Pregnancy
- Some medicines, such as certain pain relievers, iron tablets and some antacids. Do not stop a prescribed medicine; ask your doctor or pharmacist.
- Some health conditions, such as an underactive thyroid or bowel conditions

## Everyday habits that help

1. **Increase fibre gradually**: whole-wheat or millet roti, dal, vegetables, fruit such as guava, papaya and pears, and oats.
2. **Drink enough fluids** through the day, mostly water.
3. **Move more**: daily walking helps the bowel.
4. **Do not ignore the urge** to go, and give yourself time.
5. **Try a regular toilet time**, such as after breakfast.
6. **Posture**: resting your feet on a low stool so your knees are above your hips may make it easier.

[evidence:moderate] Increasing fibre and fluids and keeping active are the first steps recommended by health services for constipation in adults.

i> A pharmacist can advise on short-term laxatives if lifestyle changes are not enough. Children, pregnant women and people with other conditions should get advice before using laxatives.

## Common mistakes

- Using laxatives or "herbal cleanses" for a long time without advice.
- Adding lots of fibre suddenly with little water.
- Straining hard on the toilet.
- Ignoring red-flag symptoms because constipation is "normal".

## When to get professional advice

E> See a doctor promptly if you notice **blood in your stool** (red or black), **weight loss without trying**, a **persistent change in bowel habit** that is unusual for you, or **severe tummy pain**. Seek emergency care for heavy bleeding from the bottom, severe pain with a swollen tummy, or being unable to pass wind or stool with vomiting. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

Also see a doctor if constipation is new and lasts more than a couple of weeks, keeps coming back, does not improve with self-care, or if you also feel very tired or short of breath. These symptoms usually have harmless causes, but they should be checked.

## Questions people ask

### Is it a problem if I do not go every day?

Not necessarily. If your pattern is regular and comfortable for you, that is usually fine.

### Does drinking warm water in the morning help?

Some people find a warm drink in the morning helps them go. It is safe to try, though scientific evidence is limited.

### Can children get constipation?

Yes, it is common in children. Talk to a doctor if it lasts, is painful, or if there is blood. Do not give adult laxatives to children without advice.`,
    references: refs(R.nhsConstipation, R.hdConstipation, R.bhcConstipation, R.nhsBowelCancer),
    related: ["dietary-fibre", "gut-health-and-digestion", "hydration-and-your-body", "walking-for-health"],
  },
  {
    slug: "prebiotics-probiotics-and-fermented-foods",
    category: "ls-fibre-digestion",
    sort: 4,
    title: "Prebiotics, probiotics and fermented foods",
    summary: "Prebiotics feed helpful gut bacteria; probiotics are live microbes; fermented foods like curd, kanji and idli or dosa batter are part of many diets. Learn what the evidence really says.",
    seoTitle: "Prebiotics, Probiotics and Fermented Foods: The Evidence",
    seoDescription: "What prebiotics, probiotics and fermented foods are, Indian examples like curd and kanji, and an honest look at the evidence.",
    facts: `Prebiotics: fibres that feed gut bacteria (onion, garlic, banana, oats, pulses)
Probiotics: live microbes in some foods and products
Fermented foods: curd, buttermilk, kanji, idli and dosa batter, dhokla
Evidence: promising for some uses, weak or absent for many claims`,
    body: `Gut bacteria are a hot topic, and shops are full of products that claim to "boost" them. Here is what these terms mean and what the evidence actually shows.

## What it is

- **Prebiotics** are types of fibre that feed helpful bacteria in your large bowel. Foods with prebiotic fibres include onion, garlic, leeks, bananas (especially slightly green), oats, barley, pulses and whole grains.
- **Probiotics** are live microorganisms that may give a health benefit when eaten in enough amounts. They are found in some yoghurts and fermented milk drinks and are sold as supplements.
- **Fermented foods** are made using microbes. In India these include **curd (dahi)**, **buttermilk (chaas)**, **kanji** (a fermented carrot or beetroot drink), **idli and dosa batter**, **dhokla** and some pickles. Not all fermented foods contain live microbes when eaten: cooking (as with idli and dosa) kills most of them.

## Why it matters

Gut bacteria help break down fibre and may influence digestion and immunity. Researchers are still working out which bacteria matter and how.

## What the evidence says

[evidence:strong] Eating plenty of fibre from varied plant foods supports bowel health, and guidelines recommend it for everyone.

[evidence:moderate] Some specific probiotic strains may reduce the risk of diarrhoea linked to antibiotics in some people. Results depend on the strain and product.

[evidence:limited] Probiotics may ease some symptoms of irritable bowel syndrome for some people, but results are mixed and it is unclear which strains work best.

[evidence:limited] Fermented foods are linked to a more diverse gut microbiome in early studies, but their long-term health effects are not yet clear.

[evidence:none] There is no good evidence that probiotics help treat eczema, and claims that probiotics or "gut cleanses" treat many unrelated conditions are not supported.

S> The NHS notes that probiotics are generally classed as food rather than medicine, so they are not tested in the same way. The label may not match what is inside, and the bacteria may not survive to reach the gut. A benefit seen with one strain does not mean another strain will work.

## How it affects your body

Curd and buttermilk provide protein, calcium and, if not heated, live bacteria. Fermentation can make some foods easier to digest. Kanji and other homemade ferments are traditional foods; prepare them hygienically to avoid unwanted germs.

## Everyday habits that help

1. Include **curd or buttermilk** regularly if you enjoy dairy.
2. Eat plenty of **prebiotic foods**: pulses, onion, garlic, oats, bananas and whole grains.
3. Enjoy **traditional fermented foods** like idli, dosa and dhokla as part of balanced meals.
4. Keep homemade fermented foods clean and covered, and throw them out if they smell or look wrong.
5. Remember that pickles are often high in salt and oil: small amounts only.

## Common mistakes

- Spending a lot on probiotic supplements instead of eating a high-fibre, varied diet.
- Expecting one product to fix many health problems.
- Assuming all "probiotic" labels are backed by evidence.

## When to get professional advice

Talk to a doctor before taking probiotic supplements if you have a weakened immune system, a serious illness, a central line, or are caring for a premature baby. Seek advice for ongoing digestive symptoms rather than self-treating.

## Questions people ask

### Is homemade curd a probiotic?

Homemade curd contains live bacteria, but the types and amounts vary and have not been tested as a probiotic. It is still a nutritious food.

### Should I take a probiotic with antibiotics?

Some people may benefit, but it depends on the product. Ask your doctor or pharmacist.

### Are fermented pickles healthy?

They add flavour, but many are high in salt and oil, so enjoy small amounts.`,
    references: refs(R.nhsProbiotics, R.nccihProbiotics, R.hdProbiotics, R.nhsDigestion),
    related: ["gut-health-and-digestion", "dietary-fibre", "dairy-and-alternatives", "food-safety-at-home"],
  },

  // ------------------------------------------------------------------ Hydration
  {
    slug: "hydration-and-your-body",
    category: "ls-hydration",
    sort: 1,
    title: "Hydration and your body",
    summary: "Water is vital for almost every body function. Learn why water matters, the signs of dehydration, water-rich foods, why older adults are at higher risk, and why there is no single daily amount that suits everyone.",
    seoTitle: "Hydration and Your Body: Why Water Matters",
    seoDescription: "Why water matters, signs of dehydration, water-rich foods, hydration for older adults, and why fluid needs vary from person to person.",
    facts: `Best drink: plain, safe water
Needs vary: age, body size, climate, activity, pregnancy, health conditions
Signs of low fluids: thirst, dark urine, passing less urine, headache, dizziness
Some people with heart, kidney or liver conditions may be advised to limit fluids`,
    body: `Water makes up a large part of your body. You lose water every day through breathing, sweating and passing urine, so you need to replace it through drinks and food.

## What it is

**Hydration** means having enough water in your body to work well. **Dehydration** happens when you lose more fluid than you take in.

## Why it matters

Water helps to:

- Control body temperature through sweating
- Carry nutrients and oxygen around the body
- Remove waste through urine and stools
- Cushion joints and protect organs
- Keep you alert: even mild dehydration can cause tiredness and headaches

## How much do you need?

There is no single amount that suits everyone. Health services such as healthdirect say there is no strict amount you should drink each day. Your needs depend on:

- Your **age, sex and body size**
- **Climate**: you need more in hot or humid weather
- **Activity**: more when you exercise or do physical work
- **Pregnancy and breastfeeding**
- **Illness**, such as fever, vomiting or diarrhoea
- **Health conditions**: people with some heart, kidney or liver conditions may not be able to remove extra water well, and a doctor may advise them to limit fluids

!> If your doctor has told you to limit fluids, follow that advice rather than general guidance. Do not change a prescribed fluid plan on your own.

[evidence:strong] For most healthy people, drinking water regularly through the day and when thirsty, with more in heat and during activity, is the advice from national health services.

## Signs of dehydration

- Feeling thirsty, dry mouth, lips or tongue
- Dark yellow, strong-smelling urine, or passing urine less often
- Headache
- Feeling tired, dizzy or light-headed, especially when standing

A simple check: pale yellow urine usually means you are drinking enough.

E> Severe dehydration is a medical emergency. Seek urgent help for extreme thirst with confusion, fast breathing or heartbeat, very little or no urine, cold hands and feet, sunken eyes, or a baby with a sunken soft spot on the head. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Water-rich foods

Food provides some of your water. Good sources include cucumber, watermelon, tomatoes, oranges, lauki (bottle gourd), dal and soups, curd and buttermilk (chaas), and nariyal pani (coconut water).

## Older adults

Older people are at greater risk of dehydration because they may feel less thirsty, their kidneys may work less well, and memory or mobility problems can make drinking harder. Some medicines, such as diuretics and laxatives, can also add to fluid loss. Dehydration in older people can lead to confusion, constipation and falls.

**Tips:** keep a glass or bottle within reach, offer drinks regularly, and include soups, milk, buttermilk and fruit.

## Everyday habits that help

1. Make water your main drink. Ensure it is safe to drink (boiled, filtered or from a safe supply).
2. Carry a bottle when you go out.
3. Have a drink with each meal.
4. Drink more in hot weather and when active.
5. Limit sugary drinks, energy drinks and alcohol.

## Common mistakes

- Waiting until you are very thirsty.
- Relying on sweet drinks and soft drinks.
- Forcing large amounts of water: drinking far too much can be harmful.

## Questions people ask

### Do tea and coffee count?

Yes, they add to your fluid intake, but keep caffeine moderate and go easy on sugar.

### Is coconut water better than water?

It is a nutritious drink but not needed for everyday hydration. Plain water is best for most people.

### Can I drink too much water?

Yes, though rare. Very large amounts in a short time can lower blood sodium. Drink to thirst and needs.`,
    references: refs(R.hdWater, R.hdDehydration, R.nhsDehydration, R.bhcWater, R.nhsDrinks),
    related: ["staying-hydrated-in-heat-and-exercise", "staying-well-in-hot-weather", "lifestyle-for-seniors", "healthy-snacks-and-drinks"],
  },
  {
    slug: "staying-hydrated-in-heat-and-exercise",
    category: "ls-hydration",
    sort: 2,
    title: "Staying hydrated in heat and exercise",
    summary: "Heat and physical activity increase how much fluid you lose. Learn how to stay hydrated, the warning signs of heat illness, when electrolyte drinks are and are not useful, and how oral rehydration solution (ORS) helps with dehydration.",
    seoTitle: "Staying Hydrated in Hot Weather and During Exercise",
    seoDescription: "How to stay hydrated in heat and exercise, signs of heat exhaustion and heatstroke, sports drinks explained, and ORS for dehydration.",
    facts: `Before, during and after activity: drink regularly
Heatstroke: a medical emergency – call for help
Sports drinks: rarely needed for everyday activity
ORS: WHO-recommended for dehydration from diarrhoea`,
    body: `When you are hot or active, your body sweats to cool down. Sweat takes water and salts (electrolytes) with it. In hot climates, such as Indian summers or Australian heatwaves, fluid needs can rise quickly.

## What it is

Staying hydrated in heat and exercise means replacing the fluid you lose through sweat, while also protecting yourself from overheating. Hydration alone will not prevent heat illness: shade, rest, timing and clothing matter too.

## Why it matters

WHO warns that extreme heat is a growing health risk worldwide. Heat can cause **heat exhaustion** and **heatstroke**, and can make heart, lung and kidney conditions worse. People at higher risk include older adults, babies and young children, pregnant women, outdoor workers, athletes, and people with long-term health conditions or taking certain medicines.

## How it affects your body

When you lose too much fluid, your heart works harder, your body finds it harder to cool down, and you may feel tired, dizzy or get cramps. Performance and concentration drop.

## Everyday habits that help

1. **Drink regularly** before, during and after activity. Do not wait until you feel very thirsty.
2. **Plan around the heat**: exercise or work outdoors in the early morning or evening.
3. **Wear light, loose clothing** and a hat; use shade.
4. **Take breaks** in a cool place.
5. **Eat water-rich foods**: fruit, salads, curd, buttermilk.
6. **Watch your urine**: pale yellow is a good sign.
7. **Limit alcohol** and very sugary or highly caffeinated drinks.
8. **Check on others**, especially older neighbours and relatives.

## Electrolyte and sports drinks

[evidence:moderate] For most everyday exercise, such as walking or an hour of moderate activity, water is enough. Sports drinks with sugar and salts may help during long, intense exercise or heavy sweating in the heat.

Sports and energy drinks often contain a lot of sugar, and energy drinks contain high levels of caffeine. They are not needed for most people and are not suitable for children. When you are dehydrated from illness, health services advise avoiding sugary drinks such as soft drinks and sports drinks.

T> Nimbu pani, chaas, aam panna and coconut water are traditional summer drinks in India. They can help with fluids; watch the added sugar and salt.

## Oral rehydration solution (ORS)

**ORS** is a mix of clean water, salts and sugar in specific amounts. WHO recommends ORS for treating dehydration caused by diarrhoea, because it replaces both water and salts. Ready-made ORS sachets are available from pharmacies; mix exactly as the packet says.

i> ORS is meant for dehydration from illness, not as an everyday sports drink. Check with a doctor before giving ORS to a baby or young child, or if you have diabetes, kidney or heart disease.

## Signs of heat illness

**Heat exhaustion:** heavy sweating, pale skin, headache, dizziness, nausea, muscle cramps, feeling very tired or weak, fast pulse. Move to a cool place, lie down with feet raised, sip water or ORS, and cool the skin.

E> **Heatstroke is a medical emergency.** Call 112 in India, 000 in Australia, or your local emergency number if someone has a very high temperature, hot skin that may stop sweating, confusion, strange behaviour, poor coordination, a seizure, loss of consciousness, or is still unwell after 30 minutes of cooling and fluids. While you wait, move them to a cool place, remove extra clothing and cool them with water and fanning. Do not give drinks to someone who is not fully awake.

[[find-help]]

## Common mistakes

- Exercising hard in the middle of a hot day.
- Drinking only sports or energy drinks.
- Drinking very large amounts of plain water during very long events: this can dilute blood sodium.
- Ignoring early warning signs.

## When to get professional advice

If you have a heart, kidney or other long-term condition, or take medicines such as diuretics, ask your doctor how to manage fluids and heat. Your doctor may have given you a specific fluid limit.

## Questions people ask

### Can I make ORS at home?

WHO-formula ORS sachets are the safest choice because the amounts are exact. If you cannot get them, ask a health worker before making your own.

### Should children use sports drinks?

Water is best for children. Sugary sports and energy drinks are not recommended.

### What if I do not feel thirsty?

Thirst can lag behind needs, especially in older adults. Drink regularly in hot weather.`,
    references: refs(R.whoHeat, R.whoDiarrhoea, R.nhsHeat, R.hdHeatstroke, R.hdDehydration),
    related: ["hydration-and-your-body", "staying-well-in-hot-weather", "starting-to-exercise", "running-and-cycling-basics"],
  },
];
