// Lifestyle Guidance – English seed content: sleep, mental wellness and age-based guidance.
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects; cdc.gov and telemanas confirmed by fetching the page) in December 2026.

import type { SeedArticle, LifestyleCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, personalised diet or guaranteed results. Awaiting qualified review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  // Sleep
  cdcSleep: "About Sleep – Centers for Disease Control and Prevention (US), accessed 2026. https://www.cdc.gov/sleep/about/index.html",
  shfHowMuch: "How much sleep do you really need? – Sleep Health Foundation (Australia), accessed 2026. https://www.sleephealthfoundation.org.au/sleep-topics/how-much-sleep-do-you-really-need",
  shfCaffeine: "Caffeine and sleep – Sleep Health Foundation (Australia), accessed 2026. https://www.sleephealthfoundation.org.au/sleep-topics/caffeine-and-sleep",
  shfTech: "Technology and sleep – Sleep Health Foundation (Australia), accessed 2026. https://www.sleephealthfoundation.org.au/sleep-topics/technology-and-sleep",
  nhlbiStages: "Sleep Phases and Stages – National Heart, Lung, and Blood Institute (US NIH), accessed 2026. https://www.nhlbi.nih.gov/health/sleep/stages-of-sleep",
  nhlbiHowMuch: "How Much Sleep Is Enough? – National Heart, Lung, and Blood Institute (US NIH), accessed 2026. https://www.nhlbi.nih.gov/health/sleep/how-much-sleep",
  nhlbiHabits: "Healthy Sleep Habits – National Heart, Lung, and Blood Institute (US NIH), accessed 2026. https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits",
  hdSleep: "Sleep – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/physical-wellbeing/sleep",
  hdInsomnia: "Insomnia – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/sleep-disorders/insomnia",
  hdOsa: "Obstructive sleep apnoea – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/sleep-disorders/obstructive-sleep-apnoea",
  hdCaffeine: "Caffeine – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/caffeine",
  nhsInsomnia: "Insomnia – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/insomnia/",
  nhsApnoea: "Sleep apnoea – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/sleep-apnoea/",
  nhsSleepEmm: "Sleep problems – NHS Every Mind Matters (UK), accessed 2026. https://www.nhs.uk/every-mind-matters/mental-health-issues/sleep/",
  au5to17: "Recommendations for children and young people (5 to 17 years) – Australian Government Department of Health, accessed 2026. https://www.health.gov.au/topics/physical-activity-and-exercise/physical-activity-and-exercise-guidelines-for-all-australians/recommendations-for-children-and-young-people-5-to-17-years",
  au65: "Recommendations for older adults (65 years and over) – Australian Government Department of Health, accessed 2026. https://www.health.gov.au/topics/physical-activity/24-hour-movement-guidelines-for-all-australians/recommendations-for-older-adults-65-years-and-over",
  au18to64: "Recommendations for adults (18 to 64 years) – Australian Government Department of Health, accessed 2026. https://www.health.gov.au/topics/physical-activity/24-hour-movement-guidelines-for-all-australians/recommendations-for-adults-18-to-64-years",
  whoUnder5: "To grow up healthy, children need to sit less and play more – World Health Organization, 2019. https://www.who.int/news/item/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more",

  // Mental wellness
  whoMh: "Mental health: strengthening our response – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response",
  whoDepression: "Depressive disorder (depression) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/depression",
  whoAnxiety: "Anxiety disorders – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/anxiety-disorders",
  whoSuicide: "Suicide – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/suicide",
  whoStress: "Stress (questions and answers) – World Health Organization, accessed 2026. https://www.who.int/news-room/questions-and-answers/item/stress",
  whoDoingWhatMatters: "Doing What Matters in Times of Stress: an illustrated guide – World Health Organization, 2020. https://www.who.int/publications/i/item/9789240003927",
  whoSocial: "Social connection linked to improved health and reduced risk of early death – World Health Organization, 2025. https://www.who.int/news/item/30-06-2025-social-connection-linked-to-improved-heath-and-reduced-risk-of-early-death",
  whoAdolMh: "Mental health of adolescents – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/adolescent-mental-health",
  whoOlderMh: "Mental health of older adults – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/mental-health-of-older-adults",
  nhsFiveSteps: "5 steps to mental wellbeing – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/",
  nhsMindfulness: "Mindfulness – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/tips-and-support/mindfulness/",
  nhsBreathing: "Breathing exercises for stress – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/",
  nhsStress: "Stress – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/stress/",
  nhsStressTips: "10 stress busters – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/tips-to-reduce-stress/",
  nhsGad: "Generalised anxiety disorder (GAD) – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/conditions/generalised-anxiety-disorder-gad/",
  nhsDepression: "Depression in adults – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/conditions/depression-in-adults/overview/",
  nhsTalking: "Talking therapies – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/talking-therapies/",
  nhsEmmTips: "Mental wellbeing tips – NHS Every Mind Matters (UK), accessed 2026. https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/",
  nhsEmmLoneliness: "Loneliness – NHS Every Mind Matters (UK), accessed 2026. https://www.nhs.uk/every-mind-matters/lifes-challenges/loneliness/",
  nhsEmmLowMood: "Low mood – NHS Every Mind Matters (UK), accessed 2026. https://www.nhs.uk/every-mind-matters/mental-health-issues/low-mood/",
  nccihMeditation: "Meditation and Mindfulness: Effectiveness and Safety – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/meditation-and-mindfulness-effectiveness-and-safety",
  hdHelplines: "Mental health helplines – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthcare-and-services/mental-health/mental-health-helplines",
  hdAnxiety: "Anxiety – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/symptoms/anxiety",
  hdDepression: "Depression – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/mental-health-conditions/depression",
  hdStress: "Stress – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/symptoms/stress",
  hdMindfulness: "Mindfulness – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/emotional-wellbeing/mindfulness",
  hdRelax: "Relaxation techniques for stress relief – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/emotional-wellbeing/relaxation-techniques-for-stress-relief",
  teleManas: "Tele MANAS – National Tele Mental Health Programme, Ministry of Health and Family Welfare, Government of India, accessed 2026. https://telemanas.mohfw.gov.in/home",

  // Age groups
  whoDiet: "Healthy diet – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
  whoActivity: "Physical activity – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  whoGrowth: "Child growth standards – World Health Organization, accessed 2026. https://www.who.int/tools/child-growth-standards",
  whoAnaemia: "Anaemia – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/anaemia",
  whoTobacco: "Tobacco – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/tobacco",
  whoAlcohol: "Alcohol – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/alcohol",
  whoAgeing: "Ageing and health – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/ageing-and-health",
  whoFalls: "Falls – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/falls",
  whoMedSafety: "Medication Without Harm – World Health Organization, accessed 2026. https://www.who.int/initiatives/medication-without-harm",
  nhsBalanced: "Eating a balanced diet – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/eating-a-balanced-diet/",
  nhsChildWeight: "Children's weight – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/healthy-weight/childrens-weight/",
  nhsEatingDisorders: "Eating disorders – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/behaviours/eating-disorders/overview/",
  nhsPregnancyDiet: "Have a healthy diet in pregnancy – NHS (UK), accessed 2026. https://www.nhs.uk/pregnancy/keeping-well/have-a-healthy-diet/",
  nhsPnd: "Postnatal depression – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/conditions/postnatal-depression/",
  nhsMenopause: "Menopause and perimenopause – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/menopause-and-perimenopause/",
  nhsOsteoporosis: "Osteoporosis – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/osteoporosis/",
  nhsFalls: "Falls – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/falls/",
  nhsHealthCheck: "NHS Health Check – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/nhs-health-check/",
  pbbFolate: "Folate and pregnancy – Pregnancy, Birth and Baby (healthdirect Australia), accessed 2026. https://www.pregnancybirthbaby.org.au/pregnancy/nutrition-and-lifestyle/folate-and-pregnancy",
  hdPelvicFloor: "Pelvic floor exercises – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/female-health/pelvic-floor-exercises",
  hdPnd: "Postnatal depression – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/life-stages/pregnancy-and-post-natal-health/postnatal-depression",
  hdMale: "Male health – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/male-health",
  bhcTeenSleep: "Teenagers and sleep – Better Health Channel (Victoria, Australia), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/teenagers-and-sleep",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Lifestyle Guidance – sleep, mental wellness and age groups. General education only; awaiting qualified review. */
export const LIFESTYLE_SLEEP_MIND_AGE: SeedArticle<LifestyleCategorySlug>[] = [
  // ------------------------------------------------------------------ Sleep
  {
    slug: "why-sleep-matters",
    category: "ls-sleep",
    sort: 1,
    title: "Why sleep matters",
    summary: "What happens in your body and brain while you sleep, how sleep cycles work in simple terms, and why regular, good-quality sleep supports your health, mood and safety.",
    seoTitle: "Why Sleep Matters: Sleep Cycles Explained Simply",
    seoDescription: "What sleep does for your body and mind, how sleep cycles of light, deep and REM sleep work, and everyday habits that support good-quality sleep.",
    facts: `Sleep cycle length: about 80–100 minutes (US NIH)
Cycles per night: usually four to six
Stages: three non-REM stages plus REM sleep
Most adults: 7–9 hours a night (see how much sleep by age)`,
    body: `Sleep can feel like "switching off", but your body and brain stay busy all night. Sleep is as important for health as good food and regular movement. This page explains what sleep does and how a night of sleep is built, in simple words.

## What it is

Sleep is a natural, regular state of rest when your awareness of the world around you drops and your body carries out important repair work. Your **body clock** (circadian rhythm) helps decide when you feel sleepy and when you feel alert. Daylight in the morning and darkness at night help keep this clock on time.

## How sleep cycles work

During the night you move through repeating **sleep cycles**. Each cycle lasts about 80 to 100 minutes, and most people have four to six cycles a night. Each cycle has two main types of sleep:

- **Non-REM sleep**, which has three stages:
  1. **Stage 1** – the short change from being awake to being asleep. You can be woken easily.
  2. **Stage 2** – you are now properly asleep. Your heart rate and breathing slow down and your body temperature drops a little.
  3. **Stage 3 (deep sleep)** – also called slow-wave sleep. It is harder to wake from, and you get more of it early in the night.
- **REM sleep** (rapid eye movement) – your brain becomes very active, your eyes twitch and most dreaming happens. Your muscles normally go limp so you do not act out your dreams. REM periods get longer later in the night.

Brief wake-ups between cycles are normal. Most people do not remember them.

## Why it matters

[evidence:strong] Regularly getting enough sleep for your age is linked with better physical and mental health, according to public health agencies such as the US CDC and healthdirect Australia.

[evidence:strong] Not getting enough sleep makes accidents more likely, especially when driving or using machinery.

Sleep helps with:

- **Learning and memory** – the brain sorts and stores what you learned during the day.
- **Mood** – poor sleep makes it harder to manage stress and emotions.
- **Body repair and growth** – especially important for children and teenagers.
- **Immunity, heart health and blood sugar control** – long-term short sleep is linked with a higher risk of several health problems.

## How it affects your body

After a poor night you may notice slower thinking, irritability, clumsiness, and hunger for sugary or fatty foods. Over weeks and months, regular short sleep can affect your weight, blood pressure, mood and concentration at work or school.

## Everyday habits that help

- Keep a **regular wake-up time**, even on weekends.
- Get **daylight in the morning**, for example a walk or sitting near a window.
- Be **active during the day**, but avoid very hard exercise right before bed.
- Keep the bedroom **quiet, dark, cool and comfortable**.
- Have a calm **wind-down hour** before bed. See [bedtime routine and sleep hygiene](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene).

i> Good sleep is about more than hours. Sleeping at regular times and waking up feeling refreshed matter too.

## Common mistakes

- Treating sleep as the first thing to cut when life is busy.
- "Catching up" with very long lie-ins at weekends, which can unsettle your body clock.
- Using alcohol to fall asleep. It may make you drowsy at first but tends to break up sleep later in the night.

## When to get professional advice

See a doctor if poor sleep lasts for weeks, affects your daily life, or if you snore loudly with pauses in breathing or feel very sleepy during the day. Read more in [insomnia and sleep problems](/lifestyle-guidance/sleep/insomnia-and-sleep-problems).

## Questions people ask

### Is it bad to wake up during the night?

Short wake-ups between sleep cycles are normal. It becomes a concern if you often lie awake for a long time and feel tired the next day.

### Can I train myself to need less sleep?

No reliable evidence shows that you can. You may get used to feeling tired, but your body and brain still miss out.

### Do dreams mean I slept badly?

No. Dreaming is a normal part of REM sleep. Remembering a dream usually just means you woke up during or soon after REM sleep.`,
    references: refs(R.nhlbiStages, R.cdcSleep, R.hdSleep, R.nhlbiHabits),
    related: ["how-much-sleep-by-age", "bedtime-routine-and-sleep-hygiene", "how-lifestyle-affects-the-body"],
  },
  {
    slug: "how-much-sleep-by-age",
    category: "ls-sleep",
    sort: 2,
    title: "How much sleep do you need at each age?",
    summary: "Official sleep ranges for babies, children, teenagers, adults and older adults from the US CDC and Australian Government guidelines, with tips on making sleep fit your life.",
    seoTitle: "How Much Sleep by Age: Official Recommendations",
    seoDescription: "Recommended hours of sleep for babies, children, teens, adults and older adults from the US CDC and Australian guidelines, and why needs vary.",
    facts: `School-age children (6–12): 9–12 hours (CDC)
Teenagers (13–17): 8–10 hours (CDC)
Adults (18–60): 7 or more hours (CDC)
Older adults (65+): 7–8 hours (CDC; Australian guidelines)`,
    body: `How much sleep you need changes across your life. Babies sleep most of the day, teenagers need more than adults, and older adults often sleep more lightly. The ranges below come from official public health sources. They are guides: each person is a little different.

## What it is

Recommended sleep ranges are the amounts experts found are linked with the best health for most people of that age. The US Centers for Disease Control and Prevention (CDC) gives these ranges for each 24 hours. For babies and young children they **include naps**.

- **Newborns (0–3 months):** 14–17 hours
- **Infants (4–12 months):** 12–16 hours, including naps
- **Toddlers (1–2 years):** 11–14 hours, including naps
- **Preschool children (3–5 years):** 10–13 hours, including naps
- **School-age children (6–12 years):** 9–12 hours
- **Teenagers (13–17 years):** 8–10 hours
- **Adults (18–60 years):** 7 or more hours
- **Adults (61–64 years):** 7–9 hours
- **Adults (65 years and older):** 7–8 hours

The **Australian Government's 24-hour movement guidelines** give similar advice: 9–11 hours of uninterrupted sleep for children aged 5–13 years, 8–10 hours for young people aged 14–17 years, and 7–8 hours of good-quality sleep for adults aged 65 and over, with consistent bed and wake-up times. The World Health Organization (WHO) gives similar ranges for children under 5. Australia's Sleep Health Foundation says most adults need between 7 and 9 hours a night.

i> Newborn sleep is very varied. Some babies sleep more and some less than the range, and that can be normal. If you are worried about your baby's sleep or feeding, talk to your child health nurse or doctor.

## Why it matters

[evidence:strong] Official guidelines from the CDC, WHO and the Australian Government agree that getting the recommended amount of sleep for your age supports health, learning and mood.

Children and teenagers need more sleep because their bodies and brains are still growing. Teenagers' body clocks naturally shift later, so early school starts can make it hard for them to get enough.

## How it affects your body

When you regularly sleep less than your age range, you may build up a "sleep debt". Signs include needing an alarm to drag yourself out of bed every day, dozing off in the afternoon or in front of the TV, and finding it hard to concentrate.

## Everyday habits that help

1. **Work backwards from your wake-up time.** If you must be up at 6.30 am and you are an adult, aim to be asleep by around 11 pm or earlier.
2. **Keep the same times every day,** including weekends, as much as you can.
3. **Protect children's bedtimes** with a calm routine, and keep screens out of the bedroom.
4. **Older adults:** sleep may become lighter with age, but feeling very sleepy in the day is not "just ageing" and is worth checking with a doctor.

## Common mistakes

- Thinking you are "fine on 5 hours" because you are used to it.
- Counting time in bed rather than time actually asleep.
- Letting teenagers stay up very late on weekends and then struggle on Monday.

## When to get professional advice

Talk to a doctor if you regularly cannot get enough sleep even with good habits, if you wake up unrefreshed after a full night, or if you or your child snores loudly with pauses in breathing. See [insomnia and sleep problems](/lifestyle-guidance/sleep/insomnia-and-sleep-problems).

## Questions people ask

### Do naps count towards adult sleep?

For babies and young children, the ranges include naps. For adults, a short nap can help, but long or late naps can make night sleep harder.

### Is sleeping more than the range harmful?

Occasionally sleeping longer, for example when you are unwell, is normal. If you regularly need much more sleep than usual and still feel tired, see a doctor.

### Why do different sources give slightly different numbers?

Expert groups review the evidence in slightly different ways and use different age bands. The ranges overlap closely, so either is a good guide.`,
    references: refs(R.cdcSleep, R.au5to17, R.au65, R.whoUnder5, R.shfHowMuch),
    related: ["why-sleep-matters", "bedtime-routine-and-sleep-hygiene", "lifestyle-for-children", "lifestyle-for-teenagers"],
  },
  {
    slug: "bedtime-routine-and-sleep-hygiene",
    category: "ls-sleep",
    sort: 3,
    title: "Bedtime routine and sleep hygiene",
    summary: "Simple daytime and evening habits that make good sleep more likely, with a sleep-habit checklist and a sleep diary to help you spot patterns.",
    seoTitle: "Bedtime Routine and Sleep Hygiene: A Practical Guide",
    seoDescription: "Everyday sleep habits that help: regular times, daylight, a calm wind-down, a sleep-friendly bedroom, plus a sleep-habit checklist and sleep diary.",
    body: `"Sleep hygiene" simply means the daily habits and surroundings that help you sleep well. Small changes, kept up for a few weeks, often make a real difference. This page gives a practical routine you can adapt to your home, work and family.

## What it is

Good sleep hygiene covers three things:

- **Timing** – going to bed and getting up at regular times.
- **Daytime habits** – daylight, activity, caffeine, meals and naps.
- **Your bedroom and wind-down** – a calm, dark, comfortable space and a relaxing hour before bed.

## Why it matters

[evidence:moderate] Healthy sleep habits are recommended by health services such as healthdirect Australia, the NHS and the US NIH as a first step for better sleep, although habits alone may not be enough for long-term insomnia.

## How it affects your body

Your body clock likes routine. Regular wake-up times, morning light and a calm evening help your brain release melatonin, the hormone that signals "time to sleep", at the right time.

## Everyday habits that help

### During the day

- Get up at the **same time every day**, even after a poor night.
- Spend time in **daylight**, especially in the morning.
- Be **physically active** most days, finishing hard exercise a few hours before bed.
- Keep naps **short and early** (if you nap at all).

### In the evening

- Have your **evening meal** a few hours before bed; a light snack is fine.
- Limit **caffeine** later in the day, and avoid alcohol and smoking before bed. See [caffeine, screens and sleep](/lifestyle-guidance/sleep/caffeine-screens-and-sleep).
- Start a **wind-down hour**: dim the lights, put work away and do something calm, such as reading, gentle stretching, prayer or a warm shower.
- Put **phones and tablets away**, ideally outside the bedroom.

### Your bedroom

- Keep it **dark, quiet, cool and comfortable**. Curtains, an eye mask or earplugs can help.
- Use the bed for **sleep and intimacy only**, not for work or scrolling.
- If you cannot sleep after what feels like about 20 minutes, **get up**, do something quiet in dim light, and return when sleepy.

## Sleep-habit checklist

Tick the habits you already do, then choose one or two more to try this week:

- I wake up at about the same time every day.
- I get some daylight in the morning.
- I am active for part of most days.
- I have no caffeine after early afternoon.
- I avoid alcohol and smoking in the evening.
- I eat my evening meal a few hours before bed.
- I have a wind-down routine for the last hour.
- My bedroom is dark, quiet, cool and comfortable.
- My phone is away from my bed at night.
- I get up if I cannot sleep, rather than lying awake and worrying.

You can also use the [daily healthy-habits checklist](/lifestyle-guidance/tools):

[[tool:checklist]]

i> Keep a **sleep diary** for two weeks: note when you went to bed, roughly when you fell asleep, wake-ups, when you got up, caffeine, alcohol, naps and how you felt. A sleep diary is available on the [Lifestyle Guidance tools page](/lifestyle-guidance/tools), and it is very useful to show a doctor.

## Common mistakes

- Changing everything at once and giving up after a few nights. Pick one or two changes and keep them for at least two weeks.
- Lying in bed for hours trying hard to sleep. Effort makes sleep harder.
- Checking the clock again and again during the night.
- Sleeping in for hours after a bad night, which makes the next night harder.

## When to get professional advice

If you have tried good habits for a few weeks and still sleep poorly, or poor sleep affects your work, mood or safety, talk to a doctor. Long-lasting insomnia has effective treatments. See [insomnia and sleep problems](/lifestyle-guidance/sleep/insomnia-and-sleep-problems).

## Questions people ask

### What about shift work?

Shift workers can still use these ideas: a dark, quiet room, a regular pre-sleep routine and careful caffeine timing. See [shift work and health](/lifestyle-guidance/special-topics/shift-work-and-health).

### Does a warm drink help?

A warm, caffeine-free drink such as warm milk can be a comforting part of a routine. Avoid large drinks just before bed if they wake you to pass urine.

### Should my children have a routine too?

Yes. A calm, predictable bedtime routine (bath, teeth, story, lights out) helps children settle.`,
    references: refs(R.hdSleep, R.nhlbiHabits, R.nhsSleepEmm, R.nhsInsomnia),
    related: ["why-sleep-matters", "caffeine-screens-and-sleep", "healthy-evening-routine", "insomnia-and-sleep-problems"],
  },
  {
    slug: "caffeine-screens-and-sleep",
    category: "ls-sleep",
    sort: 4,
    title: "Caffeine, screens and sleep",
    summary: "How tea, coffee, cola, energy drinks and evening screen use can affect sleep, and simple ways to enjoy them without losing rest.",
    seoTitle: "Caffeine, Screens and Sleep: What Helps",
    seoDescription: "How caffeine in tea, coffee and energy drinks and evening screen use affect sleep, and practical tips for timing caffeine and winding down without screens.",
    facts: `Caffeine sources: tea, coffee, cola and soft drinks, energy drinks, chocolate, some medicines
Effects: usually last several hours; caffeine can stay in your system much longer
Screens: interactive use (games, messaging) is more stimulating than passive use`,
    body: `Many of us start the day with chai or coffee and end it with a phone in hand. Both caffeine and screens can affect sleep, but you do not have to give them up. Timing and habits matter most.

## What it is

**Caffeine** is a natural stimulant found in coffee, tea (including chai and green tea), cola and some other soft drinks, energy drinks, chocolate and some medicines. It blocks a brain chemical that builds up during the day and makes you sleepy.

**Screens** include phones, tablets, computers, gaming consoles and TV. They can affect sleep through bright light, through stimulating content, and simply by keeping you up later than you planned.

## Why it matters

[evidence:moderate] Australia's Sleep Health Foundation explains that caffeine's effects usually last several hours and it may stay in your system for up to 24 hours, so caffeine later in the day can make it harder to fall asleep and sleep deeply.

[evidence:moderate] Evening technology use can delay bedtime, and bright screens used for long periods in the evening may shift the body clock later. People differ, and teenagers may be more affected.

## How it affects your body

- **Caffeine** can make it take longer to fall asleep, reduce deep sleep and cause more wake-ups, even if you do not notice it.
- **Bright light at night** tells your brain it is still daytime and can delay melatonin, the "sleep signal".
- **Interactive screen use** (gaming, messaging, social media) keeps your mind alert. Passive use (an e-reader or calm TV) is usually less stimulating.
- **Notifications** at night can wake you or tempt you to check your phone.

## Everyday habits that help

### Caffeine

- Have caffeinated drinks **earlier in the day**. Sleep experts suggest stopping several hours before bed, and some suggest no caffeine after lunch if you have sleep problems.
- Swap evening chai or coffee for **caffeine-free options**: herbal teas, warm milk, or plain water.
- Remember hidden sources: **cola, energy drinks and chocolate**.
- Be careful with **energy drinks**, which can contain a lot of caffeine and sugar. They are not recommended for children.

### Screens

- Set a **"screens off" time** before bed and charge your phone outside the bedroom.
- Use **night mode** and dim the screen in the evening.
- Swap **interactive** use for **calm, passive** activities closer to bedtime, such as reading a paper book.
- Turn off **non-urgent notifications** overnight.
- For children, keep devices out of bedrooms and use screens earlier in the evening.

!> Do not rely on caffeine to keep you awake while driving when you are very tired. The safest choice is to stop and rest. Drowsy driving is dangerous.

## Common mistakes

- Thinking caffeine does not affect you because you can still fall asleep. It may still reduce sleep quality.
- Drinking strong tea or coffee late to get through an evening of work.
- "Just one more video" in bed, which often becomes an hour.

## When to get professional advice

If you depend on large amounts of caffeine to get through each day, or you feel very sleepy despite enough time in bed, talk to a doctor. Daytime sleepiness can be a sign of a sleep problem that needs checking. If you take medicines, ask your pharmacist whether any contain caffeine.

## Questions people ask

### Is decaf coffee okay at night?

Decaf contains only small amounts of caffeine, so it is usually a better evening choice than regular coffee. Very sensitive people may still notice an effect.

### Does green tea have caffeine?

Yes. Green tea and black tea both contain caffeine, usually less than coffee. Most herbal teas do not.

### Are blue-light glasses needed?

They are not essential. Dimming screens, using night mode and putting devices away earlier are simple first steps. See also [healthy digital habits](/lifestyle-guidance/mental-wellness/healthy-digital-habits).`,
    references: refs(R.shfCaffeine, R.shfTech, R.hdCaffeine, R.nhlbiHabits),
    related: ["bedtime-routine-and-sleep-hygiene", "healthy-digital-habits", "healthy-screen-habits", "healthy-snacks-and-drinks"],
  },
  {
    slug: "insomnia-and-sleep-problems",
    category: "ls-sleep",
    sort: 5,
    title: "Insomnia and sleep problems",
    summary: "What insomnia is, common causes of poor sleep, the warning signs of other sleep problems such as sleep apnoea, and why talking therapy for insomnia (CBT-I) is usually the first treatment professionals recommend.",
    seoTitle: "Insomnia and Sleep Problems: When to Get Help",
    seoDescription: "Common causes of poor sleep, signs that need a doctor such as snoring with breathing pauses, and why CBT for insomnia is usually the first treatment.",
    body: `Almost everyone has a bad night now and then. When poor sleep goes on for weeks and starts to affect your day, it is worth getting help. This page explains common sleep problems in general terms. It cannot tell you what is causing your sleep difficulties; only a health professional who assesses you can do that.

## What it is

**Insomnia** means regularly having trouble getting to sleep, staying asleep, or waking too early and not getting back to sleep, so that you feel tired, irritable or find it hard to concentrate during the day. It can be short-term (for example during a stressful time) or long-term.

Other sleep problems include:

- **Obstructive sleep apnoea** – the throat narrows or closes during sleep, causing loud snoring, pauses in breathing, gasping or choking, and daytime sleepiness.
- **Restless legs** – an uncomfortable urge to move the legs in the evening or at night.
- **Body clock problems** – for example with shift work or jet lag.

## Why it matters

Ongoing poor sleep affects mood, work, relationships and safety. Some sleep problems, such as untreated sleep apnoea, are linked with other health problems and with road accidents.

E> If you are so sleepy that you nod off while driving or at work, stop driving and see a doctor soon. If someone stops breathing and does not restart, or cannot be woken, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## How it affects your body

Common contributors to poor sleep include:

- stress, worry, low mood or anxiety
- irregular sleep times, shift work or long naps
- caffeine, alcohol, nicotine or heavy late meals
- pain, needing to pass urine at night, breathing problems or other health conditions
- some medicines
- a noisy, bright or uncomfortable bedroom

## Everyday habits that help

Start with the habits in [bedtime routine and sleep hygiene](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene), and keep a **sleep diary** for two weeks using the [Lifestyle Guidance tools](/lifestyle-guidance/tools). Bring it to your appointment. Relaxation can help too: see [relaxation and breathing techniques](/lifestyle-guidance/mental-wellness/relaxation-and-breathing-techniques).

## How professionals treat insomnia

[evidence:strong] Cognitive behavioural therapy for insomnia (**CBT-I**) is usually the first treatment health professionals recommend for long-term insomnia. healthdirect Australia describes CBT as usually the first type of treatment to try, and notes that sleeping pills are less effective than CBT and are not a cure.

CBT-I is a structured talking and behaviour programme, delivered by a psychologist or trained clinician, in a group, or through approved online programmes. It works on the thoughts and habits that keep insomnia going.

!> **Sleeping pills should only be used through a doctor.** Do not take someone else's sleeping tablets or buy them without a prescription. Doctors usually prescribe them only for a short time when insomnia is severe, because they can cause side effects and dependence, and sometimes make sleep worse when taken regularly. Do not stop or change a prescribed sleep medicine without talking to your doctor.

[evidence:limited] Many "sleep" products, herbal mixtures and gadgets are sold with big claims. Evidence for most is limited. Ask a doctor or pharmacist before trying any, especially if you take other medicines.

## Common mistakes

- Waiting years before asking for help.
- Assuming loud snoring is harmless or "just funny".
- Using alcohol as a sleep aid.
- Taking over-the-counter sleep aids every night without medical advice.

## When to get professional advice

See a doctor if:

- poor sleep has lasted several weeks, or months, and good habits have not helped
- it is affecting your mood, work, study or relationships
- you snore loudly and someone has noticed **pauses in your breathing**, gasping or choking
- you feel **very sleepy during the day**, especially while driving
- you have strong urges to move your legs at night
- low mood or worry is keeping you awake (see [when to seek mental health support](/lifestyle-guidance/mental-wellness/when-to-seek-mental-health-support))

Your doctor may refer you to a sleep specialist, a psychologist or for a sleep study.

## Questions people ask

### Can I do CBT-I online?

Some approved online CBT-I programmes exist. Ask your doctor which ones are suitable and available where you live.

### Is snoring always sleep apnoea?

No. Many people snore without sleep apnoea. Snoring with breathing pauses, gasping or heavy daytime sleepiness should be checked by a doctor.

### Will I need tablets forever?

Most people with insomnia are helped by CBT-I and habit changes. If a doctor prescribes medicine, it is usually short-term and reviewed regularly.`,
    references: refs(R.hdInsomnia, R.nhsInsomnia, R.hdOsa, R.nhsApnoea, R.cdcSleep),
    related: ["bedtime-routine-and-sleep-hygiene", "why-sleep-matters", "managing-everyday-stress", "when-to-seek-mental-health-support"],
  },
  // ------------------------------------------------------------------ Mental wellness
  {
    slug: "understanding-mental-wellbeing",
    category: "ls-mental-wellness",
    sort: 1,
    title: "Understanding mental wellbeing",
    summary: "What mental wellbeing means, why it matters as much as physical health, and five everyday steps that support it, with information on where to get help.",
    seoTitle: "Understanding Mental Wellbeing: Everyday Steps",
    seoDescription: "What mental wellbeing is, how it links with physical health, and simple everyday steps such as connecting, moving, learning, giving and noticing.",
    body: `E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now: 112 in India, 000 in Australia. In India you can call Tele MANAS, the free government mental health helpline, on 14416. In Australia you can call Lifeline on 13 11 14, 24 hours a day.

[[find-help]]

Mental wellbeing is not about feeling happy all the time. It is about being able to cope with the normal ups and downs of life, enjoy things, have good relationships and feel that your life has meaning. Everyone has mental health, just as everyone has physical health.

## What it is

The World Health Organization (WHO) describes mental health as a state of wellbeing that helps people cope with the stresses of life, realise their abilities, learn and work well, and contribute to their community. It is more than the absence of a mental health condition.

Mental wellbeing can change from day to day and across life. Stress, loss, money worries, illness, loneliness or big life changes can affect anyone.

## Why it matters

[evidence:strong] WHO describes mental health as an essential part of overall health and wellbeing, and notes that many factors – personal, social and environmental – affect it.

Good mental wellbeing helps you sleep, look after your body, manage long-term health conditions, work or study, and care for others.

## How it affects your body

Mind and body are closely linked. Ongoing stress or low mood can affect sleep, appetite, energy, digestion and pain. In turn, poor sleep, inactivity, heavy alcohol use and long-term illness can affect mood.

## Everyday habits that help

The NHS suggests **five steps to mental wellbeing**:

1. **Connect with other people** – family, friends, neighbours, your religious or community group.
2. **Be physically active** – a walk, yoga, dancing, playing with children. See [walking for health](/lifestyle-guidance/exercise/walking-for-health).
3. **Learn new skills** – cooking a new dish, a hobby, a language.
4. **Give to others** – a kind word, helping a neighbour, volunteering, seva.
5. **Pay attention to the present moment** – also called mindfulness. See [mindfulness and meditation](/lifestyle-guidance/mental-wellness/mindfulness-and-meditation).

Other helpful habits:

- regular sleep (see [why sleep matters](/lifestyle-guidance/sleep/why-sleep-matters))
- regular meals with plenty of vegetables, fruit, dal, whole grains and other varied foods
- limiting alcohol and avoiding tobacco and drugs
- taking breaks from news and social media
- time outdoors and in nature

[evidence:moderate] Being physically active is linked with better mood and lower risk of depression, according to WHO.

i> Looking after your mental wellbeing does not mean you will never struggle. It means you have more support and skills to lean on when you do.

## Common mistakes

- Thinking you must "be strong" and cope alone.
- Waiting for a crisis before taking care of your mental health.
- Comparing your life with what others post online.
- Believing that mental health problems are a weakness. They are common health issues, and help works.

## When to get professional advice

Talk to a doctor, counsellor or psychologist if you feel low, worried, numb or irritable most days for two weeks or more, if you are struggling with daily life, or if you are using alcohol or other substances to cope. See [when to seek mental health support](/lifestyle-guidance/mental-wellness/when-to-seek-mental-health-support).

## Questions people ask

### Is mental wellbeing the same as mental illness?

No. Mental wellbeing is about how you feel and cope day to day. A person can live with a mental health condition and still have good wellbeing with the right support, and a person without a condition can have low wellbeing at times.

### Can lifestyle alone fix mental health problems?

Healthy habits support mental wellbeing, but they are not a replacement for professional care when it is needed.

### How can I support a family member?

Listen without judging, let them know you care, and encourage them to talk to a health professional. Offer to go with them.`,
    references: refs(R.whoMh, R.nhsFiveSteps, R.whoActivity, R.teleManas, R.hdHelplines),
    related: ["managing-everyday-stress", "social-connection-and-relationships", "physical-mental-and-social-wellbeing", "when-to-seek-mental-health-support"],
  },
  {
    slug: "managing-everyday-stress",
    category: "ls-mental-wellness",
    sort: 2,
    title: "Managing everyday stress",
    summary: "What stress is, how it shows up in your body and mind, and practical ways to manage everyday pressure at home, work and study, plus when to seek support.",
    seoTitle: "Managing Everyday Stress: Practical Tips",
    seoDescription: "How stress affects your body and mind, practical ways to manage everyday pressure, and signs that it is time to talk to a health professional.",
    body: `E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now: 112 in India, 000 in Australia. In India you can call Tele MANAS, the free government mental health helpline, on 14416. In Australia you can call Lifeline on 13 11 14, 24 hours a day.

[[find-help]]

Exams, deadlines, family responsibilities, money worries, traffic, caring for children or parents – stress is part of everyday life. A little stress can help you focus. Too much, for too long, can wear you down. The good news is that there are simple, practical ways to manage it.

## What it is

The World Health Organization describes stress as a state of worry or mental tension caused by a difficult situation. It is a natural human response that prompts us to deal with challenges and threats. Everyone feels stress to some degree; how we respond makes a big difference to our wellbeing.

## Why it matters

Short-term stress usually passes. Long-term stress that is not managed can affect sleep, mood, relationships, work and physical health, and can make existing health problems harder to manage.

## How it affects your body

When you feel under pressure, your body releases stress hormones that prepare you for action. You might notice:

- a fast heartbeat, tight muscles, headaches or an upset stomach
- trouble sleeping, or feeling tired all the time
- irritability, worry, racing thoughts or difficulty concentrating
- eating more or less than usual (see [emotional eating and stress](/lifestyle-guidance/weight-management/emotional-eating-and-stress))
- relying more on tea, coffee, sugar, alcohol or cigarettes

## Everyday habits that help

[evidence:moderate] Public health services such as the NHS and WHO recommend everyday self-help steps – being active, connecting with others, slowing your breathing, and taking control of what you can – for managing everyday stress.

1. **Name what is stressing you.** Write it down. Separate what you can change from what you cannot.
2. **Take one small step** on something you can change, such as making a plan or asking for help.
3. **Move your body.** A brisk walk, yoga or cycling can ease tension.
4. **Slow your breathing** for a few minutes. Try the timer in [relaxation and breathing techniques](/lifestyle-guidance/mental-wellness/relaxation-and-breathing-techniques).
5. **Talk to someone** you trust. Sharing a worry often makes it feel smaller.
6. **Protect your sleep** with a regular routine.
7. **Plan your day** with realistic to-do lists and short breaks.
8. **Make time for things you enjoy** – music, prayer, gardening, cooking, time with family.
9. **Limit news and social media** if they make you feel worse.

WHO's free guide *Doing What Matters in Times of Stress* teaches simple skills such as "grounding" (noticing your surroundings and your body) and "unhooking" from difficult thoughts.

i> Stress is not a sign of weakness. It is a signal that something needs attention or support.

## Common mistakes

- Trying to push through for months without rest.
- Using alcohol, tobacco or other drugs to cope. These can make stress worse over time.
- Cutting out the activities and people that help you recharge.
- Thinking you have to solve everything at once.

## When to get professional advice

Talk to a doctor or counsellor if stress:

- lasts for weeks and is not getting better
- affects your sleep, appetite, work or relationships
- comes with panic attacks, constant worry or low mood
- leads you to use alcohol or other substances to cope

See [when to seek mental health support](/lifestyle-guidance/mental-wellness/when-to-seek-mental-health-support).

## Questions people ask

### Is all stress bad?

No. Short bursts of stress can help you rise to a challenge. The problem is stress that is too intense or goes on too long without relief.

### What is burnout?

"Burnout" is often used to describe exhaustion and loss of motivation from ongoing work stress. If you feel this way, talk to your doctor and, if possible, your manager about support.

### Can stress cause physical symptoms?

Yes, stress can cause headaches, muscle tension, stomach upsets and sleep problems. Physical symptoms should still be checked by a doctor so nothing else is missed.`,
    references: refs(R.whoStress, R.whoDoingWhatMatters, R.nhsStress, R.nhsStressTips, R.hdStress),
    related: ["relaxation-and-breathing-techniques", "emotional-eating-and-stress", "understanding-anxiety", "workplace-wellness"],
  },
  {
    slug: "mindfulness-and-meditation",
    category: "ls-mental-wellness",
    sort: 3,
    title: "Mindfulness and meditation",
    summary: "What mindfulness and meditation are, what research says they can and cannot do, and simple ways to start, including short everyday practices.",
    seoTitle: "Mindfulness and Meditation: A Beginner's Guide",
    seoDescription: "What mindfulness and meditation are, what the evidence says about stress, anxiety and low mood, and simple ways to begin a short daily practice.",
    body: `E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now: 112 in India, 000 in Australia. In India you can call Tele MANAS, the free government mental health helpline, on 14416. In Australia you can call Lifeline on 13 11 14, 24 hours a day.

[[find-help]]

Meditation has deep roots in Indian traditions, and today mindfulness is also taught in clinics, schools and workplaces around the world. Both are about training your attention. You do not need special clothes, equipment or hours of free time to begin.

## What it is

**Mindfulness** means paying attention to the present moment – your thoughts, feelings, body and surroundings – with curiosity and without judging. You can practise it while sitting quietly, walking, eating or washing dishes.

**Meditation** is a broader word for practices that train attention and awareness, for example focusing on the breath, a word or sound, or a feeling of kindness. Mindfulness meditation is one type.

## Why it matters

[evidence:moderate] The NHS says studies show mindfulness can help with stress, anxiety and depression, and mindfulness-based therapies are recommended by the UK's National Institute for Health and Care Excellence (NICE) as a treatment option for less severe depression.

[evidence:moderate] The US National Center for Complementary and Integrative Health reports that meditation and mindfulness practices may help with anxiety, depression, stress and sleep, although results vary between studies.

S> Mindfulness is a helpful tool, not a cure. It works best as part of a wider plan that may include sleep, activity, social support and, when needed, professional care.

## How it affects your body

Regular practice may help you notice early signs of stress (tight shoulders, shallow breathing, racing thoughts) and respond more calmly. Many people find it helps them fall asleep, focus and feel less overwhelmed.

## Everyday habits that help

### A 5-minute starter practice

1. Sit comfortably with your back supported. Close your eyes or look softly at the floor.
2. Notice the feeling of your breath coming in and going out.
3. When your mind wanders – and it will – gently notice where it went, then bring your attention back to the breath.
4. After a few minutes, notice the sounds around you and your body on the chair, then open your eyes.

### Informal mindfulness

- **Mindful eating:** have the first few bites of a meal slowly, noticing taste, smell and texture.
- **Mindful walking:** feel each step and notice what you see and hear.
- **Pause before your phone:** take three slow breaths before opening an app.

Start with a few minutes a day. Guided recordings or a local class can help. You can also combine mindfulness with slow breathing – see [relaxation and breathing techniques](/lifestyle-guidance/mental-wellness/relaxation-and-breathing-techniques).

## Common mistakes

- Expecting your mind to go blank. Noticing that your mind has wandered and coming back **is** the practice.
- Practising only when very stressed. Short daily practice builds the skill.
- Pushing through if it makes you feel worse. Some people find mindfulness unhelpful or upsetting, especially after trauma.

## When to get professional advice

If meditation brings up distressing memories or feelings, stop and talk to a health professional. If you live with a mental health condition, ask your doctor or psychologist whether mindfulness is suitable for you. Mindfulness should not replace treatment you have been advised to have.

## Questions people ask

### Is meditation religious?

Meditation comes from many spiritual traditions, but mindfulness as taught in health settings is usually non-religious. You can practise in a way that fits your beliefs.

### How long before I notice a difference?

Some people feel calmer after a single session. Benefits in studies usually come from regular practice over several weeks.

### Is yoga the same as meditation?

Yoga combines postures, breathing and often meditation. It can be a good way to build mindful awareness through movement.`,
    references: refs(R.nhsMindfulness, R.nccihMeditation, R.hdMindfulness, R.nhsFiveSteps),
    related: ["relaxation-and-breathing-techniques", "managing-everyday-stress", "understanding-anxiety"],
  },
  {
    slug: "relaxation-and-breathing-techniques",
    category: "ls-mental-wellness",
    sort: 4,
    title: "Relaxation and breathing techniques",
    summary: "Simple slow-breathing and relaxation techniques you can use at home, work or before sleep, with a guided breathing timer and safety tips.",
    seoTitle: "Relaxation and Breathing Techniques for Stress",
    seoDescription: "Easy slow-breathing and relaxation techniques, including a guided breathing timer and progressive muscle relaxation, to help ease everyday stress.",
    body: `E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now: 112 in India, 000 in Australia. In India you can call Tele MANAS, the free government mental health helpline, on 14416. In Australia you can call Lifeline on 13 11 14, 24 hours a day.

[[find-help]]

When you feel stressed, your breathing often becomes fast and shallow. Slowing it down on purpose is one of the simplest ways to help your body calm down. Relaxation techniques are free, need no equipment and can be used almost anywhere.

## What it is

Relaxation techniques are practices that help your body move out of "alert" mode and into a calmer state. Common ones include:

- **Slow, deep breathing** (sometimes called belly breathing)
- **Progressive muscle relaxation** – tensing and relaxing muscle groups one by one
- **Guided imagery** – picturing a calm, safe place
- **Gentle movement** such as stretching, yoga or tai chi

## Why it matters

[evidence:moderate] The NHS and healthdirect Australia recommend breathing exercises and relaxation techniques as practical self-help for stress and anxious feelings.

They do not take away the cause of stress, but they can make it easier to think clearly and cope.

## How it affects your body

Slow breathing can help slow the heart rate and ease muscle tension. Many people notice their shoulders drop and their thoughts slow a little after a few minutes.

## Everyday habits that help

### Slow breathing

Try the guided breathing timer below. Breathe in gently through your nose, letting your belly rise, and breathe out slowly through your mouth or nose. Do not force your breath.

[[tool:breathing]]

1. Sit or lie comfortably, feet flat on the floor if sitting.
2. Breathe in gently through your nose, counting slowly to about four, if comfortable.
3. Breathe out slowly, a little longer than the in-breath if comfortable.
4. Keep going for 3 to 5 minutes.

### Progressive muscle relaxation

1. Lie down or sit comfortably.
2. Starting with your feet, tense the muscles gently for about five seconds, then relax and notice the difference.
3. Move slowly up the body: legs, stomach, hands, arms, shoulders, face.
4. Finish with a few slow breaths.

### Quick resets during the day

- Three slow breaths before a meeting, exam or difficult phone call.
- A short walk outside at lunch.
- Rolling your shoulders and stretching your neck gently. See [neck mobility exercise](/physiotherapy/exercises/neck-mobility-exercise).

i> Practise when you are fairly calm, not only when stressed. Then the skill is easier to use when you really need it.

## Common mistakes

- Breathing too deeply or too fast, which can make you dizzy. Keep it gentle.
- Expecting instant results. It often takes regular practice.
- Holding your breath for long periods. This is not needed and can be unsafe for some people.

!> If slow breathing makes you feel dizzy, light-headed or more anxious, stop and breathe normally. If you have a heart or lung condition, or are pregnant, check with your doctor before trying breath-holding or strong breathing practices.

## When to get professional advice

If you often feel panicky, cannot calm down, or anxiety is getting in the way of daily life, talk to a doctor or psychologist. Chest pain, severe breathlessness or fainting need urgent medical help: call 112 in India, 000 in Australia, or your local emergency number.

## Questions people ask

### Is pranayama the same thing?

Pranayama is the breathing practice of yoga. Gentle forms are similar to slow breathing. Some forceful or breath-holding styles are not suitable for everyone, so learn them from a qualified teacher.

### Can breathing exercises help me sleep?

Many people find slow breathing or muscle relaxation in bed helps them settle. See [bedtime routine and sleep hygiene](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene).

### How often should I practise?

A few minutes once or twice a day is a good start.`,
    references: refs(R.nhsBreathing, R.hdRelax, R.nhsStressTips, R.whoDoingWhatMatters),
    related: ["managing-everyday-stress", "mindfulness-and-meditation", "understanding-anxiety", "bedtime-routine-and-sleep-hygiene"],
  },
  {
    slug: "social-connection-and-relationships",
    category: "ls-mental-wellness",
    sort: 5,
    title: "Social connection and relationships",
    summary: "Why feeling connected to other people matters for mental and physical health, how loneliness affects people of all ages, and small steps to build and keep relationships.",
    seoTitle: "Social Connection, Loneliness and Your Health",
    seoDescription: "Why social connection matters for health, how loneliness and isolation affect young and older people, and simple ways to build supportive relationships.",
    facts: `Loneliness worldwide: about 1 in 6 people (WHO, 2025)
Most affected: young people and people in low-income countries
Linked with: higher risk of stroke, heart disease, depression and early death`,
    body: `E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now: 112 in India, 000 in Australia. In India you can call Tele MANAS, the free government mental health helpline, on 14416. In Australia you can call Lifeline on 13 11 14, 24 hours a day.

[[find-help]]

People are social beings. Family meals, chatting with neighbours, praying together, sport, work friendships – these connections are not just pleasant extras. They are an important part of good health.

## What it is

**Social connection** means having relationships and contact with others that give you a sense of belonging and support. **Loneliness** is the painful feeling that your connections are not what you want them to be. **Social isolation** means having few contacts with others. You can feel lonely in a crowd, and someone who lives alone may not feel lonely.

## Why it matters

[evidence:strong] A 2025 WHO report found that loneliness affects about 1 in 6 people worldwide, and that loneliness and social isolation are linked with a higher risk of stroke, heart disease, diabetes, memory decline, depression, anxiety and early death.

WHO found loneliness is most common among young people, and that social isolation affects many older adults and adolescents.

## How it affects your body

Feeling disconnected can keep your body in a stressed state, disturb sleep and make it harder to keep up healthy habits. Supportive relationships can help you cope with stress, look after your health and recover from illness.

## Everyday habits that help

- **Make small contacts count.** Greet neighbours, chat with the shopkeeper, call a relative.
- **Check in on someone** – a friend, an older neighbour, a new colleague.
- **Put phones away during meals and conversations** so you can really listen.
- **Join a group** – a walking group, religious or community group, class, sports team or hobby club.
- **Volunteer.** Helping others builds connection and purpose.
- **Share meals.** Regular family meals can be a simple way to stay close (see [family meal planning](/lifestyle-guidance/meal-planning/family-meal-planning)).
- **Keep in touch across distance** with video calls if family live in another city or country.

### Healthy relationships

Healthy relationships feel respectful, safe and supportive. You can disagree and still be heard. If a relationship involves fear, control, threats or violence, that is not your fault, and help is available.

!> If you are in danger from someone you live with, call 112 in India, 000 in Australia, or your local emergency number.

## Common mistakes

- Waiting for others to make the first move.
- Thinking you are the only one who feels lonely. It is very common.
- Replacing all face-to-face contact with social media.
- Pulling away from people when you feel low, which can make low mood worse.

## When to get professional advice

If loneliness has lasted a long time, makes you feel hopeless or affects your sleep and appetite, talk to a doctor or counsellor. They can also help you find local groups and services. See [when to seek mental health support](/lifestyle-guidance/mental-wellness/when-to-seek-mental-health-support).

## Questions people ask

### I moved to a new city or country. How do I meet people?

Try community or cultural associations, places of worship, sports clubs, classes or volunteering. Saying yes to small invitations helps.

### How can I help an older relative who lives alone?

Regular calls or visits, helping them join local activities, and making sure they can get to shops and appointments can all help.

### Is online contact good or bad?

It can help, especially when you live far away. Balance it with in-person contact when you can. See [healthy digital habits](/lifestyle-guidance/mental-wellness/healthy-digital-habits).`,
    references: refs(R.whoSocial, R.nhsEmmLoneliness, R.nhsFiveSteps, R.whoOlderMh),
    related: ["understanding-mental-wellbeing", "healthy-digital-habits", "physical-mental-and-social-wellbeing", "lifestyle-for-seniors"],
  },
  {
    slug: "healthy-digital-habits",
    category: "ls-mental-wellness",
    sort: 6,
    title: "Healthy digital habits",
    summary: "How phones, social media and screens can affect mood, sleep and focus, and practical ways for adults, teenagers and families to use technology in a healthier way.",
    seoTitle: "Healthy Digital Habits for Mood, Sleep and Focus",
    seoDescription: "How phones, social media and screens can affect mood, sleep and focus, and practical habits for adults and families to use technology in a healthier way.",
    body: `E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now: 112 in India, 000 in Australia. In India you can call Tele MANAS, the free government mental health helpline, on 14416. In Australia you can call Lifeline on 13 11 14, 24 hours a day.

[[find-help]]

Phones and the internet help us learn, work, stay in touch with family and find support. They can also eat into sleep, time with people and our sense of calm. Healthy digital habits are about making technology work for you, not the other way round.

## What it is

Healthy digital habits means choosing **when, where and how** you use screens and online services so they support your wellbeing. It includes social media, messaging, gaming, news, streaming and work email.

## Why it matters

[evidence:moderate] Australia's Sleep Health Foundation reports that evening technology use can delay bedtime and interfere with sleep, and that interactive activities like gaming and messaging are more stimulating than passive ones.

[evidence:limited] Research on social media and mental health is mixed. It can help people feel connected, but heavy use, comparison with others, cyberbullying and late-night scrolling are linked with poorer mood and sleep in some people, especially young people.

Official guidelines also set limits for children. The Australian Government recommends no more than 2 hours a day of sedentary recreational screen time for children and young people aged 5–17 (not counting schoolwork), and WHO advises no sedentary screen time for children under 2 and no more than 1 hour a day for 2–4-year-olds.

## How it affects your body

Long screen sessions can mean long periods of sitting, eye strain, neck and shoulder tension, poorer sleep and less time being active. Constant notifications can make it harder to concentrate.

## Everyday habits that help

- **Turn off non-urgent notifications.** Check messages at set times.
- **Create phone-free zones:** the dinner table and the bedroom.
- **Set a screens-off time** before bed. See [caffeine, screens and sleep](/lifestyle-guidance/sleep/caffeine-screens-and-sleep).
- **Notice how apps make you feel.** Unfollow or mute accounts that leave you anxious or comparing yourself.
- **Use built-in screen-time tools** to see your usage and set limits.
- **Break up screen time** with movement: stand, stretch or walk every 30–60 minutes. See [reducing sitting time](/lifestyle-guidance/healthy-habits/reducing-sitting-time).
- **Be kind online** and report bullying or abuse.
- **Choose trusted health information** from official sources rather than viral posts.

### For families

- Agree on family screen rules together.
- Keep devices out of children's bedrooms at night.
- Model the habits you want your children to have.
- Talk openly about online safety and what to do if something upsetting happens.

i> You do not need a "digital detox" to see benefits. Small, consistent changes, such as no phones at meals, often help most.

## Common mistakes

- Checking the phone first thing in the morning and last thing at night.
- Scrolling news or social media when already anxious.
- Using screens to avoid difficult feelings for long periods.
- Strict bans without explanation for teenagers, which can lead to secret use.

## When to get professional advice

Seek help if screen use is affecting sleep, school, work or relationships and you cannot cut down, if gaming or gambling feels out of control, or if online bullying or harassment is causing distress. A doctor, school counsellor or psychologist can help.

## Questions people ask

### How much screen time is too much for adults?

There is no single official limit for adults. A good test is whether your screen use is taking time away from sleep, movement, work or people you care about.

### Is all screen time bad for children?

No. Video calls with family and good-quality educational content can be positive. The concern is too much sedentary screen time and screens replacing sleep, play and activity.

### Do phone apps for wellbeing help?

Some apps for mindfulness, breathing or sleep can be helpful tools. They do not replace professional help when you need it.`,
    references: refs(R.shfTech, R.au5to17, R.whoUnder5, R.whoAdolMh),
    related: ["healthy-screen-habits", "caffeine-screens-and-sleep", "social-connection-and-relationships", "lifestyle-for-teenagers"],
  },
  {
    slug: "understanding-anxiety",
    category: "ls-mental-wellness",
    sort: 7,
    title: "Understanding anxiety",
    summary: "The difference between everyday worry and anxiety that needs support, common signs, self-help steps, and the effective treatments health professionals can offer.",
    seoTitle: "Understanding Anxiety: Signs, Self-Help and Support",
    seoDescription: "The difference between everyday worry and ongoing anxiety, common signs, helpful self-help steps, and when to talk to a doctor or psychologist.",
    body: `E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now: 112 in India, 000 in Australia. In India you can call Tele MANAS, the free government mental health helpline, on 14416. In Australia you can call Lifeline on 13 11 14, 24 hours a day.

[[find-help]]

Feeling nervous before an interview, exam or medical test is normal. Anxiety becomes a problem when worry is very strong, hard to control, goes on for a long time, or stops you doing things you want or need to do. This page gives general information only. It cannot tell you whether you have an anxiety condition – only a health professional can assess that.

## What it is

**Anxiety** is a feeling of unease, worry or fear. It is the body's natural alarm system. **Anxiety disorders** are health conditions where anxiety is intense, lasts a long time and affects daily life. Examples include generalised anxiety, panic attacks, social anxiety and phobias.

[evidence:strong] WHO reports that anxiety disorders are among the most common mental health conditions worldwide, and that effective treatments exist.

## Why it matters

Untreated anxiety can affect sleep, work, study, relationships and physical health. Many people wait years before seeking help, often because of stigma or not knowing that help works.

## How it affects your body

Anxiety can show up in the body and mind:

- racing heart, fast breathing, sweating, trembling
- tight chest, dizziness, upset stomach
- restlessness, feeling "on edge", muscle tension
- difficulty concentrating or sleeping
- constant worry, fear that something bad will happen
- avoiding places, people or situations

E> Chest pain, severe breathlessness, or feeling faint can be caused by anxiety, but they can also be signs of a heart attack or other emergency. If you are unsure, call 112 in India, 000 in Australia, or your local emergency number.

## Everyday habits that help

- **Slow breathing** – see [relaxation and breathing techniques](/lifestyle-guidance/mental-wellness/relaxation-and-breathing-techniques).
- **Regular physical activity.**
- **Cut back on caffeine and alcohol**, which can make anxious feelings worse.
- **Keep to a regular sleep routine.**
- **Talk about your worries** with someone you trust.
- **Face fears gradually** rather than avoiding them completely, ideally with guidance.
- **Limit worry time** – set aside a short time each day to write down worries, then put them aside.
- **Practise mindfulness.** See [mindfulness and meditation](/lifestyle-guidance/mental-wellness/mindfulness-and-meditation).

## How professionals help

[evidence:strong] Psychological therapies, especially cognitive behavioural therapy (CBT), are effective for anxiety disorders and are recommended by health services such as the NHS and WHO. Some people are also offered medicine by a doctor.

Only a qualified health professional can assess anxiety and recommend treatment. Any medicine should be prescribed and reviewed by a doctor; never start, stop or change anxiety medicine without medical advice.

## Common mistakes

- Thinking anxiety is "all in your head" or a sign of weakness.
- Avoiding everything that causes anxiety, which can make it grow.
- Relying on alcohol or other drugs to calm down.
- Searching symptoms online late at night, which often increases worry.

## When to get professional advice

Talk to a doctor or psychologist if:

- anxiety lasts for weeks or keeps coming back
- it stops you working, studying, going out or seeing people
- you have panic attacks
- you are using alcohol or other substances to cope
- you also feel low or hopeless

See [when to seek mental health support](/lifestyle-guidance/mental-wellness/when-to-seek-mental-health-support).

## Questions people ask

### What does a panic attack feel like?

Panic attacks are sudden waves of intense fear with physical symptoms such as a racing heart, shaking and breathlessness. They usually pass within minutes. If you have them, see a doctor to check your health and talk about treatment.

### Can children have anxiety?

Yes. Children may show anxiety through tummy aches, clinging, sleep problems or avoiding school. Talk to a doctor or school counsellor if you are worried.

### Will I always feel this way?

Many people find their anxiety improves a lot with the right support and skills.`,
    references: refs(R.whoAnxiety, R.nhsGad, R.hdAnxiety, R.nhsTalking),
    related: ["managing-everyday-stress", "relaxation-and-breathing-techniques", "when-to-seek-mental-health-support", "understanding-depression"],
  },
  {
    slug: "understanding-depression",
    category: "ls-mental-wellness",
    sort: 8,
    title: "Understanding depression",
    summary: "How depression differs from a normal low mood, common signs, how it can affect daily life and the body, and the effective help that is available.",
    seoTitle: "Understanding Depression: Signs and Getting Help",
    seoDescription: "How depression differs from a normal low mood, common signs, everyday steps that support recovery, and why talking to a health professional helps.",
    body: `E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now: 112 in India, 000 in Australia. In India you can call Tele MANAS, the free government mental health helpline, on 14416. In Australia you can call Lifeline on 13 11 14, 24 hours a day.

[[find-help]]

Everyone feels sad or flat sometimes, especially after a loss or disappointment. Depression is different: it is a common health condition, not a weakness or a choice, and it can be treated. This page gives general information. It cannot tell you whether you have depression; please talk to a health professional for that.

## What it is

**Depression** is a mental health condition in which low mood or loss of interest and pleasure lasts for most of the day, nearly every day, for at least two weeks, and affects daily life. It can be mild, moderate or severe.

[evidence:strong] WHO describes depression as a common mental health condition worldwide and notes that effective treatments exist, yet many people who need care do not receive it.

## Why it matters

Depression can affect work, study, relationships, physical health and the ability to look after yourself and others. It can also affect people living with long-term illnesses such as diabetes or heart disease. With support and treatment, most people improve.

## How it affects your body

Common signs include:

- feeling sad, empty, hopeless or irritable most of the time
- losing interest or pleasure in things you used to enjoy
- tiredness and low energy
- sleeping much more or much less than usual
- changes in appetite or weight
- difficulty concentrating or making decisions
- feeling worthless or guilty
- aches and pains without a clear cause
- thoughts of death or suicide

In some communities people describe depression mainly through body symptoms, such as tiredness, aches or "weakness". These still deserve care.

## Everyday habits that help

These steps support recovery alongside professional care:

- **Stay connected.** Tell someone you trust how you feel.
- **Keep a simple routine** for meals, sleep and getting up.
- **Move a little each day**, even a short walk. See [walking for health](/lifestyle-guidance/exercise/walking-for-health).
- **Plan small, enjoyable activities** and notice how you feel afterwards.
- **Eat regular meals** and limit alcohol, which can worsen mood.
- **Be kind to yourself.** Break big tasks into small steps.

## How professionals help

[evidence:strong] Psychological therapies such as CBT, and for some people antidepressant medicines, are effective treatments for depression according to WHO and the NHS. The right choice depends on the person and is decided with a health professional.

!> Antidepressants should only be started, changed or stopped with a doctor's advice. Stopping suddenly can cause unpleasant effects.

## Common mistakes

- Telling yourself (or others) to "snap out of it".
- Waiting until things are very bad before seeking help.
- Using alcohol or drugs to cope.
- Stopping treatment as soon as you feel better without talking to your doctor.

## When to get professional advice

Talk to a doctor, psychologist or counsellor if:

- you have felt low or lost interest in most things for two weeks or more
- daily life feels hard to manage
- you have thoughts of harming yourself or that life is not worth living – get help **now**

If you are worried about someone else, ask them directly and kindly how they are, listen, and help them contact support. See [when to seek mental health support](/lifestyle-guidance/mental-wellness/when-to-seek-mental-health-support).

## Questions people ask

### Is depression the same as sadness?

No. Sadness is a normal emotion that usually passes. Depression lasts longer, affects many parts of life and benefits from support.

### Can depression happen after having a baby?

Yes. Postnatal depression is common and treatable. See [women's health and lifestyle](/lifestyle-guidance/age-based-guidance/womens-health-and-lifestyle).

### Does asking about suicide put the idea in someone's head?

No. Asking directly and caring about the answer can help a person feel less alone and more able to get help.`,
    references: refs(R.whoDepression, R.nhsDepression, R.hdDepression, R.whoSuicide, R.nhsEmmLowMood),
    related: ["understanding-anxiety", "when-to-seek-mental-health-support", "understanding-mental-wellbeing", "social-connection-and-relationships"],
  },
  {
    slug: "when-to-seek-mental-health-support",
    category: "ls-mental-wellness",
    sort: 9,
    title: "When to seek mental health support",
    summary: "Signs that it is time to talk to someone about your mental health, the different kinds of help available, how to start the conversation, and what to do in a crisis.",
    seoTitle: "When to Seek Mental Health Support",
    seoDescription: "Signs it is time to get help for your mental health, who can help, how to start the conversation, and crisis lines for India and Australia.",
    body: `E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now: 112 in India, 000 in Australia. In India you can call Tele MANAS, the free government mental health helpline, on 14416. In Australia you can call Lifeline on 13 11 14, 24 hours a day.

[[find-help]]

Asking for help with your mental health is a sign of strength, not weakness. You do not need to wait until you are in crisis. The earlier you get support, the easier it often is to feel better.

## What it is

Mental health support can come from many places:

- **Your family doctor (GP)** – a good first step. They can check your physical health, talk through options and refer you.
- **Psychologists and counsellors** – offer talking therapies such as CBT.
- **Psychiatrists** – medical doctors who specialise in mental health and can prescribe medicines.
- **Helplines** – free, confidential phone or online support, such as Tele MANAS in India and Lifeline in Australia.
- **Community and peer support** – support groups, community health centres, religious or cultural organisations, school or workplace counsellors.

## Why it matters

[evidence:strong] WHO reports that effective, affordable treatments exist for common mental health conditions, but many people never receive care, often because of stigma or lack of services.

## Signs it may be time to get support

- feeling low, anxious, numb or irritable most days for two weeks or more
- losing interest in things you used to enjoy
- big changes in sleep, appetite or energy
- finding it hard to work, study or look after yourself or others
- pulling away from friends and family
- using alcohol, tobacco or other drugs to cope
- feeling hopeless or overwhelmed
- after a traumatic event, loss or major life change, if you are not coping

E> Get help **immediately** if you or someone else has thoughts of suicide or self-harm, has made a plan, has harmed themselves, or is in danger. Call 112 in India, 000 in Australia, or your local emergency number, or go to the nearest hospital emergency department. Do not leave a person at risk alone.

## How it affects your body

Mental health problems often show up physically – headaches, stomach upsets, poor sleep, tiredness, aches. Your doctor can check for physical causes too.

## Everyday habits that help

### Starting the conversation

- **Write down** what you have noticed, how long it has lasted and how it affects your life.
- You can say: "I've not been feeling like myself for a few weeks and I'd like to talk about it."
- **Bring someone** you trust if that helps.
- **Ask questions** about treatment options, waiting times and costs.

### While you wait for help

- Keep in contact with people who care about you.
- Keep a simple routine for sleep, meals and some movement.
- Use slow breathing: see [relaxation and breathing techniques](/lifestyle-guidance/mental-wellness/relaxation-and-breathing-techniques).
- Avoid alcohol and drugs.

i> PARMSUKH Lifestyle Guidance offers general education only. It is not a crisis or counselling service. You can find registered health professionals through the [practitioners directory](/practitioners).

## Common mistakes

- Waiting for things to "go away on their own" for months.
- Thinking your problems are not "serious enough".
- Giving up after one unhelpful appointment. It can take time to find the right person or treatment.
- Stopping prescribed medicine without talking to your doctor.

## When to get professional advice

Any time your mental health worries you, it is reasonable to ask for help. If you are concerned about a child or teenager, talk to their doctor or school counsellor.

## Questions people ask

### Is what I say kept private?

Health professionals and helplines keep what you say confidential, except in rare situations where someone's safety is at serious risk. Ask them to explain their privacy rules.

### What if I cannot afford private therapy?

Ask your doctor about free or low-cost public services, community health centres, government helplines and online programmes.

### How can I help a friend?

Listen without judging, take them seriously, help them contact a professional or helpline, and stay in touch. If they are in immediate danger, call emergency services.`,
    references: refs(R.whoMh, R.teleManas, R.hdHelplines, R.whoSuicide, R.nhsTalking),
    related: ["understanding-depression", "understanding-anxiety", "understanding-mental-wellbeing", "preventive-health-and-check-ups"],
  },
];
