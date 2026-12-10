// Natural Wellness – English seed content, part 1: introduction, nutrition, physical wellness, mental wellness.
// Body format: see src/lib/knowledge-markup.ts. Every reference URL below was checked (HTTP 200) in December 2026.

import type { SeedArticle, WellnessCategorySlug } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  whoDiet: "Healthy diet (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
  whoPa: "Physical activity (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  whoNcd: "Noncommunicable diseases (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/noncommunicable-diseases",
  nccihName: "Complementary, Alternative, or Integrative Health: What's In a Name? – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/complementary-alternative-or-integrative-health-whats-in-a-name",
  nccihConsumer: "Be an Informed Consumer – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/be-an-informed-consumer",
  ninDgi: "Dietary Guidelines for Indians – ICMR-National Institute of Nutrition, 2024. https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf",
  whoTrans: "Trans fat (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/trans-fat",
  whoSodium: "Sodium reduction (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/sodium-reduction",
  nhsEatwell: "The Eatwell Guide – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/the-eatwell-guide/",
  nhsLabels: "How to read food labels – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/how-to-read-food-labels/",
  whoPaGuidelines: "WHO guidelines on physical activity and sedentary behaviour – World Health Organization, 2020. https://www.who.int/publications/i/item/9789240015128",
  whoEveryMove: "Every move counts towards better health – says WHO – World Health Organization, 2020. https://www.who.int/news/item/25-11-2020-every-move-counts-towards-better-health-says-who",
  nhsAdults: "Physical activity guidelines for adults aged 19 to 64 – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/",
  nhsOlder: "Physical activity guidelines for older adults – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-older-adults/",
  nhsExerciseBenefits: "Benefits of exercise – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/exercise-health-benefits/",
  nhsFiveSteps: "5 steps to mental wellbeing – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/",
  nhsStress: "Stress – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/stress/",
  whoMentalHealth: "Mental health: strengthening our response (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response",
  whoDepression: "Depressive disorder (depression) (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/depression",
  teleManas: "Tele MANAS – National Tele Mental Health Programme, Ministry of Health and Family Welfare, Government of India, accessed 2026. https://telemanas.mohfw.gov.in/home",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Natural Wellness – English seed content, part 1. Educational only: no diagnosis, prescribing or doses. */
export const WELLNESS_ARTICLES_PART1: SeedArticle<WellnessCategorySlug>[] = [
  // ------------------------------------------------------------------ introduction
  {
    slug: "what-is-natural-wellness",
    category: "introduction",
    sort: 1,
    title: "What is natural wellness?",
    summary: "Natural wellness means the everyday habits that help you stay well – food, movement, sleep, rest, breathing, your surroundings and the people around you. It supports medical care but never replaces it.",
    seoTitle: "What Is Natural Wellness? Everyday Habits for Health",
    seoDescription: "What natural wellness means, what everyday habits can and cannot do, how to read our evidence labels, and when to see a doctor.",
    body: `Natural wellness is about the small things you do every day that help your body and mind work well. It is not a special product, a secret diet or a single therapy. It is the steady, ordinary habits that, over months and years, make a real difference to how you feel and how healthy you stay.

## What it is

On this site, "natural wellness" means everyday healthy habits in seven main areas:

- **Food** – eating a balanced, mostly home-cooked diet.
- **Movement** – staying active and sitting less.
- **Sleep and rest** – getting enough good-quality sleep.
- **Stress** – noticing stress and finding healthy ways to manage it.
- **Breathing** – using calm, slow breathing to help you relax.
- **Surroundings** – clean air, clean water, safe homes and time outdoors.
- **Relationships** – staying connected to family, friends and community.

These habits are free or low-cost, and most people can start them at home.

i> Natural wellness is separate from the systems of medicine on this site. [Ayurveda](/ayurveda), Homoeopathy and herbal medicine have their own sections, with their own evidence and safety notes. This section is about everyday lifestyle habits that health bodies such as the World Health Organization recommend for everyone.

## Why it matters

Many of the biggest health problems today – heart disease, stroke, type 2 diabetes, some cancers and long-term lung disease – are strongly linked to daily habits. The World Health Organization names unhealthy diet, physical inactivity, tobacco use and harmful use of alcohol as major risk factors for these diseases. Changing these habits is one of the most powerful things a person can do for their health.

Good habits also help you feel better day to day: more energy, better mood, better sleep and an easier time coping with stress.

## How to start

You do not need to change everything at once. Small, steady steps work best.

1. **Pick one area.** Choose the habit that feels easiest or most important to you.
2. **Make it small.** For example, a 10-minute walk after dinner, or one extra serving of vegetables a day.
3. **Link it to something you already do.** Stretch after brushing your teeth, or walk while on a phone call.
4. **Keep track.** A simple tick on a calendar helps you see progress.
5. **Add the next step** once the first one feels normal – usually after a few weeks.

You can use our [wellness tools](/library/natural-wellness/tools) to help plan and track your habits.

## Possible benefits

Here is what the evidence says about some common wellness habits. The label at the start of each line shows how strong the evidence is.

[evidence:strong] Regular physical activity lowers the risk of heart disease, stroke, type 2 diabetes, some cancers and depression.
[evidence:strong] A healthy diet with plenty of vegetables, fruit, pulses and whole grains, and less salt, sugar and unhealthy fat, helps protect against long-term diseases.
[evidence:strong] Not smoking and limiting alcohol are among the most important things you can do for your long-term health.
[evidence:moderate] Strong social connections are linked with better mental health and a longer life.
[evidence:limited] Slow, calm breathing may help some people feel less tense in the short term.
[evidence:none] "Cleansing" teas, powders or foot pads that claim to remove toxins from the body have no reliable evidence behind them. Your liver and kidneys already do this job.

### How to read our evidence labels

- **Strong** – consistent results from good human studies, supported by major health bodies.
- **Moderate** – several human studies agree, but more research is needed.
- **Limited** – small, early or mixed studies.
- **Traditional** – based on long use only, not tested properly.
- **None** – no reliable evidence, or studies show it does not work.

## How to practise it day to day

Think of wellness as part of normal life, not a project. Cook at home when you can. Walk or cycle for short trips. Keep a regular bedtime. Take short breaks from screens. Spend time with people you care about. Notice how you feel and adjust.

## A simple routine

- **Morning:** wake at a regular time, drink a glass of water, a few minutes of stretching or slow breathing.
- **Daytime:** a balanced lunch, stand up and move every hour, a short walk.
- **Evening:** a light, early dinner, time with family, screens off 30–60 minutes before bed.
- **Weekly:** aim for at least 150 minutes of moderate activity, one longer outing outdoors, and a call or visit to a friend.

## Who may benefit

Almost everyone – children, adults and older people – can benefit from healthy everyday habits. They are especially useful for people who want to lower their risk of long-term disease, or who are already managing a condition with their doctor.

## Who should be careful

If you have a long-term health condition, are pregnant, are recovering from illness or surgery, or take regular medicines, talk to your doctor before making big changes to your diet or exercise. Wellness habits work alongside your treatment, not instead of it.

## Risks and side effects

Healthy habits are generally low-risk, but problems can happen when they are taken to extremes – for example, very strict diets, sudden intense exercise, or fasting while taking diabetes medicine. Another risk is delay: relying only on lifestyle changes when you have symptoms that need a doctor.

!> Natural wellness supports, but never replaces, medical care, vaccines or prescribed medicines. Do not change or stop any prescribed medicine without talking to your doctor first.

## Common mistakes

- Trying to change everything at once, then giving up.
- Buying expensive products instead of building simple habits.
- Believing that "natural" always means "safe".
- Ignoring warning symptoms because you are "living healthily".
- Comparing yourself with others on social media.

## What the evidence says

S> Large reviews and global health bodies agree that a healthy diet, regular physical activity, enough sleep, not smoking and limiting alcohol lower the risk of many serious diseases. The US National Center for Complementary and Integrative Health advises people to check the evidence for any health product or practice, and to tell their healthcare providers about everything they use.

## Questions people ask

### Is natural wellness the same as Ayurveda or Homoeopathy?

No. Natural wellness here means everyday lifestyle habits for everyone. Ayurveda, Homoeopathy and herbal medicine are separate systems with their own sections on this site. You can explore them in our [Knowledge Centre](/knowledge-centre).

### Can healthy habits replace my medicines?

No. Healthy habits can improve your health and sometimes help your treatment work better, but only your doctor can decide whether a medicine can be changed.

### How long before I notice a difference?

Some changes, like better mood after a walk, can be felt the same day. Others, like lower blood pressure, take weeks or months of steady effort.

## When to see a doctor

Do not wait or rely only on lifestyle changes if you notice red-flag symptoms such as:

- chest pain, pressure or tightness
- trouble breathing
- sudden weakness, numbness, drooping face or trouble speaking
- fainting, or a severe or sudden headache
- unexplained weight loss, a new lump, or bleeding that is not normal for you
- symptoms that are severe, getting worse or not going away

E> If you or someone else has chest pain, trouble breathing, signs of a stroke, severe bleeding or is unconscious, call your local emergency number now – 112 in India. Use the finder below to check the number in your country.

[[find-help]]

For general questions about our services, you can [contact us](/contact).`,
    references: refs(R.whoNcd, R.whoDiet, R.whoPa, R.nccihName, R.nccihConsumer),
    related: ["balanced-everyday-eating", "staying-active-every-day", "looking-after-your-mental-wellbeing", "planning-a-healthy-day"],
  },

  // ------------------------------------------------------------------ nutrition
  {
    slug: "balanced-everyday-eating",
    category: "nutrition",
    sort: 1,
    title: "Balanced everyday eating",
    summary: "A balanced diet does not need special foods. Learn how to build a healthy plate with everyday Indian meals like dal, roti, sabzi and curd, cut down on salt, sugar and processed foods, and eat well on a budget.",
    seoTitle: "Balanced Everyday Eating: A Simple Indian Guide",
    seoDescription: "How to build a balanced plate with everyday Indian foods, limit salt, sugar and processed foods, read labels and eat well on a budget.",
    body: `Eating well does not mean expensive "superfoods" or strict diets. For most people, it means eating a variety of fresh, mostly home-cooked foods, in sensible amounts, most of the time. A traditional Indian meal of dal, roti, sabzi and curd can already be a very balanced plate.

## What it is

Balanced eating means getting the right mix of food groups across the day:

- **Vegetables and fruit** – a wide variety and plenty of colour, including green leafy vegetables.
- **Whole grains and millets** – whole-wheat roti, brown or hand-pounded rice, jowar, bajra, ragi and other millets.
- **Pulses and other protein foods** – dal, chana, rajma, moong, soya, paneer, eggs, fish or lean meat.
- **Milk and curd** – plain curd, milk or buttermilk.
- **Nuts and seeds** – small handfuls.
- **Oils and fats** – a little, preferably from a mix of vegetable oils.

The ICMR-National Institute of Nutrition's "My Plate for the Day" suggests that vegetables, fruit, green leafy vegetables, roots and tubers make up about half of what you eat each day.

## Why it matters

Unhealthy diets are one of the leading causes of heart disease, stroke, type 2 diabetes and some cancers. In India, many people eat too much refined grain, salt, sugar and fried or packaged food, and not enough vegetables, fruit and pulses. Small changes to everyday meals can make a large difference over time.

## How to start

1. **Fill half your plate with vegetables** (and some fruit across the day).
2. **Make a quarter of your plate whole grains or millets**, such as roti or ragi.
3. **Make a quarter of your plate protein**, such as dal, chana, paneer, egg or fish.
4. **Add a small bowl of plain curd** or a glass of buttermilk.
5. **Use less salt and oil** when cooking, and taste food before adding more salt.
6. **Choose water** instead of sugary drinks.

## Possible benefits

[evidence:strong] Eating less salt helps lower blood pressure and the risk of heart disease and stroke.
[evidence:strong] Diets rich in vegetables, fruit, pulses and whole grains are linked with a lower risk of heart disease, type 2 diabetes and some cancers.
[evidence:strong] Removing industrially produced trans fat from the diet lowers the risk of heart disease.
[evidence:moderate] Eating fewer ultra-processed foods is linked with better weight control and lower risk of several long-term diseases.
[evidence:limited] Millets may help with steadier blood sugar after meals, but more good studies are needed.
[evidence:none] "Cleansing" diets, juice-only fasts and special teas that claim to flush toxins out of the body do not have reliable evidence.

## How to practise it day to day

- **Cook at home** when you can. You control the salt, oil and sugar.
- **Mix your grains**: try ragi roti, bajra khichdi or jowar upma alongside wheat and rice.
- **Add pulses to every main meal** – dal, sambar, chole or sprouts.
- **Keep fruit visible** and use it for snacks instead of biscuits or namkeen.
- **Limit fried snacks, sweets and sugary drinks** to small amounts on special days.
- **Read labels** on packaged foods. Look at salt (sodium), sugar and fat per 100 g. Check the ingredients list for "partially hydrogenated oil", which is a source of trans fat.
- **Watch portions.** Use a smaller plate, eat slowly and stop when you are comfortably full.

### Eating well on a budget

- Buy seasonal, local vegetables and fruit – they are cheaper and fresher.
- Dried pulses, millets and eggs are low-cost, healthy protein and energy sources.
- Cook in batches and use leftovers safely.
- Packaged and ready-to-eat foods usually cost more per meal than simple home-cooked food.

## A simple routine

- **Breakfast:** vegetable poha or ragi dosa with sambar, or two rotis with sabzi and curd.
- **Mid-morning:** a piece of seasonal fruit.
- **Lunch:** dal, brown or regular rice or roti, a green sabzi, salad and curd.
- **Evening:** roasted chana or sprouts, and tea with little or no sugar.
- **Dinner:** a lighter meal, such as millet khichdi with vegetables, or roti with dal and sabzi.

Through the week, try to include a variety of pulses, at least a few kinds of green leafy vegetables, and different coloured fruit.

## Who may benefit

Almost everyone can benefit from balanced eating – children, teenagers, adults and older people. It is especially helpful for people who want to lower their risk of high blood pressure, heart disease or type 2 diabetes.

## Who should be careful

Some people need personal advice from a doctor or a qualified dietitian before changing their diet:

- people with **diabetes**, especially if they take insulin or other diabetes medicines
- people with **kidney disease**, who may need limits on protein, potassium, salt or fluids
- people who are **pregnant or breastfeeding**
- people with **food allergies or intolerances**
- anyone with a current or past **eating disorder**
- **children**, who need enough energy and nutrients to grow
- **older people**, who may need more protein and may have a smaller appetite

## Risks and side effects

Balanced eating is low-risk. Problems usually come from extremes: cutting out whole food groups, very low-calorie diets, or long fasts, especially for people on medicines. Suddenly adding a lot of fibre can cause bloating, so increase it slowly and drink enough water.

## Common mistakes

- Believing a single food or product can make up for an unhealthy diet.
- Following "cleansing" or crash diets that are hard to keep up.
- Choosing packaged foods because they say "natural", "lite" or "healthy" on the front – always check the label.
- Forgetting that drinks such as sweetened tea, juices and soft drinks contain a lot of sugar.
- Skipping breakfast and then overeating later.

## What the evidence says

S> The World Health Organization recommends at least 400 g of vegetables and fruit a day for everyone over 10 years of age, keeping free sugars below 10% of daily energy, eating less than 5 g of salt a day for adults, and keeping trans fat below 1% of daily energy. The ICMR-National Institute of Nutrition's Dietary Guidelines for Indians (2024) give similar advice and recommend avoiding ultra-processed foods and foods high in fat, sugar and salt.

T> Many Indian food traditions – such as eating fresh, seasonal food, including curd and pulses, and eating the main meal at midday – come from long experience. Some fit well with modern nutrition advice, but they have not all been tested in research.

## Questions people ask

### Is ghee bad for me?

Ghee is a saturated fat. Small amounts can be part of a balanced diet, but it is best to keep total fat moderate and use a mix of vegetable oils for most cooking.

### Is white rice unhealthy?

Rice can be part of a healthy diet. Try smaller portions, more vegetables and dal with it, and mix in brown rice or millets some days.

### Do I need vitamin or mineral supplements?

Most people can get what they need from a varied diet. Some people, such as pregnant women, may need specific supplements – your doctor will advise you.

!> If you have a health condition, take regular medicines, are pregnant, or notice unexplained weight loss, ongoing tummy pain, trouble swallowing or changes in your bowel habits, see a doctor. Do not change any prescribed diet or medicine on your own.

Read more in [Staying active every day](/library/natural-wellness/staying-active-every-day) and [Drinking enough water](/library/natural-wellness/drinking-enough-water).`,
    references: refs(R.whoDiet, R.ninDgi, R.whoSodium, R.whoTrans, R.nhsEatwell, R.nhsLabels),
    related: ["what-is-natural-wellness", "drinking-enough-water", "staying-active-every-day", "planning-a-healthy-day"],
  },

  // ------------------------------------------------------------------ physical wellness
  {
    slug: "staying-active-every-day",
    category: "physical-wellness",
    sort: 1,
    title: "Staying active every day",
    summary: "Any movement is better than none. Learn how much activity the World Health Organization recommends for adults, children and older people, how to start safely, and the warning signs that mean you should stop.",
    seoTitle: "Staying Active Every Day: How Much and How to Start",
    seoDescription: "WHO activity guidelines in plain language, easy ways to move more at home and work, how to start safely, and when to stop and get help.",
    body: `Being active is one of the best things you can do for your health. You do not need a gym or special equipment. Walking, climbing stairs, gardening, cleaning the house and playing with children all count. The most important message is simple: some activity is better than none, and more is better still.

## What it is

Physical activity means any movement that uses your muscles and energy. There are three main types:

- **Aerobic activity** – anything that makes you breathe faster and your heart beat faster, such as brisk walking, cycling, swimming or dancing.
- **Muscle-strengthening activity** – work that makes your muscles push or pull, such as carrying shopping, climbing stairs, yoga, squats or exercises with light weights.
- **Balance activity** – movements that help you stay steady, such as standing on one leg, tai chi or some yoga poses.

**Moderate activity** makes you breathe faster but you can still talk. **Vigorous activity** makes you breathe hard, so it is difficult to say more than a few words.

## Why it matters

Physical inactivity is one of the leading risk factors for long-term disease worldwide. Many adults and most teenagers do not move enough. Modern life – sitting at desks, travelling by vehicle and using screens – makes it easy to sit for most of the day.

## How to start

1. **Start where you are.** If you do very little now, begin with 5–10 minutes of walking a day.
2. **Warm up** for a few minutes with gentle walking and easy arm and leg movements.
3. **Build up slowly** – add a few minutes each week.
4. **Choose things you enjoy**, so you keep going.
5. **Break up sitting time.** Stand up and move for a few minutes every 30–60 minutes.
6. **Cool down** at the end with slow walking and gentle stretches.

### Who should check with a doctor first

Talk to your doctor before starting new or more intense exercise if you:

- have chest pain, or have had chest pain during activity
- have heart disease or have had a heart attack or stroke
- have high blood pressure or diabetes that is not well controlled
- have had recent surgery or a recent serious illness
- are pregnant and have any complications
- often feel dizzy or have fainted
- have a long-term condition and are not sure what is safe

## Possible benefits

[evidence:strong] Regular physical activity lowers the risk of heart disease, stroke, type 2 diabetes and some cancers.
[evidence:strong] Being active helps reduce symptoms of depression and anxiety.
[evidence:strong] Muscle-strengthening and balance activities help older people keep their strength and lower their risk of falls.
[evidence:strong] Activity supports healthy growth, bones and fitness in children and teenagers.
[evidence:moderate] Being active can help you sleep better.
[evidence:moderate] Sitting for long periods is linked with poorer health, even in people who exercise; breaking up sitting time may help.

## How to practise it day to day

- **Walk more** – to the shop, the bus stop or the temple. Get off one stop early.
- **Use the stairs** instead of the lift when you can.
- **Count household work** – sweeping, mopping, gardening and carrying water or shopping all keep you moving.
- **Move while you talk** – walk during phone calls.
- **Be active with family** – an evening walk together, playing outdoor games, or dancing at home.
- **Add strength** – sit-to-stand from a chair, wall push-ups and carrying bags are simple ways to start.

## A simple routine

Here is an example week for an adult who is building up:

- **Monday, Wednesday, Friday:** 30-minute brisk walk.
- **Tuesday and Thursday:** 15 minutes of strength exercises (sit-to-stand, wall push-ups, step-ups) plus a 15-minute walk.
- **Saturday:** a longer outing – a walk in a park, cycling or sport with family.
- **Sunday:** gentle stretching or yoga, and a relaxed walk.
- **Every day:** stand up and move for a few minutes every hour you are sitting.

This adds up to about 150 minutes of moderate activity and two days of muscle strengthening.

## Who may benefit

Everyone. The World Health Organization says these guidelines apply to all adults, including people living with long-term conditions or disability, with advice adjusted to what each person can do.

- **Children and teenagers (5–17 years):** an average of 60 minutes a day of moderate to vigorous activity, mostly aerobic, with vigorous activity and muscle and bone strengthening on at least 3 days a week.
- **Adults (18–64 years):** 150–300 minutes of moderate activity, or 75–150 minutes of vigorous activity, a week (or a mix), plus muscle strengthening on 2 or more days a week.
- **Older adults (65+):** the same as adults, plus activities that improve balance and strength on 3 or more days a week to help prevent falls.

## Who should be careful

People with heart or lung disease, uncontrolled blood pressure or diabetes, joint problems, recent surgery, pregnancy complications or frequent dizziness should get personal advice first. People with diabetes who use insulin or certain tablets may need to plan snacks or check their sugar around exercise – ask your doctor.

## Risks and side effects

Most people can be active safely. The main risks are muscle strains, falls and, rarely, heart problems during sudden hard exercise in people who are not used to it. Starting slowly, warming up, drinking water and avoiding the hottest part of the day lower these risks.

!> Stop exercising and get medical help if you have chest pain or tightness, severe shortness of breath, a racing or irregular heartbeat, dizziness or faintness, or sudden pain in a joint or muscle.

## Common mistakes

- Doing too much too soon after a long break.
- Thinking only gym exercise "counts".
- Skipping strength and balance work.
- Exercising in extreme heat without water or rest.
- Being active once a week and sitting the rest of the time.

## What the evidence says

S> The World Health Organization's 2020 guidelines on physical activity and sedentary behaviour are based on large reviews of research. They recommend 150–300 minutes of moderate or 75–150 minutes of vigorous activity per week for adults, muscle strengthening on 2 or more days, an average of 60 minutes a day for children and teenagers, extra balance work for older people, and less time sitting. They also state that any amount of activity is better than none.

## Questions people ask

### Do I need to do 30 minutes in one go?

No. Shorter sessions spread through the day still count. Three 10-minute walks are a good start.

### Does housework count?

Yes. Brisk housework, gardening and carrying loads can count as moderate activity if they make you breathe faster.

### I have joint pain. Can I still be active?

Often, yes. Gentle activities such as walking, swimming or chair exercises may be easier on the joints. Ask your doctor or a physiotherapist what suits you.

E> If you have chest pain, severe breathlessness or collapse during or after activity, call your local emergency number now – 112 in India.

Read more in [Yoga and breathing basics](/library/natural-wellness/yoga-and-breathing-basics) and [Healthy ageing habits](/library/natural-wellness/healthy-ageing-habits).`,
    references: refs(R.whoPaGuidelines, R.whoEveryMove, R.whoPa, R.nhsAdults, R.nhsOlder, R.nhsExerciseBenefits),
    related: ["balanced-everyday-eating", "yoga-and-breathing-basics", "healthy-ageing-habits", "planning-a-healthy-day"],
  },

  // ------------------------------------------------------------------ mental wellness
  {
    slug: "looking-after-your-mental-wellbeing",
    category: "mental-wellness",
    sort: 1,
    title: "Looking after your mental wellbeing",
    summary: "Simple daily habits – connecting with people, staying active, learning, giving and paying attention to the present – can help you feel better and cope with stress. Learn the difference between everyday stress and mental illness, and when to get help.",
    seoTitle: "Looking After Your Mental Wellbeing: Simple Daily Steps",
    seoDescription: "Five everyday steps for mental wellbeing, the difference between stress and mental illness, and when and where to get help in India.",
    body: `E> If you or someone you know is thinking about suicide or self-harm, or is in danger, call your local emergency number now – 112 in India – or go to the nearest hospital emergency department. In India you can also call Tele MANAS, the Government of India's free, 24x7 mental health helpline, on 14416 or 1-800 891 4416.

Mental wellbeing is about how you think, feel and cope with everyday life. Everyone has good days and hard days. Looking after your mind is just as important as looking after your body, and small daily habits can help.

## What it is

Good mental wellbeing does not mean being happy all the time. It means you can usually:

- cope with the normal stresses of life
- feel good about yourself most of the time
- build and keep relationships
- work, study or care for others
- enjoy things and feel hopeful

### Stress and mental illness are different

**Stress** is the body's normal reaction to pressure – exams, money worries, work or family problems. It usually eases when the pressure passes.

**Mental illness**, such as depression or an anxiety disorder, is a health condition. It lasts longer, is more intense and makes daily life hard. It is common, it is nobody's fault, and it can be treated.

## Why it matters

Mental health affects every part of life – sleep, relationships, work and physical health. The World Health Organization notes that mental health conditions are common worldwide, yet many people do not get the help they need, often because of stigma. Taking care of your wellbeing early can help you cope better and notice when you need more support.

## How to start

The NHS (UK) describes **5 steps to mental wellbeing**. Try adding one at a time:

1. **Connect with other people** – call a friend, eat a meal with family, or join a local group.
2. **Be physically active** – a daily walk, yoga, dancing or playing a sport.
3. **Learn new skills** – cook a new dish, learn a song, or take up a hobby.
4. **Give to others** – a kind word, helping a neighbour or volunteering.
5. **Pay attention to the present moment (mindfulness)** – notice your breathing, the food you eat, or the world around you.

## Possible benefits

[evidence:strong] Regular physical activity can reduce symptoms of depression and anxiety.
[evidence:moderate] Strong social connections are linked with better mental health and less loneliness.
[evidence:moderate] Mindfulness-based programmes can reduce stress, anxiety and low mood for many people.
[evidence:moderate] Regular, good-quality sleep supports mood and the ability to cope.
[evidence:limited] Learning new skills and helping others are linked with better wellbeing, but much of this research is from surveys rather than trials.
[evidence:limited] Slow breathing exercises may help some people feel calmer in the moment.

## How to practise it day to day

- **Keep a routine** – regular times to wake, eat and sleep help your mood.
- **Talk about how you feel** with someone you trust.
- **Take breaks** from news and social media.
- **Spend time outdoors** and in daylight.
- **Limit alcohol.** It may seem to help at first, but it can worsen anxiety, low mood and sleep.
- **Protect your sleep** – screens off before bed and a calm bedroom.
- **Try a breathing exercise** when you feel tense:

[[tool:breathing]]

## A simple routine

- **Morning:** 5 minutes outside in daylight; notice three things you can see and hear.
- **Daytime:** a short walk; message or call one person.
- **Evening:** do something you enjoy – music, prayer, a hobby, a game with family.
- **Before bed:** write down one thing that went well today; put your phone away.
- **Weekly:** learn something new and do one kind thing for someone else.

You can use this checklist to plan your week:

[[tool:checklist]]

## Who may benefit

Everyone – students, working adults, parents, carers and older people. These habits are especially helpful during busy or stressful times, such as exams, a new job, caring for a family member or after a loss.

## Who should be careful

Self-help habits are a good start, but they are not enough on their own if you have a mental health condition. If you are already being treated, keep following your treatment plan and talk to your doctor before making any changes. People with a history of trauma may find some mindfulness or breathing exercises unsettling – stop if this happens and talk to a professional.

## Risks and side effects

These everyday habits are low-risk. The main risk is relying only on self-help when you need professional care, which can delay treatment. Some people feel more anxious when they first focus on their breathing or thoughts – that is okay; try a different activity instead.

## Common mistakes

- Waiting until things are very bad before asking for help.
- Thinking you have to "be strong" and cope alone.
- Using alcohol, tobacco or drugs to manage stress.
- Expecting to feel happy all the time.
- Comparing your life with what you see on social media.

## What the evidence says

S> The NHS recommends the 5 steps to mental wellbeing as practical ways to feel more positive and get the most out of life. The World Health Organization notes that depression is common and treatable, and that its symptoms last most of the day, nearly every day, for at least two weeks. The NHS also advises against using alcohol, cigarettes, gambling or drugs to relieve stress.

## Questions people ask

### How do I know if it is more than stress?

If low mood, worry, loss of interest, poor sleep or changes in appetite last most of the day, nearly every day, for more than two weeks, or make it hard to cope with daily life, talk to a doctor.

### Is it a weakness to ask for help?

No. Asking for help is a sign of strength. Mental health conditions are common and treatable.

### Can lifestyle changes replace treatment for depression?

No. Healthy habits can support recovery, but they do not replace treatment from a doctor or mental health professional.

!> See a doctor or mental health professional if you have felt low, hopeless or anxious for more than two weeks, if you cannot cope with daily life, if you are using alcohol or drugs to get through the day, or if you have any thoughts of harming yourself. If you are in danger, call 112 now.

[[find-help]]

Read more in [Healthy sleep habits](/library/natural-wellness/healthy-sleep-habits) and [Family, friends and community](/library/natural-wellness/family-friends-and-community).`,
    references: refs(R.nhsFiveSteps, R.nhsStress, R.whoMentalHealth, R.whoDepression, R.teleManas),
    related: ["healthy-sleep-habits", "yoga-and-breathing-basics", "family-friends-and-community", "staying-active-every-day"],
  },
];
