// Lifestyle Guidance – English seed content: special topics (10 articles) and the 35 Lifestyle FAQs.
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedArticle, SeedFaq, LifestyleCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, personalised diet or guaranteed results. Awaiting qualified review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  whoDiet: "Healthy diet (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
  whoSodium: "Sodium reduction (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/sodium-reduction",
  whoSugarsNews: "WHO calls on countries to reduce sugars intake among adults and children – World Health Organization, 2015. https://www.who.int/news/item/04-03-2015-who-calls-on-countries-to-reduce-sugars-intake-among-adults-and-children",
  whoSugarsGuideline: "Guideline: sugars intake for adults and children – World Health Organization, 2015. https://www.who.int/publications/i/item/9789241549028",
  whoTobacco: "Tobacco (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/tobacco",
  whoQuitBenefits: "Tobacco: health benefits of smoking cessation – World Health Organization, accessed 2026. https://www.who.int/news-room/questions-and-answers/item/tobacco-health-benefits-of-smoking-cessation",
  ntcp: "National Tobacco Control Programme (National Tobacco Quit Line 1800 112 356) – Ministry of Health and Family Welfare, Government of India, accessed 2026. https://ntcp.mohfw.gov.in/",
  auQuit: "Quitline (13 78 48) – Australian Government Department of Health, Disability and Ageing, accessed 2026. https://www.health.gov.au/contacts/quit",
  nhsQuit: "Quit smoking – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/quit-smoking/",
  whoAlcohol: "Alcohol (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/alcohol",
  whoAlcoholNoSafe: "No level of alcohol consumption is safe for our health – World Health Organization Regional Office for Europe, 2023. https://www.who.int/europe/news/item/04-01-2023-no-level-of-alcohol-consumption-is-safe-for-our-health",
  nhmrcAlcohol: "Australian guidelines to reduce health risks from drinking alcohol – National Health and Medical Research Council, accessed 2026. https://www.nhmrc.gov.au/health-advice/alcohol",
  hdAlcohol: "Alcohol – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/alcohol-and-drugs/alcohol",
  whoFoodSafety: "Food safety (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/food-safety",
  whoFiveKeys: "Five keys to safer food manual – World Health Organization, 2006. https://www.who.int/publications/i/item/9789241594639",
  fsanz: "Prevention of foodborne illness – Food Standards Australia New Zealand, accessed 2026. https://www.foodstandards.gov.au/consumer/prevention-of-foodborne-illness",
  hdFoodSafety: "Food safety – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/food-safety",
  bhcFoodStorage: "Food safety and storage – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/food-safety-and-storage",
  bhcCooking: "Healthy cooking tips – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/healthy-cooking-tips",
  icmrDgi: "Dietary Guidelines for Indians – ICMR-National Institute of Nutrition, 2024. https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf",
  eatForHealth: "Australian Dietary Guidelines – Eat for Health (NHMRC), accessed 2026. https://www.eatforhealth.gov.au/guidelines/guidelines",
  nhsSalt: "Salt in your diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/salt-in-your-diet/",
  hdSalt: "Salt – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/salt",
  nhsSugar: "Sugar: the facts – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/how-does-sugar-in-our-diet-affect-our-health/",
  hdSugar: "Sugar – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/sugar",
  smartraveller: "Travel health – Smartraveller, Australian Government, accessed 2026. https://www.smartraveller.gov.au/travel-essentials/travel-health",
  bhcShift: "Shiftwork – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/shiftwork",
  nhsHeat: "Heat exhaustion and heatstroke – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/heat-exhaustion-heatstroke/",
  whoHeat: "Climate change, heat and health – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/climate-change-heat-and-health",
  bhcHeat: "How to cope and stay safe in extreme heat – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/how-to-cope-and-stay-safe-in-extreme-heat",
  whoActivity: "Physical activity (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  nhsAdultActivity: "Physical activity guidelines for adults aged 19 to 64 – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/",
  auMovement:"Physical activity and exercise guidelines for all Australians – Australian Government Department of Health, Disability and Ageing, accessed 2026. https://www.health.gov.au/topics/physical-activity/24-hour-movement-guidelines-for-all-australians",
  nhsExerciseBenefits: "Benefits of exercise – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/exercise-health-benefits/",
  nhsWalking: "Walking for health – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/walking-for-health/",
  nhsStrength: "Strength exercises – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/strength-exercises/",
  nhsOlderActivity: "Physical activity guidelines for older adults – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-older-adults/",
  bhcExerciseSafety: "Exercise safety – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/exercise-safety",
  whoNcd: "Noncommunicable diseases (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/noncommunicable-diseases",
  nhsHealthCheck: "NHS Health Check – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/nhs-health-check/",
  nhsBalanced: "Eating a balanced diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/eating-a-balanced-diet/",
  hdBalanced: "Balanced diet – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/balanced-diet",
  nhsEightTips: "8 tips for healthy eating – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/eight-tips-for-healthy-eating/",
  nrvProtein: "Protein – Nutrient Reference Values for Australia and New Zealand (Eat for Health, NHMRC), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/protein",
  bhcProtein: "Protein – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/protein",
  bhcFibre: "Dietary fibre – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/dietary-fibre",
  nhsStarchy: "Starchy foods and carbohydrates – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/starchy-foods-and-carbohydrates/",
  nhsFats: "Fat: the facts – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/different-fats-nutrition/",
  bhcFat: "Dietary fat – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/dietary-fat",
  nhsVitamins: "Vitamins and minerals – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamins-and-minerals/",
  medlineVitamins: "Vitamins – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/vitamins.html",
  nccihSupplements: "Using dietary supplements wisely – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely",
  bhcBreakfast: "Breakfast – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/breakfast",
  nhsVegetarian: "The vegetarian diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegetarian-diet/",
  hdVegetarian: "Vegetarian and vegan diets – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/vegetarian-and-vegan-diets",
  whoObesity: "Obesity and overweight (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight",
  nhsBmi: "Calculate your body mass index (BMI) – NHS (UK), accessed 2026. https://www.nhs.uk/health-assessment-tools/calculate-your-body-mass-index/",
  nhsHealthyWeight: "Healthy weight – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/healthy-weight/",
  nhsCalories: "Understanding calories – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/understanding-calories/",
  nhlbiHowMuch: "How Much Sleep Is Enough? – National Heart, Lung, and Blood Institute (US NIH), accessed 2026. https://www.nhlbi.nih.gov/health/sleep/how-much-sleep",
  nhlbiHabits: "Healthy Sleep Habits – National Heart, Lung, and Blood Institute (US NIH), accessed 2026. https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits",
  hdSleep: "Sleep – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/physical-wellbeing/sleep",
  nhsStressTips: "Tips to reduce stress – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/tips-to-reduce-stress/",
  nhsMindfulness: "Mindfulness – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/tips-and-support/mindfulness/",
  whoSocial: "WHO Commission on Social Connection – World Health Organization, accessed 2026. https://www.who.int/groups/commission-on-social-connection",
  nhsLoneliness: "Loneliness – NHS Every Mind Matters (UK), accessed 2026. https://www.nhs.uk/every-mind-matters/lifes-challenges/loneliness/",
  nhsFiveSteps: "5 steps to mental wellbeing – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/",
  whoMentalHealth: "Mental health: strengthening our response (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response",
  teleManas: "Tele MANAS (toll-free 14416) – National Tele Mental Health Programme, Ministry of Health and Family Welfare, Government of India, accessed 2026. https://telemanas.mohfw.gov.in/home",
  lifeline: "Lifeline Australia (13 11 14) – Lifeline, accessed 2026. https://www.lifeline.org.au/",
  hdHelplines: "Mental health helplines – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthcare-and-services/mental-health/mental-health-helplines",
};
const refs = (...lines: string[]) => lines.join("\n");

