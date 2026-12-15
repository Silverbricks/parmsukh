// Natural Wellness Knowledge Centre – English seed content, part 2: sleep, water, yoga and breathing, home and
// surroundings. Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedArticle, WellnessCategorySlug } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nhlbiHowMuch: "How Much Sleep Is Enough? – National Heart, Lung, and Blood Institute (US NIH), accessed 2026. https://www.nhlbi.nih.gov/health/sleep/how-much-sleep",
  nhlbiHabits: "Healthy Sleep Habits – National Heart, Lung, and Blood Institute (US NIH), accessed 2026. https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits",
  nhsInsomnia: "Insomnia – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/insomnia/",
  nhsApnoea: "Sleep apnoea – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/sleep-apnoea/",
  hdSleep: "Sleep – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/physical-wellbeing/sleep",

  nhsDrinks: "Water, drinks and your health – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/",
  hdWater: "Drinking water and your health – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/drinking-water-and-your-health",
  hdDehydration: "Dehydration – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/dehydration",
  nhsHeat: "Heat exhaustion and heatstroke – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/heat-exhaustion-heatstroke/",
  whoHeat: "Climate change, heat and health – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/climate-change-heat-and-health",
  whoWater: "Drinking-water – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/drinking-water",

  nccihYoga: "Yoga: Effectiveness and Safety – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/yoga-effectiveness-and-safety",
  unYoga: "International Day of Yoga, 21 June – United Nations, accessed 2026. https://www.un.org/en/observances/yoga-day",
  patanjaliWoods: "The Yoga-System of Patanjali, translated by James Haughton Woods (Harvard Oriental Series, vol. 17) – Harvard University Press, 1914. https://archive.org/details/in.ernet.dli.2015.40668",
  patanjaliDasgupta: "The Study of Patanjali, Surendranath Dasgupta – University of Calcutta, 1920. https://archive.org/details/studyofpatanjali00dasgiala",
  ayush: "Ministry of Ayush – Government of India, accessed 2026. https://ayush.gov.in/",

  whoHousehold: "Household air pollution – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/household-air-pollution-and-health",
  whoAmbient: "Ambient (outdoor) air pollution – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health",
  epaMould: "A Brief Guide to Mold, Moisture and Your Home – US Environmental Protection Agency, accessed 2026. https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home",
  whoDengue: "Dengue and severe dengue – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue",
  hdPoisoning: "Poisoning – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/toxins-and-poisoning/poisoning",
  nhsFalls: "Falls – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/falls/",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Natural Wellness – English seed content, part 2. Educational only: no diagnosis, prescribing or doses. */
