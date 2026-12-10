/** Educational only: no diagnosis, prescribing or doses. */
// Natural Wellness – English seed content, part 3 (articles 9–12). Body format: see src/lib/knowledge-markup.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedArticle, WellnessCategorySlug } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  whoAgeing: "Ageing and health (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/ageing-and-health",
  whoDecade: "UN Decade of Healthy Ageing 2021–2030 – World Health Organization, accessed 2026. https://www.who.int/initiatives/decade-of-healthy-ageing",
  whoFalls: "Falls (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/falls",
  nhsFalls: "Falls – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/falls/",
  nhsPaOlder: "Physical activity guidelines for older adults – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-older-adults/",
  hdMedsOlder: "Medicines safety for older people – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/medicines/medicines-safety-for-older-people",
  nhsDementia: "Symptoms of dementia – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/dementia/symptoms-and-diagnosis/symptoms/",
  nhsHands: "How to wash your hands – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/best-way-to-wash-your-hands/",
  nhsTeeth: "How to keep your teeth clean – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/",
  whoOral: "Oral health (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/oral-health",
  nhsSun: "Sunscreen and sun safety – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/seasonal-health/sunscreen-and-sun-safety/",
  niddkFeet: "Diabetes and foot problems – National Institute of Diabetes and Digestive and Kidney Diseases (US NIH), accessed 2026. https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/foot-problems",
  whoFood: "Food safety (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/food-safety",
  whoMenstrual: "Menstrual health (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
  whoSocialNews: "Social connection linked to improved health and reduced risk of early death – World Health Organization, 2025. https://www.who.int/news/item/30-06-2025-social-connection-linked-to-improved-heath-and-reduced-risk-of-early-death",
  whoCommission: "WHO Commission on Social Connection – World Health Organization, accessed 2026. https://www.who.int/groups/commission-on-social-connection",
  whoIsolation: "Social isolation and loneliness – World Health Organization, accessed 2026. https://www.who.int/teams/social-determinants-of-health/demographic-change-and-healthy-ageing/social-isolation-and-loneliness",
  nhsLoneliness: "Loneliness – NHS Every Mind Matters, accessed 2026. https://www.nhs.uk/every-mind-matters/lifes-challenges/loneliness/",
  nhsCarers: "Support and benefits for carers – NHS (UK), accessed 2026. https://www.nhs.uk/social-care-and-support/support-and-benefits-for-carers/",
  whoViolence: "Violence against women (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/violence-against-women",
  whoActivity: "Physical activity (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  nhlbiSleep: "How much sleep is enough? – National Heart, Lung, and Blood Institute (US NIH), accessed 2026. https://www.nhlbi.nih.gov/health/sleep/how-much-sleep",
  nhsFiveSteps: "5 steps to mental wellbeing – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/",
  nhsWater: "Water, drinks and your health – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/",
  nccihAyurveda: "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
};
const refs = (...lines: string[]) => lines.join("\n");

