// Lifestyle Guidance – English seed content: diet types (ls-diet-types) and meal planning (ls-meal-planning).
// Body format: see the comment at the top of src/lib/knowledge.ts. Every reference URL below was checked
// (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedArticle, LifestyleCategorySlug } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  whoDiet: "Healthy diet (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
  whoSugars: "WHO calls on countries to reduce sugars intake among adults and children – World Health Organization, 2015. https://www.who.int/news/item/04-03-2015-who-calls-on-countries-to-reduce-sugars-intake-among-adults-and-children",
  whoSodium: "Sodium reduction (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/sodium-reduction",
  whoCvd: "Cardiovascular diseases (CVDs) (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)",
  ninDgi: "Dietary Guidelines for Indians 2024 – ICMR-National Institute of Nutrition, 2024. https://www.nin.res.in/dietaryguidelines/",
  fssai: "Food Safety and Standards Authority of India (Eat Right India) – Government of India, accessed 2026. https://www.fssai.gov.in/",
  efhAdg: "Australian Dietary Guidelines 1–5 – Eat for Health, NHMRC, accessed 2026. https://www.eatforhealth.gov.au/guidelines/australian-dietary-guidelines-1-5",
  efhGroups: "The Five Food Groups – Eat for Health, NHMRC, accessed 2026. https://www.eatforhealth.gov.au/food-essentials/five-food-groups",
  efhServes: "Serve sizes – Eat for Health, NHMRC, accessed 2026. https://www.eatforhealth.gov.au/food-essentials/how-much-do-we-need-each-day/serve-sizes",
  efhBudget: "Healthy eating on a budget – Eat for Health, NHMRC, accessed 2026. https://www.eatforhealth.gov.au/eating-well/tips-eating-well/healthy-eating-budget",
  efhMeals: "Healthy meal and snack ideas – Eat for Health, NHMRC, accessed 2026. https://www.eatforhealth.gov.au/eating-well/tips-eating-well/healthy-meal-and-snack-ideas",
  efhShopping: "Food shopping tips – Eat for Health, NHMRC, accessed 2026. https://www.eatforhealth.gov.au/eating-well/tips-eating-well/food-shopping-tips",
  efhVariety: "How to add variety to your diet – Eat for Health, NHMRC, accessed 2026. https://www.eatforhealth.gov.au/eating-well/tips-eating-well/how-add-variety-your-diet",
  efhChildren: "Healthy eating for infants, children and teenagers – Eat for Health, NHMRC, accessed 2026. https://www.eatforhealth.gov.au/eating-well/healthy-eating-throughout-all-life/healthy-eating-infants-children-and-teenagers",
  efhVegRecipes: "Simple vegetarian recipes – Eat for Health, NHMRC, accessed 2026. https://www.eatforhealth.gov.au/eating-well/healthy-recipes/simple-vegetarian-recipes",
  nhsBalanced: "Eating a balanced diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/eating-a-balanced-diet/",
  nhsEatwell: "The Eatwell Guide – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/the-eatwell-guide/",
  nhsEightTips: "8 tips for healthy eating – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/eight-tips-for-healthy-eating/",
  nhsVegetarian: "The vegetarian diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegetarian-diet/",
  nhsVegan: "The vegan diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegan-diet/",
  nhsFibre: "How to get more fibre into your diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/digestive-health/how-to-get-more-fibre-into-your-diet/",
  nhsSugar: "How does sugar in our diet affect our health? – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/how-does-sugar-in-our-diet-affect-our-health/",
  nhsCutSugar: "How to cut down on sugar in your diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/how-to-cut-down-on-sugar-in-your-diet/",
  nhsFats: "Fat: the facts – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/different-fats-nutrition/",
  nhsSatFat: "Eat less saturated fat – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/eat-less-saturated-fat/",
  nhsCholesterol: "How to lower your cholesterol – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/high-cholesterol/how-to-lower-your-cholesterol/",
  nhsStarchy: "Starchy foods and carbohydrates – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/starchy-foods-and-carbohydrates/",
  nhsDrinks: "Water, drinks and your health – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/",
  nhsSnacks: "Healthier snacks – NHS Healthier Families (UK), accessed 2026. https://www.nhs.uk/healthier-families/food-facts/healthier-snacks/",
  nhsFamilies: "Healthier Families – NHS (UK), accessed 2026. https://www.nhs.uk/healthier-families/",
  nhsMeat: "Meat in your diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/meat-nutrition/",
  nhsFish: "Fish and shellfish – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/fish-and-shellfish-nutrition/",
  nhsDairy: "Milk and dairy products – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-types/milk-and-dairy-nutrition/",
  nhsPregnancy: "Have a healthy diet in pregnancy – NHS (UK), accessed 2026. https://www.nhs.uk/pregnancy/keeping-well/have-a-healthy-diet/",
  nhsProcessed: "What are processed foods? – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/what-are-processed-foods/",
  hdBalanced: "Balanced diet – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/balanced-diet",
  hdVeg: "Vegetarian and vegan diets – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/vegetarian-and-vegan-diets",
  hdMed: "Mediterranean diet – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/mediterranean-diet",
  hdFibre: "High-fibre foods and diet – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/high-fibre-foods-and-diet",
  hdSugar: "Sugar – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/sugar",
  hdHeart: "Healthy heart diet – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/healthy-heart-diet",
  hdProtein: "Protein – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/protein",
  hdSwaps: "Healthy food swaps – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/healthy-food-swaps",
  hdChildren: "Healthy eating for children – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/healthy-eating-for-children",
  hdOver60: "Healthy eating over 60 – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/healthy-eating-over-60",
  hdSalt: "Salt – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/salt",
  bhcVeg: "Vegetarian and vegan eating – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/vegetarian-and-vegan-eating",
  bhcFibre: "Dietary fibre – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/dietary-fibre",
  bhcProtein: "Protein – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/protein",
  bhcBreakfast: "Breakfast – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/breakfast",
  bhcSugar: "Sugar – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/sugar",
  bhcNuts: "Nuts and seeds – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/nuts-and-seeds",
  medlineVeg: "Vegetarian Diet – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/vegetariandiet.html",
  medlineFibre: "Dietary Fiber – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/dietaryfiber.html",
  medlineHeart: "How to Prevent Heart Disease – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/howtopreventheartdisease.html",
  medlineHeartDiet: "Heart-healthy diet – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/patientinstructions/000838.htm",
};
const refs = (...lines: string[]) => lines.join("\n");