export const WELLNESS_ARTICLES_PART2: SeedArticle<WellnessCategorySlug>[] = [
  // ------------------------------------------------------------------ 5. Sleep
  {
    slug: "healthy-sleep-habits",
    category: "sleep-and-rest",
    sort: 1,
    title: "Healthy sleep habits",
    summary: "How much sleep people of different ages need, simple habits that make good sleep more likely, and the signs that poor sleep needs a doctor's attention.",
    seoTitle: "Healthy sleep habits: how much sleep you need",
    seoDescription: "How much sleep adults and children need, everyday sleep habits that help, naps and shift work, and when poor sleep means it is time to see a doctor.",
    body: `Sleep is not wasted time. While you sleep, your body and brain rest, repair and sort through the day. Most people can sleep better by changing a few everyday habits. This article explains how much sleep you need, what helps, and when poor sleep is a sign to talk to a doctor.

## What it is

Healthy sleep means getting **enough** sleep, of **good quality**, at **regular times**. US health experts recommend these amounts each day (including naps for young children):

- Babies 4–12 months: 12–16 hours
- Children 1–2 years: 11–14 hours
- Children 3–5 years: 10–13 hours
- Children 6–12 years: 9–12 hours
- Teenagers 13–18 years: 8–10 hours
- Adults: 7 or more hours (most adults need 7–9 hours)

Newborns under 4 months sleep in very varied patterns, and that is normal.

"Sleep habits" (sometimes called sleep hygiene) are the daily routines and surroundings that make good sleep more likely.

## Why it matters

Adults who regularly sleep less than 7 hours may have more health problems than those who sleep 7 hours or more. Poor sleep can affect mood, concentration, memory, safety at work and on the road, and how well you manage long-term conditions. Children who sleep well usually find it easier to learn, play and manage their feelings.

## How to start

1. **Pick a regular wake-up time** and keep it every day, including weekends. A regular bedtime usually follows.
2. **Get daylight in the morning.** Step outside or sit near a window soon after waking.
3. **Watch caffeine.** Tea, coffee, cola, energy drinks and chocolate contain caffeine, and its effects can last up to 8 hours. Try to have none after early afternoon.
4. **Avoid alcohol and nicotine before bed.** Alcohol may make you sleepy at first but tends to break up sleep later in the night.
5. **Wind down for the last hour.** Dim the lights, put screens away and do something calm.
6. **Make the bedroom work for sleep:** quiet, dark, cool and comfortable. A dim night light is fine if you need one.
7. **Avoid heavy meals late at night.** A light snack is fine.

## Possible benefits

[evidence:strong] Getting the recommended amount of sleep for your age is linked with better physical and mental health.
[evidence:strong] Not getting enough sleep makes accidents more likely, especially when driving or using machinery.
[evidence:moderate] Regular sleep and wake times can help many people fall asleep more easily and feel more alert during the day.
[evidence:moderate] For long-term insomnia, structured talking therapy for sleep (cognitive behavioural therapy for insomnia, CBT-I) is a recommended first approach.
[evidence:limited] Single habit changes on their own, such as a warm bath or a particular pillow, may help some people but have less research behind them.

## How to practise it day to day

- **Get up at the same time**, even after a poor night. Lying in late can make the next night harder.
- **Move your body during the day.** Regular activity helps sleep, but intense exercise just before bed may keep some people awake.
- **Keep naps short.** If you nap, keep it to about 20 minutes and earlier in the afternoon. Naps are normal and healthy for young children.
- **If you cannot sleep**, do not lie there worrying. Get up, do something quiet in dim light, and go back to bed when you feel sleepy.
- **Shift workers:** keep the bedroom very dark during daytime sleep (curtains or an eye mask), use earplugs if it is noisy, and ask family to protect your sleep time. Try to keep the same sleep schedule across work days where you can.
- **Write worries down** earlier in the evening so they are not running through your head at bedtime.

## A simple routine

- **7:00 am** – Wake up at your usual time. Open the curtains or step outside for daylight.
- **Before 2:00 pm** – Last tea or coffee of the day.
- **Afternoon** – A walk, housework or other activity. If you nap, keep it short.
- **7:30 pm** – Light evening meal.
- **9:30 pm** – Screens off, lights dimmed. Read, listen to calm music or try slow breathing.
- **10:00–10:30 pm** – Bed, in a dark, quiet, cool room.

You can track your habits with the [daily habit checklist](/library/natural-wellness/tools).

## Who may benefit

- Anyone who feels tired most days or finds it hard to fall or stay asleep
- Students and working people with irregular schedules
- Parents setting routines for children
- Older adults, whose sleep often becomes lighter with age

## Who should be careful

- **Shift workers and long-distance drivers**, who face higher safety risks when tired
- **People with long-term health conditions, pain, or anxiety and low mood**, where sleep problems may be linked to the condition and need medical review
- **Pregnant women**, whose sleep often changes – talk to your doctor or midwife about any concerns
- **Anyone thinking about sleeping tablets, melatonin or sleep supplements.** These should only be used after talking to a doctor or pharmacist, who can check safety, interactions with other medicines and whether they suit you.

## Risks and side effects

Changing sleep habits is low risk. The main risk is **ignoring a sleep disorder**. For example, sleep apnoea (when breathing repeatedly stops and starts during sleep) is a medical condition that needs proper assessment. Spending a short time in bed at first while you reset your routine can leave you more tired for a few days.

## Common mistakes

- Sleeping in for hours on weekends to "catch up"
- Scrolling on a phone in bed
- Using alcohol to fall asleep
- Drinking strong tea or coffee late in the day
- Taking long or late naps
- Buying sleep products or supplements without advice instead of looking at habits first

## What the evidence says

S> Health bodies such as the US National Heart, Lung, and Blood Institute, the NHS and healthdirect Australia agree on the recommended sleep amounts for each age and on the basic habits above. The NHS advises seeing a GP if changing your sleep habits has not helped, if you have had trouble sleeping for months, or if poor sleep is making daily life hard to cope with. Insomnia lasting 3 months or longer is called long-term insomnia.

## Questions people ask

### Is it bad to sleep more than 9 hours?

Not necessarily. Young adults, people recovering from lost sleep or illness may need more. But if you sleep a lot and still feel tired, talk to a doctor.

### Do I need eight hours exactly?

No. Most adults need 7–9 hours. Feeling refreshed and alert during the day is a good sign you are getting enough.

### Is melatonin safe to take?

Melatonin is a hormone, and products and rules differ between countries. Talk to a doctor or pharmacist before using it, especially for children, in pregnancy, or if you take other medicines.

### Does snoring matter?

Light snoring is common. **Loud snoring with pauses in breathing, gasping or choking** may be a sign of sleep apnoea and should be checked by a doctor.

!> See a doctor if poor sleep lasts more than 3 months or affects your daily life; if someone notices you stop breathing, gasp or choke in your sleep; or if you feel sleepy while driving or at work. If you ever nod off while driving, stop driving until you have been checked. In an emergency, call 112 in India or your local emergency number.`,
    references: refs(R.nhlbiHowMuch, R.nhlbiHabits, R.nhsInsomnia, R.nhsApnoea, R.hdSleep),
    related: ["looking-after-your-mental-wellbeing", "yoga-and-breathing-basics", "planning-a-healthy-day", "healthy-ageing-habits"],
  },

  // ------------------------------------------------------------------ 6. Water
  {
    slug: "drinking-enough-water",
    category: "hydration-and-body-care",
    sort: 1,
    title: "Drinking enough water",
    summary: "Why fluids matter, how to tell if you are drinking enough, how to stay safe in hot weather, and why some people need to follow their doctor's advice about fluids.",
    seoTitle: "Drinking enough water: hydration and heat safety",
    seoDescription: "Why water matters, signs of dehydration, staying safe in hot weather and heatwaves, safe drinking water, and who should follow a doctor's fluid advice.",
    body: `Water is part of almost everything your body does. Most people can stay well hydrated by drinking regularly through the day and paying attention to thirst and the colour of their urine. In hot weather, and for babies, children and older people, it needs more care.

## What it is

Staying hydrated means taking in enough fluid to replace what your body loses through urine, sweat and breathing. Fluids come from water, but also from milk, tea, coffee, soups, and foods such as fruit and vegetables.

There is no single amount that suits everyone. You may need more if you are:

- in a hot climate or a heatwave
- physically active or doing hard physical work
- pregnant or breastfeeding
- unwell, especially with fever, vomiting or diarrhoea

You may have heard "8 glasses a day". Some health services use a similar figure as a rough guide, but it is not a fixed rule. Your needs change with the weather, your activity and your health.

## Why it matters

More than half of your body is water. Fluids help control body temperature, carry nutrients, and remove waste through the kidneys. When you do not drink enough, you can become **dehydrated**. Early signs include:

- feeling thirsty
- dry mouth, lips and tongue
- dark yellow, strong-smelling urine, or passing urine less often
- headache, tiredness, dizziness or light-headedness

People who often do not drink enough are more likely to have problems such as headaches, constipation and urinary tract infections.

## How to start

1. **Drink regularly through the day** rather than a lot at once.
2. **Check your urine colour.** Pale yellow usually means you are drinking enough. Dark yellow means drink more.
3. **Keep water handy** – a bottle at work, in the car or by your bed.
4. **Choose water first.** Plain water, milk, buttermilk (chaas), and unsweetened tea or coffee all count.
5. **Drink more when it is hot, when you are active, or when you are sick.**
6. **Make sure your water is safe.** Where tap or well water may not be safe, boil it or use a reliable filter or treatment method, and store it in clean, covered containers.

## Possible benefits

[evidence:strong] Drinking enough fluid prevents dehydration and its symptoms, such as headache, tiredness and dizziness.
[evidence:strong] In hot weather, drinking regularly, staying cool and resting help reduce the risk of heat exhaustion and heatstroke.
[evidence:strong] Choosing water instead of sugary drinks lowers sugar intake, which supports healthy teeth and weight.
[evidence:moderate] Drinking enough water helps reduce the risk of constipation and kidney stones in many people.
[evidence:limited] Claims that extra water clears the skin, "flushes out toxins" or melts body fat are not well supported by good research.

## How to practise it day to day

- **Start the day with a glass of water**, and have water with each meal.
- **Flavour it naturally** with a slice of lemon, cucumber or mint if you do not enjoy plain water.
- **Limit sugary drinks** such as soft drinks, packaged juices, sweetened lassi and energy drinks. Keep fruit juice small and with a meal.
- **Remind older relatives to drink.** Older people often feel less thirsty, and their kidneys may not work as well.
- **Give children water and milk** as their main drinks, and offer drinks often in hot weather and during play.
- **On hot days,** stay in the shade, avoid hard outdoor work or exercise in the hottest part of the day (around noon to mid-afternoon), wear light loose clothing and cover your head.

## A simple routine

- **On waking** – A glass of water.
- **Breakfast** – Water, milk or tea.
- **Mid-morning** – Refill your bottle.
- **Lunch** – Water or chaas with your meal.
- **Afternoon** – More water, especially if it is hot or you have been active.
- **Evening meal** – A drink with your meal; dal, soup and vegetables add fluid too.
- **Check** – Look at your urine colour once or twice a day.

## Who may benefit

- People who work outdoors or in hot kitchens and factories
- Students and office workers who forget to drink
- Older people who feel less thirsty
- Families with young children
- Anyone who exercises or plays sport

## Who should be careful

- **People with heart failure, kidney disease or liver disease** may be told to limit fluids. Follow your doctor's advice about how much to drink.
- **People on "water pills" (diuretics) or with diabetes** may lose fluid more easily. Ask your doctor how to manage hot weather.
- **Babies** need breast milk or correctly made-up formula. Never add extra water to formula, as this can be dangerous.
- **Older people and young children** become dehydrated more easily and need extra watching in heat or illness.

## Risks and side effects

It is very hard to drink too much water, but it can happen. Drinking very large amounts in a short time – for example during long, intense exercise such as a marathon – can lower the salt (sodium) level in the blood. This is called **hyponatraemia** and can be dangerous. Drink to thirst during exercise rather than forcing down large amounts.

Unsafe drinking water can spread diarrhoea and other infections.

## Common mistakes

- Waiting until you feel very thirsty
- Relying on sugary or fizzy drinks to stay hydrated
- Forcing down huge amounts of water to "cleanse" the body
- Forgetting extra fluids during illness, travel or hot weather
- Not checking that drinking water is safe

## What the evidence says

S> Health services such as the NHS and healthdirect Australia advise drinking enough for your urine to be pale yellow, and drinking more in heat, during activity and when unwell. The World Health Organization warns that extreme heat is a growing health risk, especially for older people, young children, outdoor workers and people with long-term conditions. WHO also reports that unsafe drinking water remains a major cause of diarrhoeal illness worldwide.

## Questions people ask

### Do tea and coffee count?

Yes. Tea and coffee count towards your daily fluids. Water and milk are still the best everyday choices.

### Should I drink cold water in summer?

Cool water is fine and can feel refreshing. What matters most is drinking enough, regularly.

### What are the signs of heat illness?

Heat exhaustion can cause heavy sweating, pale clammy skin, dizziness, headache, cramps, nausea and great thirst. Move the person to a cool place, loosen clothing, cool their skin and give water to sip. They should feel better within 30 minutes.

### When is heat illness an emergency?

**Heatstroke** is a medical emergency. Signs include a very high temperature, hot skin that may stop sweating, fast breathing or heartbeat, confusion, a seizure (fit) or collapse.

E> Call 112 in India (or your local emergency number) straight away if someone has signs of heatstroke, or is still unwell after 30 minutes of cooling and fluids. Keep cooling them while you wait. See a doctor urgently for severe dehydration: very little or no urine, confusion, fast heartbeat, sunken eyes, fewer wet nappies in a baby, or vomiting that stops them keeping fluids down.`,
    references: refs(R.nhsDrinks, R.hdWater, R.hdDehydration, R.nhsHeat, R.whoHeat, R.whoWater),
    related: ["balanced-everyday-eating", "healthy-ageing-habits", "everyday-hygiene-and-personal-care", "planning-a-healthy-day"],
  },

  // ------------------------------------------------------------------ 7. Yoga and breathing
  {
    slug: "yoga-and-breathing-basics",
    category: "yoga-and-breathing",
    sort: 1,
    title: "Yoga and breathing basics",
    summary: "What yoga is, what research suggests it may help with, and how to start safely – including which poses and breathing practices need extra care.",
    seoTitle: "Yoga and breathing basics: starting safely",
    seoDescription: "An honest guide to yoga and breathing practice: what it is, what research suggests, how to start safely and who should take extra care.",
    body: `Yoga is one of India's best-known gifts to the world. Millions of people practise it for flexibility, strength, calm and wellbeing. You do not need to be young, slim or flexible to start. You do need to start gently and respect your body's limits.

## What it is

Yoga combines three main parts:

- **Postures (asanas)** – movements and positions that stretch and strengthen the body
- **Breathing practices (pranayama)** – ways of slowing, deepening or guiding the breath
- **Relaxation and meditation** – resting the body and focusing the mind

There are many styles. Some are slow and gentle; others are fast and physically demanding.

T> Yoga began in ancient India as a spiritual discipline. Traditional texts describe it as a path to union of body, mind and spirit, with ethical practices, breath control and meditation leading to inner peace. Ideas such as prana (life energy) and chakras come from this tradition; they are part of yoga's philosophy, not findings from modern science.

The best-known classical text on yoga, the **Yoga Sutras of Patanjali**, defines yoga as "the restriction of the fluctuations of mind-stuff" (sutra 1.2, in J. H. Woods' 1914 translation). The same text names eight aids, or limbs, of yoga: ethical abstentions (yama), observances (niyama), postures (asana), regulation of the breath (pranayama), withdrawal of the senses (pratyahara), fixed attention (dharana), contemplation (dhyana) and concentration (samadhi). Postures and breathing are only two of the eight.

The United Nations recognises **21 June as the International Day of Yoga**, and India's Ministry of Ayush promotes yoga as part of everyday healthy living.

## Why it matters

Many people spend long hours sitting, feel stressed, or have stiff backs and necks. Yoga offers a low-cost way to move, stretch and calm down that can be done at home, in a park or in a class. It can be adapted for most ages and fitness levels.

## How to start

1. **Talk to your doctor first** if you have a health condition, are pregnant, are older, or have had a recent injury or surgery.
2. **Learn from a qualified teacher**, especially at first. Tell them about any health problems or injuries.
3. **Choose a gentle or beginner class.** Avoid hot yoga and advanced styles at the start.
4. **Start small** – 10 to 20 minutes is enough.
5. **Never force a pose.** A gentle stretch is fine; sharp pain, numbness or dizziness means stop.
6. **Use support** – a folded blanket, cushion, wall or chair. Chair yoga is a good option if getting down to the floor is hard.

## Possible benefits

[evidence:moderate] Yoga may help reduce feelings of stress in healthy adults.
[evidence:moderate] Yoga may improve balance, including in older adults living at home.
[evidence:moderate] Yoga may help sleep in several groups, such as older adults and women with sleep problems.
[evidence:moderate] Yoga may relieve neck pain and may give a small benefit for long-term low-back pain, similar to other kinds of exercise.
[evidence:limited] Yoga may help with symptoms of anxiety and depression, but results are mixed and it is not a replacement for proper treatment.
[evidence:none] There is no reliable evidence that yoga or breathing practices can cure serious illnesses such as diabetes, heart disease or cancer.

## How to practise it day to day

A simple home practice can include gentle movement, a few easy poses, slow breathing and rest.

- **Warm up** – shoulder rolls, neck turns (slow and small), ankle and wrist circles.
- **Easy poses** – mountain pose (standing tall), cat–cow on hands and knees, a gentle seated twist, and child's pose.
- **Slow breathing** – sit comfortably, breathe in gently through the nose, then breathe out a little longer than you breathed in. Keep it easy; never strain.
- **Relax** – lie on your back (or sit if lying is uncomfortable) for a few minutes and let your body go loose.

Use the breathing guide below to practise slow, steady breathing:

[[tool:breathing]]

## A simple routine

A gentle week for a beginner:

- **Monday, Wednesday, Friday** – 15–20 minutes: warm-up, 4–5 easy poses, 3 minutes of slow breathing, 3 minutes of rest.
- **Tuesday, Thursday** – 5 minutes of slow breathing in the morning or before bed.
- **Weekend** – A beginner class, or a relaxed walk.

After a few weeks, you can add time or new poses with your teacher's guidance.

## Who may benefit

- People who sit for long hours
- People wanting a calm, gentle form of exercise
- Older adults wanting to keep balance and flexibility (with a suitable class)
- People feeling stressed or having trouble relaxing
- Many people with long-term back or neck stiffness, with their doctor's agreement

## Who should be careful

- **Pregnancy:** gentle pregnancy yoga is generally considered safe, but avoid hot yoga, and avoid poses that involve lying flat on your back for long periods. Talk to your doctor or midwife.
- **Glaucoma or eye problems:** avoid head-down poses such as headstands, shoulder stands and deep forward folds unless your eye doctor agrees.
- **High blood pressure or heart disease:** avoid head-down poses, breath-holding and very strenuous styles; check with your doctor.
- **Osteoporosis (weak bones):** avoid deep forward bends and strong twists of the spine.
- **Recent surgery, injury, or joint replacement:** wait until your doctor or physiotherapist says it is safe.
- **Older adults:** may be more likely to be injured, so choose gentle classes and use support.

## Risks and side effects

Yoga is generally considered a safe activity for healthy people when done properly with a qualified teacher. Injuries can still happen – most often sprains and strains, especially of the knee or lower leg. Serious injuries are rare.

**Breathing practices need care.** Forceful breathing such as **kapalbhati** and **bhastrika**, and long breath-holding, can cause dizziness or fainting and may not be suitable for people with high blood pressure, heart or lung disease, epilepsy, pregnancy, or recent surgery. Beginners should avoid them until guided by an experienced teacher.

**Hot yoga** carries extra risk of overheating and dehydration.

## Common mistakes

- Copying advanced poses from videos without guidance
- Pushing into pain to "go deeper"
- Comparing yourself with others in a class
- Holding the breath during poses
- Doing forceful breathing practices on the first day
- Using yoga instead of seeing a doctor for a health problem

## What the evidence says

S> The US National Center for Complementary and Integrative Health reports that research suggests yoga may help with stress, mental and emotional wellbeing, sleep and balance, may relieve neck pain, and may give a small benefit for low-back pain. Many studies are small, so the strength of evidence varies. NCCIH advises beginners to avoid extreme practices such as headstands, shoulder stands, the lotus position and forceful breathing, and advises pregnant women, older adults and people with health conditions to talk to their health care provider and yoga teacher first.

## Questions people ask

### Do I need to be flexible to start yoga?

No. Flexibility improves with practice. Start where you are and use support.

### Is yoga a religion?

Yoga has spiritual roots in Indian tradition, and some people practise it in that way. Many others practise it simply for exercise and relaxation. Both are fine.

### Can I learn from videos?

Videos can help once you know the basics. A qualified teacher is safer at first, because they can correct your position and adapt poses for you.

### Can yoga replace my medicine?

No. Yoga can be a helpful addition to a healthy life, but do not change or stop any treatment without talking to your doctor.

!> Stop and seek medical help if you feel chest pain, severe shortness of breath, fainting, sudden severe headache, or sharp pain during practice. For chest pain, collapse or trouble breathing, call 112 in India or your local emergency number straight away.`,
    references: refs(R.nccihYoga, R.unYoga, R.ayush, R.patanjaliWoods, R.patanjaliDasgupta),
    related: ["staying-active-every-day", "looking-after-your-mental-wellbeing", "healthy-sleep-habits", "healthy-ageing-habits"],
  },

  // ------------------------------------------------------------------ 8. Home and surroundings
  {
    slug: "a-healthier-home-and-surroundings",
    category: "environmental-wellness",
    sort: 1,
    title: "A healthier home and surroundings",
    summary: "Practical ways to make the air in your home cleaner, cope with polluted days, prevent damp, mosquitoes, falls and poisoning, and enjoy more daylight and green space.",
    seoTitle: "A healthier home: air, safety and surroundings",
    seoDescription: "Simple steps for cleaner indoor air, polluted days, damp and mould, mosquitoes, safe storage of medicines, preventing falls and finding green space.",
    body: `The places where we live, work and spend time affect our health every day. You cannot control everything around you, but many small changes – opening a window, storing medicines safely, emptying standing water – can make a real difference for your whole family.

## What it is

Environmental wellness is about making your surroundings support your health. It covers:

- the air you breathe indoors and outdoors
- damp, mould and pests such as mosquitoes
- safety at home: falls, poisons and medicines
- noise, light and clutter
- access to daylight, nature and green spaces

## Why it matters

The World Health Organization reports that around 2.1 billion people cook using open fires or inefficient stoves fuelled by wood, dung, crop waste, coal or kerosene. Smoke from these fuels is linked with lung disease, heart disease, stroke and pneumonia in children. Outdoor air pollution is also a major risk to health, and WHO estimates that almost everyone in the world lives in places where air quality is worse than its guidelines.

At home, falls and poisoning are common causes of injury, especially for young children and older people. Standing water helps mosquitoes breed, and some mosquitoes spread diseases such as dengue.

## How to start

1. **Let fresh air in.** Open windows and doors when cooking and cleaning, and when outdoor air is clean.
2. **Make the kitchen less smoky.** Use cleaner fuels such as LPG or electricity where you can. If you use a chulha or other solid-fuel stove, cook in a well-ventilated area, use a chimney or hood if possible, and keep children away from the smoke.
3. **Keep smoke out of the home.** Do not smoke indoors or near children. Burn incense, dhoop and mosquito coils less often, and only with a window open.
4. **Store medicines and chemicals safely**, in their original labelled containers, in a locked cupboard or high up out of children's reach.
5. **Empty standing water** around your home every week.
6. **Clear walkways** to prevent trips and falls.

## Possible benefits

[evidence:strong] Switching from smoky solid fuels and kerosene to cleaner cooking fuels reduces exposure to harmful household air pollution.
[evidence:strong] Storing medicines and chemicals out of children's reach reduces the risk of accidental poisoning.
[evidence:strong] Removing standing water and covering water containers reduces places where mosquitoes breed.
[evidence:moderate] Reducing time outdoors and hard outdoor exercise on high-pollution days lowers how much polluted air you breathe.
[evidence:moderate] Removing trip hazards and improving lighting helps prevent falls, especially in older people.
[evidence:moderate] Spending time in green spaces is linked with better mood and wellbeing, although research cannot always show cause and effect.

## How to practise it day to day

**Indoor air**
- Open windows while cooking, or use an exhaust fan.
- Dry wet areas quickly. Fix leaks; mould usually will not grow if damp areas are dried within 24–48 hours.
- Clean visible mould on hard surfaces with soap and water, wearing gloves, and fix the cause of the damp.

**Outdoor air**
- On smoggy days, check the local **Air Quality Index (AQI)** on a government app or website.
- When the AQI is poor, reduce hard outdoor exercise, choose indoor activity, and keep windows closed during the worst hours.
- Take extra care with children, older people, and anyone with asthma, lung or heart disease.
- Well-fitted masks are sometimes advised on very polluted days. Ask a health worker what suits you; masks do not remove all risk.

**Safety at home**
- Keep floors clear of clutter, loose wires and slippery rugs.
- Use good lighting on stairs and at night, and a non-slip mat in the bathroom.
- Lock away medicines, cleaning products, pesticides and kerosene. Never store chemicals in drink bottles.

**Mosquitoes**
- Each week, empty, clean or cover coolers, buckets, pots, tyres and plant trays.
- Use window screens or bed nets where mosquitoes are common.

**Noise, light and nature**
- Keep bedrooms as quiet and dark as you can at night.
- Get daylight during the day, and visit a park, garden or tree-lined street when possible.

## A simple routine

- **Daily** – Open windows when the air outside is clean. Ventilate while cooking. Put medicines back in their safe place after use.
- **On high-pollution days** – Check the AQI and move exercise indoors.
- **Weekly** – Empty and clean water containers; check for damp patches; clear walkways.
- **Monthly** – Check that medicines and chemicals are stored safely and throw out expired medicines safely.
- **Weekend** – Spend time outdoors in a park or green space with family.

## Who may benefit

- Families with babies and young children
- Older people and anyone at risk of falls
- People with asthma, allergies, or lung or heart conditions
- Households that cook with wood, dung, coal or kerosene
- People living in cities with frequent pollution

## Who should be careful

- **People with asthma or lung or heart disease:** follow your doctor's plan for polluted days, and keep any prescribed inhalers or medicines easy to reach.
- **Pregnant women, babies and young children:** keep them away from cooking smoke, tobacco smoke and mosquito-coil smoke.
- **People sensitive to strong smells:** some cleaning sprays, air fresheners and incense can irritate the airways.
- **Anyone cleaning large areas of mould** (bigger than about a small doormat) or after floods: get expert advice.

## Risks and side effects

These steps are low risk. Mixing cleaning products – especially bleach with ammonia or acids – can release toxic gas; never mix them. Burning anything indoors, including incense, coils and charcoal, adds smoke to the air. Charcoal or gas heaters in closed rooms can cause carbon monoxide poisoning.

## Common mistakes

- Closing all windows while cooking on a smoky stove
- Using mosquito coils or incense in a closed bedroom every night
- Keeping medicines in handbags or on low shelves within children's reach
- Leaving water in coolers, pots or tyres for weeks
- Exercising hard outdoors on heavily polluted days
- Painting over mould without fixing the damp

## What the evidence says

S> The World Health Organization identifies household air pollution from polluting fuels and outdoor air pollution as major causes of heart disease, stroke and lung disease worldwide. WHO advises covering, emptying and cleaning water storage containers every week to reduce mosquito breeding. The US Environmental Protection Agency states that the key to controlling mould is controlling moisture. Health services such as healthdirect Australia and the NHS advise storing medicines and chemicals safely out of children's reach and removing trip hazards to prevent falls.

## Questions people ask

### Do air purifiers help?

Some purifiers with good filters can reduce particles in a room. They work best in a closed room and do not replace reducing the source of smoke. Check independent ratings before buying.

### Are indoor plants enough to clean the air?

No. Plants can make a home pleasant, but they do not remove pollution in any meaningful amount in a normal room. Ventilation and reducing smoke matter much more.

### Is it safe to burn incense every day?

Incense smoke adds particles to the air. If you use it, burn it less often, use small amounts and keep a window open, especially around children or anyone with asthma.

### Who do I call if a child swallows something harmful?

Get help straight away. Contact a poisons information centre or emergency service – see the list below.

[[find-help]]

E> Call 112 in India or your local emergency number at once if someone has collapsed, has trouble breathing, is having a seizure, or may have swallowed poison, medicine or chemicals. Do not try to make them vomit. Take the container with you. If you smell gas or suspect carbon monoxide, get everyone into fresh air first.`,
    references: refs(R.whoHousehold, R.whoAmbient, R.epaMould, R.whoDengue, R.hdPoisoning, R.nhsFalls),
    related: ["everyday-hygiene-and-personal-care", "family-friends-and-community", "healthy-ageing-habits", "drinking-enough-water"],
  },
];