export const WELLNESS_ARTICLES_PART3: SeedArticle<WellnessCategorySlug>[] = [
  // ------------------------------------------------------------------ 9
  {
    slug: "healthy-ageing-habits",
    category: "healthy-ageing",
    sort: 1,
    title: "Healthy ageing: habits for later life",
    summary: "Healthy ageing is about staying able to do the things you value as you grow older. This guide covers strength and balance, preventing falls, staying connected, eating well, check-ups and medicine reviews.",
    seoTitle: "Healthy Ageing: Everyday Habits for Older Adults",
    seoDescription: "Strength, balance, fall-proofing your home, staying social, eating well, hearing and vision checks and medicine reviews for healthy ageing.",
    body: `Growing older is a normal part of life. Many people stay active, curious and independent well into their 70s, 80s and beyond. Small daily habits can help you keep doing the things that matter to you, at any age.

## What it is

The World Health Organization (WHO) describes healthy ageing as building and keeping the **functional ability** that lets people enjoy wellbeing in older age. In simple words, functional ability means being able to meet your basic needs, move around, keep learning, make decisions, build relationships and contribute to your family and community.

Healthy ageing does not mean having no health problems. Many older people live well with long-term conditions. It is about making the most of the abilities you have, with support from your surroundings, family and health services.

## Why it matters

As people age, they are more likely to have several health conditions at the same time, such as hearing loss, cataracts, joint pain, diabetes or memory problems. Falls are a major risk. WHO reports that falls are the second-leading cause of deaths from unintentional injury worldwide, and most of these deaths are in adults aged 60 and over.

Many of these risks can be lowered. Staying active, eating well, staying in touch with people and getting regular checks all help people stay independent for longer.

## How to start

- **Pick one area.** For example, a short daily walk, or a phone call to a friend each day.
- **Talk to your doctor** about your health, your medicines and any tests or vaccines that are right for you.
- **Look around your home** for things that could make you trip or slip.
- **Get your eyes and hearing checked** if you have not done so recently.
- **Tell someone you trust** about your goals, so they can join in or encourage you.

## Possible benefits

[evidence:strong] Regular physical activity, including exercises for strength and balance, lowers the risk of falls and helps older adults stay independent.
[evidence:strong] Staying physically active supports heart health, mood, sleep and healthy body weight in later life.
[evidence:moderate] Strong social connections are linked with better health and a longer life, while loneliness is linked with poorer health.
[evidence:moderate] Treating hearing loss and vision problems helps people stay safe, independent and connected.
[evidence:limited] Mentally challenging activities, such as learning a new skill, may help keep thinking sharp, but research has not shown that any single activity prevents dementia.

## How to practise it day to day

### Strength and balance

The NHS advises older adults to be active every day, even if it is just light activity, and to do activities that improve strength, balance and flexibility on at least 2 days a week. Examples include carrying shopping, gardening, standing up from a chair without using your hands, gentle yoga or tai chi, and dancing. Hold on to a sturdy chair or worktop while you practise balance moves.

### Make your home safer

- Keep floors clear of clutter, loose wires and slippery rugs.
- Use good lighting, including a night light on the way to the toilet.
- Fit grab rails in the bathroom and near steps if possible.
- Wear well-fitting shoes or slippers with a firm grip.
- Wipe up spills straight away, especially in the kitchen and bathroom.

### Keep your mind and social life active

Read, do puzzles, learn a song, a language or a craft, and teach your skills to younger family members. Join a group at your temple, gurdwara, mosque, church, community centre or park. Regular contact with people is just as important as mental exercise.

### Eat well

Older adults still need a varied diet with plenty of vegetables, fruit, whole grains and pulses. Include protein foods such as dal, beans, paneer, curd, milk, eggs, fish or meat at each meal to help protect your muscles. Calcium and vitamin D matter for bones. Ask your doctor whether you need a test or supplement, rather than starting one on your own. See [balanced everyday eating](/library/natural-wellness/balanced-everyday-eating).

### Checks, medicines and vaccines

- Have your **eyes and hearing** checked regularly.
- If you take several medicines, ask your doctor or pharmacist for a **medicine review**. Keep an up-to-date list of everything you take, including herbal and home remedies.
- Ask your doctor which **vaccines** are advised for your age and health.

## A simple routine

1. **Morning:** a glass of water, some daylight, and 5 minutes of gentle stretches.
2. **Late morning:** a walk, gardening or household tasks.
3. **Lunch:** a balanced plate with a protein food.
4. **Afternoon:** a few strength or balance moves while holding a chair, then a puzzle, reading or a hobby.
5. **Evening:** talk with family or call a friend.
6. **Before bed:** check that the path to the toilet is lit and clear.

## Who may benefit

Everyone over about 60, people approaching retirement, and family members or carers who want to support an older relative.

## Who should be careful

- People who have had a fall, feel dizzy or unsteady, or have heart or lung conditions should ask a doctor or physiotherapist before starting new exercises.
- People with osteoporosis should ask which movements are safe for them.
- People taking several medicines should not add herbal products or supplements without checking with a doctor or pharmacist.

## Risks and side effects

New exercise can cause short-term muscle soreness. Pushing too hard can lead to strains or falls. Supplements and herbal products can interact with prescribed medicines. Some changes, such as new confusion or a sudden fall, can be signs of illness and need medical attention rather than home care.

## Common mistakes

- Thinking it is "too late" to start. Strength and balance can improve at any age.
- Stopping activity after a minor fall out of fear. Ask for help to rebuild confidence safely.
- Ignoring hearing loss. It can make people withdraw from conversation.
- Changing or skipping prescribed medicines without talking to the doctor.
- Assuming all memory changes are "just age".

## What the evidence says

S> WHO and national health services agree that regular activity with strength and balance work, home safety changes, sight and hearing checks and medicine reviews all help reduce falls and support independence in older age. Social connection is linked with better health. Some forgetfulness is common with age, but dementia is not a normal part of ageing and needs proper assessment.

## Questions people ask

### Is forgetting names a sign of dementia?

Occasionally forgetting a name or where you put your keys is common at any age. Dementia is different: it affects daily life. Warning signs include memory loss that is getting worse, finding familiar daily tasks hard, difficulty following a conversation, confusion about time or place, and changes in mood or behaviour. If you notice these signs in yourself or someone else, see a doctor.

### Am I too old to start exercising?

No. Older adults can build strength and balance at any age. Start gently, and ask your doctor or a physiotherapist if you have a health condition. See [staying active every day](/library/natural-wellness/staying-active-every-day).

### How can I support an older parent?

Visit or call regularly, help make the home safer, go with them to appointments if they would like you to, and encourage them to stay active and social. Look after yourself too: caring is demanding. See [family, friends and community](/library/natural-wellness/family-friends-and-community).

E> Call **112** in India (or your local emergency number) straight away after a fall with a head injury, severe pain or inability to get up, or for sudden confusion, weakness on one side, slurred speech, chest pain or difficulty breathing. See a doctor soon for repeated falls, worsening memory or new unsteadiness.`,
    references: refs(R.whoAgeing, R.whoFalls, R.nhsFalls, R.nhsPaOlder, R.hdMedsOlder, R.nhsDementia),
    related: ["staying-active-every-day", "balanced-everyday-eating", "family-friends-and-community"],
  },

  // ------------------------------------------------------------------ 10
  {
    slug: "everyday-hygiene-and-personal-care",
    category: "personal-care",
    sort: 1,
    title: "Everyday hygiene and personal care",
    summary: "Simple daily habits such as washing your hands, brushing your teeth, protecting your skin and handling food safely help prevent infections and keep you comfortable and confident.",
    seoTitle: "Everyday Hygiene: Hands, Teeth, Skin, Feet and Food",
    seoDescription: "Handwashing, oral care, sun protection, foot and nail care, menstrual hygiene and safe food handling at home, explained simply.",
    body: `Good hygiene is one of the simplest and cheapest ways to protect your health. It helps stop germs spreading, keeps your teeth and skin healthy, and helps you feel fresh and confident. None of it needs special products.

## What it is

Personal hygiene means the everyday habits that keep your body clean and protect you and others from infection. It includes washing your hands, caring for your mouth, skin, hair, nails and feet, managing periods comfortably, and handling food safely at home.

## Why it matters

Many common infections, such as diarrhoea, colds and skin infections, spread through hands, shared items and unsafe food. Tooth decay and gum disease are among the most common health problems in the world, and WHO links them to too little fluoride and too much sugar. Small habits done every day add up to real protection for you and your family.

## How to start

- Put soap next to every tap you use, and a small sanitiser in your bag.
- Keep a soft toothbrush and a fluoride toothpaste for each family member.
- Choose one new habit this week, such as checking your feet each evening or washing hands before every meal.
- Teach children by doing it together.

## Possible benefits

[evidence:strong] Washing hands with soap and water reduces the spread of germs that cause diarrhoea and breathing infections.
[evidence:strong] Brushing twice a day with fluoride toothpaste helps prevent tooth decay.
[evidence:strong] Protecting skin from strong sun lowers the risk of sunburn and skin damage.
[evidence:strong] Daily foot checks and good foot care help people with diabetes catch problems early and prevent serious foot complications.
[evidence:strong] Safe food handling, such as keeping raw and cooked foods apart and cooking thoroughly, reduces food poisoning.

## How to practise it day to day

### Handwashing

**When:** before eating or preparing food, after using the toilet or changing a nappy, after blowing your nose, coughing or sneezing, after touching animals or rubbish, and when caring for someone who is unwell.

**How:**

1. Wet your hands with clean water.
2. Apply soap.
3. Rub palms, backs of hands, between fingers, fingertips, thumbs and wrists.
4. Scrub for about 20 seconds (about as long as singing "Happy Birthday" twice).
5. Rinse and dry with a clean towel or let them air dry.

If soap and water are not available, use an alcohol-based hand sanitiser. Wash with soap as soon as you can if your hands look dirty.

### Mouth and teeth

- Brush twice a day, including last thing at night, with fluoride toothpaste.
- **Spit, don't rinse** after brushing, so the fluoride stays on your teeth.
- Clean between teeth if your dentist advises it.
- Limit sugary snacks and drinks, especially between meals.
- Have regular dental check-ups, and see a dentist about bleeding gums, pain or loose teeth.

### Skin and sun

Wash daily, dry skin folds well, and use a simple moisturiser if your skin is dry. In strong sun, especially around midday, stay in the shade, wear a hat, loose clothes that cover your skin and sunglasses, and use sunscreen on exposed skin. Children and people with fair skin burn more easily.

### Nails and feet

Keep nails short and clean, and cut toenails straight across. Wash and dry feet well, especially between the toes. **If you have diabetes**, check your feet every day for cuts, blisters, redness or swelling, never walk barefoot, and protect your feet from heat. Report any foot wound to your doctor quickly.

### Menstrual hygiene

Use clean pads, cloths, tampons or menstrual cups, and change them regularly. Wash your hands before and after changing. Reusable cloths should be washed with soap and dried fully, ideally in the sun. Periods are a normal part of health and nothing to be ashamed of.

### Safe food at home

WHO's "Five keys to safer food" are: keep clean, separate raw and cooked food, cook thoroughly, keep food at safe temperatures, and use safe water and raw materials. Refrigerate leftovers promptly and reheat until steaming hot.

### Do not share

Do not share razors, toothbrushes, nail clippers or towels. They can carry germs and, for razors, blood.

## A simple routine

1. **Morning:** brush teeth, wash face, shower or bath.
2. **Before every meal:** wash hands.
3. **Going out in strong sun:** hat, shade and sunscreen.
4. **Evening:** wash and check feet, especially if you have diabetes.
5. **Night:** brush teeth, then spit, don't rinse.

## Who may benefit

Everyone. Good hygiene matters especially for children, older people, people with diabetes, people caring for someone who is ill, and anyone who prepares food for others.

## Who should be careful

- People with diabetes or poor circulation should not cut corns or hard skin themselves. Ask a doctor or podiatrist.
- People with very sensitive skin or eczema may react to strong soaps or scented products.
- Babies under 6 months should be kept out of direct strong sun. Ask a doctor or pharmacist which sun products are suitable for young children.

## Risks and side effects

Washing too often with harsh soaps can dry and crack the skin; use a gentle soap and moisturiser. Some people react to ingredients in soaps, sunscreens or cosmetics. Stop using a product that causes a rash. Hand sanitiser is flammable and should be kept away from young children.

## Common mistakes

- Washing hands for only a few seconds, or skipping the thumbs and fingertips.
- Rinsing the mouth with water straight after brushing.
- Using sunscreen only on sunny holidays but not on everyday hot days.
- Ignoring small foot wounds when you have diabetes.
- Using the same chopping board for raw meat and salad without washing it.

## What the evidence says

S> Health bodies including WHO and the NHS agree that handwashing with soap, brushing twice daily with fluoride toothpaste, sun protection and safe food handling are proven, low-cost ways to prevent common illnesses. Daily foot care is a key part of preventing serious foot problems in diabetes.

## Questions people ask

### Is hand sanitiser as good as soap?

Soap and water is best, especially when hands look dirty or greasy. An alcohol-based sanitiser is a good choice when soap and water are not available.

### Should I use mouthwash straight after brushing?

It is better not to, because it washes away the fluoride from your toothpaste. If you use mouthwash, use it at a different time of day.

### Do I need sunscreen if I have darker skin?

Darker skin has more natural protection, but it can still burn and be damaged by strong sun. Shade, a hat and covering clothes are sensible for everyone in strong sun.

E> See a doctor promptly for a foot wound that is not healing (especially with diabetes), a skin change or mole that is new or changing, or diarrhoea and vomiting that does not settle. Call **112** in India (or your local emergency number) for signs of severe dehydration, a severe allergic reaction or a person who is very unwell.`,
    references: refs(R.nhsHands, R.nhsTeeth, R.whoOral, R.nhsSun, R.niddkFeet, R.whoFood),
    related: ["drinking-enough-water", "a-healthier-home-and-surroundings", "healthy-ageing-habits"],
  },

  // ------------------------------------------------------------------ 11
  {
    slug: "family-friends-and-community",
    category: "family-and-community",
    sort: 1,
    title: "Family, friends and community: why connection matters",
    summary: "Good relationships are good for health. This guide explains how social connection affects wellbeing, gives practical ways to connect, and covers caring for others, family habits, loneliness and safety at home.",
    seoTitle: "Social Connection, Loneliness and Family Wellbeing",
    seoDescription: "How family, friends and community support health, practical ways to connect, caring for carers, spotting loneliness and staying safe at home.",
    body: `People are social. Feeling close to family, friends and neighbours is not just pleasant: it is linked with better health and a longer life. In India and many other cultures, family and community have always been at the centre of daily life. This page looks at how to make the most of those connections and what to do when they are missing or unsafe.

## What it is

Social connection means the relationships and contact we have with other people: family, friends, neighbours, colleagues and community groups. **Social isolation** means having few contacts. **Loneliness** is the painful feeling that your relationships are not enough, and you can feel lonely even when surrounded by people.

## Why it matters

In 2025 the WHO Commission on Social Connection reported that about 1 in 6 people worldwide is affected by loneliness, and that loneliness is linked to an estimated 871,000 deaths every year. The report found that strong social connections can lead to better health and a longer life. In 2023 the US Surgeon General also issued an advisory on loneliness and isolation, calling social connection a public health priority.

Loneliness affects all ages, including young people, not only older adults.

## How to start

- Make a list of 5 people you would like to be in touch with more.
- Plan one small contact each day: a message, a call or a short visit.
- Share one meal a day with others when you can.
- Look for one local group that matches an interest, such as a walking group, satsang, choir, sports club or volunteer group.

## Possible benefits

[evidence:moderate] Strong social connections are linked with better physical and mental health and a lower risk of early death.
[evidence:moderate] Loneliness and social isolation are linked with higher risks of heart disease, stroke, depression, anxiety and dementia.
[evidence:moderate] Volunteering and helping others is linked with better wellbeing and a sense of purpose.
[evidence:limited] Regular family meals are linked with healthier eating in children, though other family factors also play a part.

## How to practise it day to day

### Practical ways to connect

- Call or video-chat with relatives who live far away on a regular day each week.
- Say hello to neighbours and shopkeepers; small chats count.
- Join a class or group, or offer to teach a skill.
- Put phones away during meals and conversations.

### Intergenerational households

Many families in India live with grandparents, parents and children together. This can be a great source of support. Grandparents can share stories, cooking and traditions; younger people can help with technology, errands and exercise. Talk openly about chores, money and privacy so that nobody feels overloaded.

### Healthy habits as a family

- Eat meals together when you can, with plenty of vegetables and home-cooked food.
- Play actively: walks after dinner, games in the park, cycling or dancing.
- Agree on screen-time limits and screen-free times, such as meals and the hour before bed.
- Keep regular bedtimes for children.

### Volunteering

Helping at a school, temple or gurdwara kitchen, community clean-up or NGO gives structure, friendship and purpose.

### Caring for someone

Looking after a sick, disabled or older relative is valuable and often hard work. Carer strain can show as tiredness, irritability, poor sleep or feeling trapped. Share tasks with other family members, take regular breaks, keep your own check-ups, and ask your doctor or local services what help is available.

## A simple routine

1. **Morning:** greet family members and share plans for the day.
2. **Daytime:** one message or call to a friend or relative.
3. **Evening:** a shared meal without screens.
4. **Weekly:** one group activity, visit or volunteer session.
5. **Monthly:** check in with someone who may be alone, such as an older neighbour.

## Who may benefit

Everyone, especially people who live alone, new parents, carers, people who have moved to a new city or country, students, people who have retired or been bereaved, and older adults.

## Who should be careful

- People caring for someone full-time are at risk of burnout. Ask for help early.
- Online communities can be supportive but can also bring bullying or unhealthy comparison. Notice how they make you feel.
- If a relationship makes you feel afraid, controlled or unsafe, your safety comes first (see below).

## Risks and side effects

Connecting with others is generally low-risk. Some people with social anxiety find group activities stressful at first; starting small with one person can help. Family conflict can also be a source of stress, and sometimes outside support, such as counselling, is needed.

## Common mistakes

- Thinking loneliness only affects older people.
- Waiting for others to make contact first.
- Carers putting their own health last until they are exhausted.
- Treating hurtful or controlling behaviour at home as normal or private.

## What the evidence says

S> WHO and the US Surgeon General both describe social connection as important for health. Loneliness and isolation are linked with poorer physical and mental health and earlier death. Most studies show links rather than proving cause and effect, but the pattern is consistent across many countries.

## Questions people ask

### How can I tell if someone is lonely?

Signs can include withdrawing from activities, talking about feeling alone, low mood, changes in sleep or appetite, and not looking after themselves. The simplest step is to ask kindly and listen without judging.

### I am a carer and feel exhausted. What can I do?

Tell your family and your doctor how you feel. Share tasks, take short breaks every day, and look after your sleep, meals and movement. Asking for help is a sign of strength, not failure.

### What if I feel unsafe at home?

Violence or abuse at home, whether physical, emotional, sexual or financial, is never acceptable and is not your fault. WHO notes that violence against women is a major public health problem. Talk to someone you trust, your doctor or local support services.

E> If anyone is in immediate danger, including from violence at home, call **112** in India (or your local emergency number) straight away. If someone talks about harming themselves, stay with them and get urgent help.

[[find-help]]`,
    references: refs(R.whoSocialNews, R.whoCommission, R.whoIsolation, R.nhsLoneliness, R.nhsCarers, R.whoViolence),
    related: ["looking-after-your-mental-wellbeing", "healthy-ageing-habits", "planning-a-healthy-day"],
  },

  // ------------------------------------------------------------------ 12
  {
    slug: "planning-a-healthy-day",
    category: "daily-planning",
    sort: 1,
    title: "Planning a healthy day: putting it all together",
    summary: "A healthy day does not need to be perfect. This guide shows how to build a realistic daily routine around light, water, movement, meals, breaks, people and sleep, and how to make small habits last.",
    seoTitle: "Planning a Healthy Day: A Realistic Daily Routine",
    seoDescription: "A simple daily routine for movement, meals, water, breaks, connection and sleep, plus tips to build habits that last for workers, students and parents.",
    body: `Eating well, moving more, sleeping better and staying connected are all easier when they fit into a routine. You do not need a perfect day. A realistic plan that you can repeat most days does far more good than an ambitious plan you give up after a week.

## What it is

Planning a healthy day means arranging your normal day so that healthy choices happen almost automatically: water by the bed, shoes by the door, a fixed time for a walk, a regular bedtime. It brings together the ideas from the other Natural Wellness guides into one simple shape.

T> In Ayurveda, **dinacharya** (daily routine) is a traditional concept that encourages regular times for waking, eating and sleeping, and daily self-care. This is a traditional idea rather than a scientific finding, although some parts, such as regular sleep and meal times, fit well with modern advice. Learn more about [Ayurveda](/ayurveda).

## Why it matters

Most health habits work through repetition. WHO recommends that adults do at least 150 minutes of moderate-intensity physical activity a week, which is much easier as a daily habit than as occasional big efforts. Adults generally need 7 or more hours of sleep, and regular sleep and wake times help. A plan makes these goals manageable.

## How to start

- **Start tiny.** Pick one habit so small you cannot fail, such as 5 minutes of walking after lunch.
- **Stack habits.** Link the new habit to something you already do: "After I brush my teeth in the morning, I drink a glass of water."
- **Plan for obstacles.** Decide in advance: "If it rains, I will walk indoors or do stretches."
- **Track simply.** A tick on a calendar or the checklist below is enough.
- **Add one more** only when the first feels easy.

## Possible benefits

[evidence:strong] Regular physical activity lowers the risk of heart disease, stroke, type 2 diabetes and some cancers, and improves mood.
[evidence:strong] Getting enough regular sleep supports mood, concentration and long-term health.
[evidence:moderate] Planning when and where you will do a habit, and linking it to an existing routine, helps people keep new habits.
[evidence:moderate] Regular contact with others and taking short breaks are linked with better mental wellbeing.
[evidence:traditional] A fixed daily routine (dinacharya) is valued in Ayurveda for balance and wellbeing.

## How to practise it day to day

Use the daily habit checklist to plan and tick off a few habits each day.

[[tool:checklist]]

### Gentle challenges (examples only)

- **7-day example:** for one week, take a 10-minute walk every day, drink a glass of water with each meal, and switch off screens 30 minutes before bed.
- **30-day example:** for one month, build up to 30 minutes of activity on most days, add a vegetable to two meals a day, and call or meet one friend each week.

These are ideas, not rules. If you miss a day, simply start again the next day.

### Variations

- **Shift workers:** keep your sleep at the same time as much as possible, even on days off; use blackout curtains; eat your main meal at a regular point in your shift; and be careful driving home when tired.
- **Students:** plan study in blocks with short movement breaks, keep regular sleep before exams, and keep healthy snacks and water at your desk.
- **Parents:** combine activity with family time, such as walking children to school or playing outdoors, and take short rest breaks for yourself.

## A simple routine

1. **Wake:** at a similar time each day; open curtains or step outside for daylight.
2. **Water:** a glass of water; keep a bottle nearby during the day. See [drinking enough water](/library/natural-wellness/drinking-enough-water).
3. **Move:** a walk, yoga or stretching. See [staying active every day](/library/natural-wellness/staying-active-every-day).
4. **Meals:** regular meals with vegetables, pulses, whole grains and fruit.
5. **Breaks:** stand up and move for a few minutes every hour of sitting.
6. **Connect:** talk to someone you care about.
7. **Wind down:** dim lights, put screens away, try slow breathing.
8. **Sleep:** a regular bedtime that allows 7 or more hours. See [healthy sleep habits](/library/natural-wellness/healthy-sleep-habits).

## Who may benefit

Anyone who wants to feel more energetic and organised, including busy workers, students, parents, retired people, and people managing long-term conditions alongside their medical care.

## Who should be careful

- People with health conditions, pregnant women and older adults should check with a doctor before big changes to activity or diet.
- People with diabetes or other conditions that need regular medicines or meals should plan routines around their treatment.
- People with a history of eating disorders should avoid strict food or exercise tracking.

## Risks and side effects

Trying to change everything at once often leads to burnout and giving up. Very strict routines can add stress. New exercise may cause mild soreness at first. Tracking should feel helpful; if it makes you anxious, stop tracking and keep the habit.

## Common mistakes

- Planning a perfect day that does not fit real life.
- Starting several big habits at the same time.
- Giving up after missing one or two days.
- Copying someone else's routine instead of building your own.
- Cutting sleep to fit in more activities.

## What the evidence says

S> Health bodies such as WHO and the NHS recommend regular activity, a balanced diet, enough sleep and staying connected. Research on habits suggests that small, specific, repeated actions linked to a cue are more likely to last. Traditional ideas such as dinacharya share the focus on regularity, but their specific practices have not been well tested.

## Questions people ask

### How long does it take to form a habit?

It varies a lot between people and habits, from a few weeks to several months. Repeating the same small action at the same time each day helps it become automatic.

### What if my day is too busy?

Start with 5 minutes. Short bursts of activity count, and small changes, such as taking the stairs or walking during phone calls, add up.

### Do I need an app?

No. A paper calendar or the checklist on this page works well. Use whatever you will actually keep using.

!> This guide is general education, not personal medical advice. Before big changes to your diet or activity, especially if you have a health condition, talk to your doctor. In an emergency, call **112** in India or your local emergency number.`,
    references: refs(R.whoActivity, R.nhlbiSleep, R.nhsFiveSteps, R.nhsWater, R.nccihAyurveda),
    related: ["staying-active-every-day", "healthy-sleep-habits", "drinking-enough-water", "what-is-natural-wellness"],
  },
];