export const LIFESTYLE_SPECIAL: SeedArticle<LifestyleCategorySlug>[] = [
  // ------------------------------------------------------------------ 1
  {
    slug: "healthy-cooking-methods",
    category: "ls-special-topics",
    sort: 1,
    title: "Healthy cooking methods",
    summary: "How steaming, boiling, pressure cooking, baking, grilling and light stir-frying compare with deep-frying, and simple ways to make everyday Indian and family dishes healthier without losing flavour.",
    seoTitle: "Healthy Cooking Methods for Everyday Meals",
    seoDescription: "Compare steaming, pressure cooking, baking, grilling and frying, and learn easy ways to use less oil, salt and sugar in everyday home cooking.",
    body: `How you cook food can matter as much as what you cook. The same vegetables, dal or paneer can be a light, nourishing meal or a heavy, oily one depending on the method. Small changes in the kitchen add up over months and years.

## What it is

"Healthy cooking" means preparing food in ways that keep its goodness, add only small amounts of fat, salt and sugar, and keep it safe to eat. Common methods include:

- **Steaming** – idli, dhokla, momos, steamed vegetables
- **Boiling and simmering** – dal, rajma, chole, soups
- **Pressure cooking** – quick and economical for pulses, rice and vegetables
- **Baking and roasting** – vegetables, fish, chicken, tikka in an oven or air fryer
- **Grilling and tandoor** – kebabs, tikka, corn, paneer
- **Light stir-frying or sautéing** – sabzi cooked with a small amount of oil
- **Deep-frying** – pakora, samosa, puri, bhatura (best kept for occasional treats)

## Why it matters

Health organisations recommend limiting fats (especially saturated and trans fats), salt and sugar. Much of the extra fat in home meals comes from the cooking oil, ghee or butter added, and from deep-frying.

[evidence:strong] Diets lower in saturated fat, trans fat, salt and free sugars, and rich in vegetables, pulses and whole grains, are linked with lower risk of heart disease and other long-term conditions.
[evidence:moderate] Cooking with less water and for shorter times (steaming, pressure cooking) helps keep more of some water-soluble vitamins, such as vitamin C and some B vitamins.

## How it affects your body

Fat is energy-dense, so meals cooked in a lot of oil carry much more energy without being more filling. Re-using oil many times for deep-frying can produce harmful substances. Very high heat and charring meat can also create compounds best kept to a minimum.

## Everyday habits that help

1. **Measure oil with a spoon** instead of pouring from the bottle.
2. **Use a non-stick or heavy-based pan** so food needs less oil.
3. **Temper (tadka) at the end** with a small amount of oil for flavour, instead of frying everything at the start.
4. **Choose unsaturated oils** such as mustard, groundnut, rice bran, sunflower or olive oil, and use ghee and butter in small amounts.
5. **Roast or air-fry snacks** like chana, makhana or vegetable cutlets instead of deep-frying.
6. **Flavour with spices and herbs** – jeera, haldi, ajwain, ginger, garlic, lemon, coriander and mint – so you need less salt.
7. **Keep vegetables bright and slightly firm**; long cooking in lots of water loses nutrients.
8. **Do not re-use frying oil again and again.**

i> Vegetarian tip: pressure-cooked dal with a light tadka, steamed rice or roti and a lightly cooked sabzi is a balanced, low-oil meal.

## Common mistakes

- Assuming "homemade" is always light. Home cooking can still be very oily or salty.
- Adding extra ghee or butter at the table without noticing.
- Thinking an air fryer makes any food healthy. What you cook still matters.
- Burning or charring food often on the grill.

## When to get professional advice

If you have a health condition such as diabetes, high blood pressure, high cholesterol or kidney disease, a dietitian can help you adapt family recipes to suit you. PARMSUKH cannot give a personal diet plan.

## Questions people ask

### Is ghee bad for you?

Ghee is mostly saturated fat. It can be part of a balanced diet in small amounts, but most cooking fat is better coming from unsaturated oils.

### Is pressure cooking healthy?

Yes. It is quick, uses little or no oil, and is well suited to pulses, rice and vegetables.

### Which oil is the best?

No single oil is "best". Using a variety of unsaturated oils, in small amounts, is a sensible approach.

See also: [dietary fats explained](/lifestyle-guidance/nutrition/dietary-fats-explained), [oils and healthy fats](/lifestyle-guidance/nutrition/oils-and-healthy-fats) and [heart-healthy eating](/lifestyle-guidance/healthy-diet/heart-healthy-eating).`,
    references: refs(R.whoDiet, R.bhcCooking, R.icmrDgi),
    related: ["dietary-fats-explained", "oils-and-healthy-fats", "heart-healthy-eating", "reducing-salt"],
    facts: "Best everyday methods: Steaming, boiling, pressure cooking, baking, grilling, light stir-frying\nKeep occasional: Deep-fried foods\nSimple swap: Measure oil with a spoon",
  },
  // ------------------------------------------------------------------ 2
  {
    slug: "food-safety-at-home",
    category: "ls-special-topics",
    sort: 2,
    title: "Food safety at home",
    summary: "The five simple keys to safer food – keep clean, separate raw and cooked, cook thoroughly, keep food at safe temperatures and use safe water and ingredients – with tips for Indian and family kitchens.",
    seoTitle: "Food Safety at Home: Five Keys to Safer Food",
    seoDescription: "How to prevent food poisoning at home: clean hands and surfaces, separate raw and cooked foods, cook well, store safely and use safe water.",
    body: `Food poisoning is common and mostly preventable. Bacteria, viruses and parasites can get into food at any stage, but a few simple kitchen habits greatly lower the risk for the whole family.

## What it is

Food safety means handling, cooking and storing food so that it does not make people sick. The World Health Organization sums it up in **five keys to safer food**:

1. **Keep clean** – wash hands, surfaces and utensils.
2. **Separate raw and cooked** – especially raw meat, chicken and seafood.
3. **Cook thoroughly** – particularly meat, poultry, eggs and seafood.
4. **Keep food at safe temperatures** – do not leave cooked food sitting out for long.
5. **Use safe water and raw materials** – choose fresh, wholesome food and safe water.

## Why it matters

Unsafe food can cause illnesses ranging from diarrhoea and vomiting to serious infections. Young children, pregnant women, older people and people with weakened immune systems are at higher risk of serious illness.

[evidence:strong] Handwashing with soap, cooking food thoroughly and storing it at safe temperatures reduce the risk of foodborne illness.

## How it affects your body

Germs in food can cause stomach cramps, vomiting, diarrhoea and fever, usually within hours to days. Most people recover with rest and fluids, but dehydration can become serious, especially in babies and older adults.

## Everyday habits that help

- **Wash your hands** with soap and water before cooking, after handling raw meat or eggs, after using the toilet and after changing nappies.
- **Use separate chopping boards and knives** for raw meat and for vegetables, fruit and cooked food.
- **Cook meat, chicken and eggs until done** – juices should run clear and there should be no pink meat in chicken.
- **Cool leftovers quickly** and put them in the fridge; do not leave dal, rice or curries out overnight.
- **Reheat leftovers until steaming hot** all the way through, and reheat only once.
- **Take care with cooked rice**: cool it quickly, refrigerate it and eat it soon.
- **Wash fruit and vegetables** under clean running water.
- **Use safe drinking water** for drinking, washing salad and making ice; boil or treat it if you are unsure.
- **Check use-by dates** and store food covered.

i> Raw milk and homemade paneer from unboiled milk carry more risk. Boil milk unless it is pasteurised.

## Common mistakes

- Washing raw chicken under the tap, which can splash germs around the kitchen.
- Thawing meat on the bench for hours instead of in the fridge.
- Tasting food to check whether it has "gone off" – harmful germs often cannot be seen, smelt or tasted.
- Overfilling the fridge so cold air cannot circulate.

## When to get professional advice

E> Get urgent medical help for signs of severe dehydration (very little urine, dizziness, confusion), blood in the stools, a high fever, or vomiting that stops you keeping fluids down. Babies, older people and pregnant women should see a doctor early. In an emergency call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Questions people ask

### Can I keep cooked food in the fridge for days?

Most cooked leftovers should be eaten within a day or two. When in doubt, throw it out.

### Is it safe to refreeze thawed food?

It is safest not to refreeze raw food that was thawed outside the fridge. Follow your local food authority's advice.

### Are street foods unsafe?

Not always. Choose freshly cooked, hot food from busy, clean stalls, and be careful with raw salads, cut fruit and ice.

Read more about [handwashing](/lifestyle-guidance/healthy-habits/handwashing) and [eating well while travelling](/lifestyle-guidance/special-topics/eating-well-while-travelling).`,
    references: refs(R.whoFiveKeys, R.whoFoodSafety, R.fsanz, R.bhcFoodStorage),
    related: ["handwashing", "eating-well-while-travelling", "healthy-cooking-methods", "gut-health-and-digestion"],
    facts: "Five keys: Keep clean, separate raw and cooked, cook thoroughly, safe temperatures, safe water and ingredients\nHigher risk: Young children, pregnant women, older people, people with weakened immunity",
  },
  // ------------------------------------------------------------------ 3
  {
    slug: "reducing-salt",
    category: "ls-special-topics",
    sort: 3,
    title: "Reducing salt",
    summary: "Why most people eat more salt than WHO recommends, where hidden salt comes from (pickles, papad, namkeen, sauces, bread and takeaway), and practical ways to enjoy food with less.",
    seoTitle: "Reducing Salt: WHO Advice and Practical Tips",
    seoDescription: "WHO advises adults to have less than 5 g of salt a day. Learn where hidden salt comes from and easy ways to cut down at home and when eating out.",
    body: `Salt adds flavour, but most people around the world eat far more than they need. Eating less salt is one of the simplest changes that can help protect your heart and blood pressure.

## What it is

Table salt is sodium chloride. Sodium is the part that affects health. Sodium is also found in baking soda, stock cubes, soy sauce and some food additives.

The World Health Organization recommends that **adults** have **less than 2000 mg of sodium a day, which is less than 5 g of salt – just under a teaspoon**. For children aged 2–15, WHO advises lowering this amount according to their smaller energy needs. People with some health conditions may be given different advice by their doctor.

## Why it matters

WHO reports that average adult salt intake worldwide is more than double the recommended amount.

[evidence:strong] Eating too much sodium raises blood pressure, which increases the risk of heart disease and stroke.
[evidence:strong] Lowering salt intake lowers blood pressure in many adults.

## How it affects your body

Extra sodium makes the body hold on to more water, which raises the pressure in blood vessels. Over time, high blood pressure strains the heart, brain, kidneys and eyes, often without any symptoms.

## Where salt hides

- Pickles (achaar), papad, chutneys and namkeen
- Instant noodles, packet soups and ready-to-eat mixes
- Bread, biscuits and bakery items
- Sauces, ketchup, soy sauce and stock cubes
- Processed meats, cheese and salted butter
- Restaurant and takeaway food
- Chaat masala and some spice blends that contain salt

## Everyday habits that help

1. **Add salt at the end** of cooking and taste first.
2. **Take the salt shaker off the table.**
3. **Use flavour instead** – lemon, amchur, ginger, garlic, herbs, pepper, jeera and roasted spices.
4. **Keep pickles and papad as small extras**, not daily staples.
5. **Read labels** and compare sodium per 100 g. Choose lower-sodium versions.
6. **Cook more at home**, where you control the salt.
7. **Go slowly.** Taste buds adjust over a few weeks, and food soon tastes salty enough with less.

i> Salt in the label? Sodium (mg) × 2.5 ÷ 1000 gives roughly the grams of salt.

## Common mistakes

- Thinking rock salt, sea salt or pink salt is healthier. They are all mostly sodium chloride.
- Not counting salt in snacks, sauces and bread.
- Switching to salt substitutes without advice. Some contain potassium, which is not suitable for people with kidney disease or on certain medicines.

!> Use iodised salt when you do use salt, unless your doctor advises otherwise. Eating less salt does not mean giving up iodised salt.

## When to get professional advice

Ask a doctor about checking your blood pressure regularly. If you have high blood pressure, heart failure or kidney disease, follow the salt advice from your own doctor or dietitian. PARMSUKH cannot set a personal limit for you.

## Questions people ask

### Is black salt (kala namak) better?

It is still mostly sodium chloride. It may taste stronger, so a little goes a long way, but it counts towards your daily salt.

### Do children need salt added to food?

No. Babies should not have salt added, and children need less than adults.

### Will food taste bland?

At first, perhaps. Most people find their taste adjusts within a few weeks.

See also: [reading nutrition labels](/lifestyle-guidance/nutrition/reading-nutrition-labels), [heart-healthy eating](/lifestyle-guidance/healthy-diet/heart-healthy-eating) and [iodine](/lifestyle-guidance/nutrition/iodine).`,
    references: refs(R.whoSodium, R.whoDiet, R.nhsSalt, R.hdSalt),
    related: ["heart-healthy-eating", "reading-nutrition-labels", "iodine", "healthy-cooking-methods"],
    facts: "WHO advice for adults: Less than 2000 mg sodium a day (less than 5 g salt, just under a teaspoon)\nChildren 2–15 years: Less than adults, adjusted for energy needs (WHO)\nMain risk: Raised blood pressure",
  },
  // ------------------------------------------------------------------ 4
  {
    slug: "reducing-added-sugar",
    category: "ls-special-topics",
    sort: 4,
    title: "Reducing added sugar",
    summary: "What \"free sugars\" are, WHO advice to keep them below 10% of daily energy (with extra benefit below 5%), where they hide in Indian and Western diets, and gentle ways to cut back.",
    seoTitle: "Reducing Added Sugar: WHO Free Sugars Advice",
    seoDescription: "What free sugars are, WHO advice to keep them under 10% of energy, where sugar hides in drinks and snacks, and practical tips to cut back.",
    body: `Sugar makes food enjoyable, and an occasional sweet is part of many celebrations. But many people now get a lot of sugar every day without noticing, especially from drinks.

## What it is

The World Health Organization uses the term **free sugars**. These are:

- Sugars added to food and drinks by manufacturers, cooks or you – white sugar, jaggery (gur), brown sugar, syrups
- Sugars naturally present in **honey, syrups, fruit juices and fruit juice concentrates**

Free sugars do **not** include the natural sugars in whole fresh fruit, vegetables or plain milk.

WHO recommends that adults and children keep free sugars to **less than 10% of total daily energy intake**, and says a further reduction to **below 5%** would bring additional health benefits. The actual amount depends on each person's energy needs.

## Why it matters

[evidence:strong] Higher intake of free sugars is linked with tooth decay.
[evidence:moderate] Higher intake of free sugars, especially from sugary drinks, is linked with weight gain in adults and children.

Sugary foods often take the place of foods with more fibre, vitamins and minerals.

## How it affects your body

Free sugars are quickly absorbed, adding energy without much fullness. Mouth bacteria feed on sugar and make acids that damage teeth, especially when sugar is eaten or sipped often through the day.

## Where sugar hides

- Soft drinks, energy drinks, packaged juices, sweetened lassi and milkshakes
- Sweet tea and coffee across the day
- Mithai, biscuits, cakes, ice-cream and chocolate
- Breakfast cereals, flavoured yoghurt and granola bars
- Ketchup, sauces and sweet chutneys

## Everyday habits that help

1. **Choose water first.** Plain water, buttermilk (chaas) without sugar, or plain milk are better everyday drinks.
2. **Cut sugar in tea gradually** – half a spoon less each week.
3. **Eat whole fruit** instead of juice.
4. **Keep mithai for occasions**, and share a smaller piece.
5. **Read labels** and compare sugar per 100 g.
6. **Flavour with spices** like elaichi, cinnamon and vanilla.
7. **Do not keep sweets in sight** at home or at work.

i> Jaggery, honey, coconut sugar and brown sugar all count as free sugars. They are not "free" of the effects of sugar.

## Common mistakes

- Thinking fruit juice is as good as fruit.
- Swapping sugar for honey or jaggery and eating the same amount.
- Overlooking sugary drinks, which are one of the biggest sources for many people.
- Feeling guilty about any sweet food. Small amounts can fit into a balanced diet.

!> If you have diabetes, follow your own doctor's or dietitian's advice about sugar and carbohydrates, and do not change your diabetes medicines without them.

## When to get professional advice

Talk to a doctor if you have strong thirst, frequent urination, tiredness or weight changes you cannot explain. A dietitian can help families cut back on sugar in ways children accept.

## Questions people ask

### Are artificial sweeteners a good swap?

Sweeteners can cut sugar in some drinks, but they keep the taste for sweetness strong. Getting used to less sweetness overall is a better long-term aim, and a dietitian can advise you.

### Is sugar in fruit a problem?

Sugar inside whole fruit comes with fibre and water, and fruit is part of a healthy diet.

### Do children need sugar?

No. Children do not need free sugars, and sugary drinks are best avoided.

See also: [low-sugar eating](/lifestyle-guidance/healthy-diet/low-sugar-eating), [reading nutrition labels](/lifestyle-guidance/nutrition/reading-nutrition-labels) and [healthy snacks and drinks](/lifestyle-guidance/meal-planning/healthy-snacks-and-drinks).`,
    references: refs(R.whoSugarsNews, R.whoSugarsGuideline, R.whoDiet, R.nhsSugar),
    related: ["low-sugar-eating", "reading-nutrition-labels", "healthy-snacks-and-drinks", "oral-hygiene"],
    facts: "WHO advice: Free sugars under 10% of total energy, with extra benefit below 5%\nFree sugars include: Added sugar, jaggery, honey, syrups, fruit juice\nNot free sugars: Sugar in whole fruit, vegetables and plain milk",
  },
  // ------------------------------------------------------------------ 5
  {
    slug: "eating-well-while-travelling",
    category: "ls-special-topics",
    sort: 5,
    title: "Eating well while travelling",
    summary: "Practical ways to eat balanced, safe meals on trains, flights, road trips and holidays, including vegetarian choices, food and water safety, staying hydrated and keeping active.",
    seoTitle: "Eating Well While Travelling: Practical Tips",
    seoDescription: "Tips for eating balanced, safe food on trips: pack smart snacks, choose well when eating out, drink safe water and stay active while travelling.",
    body: `Travel changes your routine – early starts, long journeys, new foods and eating out. With a little planning you can enjoy local food while still eating well and staying safe.

## What it is

Eating well while travelling means keeping the basics of a [balanced diet](/lifestyle-guidance/healthy-diet/balanced-diet-explained) – vegetables, fruit, whole grains, protein foods and water – while taking extra care with food and water safety.

## Why it matters

Long journeys can mean skipped meals, then over-eating fast food. Unsafe food or water can cause traveller's diarrhoea, which can spoil a trip and lead to dehydration.

[evidence:strong] Choosing freshly cooked, hot food and safe drinking water lowers the risk of food- and water-borne illness when travelling.

## How it affects your body

Irregular meals can affect energy, mood and digestion. Long periods of sitting, dry cabin air and less water can lead to constipation and stiffness.

## Everyday habits that help

### Before you go

- **Pack simple snacks**: fruit, roasted chana, peanuts, makhana, homemade theplas or parathas, nuts and seeds.
- **Carry a refillable water bottle.**
- **Check travel health advice** for your destination before an overseas trip, including vaccinations.

### On the way

- **Drink water regularly** and limit sugary drinks and alcohol.
- **Stand up, stretch and walk** when you can on long journeys.
- **Choose balanced meals** at stations and airports: dal-rice, idli, poha, upma, sandwiches with vegetables, or a fruit cup.

### At your destination

- **Choose freshly cooked food served hot.**
- **Be careful with raw salads, cut fruit, ice and unpasteurised milk** where water safety is uncertain.
- **Drink bottled, boiled or treated water** if you are unsure about the tap water.
- **Wash or sanitise hands** before eating.
- **Fit in movement** – walk to sights, use stairs and try a morning stroll.

i> Vegetarian travellers: pulses, paneer, eggs (if you eat them), yoghurt and nuts help you get enough protein when the menu is limited.

## Common mistakes

- Skipping meals and then grabbing whatever is quickest.
- Assuming packaged "healthy" snacks are low in salt or sugar.
- Forgetting water on long flights or car trips.
- Treating the whole holiday as a reason to stop all routines.

## When to get professional advice

If you have diabetes, food allergies, coeliac disease or another health condition, talk to your doctor or dietitian before a long trip about meals, timing and any medicines.

E> Get urgent medical help for diarrhoea with blood, a high fever, signs of severe dehydration, or if a baby, older person or pregnant woman becomes unwell. Call 112 in India, 000 in Australia, or the local emergency number where you are.

[[find-help]]

## Questions people ask

### Is it okay to enjoy local food?

Yes. Trying local dishes is part of travel. Choose busy places with freshly cooked food.

### How do I manage jet lag and meals?

Eat meals at local times as soon as you can, get daylight and keep caffeine to the morning.

### What if I get an upset stomach?

Rest and keep drinking safe fluids. Oral rehydration solution helps replace lost fluid and salts. See a doctor if it is severe or does not settle.

Read more about [food safety at home](/lifestyle-guidance/special-topics/food-safety-at-home) and [hydration](/lifestyle-guidance/nutrition/hydration-and-your-body).`,
    references: refs(R.whoFiveKeys, R.smartraveller, R.whoDiet),
    related: ["food-safety-at-home", "hydration-and-your-body", "healthy-snacks-and-drinks", "balanced-diet-explained"],
  },
  // ------------------------------------------------------------------ 6
  {
    slug: "shift-work-and-health",
    category: "ls-special-topics",
    sort: 6,
    title: "Shift work and health",
    summary: "How night and rotating shifts affect sleep, digestion and wellbeing, and practical habits for sleep, meals, movement and safety that can help shift workers stay well.",
    seoTitle: "Shift Work and Health: Sleep, Meals and Safety",
    seoDescription: "How shift work affects the body clock, and practical tips for daytime sleep, meal timing, staying active and getting home safely after night shifts.",
    body: `Nurses, drivers, security staff, factory workers, call-centre teams and many others work outside the usual daytime hours. Shift work keeps society running, but it can be hard on the body. Good habits can make a real difference.

## What it is

Shift work is any work schedule outside the regular daytime – night shifts, early starts, evening shifts and rotating rosters. Our bodies have a "body clock" (circadian rhythm) that is set mostly by light and tells us to be awake in the day and asleep at night.

## Why it matters

Working against the body clock can make sleep shorter and lighter.

[evidence:moderate] Shift workers are at higher risk of sleep problems, digestive upsets and accidents linked with sleepiness.
[evidence:moderate] Long-term shift work is linked with higher risk of weight gain and heart disease, though many factors are involved. Shift workers with diabetes can find blood sugar harder to manage.

## How it affects your body

At night, the body expects to rest, so digestion is slower and alertness drops, especially in the early hours of the morning. Sleeping in the daytime is often disturbed by light, noise and family life.

## Everyday habits that help

### Sleep

- **Protect your sleep time** – tell family and friends, and switch the phone to silent.
- **Make the bedroom dark and quiet** – heavy curtains, an eye mask and earplugs help.
- **Keep a regular routine** where you can, even on days off.
- **A short nap before a night shift** may help alertness.
- **Wear sunglasses on the way home** after a night shift to reduce bright morning light.

### Meals

- **Eat a main meal before your shift** and lighter meals or snacks during the night.
- **Pack food from home** – roti and sabzi, dal and rice, sandwiches, fruit, yoghurt, nuts – instead of relying on vending machines.
- **Drink water** through the shift.
- **Limit caffeine** in the last part of the shift so you can sleep afterwards.
- **Avoid a heavy meal just before sleeping.**

### Movement and wellbeing

- **Stay active** – a walk or exercise before your shift or after waking.
- **Keep in touch with family and friends**; shift work can feel isolating.

!> Drowsy driving is dangerous. If you are very sleepy after a night shift, nap before driving, use public transport or ask someone to collect you.

## Common mistakes

- Using lots of caffeine or energy drinks to get through the shift.
- Using alcohol to fall asleep, which breaks up sleep later.
- Snacking on sweets and fried food through the night.
- Cutting sleep short to fit in everything else.

## When to get professional advice

Talk to a doctor if you have ongoing trouble sleeping, feel very sleepy at work, have low mood, or have a health condition (such as diabetes or epilepsy) where meal or medicine timing matters. Some workplaces offer occupational health support.

## Questions people ask

### Can my body fully adjust to night shifts?

Many people never fully adjust, especially on rotating rosters. Good sleep habits help reduce the effects.

### Should I eat at night?

A light meal or snacks is usually better than a large meal during the early-morning hours.

### Do sleeping pills help?

Sleep medicines should only be used if a doctor recommends them. Talk to your doctor before taking any.

See also: [bedtime routine and sleep hygiene](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene), [caffeine, screens and sleep](/lifestyle-guidance/sleep/caffeine-screens-and-sleep) and [workplace wellness](/lifestyle-guidance/healthy-habits/workplace-wellness).`,
    references: refs(R.bhcShift, R.nhlbiHabits, R.hdSleep),
    related: ["bedtime-routine-and-sleep-hygiene", "caffeine-screens-and-sleep", "workplace-wellness", "regular-meal-times"],
  },
  // ------------------------------------------------------------------ 7
  {
    slug: "staying-well-in-hot-weather",
    category: "ls-special-topics",
    sort: 7,
    title: "Staying well in hot weather",
    summary: "How heat affects the body, who is most at risk, practical ways to keep cool and hydrated during heatwaves, and the warning signs of heat exhaustion and heatstroke that need urgent help.",
    seoTitle: "Staying Well in Hot Weather and Heatwaves",
    seoDescription: "Keep cool and safe in hot weather: who is most at risk, everyday tips for heatwaves, and the warning signs of heat exhaustion and heatstroke.",
    body: `Hot summers and heatwaves are becoming more common in India, Australia and many other places. Heat can be dangerous, but most heat illness can be prevented with simple steps.

## What it is

Heat illness happens when the body cannot cool itself enough. It ranges from heat rash and cramps to **heat exhaustion** and **heatstroke**, which is a medical emergency.

## Why it matters

The World Health Organization notes that extreme heat increases illness and deaths, and can worsen existing conditions such as heart, lung and kidney disease.

People at higher risk include:

- Babies and young children
- Older adults, especially those living alone
- Pregnant women
- People with long-term health conditions or on certain medicines
- Outdoor workers, athletes and people doing hard physical work
- People without access to cooling

## How it affects your body

The body cools mainly by sweating. In hot, humid weather sweat evaporates less well, so body temperature can rise. Losing a lot of fluid through sweat can lead to dehydration.

[evidence:strong] Staying out of the heat, keeping cool and drinking enough fluids lower the risk of heat illness.

## Everyday habits that help

1. **Plan your day** – do errands and exercise early morning or evening.
2. **Stay in the shade or indoors** in the hottest part of the day.
3. **Drink fluids regularly** before you feel thirsty. Water, buttermilk, nimbu pani with little sugar, and coconut water are good choices. How much you need depends on your body, activity and the weather.
4. **Wear light, loose, light-coloured cotton clothes** and a hat.
5. **Keep your home cool** – close curtains on the sunny side, use fans, and open windows when it is cooler outside.
6. **Cool your body** with a damp cloth or a cool shower.
7. **Eat lighter meals** with fruit and vegetables.
8. **Check on older neighbours and relatives.**
9. **Never leave children or pets in a parked car.**

!> If you have heart, kidney or liver disease, or your doctor has told you to limit fluids, ask your doctor how much to drink in hot weather. Do not change prescribed medicines on your own.

## Warning signs

**Heat exhaustion** can cause headache, dizziness, nausea, heavy sweating, cramps, fast breathing or pulse, and feeling very tired. Move to a cool place, lie down with feet slightly raised, sip water or rehydration drinks and cool the skin. They should feel better within about 30 minutes.

E> Heatstroke is an emergency. Call 112 in India, 000 in Australia, or your local emergency number if someone is still unwell after 30 minutes of cooling, has hot skin and is not sweating, has a very high temperature, is confused, has a fit (seizure) or loses consciousness. Keep cooling them while you wait.

[[find-help]]

## Common mistakes

- Waiting until you are thirsty to drink.
- Drinking a lot of alcohol or very sugary drinks in the heat.
- Exercising hard in the middle of the day.
- Thinking young, fit people cannot get heatstroke.

## When to get professional advice

Ask your doctor or pharmacist whether any of your medicines affect how your body handles heat. Seek medical help early for babies, older people and anyone with a long-term condition who seems unwell in the heat.

## Questions people ask

### Is a fan enough?

Fans help, but in extreme heat they may not cool the body enough. Cool showers and cooler rooms help more.

### Should I drink salty drinks?

For most people, water and normal meals are enough. After heavy sweating, oral rehydration solution can help.

### Can I still exercise in summer?

Yes, at cooler times of day, more gently, and with plenty of fluids.

See also: [staying hydrated in heat and exercise](/lifestyle-guidance/nutrition/staying-hydrated-in-heat-and-exercise) and [lifestyle for seniors](/lifestyle-guidance/age-based-guidance/lifestyle-for-seniors).`,
    references: refs(R.nhsHeat, R.whoHeat, R.bhcHeat),
    related: ["staying-hydrated-in-heat-and-exercise", "hydration-and-your-body", "lifestyle-for-seniors"],
    facts: "Highest risk: Babies, older adults, pregnant women, people with long-term conditions, outdoor workers\nEmergency: Heatstroke – call 112 (India), 000 (Australia) or your local number",
  },
  // ------------------------------------------------------------------ 8
  {
    slug: "quitting-tobacco",
    category: "ls-special-topics",
    sort: 8,
    title: "Quitting tobacco",
    summary: "Why cigarettes, bidis, gutkha, khaini and other chewing tobacco all harm health, the benefits of quitting at any age, practical steps to quit, and free quitline support in India and Australia.",
    seoTitle: "Quitting Tobacco: Smoking, Bidi and Gutkha",
    seoDescription: "Why all forms of tobacco harm health, the benefits of quitting, practical steps to stop, and free quitlines: India 1800 112 356, Australia 13 78 48.",
    body: `Quitting tobacco is one of the best things you can do for your health, at any age. It can be hard because nicotine is addictive, but many people succeed, especially with support.

## What it is

Tobacco is used in many forms:

- **Smoked**: cigarettes, bidis, hookah, cigars and roll-your-own
- **Smokeless (chewed or sucked)**: gutkha, khaini, zarda, paan with tobacco, mawa, snuff and other chewing tobacco

All forms of tobacco are harmful. There is no safe form.

## Why it matters

The World Health Organization describes tobacco as one of the biggest public health threats the world has faced.

[evidence:strong] Smoking causes many cancers, heart disease, stroke and lung diseases such as COPD.
[evidence:strong] Smokeless tobacco causes cancers of the mouth and throat and other serious harms.
[evidence:strong] Second-hand smoke harms other people, especially children.
[evidence:strong] Counselling and medication can more than double a person's chance of quitting successfully.

## How quitting helps your body

Benefits begin soon after the last cigarette or chew. Within weeks to months, circulation and breathing can improve. Over the years the risk of heart disease, stroke and many cancers falls. Quitting also saves money and protects your family.

## Practical steps to quit

1. **Pick a quit date** and tell family and friends.
2. **Know your triggers** – tea, meals, stress, friends who use tobacco – and plan what you will do instead.
3. **Remove tobacco, lighters and pouches** from your home, car and bag.
4. **Get support.** Call a free quitline:
   - **India**: National Tobacco Quit Line **1800 112 356** (toll-free)
   - **Australia**: Quitline **13 78 48**
   - Elsewhere: ask your doctor or local health service
5. **Ask a doctor or pharmacist about medicines that help.** Nicotine replacement therapy and some prescription medicines can ease cravings. Use them only on the advice of a doctor or pharmacist, who can check they suit you.
6. **Handle cravings** – they usually pass in a few minutes. Drink water, chew sugar-free gum or saunf, take a walk, or try slow breathing.
7. **If you slip, do not give up.** Many people need several attempts before they quit for good.

[[tool:breathing]]

## Common mistakes

- Switching from cigarettes to bidis or gutkha, thinking they are safer. They are not.
- Trying to "cut down" without a plan to stop.
- Waiting for a "perfect" stress-free time to quit.
- Feeling ashamed after a slip instead of learning from it.

i> Vapes and e-cigarettes are not risk-free, and laws on them differ between countries. Talk to a doctor about proven ways to quit.

## When to get professional advice

Talk to a doctor or dentist if you notice a sore, white or red patch in your mouth that does not heal, a lasting cough, coughing blood, chest pain or breathlessness. Pregnant women and people with heart disease or mental health conditions should get medical advice on quitting.

## Questions people ask

### Is it too late to quit?

No. Quitting at any age brings health benefits.

### What withdrawal symptoms might I get?

Cravings, irritability, restlessness, trouble sleeping and increased appetite are common. They ease over the following weeks.

### Will I gain weight?

Some people do. Regular meals, healthy snacks and activity help, and the health benefits of quitting are much greater.

See also: [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress) and [oral hygiene](/lifestyle-guidance/healthy-habits/oral-hygiene).`,
    references: refs(R.whoTobacco, R.whoQuitBenefits, R.ntcp, R.auQuit, R.nhsQuit),
    related: ["managing-everyday-stress", "oral-hygiene", "relaxation-and-breathing-techniques", "mens-health-and-lifestyle"],
    facts: "India quitline: 1800 112 356 (toll-free)\nAustralia Quitline: 13 78 48\nNo safe form: Cigarettes, bidis, hookah, gutkha, khaini and other chewing tobacco",
  },
  // ------------------------------------------------------------------ 9
  {
    slug: "alcohol-and-health",
    category: "ls-special-topics",
    sort: 9,
    title: "Alcohol and health",
    summary: "What the World Health Organization says about alcohol and health, how alcohol affects the body, practical ways to drink less or not at all, and where to find help.",
    seoTitle: "Alcohol and Health: Risks and Getting Help",
    seoDescription: "WHO says no level of alcohol is safe for health. Learn how alcohol affects the body, ways to cut down or stop, and where to get help.",
    body: `Alcohol is part of social life in many communities, but it carries real health risks. This page explains the facts without judgement and shares ways to drink less or not at all.

## What it is

Alcohol (ethanol) is found in beer, wine, spirits, country liquor and toddy. It is a psychoactive, dependence-producing substance.

## Why it matters

The World Health Organization states that **when it comes to alcohol, there is no safe level of drinking that does not affect health**. The risk starts from the first drink and rises with the amount you drink.

[evidence:strong] Alcohol causes at least seven types of cancer, including bowel cancer and breast cancer in women.
[evidence:strong] Alcohol increases the risk of injuries, road accidents, violence, liver disease and heart problems.
[evidence:strong] Not drinking is the safest choice during pregnancy and for people under 18.

Some countries set guidelines to lower risk for adults. For example, Australia's NHMRC advises healthy adults to drink no more than 10 standard drinks a week and no more than 4 on any one day, and notes that the less you drink, the lower your risk. These are not "safe" limits.

## How it affects your body

Alcohol affects the brain within minutes, slowing reactions and judgement. Over time, regular drinking can damage the liver, raise blood pressure, disturb sleep, affect mood and memory, and interact with many medicines.

## Harm reduction: everyday habits that help

If you choose to drink:

1. **Have alcohol-free days** each week.
2. **Count your drinks** – home pours are often larger than a standard drink.
3. **Eat before and while drinking.**
4. **Alternate** each drink with water or a non-alcoholic drink.
5. **Never drink and drive**, or ride with a driver who has been drinking.
6. **Do not mix alcohol with sleeping pills, pain medicines or other drugs.**
7. **Say "no thanks" with confidence** – you do not have to explain.

i> Cutting down at any level lowers risk. Stopping completely is the lowest-risk choice.

!> People who drink heavily every day should not stop suddenly without medical advice. Withdrawal can be dangerous and may need supervision.

## Getting help

- Talk to your doctor – they can help you plan to cut down or stop, and check your health.
- **India**: Tele-MANAS **14416** offers free mental health support and can guide you to services.
- **Australia**: healthdirect lists alcohol and drug support services, or speak to your GP.

E> Call 112 in India, 000 in Australia, or your local emergency number if someone cannot be woken, is breathing slowly or irregularly, is vomiting while drowsy, or has a seizure after drinking. Keep them on their side.

[[find-help]]

## Common mistakes

- Believing a drink is "good for the heart". WHO says this does not outweigh the risks.
- Thinking beer or wine is safer than spirits. It is the alcohol that causes harm.
- Using alcohol to sleep or cope with stress.

## When to get professional advice

See a doctor if you find it hard to cut down, need more to feel the effect, drink in the morning, or if drinking affects your work, family or mood.

## Questions people ask

### Is it okay to drink occasionally?

Less is always lower risk. Many people choose not to drink at all.

### Can I drink while taking medicines?

Ask your doctor or pharmacist. Alcohol interacts with many medicines.

### How can I support a family member?

Talk calmly when they are sober, avoid blame, and encourage them to see a doctor. Look after your own wellbeing too.

See also: [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress) and [when to seek mental health support](/lifestyle-guidance/mental-wellness/when-to-seek-mental-health-support).`,
    references: refs(R.whoAlcoholNoSafe, R.whoAlcohol, R.nhmrcAlcohol, R.hdAlcohol, R.teleManas),
    related: ["managing-everyday-stress", "when-to-seek-mental-health-support", "why-sleep-matters", "mens-health-and-lifestyle"],
    facts: "WHO: No safe level of alcohol for health\nAustralia (NHMRC, healthy adults): No more than 10 standard drinks a week and 4 on any one day\nSafest choice: No alcohol in pregnancy or under 18",
  },
  // ------------------------------------------------------------------ 10
  {
    slug: "healthy-habits-for-busy-people",
    category: "ls-special-topics",
    sort: 10,
    title: "Healthy habits for busy people",
    summary: "Realistic ways to fit healthy eating, movement, sleep and rest into a packed day – quick meals, short bursts of activity, better sleep and small habits that build over time.",
    seoTitle: "Healthy Habits for Busy People: Small Steps",
    seoDescription: "Short on time? Simple ways to eat better, move more, sleep well and manage stress when work, study and family keep you busy.",
    body: `Work, study, commuting, children and caring for parents can leave little time for yourself. The good news: health does not need hours each day. Small, steady habits work.

## What it is

Healthy habits for busy people are **small, realistic actions** that fit into a normal day – not perfect diets or long workouts. They focus on the basics: food, movement, sleep, stress and connection.

## Why it matters

[evidence:strong] Regular physical activity, a balanced diet, enough sleep and not smoking all lower the risk of many long-term diseases.
[evidence:moderate] Small, specific habits linked to an existing routine are easier to keep than big changes.

The World Health Organization recommends adults do at least 150 minutes of moderate-intensity physical activity per week (or an equal amount of vigorous activity), and says some activity is better than none. This can be built up in short sessions.

## How it affects your body

Long hours of sitting, skipped meals, late nights and constant stress can leave you tired, irritable and more likely to reach for quick, less healthy food. Small regular habits help keep energy, mood and focus steadier.

## Everyday habits that help

### Food

- **Plan a few meals** for the week and shop once.
- **Cook in batches** – dal, rajma, chole, sabzi or soups – and refrigerate or freeze portions.
- **Keep quick options ready**: eggs, curd, paneer, sprouts, frozen vegetables, oats, fruit, nuts.
- **Pack lunch and a snack** to avoid relying on canteen fried food.
- **Fill half the plate with vegetables** when you can.

### Movement

- **Walk while you talk** on phone calls.
- **Take the stairs** and park further away.
- **Stand up every 30–60 minutes** at a desk.
- **Do 10 minutes** of brisk walking, yoga or bodyweight exercises – short bouts add up.

### Sleep and rest

- **Set a regular wake-up time.**
- **Put screens away** before bed.
- **Take short breaks** during work for slow breathing.

[[tool:breathing]]

### Connection

- **Eat at least one meal a day with family or friends**, without screens.

[[tool:checklist]]

## Common mistakes

- Waiting for "more time" to start.
- Trying to change everything at once.
- Cutting sleep to fit more in.
- Seeing a missed day as failure. Just restart the next day.

i> Try "habit stacking": link a new habit to one you already have – for example, stretch for two minutes after brushing your teeth.

## When to get professional advice

If you feel constantly exhausted, stressed, low in mood, or notice changes in your health, talk to a doctor. Ask about regular check-ups that suit your age and health.

## Questions people ask

### Is 10 minutes of exercise worth it?

Yes. Every bit of activity counts, and short sessions add up across the week.

### What is the quickest healthy breakfast?

Options include curd with fruit, poha with vegetables, a boiled egg with toast, or overnight oats.

### How do I stop late-night snacking?

Eat regular meals, keep tempting snacks out of sight, and go to bed at a regular time.

See also: [moving more at work](/lifestyle-guidance/exercise/moving-more-at-work), [meal planning basics](/lifestyle-guidance/meal-planning/meal-planning-basics) and [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).`,
    references: refs(R.whoActivity, R.whoDiet, R.nhsExerciseBenefits, R.nhsStressTips),
    related: ["moving-more-at-work", "meal-planning-basics", "managing-everyday-stress", "reducing-sitting-time"],
  },
];