/** General education only: no diagnosis, prescription, personalised diet or guaranteed results. Awaiting qualified review. */
export const LIFESTYLE_DIET_MEALS: SeedArticle<LifestyleCategorySlug>[] = [
  // ------------------------------------------------------------------ Diet types
  {
    slug: "balanced-diet-explained",
    category: "ls-diet-types",
    sort: 1,
    title: "A balanced diet explained",
    summary: "What a balanced diet means in everyday meals: a variety of foods from each food group, mostly whole and minimally processed, in amounts that suit your age, body and activity.",
    seoTitle: "A Balanced Diet Explained: Food Groups and Variety",
    seoDescription: "What a balanced diet looks like day to day, the main food groups, nutrients to plan for, its limits, and who should get personal advice from a dietitian.",
    facts: `Main idea: variety from all food groups, mostly whole foods
Plate guide: about half vegetables and fruit
Limit: added sugar, salt and highly processed foods
Personal needs: vary with age, health and activity`,
    body: `A balanced diet is not a special diet with a name. It simply means eating a variety of foods from each of the main food groups, most days, in amounts that suit you. It is the base that most other healthy eating patterns build on.

## What it is

Health agencies around the world describe a similar pattern. A balanced diet includes:

- **Vegetables and fruit** of many colours, ideally making up a large part of each day's food
- **Whole grains and cereals** such as whole wheat atta, brown rice, oats, millets (bajra, jowar, ragi) and wholegrain bread
- **Protein foods** such as dal, beans, chickpeas, paneer, tofu, eggs, fish, chicken or lean meat
- **Milk, curd and alternatives** such as yoghurt, cheese or calcium-fortified plant milks
- **Small amounts of healthy fats** such as mustard, groundnut or olive oil, nuts and seeds
- **Water** as the main drink

[evidence:strong] Official guidelines from WHO, ICMR-NIN, the NHS and Australia agree that a varied diet based on vegetables, fruit, whole grains, pulses and nuts, with limited free sugars, salt and unhealthy fats, supports long-term health.

## Possible benefits

- Supplies the range of nutrients the body needs without relying on any single "superfood"
- Fibre from plant foods supports regular bowel habits and gut health
- Linked with a lower risk of heart disease, type 2 diabetes and some cancers over time
- Flexible: it can fit vegetarian, vegan, non-vegetarian and traditional cuisines

## Limitations and things to watch

- "Balanced" looks different for a growing child, a pregnant woman, an athlete and an older adult. Needs vary.
- Highly processed snacks, sweets and fried foods can crowd out nutritious foods even when the rest of the plate looks good.
- Portion sizes matter as much as food choices.

S> WHO advises that adults keep salt intake to less than 5 grams a day and that free sugars stay below 10% of total daily energy. Most people eat more than this without noticing, mainly from packaged and restaurant foods.

## Typical food choices

A simple way to picture a balanced meal is the **plate method**: fill about half the plate with vegetables (and some fruit across the day), about a quarter with whole grains or other starchy foods, and about a quarter with a protein food. Add a little healthy fat and a glass of water. A thali with sabzi, dal, roti, a small bowl of curd and salad already follows this pattern.

## Nutrients to plan for

- **Fibre** from whole grains, pulses, vegetables and fruit
- **Protein** spread across meals
- **Calcium** from milk, curd, paneer, ragi or fortified alternatives
- **Iron** from pulses, green leafy vegetables, meat or fortified foods, with vitamin C-rich foods to help absorption
- **Vitamin B12** and **vitamin D**, which some people find harder to get from food alone

## Who should get professional advice first

A balanced diet suits most people, but personal advice from a doctor or qualified dietitian matters if you are:

- Pregnant, breastfeeding or planning a pregnancy
- Feeding babies, children or teenagers with special needs
- An older adult with a poor appetite, chewing problems or weight loss you did not plan
- Living with diabetes, kidney disease, heart disease, coeliac disease or food allergies
- Recovering from, or living with, an eating disorder
- Taking medicines that interact with foods (for example some blood thinners)

## Questions people ask

### Do I need to eat every food group at every meal?

No. Balance is about the whole day and week. A light breakfast can be balanced out by a fuller lunch with dal and vegetables.

### Is a balanced diet the same for everyone?

The food groups are the same, but the amounts are not. They depend on age, sex, body size, activity and health. See [portion sizes and food quality](/lifestyle-guidance/nutrition/portion-sizes-and-food-quality) and [understanding food groups](/lifestyle-guidance/nutrition/understanding-food-groups).

### Can I still eat sweets and fried snacks?

Occasionally and in small amounts, yes. The aim is for most of your food to come from nutritious choices, not for any food to be banned.`,
    references: refs(R.whoDiet, R.ninDgi, R.nhsEatwell, R.efhAdg),
    related: ["understanding-food-groups", "portion-sizes-and-food-quality", "meal-planning-basics", "traditional-indian-diet"],
  },
  {
    slug: "vegetarian-diet",
    category: "ls-diet-types",
    sort: 2,
    title: "Vegetarian diet",
    summary: "How a vegetarian diet works, its possible benefits, nutrients worth planning for such as protein, iron, vitamin B12 and zinc, and who should get personal advice first.",
    seoTitle: "Vegetarian Diet: Benefits, Nutrients and Planning",
    seoDescription: "A plain-language guide to vegetarian eating: types, possible benefits, nutrients to plan for (B12, iron, zinc, protein) and when to talk to a dietitian.",
    facts: `Types: lacto, lacto-ovo, ovo vegetarian
Plan for: protein, iron, vitamin B12, zinc, omega-3
Common in: India, where many families eat vegetarian
Works for: most ages when well planned`,
    body: `A vegetarian diet leaves out meat, poultry and fish. Millions of people in India and around the world eat this way for religious, cultural, ethical, environmental or health reasons. A well-planned vegetarian diet can meet most people's nutrient needs, but it still needs thought.

## What it is

There are a few common types:

- **Lacto-vegetarian:** includes milk, curd, paneer and ghee but no eggs. This is the most common pattern in India.
- **Lacto-ovo vegetarian:** includes dairy foods and eggs.
- **Ovo-vegetarian:** includes eggs but no dairy.

Vegan eating, which leaves out all animal foods, is covered in [vegan diet](/lifestyle-guidance/healthy-diet/vegan-diet).

## Possible benefits

[evidence:moderate] Studies suggest that people who eat a well-planned vegetarian diet tend to have lower rates of heart disease, high blood pressure and type 2 diabetes, although other lifestyle habits may also play a part.

- Usually higher in fibre from pulses, whole grains, vegetables and fruit
- Often lower in saturated fat when fried foods and full-fat dairy are kept moderate
- Fits easily with traditional Indian meals built around dal, sabzi and roti

## Limitations and things to watch

- "Vegetarian" does not automatically mean healthy. Samosas, pakoras, sweets, refined flour and sugary drinks are all vegetarian.
- Relying heavily on paneer, cheese, cream and ghee can make meals high in saturated fat.
- Some nutrients come mainly from animal foods, so they need planning.

## Typical food choices

- Dal, rajma, chole, moong, masoor and other pulses
- Paneer, curd, milk and eggs (if eaten)
- Tofu, soya chunks and tempeh
- Whole grains: atta roti, brown rice, millets, oats
- Nuts and seeds: almonds, walnuts, peanuts, flaxseed, til
- A wide variety of vegetables and fruit

## Nutrients to plan for

- **Protein:** combine pulses with grains across the day (dal-chawal, rajma with roti), plus dairy, eggs or soya.
- **Iron:** plant iron is absorbed less easily. Eat pulses and green leafy vegetables with vitamin C-rich foods such as lemon, amla, tomato or guava, and keep tea and coffee away from meals.
- **Vitamin B12:** found naturally in dairy and eggs but not in plant foods. People who eat little dairy or eggs may need fortified foods; a doctor can check B12 levels if needed.
- **Zinc:** from pulses, whole grains, nuts and seeds. Soaking and sprouting may help absorption.
- **Omega-3 fats:** from walnuts, flaxseed and mustard oil.
- **Calcium and vitamin D:** from dairy, ragi, sesame and safe sun exposure.

i> Learn more about [vitamin B12](/lifestyle-guidance/nutrition/vitamin-b12) and [iron](/lifestyle-guidance/nutrition/iron).

## Who should get professional advice first

A vegetarian diet can suit many people, but it is not right for everyone in every situation. Talk to a doctor or qualified dietitian first if you are:

- Pregnant or breastfeeding
- Planning a vegetarian diet for babies, children or teenagers
- An older adult with a small appetite or unplanned weight loss
- Living with diabetes, kidney disease, anaemia or a digestive condition
- Living with or recovering from an eating disorder, as cutting out food groups can sometimes hide restrictive eating
- Taking regular medicines

## Questions people ask

### Can vegetarians get enough protein?

Most can, by eating a protein food at each meal: dal, curd, paneer, eggs, soya or nuts. Needs are higher during pregnancy, growth and older age. See [protein-rich foods](/lifestyle-guidance/meal-planning/protein-rich-foods).

### Should vegetarians take supplements?

Not routinely. Some people may need vitamin B12 or other nutrients, but a doctor or dietitian should decide this based on your diet and, if needed, a blood test.

### Is a vegetarian diet safe for children?

It can be, with careful planning for growth. Get advice from a paediatrician or paediatric dietitian.`,
    references: refs(R.nhsVegetarian, R.hdVeg, R.bhcVeg, R.ninDgi),
    related: ["vegan-diet", "plant-proteins", "vitamin-b12", "protein-rich-foods"],
  },
  {
    slug: "vegan-diet",
    category: "ls-diet-types",
    sort: 3,
    title: "Vegan diet",
    summary: "What a vegan diet includes, possible benefits and limitations, the nutrients that need careful planning (especially vitamin B12, calcium, iodine, iron and omega-3), and who should get advice first.",
    seoTitle: "Vegan Diet: Benefits, Limits and Key Nutrients",
    seoDescription: "A balanced look at vegan eating: what it includes, possible benefits, nutrients to plan for such as vitamin B12, calcium and iodine, and when to get advice.",
    facts: `Leaves out: meat, fish, eggs, dairy, honey
Must plan for: vitamin B12 (not reliably found in plant foods)
Also plan for: calcium, iodine, iron, zinc, omega-3, vitamin D
Advice first: pregnancy, children, older adults, health conditions`,
    body: `A vegan diet leaves out all foods that come from animals: meat, poultry, fish, eggs, milk, curd, paneer, ghee and usually honey. People choose it for ethical, environmental, religious or health reasons. A carefully planned vegan diet can be nutritious, but some nutrients need extra attention.

## What it is

Vegan meals are built from vegetables, fruit, whole grains, pulses, nuts, seeds and plant-based products such as tofu, soya milk and fortified plant yoghurts. Many traditional Indian dishes, such as dal, chana masala, rajma, vegetable sabzi made with oil, and roti, are already vegan or easy to adapt.

## Possible benefits

[evidence:moderate] Research suggests that well-planned vegan diets are often higher in fibre and lower in saturated fat, and are linked with lower cholesterol and blood pressure in some people.

- More vegetables, pulses and whole grains on the plate
- Usually lower in saturated fat when deep-fried and processed foods are limited
- Can lower the environmental footprint of meals

## Limitations and things to watch

- Vitamin B12 is not reliably found in unfortified plant foods, so people eating a vegan diet need a reliable source.
- Many processed vegan products (mock meats, vegan sweets, biscuits) can be high in salt, sugar or fat.
- Cutting out whole food groups without a plan can lead to low intakes of calcium, iodine, iron and protein.
- It can be harder to meet the needs of babies, young children and people with small appetites.

!> Vitamin B12 is essential for blood and nerves. People who eat no animal foods need fortified foods or a supplement agreed with a doctor or dietitian. Do not wait for symptoms such as tiredness or tingling.

## Typical food choices

- Pulses: dal, chana, rajma, lobia, moong sprouts
- Soya foods: tofu, soya chunks, soya milk, tempeh
- Whole grains and millets: atta, brown rice, ragi, bajra, jowar, oats
- Nuts and seeds: peanuts, almonds, walnuts, til, flaxseed, chia
- Calcium-fortified plant milks and yoghurts
- Plenty of vegetables, leafy greens and fruit

## Nutrients to plan for

- **Vitamin B12:** fortified foods or a supplement, as advised by a health professional
- **Calcium:** fortified plant milks, calcium-set tofu, ragi, sesame, some green leafy vegetables
- **Iodine:** iodised salt (used in small amounts) and, in some places, fortified foods
- **Iron and zinc:** pulses, whole grains, seeds and nuts, eaten with vitamin C-rich foods
- **Omega-3 fats:** flaxseed, walnuts, chia and mustard oil
- **Vitamin D:** safe sun exposure and fortified foods; some people may need a doctor's advice
- **Protein:** a protein food at each meal, such as dal, tofu or soya

## Who should get professional advice first

Vegan eating is not the right choice for everyone in every situation. Speak with a doctor or qualified dietitian before starting, or soon after, if you are:

- Pregnant, breastfeeding or planning pregnancy
- Raising babies, children or teenagers on a vegan diet
- An older adult, especially with a small appetite or weak bones
- Living with diabetes, kidney disease (protein and potassium needs may differ), anaemia or bone problems
- Living with or recovering from an eating disorder
- Taking medicines that interact with foods or nutrients

## Questions people ask

### Can a vegan diet give enough protein?

Yes, for most adults, by including pulses, soya, nuts and whole grains across the day. See [protein-rich foods](/lifestyle-guidance/meal-planning/protein-rich-foods).

### Is a vegan diet automatically healthier?

No. It depends on the foods chosen. A vegan diet based on chips, sweets and white bread is not balanced.

### Do vegans need blood tests?

Some people may benefit from occasional checks, for example of vitamin B12 or iron. Your doctor can advise.`,
    references: refs(R.nhsVegan, R.hdVeg, R.bhcVeg, R.medlineVeg),
    related: ["vegetarian-diet", "plant-based-eating", "vitamin-b12", "plant-proteins"],
  },
  {
    slug: "mediterranean-style-eating",
    category: "ls-diet-types",
    sort: 4,
    title: "Mediterranean-style eating",
    summary: "The Mediterranean eating pattern explained: lots of vegetables, pulses, whole grains, nuts and olive oil, with fish and modest dairy. Possible benefits, limits and how to adapt it to Indian kitchens.",
    seoTitle: "Mediterranean-Style Eating Explained Simply",
    seoDescription: "What Mediterranean-style eating includes, the evidence for heart health, its limits, and how to use the same ideas with Indian and Australian foods.",
    facts: `Based on: vegetables, fruit, pulses, whole grains, nuts, olive oil
Moderate: fish, poultry, curd and cheese
Limited: red and processed meat, sweets
Evidence: strongest for heart health`,
    body: `"Mediterranean diet" describes the traditional way of eating in countries around the Mediterranean Sea, such as Greece, Italy and Spain. It is a pattern rather than a strict plan, and its main ideas can be used with almost any cuisine, including Indian food.

## What it is

The pattern is built on:

- Plenty of **vegetables, fruit, pulses** (beans, lentils, chickpeas) and **whole grains**
- **Nuts and seeds** most days
- **Olive oil** as the main fat
- **Fish and seafood** a few times a week, with moderate poultry, eggs, cheese and yoghurt
- **Red and processed meat** only occasionally
- **Sweets** kept for special occasions
- Meals shared slowly with family and friends

## Possible benefits

[evidence:strong] Large studies and trials link Mediterranean-style eating with a lower risk of heart disease and stroke.

[evidence:moderate] It is also linked with better blood sugar control and may support healthy ageing, though results vary between studies.

- High in fibre and unsaturated fats
- Low in highly processed foods
- Flexible and enjoyable, which helps people keep it up

S> Researchers think the benefits come from the whole pattern working together (more fibre, more unsaturated fat, less processed food and less salt) rather than from any single food such as olive oil or red wine. That is why the same ideas can be used with local foods anywhere.

## Limitations and things to watch

- Imported foods such as olive oil, fish and certain cheeses can be expensive. Local alternatives work well.
- Some versions include regular wine. Alcohol is not needed for the benefits, and health agencies do not advise starting to drink for health. See [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).
- Oils and nuts are healthy but energy-dense, so portions still matter.
- Research was done mostly in European populations.

## Typical food choices

Indian and Australian adaptations:

- Chana salad with tomato, onion, cucumber and lemon
- Rajma or mixed-dal curry with brown rice or millet roti
- Grilled or curry-style fish with vegetables
- Vegetable stir-fry in mustard, groundnut or olive oil
- A handful of unsalted nuts as a snack
- Fresh fruit after meals instead of mithai

## Nutrients to plan for

- **Protein:** pulses, fish, eggs, curd; vegetarians can lean on dal, chana and paneer in moderation
- **Calcium:** curd, milk, cheese or fortified alternatives
- **Omega-3 fats:** oily fish or, for vegetarians, walnuts and flaxseed
- **Salt:** cheeses, olives and pickles can be salty, so use small amounts

## Who should get professional advice first

The Mediterranean pattern is widely recommended, but personal advice is wise if you are:

- Pregnant (some fish are high in mercury, and soft cheeses carry listeria risk)
- Planning meals for children, or an older adult with poor appetite
- Living with diabetes, kidney disease or heart disease, especially if your diet has been prescribed
- Living with or recovering from an eating disorder
- Taking medicines such as blood thinners, where changes in leafy green vegetable intake may matter

## Questions people ask

### Do I need olive oil?

No. Olive oil is traditional, but mustard, groundnut, rice bran or canola oil used in small amounts can also fit a heart-healthy pattern.

### Is it a weight-loss diet?

It is not designed for weight loss, and no eating pattern works the same for everyone. It focuses on food quality and long-term health. See [sustainable weight management](/lifestyle-guidance/weight-management/sustainable-weight-management).

### Can vegetarians follow it?

Yes. Use pulses, nuts, curd and eggs as the main protein foods.`,
    references: refs(R.hdMed, R.whoCvd, R.whoDiet, R.nhsPregnancy),
    related: ["heart-healthy-eating", "oils-and-healthy-fats", "plant-based-eating", "fish-and-seafood"],
  },
  {
    slug: "plant-based-eating",
    category: "ls-diet-types",
    sort: 5,
    title: "Plant-based eating",
    summary: "Plant-based eating means building most meals around vegetables, fruit, whole grains, pulses, nuts and seeds. It may or may not include some animal foods. Benefits, limits and nutrients to plan for.",
    seoTitle: "Plant-Based Eating: What It Means and How to Start",
    seoDescription: "Plant-based eating explained: how it differs from vegetarian and vegan diets, possible benefits, nutrients to plan for and who should get advice first.",
    body: `"Plant-based" is a broad term. For some people it means fully vegan. For many others it simply means that **most** of the plate comes from plants, while smaller amounts of dairy, eggs, fish or meat may still be eaten. This flexible approach is sometimes called "flexitarian".

## What it is

Plant-based eating shifts the balance of meals towards:

- Vegetables and fruit
- Whole grains and millets
- Pulses: dal, chana, rajma, lobia, soya
- Nuts and seeds

Animal foods, if included, become a smaller part of the meal rather than the centre of it. Many traditional Indian home meals, such as dal, sabzi, roti and curd, are already largely plant-based.

## Possible benefits

[evidence:strong] Diets rich in vegetables, fruit, whole grains, pulses and nuts are linked with a lower risk of heart disease, type 2 diabetes and some cancers, and are recommended by WHO and national dietary guidelines.

- Higher fibre, which supports gut health and regular bowel habits
- Often lower in saturated fat
- Pulses and grains are usually cheaper than meat
- Lower environmental impact

## Limitations and things to watch

- Ultra-processed "plant-based" products (burgers, nuggets, sweet snacks) can be high in salt, fat and sugar. Plant-based does not always mean healthy.
- Cutting animal foods without replacing their nutrients can lead to low protein, iron, calcium or vitamin B12.
- A sudden large increase in fibre can cause wind and bloating. Increase slowly and drink enough fluids.

i> You do not need to make big changes overnight. Try one fully plant-based meal a day, or replace part of the meat in a curry with chana or rajma.

## Typical food choices

- Breakfast: poha with peas and peanuts, or oats with fruit and seeds
- Lunch: mixed dal, seasonal sabzi, roti and salad
- Dinner: chana or tofu curry with brown rice or millet
- Snacks: roasted chana, fruit, a small handful of nuts

## Nutrients to plan for

- **Protein:** a pulse, soya, dairy or egg food at most meals
- **Iron:** pulses and greens with a vitamin C-rich food
- **Calcium:** dairy or fortified alternatives, ragi, sesame, calcium-set tofu
- **Vitamin B12:** if you eat few or no animal foods, a fortified source is needed; ask a doctor or dietitian
- **Omega-3:** walnuts, flaxseed, mustard oil, or oily fish if eaten
- **Iodine:** iodised salt in small amounts

## Who should get professional advice first

Plant-based eating is flexible, but it is not right for every person in every situation. Get advice from a doctor or qualified dietitian if you are:

- Pregnant or breastfeeding
- Changing the diet of children or teenagers
- An older adult with poor appetite or muscle loss
- Living with diabetes, kidney disease (some plant foods are high in potassium and phosphorus), anaemia or bowel disease
- Living with or recovering from an eating disorder
- Taking medicines that interact with foods, such as warfarin

## Questions people ask

### Is plant-based the same as vegan?

Not always. Vegan means no animal foods. Plant-based usually means mostly plants. See [vegan diet](/lifestyle-guidance/healthy-diet/vegan-diet).

### Will I get enough protein?

Most people can, by including pulses, soya, dairy or eggs and nuts. See [plant proteins](/lifestyle-guidance/nutrition/plant-proteins).

### Are plant-based meat substitutes healthy?

Some are reasonable choices; others are highly processed. Check the label for salt and saturated fat.`,
    references: refs(R.whoDiet, R.hdVeg, R.efhAdg, R.nhsProcessed),
    related: ["vegan-diet", "vegetarian-diet", "plant-proteins", "pulses-and-lentils"],
  },
  {
    slug: "high-fibre-eating",
    category: "ls-diet-types",
    sort: 6,
    title: "High-fibre eating",
    summary: "Eating more fibre from whole grains, pulses, vegetables, fruit, nuts and seeds supports digestion and long-term health. How to increase fibre gradually, what to watch, and who needs advice first.",
    seoTitle: "High-Fibre Eating: Benefits and How to Start",
    seoDescription: "Why fibre matters, the best high-fibre foods in Indian and Australian kitchens, how to add fibre slowly, and when to get medical or dietitian advice.",
    facts: `Found in: whole grains, pulses, vegetables, fruit, nuts, seeds
Not found in: meat, fish, eggs, most dairy
Tip: increase slowly and drink enough fluids
Needs: vary by age and sex – see official tables`,
    body: `Fibre is the part of plant foods that the body does not fully digest. It helps food move through the gut, feeds helpful gut bacteria and helps you feel full. Most people in many countries eat less fibre than recommended.

## What it is

High-fibre eating means choosing more whole plant foods and fewer refined ones. There are two broad kinds of fibre, and most plant foods contain both:

- **Soluble fibre** (oats, barley, pulses, fruit) forms a gel and may help with cholesterol and blood sugar.
- **Insoluble fibre** (wheat bran, whole grains, vegetable skins, nuts) adds bulk and helps bowel movements.

Recommended amounts differ by age and sex; see official tables from ICMR-NIN, NHMRC or the NHS for figures that apply to you. Read more in [dietary fibre](/lifestyle-guidance/nutrition/dietary-fibre).

## Possible benefits

[evidence:strong] Higher fibre intake is linked with a lower risk of heart disease, type 2 diabetes and bowel cancer.

[evidence:moderate] Fibre can help prevent and ease constipation when fluid intake is also adequate.

- Helps you feel fuller for longer
- Supports healthy gut bacteria
- Slows the rise in blood sugar after meals

## Limitations and things to watch

- Adding a lot of fibre quickly can cause wind, bloating and cramps. Increase over a few weeks.
- Drink enough fluids as fibre increases. Needs vary with climate, activity and health.
- Some people with bowel conditions such as irritable bowel syndrome (IBS) or inflammatory bowel disease may need a different approach.
- Fibre supplements are not a replacement for fibre-rich foods.

## Typical food choices

- Whole wheat atta, multigrain or millet roti (bajra, jowar, ragi)
- Brown or red rice, oats, daliya (broken wheat), barley
- Dal, rajma, chole, lobia, moong sprouts
- Vegetables with skins where suitable: bhindi, beans, carrots, peas, leafy greens
- Whole fruit (guava, apple, pear, papaya, orange) rather than juice
- Nuts and seeds: almonds, peanuts, flaxseed, chia

i> Easy swaps: whole wheat atta instead of maida, whole fruit instead of juice, add a handful of chana or peas to sabzi, keep vegetable peels on where safe and clean.

## Nutrients to plan for

- **Fluids:** fibre works best with enough fluid
- **Iron, zinc and calcium:** very high-bran diets can reduce absorption a little; a varied diet usually balances this
- **Protein:** pulses add both fibre and protein

## Who should get professional advice first

High-fibre eating suits most adults, but it is not right for everyone. Get advice first if you:

- Are pregnant (fibre helps with pregnancy constipation, but ask your midwife or doctor about any changes)
- Are planning meals for babies and young children, whose small stomachs fill quickly
- Are an older adult with poor appetite, swallowing difficulty or low fluid intake
- Live with diabetes, kidney disease, bowel disease, a past bowel obstruction or recent bowel surgery
- Live with or are recovering from an eating disorder
- Take medicines, as some fibre supplements affect how medicines are absorbed

## Questions people ask

### Is fruit juice a good source of fibre?

No. Most of the fibre is lost when juice is made. Eat whole fruit instead.

### Will more fibre help my constipation?

It often helps, along with fluids and activity. If constipation is new, severe, or comes with blood or weight loss, see a doctor. See [constipation and bowel habits](/lifestyle-guidance/nutrition/constipation-and-bowel-habits).

### Is brown rice better than white rice?

Brown rice has more fibre. White rice can still be part of a balanced meal with dal and vegetables.`,
    references: refs(R.nhsFibre, R.hdFibre, R.bhcFibre, R.whoDiet),
    related: ["dietary-fibre", "whole-grains", "constipation-and-bowel-habits", "gut-health-and-digestion"],
  },
  {
    slug: "low-sugar-eating",
    category: "ls-diet-types",
    sort: 7,
    title: "Low-sugar eating",
    summary: "Low-sugar eating means cutting down on added and free sugars from sweets, sugary drinks, juices and packaged foods, while still enjoying whole fruit, milk and other nutritious foods.",
    seoTitle: "Low-Sugar Eating: Cutting Down on Added Sugar",
    seoDescription: "What free and added sugars are, WHO advice on limiting them, where hidden sugar hides, simple swaps, and who should get medical advice before changing diet.",
    facts: `Limit: free sugars (added sugar, honey, syrups, juices)
WHO advice: free sugars below 10% of daily energy
Not the target: sugars inside whole fruit, vegetables and plain milk
Biggest sources: sweet drinks, mithai, biscuits, packaged foods`,
    body: `Sugar adds taste and energy but few other nutrients. Low-sugar eating is about reducing the sugars that are added to food and drinks, not about avoiding fruit or plain milk.

## What it is

Health agencies talk about **free sugars**. These include:

- Sugar, jaggery (gur), honey, syrups and glucose added to food and drinks
- Sugars naturally present in fruit juices, including fresh juice

Sugars that are naturally inside whole fruit, vegetables and plain milk are **not** counted as free sugars.

S> WHO recommends that adults and children keep free sugars to less than 10% of their total daily energy intake, and suggests that going below 5% may give extra benefits. For most people this means eating much less sugar than they do now.

## Possible benefits

[evidence:strong] Eating less free sugar lowers the risk of tooth decay, and reducing sugary drinks helps reduce excess energy intake.

- Fewer energy spikes and dips across the day
- More room for nutritious foods
- Taste buds adjust over a few weeks, so less sweet food starts to taste "sweet enough"

## Limitations and things to watch

- Low-sugar does not mean no fruit. Whole fruit brings fibre, vitamins and water.
- Some "sugar-free" products are still high in fat, refined flour or salt.
- Jaggery, honey, coconut sugar and brown sugar are still free sugars, even if they seem more natural.
- Very strict rules about sugar can lead to cravings or guilt. Aim for gradual change.

## Typical food choices

- Water, plain milk, unsweetened tea or coffee, plain chaas (buttermilk) or lemon water without sugar
- Whole fruit instead of juice or fruit drinks
- Plain curd or yoghurt with fresh fruit instead of flavoured versions
- Oats, daliya or poha without added sugar
- Mithai and sweets kept for festivals and in small portions

i> Hidden sugar is common in breakfast cereals, flavoured yoghurt, biscuits, ketchup, packaged drinks and "health" bars. Check the ingredient list for sugar, glucose, sucrose, syrup, maltodextrin and fruit concentrate. See [reading nutrition labels](/lifestyle-guidance/nutrition/reading-nutrition-labels).

## Nutrients to plan for

- **Energy:** if you cut sugary drinks and sweets, replace some of that energy with nutritious foods if your needs require it, especially for children and active people
- **Fibre:** whole fruit, whole grains and pulses help keep you full
- **Calcium:** if you stop sweetened milk drinks, keep plain milk, curd or fortified alternatives

## Who should get professional advice first

Cutting down on added sugar is sensible for most people, but get personal advice if you:

- Are pregnant or have gestational diabetes
- Are planning meals for babies and children (do not use adult rules for young children)
- Are an older adult with a poor appetite, where getting enough energy matters
- Live with diabetes, especially if you take insulin or tablets that can cause low blood sugar, or live with kidney disease
- Live with or are recovering from an eating disorder
- Take any regular medicines that affect blood sugar

## Questions people ask

### Is jaggery healthier than sugar?

Jaggery contains tiny amounts of minerals, but it is still a free sugar. Use it sparingly, just like sugar.

### Are artificial sweeteners a good swap?

The evidence is mixed. Sweeteners cut sugar, but they keep the taste for sweetness and are not a long-term answer on their own. Water and plain milk remain the best everyday drinks.

### Do I need to stop eating fruit?

No. Whole fruit is part of a healthy diet. See [reducing added sugar](/lifestyle-guidance/special-topics/reducing-added-sugar).`,
    references: refs(R.whoSugars, R.whoDiet, R.nhsSugar, R.hdSugar, R.bhcSugar),
    related: ["reducing-added-sugar", "reading-nutrition-labels", "fruits", "healthy-snacks-and-drinks"],
  },
  {
    slug: "heart-healthy-eating",
    category: "ls-diet-types",
    sort: 8,
    title: "Heart-healthy eating",
    summary: "Heart-healthy eating focuses on vegetables, fruit, whole grains, pulses, nuts, healthy oils and fish, with less salt, saturated fat and processed food. What it involves and who needs personal advice.",
    seoTitle: "Heart-Healthy Eating: Foods, Fats and Salt",
    seoDescription: "Everyday heart-healthy eating explained: helpful foods, fats and salt, Indian-kitchen tips, and when people with heart or kidney conditions need advice.",
    facts: `More of: vegetables, fruit, whole grains, pulses, nuts, seeds, fish
Less of: salt, saturated and trans fat, processed meat, sugary drinks
WHO salt advice for adults: less than 5 g a day
Also matters: activity, not smoking, blood pressure checks`,
    body: `Heart disease and stroke are among the leading causes of death worldwide. What we eat is one of the factors we can change. Heart-healthy eating is not one strict diet. It is a pattern that can fit Indian, Australian and many other cuisines.

## What it is

A heart-healthy pattern usually means:

- **Plenty of vegetables, fruit, whole grains and pulses**
- **Nuts, seeds and healthy oils** in place of butter, vanaspati and fatty meats
- **Fish** (especially oily fish) if eaten, and lean poultry rather than processed meat
- **Plain, unsweetened dairy or alternatives**
- **Less salt**, from both cooking and packaged foods
- **Fewer fried snacks, sweets and sugary drinks**

## Possible benefits

[evidence:strong] Reducing salt lowers blood pressure, and replacing saturated fat with unsaturated fats can lower LDL ("bad") cholesterol.

[evidence:strong] Eating patterns rich in vegetables, fruit, whole grains, pulses and nuts are linked with a lower risk of heart disease and stroke.

S> WHO advises adults to keep salt intake to less than 5 grams a day (just under a teaspoon), and to avoid industrially produced trans fats.

## Limitations and things to watch

- Food is only part of heart health. Physical activity, not smoking, limiting alcohol, sleep and managing stress all matter.
- Some people need medicines for blood pressure or cholesterol even with a very good diet. Food changes do not replace prescribed treatment.
- "Low fat" packaged foods may be high in sugar or salt.

E> Chest pain or pressure, pain spreading to the arm, jaw or back, sudden breathlessness, or sudden weakness of the face or arm can be a heart attack or stroke. Call 112 in India, 000 in Australia, or your local emergency number now.

[[find-help]]

## Typical food choices

- Dal, rajma, chana and sprouts several times a week
- Whole grain roti, brown rice or millets
- Sabzi cooked with a small amount of mustard, groundnut, rice bran or olive oil
- Grilled, steamed or curry-style fish instead of deep-fried
- Unsalted nuts and seeds as snacks
- Herbs, spices, lemon and garlic for flavour instead of extra salt
- Pickles, papad, namkeen and packaged sauces in small amounts only

## Nutrients to plan for

- **Fibre**, especially soluble fibre from oats, barley and pulses
- **Unsaturated fats and omega-3** from nuts, seeds, oils and fish
- **Potassium** from vegetables, fruit and pulses (but see the kidney note below)
- **Sodium:** keep salt low

## Who should get professional advice first

Heart-healthy eating suits most people, but personal advice is important if you:

- Are pregnant or breastfeeding
- Are planning meals for children with inherited high cholesterol
- Are an older adult with poor appetite or weight loss
- Live with diabetes, or with kidney disease, where potassium and fluid may need limits
- Live with heart failure, where fluid and salt advice is individual
- Live with or are recovering from an eating disorder
- Take blood thinners such as warfarin, or other medicines that interact with foods

## Questions people ask

### Is ghee bad for the heart?

Ghee and butter are high in saturated fat. Small amounts can fit within a balanced diet; most cooking can use unsaturated oils.

### Which cooking oil is best?

No single oil is best. Use small amounts and rotate oils such as mustard, groundnut, rice bran or olive. Avoid reusing oil many times for deep frying.

### Can diet replace my blood pressure tablets?

Do not stop or change prescribed medicines on your own. Talk with your doctor about how food changes fit with your treatment.`,
    references: refs(R.whoCvd, R.whoSodium, R.hdHeart, R.nhsCholesterol, R.medlineHeartDiet),
    related: ["reducing-salt", "dietary-fats-explained", "oils-and-healthy-fats", "mediterranean-style-eating"],
  },
  {
    slug: "traditional-indian-diet",
    category: "ls-diet-types",
    sort: 9,
    title: "The traditional Indian diet",
    summary: "Traditional Indian home cooking, with dal, sabzi, roti, rice, curd, millets and spices, can be a strong base for healthy eating. How to keep its strengths and adjust oil, salt, sugar and refined grains.",
    seoTitle: "Traditional Indian Diet: Strengths and Smart Swaps",
    seoDescription: "How traditional Indian meals can support health, common pitfalls such as excess oil, salt and refined grains, and simple changes that keep food familiar.",
    facts: `Strengths: pulses, vegetables, whole grains, millets, curd, spices
Watch: oil, ghee, salt, sugar, refined flour and white rice portions
Guidance: ICMR-NIN Dietary Guidelines for Indians 2024
Varies: by region, religion, season and family`,
    body: `India has many food traditions, from Kashmiri to Tamil, Bengali to Gujarati, and Punjabi to North-Eastern cuisines. There is no single "Indian diet". Still, many traditional home meals share a healthy structure that is worth protecting.

## What it is

A typical traditional meal includes:

- A **grain**: roti, rice, millet bhakri or dosa
- A **pulse**: dal, sambar, rajma, chole or kadhi
- One or two **vegetable dishes**: sabzi, poriyal, thoran
- **Curd** or buttermilk
- **Salad, chutney or pickle** in small amounts
- **Spices** such as turmeric, cumin, coriander and ginger

ICMR-National Institute of Nutrition publishes the Dietary Guidelines for Indians, which encourage this kind of varied, mostly plant-based plate.

## Possible benefits

[evidence:strong] Meals based on whole grains, pulses and vegetables, as recommended in Indian and international guidelines, are linked with better long-term health.

- Pulse-and-grain combinations (dal-chawal, rajma-roti, idli-sambar) give good-quality protein for vegetarians
- Fermented foods such as curd, idli and dosa batter are part of daily life
- Seasonal and local vegetables and fruit add variety
- Millets (ragi, bajra, jowar) are rich in fibre and minerals

T> Many families believe certain foods are "hot" or "cold" for the body, or that particular foods should be avoided in pregnancy or illness. These beliefs are part of culture, but some can limit nutritious foods. Check with a doctor or dietitian before cutting out foods.

## Limitations and things to watch

- Modern versions often use more oil, ghee, refined flour (maida), white rice and sugar than in the past.
- Fried snacks (samosa, pakora, namkeen) and mithai have become everyday foods for many.
- Salt is high in pickles, papad, chutneys and packaged snacks.
- Some meals are large in rice or roti but small in vegetables and protein.

## Typical food choices

- Roti made from whole wheat atta, or mixed with millet flour
- Brown, red or hand-pounded rice, or smaller portions of white rice with more dal and sabzi
- A katori of dal or another pulse at lunch and dinner
- Plenty of seasonal sabzi, cooked with a little oil
- Plain curd, raita or chaas
- Fresh fruit as dessert, with mithai for festivals

i> A good everyday check: is half your thali vegetables and dal? If rice or roti takes up most of the plate, add more sabzi and salad.

## Nutrients to plan for

- **Protein:** many Indian meals are low in protein; add dal, curd, paneer, eggs, fish or soya
- **Iron:** anaemia is common in India, especially among women and children; include greens, pulses and vitamin C-rich foods
- **Vitamin B12 and vitamin D:** may be low in some vegetarian and indoor lifestyles; a doctor can advise on testing
- **Iodine:** use iodised salt, in small amounts

## Who should get professional advice first

Traditional Indian food suits many people, but personal advice is important if you are:

- Pregnant or breastfeeding
- Feeding infants, children or teenagers who are growing fast
- An older adult with poor appetite or chewing problems
- Living with diabetes (portion of rice and roti matters), kidney disease, heart disease or anaemia
- Living with or recovering from an eating disorder
- Taking regular medicines

## Questions people ask

### Is white rice unhealthy?

Not on its own. Portion size and what you eat with it matter. Pair it with dal, vegetables and curd, and consider brown rice or millets sometimes.

### Should I cook with ghee?

Ghee can be used in small amounts for flavour. For everyday cooking, unsaturated vegetable oils in small amounts are a good base.

### Are millets better than wheat?

Millets add variety, fibre and minerals. Mixing grains is a good idea; no single grain is right for everyone.`,
    references: refs(R.ninDgi, R.whoDiet, R.fssai),
    related: ["punjabi-food-and-balanced-eating", "balanced-diet-explained", "whole-grains", "pulses-and-lentils"],
  },
  {
    slug: "punjabi-food-and-balanced-eating",
    category: "ls-diet-types",
    sort: 10,
    title: "Punjabi food and balanced eating",
    summary: "Punjabi food is rich in flavour and tradition: makki di roti, sarson da saag, rajma-chawal, lassi, ghee and butter. Practical ways to enjoy these dishes as part of a balanced diet.",
    seoTitle: "Punjabi Food and Balanced Eating: Practical Tips",
    seoDescription: "How to enjoy Punjabi favourites like sarson da saag, makki di roti, rajma-chawal and lassi in balance, with practical tips on ghee, butter, salt and portions.",
    facts: `Strengths: greens, pulses, whole grains, curd and buttermilk
Watch: amounts of ghee, butter, cream, sugar and salt
Idea: keep the dish, adjust the extras
Remember: physical work once burned more energy than today's routines`,
    body: `Punjabi food is loved around the world. Dishes like sarson da saag with makki di roti, rajma-chawal, chole, kadhi and a tall glass of lassi are part of family life, festivals and langar. You do not have to give these foods up to eat well. Small, practical changes can keep the taste and tradition while supporting health.

## What it is

Traditional Punjabi meals were built for farming families who did heavy physical work. Many dishes are naturally nutritious:

- **Sarson da saag:** mustard and other greens, rich in fibre, vitamins and minerals
- **Makki di roti:** maize flour flatbread, a whole grain
- **Rajma, chole, kali dal, kadhi:** pulses and curd that provide protein
- **Lassi and chaas:** made from curd, providing calcium and protein
- **Seasonal vegetables:** gobhi, mooli, gajar, shalgam, methi

The challenge today is that many people are less active, while portions and extras such as ghee, butter, cream and sugar have stayed the same or grown.

## Possible benefits

[evidence:strong] Pulses, leafy greens and whole grains, which are central to Punjabi cooking, are recommended in Indian and international dietary guidelines.

- Saag and other greens add fibre, folate and other nutrients
- Rajma-chawal and dal-roti combine pulses and grains for good-quality protein
- Curd-based foods add calcium

## Limitations and things to watch

- A large dollop of butter or ghee on saag and roti adds a lot of saturated fat and energy.
- Dal makhani and restaurant dishes are often made with cream and butter.
- Sweet lassi can contain a lot of added sugar.
- Parathas fried in ghee, pakoras, samosas and jalebis are best kept for occasional treats.
- Achar (pickle) and salted lassi can add a lot of salt.

## Typical food choices

Practical swaps that keep the flavour:

- **Saag:** cook with a little mustard oil and add ghee or makkhan as a small topping (around a teaspoon) rather than a large spoonful
- **Makki di roti:** enjoy one or two with a big bowl of saag and a side of curd or salad
- **Rajma-chawal:** fill half the plate with rajma and salad, and a quarter with rice; try brown rice sometimes
- **Lassi:** choose plain or salted (with less salt) lassi, or chaas, and keep sweet lassi for occasions
- **Dal makhani:** make it at home with less cream and butter, or alternate with tadka dal
- **Parathas:** stuff with vegetables like mooli, gobhi or methi, and cook with less fat

i> Langar and family celebrations are about sharing. Enjoying these meals is part of a healthy life; balance comes from everyday habits, not from single meals.

## Nutrients to plan for

- **Protein:** rajma, chole, dal, paneer and curd are excellent; spread them across meals
- **Iron:** saag and pulses help, especially eaten with lemon or tomato
- **Fibre:** keep whole grains and greens at the centre of the plate
- **Saturated fat and salt:** the main things to keep in check

## Who should get professional advice first

These tips are general. Get personal advice from a doctor or qualified dietitian if you are:

- Pregnant or breastfeeding
- Planning meals for children or teenagers
- An older adult with poor appetite or weight loss
- Living with diabetes (portions of makki roti, rice and sweet lassi matter), kidney disease (greens and pulses may need limits) or heart disease
- Living with or recovering from an eating disorder
- Taking blood thinners such as warfarin, as large changes in leafy greens like saag can affect them

## Questions people ask

### Is makki di roti healthy?

It is a whole grain and pairs well with saag. Portion size and the amount of ghee or butter on top make the biggest difference.

### Is ghee completely off the menu?

No. Small amounts can fit in a balanced diet. The goal is moderation, not fear of food.

### Is lassi a healthy drink?

Plain or lightly salted lassi and chaas can be good choices. Sweet lassi is best as an occasional treat.`,
    references: refs(R.ninDgi, R.nhsSatFat, R.whoDiet, R.whoSodium),
    related: ["traditional-indian-diet", "heart-healthy-eating", "dairy-and-alternatives", "pulses-and-lentils"],
  },
  {
    slug: "budget-friendly-healthy-eating",
    category: "ls-diet-types",
    sort: 11,
    title: "Budget-friendly healthy eating",
    summary: "Healthy eating does not have to cost more. Practical ways to plan, shop and cook nutritious meals on a budget using pulses, seasonal produce, whole grains, eggs and home cooking.",
    seoTitle: "Healthy Eating on a Budget: Practical Tips",
    seoDescription: "Practical tips to eat well for less: planning, shopping, low-cost nutritious foods like dal, millets, eggs and seasonal vegetables, and reducing food waste.",
    body: `Many people think healthy food is expensive. In fact, some of the most nutritious foods, such as dal, chana, seasonal vegetables, millets, eggs and oats, are among the cheapest. With a little planning, eating well on a budget is possible for most families.

## What it is

Budget-friendly healthy eating means:

- **Planning** meals and shopping lists before buying
- **Choosing low-cost, nutrient-rich staples**
- **Cooking at home** more often
- **Reducing food waste**

It is not a special diet. It is a practical way to make a [balanced diet](/lifestyle-guidance/healthy-diet/balanced-diet-explained) affordable.

## Possible benefits

[evidence:moderate] Planning meals and cooking at home are linked with healthier food choices and lower spending on takeaway and packaged foods.

- Pulses and whole grains are cheap sources of protein and fibre
- Less money spent on packaged snacks and sugary drinks
- Less waste and more control over salt, sugar and oil

## Limitations and things to watch

- Very tight budgets can make variety hard. Food banks, ration schemes and community programmes may help.
- Cheap processed foods can be tempting but are often low in nutrients and high in salt, sugar and fat.
- Buying in bulk only saves money if the food is used before it spoils.

## Typical food choices

Low-cost, nutritious foods:

- **Pulses:** dal, chana, rajma, lobia, moong (dry pulses are usually cheapest; soak and pressure-cook)
- **Grains:** whole wheat atta, rice, oats, daliya, millets
- **Eggs:** an affordable protein for those who eat them
- **Seasonal and local vegetables and fruit:** usually cheaper and fresher
- **Frozen or canned vegetables, fruit, beans and fish:** nutritious and long-lasting; choose no-added-salt or in-water versions
- **Milk and curd:** set curd at home
- **Peanuts and roasted chana:** cheap, filling snacks

i> Shopping tips: make a list and stick to it; compare the unit price; buy store or local brands; do not shop when hungry; check what is already in the fridge first.

## Nutrients to plan for

- **Protein:** pulses and eggs are the most affordable options
- **Iron:** pulses, green leafy vegetables and fortified foods
- **Calcium:** milk, curd, ragi
- **Fruit and vegetables:** aim for variety even if some are frozen or canned

## Who should get professional advice first

These ideas suit most households, but get personal advice if someone in the family is:

- Pregnant or breastfeeding
- A baby, young child or teenager with special dietary needs
- An older adult who is losing weight or struggling to shop and cook
- Living with diabetes, kidney disease (some low-cost foods such as pulses may need limits) or another condition with a prescribed diet
- Living with or recovering from an eating disorder
- Taking medicines that interact with foods

If you are struggling to afford food, a doctor, social worker or community health worker can often connect you with local support.

## Questions people ask

### Are frozen vegetables as healthy as fresh?

Frozen vegetables are usually frozen soon after harvest and keep most of their nutrients. They are a good, low-waste option.

### How can I make leftovers useful?

Turn leftover dal into dal paratha, leftover sabzi into a stuffed roti, or rice into vegetable pulao. Cool leftovers quickly and store them in the fridge. See [food safety at home](/lifestyle-guidance/special-topics/food-safety-at-home).

### Is it worth growing my own herbs?

Even a few pots of coriander, mint, methi or curry leaves can save money and add flavour.`,
    references: refs(R.efhBudget, R.efhShopping, R.ninDgi, R.whoDiet),
    related: ["meal-planning-basics", "family-meal-planning", "pulses-and-lentils", "food-safety-at-home"],
  },
  // ------------------------------------------------------------------ Meal planning
  {
    slug: "meal-planning-basics",
    category: "ls-meal-planning",
    sort: 1,
    title: "Meal planning basics",
    summary: "Planning meals ahead makes healthy eating easier, saves money and reduces waste. A simple step-by-step way to plan a week of balanced meals using the plate method.",
    seoTitle: "Meal Planning Basics: A Simple Weekly Method",
    seoDescription: "How to plan a week of balanced meals: the plate method, shopping lists, batch cooking, leftovers and tips for busy households. General education only.",
    facts: `Plan: a few days to a week at a time
Plate guide: half vegetables, a quarter grains, a quarter protein
Saves: time, money and food waste
Personal plans: from a doctor or qualified dietitian`,
    body: `!> This is general educational information, not a personalised meal plan or prescription. People with medical conditions, pregnancy, allergies or special needs should get advice from a doctor or qualified dietitian.

Meal planning simply means deciding ahead of time what you will eat. It does not need to be complicated. Even planning three or four dinners a week can make healthy eating easier and cut down on last-minute takeaway.

## What it is

A meal plan is a rough guide for the coming days: what you will cook, what you need to buy, and what can be prepared ahead. It should fit your budget, culture, time and taste, and be flexible enough to change.

## Why it matters

[evidence:moderate] People who plan meals and cook at home tend to eat more vegetables and fruit and a more varied diet.

- Fewer "what's for dinner?" moments
- Less money spent on impulse buys and takeaway
- Less food thrown away
- Easier to include all the [food groups](/lifestyle-guidance/nutrition/understanding-food-groups)

## How to plan: step by step

1. **Check your week.** Which days are busy? Who is eating at home?
2. **Check what you have.** Look in the fridge, freezer and pantry first.
3. **Choose meals.** Pick a mix of favourites and one or two new ideas.
4. **Use the plate method** for each main meal (see below).
5. **Write a shopping list** grouped by section: vegetables, fruit, grains, pulses, dairy, protein.
6. **Prepare ahead** where you can: soak pulses, chop vegetables, make a big pot of dal or sambar.
7. **Plan for leftovers.** Cook once, eat twice.

## The plate method

The plate method is a simple visual guide that does not need weighing or counting:

- **About half the plate:** vegetables and salad (with fruit across the day)
- **About a quarter:** whole grains or other starchy foods, such as roti, brown rice, millets, potato or bread
- **About a quarter:** a protein food, such as dal, chana, paneer, tofu, eggs, fish or chicken
- **Plus:** a small amount of healthy fat, and water to drink

Portions differ between people. A growing teenager, a pregnant woman, an older adult and a labourer will all need different amounts.

## Everyday habits that help

- Keep a list of 10 to 15 family favourite meals to rotate
- Cook double batches of dal, rajma, curry or soup and freeze portions
- Keep quick backups: eggs, frozen vegetables, canned beans, oats, curd
- Theme nights can help: dal night, millet night, stir-fry night
- Involve the family in choosing meals

## Common mistakes

- Planning complicated new recipes every night
- Forgetting breakfasts, snacks and lunches
- Buying too much fresh produce that spoils
- Making the plan so strict that it feels like a chore

i> A meal plan is a tool, not a rulebook. If plans change, swap days around or use a backup meal.

## When to get professional advice

See a doctor or qualified dietitian for a personal plan if you are pregnant or breastfeeding, managing diabetes, kidney disease, heart disease, food allergies or coeliac disease, planning for a child with special needs, an older adult losing weight, living with or recovering from an eating disorder, or taking medicines that interact with food.

## Questions people ask

### How far ahead should I plan?

Whatever works for you. Many people plan a week, but even two or three days helps.

### Do I need to count calories?

No. For most people the plate method and a variety of foods are enough. See [calories and energy](/lifestyle-guidance/nutrition/calories-and-energy) for background.

### What if my family eats different diets?

Build a shared base, such as dal, sabzi and roti, and add different protein foods for different people. See [family meal planning](/lifestyle-guidance/meal-planning/family-meal-planning).`,
    references: refs(R.efhMeals, R.efhShopping, R.nhsEatwell, R.ninDgi),
    related: ["example-day-of-healthy-eating", "family-meal-planning", "budget-friendly-healthy-eating", "portion-sizes-and-food-quality"],
  },
  {
    slug: "healthy-breakfast-ideas",
    category: "ls-meal-planning",
    sort: 2,
    title: "Healthy breakfast ideas",
    summary: "Practical, balanced breakfast ideas for vegetarian, vegan and non-vegetarian eaters, from oats and poha to eggs, idli and besan chilla, plus quick options for busy mornings.",
    seoTitle: "Healthy Breakfast Ideas: Indian and Quick Options",
    seoDescription: "Balanced breakfast ideas for every eater: oats, poha, upma, idli, chilla, eggs and quick options, plus tips on fibre, protein and sugary cereals.",
    body: `!> This is general educational information, not a personalised meal plan or prescription. People with medical conditions, pregnancy, allergies or special needs should get advice from a doctor or qualified dietitian.

Breakfast can give you energy and nutrients to start the day. There is no single "best" breakfast, and some people are not hungry first thing. What matters most is the quality of what you eat across the whole day.

## What makes a balanced breakfast

A balanced breakfast usually includes:

- A **whole grain** or other fibre-rich starchy food
- A **protein** food
- **Fruit or vegetables**
- A **drink** such as water, plain milk or unsweetened tea

[evidence:moderate] Breakfasts that include whole grains and fibre are linked with better overall diet quality, but evidence that eating breakfast on its own affects body weight is mixed.

## Vegetarian ideas

- **Oats** cooked with milk, topped with fruit and a few nuts
- **Vegetable poha** with peas and peanuts, and a bowl of curd
- **Vegetable upma or daliya** made with broken wheat or semolina and plenty of vegetables
- **Idli or dosa** with sambar
- **Besan or moong dal chilla** with chopped vegetables and mint chutney
- **Stuffed roti** (methi, mooli, gobhi) with curd, cooked with little oil
- **Wholegrain toast** with paneer bhurji or peanut butter, plus fruit

## Vegan ideas

- Oats with calcium-fortified soya or other plant milk and fruit
- Moong dal or besan chilla with chutney
- Tofu bhurji with wholegrain toast
- Vegetable poha or upma with roasted peanuts
- Ragi porridge made with plant milk

## Non-vegetarian ideas

- Boiled, poached or scrambled eggs with wholegrain toast and tomato
- Vegetable omelette with a multigrain roti
- Egg bhurji with plenty of onion, tomato and capsicum

## Quick options for busy mornings

- Overnight oats with curd or milk and fruit (prepared the night before)
- A banana with a handful of nuts and a glass of milk
- Leftover roti rolled with sabzi or paneer
- Sprouts chaat with lemon, onion and tomato

i> Many packaged breakfast cereals, "health" bars and flavoured drinks contain a lot of added sugar. Check the label, and choose plain oats, muesli without added sugar, or wholegrain cereals. See [reading nutrition labels](/lifestyle-guidance/nutrition/reading-nutrition-labels).

## Common mistakes

- Sweetened tea with biscuits as the whole breakfast
- Fruit juice instead of whole fruit
- Fried parathas with lots of butter every day
- Skipping breakfast and then eating many snacks later

## When to get professional advice

Get personal advice from a doctor or qualified dietitian if you live with diabetes (especially if you take insulin or tablets that can cause low blood sugar), are pregnant, have food allergies or coeliac disease, are planning for a child, are an older adult with a small appetite, are living with or recovering from an eating disorder, or take medicines that must be taken with or without food.

## Questions people ask

### Is it unhealthy to skip breakfast?

Not necessarily. Some people feel better with breakfast and some do not. Children and teenagers generally benefit from a regular breakfast. See [regular meal times](/lifestyle-guidance/healthy-habits/regular-meal-times).

### Is tea with breakfast a problem?

Tea is fine for most adults, but tea can reduce iron absorption from plant foods. Try having it between meals and keep added sugar low.

### Are eggs every day okay?

For most healthy people, eggs can be part of a balanced diet. People with specific health conditions should ask their doctor.`,
    references: refs(R.bhcBreakfast, R.efhMeals, R.nhsEightTips, R.ninDgi),
    related: ["meal-planning-basics", "example-day-of-healthy-eating", "healthy-morning-routine", "whole-grains"],
  },
  {
    slug: "healthy-lunch-ideas",
    category: "ls-meal-planning",
    sort: 3,
    title: "Healthy lunch ideas",
    summary: "Balanced lunch ideas for home, work and school: thali-style meals, packed lunches and quick bowls for vegetarian, vegan and non-vegetarian eaters, built with the plate method.",
    seoTitle: "Healthy Lunch Ideas for Home, Work and School",
    seoDescription: "Balanced lunch ideas using the plate method: thalis, tiffin and packed lunches, quick bowls and wraps for vegetarian, vegan and non-vegetarian eaters.",
    body: `!> This is general educational information, not a personalised meal plan or prescription. People with medical conditions, pregnancy, allergies or special needs should get advice from a doctor or qualified dietitian.

Lunch keeps you going through the afternoon. Whether you eat at home, carry a tiffin to work or pack a school lunch, the same simple idea works: build a balanced plate.

## What makes a balanced lunch

Use the plate method as a guide:

- **About half:** vegetables and salad
- **About a quarter:** whole grains or other starchy foods
- **About a quarter:** a protein food
- **Plus:** water, and a small amount of healthy fat

[evidence:strong] Meals built around vegetables, whole grains and pulses or other protein foods match the advice in WHO, Indian, Australian and UK dietary guidelines.

## Home-style thali ideas

- Wholegrain roti, moong or masoor dal, seasonal sabzi, cucumber-tomato salad and curd
- Brown rice or millet, sambar, a vegetable poriyal and buttermilk
- Rajma or chole with a smaller portion of rice, and a big bowl of salad
- Kadhi with vegetables, roti and a green sabzi

## Packed lunch and tiffin ideas

- Roti rolls filled with paneer or tofu bhurji and vegetables
- Vegetable pulao with chana, plus raita in a separate box
- Lemon rice with peanuts and a side of sprouts salad
- Wholegrain sandwich with hummus or egg, lettuce, tomato and cucumber
- Leftover dal and sabzi with roti (keep cold and reheat well)

## Vegan, vegetarian and non-vegetarian swaps

- **Vegetarian:** dal, paneer, curd, eggs (if eaten), chana
- **Vegan:** dal, chana, rajma, tofu, soya chunks, peanuts, with plant yoghurt instead of curd
- **Non-vegetarian:** grilled or curry chicken, fish curry, egg curry, with the same vegetables and grains

## Everyday habits that help

- Cook extra dinner and pack it as tomorrow's lunch
- Keep pre-washed salad vegetables in the fridge
- Use an insulated lunch box or ice pack to keep food safe
- Sit down to eat, away from your screen if you can

i> Food that sits at room temperature for many hours, especially in hot weather, can grow harmful bacteria. Keep packed lunches cool and eat them within a few hours. See [food safety at home](/lifestyle-guidance/special-topics/food-safety-at-home).

## Common mistakes

- A big plate of rice or noodles with little vegetables or protein
- Relying on fried canteen snacks, chips and sugary drinks
- Skipping lunch and then overeating later in the day

## When to get professional advice

Ask a doctor or qualified dietitian for personal advice if you live with diabetes, kidney disease, heart disease, coeliac disease or food allergies, are pregnant or breastfeeding, are packing lunches for a child with special needs, are an older adult with a poor appetite, are living with or recovering from an eating disorder, or take medicines that interact with foods.

## Questions people ask

### How can I make lunch more filling?

Add a protein food and more vegetables. Pulses, curd, eggs and salads help you feel full for longer.

### Is it okay to eat the same lunch every day?

It is fine for convenience, but rotate vegetables, pulses and grains through the week for more variety.

### What are good lunch drinks?

Water, plain chaas, or unsweetened tea. See [healthy snacks and drinks](/lifestyle-guidance/meal-planning/healthy-snacks-and-drinks).`,
    references: refs(R.efhMeals, R.nhsEatwell, R.ninDgi, R.whoDiet),
    related: ["meal-planning-basics", "healthy-dinner-ideas", "food-safety-at-home", "workplace-wellness"],
  },
  {
    slug: "healthy-dinner-ideas",
    category: "ls-meal-planning",
    sort: 4,
    title: "Healthy dinner ideas",
    summary: "Balanced, practical dinner ideas for weeknights, with vegetarian, vegan and non-vegetarian options, one-pot meals, batch cooking tips and simple ways to keep dinner lighter on oil and salt.",
    seoTitle: "Healthy Dinner Ideas: Quick, Balanced Weeknight Meals",
    seoDescription: "Balanced weeknight dinner ideas using the plate method: dal and sabzi, khichdi, stir-fries, curries and one-pot meals, with veg, vegan and non-veg options.",
    body: `!> This is general educational information, not a personalised meal plan or prescription. People with medical conditions, pregnancy, allergies or special needs should get advice from a doctor or qualified dietitian.

Dinner is often the main family meal. After a long day, simple, familiar meals that come together quickly are usually the easiest to keep up.

## What makes a balanced dinner

The plate method works well:

- **About half:** cooked vegetables and salad
- **About a quarter:** a protein food
- **About a quarter:** whole grains or another suitable carbohydrate, such as roti, rice, millets or potato
- **Plus:** water, and a small amount of oil or ghee

[evidence:strong] National and international guidelines recommend meals based on vegetables, whole grains, pulses and lean protein, with limited salt and saturated fat.

## Weeknight ideas

- **Dal and sabzi night:** tadka dal, a green vegetable, roti and salad
- **Khichdi:** moong dal and rice or millet cooked with vegetables, served with curd and salad
- **Vegetable pulao** with chana or paneer, and raita
- **Stir-fry:** mixed vegetables with tofu, paneer, egg or chicken, over brown rice or noodles
- **Curry night:** chana, rajma, egg, fish or chicken curry with plenty of vegetables and a smaller portion of rice or roti
- **Soup and roti:** thick vegetable and lentil soup with wholegrain roti or bread

## Vegetarian, vegan and non-vegetarian swaps

- **Vegetarian:** paneer, dal, chana, rajma, eggs (if eaten)
- **Vegan:** tofu, soya chunks, dal, chana, rajma, peanuts
- **Non-vegetarian:** fish, chicken, eggs; red meat less often and processed meat rarely

## Everyday habits that help

- Cook a large pot of dal, rajma or sambar on the weekend and use it over two or three days
- Keep frozen vegetables and canned beans for quick meals
- Use a pressure cooker for pulses and one-pot meals
- Flavour with spices, herbs, lemon and garlic rather than extra salt
- Eat dinner a few hours before bed where possible, which some people find helps comfort and sleep

i> Lighter cooking: steam, sauté, grill or bake more often, and keep deep-frying for occasional meals. See [healthy cooking methods](/lifestyle-guidance/special-topics/healthy-cooking-methods).

## Common mistakes

- Very large portions of rice or roti with little vegetables
- Restaurant-style gravies with lots of cream, butter and salt every night
- Eating dinner very late, then going straight to bed
- Eating in front of the TV without noticing how much

## When to get professional advice

Get personal advice from a doctor or qualified dietitian if you live with diabetes (the amount and timing of carbohydrate matters), kidney disease, heart failure, reflux or another condition with a prescribed diet, are pregnant or breastfeeding, have food allergies, are planning for children or an older adult with a poor appetite, are living with or recovering from an eating disorder, or take medicines timed with meals.

## Questions people ask

### Should I avoid carbohydrates at night?

There is no need for most people to avoid them. Choose whole grains and suitable portions. Your needs may differ if you have diabetes. See [carbohydrates explained](/lifestyle-guidance/nutrition/carbohydrates-explained).

### Is khichdi a healthy dinner?

Yes, it can be. Adding vegetables and serving it with curd and salad makes it more balanced.

### How late is too late for dinner?

It varies. Some people sleep better and have less reflux if they finish eating a couple of hours before bed.`,
    references: refs(R.efhMeals, R.nhsEatwell, R.ninDgi, R.whoSodium),
    related: ["meal-planning-basics", "healthy-cooking-methods", "regular-meal-times", "example-day-of-healthy-eating"],
  },
  {
    slug: "healthy-snacks-and-drinks",
    category: "ls-meal-planning",
    sort: 5,
    title: "Healthy snacks and drinks",
    summary: "Snacks can add nutrients between meals when chosen well. Ideas for healthier snacks and everyday drinks, plus how to spot hidden sugar, salt and fat in packaged options.",
    seoTitle: "Healthy Snacks and Drinks: Simple Everyday Ideas",
    seoDescription: "Healthier snack ideas such as fruit, nuts, roasted chana and curd, everyday drink choices, and how to spot hidden sugar and salt in packaged snacks.",
    body: `!> This is general educational information, not a personalised meal plan or prescription. People with medical conditions, pregnancy, allergies or special needs should get advice from a doctor or qualified dietitian.

Snacks are not good or bad in themselves. A well-chosen snack can provide fibre, protein, vitamins and minerals between meals, and help children and active people meet their energy needs. The trouble starts when snacks are mostly fried, salty or sugary foods eaten out of habit.

## What it is

A healthier snack is usually:

- Based on a whole food: fruit, vegetables, nuts, seeds, pulses, curd or whole grains
- Low in added sugar and salt
- A modest portion, rather than a second meal

## Why it matters

[evidence:strong] Sugary drinks are a major source of free sugars, and cutting down on them is one of the most effective ways to reduce sugar intake.

- Packaged snacks such as chips, namkeen, biscuits and cakes are often high in salt, sugar and saturated fat
- Choosing whole-food snacks adds fibre and nutrients

## Snack ideas

- **Fruit:** a whole piece of seasonal fruit such as guava, apple, banana, orange, papaya
- **Nuts and seeds:** a small handful of unsalted almonds, peanuts, walnuts or pumpkin seeds
- **Roasted chana** or makhana (fox nuts) with a little spice instead of a lot of salt
- **Plain curd or yoghurt** (or an unsweetened plant alternative) with fruit
- **Sprouts chaat** with onion, tomato and lemon
- **Vegetable sticks** (carrot, cucumber) with hummus or mint chutney
- **Boiled egg** for those who eat eggs
- **Homemade dhokla, idli** or a small besan chilla

## Drink choices

- **Water** is the best everyday drink. How much you need varies with age, body size, activity, climate and health.
- **Plain milk or unsweetened plant milk** (choose calcium-fortified)
- **Chaas (buttermilk)** with little or no added salt
- **Unsweetened tea or coffee** in moderation
- **Nimbu pani (lemon water)** without added sugar
- **Coconut water** in moderate amounts

Drinks to keep for occasional use: soft drinks, packaged fruit drinks, energy drinks, sweetened lassi, milkshakes and fruit juice. See [hydration and your body](/lifestyle-guidance/nutrition/hydration-and-your-body).

i> Packaged snacks labelled "healthy", "multigrain" or "baked" can still be high in salt, sugar or fat. Check the nutrition panel and ingredient list. See [reading nutrition labels](/lifestyle-guidance/nutrition/reading-nutrition-labels).

## Common mistakes

- Eating straight from a large packet, which makes portions hard to judge
- Drinking several cups of sweetened tea or soft drinks a day
- Using snacks to cope with stress or boredom (see [emotional eating and stress](/lifestyle-guidance/weight-management/emotional-eating-and-stress))
- Assuming fruit juice counts the same as whole fruit

## When to get professional advice

Get personal advice from a doctor or qualified dietitian if you live with diabetes (snacks may need planning around medicines), kidney disease (some nuts, fruits and coconut water are high in potassium or phosphorus), heart disease, food allergies, especially nut allergy, are pregnant, are planning for young children (whole nuts can be a choking risk), are an older adult who struggles to eat enough, are living with or recovering from an eating disorder, or take medicines that interact with foods.

## Questions people ask

### Are nuts fattening?

Nuts are energy-dense but also contain healthy fats, protein and fibre. A small handful is a sensible snack for most people.

### Is fruit juice a healthy drink?

Fruit juice, even fresh, contains free sugars and little fibre. Whole fruit is a better choice.

### How often should I snack?

It depends on your appetite, routine and activity. Some people like a snack between meals; others do not need one.`,
    references: refs(R.nhsSnacks, R.nhsDrinks, R.whoSugars, R.bhcNuts),
    related: ["low-sugar-eating", "hydration-and-your-body", "nuts-and-seeds", "reading-nutrition-labels"],
  },
  {
    slug: "protein-rich-foods",
    category: "ls-meal-planning",
    sort: 6,
    title: "Protein-rich foods",
    summary: "A practical list of protein-rich foods for vegetarian, vegan and non-vegetarian eaters, with simple ways to include protein at each meal and who needs personal advice on protein.",
    seoTitle: "Protein-Rich Foods: Vegetarian, Vegan and Non-Veg",
    seoDescription: "Lists of protein-rich foods for vegetarians, vegans and non-vegetarians, how to spread protein across meals, and when protein needs differ.",
    facts: `Vegetarian: dal, paneer, curd, milk, eggs (if eaten)
Vegan: pulses, soya, tofu, nuts, seeds
Non-vegetarian: fish, chicken, eggs, lean meat
Needs vary: by age, body size, pregnancy, activity and health`,
    body: `!> This is general educational information, not a personalised meal plan or prescription. People with medical conditions, pregnancy, allergies or special needs should get advice from a doctor or qualified dietitian.

Protein helps build and repair muscles, skin, blood and other body tissues, and supports the immune system. Many people in India, especially vegetarians, eat meals that are high in grains but lower in protein. Including a protein-rich food at each meal is a simple way to improve balance.

## What it is

Proteins are made of building blocks called amino acids. Animal foods and soya contain all the essential amino acids in good amounts. Most other plant foods contain them too, but in different amounts, so **combining** pulses with grains across the day (dal-chawal, rajma-roti, idli-sambar) gives a good mix. Read more in [protein explained](/lifestyle-guidance/nutrition/protein-explained).

## Why it matters

[evidence:strong] Getting enough protein supports growth in children, healthy pregnancy, and muscle strength in older age; needs are set by age, sex and life stage in official nutrient tables.

Protein needs are higher during pregnancy and breastfeeding, during growth, and in many older adults. Most healthy adults can meet their needs from a varied diet without protein powders.

## Vegetarian protein foods

- **Pulses:** moong, masoor, toor, urad, chana dal, rajma, chole, lobia
- **Milk and milk products:** milk, curd, paneer, cheese, chaas
- **Eggs** (for those who eat them)
- **Soya:** soya chunks, soya milk, tofu
- **Nuts and seeds:** peanuts, almonds, walnuts, pumpkin, sunflower and sesame seeds
- **Whole grains and millets** add smaller amounts: wheat, oats, quinoa, amaranth (rajgira)

## Vegan protein foods

- All pulses and pulse flours (besan, moong flour)
- Tofu, tempeh, soya chunks and soya milk
- Peanuts, peanut butter, other nuts and seeds
- Sprouts
- Calcium-fortified plant yoghurts made from soya

## Non-vegetarian protein foods

- **Fish and seafood**, including oily fish such as sardines, mackerel (bangda) and salmon
- **Chicken and other poultry**
- **Eggs**
- **Lean red meat** such as goat or lamb, in moderate amounts
- Processed meats (sausages, ham, bacon) are best kept for rare occasions

i> Simple habit: aim for a protein food at each meal. For example, curd or eggs at breakfast, dal or chicken at lunch, and chana, paneer, tofu or fish at dinner.

## Common mistakes

- Meals that are mostly rice or roti with a thin dal
- Relying on protein bars and shakes that may be high in sugar and expensive
- Very high-protein diets without advice, which may not suit people with kidney disease
- Eating most protein at one meal instead of spreading it out

## When to get professional advice

Get personal advice from a doctor or qualified dietitian before changing your protein intake if you live with kidney disease (protein may need to be limited) or liver disease, have diabetes, are pregnant or breastfeeding, are planning for children or teenagers, are an older adult with muscle loss or poor appetite, are living with or recovering from an eating disorder, or are considering protein supplements or take medicines that interact with foods.

## Questions people ask

### Do I need protein powder?

Most people can meet their needs from food. A dietitian can advise if a supplement is useful in your situation.

### Is soya safe to eat?

For most people, soya foods such as tofu and soya milk are a nutritious protein source as part of a varied diet. People with soya allergy should avoid them.

### How do I know how much protein I need?

Needs depend on age, sex, body size, life stage and health. Official tables from ICMR-NIN or NHMRC give general figures; a dietitian can give personal advice.`,
    references: refs(R.hdProtein, R.bhcProtein, R.ninDgi, R.nhsMeat, R.nhsFish),
    related: ["protein-explained", "plant-proteins", "eggs", "pulses-and-lentils"],
  },
  {
    slug: "family-meal-planning",
    category: "ls-meal-planning",
    sort: 7,
    title: "Family meal planning",
    summary: "How to plan meals that work for the whole family, from young children to grandparents, with one shared base meal, simple adaptations for different needs, and tips for fussy eaters.",
    seoTitle: "Family Meal Planning: One Meal for All Ages",
    seoDescription: "Plan family meals that suit children, adults and older relatives: a shared base, easy adaptations, fussy eaters, packed lunches and eating together.",
    body: `!> This is general educational information, not a personalised meal plan or prescription. People with medical conditions, pregnancy, allergies or special needs should get advice from a doctor or qualified dietitian.

Feeding a family can feel like running a small restaurant: a toddler who only eats white rice, a teenager who is always hungry, a parent watching their blood sugar and a grandparent with chewing difficulties. A shared base meal with small adaptations can make life easier.

## What it is

Family meal planning means:

- Cooking **one main meal** that most of the family can eat
- Making **small changes** for different ages and needs
- **Eating together** when possible

## Why it matters

[evidence:moderate] Children who regularly eat family meals tend to eat more vegetables and fruit, and family meals give children a chance to learn eating habits by example.

- Saves time and money
- Children learn by watching adults eat a variety of foods
- A calm, shared meal supports connection and wellbeing

## Build a shared base

Start with familiar dishes that adapt easily:

- **Dal, sabzi, roti or rice, curd and salad**
- **Khichdi** with vegetables
- **Vegetable pulao** with raita
- **Curries** with a choice of protein: paneer, chana, egg, fish or chicken

Then adapt:

- **Young children:** softer textures, mild spice, small portions, no whole nuts (a choking risk)
- **Teenagers:** larger portions and an extra protein food, as they are growing fast
- **Adults:** fill half the plate with vegetables
- **Older adults:** soft-cooked foods, enough protein, and attention to appetite and fluids
- **Vegetarian, vegan and non-vegetarian members:** keep the base plant-based and add different protein foods

i> Do not apply adult weight-loss ideas to children or teenagers. Children need enough energy and nutrients to grow. If you are worried about a child's growth or weight, speak to a doctor.

## Everyday habits that help

- Plan the week together and let children choose one meal
- Involve children in washing vegetables, rolling roti or setting the table
- Offer new foods alongside familiar ones, many times, without pressure
- Keep a fruit bowl on the table and cut vegetables in the fridge
- Turn off screens during meals where possible
- Pack school lunches the night before

## Common mistakes

- Cooking separate meals for each person every night
- Using sweets as rewards or bribes
- Forcing children to finish their plate
- Commenting on body size at the table (see [weight stigma](/lifestyle-guidance/weight-management/weight-stigma))

## When to get professional advice

Get personal advice from a doctor, paediatrician or qualified dietitian if a family member is pregnant or breastfeeding, is a baby starting solids, has food allergies or coeliac disease, is a child with very limited eating or poor growth, is an older adult losing weight or struggling to swallow, lives with diabetes, kidney disease or another condition with a prescribed diet, is living with or recovering from an eating disorder, or takes medicines that interact with foods.

## Questions people ask

### What if my child refuses vegetables?

Keep offering them in small amounts, in different forms (grated in parathas, blended in soups), and eat them yourself. Many children need repeated tries before accepting a food.

### Can a baby eat the family meal?

Babies have special needs. Follow advice from your health worker on starting solids, texture, salt and allergens. See [lifestyle for children](/lifestyle-guidance/age-based-guidance/lifestyle-for-children).

### How do I manage different diets in one house?

Cook a shared plant-based base and add separate protein dishes for vegetarian and non-vegetarian members.`,
    references: refs(R.efhChildren, R.hdChildren, R.nhsFamilies, R.hdOver60),
    related: ["meal-planning-basics", "lifestyle-for-children", "lifestyle-for-seniors", "budget-friendly-healthy-eating"],
  },
  {
    slug: "example-day-of-healthy-eating",
    category: "ls-meal-planning",
    sort: 8,
    title: "An example day of healthy eating",
    summary: "One example day of balanced eating, with breakfast, lunch, an evening snack and dinner, plus vegetarian, vegan and non-vegetarian swaps, plate-method portions and room for cultural preferences.",
    seoTitle: "An Example Day of Healthy Eating (Not a Diet Plan)",
    seoDescription: "An example day of balanced meals with vegetarian, vegan and non-veg swaps and plate-method portions. General education only, not a personal meal plan.",
    facts: `Meals: breakfast, lunch, evening snack, dinner
Portions: plate method, not grams or calories
Swaps: vegetarian, vegan and non-vegetarian
Adapt: to your culture, budget, appetite and health`,
    body: `!> This is general educational information, not a personalised meal plan or prescription. People with medical conditions, pregnancy, allergies or special needs should get advice from a doctor or qualified dietitian.

This page shows **one example** of what a balanced day of eating might look like. It is not a diet to follow exactly, and it is not designed for weight loss. Use it as inspiration and adapt it to your culture, budget, appetite and routine.

## How portions work here

Instead of grams or calories, this example uses the **plate method** for main meals:

- **About half the plate:** vegetables and salad
- **About a quarter:** whole grains or another suitable carbohydrate
- **About a quarter:** a protein food
- **Plus:** a little healthy fat, and water to drink

Children, teenagers, pregnant women, older adults and very active people will need different amounts. Let hunger and fullness guide you as well.

[evidence:strong] Eating a variety of vegetables, fruit, whole grains, pulses and other protein foods every day, with limited added sugar and salt, is the core advice of WHO and national dietary guidelines.

## Breakfast

- **Oats with fruit**, cooked in milk or water, topped with banana, apple or berries and a few seeds
- **Or wholegrain toast** with a topping such as paneer bhurji, peanut butter or tomato
- **Vegetable options:** add grated carrot or spinach to a chilla, or tomato and cucumber on the side
- **Drink:** unsweetened milk or a calcium-fortified unsweetened plant milk, or plain tea

## Lunch

- **Wholegrain roti** (wheat, or mixed with bajra, jowar or ragi)
- **Dal** such as moong, masoor or toor
- **Seasonal vegetables:** a sabzi like lauki, bhindi, gobhi or palak
- **Salad:** cucumber, tomato, onion, carrot with lemon
- **A protein source:** the dal, plus curd, paneer, eggs, fish or chicken

## Evening

- **Fruit:** a guava, orange, apple or a slice of papaya
- **Nuts:** a small handful of unsalted nuts or roasted chana
- **Unsweetened curd or yoghurt**, or an unsweetened plant alternative

## Dinner

- **Vegetables:** a mixed vegetable dish, stir-fry or soup, filling about half the plate
- **Protein:** rajma, chana, paneer, tofu, eggs, fish or chicken
- **Carbohydrate:** wholegrain roti, brown rice, millet, or a suitable portion of white rice or potato

## Swaps for different eaters

- **Vegetarian:** curd, paneer, milk, dal, chana, rajma, eggs if eaten
- **Vegan:** tofu, soya chunks, pulses and peanuts for protein; fortified plant milk and yoghurt instead of dairy; a reliable vitamin B12 source as advised by a health professional
- **Non-vegetarian:** eggs at breakfast, fish or chicken curry at lunch or dinner, with the same vegetables and grains

## Cultural preferences

- **North Indian:** roti, dal, sabzi, curd and salad
- **South Indian:** idli or dosa with sambar for breakfast; rice, sambar, poriyal and buttermilk at lunch
- **Punjabi:** saag with makki di roti and a modest amount of makkhan; plain lassi or chaas
- **Australian or UK:** wholegrain cereal or toast, salad sandwiches, roast vegetables with fish or legumes

i> Drink water across the day. How much you need varies with age, climate, activity and health. See [hydration and your body](/lifestyle-guidance/nutrition/hydration-and-your-body).

## When to get professional advice

Get personal advice from a doctor or qualified dietitian if you are pregnant or breastfeeding, live with diabetes, kidney disease, heart disease, coeliac disease or food allergies, are planning for children or an older adult, are living with or recovering from an eating disorder, or take medicines that interact with food.

## Questions people ask

### Do I have to eat exactly this?

No. It is only an example. Swap foods for ones you enjoy and can afford.

### Is this a weight-loss plan?

No. It is a general example of balanced eating. See [sustainable weight management](/lifestyle-guidance/weight-management/sustainable-weight-management) for general information.

### What if I am not hungry for all these meals?

That is fine. Eat according to your appetite, and speak to a doctor if appetite loss is new or ongoing.`,
    references: refs(R.whoDiet, R.ninDgi, R.nhsEatwell, R.efhServes, R.hdVeg),
    related: ["meal-planning-basics", "healthy-breakfast-ideas", "protein-rich-foods", "balanced-diet-explained"],
  },
];
