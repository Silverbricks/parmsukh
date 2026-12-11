// Lifestyle Guidance – English seed content: vitamins part 2 (ls-vitamins): folate (B9), B12, C, D, E and K.
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).
// Intake figures are quoted only from the NHMRC Nutrient Reference Values pages cited with them.

import type { SeedArticle, LifestyleCategorySlug } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nrvFolate: "Folate – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/folate",
  nrvB12: "Vitamin B12 – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/vitamin-b12",
  nrvC: "Vitamin C – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/vitamin-c",
  nrvD: "Vitamin D – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/vitamin-d",
  nrvE: "Vitamin E – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/vitamin-e",
  nrvK: "Vitamin K – Nutrient Reference Values for Australia and New Zealand, NHMRC (Eat for Health), accessed 2026. https://www.eatforhealth.gov.au/nutrient-reference-values/nutrients/vitamin-k",

  nhsB: "Vitamins and minerals: B vitamins and folic acid – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-b/",
  nhsC: "Vitamins and minerals: Vitamin C – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-c/",
  nhsD: "Vitamins and minerals: Vitamin D – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-d/",
  nhsE: "Vitamins and minerals: Vitamin E – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-e/",
  nhsK: "Vitamins and minerals: Vitamin K – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-k/",
  nhsB12Anaemia: "Vitamin B12 or folate deficiency anaemia – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vitamin-b12-or-folate-deficiency-anaemia/",
  nhsWarfarin: "Warfarin – NHS (UK) medicines information, accessed 2026. https://www.nhs.uk/medicines/warfarin/",
  hdFolate: "Folate – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/folate",
  hdC: "Vitamin C and your health – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/vitamin-c-and-your-health",
  bhcD: "Vitamin D – Better Health Channel (Victoria State Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/vitamin-d",
  mpB12: "Vitamin B12 – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/002403.htm",
  mpC: "Vitamin C – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/002404.htm",
  mpE: "Vitamin E – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/002406.htm",
  mpK: "Vitamin K – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/002407.htm",
};
const refs = (...lines: string[]) => lines.join("\n");
const NIN = "Dietary Guidelines for Indians – ICMR-National Institute of Nutrition, 2024. https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf";