export const LIFESTYLE_FAQS: SeedFaq<LifestyleCategorySlug>[] = [
  // ---- General health
  {
    sort: 1, category: "ls-understanding-health", question: "What is a healthy lifestyle?", article: "what-is-a-healthy-lifestyle",
    answer: "A healthy lifestyle is the everyday pattern of habits that supports your body and mind: eating a varied, balanced diet, being physically active, sleeping well, managing stress, staying connected with people and avoiding tobacco and harmful alcohol use. It is not about being perfect. Small, steady habits you can keep matter more than short bursts of strict change.",
    references: refs(R.whoNcd, R.whoDiet),
  },
  {
    sort: 2, category: "ls-understanding-health", question: "How can I improve my daily health?", article: "how-lifestyle-affects-the-body",
    answer: "Start with one or two small changes, such as adding a vegetable to each meal, walking for 10 minutes after dinner, drinking water instead of sugary drinks or going to bed at a regular time. Once a habit feels easy, add another. Our [daily healthy-habits checklist](/lifestyle-guidance/tools) can help you keep track.",
    references: refs(R.whoActivity, R.nhsEightTips),
  },
  {
    sort: 3, category: "ls-understanding-health", question: "Why is preventive healthcare important?", article: "preventive-health-and-check-ups",
    answer: "Preventive healthcare means looking after your health before problems start, and finding them early when they are easier to manage. It includes healthy habits, vaccinations and recommended check-ups and screening. Many long-term conditions, such as high blood pressure and type 2 diabetes, cause no symptoms at first, so checks can pick them up early.",
    references: refs(R.whoNcd, R.nhsHealthCheck),
  },
  {
    sort: 4, category: "ls-understanding-health", question: "How often should I have a health check-up?", article: "preventive-health-and-check-ups",
    answer: "There is no single schedule that suits everyone. How often you need check-ups depends on your age, sex, family history, health conditions and the screening programmes in your country. Ask your doctor which checks, such as blood pressure, blood sugar, cholesterol or cancer screening, are right for you and how often.",
    references: refs(R.nhsHealthCheck, R.whoNcd),
  },
  // ---- Nutrition
  {
    sort: 5, category: "ls-nutrition-basics", question: "What is a balanced diet?", article: "understanding-food-groups",
    answer: "A balanced diet includes a variety of foods from all the main food groups: vegetables and fruit, whole grains and millets, pulses, nuts and seeds, milk and curd or alternatives, and for those who eat them, eggs, fish and meat. It keeps salt, sugar and unhealthy fats low. The right amounts vary with age, activity and health, so national dietary guidelines are a good guide.",
    references: refs(R.icmrDgi, R.whoDiet),
  },
  {
    sort: 6, category: "ls-macronutrients", question: "How much protein does the body need?", article: "protein-explained",
    answer: "Protein needs depend on age, sex, body size, pregnancy or breastfeeding, activity and health. Official tables such as the Australian and New Zealand Nutrient Reference Values and the ICMR-NIN guidelines give amounts for different groups. Most people can meet their needs by including a protein food such as dal, pulses, paneer, curd, eggs, fish or meat at each meal. Ask a dietitian if you have special needs.",
    references: refs(R.nrvProtein, R.icmrDgi),
  },
  {
    sort: 7, category: "ls-fibre-digestion", question: "Which foods contain fibre?", article: "dietary-fibre",
    answer: "Fibre is found only in plant foods. Good sources include whole grains (whole-wheat atta, brown rice, oats, millets such as jowar, bajra and ragi), pulses and legumes (dal, rajma, chana), vegetables, fruit with the skin where edible, and nuts and seeds. Increase fibre gradually and drink enough fluids to help your gut adjust.",
    references: refs(R.bhcFibre, R.icmrDgi),
  },
  {
    sort: 8, category: "ls-macronutrients", question: "Are carbohydrates unhealthy?", article: "carbohydrates-explained",
    answer: "No. Carbohydrates are the body's main source of energy, and starchy foods like whole grains, millets and pulses also provide fibre, vitamins and minerals. The type and amount matter: whole grains and pulses are better choices than refined flour, sugary foods and sugary drinks. People with diabetes should follow their own doctor's or dietitian's advice.",
    references: refs(R.nhsStarchy, R.whoDiet),
  },
  {
    sort: 9, category: "ls-macronutrients", question: "What are healthy fats?", article: "dietary-fats-explained",
    answer: "Healthy fats are mostly unsaturated fats, found in nuts, seeds, vegetable oils such as mustard, groundnut and olive oil, and oily fish. Health bodies advise using these in place of saturated fats (found in ghee, butter, fatty meat and coconut oil) and avoiding industrial trans fats found in some fried and bakery foods. All fats are energy-dense, so small amounts go a long way.",
    references: refs(R.nhsFats, R.whoDiet),
  },
  {
    sort: 10, category: "ls-vitamins", question: "Why are vitamins important?", article: "vitamin-d",
    answer: "Vitamins are nutrients the body needs in small amounts for growth, energy use, immunity, healthy skin, eyes, blood and bones. Each vitamin has its own jobs; for example, vitamin D helps the body use calcium. Most people can get the vitamins they need from a varied diet, although some groups may be advised otherwise by their doctor.",
    references: refs(R.nhsVitamins, R.medlineVitamins),
  },
  {
    sort: 11, category: "ls-vitamins", question: "Are supplements always necessary?", article: "vitamin-b12",
    answer: "No. Most people can get the nutrients they need from a varied, balanced diet. Some people may need a supplement for a specific reason, such as during pregnancy, with certain health conditions, or on a vegan diet (vitamin B12), but this should be decided with a doctor or dietitian. Supplements can interact with medicines and too much of some nutrients can be harmful.",
    references: refs(R.nccihSupplements, R.nhsVitamins),
  },
  // ---- Diet
  {
    sort: 12, category: "ls-meal-planning", question: "What should I eat for breakfast?", article: "healthy-breakfast-ideas",
    answer: "A good breakfast often combines a whole grain, a protein food and some fruit or vegetables. Ideas include vegetable poha or upma, besan chilla, idli with sambar, oats with milk and fruit, whole-grain toast with egg or paneer, or curd with fruit and nuts. Choose what suits your routine and appetite.",
    references: refs(R.bhcBreakfast, R.icmrDgi),
  },
  {
    sort: 13, category: "ls-meal-planning", question: "What is a healthy lunch?", article: "healthy-lunch-ideas",
    answer: "A healthy lunch usually fills about half the plate with vegetables or salad, a quarter with whole grains (roti, brown rice, millets) and a quarter with protein (dal, rajma, chana, paneer, eggs, fish or chicken), plus curd if you like. Packing lunch from home makes it easier to control oil, salt and portion size.",
    references: refs(R.icmrDgi, R.nhsBalanced),
  },
  {
    sort: 14, category: "ls-meal-planning", question: "What are healthy evening snacks?", article: "healthy-snacks-and-drinks",
    answer: "Good evening snacks are simple and not deep-fried or very sugary. Ideas include fruit, roasted chana or makhana, a small handful of nuts, sprouts chaat, vegetable sticks with hummus, curd or buttermilk, or a small bowl of vegetable soup. Tea or coffee with less sugar, and not too late in the day, helps sleep too.",
    references: refs(R.whoDiet, R.icmrDgi),
  },
  {
    sort: 15, category: "ls-diet-types", question: "How can I prepare balanced vegetarian meals?", article: "vegetarian-diet",
    answer: "Combine grains with pulses (such as dal and rice, or rajma and roti), add plenty of vegetables, and include milk, curd or paneer for protein and calcium. Nuts, seeds and soy foods add variety. Vegetarians who eat no dairy or eggs need a reliable source of vitamin B12 and may need advice from a doctor or dietitian.",
    references: refs(R.nhsVegetarian, R.hdVegetarian),
  },
  {
    sort: 16, category: "ls-diet-types", question: "How can I eat healthily on a budget?", article: "budget-friendly-healthy-eating",
    answer: "Plan meals, make a shopping list and cook at home. Low-cost foods such as dal, chana, rajma, millets, seasonal vegetables and fruit, eggs and oats are nutritious and filling. Buy in season, choose store brands, use frozen vegetables, and cook in batches to reduce waste. Sugary drinks and packaged snacks usually cost more for less nutrition.",
    references: refs(R.icmrDgi, R.eatForHealth),
  },
  // ---- Weight
  {
    sort: 17, category: "ls-weight", question: "What is a healthy weight?", article: "understanding-body-weight",
    answer: "A healthy weight is a range, not a single number, and it differs between people. Doctors may use measures such as BMI and waist size as a starting point, together with blood pressure, blood tests, fitness and how you feel. Health is about habits as much as weight, and bodies come in many shapes and sizes. A doctor can help you understand what is healthy for you.",
    references: refs(R.whoObesity, R.nhsHealthyWeight),
  },
  {
    sort: 18, category: "ls-weight", question: "What is BMI?", article: "bmi-and-its-limitations",
    answer: "Body mass index (BMI) is your weight in kilograms divided by your height in metres squared. It is a quick screening tool used for adults, but it does not measure body fat directly and does not tell muscle from fat, so it is only a starting point. Children and teenagers need age- and sex-specific BMI charts, so ask a doctor.",
    references: refs(R.whoObesity, R.nhsBmi),
  },
  {
    sort: 19, category: "ls-weight", question: "What factors affect weight?", article: "what-affects-body-weight",
    answer: "Body weight is influenced by many things: what and how much we eat and drink, physical activity, sleep, stress, genes, age, hormones, some medicines and health conditions, and our surroundings, such as access to affordable healthy food and safe places to be active. Because so many factors are involved, weight is not simply about willpower.",
    references: refs(R.whoObesity, R.nhsCalories),
  },
  {
    sort: 20, category: "ls-weight", question: "Why does weight fluctuate?", article: "understanding-body-weight",
    answer: "It is normal for weight to go up and down by small amounts from day to day. Changes in body water, salt intake, the amount of food in your gut, bowel habits, menstrual cycles and exercise all play a part. Looking at the trend over weeks is more useful than daily readings. Talk to a doctor about large or unexplained weight changes.",
    references: refs(R.nhsHealthyWeight),
  },
  {
    sort: 21, category: "ls-weight", question: "How can I develop sustainable eating habits?", article: "sustainable-weight-management",
    answer: "Sustainable habits are ones you can keep for life. Eat regular meals, include vegetables and protein, notice hunger and fullness, eat without screens when you can, and keep sweets and fried foods as occasional treats rather than banning them. Make one change at a time. Very strict diets are hard to keep and often lead to weight regain.",
    references: refs(R.nhsHealthyWeight, R.whoDiet),
  },
  // ---- Exercise
  {
    sort: 22, category: "ls-exercise", question: "How can beginners start exercising?", article: "starting-to-exercise",
    answer: "Start with something you enjoy and can do most days, such as brisk walking, cycling, dancing or yoga, and build up slowly. Short sessions of 10 minutes count. Add some strength activities over time. If you have a health condition, have been inactive for a long time, or have chest pain or dizziness with activity, check with a doctor first.",
    references: refs(R.whoActivity, R.auMovement),
  },
  {
    sort: 23, category: "ls-exercise", question: "Why is walking beneficial?", article: "walking-for-health",
    answer: "Walking is free, low-impact and suitable for most ages. Regular brisk walking helps heart and lung fitness, mood, sleep, weight management and bone health, and lowers the risk of many long-term conditions. Walking with friends or family adds social connection too.",
    references: refs(R.nhsWalking, R.whoActivity),
  },
  {
    sort: 24, category: "ls-exercise", question: "Is strength training important?", article: "strength-training-basics",
    answer: "Yes. Muscle-strengthening activities help keep muscles and bones strong, support balance and daily tasks such as climbing stairs or carrying shopping, and become even more important with age. The NHS, for example, advises adults to do strengthening activities that work all the major muscle groups on at least 2 days a week. You can use bodyweight exercises, resistance bands or household items.",
    references: refs(R.nhsAdultActivity, R.nhsStrength),
  },
  {
    sort: 25, category: "ls-exercise", question: "What should I do if exercise causes pain?", article: "starting-to-exercise",
    answer: "Mild muscle soreness a day or two after new exercise is common. Sharp pain, swelling, or pain that gets worse during exercise is a sign to stop and rest, and see a doctor or physiotherapist if it does not settle. Stop immediately and call 112 in India, 000 in Australia or your local emergency number if you have chest pain, severe breathlessness, fainting or a racing heartbeat. See [exercising safely](/physiotherapy/safety/exercising-safely).",
    references: refs(R.bhcExerciseSafety),
  },
  {
    sort: 26, category: "ls-exercise", question: "How can older adults stay active?", article: "fitness-for-older-adults",
    answer: "Older adults benefit from a mix of activities: walking or swimming, muscle-strengthening exercises, and balance activities such as tai chi or yoga to help prevent falls. Any activity is better than none, and it is fine to start slowly and build up. People with health conditions should ask their doctor or a physiotherapist what is suitable.",
    references: refs(R.nhsOlderActivity, R.whoActivity),
  },
  // ---- Sleep
  {
    sort: 27, category: "ls-sleep", question: "How much sleep do people need?", article: "how-much-sleep-by-age",
    answer: "Sleep needs change with age. US health experts recommend that adults sleep between 7 and 9 hours a night, while children and teenagers need more; for example, teens aged 13 to 18 should sleep 8 to 10 hours a day. Individual needs vary, and how rested you feel during the day is a useful guide.",
    references: refs(R.nhlbiHowMuch, R.hdSleep),
  },
  {
    sort: 28, category: "ls-sleep", question: "Why is sleep important?", article: "why-sleep-matters",
    answer: "During sleep the body and brain rest, repair and process memories. Good sleep supports mood, concentration, learning, immunity and safety. Regularly not getting enough sleep is linked with a higher risk of accidents and of health problems such as heart disease, type 2 diabetes and depression.",
    references: refs(R.nhlbiHowMuch, R.hdSleep),
  },
  {
    sort: 29, category: "ls-sleep", question: "How can I improve my sleeping routine?", article: "bedtime-routine-and-sleep-hygiene",
    answer: "Keep regular sleep and wake times, even on weekends. Get daylight in the morning, limit caffeine after early afternoon, avoid heavy meals and alcohol before bed, and put screens away for the last hour. Keep your bedroom dark, quiet and cool. If you cannot sleep, get up and do something calm until you feel sleepy.",
    references: refs(R.nhlbiHabits, R.hdSleep),
  },
  {
    sort: 30, category: "ls-sleep", question: "When should I seek help for sleep problems?", article: "insomnia-and-sleep-problems",
    answer: "See a doctor if poor sleep lasts for several weeks, affects your daytime life, or if you snore loudly, stop breathing or gasp during sleep, feel very sleepy during the day, or fall asleep while driving. Sleep problems can be linked to other health issues, anxiety or depression, and effective treatments, including talking therapies for insomnia, are available.",
    references: refs(R.hdSleep, R.nhlbiHabits),
  },
  // ---- Mental wellness
  {
    sort: 31, category: "ls-mental-wellness", question: "How can I manage everyday stress?", article: "managing-everyday-stress",
    answer: "Notice what triggers your stress and what helps. Regular activity, enough sleep, slow breathing, breaking tasks into smaller steps, saying no when you need to, and talking with someone you trust can all help. Limiting alcohol, tobacco and late-night screens also makes a difference. If stress feels overwhelming or lasts a long time, talk to a doctor or counsellor.",
    references: refs(R.nhsStressTips, R.nhsFiveSteps),
  },
  {
    sort: 32, category: "ls-mental-wellness", question: "What is mindfulness?", article: "mindfulness-and-meditation",
    answer: "Mindfulness means paying attention to the present moment, such as your breath, body, thoughts and surroundings, with curiosity and without judging. It can be practised through short meditations or during everyday activities like eating or walking. Many people find it helps them feel calmer and cope better with stress.",
    references: refs(R.nhsMindfulness),
  },
  {
    sort: 33, category: "ls-mental-wellness", question: "Why is social connection important?", article: "social-connection-and-relationships",
    answer: "Feeling connected to other people supports both mental and physical health. The World Health Organization recognises loneliness and social isolation as important health concerns. Regular contact with family, friends, neighbours or community groups, even short conversations, can lift mood and provide support in hard times.",
    references: refs(R.whoSocial, R.nhsLoneliness),
  },
  {
    sort: 34, category: "ls-mental-wellness", question: "When should I seek mental health support?", article: "when-to-seek-mental-health-support",
    answer: "Seek support if low mood, worry, stress or changes in sleep, appetite or energy last for more than a couple of weeks, or if they affect your work, study or relationships. Your doctor or a counsellor is a good first step. **If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now**: 112 in India or 000 in Australia for emergencies; in India call Tele-MANAS on 14416, and in Australia call Lifeline on 13 11 14.",
    references: refs(R.teleManas, R.lifeline),
  },
];