/** Vitamins (part 2) – general education only: no diagnosis, prescription, personalised diet or guaranteed results. Awaiting qualified review. */
export const LIFESTYLE_VITAMINS_2: SeedArticle<LifestyleCategorySlug>[] = [
  // ------------------------------------------------------------------ 6. Folate (vitamin B9)
  {
    slug: "vitamin-b9-folate",
    category: "ls-vitamins",
    sort: 6,
    title: "Folate (vitamin B9)",
    summary: "What folate does for your blood and cells, why it matters so much before and in early pregnancy, everyday vegetarian food sources such as dal, chana and leafy greens, general intake figures, and when to talk to a doctor.",
    seoTitle: "Folate (Vitamin B9): Food Sources and Pregnancy",
    seoDescription: "What folate does, Indian vegetarian food sources, general intake figures with context, why pregnancy planning matters, and when to see a doctor.",
    facts: `Type: Water-soluble B vitamin
Other names: Vitamin B9, folacin; folic acid is the man-made form
Main food sources: Green leafy vegetables, dal and other pulses, chana, rajma, peas, nuts, oranges
Works with: Vitamin B12, iron`,
    body: `Folate is a B vitamin your body uses to make healthy red blood cells and new cells of every kind. It is especially important in the very early weeks of pregnancy, often before a woman knows she is pregnant.

## What it is

Folate is the natural form of vitamin B9 found in food. **Folic acid** is the man-made form added to some foods (fortified foods) and used in supplements. Your body cannot make folate, so it has to come from what you eat.

## Why your body needs it

- Making **red blood cells**, which carry oxygen around your body
- Making genetic material (DNA) when cells grow and divide
- Helping a baby's brain and spinal cord (the neural tube) form properly in early pregnancy

[evidence:strong] Enough folic acid before conception and in early pregnancy lowers the chance of neural tube defects such as spina bifida.

## Food sources

- Green leafy vegetables such as palak (spinach), methi, sarson, bathua and broccoli
- Dal, chana, rajma, lobia, moong and other pulses
- Peas, beans and sprouted grains
- Nuts and seeds
- Fruit such as oranges, papaya and banana
- Eggs, and liver for non-vegetarians (liver is not advised in pregnancy)
- In Australia, bread-making flour has folic acid added by law

## How much is generally recommended

Needs change with age and life stage. The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for men and women aged 19 and over of **400 micrograms a day** of dietary folate equivalents. The figure is higher in pregnancy (600 micrograms) and while breastfeeding (500 micrograms), and children have their own figures on the same table. India has its own recommended values from ICMR-NIN. These are guides for groups of healthy people, and individual needs vary.

## Signs linked with low levels

Low folate can lead to a type of anaemia. Signs listed by health services include extreme tiredness, lack of energy, mouth ulcers, a sore red tongue and muscle weakness. These signs have many possible causes, including low vitamin B12, so they need a blood test and a doctor's assessment rather than guesswork.

## Risks of too much

Folate from food is not a concern. High doses of folic acid from supplements or fortified foods can hide the signs of low vitamin B12, which can then damage nerves if it is not found. The NHMRC sets an upper level of 1,000 micrograms a day of folic acid for adults.

## Getting enough from food

- Have a bowl of dal, chana or rajma most days.
- Add a leafy green sabzi such as palak, methi or sarson ka saag to your week.
- Steam or lightly cook vegetables and use only the water you need; long boiling and throwing away cooking water loses B vitamins.
- See [pulses and lentils](/lifestyle-guidance/nutrition/pulses-and-lentils) and [vegetables](/lifestyle-guidance/nutrition/vegetables) for ideas.

## When professional assessment may be needed

!> If you could become pregnant, talk to your doctor before or as soon as you plan a pregnancy. Official guidelines in India, Australia and the UK advise extra folic acid before conception and in early pregnancy, and some women need a higher amount. Your doctor will tell you what is right for you.

Also see a doctor if you have ongoing tiredness or mouth ulcers, drink a lot of alcohol, have a bowel or liver condition, or take long-term medicines such as some used for seizures, as these can affect folate.

## Questions people ask

### Is folate the same as folic acid?

They are two forms of the same vitamin. Folate is found naturally in food; folic acid is the man-made form used in fortified foods and supplements.

### Do men need folate too?

Yes. Everyone needs folate for healthy blood and cells, and most people can get enough from a varied diet.`,
    references: refs(R.nrvFolate, R.hdFolate, R.nhsB, R.nhsB12Anaemia, NIN),
    related: ["vitamin-b12", "iron", "womens-health-and-lifestyle", "pulses-and-lentils"],
  },

  // ------------------------------------------------------------------ 7. Vitamin B12
  {
    slug: "vitamin-b12",
    category: "ls-vitamins",
    sort: 7,
    title: "Vitamin B12",
    summary: "Why your body needs vitamin B12 for blood and nerves, why it is found mainly in animal foods, what vegetarians, vegans and older adults should know, general intake figures, and why possible signs need a blood test.",
    seoTitle: "Vitamin B12: Food Sources, Vegetarians and Vegans",
    seoDescription: "What vitamin B12 does, vegetarian and non-vegetarian food sources, general intake figures, who may be at risk of low levels, and when to see a doctor.",
    facts: `Type: Water-soluble B vitamin
Other name: Cobalamin
Main food sources: Milk, curd, paneer, cheese, eggs, fish, meat, poultry; some fortified foods
Works with: Folate`,
    body: `Vitamin B12 helps your body make healthy red blood cells and keeps your nerves working well. Unlike most vitamins, it is found naturally almost only in animal foods, so people who eat little or no animal food need to think about it.

## What it is

Vitamin B12 (cobalamin) is a B vitamin your body cannot make. You get it from food. To absorb it, your stomach needs to make a substance called intrinsic factor, which is why some stomach and bowel conditions, and getting older, can affect B12 levels even when you eat enough.

## Why your body needs it

- Making **red blood cells**
- Keeping the **nervous system** healthy
- Helping release energy from food
- Helping your body use [folate](/lifestyle-guidance/nutrition/vitamin-b9-folate)

## Food sources

- Milk, curd (dahi), yoghurt, paneer and cheese
- Eggs
- Fish, meat and poultry
- Some fortified foods, such as certain breakfast cereals and nutritional yeast products (check the label)

Plant foods such as fruit, vegetables, grains and pulses do not naturally contain vitamin B12 unless it has been added.

[evidence:strong] People who eat no animal foods at all cannot rely on unfortified plant foods for vitamin B12.

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for men and women aged 19 and over of **2.4 micrograms a day**. The figure is a little higher in pregnancy and breastfeeding, and children have their own figures on the same table. India has its own recommended values from ICMR-NIN. These are guides for groups of healthy people, and individual needs vary.

## Signs linked with low levels

Signs listed by health services include extreme tiredness, lack of energy, pins and needles, a sore red tongue, mouth ulcers, muscle weakness, problems with vision, and changes in memory, mood or thinking. These signs have many possible causes. Only a doctor with a blood test can tell whether B12 is the reason, and early diagnosis matters because some nerve problems may not fully improve later.

## Risks of too much

No upper level has been set by the NHMRC, and no harm has been linked to vitamin B12 from food in healthy people. That is not a reason to take high-dose products without advice.

## Getting enough from food

- If you are vegetarian, include milk, curd, paneer or eggs regularly, such as dahi with lunch or a glass of milk or lassi.
- If you are vegan, look for foods labelled as fortified with B12 and plan carefully.
- See [vegetarian diet](/lifestyle-guidance/healthy-diet/vegetarian-diet) and [vegan diet](/lifestyle-guidance/healthy-diet/vegan-diet).

i> India's dietary guidelines name vitamin B12 as a nutrient of concern for vegetarians, as milk provides only a small amount.

## When professional assessment may be needed

!> If you are vegan, eat very little animal food, or are an older adult, talk to your doctor about whether you need vitamin B12 from fortified foods or a supplement, and whether a blood test is useful. Do not start or stop treatment on your own.

Also talk to a doctor if you are pregnant or breastfeeding and vegan, have had stomach or bowel surgery, have coeliac disease or Crohn's disease, or take long-term medicines for reflux (such as PPIs) or for seizures, as these can affect B12.

## Questions people ask

### Can vegetarians get enough B12?

Vegetarians who regularly eat dairy foods and eggs may get enough, but needs and intakes vary. A doctor or dietitian can help check.

### Why are older adults more at risk?

As people age, many absorb vitamin B12 from food less well. Low B12 and folate are more common in people over 65.`,
    references: refs(R.nrvB12, R.nhsB, R.nhsB12Anaemia, R.mpB12, NIN),
    related: ["vitamin-b9-folate", "vegetarian-diet", "vegan-diet", "lifestyle-for-seniors"],
  },

  // ------------------------------------------------------------------ 8. Vitamin C
  {
    slug: "vitamin-c",
    category: "ls-vitamins",
    sort: 8,
    title: "Vitamin C",
    summary: "What vitamin C does for your skin, gums, wound healing and iron absorption, everyday Indian sources such as amla, guava, citrus and tomatoes, general intake figures, and why fresh fruit and vegetables matter more than tablets.",
    seoTitle: "Vitamin C: What It Does and Best Food Sources",
    seoDescription: "What vitamin C does, Indian and everyday food sources, how cooking affects it, general intake figures, risks of high doses and when to get advice.",
    facts: `Type: Water-soluble vitamin
Other name: Ascorbic acid
Main food sources: Amla, guava, oranges, lemon, mango, papaya, pineapple, tomatoes, capsicum, cabbage, broccoli, leafy greens
Works with: Iron (helps absorption from plant foods)`,
    body: `Vitamin C helps keep your skin, gums, bones and blood vessels healthy and helps wounds heal. Your body cannot make or store much of it, so you need some from food most days.

## What it is

Vitamin C, also called ascorbic acid, is a water-soluble vitamin and an antioxidant. It is found mainly in fresh fruit and vegetables. It is easily lost when food is cut and left exposed to air, stored for a long time, or cooked for long.

## Why your body needs it

- Making **collagen**, a protein in skin, blood vessels, tendons and gums
- Helping **wounds heal**
- Keeping **bones and teeth** healthy
- Helping your body **absorb iron** from plant foods such as dal and leafy greens
- Supporting a healthy immune system

[evidence:strong] Eating vitamin C-rich foods with a meal helps the body absorb iron from plant foods.

## Food sources

- Amla (Indian gooseberry) and guava
- Oranges, mosambi, lemon and other citrus fruit
- Mango, papaya, pineapple, kiwi fruit and strawberries
- Tomatoes, capsicum, cabbage, cauliflower and broccoli
- Leafy greens and potatoes

## How much is generally recommended

The Australian and New Zealand Nutrient Reference Values (NHMRC) set a Recommended Dietary Intake for men and women aged 19 and over of **45 mg a day**. The figures are higher in pregnancy and breastfeeding, and children have their own figures on the same table. India has its own recommended values from ICMR-NIN. These are guides for groups of healthy people, and individual needs vary. Most people who eat fruit and vegetables daily get enough.

## Signs linked with low levels

A long-term lack of fresh fruit and vegetables can lead to low vitamin C. Signs listed by health services include bruising or bleeding easily, bleeding gums, loose teeth, slow wound healing and weakness. Severe lack causes a condition called scurvy. These signs have many possible causes, so they need a professional assessment.

## Risks of too much

Vitamin C from food is not a concern. High doses from supplements (more than 1,000 mg a day) can cause stomach pain, diarrhoea and wind. The NHMRC describes 1,000 mg a day as a sensible upper limit for adults.

## Getting enough from food

- Have a piece of fresh fruit, such as guava or an orange, each day.
- Squeeze lemon over dal, chana or salads; it adds flavour and helps you absorb iron.
- Add a fresh kachumber (tomato, onion and cucumber salad) or amla chutney to meals.
- Steam or stir-fry vegetables briefly instead of long boiling, and cut them just before cooking.
- See [fruits](/lifestyle-guidance/nutrition/fruits) and [healthy cooking methods](/lifestyle-guidance/special-topics/healthy-cooking-methods).

S> For most people, vitamin C does not stop colds. Some studies suggest regular intake may make colds slightly shorter, but taking it after a cold starts does not seem to help.

## When professional assessment may be needed

Talk to a doctor if you have bleeding gums, bruise easily or have slow-healing wounds, or if your diet has very little fresh fruit and vegetables for a long time. Check with a doctor or pharmacist before taking any high-dose vitamin C product, particularly if you have a health condition or take regular medicines.

## Questions people ask

### Does cooking destroy vitamin C?

Some is lost with heat, long cooking and when cooking water is thrown away. Eating some fruit and vegetables raw, and cooking others briefly, helps.

### Is fruit juice as good as whole fruit?

Whole fruit gives you fibre as well as vitamin C, so it is the better everyday choice.`,
    references: refs(R.nrvC, R.nhsC, R.hdC, R.mpC, NIN),
    related: ["iron", "fruits", "vegetables", "healthy-cooking-methods"],
  },

  // ------------------------------------------------------------------ 9. Vitamin D
  {
    slug: "vitamin-d",
    category: "ls-vitamins",
    sort: 9,
    title: "Vitamin D",
    summary: "How your body makes vitamin D from sunlight, why it matters for bones and muscles, the few foods that contain it, who may be more likely to have low levels, and why testing and any treatment should be guided by a doctor.",
    seoTitle: "Vitamin D: Sunlight, Food Sources and Bone Health",
    seoDescription: "How sunlight makes vitamin D, why it matters for bones, food sources, general intake figures, who may be at risk of low levels and when to ask a doctor.",
    facts: `Type: Fat-soluble vitamin (also acts like a hormone)
Main source: Your skin makes it in sunlight
Food sources: Eggs, oily fish, and foods with added vitamin D such as some milks and cereals
Works with: Calcium`,
    body: `Vitamin D helps your body absorb calcium, which keeps bones, teeth and muscles healthy. Most of it is made in your skin when it is exposed to sunlight; food provides only a small share.

## What it is

Vitamin D is a fat-soluble vitamin that also works like a hormone in the body. Ultraviolet (UV) light from the sun lets your skin make vitamin D. Your body stores some of it, which helps over seasons with less sun.

## Why your body needs it

- Helping you **absorb calcium** from food
- Building and keeping strong **bones and teeth**
- Keeping **muscles** working well

[evidence:strong] Enough vitamin D, together with calcium, is needed for healthy bones at every age.

## Food sources

Very few foods contain much vitamin D, and it is hard to get enough from food alone.

- Eggs (the yolk)
- Oily fish such as salmon, sardines and mackerel, for non-vegetarians
- Foods with added vitamin D, such as some milks, fat spreads and breakfast cereals (check the label)

## How much is generally recommended

For vitamin D, the Australian and New Zealand Nutrient Reference Values (NHMRC) set an Adequate Intake rather than a firm target. For men and women it is **5 micrograms a day** at ages 19–50, **10 micrograms** at 51–70 and **15 micrograms** over 70. These figures assume very little sun exposure. India has its own recommended values from ICMR-NIN. Needs vary a lot with sun exposure, skin colour, age and health, and there is no single dose that suits everyone.

## Signs linked with low levels

Low vitamin D often causes no obvious symptoms. Over time it can contribute to bone and muscle pain, softer bones (osteomalacia in adults, rickets in children), lower bone density and a higher chance of falls and fractures in older people. Only a blood test ordered by a doctor can show your level.

People more likely to have low levels include those who:

- spend most of their time indoors, such as night-shift workers or people who are housebound
- have naturally dark skin
- cover most of their skin outdoors for cultural or religious reasons
- are older, as ageing skin makes less vitamin D
- have certain liver, kidney or bowel conditions, or take some long-term medicines

## Risks of too much

You cannot get too much vitamin D from sunlight. Taking too much from supplements over a long time can raise calcium in the blood, which can harm the bones, kidneys and heart. The NHMRC sets an upper level of 80 micrograms a day for adults.

## Getting enough from food

- Spend some time outdoors and be physically active outside, such as a daily walk.
- Balance this with sun safety: too much UV causes sunburn and skin cancer, and extra time in the sun does not raise vitamin D further.
- Include eggs or foods with added vitamin D if they suit your diet.

i> India's dietary guidelines recommend exposure to sunlight for vitamin D, along with regular physical activity.

## When professional assessment may be needed

!> Do not test or treat yourself. If you are in one of the groups above, are pregnant or breastfeeding, or have had a fracture from a minor fall, talk to your doctor. They can decide whether a blood test is useful and, if needed, what amount of vitamin D is right for you.

## Questions people ask

### I live in a sunny country. Can I still have low vitamin D?

Yes. Spending most of the day indoors, covering your skin, darker skin and older age can all mean less vitamin D is made, even in a sunny place.

### Does sunscreen stop vitamin D?

Daily sun protection is still advised when UV levels are high. Your doctor can advise on balancing sun safety and vitamin D for your situation.`,
    references: refs(R.nrvD, R.bhcD, R.nhsD, NIN),
    related: ["calcium", "staying-well-in-hot-weather", "lifestyle-for-seniors", "walking-for-health"],
  },

  // ------------------------------------------------------------------ 10. Vitamin E
  {
    slug: "vitamin-e",
    category: "ls-vitamins",
    sort: 10,
    title: "Vitamin E",
    summary: "What vitamin E does as an antioxidant for your cells, skin, eyes and immune system, everyday sources such as nuts, seeds and plant oils, general intake figures, and why high-dose supplements are not a routine choice.",
    seoTitle: "Vitamin E: What It Does and Food Sources",
    seoDescription: "What vitamin E does, vegetarian food sources such as nuts, seeds and plant oils, general intake figures, risks of high doses and when to get advice.",
    facts: `Type: Fat-soluble vitamin (a group of compounds)
Main food sources: Almonds, peanuts, sunflower seeds, plant oils, wheatgerm, whole grains, leafy greens
Works with: Vitamin K, healthy fats`,
    body: `Vitamin E is an antioxidant that helps protect your cells from damage. It also helps keep your skin and eyes healthy and supports your immune system. Most people who eat a varied diet get enough from food.

## What it is

Vitamin E is the name for a group of fat-soluble compounds; the main form used by the body is alpha-tocopherol. Because it dissolves in fat, it is found mostly in oily plant foods, and your body stores some for later use, so you do not need it every single day.

## Why your body needs it

- Acting as an **antioxidant**, protecting cells from damage by free radicals
- Supporting the **immune system**
- Helping keep **skin and eyes** healthy
- Helping the body form red blood cells and use vitamin K

[evidence:limited] Whether vitamin E can prevent heart disease, cancer or dementia is not settled; more research is needed.

## Food sources

- Nuts such as almonds and peanuts (moongphali)
- Seeds such as sunflower seeds
- Plant oils such as sunflower, soybean and other vegetable oils
- Wheatgerm and whole-grain cereals
- Green leafy vegetables such as spinach and broccoli

All of these are vegetarian, so vitamin E is easy to get from a plant-based diet.

## How much is generally recommended

For vitamin E, the Australian and New Zealand Nutrient Reference Values (NHMRC) set an Adequate Intake of **10 mg a day for men** and **7 mg a day for women** aged 19 and over (as alpha-tocopherol equivalents). Children, and pregnant and breastfeeding women, have their own figures on the same table. India has its own recommended values from ICMR-NIN. These are guides for groups of healthy people, and individual needs vary.

## Signs linked with low levels

Low vitamin E is rare in healthy people who eat a varied diet. It is more often linked with conditions that stop the body absorbing fat, and with babies born very early. Any concerns about absorption or nerve or muscle problems need a doctor's assessment.

## Risks of too much

Vitamin E from food is not harmful. High-dose supplements are different: they might raise the risk of bleeding in the brain (a type of stroke). The NHMRC sets an upper level of 300 mg a day for adults.

!> Supplements are not a routine part of healthy eating. Only take vitamin E products if a doctor, dietitian or pharmacist who knows your health and medicines has advised it.

## Getting enough from food

- Snack on a small handful of unsalted almonds, peanuts or mixed seeds.
- Sprinkle sunflower or other seeds on poha, upma, salads or curd.
- Use a moderate amount of plant oil in cooking instead of large amounts of ghee or butter.
- Choose whole-grain atta and include leafy green sabzi.
- See [nuts and seeds](/lifestyle-guidance/nutrition/nuts-and-seeds) and [oils and healthy fats](/lifestyle-guidance/nutrition/oils-and-healthy-fats).

## When professional assessment may be needed

Talk to a doctor if you have a condition that affects how your body absorbs fat, or a rare inherited condition linked with low vitamin E. If you take any regular medicines, check with your doctor or pharmacist before trying a vitamin E product.

## Questions people ask

### Does vitamin E help skin when eaten?

Vitamin E helps keep skin healthy as part of a balanced diet. Food sources are the safest way to get it; talk to a doctor or pharmacist before trying high-dose products for skin.

### Do I need vitamin E every day?

No. Your body stores vitamin E, so a varied diet over the week is what matters.`,
    references: refs(R.nrvE, R.nhsE, R.mpE),
    related: ["nuts-and-seeds", "oils-and-healthy-fats", "dietary-fats-explained", "vitamin-k"],
  },

  // ------------------------------------------------------------------ 11. Vitamin K
  {
    slug: "vitamin-k",
    category: "ls-vitamins",
    sort: 11,
    title: "Vitamin K",
    summary: "Why your body needs vitamin K for blood clotting and wound healing, everyday sources such as palak, methi, cabbage and broccoli, general intake figures, and what people taking the blood-thinning medicine warfarin should know.",
    seoTitle: "Vitamin K: Blood Clotting, Foods and Warfarin",
    seoDescription: "What vitamin K does, leafy green and other food sources, general intake figures, and why people on warfarin keep vitamin K intake steady with their doctor.",
    facts: `Type: Fat-soluble vitamin (a group of compounds)
Main food sources: Green leafy vegetables such as palak, methi and sarson, cabbage, broccoli, cauliflower, plant oils
Works with: Calcium, vitamin D (bone health)`,
    body: `Vitamin K helps your blood clot, so cuts and wounds can stop bleeding and heal. There is also some evidence that it helps keep bones healthy. Most people get enough from a varied diet with green vegetables.

## What it is

Vitamin K is a group of fat-soluble compounds. Your liver uses it to make proteins called clotting factors. The body stores vitamin K in the liver, and bacteria in the lower bowel also make some, so you do not need it in your diet every single day.

## Why your body needs it

- Helping **blood clot** normally
- Helping **wounds heal**
- Possibly helping keep **bones** strong as people age

[evidence:limited] Some studies suggest vitamin K helps maintain bone strength in older adults, but this is not yet certain.

## Food sources

- Green leafy vegetables such as palak (spinach), methi, sarson and lettuce
- Cabbage, broccoli, cauliflower and Brussels sprouts
- Plant (vegetable) oils
- Cereal grains
- Smaller amounts in eggs, dairy foods, meat and fish

Leafy greens are the richest sources, so vegetarians usually get plenty.

## How much is generally recommended

For vitamin K, the Australian and New Zealand Nutrient Reference Values (NHMRC) set an Adequate Intake of **70 micrograms a day for men** and **60 micrograms a day for women** aged 19 and over. Children and teenagers have their own figures on the same table. These are guides for groups of healthy people, and individual needs vary.

## Signs linked with low levels

Low vitamin K is very rare in healthy adults. It is more likely when the body cannot absorb it properly from the bowel, or after long courses of antibiotics. It can show as bruising or bleeding more easily. Unusual bruising or bleeding always needs a doctor's assessment, as it has many possible causes.

## Risks of too much

No harm has been linked to vitamin K from food, and the NHMRC has not set an upper level. The main concern is for people taking certain medicines.

!> If you take the blood-thinning medicine warfarin, vitamin K in food can affect how well it works. Health services advise keeping your vitamin K intake steady from day to day rather than making big sudden changes, and talking to your doctor or anticoagulation clinic before changing your diet or taking any vitamin or supplement. You can usually still eat green vegetables. Do not change your medicine dose yourself.

## Getting enough from food

- Include a leafy green sabzi such as palak, methi or sarson ka saag in your week.
- Add cabbage, broccoli or cauliflower to stir-fries and pulao.
- Cook vegetables with a little oil; vitamin K is fat-soluble.
- See [vegetables](/lifestyle-guidance/nutrition/vegetables).

## When professional assessment may be needed

See a doctor if you bruise or bleed easily without a clear reason, have a bowel condition that affects absorption, or are on long-term antibiotics. If you take any blood-thinning medicine, discuss food and supplements with your doctor, pharmacist or clinic.

## Questions people ask

### I take warfarin. Must I stop eating green vegetables?

Usually not. What matters most is eating similar amounts from week to week. Your doctor or warfarin clinic will advise you.

### Do I need vitamin K every day?

No. Your body stores vitamin K, so a varied diet over the week is enough for most people.`,
    references: refs(R.nrvK, R.nhsK, R.mpK, R.nhsWarfarin),
    related: ["vitamin-e", "vegetables", "calcium", "vitamin-d"],
  },
];
