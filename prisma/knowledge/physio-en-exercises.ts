// Physiotherapy Knowledge – English seed content: exercise guides and posture & ergonomics.
// Body format: see the comment at the top of src/lib/knowledge.ts (markdown-lite) and src/lib/knowledge-markup.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedArticle, PhysioCategorySlug } from "./types";

/** Educational only: no diagnosis, assessment, exercise prescription or doses. Awaiting physiotherapist review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nhsFlex: "Flexibility exercises – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/flexibility-exercises/",
  nhsSitting: "Sitting exercises – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/sitting-exercises/",
  nhsStrength: "Strength exercises – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/strength-exercises/",
  nhsBalance: "Balance exercises – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/balance-exercises/",
  nhsOlder: "Physical activity guidelines for older adults – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-older-adults/",
  nhsFalls: "Falls – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/falls/",
  nhsNeck: "Neck pain and stiff neck – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/neck-pain-and-stiff-neck/",
  nhsShoulder: "Shoulder pain – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/shoulder-pain/",
  nhsBack: "Back pain – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/back-pain/",
  nhsHeat: "Heat exhaustion and heatstroke – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/heat-exhaustion-heatstroke/",
  cuhBack: "Back mobility exercises – Cambridge University Hospitals NHS Foundation Trust, accessed 2026. https://www.cuh.nhs.uk/patient-information/back-mobility-exercises/",
  cuhAnkle: "Exercises for patients following an acute ankle injury or operation – Cambridge University Hospitals NHS Foundation Trust, accessed 2026. https://www.cuh.nhs.uk/patient-information/exercises-for-patients-following-an-acute-ankle-injury-or-operation/",
  cuhWrist: "Wrist range of movement exercises – Cambridge University Hospitals NHS Foundation Trust, accessed 2026. https://www.cuh.nhs.uk/patient-information/wrist-range-of-movement-exercises/",
  gsttWrist: "Wrist movement exercises after injury or surgery – Guy's and St Thomas' NHS Foundation Trust, accessed 2026. https://www.guysandstthomas.nhs.uk/health-information/wrist-movement-exercises-after-injury-or-surgery",
  hlbcCatCamel: "Cat-Camel – HealthLink BC (Government of British Columbia), accessed 2026. https://www.healthlinkbc.ca/healthwise/cat-camel",
  hlbcPelvicTilt: "Pelvic Tilt Exercise – HealthLink BC (Government of British Columbia), accessed 2026. https://www.healthlinkbc.ca/healthwise/pelvic-tilt-exercise",
  aaosShoulder: "Rotator Cuff and Shoulder Conditioning Program – AAOS OrthoInfo, accessed 2026. https://www.orthoinfo.org/bodypart/shoulder/rotator-cuff-and-shoulder-conditioning-program/",
  aaosSpine: "Spine Conditioning Program – AAOS OrthoInfo, accessed 2026. https://www.orthoinfo.org/bodypart/back/spine-conditioning-program/",
  aaosFoot: "Foot and Ankle Conditioning Program – AAOS OrthoInfo, accessed 2026. https://www.orthoinfo.org/bodypart/foot-ankle/foot-and-ankle-conditioning-program/",
  bhcSafety: "Exercise safety – Better Health Channel (Victoria, Australia), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/exercise-safety",

  hdPosture: "How to improve your posture – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/physical-activity/how-to-improve-your-posture",
  mlpPosture: "Guide to Good Posture – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/guidetogoodposture.html",
  hseDsePosture: "Good posture when using display screen equipment – Health and Safety Executive (UK), accessed 2026. https://www.hse.gov.uk/msd/dse/good-posture.htm",
  hseDseBreaks: "Work routine and breaks (display screen equipment) – Health and Safety Executive (UK), accessed 2026. https://www.hse.gov.uk/msd/dse/work-routine.htm",
  hseHandling: "Good handling technique – Health and Safety Executive (UK), accessed 2026. https://www.hse.gov.uk/msd/manual-handling/good-handling-technique.htm",
  hseManual: "Manual handling at work – Health and Safety Executive (UK), accessed 2026. https://www.hse.gov.uk/msd/manual-handling/index.htm",
  cochraneOffice: "Ergonomic interventions for preventing work-related musculoskeletal disorders of the upper limb and neck among office workers – Cochrane, 2018. https://www.cochrane.org/evidence/CD008570_ergonomic-interventions-preventing-work-related-musculoskeletal-disorders-upper-limb-and-neck-among",
  cochraneLifting: "Advice on material handling techniques and using assistive devices to prevent and treat back pain in workers – Cochrane, accessed 2026. https://www.cochrane.org/evidence/CD005958_advice-material-handling-techniques-and-using-assistive-devices-prevent-and-treat-back-pain-workers",
  whoMsk: "Musculoskeletal health – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/musculoskeletal-conditions",
  whoHeat: "Climate change, heat and health – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/climate-change-heat-and-health",
};
const refs = (...lines: string[]) => lines.join("\n");

// ---- Shared wording used in every exercise guide (kept identical so reviewers check it once) ----
const SAFETY_COMMON = `- Read all of these instructions before you start.
- Do not force a painful movement. Mild stretching or effort can be normal; sharp, pinching or increasing pain is not.
- Stop if new or worsening symptoms develop, such as pain that builds, numbness, tingling, dizziness or weakness.
- Seek professional guidance when you are unsure whether you are doing it correctly.
- Check with your physiotherapist or doctor that this exercise suits your condition before you begin.
- If your own physiotherapist or doctor has given you different instructions, follow theirs.`;

const HOW_MUCH = `## How much and how often

!> PARMSUKH does not set repetitions, holds or frequency. Your physiotherapist decides these for you, based on your own assessment, and may change them as you progress. Please do not copy a routine meant for someone else, including one from a friend, a video or another website.

## Demonstration

A reviewed demonstration image or video will be added here.`;

/** Exercise guides. Educational only: no diagnosis, assessment, exercise prescription or doses. Awaiting physiotherapist review. */
export const PHYSIO_EXERCISES: SeedArticle<PhysioCategorySlug>[] = [
  // ------------------------------------------------------------------ Neck
  {
    slug: "neck-mobility-exercise",
    category: "physio-ex-neck-shoulder",
    sort: 1,
    title: "Gentle neck mobility: chin tucks and head turns",
    summary: "How a physiotherapist may teach gentle chin tucks and slow head turns to keep the neck moving, with step-by-step instructions, common mistakes and safety points.",
    seoTitle: "Gentle Neck Mobility: Chin Tucks and Head Turns",
    seoDescription: "Step-by-step guide to gentle chin tucks and head turns for neck movement, with breathing, common mistakes and safety. Check with your physiotherapist first.",
    facts: `Body part: Neck
Purpose: Gentle movement of the neck in comfortable ranges
Suitable for: Adults with everyday neck stiffness, once a physiotherapist or doctor has confirmed it suits them
Difficulty: Beginner
Equipment: A sturdy chair without wheels`,
    body: `Neck stiffness is common, especially after long hours at a desk, on a phone or driving. Health services such as the NHS suggest keeping the neck moving rather than holding it still. Two of the simplest movements a physiotherapist may teach are the **chin tuck** (gliding the head straight back) and the **head turn** (looking slowly over each shoulder). This guide explains how they are usually done. It is not a programme for you; your physiotherapist decides whether these movements suit you.

## Starting position

- Sit tall on a sturdy chair with your feet flat on the floor and your back supported or upright.
- Let your shoulders relax down, away from your ears.
- Look straight ahead with your chin level, as if looking at the horizon.
- You can also do these movements standing, if your physiotherapist prefers.

## Step-by-step instructions

### Chin tuck

1. Keep your eyes looking forward and your chin level.
2. Gently slide your head straight back, as if making a "double chin". Your head moves backwards, not downwards.
3. You should feel a mild stretch at the back of the neck, near the base of the skull.
4. Hold briefly, then relax and let your head return to the starting position.

### Head turn

1. From the starting position, slowly turn your head to look over one shoulder, as far as is comfortable.
2. Keep your chin level and your shoulders still; only your head moves.
3. Pause, then return slowly to the centre.
4. Repeat the movement towards the other shoulder.

## Breathing

Breathe slowly and normally throughout. Many people find it helps to breathe out gently as they move into the position. Do not hold your breath.

## Common mistakes

- Tipping the chin down to the chest instead of gliding the head straight back during a chin tuck.
- Lifting or hunching the shoulders.
- Moving quickly or jerking the head to reach further.
- Rolling the head in full circles, which some people find uncomfortable; stick to the movements your physiotherapist shows you.
- Pushing into pain to "get more stretch".

## Safety

` + SAFETY_COMMON + `
- Stop and seek medical advice if neck movement causes dizziness, blurred or double vision, difficulty speaking or swallowing, or pins and needles in the arms.
- Do not do these movements after a recent neck injury, fall or road accident until a doctor has checked you.
- Seek urgent help for neck pain with fever and a stiff neck, severe headache, or new weakness in the arms or legs. Read about [physiotherapy red flags](/physiotherapy/safety/physiotherapy-red-flags).

` + HOW_MUCH,
    references: refs(R.nhsFlex, R.nhsSitting, R.nhsNeck),
    related: ["neck-pain", "phone-and-laptop-posture", "sitting-posture-and-desk-setup", "exercising-safely"],
  },

  // ------------------------------------------------------------------ Shoulder
  {
    slug: "shoulder-pendulum-exercise",
    category: "physio-ex-neck-shoulder",
    sort: 2,
    title: "Shoulder pendulum exercise",
    summary: "The pendulum is a gentle, relaxed swinging movement of the arm that physiotherapists often use early in shoulder rehabilitation. Learn how it is usually done and when to take care.",
    seoTitle: "Shoulder Pendulum Exercise: How It Is Done",
    seoDescription: "How the gentle shoulder pendulum exercise is usually done, with breathing, common mistakes and safety points. Ask your physiotherapist if it suits you.",
    facts: `Body part: Shoulder
Purpose: Gentle, relaxed movement of the shoulder joint
Suitable for: Adults with shoulder stiffness or in early shoulder rehabilitation, when advised by their physiotherapist or doctor
Difficulty: Beginner
Equipment: A sturdy table, bench or chair back to lean on`,
    body: `The pendulum exercise lets the arm hang and swing gently, using gravity and a small rocking of the body rather than the shoulder muscles. Because it is so gentle, physiotherapists and orthopaedic teams often use it early in recovery from shoulder pain, stiffness or some types of surgery. It is listed as the first exercise in the American Academy of Orthopaedic Surgeons' shoulder conditioning handout. Whether and when it suits you is a decision for your own physiotherapist or surgeon.

## Starting position

- Stand beside a sturdy table or bench and place your good hand flat on it for support.
- Step your feet apart, one slightly in front of the other, and bend forward from the hips so your back is fairly flat.
- Let the sore arm hang straight down towards the floor, completely relaxed, like a rope.

## Step-by-step instructions

1. Relax the hanging arm fully; do not hold it stiff.
2. Gently rock your body forwards and backwards so the arm swings a little in the same direction.
3. Then rock gently side to side so the arm swings sideways.
4. If your physiotherapist has shown you, rock in small circles so the arm makes small circles, first one way and then the other.
5. Keep the swings small and smooth. The movement comes from your body, not from lifting the arm.
6. When you finish, stand up slowly using your support hand, and keep your back straight as you rise.

## Breathing

Breathe slowly and normally. Relaxed breathing helps the shoulder muscles let go, which is the aim of this exercise.

## Common mistakes

- Using the shoulder muscles to swing the arm instead of letting it hang loose.
- Making big, fast swings.
- Rounding or twisting the lower back while bent forward.
- Standing up quickly, which can make some people dizzy.

## Safety

` + SAFETY_COMMON + `
- After shoulder surgery, follow your surgeon's and physiotherapist's instructions exactly; some operations need the arm kept in a sling or limited for a time.
- Do not use this exercise for a suspected fracture or dislocation, or after a fall where the shoulder is very painful or misshapen. Seek medical care instead.
- People who feel dizzy when bending forward, or who have problems with balance or low blood pressure, should check with their doctor first and keep a firm support within reach.
- Do not hold weights in the hanging hand unless your physiotherapist has specifically told you to.

` + HOW_MUCH,
    references: refs(R.aaosShoulder, R.nhsShoulder, R.bhcSafety),
    related: ["frozen-shoulder", "rotator-cuff-problems", "orthopaedic-and-post-surgical-physiotherapy", "exercising-safely"],
  },

  // ------------------------------------------------------------------ Back and core
  {
    slug: "cat-camel-spine-mobility",
    category: "physio-ex-back-core",
    sort: 1,
    title: "Cat-camel spine mobility",
    summary: "The cat-camel is a gentle movement on hands and knees that rounds and then hollows the back. Learn how it is usually done, common mistakes and who should check first.",
    seoTitle: "Cat-Camel Exercise for Spine Mobility",
    seoDescription: "How the cat-camel movement on hands and knees is usually done, with breathing tips, common mistakes and safety advice. Check with your physiotherapist.",
    facts: `Body part: Spine (upper and lower back)
Purpose: Gentle movement of the whole spine through comfortable ranges
Suitable for: Adults with everyday back stiffness who can kneel comfortably, when advised by their physiotherapist or doctor
Difficulty: Beginner
Equipment: An exercise mat, folded blanket or carpet to kneel on`,
    body: `The cat-camel (also called cat-cow) moves the spine slowly between a rounded position, like a cat stretching, and a gently hollowed position. Health services such as the NHS advise that staying active and moving helps most people with back pain, and physiotherapists often use this kind of gentle movement to ease stiffness. Your own physiotherapist will tell you whether it suits you.

## Starting position

- Get down onto your hands and knees on a mat or folded blanket.
- Place your hands under your shoulders and your knees under your hips.
- Keep your back in a comfortable, roughly flat position, with your head in line with your spine.

## Step-by-step instructions

1. **Cat (rounding):** Slowly round your back up towards the ceiling, letting your head drop gently and your tailbone tuck under.
2. Move only as far as feels comfortable, then pause briefly.
3. Return slowly to the flat starting position.
4. **Camel (hollowing):** Slowly let your stomach sink towards the floor, so your lower back curves gently. Lift your head a little, looking slightly forward, and let your tailbone lift.
5. Move only as far as is comfortable, then pause briefly.
6. Return to the flat starting position and continue moving smoothly between the two positions.

## Breathing

Many people breathe out as they round the back and breathe in as they hollow it. Keep your breathing slow and relaxed, and never hold your breath.

## Common mistakes

- Moving too quickly or bouncing at the end of the movement.
- Pushing hard into the hollowed position, which can pinch the lower back.
- Letting the elbows lock straight or the shoulders sag.
- Tipping the head far back when hollowing.

## Safety

` + SAFETY_COMMON + `
- If kneeling hurts your knees, use extra padding or ask your physiotherapist about another position.
- People with wrist or hand pain, recent spinal surgery, or osteoporosis with fractures should ask their physiotherapist before trying this.
- During pregnancy, ask your midwife, doctor or women's health physiotherapist whether and how to do it.
- Get medical help urgently if back pain comes with new bladder or bowel problems, numbness around the genitals or buttocks, or new leg weakness. Read about [physiotherapy red flags](/physiotherapy/safety/physiotherapy-red-flags).

` + HOW_MUCH,
    references: refs(R.hlbcCatCamel, R.nhsBack, R.bhcSafety),
    related: ["lower-back-pain", "pelvic-tilt", "exercising-safely", "physiotherapy-red-flags"],
  },
  {
    slug: "pelvic-tilt",
    category: "physio-ex-back-core",
    sort: 2,
    title: "Pelvic tilt",
    summary: "The pelvic tilt is a small, gentle rocking of the pelvis while lying on your back. Physiotherapists often teach it to help people move the lower back and feel their tummy muscles working.",
    seoTitle: "Pelvic Tilt Exercise: Step-by-Step Guide",
    seoDescription: "How the lying pelvic tilt is usually done, with breathing, common mistakes and safety points. Ask your physiotherapist whether it suits your condition.",
    facts: `Body part: Lower back and pelvis
Purpose: Gentle movement of the lower back and awareness of the deep tummy muscles
Suitable for: Adults with lower back stiffness, when advised by their physiotherapist or doctor
Difficulty: Beginner
Equipment: An exercise mat, bed or carpeted floor; a small pillow for the head if needed`,
    body: `The pelvic tilt is one of the gentlest lower-back exercises. Lying on your back, you rock your pelvis slightly so your lower back flattens towards the floor, then let it return. NHS hospital physiotherapy leaflets include it in back mobility exercises. It is a small movement, and doing it well matters more than doing a lot of it.

## Starting position

- Lie on your back on a mat, firm bed or carpeted floor.
- Bend your knees and place your feet flat, about hip-width apart.
- Rest your arms by your sides. Use a small pillow under your head if that is more comfortable.
- Notice the small natural gap between your lower back and the floor.

## Step-by-step instructions

1. Gently tighten your lower tummy muscles, as if drawing your belly button in towards your spine.
2. At the same time, tilt your pelvis backwards so your lower back flattens gently towards the floor and your tailbone curls slightly up.
3. Keep your buttocks resting on the floor; this is a tilt, not a lift.
4. Pause briefly, then relax and let your pelvis return to the starting position.
5. Some physiotherapists also teach the opposite tilt, gently arching the lower back away from the floor. Only add this if your physiotherapist has shown you.

## Breathing

Breathe out gently as you tighten your tummy and tilt, and breathe in as you relax. Keep breathing throughout; do not hold your breath while the muscles are working.

## Common mistakes

- Lifting the buttocks off the floor (that is a bridge, a different exercise).
- Pushing hard with the feet or clenching the buttocks strongly.
- Holding the breath.
- Making the movement big and forceful instead of small and controlled.

## Safety

` + SAFETY_COMMON + `
- Getting down to and up from the floor can be hard for some people; a firm bed may be easier. Roll onto your side before sitting up.
- In later pregnancy, lying flat on your back for long can make some women feel faint. Ask your midwife, doctor or women's health physiotherapist about a suitable position.
- After recent abdominal or spinal surgery, wait for your surgeon's or physiotherapist's go-ahead.
- Get medical help urgently if back pain comes with new bladder or bowel problems, numbness around the genitals or buttocks, or new leg weakness. Read about [physiotherapy red flags](/physiotherapy/safety/physiotherapy-red-flags).

` + HOW_MUCH,
    references: refs(R.cuhBack, R.hlbcPelvicTilt, R.nhsBack),
    related: ["lower-back-pain", "bridge-exercise", "cat-camel-spine-mobility", "womens-health-physiotherapy"],
  },
  {
    slug: "bridge-exercise",
    category: "physio-ex-back-core",
    sort: 3,
    title: "Bridge exercise",
    summary: "The bridge lifts the hips while lying on your back, working the buttock and back-of-thigh muscles. Learn how it is usually done, common mistakes and when to check first.",
    seoTitle: "Bridge Exercise (Hip Bridge): How It Is Done",
    seoDescription: "How the bridge (hip bridge) exercise is usually done, with breathing tips, common mistakes and safety points. Check with your physiotherapist before starting.",
    facts: `Body part: Hips, buttocks and lower back
Purpose: Strengthening the buttock and back-of-thigh muscles and practising control of the pelvis
Suitable for: Adults in back, hip or knee rehabilitation or general strengthening, when advised by their physiotherapist or doctor
Difficulty: Beginner
Equipment: An exercise mat, firm bed or carpeted floor`,
    body: `The bridge (also called the hip bridge or bridging) is a common strengthening exercise. Lying on your back with your knees bent, you lift your hips off the floor using your buttock muscles. It appears in NHS hospital back exercise leaflets and in the AAOS spine conditioning handout. Physiotherapists use many variations, so follow the version your own physiotherapist shows you.

## Starting position

- Lie on your back on a mat or firm surface.
- Bend your knees and place your feet flat on the floor, hip-width apart, with your heels a comfortable distance from your buttocks.
- Rest your arms by your sides, palms down.
- Start with your lower back relaxed in its natural position.

## Step-by-step instructions

1. Gently tighten your tummy muscles and tilt your pelvis slightly, as in a [pelvic tilt](/physiotherapy/exercises/pelvic-tilt).
2. Squeeze your buttock muscles and slowly lift your hips off the floor.
3. Rise only until your shoulders, hips and knees form a straight line, or less if that is more comfortable. Your weight rests on your shoulders and feet, not your neck.
4. Pause briefly at the top, keeping your hips level.
5. Lower your back slowly to the floor, one part at a time, starting from the upper back.
6. Relax fully before the next lift.

## Breathing

Breathe out as you lift and breathe in as you lower. Do not hold your breath at the top.

## Common mistakes

- Lifting too high and arching the lower back, which moves the effort away from the buttocks.
- Pushing through the toes instead of the whole foot or heels.
- Letting the knees fall inwards or outwards.
- Dropping down quickly instead of lowering with control.
- Pressing the back of the head hard into the floor.

## Safety

` + SAFETY_COMMON + `
- If you feel cramp in the back of the thigh, lower down, rest and stretch gently; tell your physiotherapist if it keeps happening.
- People with neck problems should avoid pushing weight onto the neck; ask your physiotherapist about a lower lift.
- After hip, knee, spinal or abdominal surgery, and in later pregnancy, check with your surgeon, midwife or physiotherapist first.
- Roll onto your side before sitting up from the floor.

` + HOW_MUCH,
    references: refs(R.cuhBack, R.aaosSpine, R.bhcSafety),
    related: ["lower-back-pain", "pelvic-tilt", "hip-osteoarthritis", "therapeutic-exercise"],
  },

  // ------------------------------------------------------------------ Hip and knee
  {
    slug: "sit-to-stand",
    category: "physio-ex-hip-knee",
    sort: 1,
    title: "Sit-to-stand",
    summary: "Sit-to-stand practises getting up from a chair and sitting down again with control. It works the thigh and hip muscles used every day. Learn how it is usually done safely.",
    seoTitle: "Sit-to-Stand Exercise: Safe Step-by-Step Guide",
    seoDescription: "How the sit-to-stand exercise is usually done from a sturdy chair, with breathing, common mistakes and safety points. Check with your physiotherapist first.",
    facts: `Body part: Hips, knees and thighs
Purpose: Strengthening the leg muscles used to get up from a chair, and practising a safe everyday movement
Suitable for: Adults and older adults, including people in hip or knee rehabilitation, when advised by their physiotherapist or doctor
Difficulty: Beginner
Equipment: A sturdy chair without wheels, placed against a wall`,
    body: `Getting up from a chair is something we do many times a day, and it becomes harder when the leg muscles are weak or a hip or knee is sore. Sit-to-stand turns that everyday movement into an exercise. The NHS includes it in its strength exercises for older adults, and physiotherapists use it often in rehabilitation and falls prevention. Your physiotherapist can adjust it, for example by changing the chair height or allowing hand support.

## Starting position

- Use a solid, stable chair without wheels, with its back against a wall so it cannot slide.
- Sit near the front edge of the seat with your feet flat on the floor, hip-width apart, slightly behind your knees.
- Fold your arms across your chest, or rest your hands on your thighs or the armrests if your physiotherapist has said you may use them.

## Step-by-step instructions

1. Sit tall and lean your upper body forward from the hips, bringing your nose roughly over your toes.
2. Push through your whole feet and stand up slowly, straightening your hips and knees.
3. Stand fully upright and steady before you sit back down. Pause to check your balance.
4. To sit, reach back with your bottom, bend your hips and knees, and lower yourself slowly and with control onto the chair.
5. Sit fully, relax for a moment, then repeat only as your physiotherapist has advised.

## Breathing

Breathe out as you stand up and breathe in as you sit down. Do not hold your breath while you push up.

## Common mistakes

- Not leaning forward enough, which makes standing much harder.
- Letting the knees drop inwards as you rise.
- "Plonking" down onto the chair instead of lowering slowly.
- Using a chair with wheels, or one that can slide or tip.
- Rushing, especially if you sometimes feel unsteady.

## Safety

` + SAFETY_COMMON + `
- If you feel light-headed when you stand up, sit back down and wait. Tell your doctor if this happens often.
- If you are unsteady on your feet, have someone nearby and keep a sturdy support within reach.
- After a hip replacement, your surgeon or physiotherapist may give you specific rules about chair height and how far to bend; follow those exactly.
- If knee or hip pain increases during or after the exercise, stop and ask your physiotherapist.

` + HOW_MUCH,
    references: refs(R.nhsStrength, R.nhsOlder, R.bhcSafety),
    related: ["knee-osteoarthritis", "hip-osteoarthritis", "geriatric-physiotherapy", "standing-balance-practice"],
  },

  // ------------------------------------------------------------------ Ankle and foot
  {
    slug: "heel-raises",
    category: "physio-ex-ankle-foot",
    sort: 1,
    title: "Heel raises (calf raises)",
    summary: "Heel raises lift the heels off the floor while standing, working the calf muscles and ankles. Learn how they are usually done with support, common mistakes and who should check first.",
    seoTitle: "Heel Raises (Calf Raises): How They Are Done",
    seoDescription: "How standing heel raises (calf raises) are usually done holding a support, with breathing, common mistakes and safety. Check with your physiotherapist first.",
    facts: `Body part: Calves, ankles and feet
Purpose: Strengthening the calf muscles and supporting ankle control and balance
Suitable for: Adults and older adults, including people in ankle, foot or Achilles rehabilitation, when advised by their physiotherapist or doctor
Difficulty: Beginner
Equipment: A sturdy chair back, kitchen bench or wall to hold`,
    body: `Heel raises (also called calf raises) strengthen the calf muscles, which help you walk, climb stairs and keep your balance. The NHS includes calf raises in its strength exercises, and they appear in AAOS foot and ankle and knee conditioning handouts. Physiotherapists use many versions, from two feet with support to more demanding forms, so follow the version your own physiotherapist chooses for you.

## Starting position

- Stand facing a sturdy chair back, kitchen bench or wall, with your feet hip-width apart.
- Rest your hands lightly on the support for balance.
- Stand tall with your weight spread evenly through both feet and your knees straight but not locked.

## Step-by-step instructions

1. Slowly rise up onto the balls of your feet, lifting your heels off the floor.
2. Rise as high as is comfortable, keeping your weight over the big toe and second toe rather than rolling to the outside of the foot.
3. Pause briefly at the top, keeping your balance.
4. Lower your heels slowly and with control back to the floor.
5. Stand steady before you repeat.

## Breathing

Breathe out as you rise and breathe in as you lower. Keep your breathing steady and relaxed.

## Common mistakes

- Bouncing up and down quickly instead of moving slowly.
- Rolling the ankles outwards at the top.
- Leaning forward from the hips or gripping the support hard to pull yourself up.
- Bending the knees as you rise (unless your physiotherapist has asked for a bent-knee version).

## Safety

` + SAFETY_COMMON + `
- Always keep a sturdy support within reach, especially if you are unsteady or have had falls.
- If you have Achilles tendon pain, a recent ankle sprain or plantar heel pain, your physiotherapist will decide which version is right and when; do not progress to one-leg or step versions on your own.
- Stop and seek advice if you get calf pain with swelling, warmth or redness, especially after surgery, a long journey or a period of bed rest, as these can be signs of a blood clot that needs urgent medical attention.

` + HOW_MUCH,
    references: refs(R.nhsStrength, R.aaosFoot, R.cuhAnkle),
    related: ["achilles-tendinopathy", "ankle-sprain", "plantar-fasciitis", "ankle-circles"],
  },
  {
    slug: "ankle-circles",
    category: "physio-ex-ankle-foot",
    sort: 2,
    title: "Ankle circles",
    summary: "Ankle circles move the ankle slowly in a circle while sitting or lying. Physiotherapists often use them to keep the ankle moving, for example after an injury or while resting.",
    seoTitle: "Ankle Circles: Gentle Ankle Mobility Exercise",
    seoDescription: "How gentle ankle circles are usually done sitting or lying down, with breathing, common mistakes and safety points. Ask your physiotherapist if they suit you.",
    facts: `Body part: Ankle and foot
Purpose: Gentle movement of the ankle in all directions
Suitable for: Adults and older adults with ankle stiffness, or recovering from an ankle injury, when advised by their physiotherapist or doctor
Difficulty: Beginner
Equipment: A sturdy chair, or a bed to lie on`,
    body: `Ankle circles are one of the simplest movements a physiotherapist may teach. You move your foot slowly around in a circle, so the ankle moves through bending, pointing and side-to-side movements in one smooth action. NHS hospital leaflets for people recovering from ankle injuries often include ankle circles, and AAOS lists ankle range of motion exercises in its foot and ankle handout.

## Starting position

- Sit on a sturdy chair, or lie on your back on a bed.
- If sitting, lift one foot slightly off the floor, or cross one leg loosely over the other knee if that is comfortable. You can also rest the calf on a footstool.
- Keep the leg relaxed and still; only the foot and ankle will move.

## Step-by-step instructions

1. Slowly point your toes down and away from you.
2. Without stopping, move your foot round to one side, then bring your toes up towards you, then round to the other side, so the foot traces a circle.
3. Make the circle as large as is comfortable, moving slowly and smoothly.
4. After a few circles, change direction.
5. Repeat with the other ankle if your physiotherapist has advised it.

## Breathing

Breathe normally and stay relaxed. There is no need to time your breathing to this exercise; just do not hold your breath.

## Common mistakes

- Moving the whole leg or knee instead of only the ankle.
- Rushing through small, quick circles.
- Pushing into a painful part of the circle.
- Lifting the leg high and straining the hip or lower back to keep it there.

## Safety

` + SAFETY_COMMON + `
- After a new ankle injury, get it checked first if you cannot put weight on the foot, the ankle looks misshapen, or there is severe pain or swelling, as it may be broken.
- After ankle surgery or with a plaster cast or boot, only move the ankle as your surgeon or physiotherapist allows.
- Seek urgent medical advice if your calf becomes painful, swollen, warm or red, as these can be signs of a blood clot.

` + HOW_MUCH,
    references: refs(R.cuhAnkle, R.aaosFoot, R.nhsSitting),
    related: ["ankle-sprain", "heel-raises", "plantar-fasciitis", "orthopaedic-and-post-surgical-physiotherapy"],
  },

  // ------------------------------------------------------------------ Hand and wrist
  {
    slug: "wrist-and-finger-mobility",
    category: "physio-ex-hand-wrist",
    sort: 1,
    title: "Wrist and finger mobility",
    summary: "Gentle wrist bends and finger movements such as making a fist and straightening the fingers help keep the hand moving. Learn how they are usually done and when to take care.",
    seoTitle: "Wrist and Finger Mobility Exercises: A Guide",
    seoDescription: "How gentle wrist bends, side-to-side wrist movements and fist-to-open finger movements are usually done, with safety points. Check with your physiotherapist.",
    facts: `Body part: Wrist, hand and fingers
Purpose: Gentle movement of the wrist and finger joints
Suitable for: Adults with wrist or hand stiffness, including desk workers and people recovering from a hand or wrist injury, when advised by their physiotherapist, hand therapist or doctor
Difficulty: Beginner
Equipment: A table to rest the forearm on`,
    body: `Our hands and wrists work hard every day, from typing and phone use to cooking, farm work and carrying. After an injury, a period in a cast, or long hours of repetitive work, they can feel stiff. NHS hospital hand therapy leaflets describe simple wrist and finger movements like the ones below. After a fracture or surgery, your physiotherapist or hand therapist will give you a specific set; follow theirs.

## Starting position

- Sit at a table and rest your forearm on it, palm facing down, with your hand relaxed over the edge.
- Keep your shoulder relaxed and your elbow resting comfortably.

## Step-by-step instructions

### Wrist up and down

1. With your forearm supported, slowly lift your hand up from the wrist, as far as is comfortable.
2. Relax and let your hand drop down gently over the edge.

### Wrist side to side

1. Turn your forearm so the palm faces down and the hand rests on the table, fingers straight.
2. Slowly slide your hand sideways towards your little finger, then towards your thumb, keeping your forearm still.

### Fist and open hand

1. With your wrist straight, slowly bend your fingers to make a loose fist, with the thumb resting across the outside of the fingers.
2. Slowly open your hand and straighten your fingers fully, spreading them gently if comfortable.

## Breathing

Breathe normally and keep the hand, arm and shoulder relaxed. Do not hold your breath.

## Common mistakes

- Lifting the forearm off the table, so the elbow or shoulder does the work.
- Squeezing the fist hard instead of bending the fingers gently.
- Moving quickly or forcing the end of the movement.
- Using the other hand to push a stiff joint further than your therapist has advised.

## Safety

` + SAFETY_COMMON + `
- After a wrist or hand fracture, tendon repair or other hand surgery, only do the movements your surgeon, physiotherapist or hand therapist has given you, at the stage they say.
- If you have numbness or tingling in the fingers, especially at night, mention it to your doctor or physiotherapist, as it may need assessment.
- Seek medical care for a hand or wrist that is very swollen, misshapen or cannot be moved after a fall.
- A hot, red, swollen joint, especially with fever, needs prompt medical attention.

` + HOW_MUCH,
    references: refs(R.cuhWrist, R.gsttWrist, R.bhcSafety),
    related: ["carpal-tunnel-syndrome", "tennis-elbow", "hand-therapy", "sitting-posture-and-desk-setup"],
  },

  // ------------------------------------------------------------------ Balance
  {
    slug: "standing-balance-practice",
    category: "physio-ex-balance-mobility",
    sort: 1,
    title: "Standing balance practice",
    summary: "Balance practice means standing in slightly more challenging positions while holding or staying close to a sturdy support. Learn how it is usually done and how to stay safe from falls.",
    seoTitle: "Standing Balance Practice: How to Do It Safely",
    seoDescription: "How standing balance practice is usually done next to a sturdy support, with fall-safety tips, common mistakes and when to check with a physiotherapist.",
    facts: `Body part: Whole body (legs, ankles, hips and trunk)
Purpose: Practising standing balance to support steadiness in daily life
Suitable for: Adults and older adults, including people concerned about falls, when advised by their physiotherapist or doctor
Difficulty: Beginner
Equipment: A sturdy kitchen bench, heavy table or chair back without wheels, placed in a clear space`,
    body: `Good balance helps you walk, climb stairs and carry things with confidence. Balance can be practised and improved, and the NHS recommends that older adults do activities that improve strength and balance. If you have had falls or are worried about falling, a GP or physiotherapist may refer you for strength and balance training. This guide describes safe, simple standing balance practice. Your physiotherapist decides which positions are right for you.

## Starting position

- Choose a clear space with a non-slip floor, good light and no rugs, cables or clutter nearby.
- Stand close to a sturdy kitchen bench, heavy table or the back of a chair that cannot move, so you can hold it at any moment.
- Wear flat, supportive shoes, or bare feet if your physiotherapist prefers.
- Stand tall with your feet hip-width apart and your hands resting on the support.

## Step-by-step instructions

1. **Feet together:** Bring your feet closer together so they are side by side. Look straight ahead at a fixed point and stand steady, keeping your hands on or just above the support.
2. **Half-step stand:** Place one foot slightly in front of the other, so the heel of the front foot is beside the big toe of the back foot. Stand steady, then swap feet.
3. **Heel-to-toe stand:** If your physiotherapist has said you are ready, place one foot directly in front of the other, heel touching toe, like standing on a line.
4. **One-leg stand:** Only when advised, lift one foot slightly off the floor and balance on the other, then swap.
5. In each position, hold the support with both hands at first. As you become steadier, your physiotherapist may suggest lighter fingertip support.
6. Return to a comfortable stance and rest whenever you need to.

## Breathing

Breathe slowly and normally. Holding your breath can make you less steady, so keep breathing throughout.

## Common mistakes

- Practising away from a support, or with a chair that could slide or tip.
- Looking down at your feet instead of at a fixed point ahead.
- Locking the knees stiffly.
- Moving on to harder positions too quickly.
- Practising when tired, unwell or after taking medicines that make you drowsy.

## Safety

` + SAFETY_COMMON + `
- Always keep a sturdy support within reach. If possible, have someone nearby the first few times.
- If you feel dizzy, light-headed or unusually unsteady, stop, hold the support and sit down.
- If you have had falls, sudden dizziness, a spinning feeling (vertigo) or blackouts, see your doctor or physiotherapist before practising on your own; these need assessment.
- Do not practise with eyes closed unless your physiotherapist has specifically told you to and is guiding you.
- If someone falls and is hurt, cannot get up, hits their head, or becomes confused, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

` + HOW_MUCH,
    references: refs(R.nhsBalance, R.nhsFalls, R.nhsOlder),
    related: ["gait-and-balance-training", "geriatric-physiotherapy", "sit-to-stand", "vestibular-physiotherapy"],
  },
];

/** Posture and ergonomics. Educational only: no diagnosis, assessment, exercise prescription or doses. Awaiting physiotherapist review. */
export const PHYSIO_POSTURE: SeedArticle<PhysioCategorySlug>[] = [
  {
    slug: "sitting-posture-and-desk-setup",
    category: "physio-posture",
    sort: 1,
    title: "Sitting posture and desk setup",
    summary: "Practical tips for setting up a desk, chair and screen at work, at home or for study, and why changing position and taking regular breaks matter more than sitting perfectly still.",
    seoTitle: "Sitting Posture and Desk Setup: Practical Tips",
    seoDescription: "How to set up your chair, desk and screen for work or study, why breaks and movement matter, and what the evidence says about 'perfect posture'.",
    body: `Many of us spend hours sitting: in offices, call centres, shops, classrooms, coaching centres and at home on laptops. A sensible desk setup can make sitting more comfortable. But physiotherapists increasingly agree that there is no single "perfect" sitting position. What matters most is a setup that fits you, and changing position often.

## Why it matters

Musculoskeletal conditions, such as back and neck pain, are among the leading causes of disability worldwide, according to the World Health Organization. Long periods in one position, a screen that is too low or too far away, or a chair that does not fit can make muscles feel tired and stiff. Students preparing for exams and people working from home on a sofa or bed are especially likely to sit awkwardly for hours.

Discomfort from sitting is very common and usually not a sign of damage. It is often your body's signal that it is time to move.

## What good looks like

These tips come from health and workplace safety guidance. Adjust them until you feel comfortable; small differences between people are normal.

**Chair**
- Your feet rest flat on the floor, or on a footrest or a sturdy box if your feet do not reach.
- Your knees are roughly level with or slightly below your hips.
- Your lower back is supported. A small cushion or rolled towel can help if the chair has no lumbar support.
- Your forearms can rest roughly level with the desk, with your shoulders relaxed.

**Screen**
- The top of the screen is at or a little below eye level, so you look slightly down without bending your neck.
- The screen is about an arm's length away, directly in front of you.
- Reduce glare from windows and lights.

**Keyboard and mouse**
- Keep them close, so you do not reach forward.
- Keep your wrists fairly straight and your elbows near your sides.

**For students**
- A table and straight-backed chair work better than studying in bed or on the floor for long periods.
- Raise books or a tablet on a stand or a pile of books, rather than bending over them.
- Use a backpack with two straps worn on both shoulders, and carry only what is needed that day.

## Common mistakes

- Sitting in the same position for hours without getting up.
- A laptop flat on the desk, forcing the head to bend down for long periods.
- Perching on the front edge of the chair with no back support.
- Feet dangling or tucked under the chair.
- Reaching far for the mouse, or typing with the wrists bent upwards.
- Believing you must hold a stiff, "perfectly straight" position all day.

## Small changes that help

- **Move often.** Stand up, walk to get water, or stretch every so often. The UK Health and Safety Executive suggests that short, frequent breaks are better than longer, less frequent ones.
- **Vary your tasks.** Stand while taking phone calls or reading, or walk to talk to a colleague instead of messaging.
- **Change position.** Sit back, sit forward, lean on the desk, then stand. Variety is the goal.
- **Rest your eyes.** Look away from the screen at something in the distance from time to time.
- **Stay active outside work.** Regular physical activity supports a healthy back and neck. See [staying active every day](/library/natural-wellness/staying-active-every-day).
- **Try gentle movement.** Your physiotherapist may suggest movements such as [neck mobility](/physiotherapy/exercises/neck-mobility-exercise) or [wrist and finger mobility](/physiotherapy/exercises/wrist-and-finger-mobility) for breaks.

## What the evidence says

S> Research does not show that one "correct" sitting posture prevents back or neck pain. Comfort, regular movement and overall physical activity appear to matter more than holding a particular position.

[evidence:limited] There is little good evidence that adjusting a workstation or training people in "correct" posture, on its own, prevents neck and arm pain in office workers.
[evidence:limited] Extra short breaks may reduce neck and arm discomfort in people who do a lot of keyboard work, but the studies are small.
[evidence:limited] Sit-stand desks did not reduce upper-limb pain in the one study included in a Cochrane review.
[evidence:moderate] Staying physically active is recommended for people with back pain, and staying in bed for long periods is not.

In short, set up your desk so it is comfortable, and then focus on moving regularly rather than worrying about sitting perfectly.

## When to see a professional

!> See a physiotherapist or doctor if pain from sitting does not settle after a few weeks, keeps coming back, spreads into an arm or leg, or comes with numbness, tingling or weakness. Get urgent medical help for back or neck pain with new loss of bladder or bowel control, numbness in the groin or buttocks, new weakness in the arms or legs, or pain after a fall or accident. You can [find a physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.`,
    references: refs(R.hseDsePosture, R.hseDseBreaks, R.cochraneOffice, R.nhsBack, R.whoMsk),
    related: ["phone-and-laptop-posture", "neck-pain", "lower-back-pain", "neck-mobility-exercise"],
  },
  {
    slug: "phone-and-laptop-posture",
    category: "physio-posture",
    sort: 2,
    title: "Phone, laptop and driving posture",
    summary: "Practical ways to use a mobile phone and a laptop more comfortably, plus brief tips for driving posture, and why moving often matters more than finding one perfect position.",
    seoTitle: "Phone, Laptop and Driving Posture: Practical Tips",
    seoDescription: "Comfortable ways to use a mobile phone and laptop, simple driving posture tips, and what the evidence says about 'text neck' and perfect posture.",
    body: `Mobile phones and laptops have changed how we sit and stand. Many people spend hours a day looking down at a phone, working on a laptop on a sofa, or driving long distances. Neck and shoulder stiffness after long phone or laptop sessions is common. The good news is that small changes, and especially regular movement, can make a real difference to comfort.

## Why it matters

A laptop's screen and keyboard are joined together, so if the keyboard is at a comfortable height the screen is usually too low, and you bend your neck to see it. Looking down at a phone for long periods does the same. Holding a phone between your ear and shoulder can strain the neck. Healthdirect Australia notes that using your phone for long periods can strain your neck.

Long drives add another challenge: sitting in one position with limited chance to move.

Feeling stiff after long periods in one position is very common. It does not mean your spine is damaged, and the term "text neck" describes discomfort rather than a disease.

## What good looks like

**Mobile phone**
- Bring the phone up towards eye level rather than dropping your head down to it. Resting your elbows on a table or on your body can help.
- Use a headset or speakerphone for long calls instead of holding the phone with your shoulder.
- Switch hands and positions often when scrolling or texting.
- Use voice typing for longer messages.

**Laptop**
- For long sessions, raise the laptop so the top of the screen is near eye level, using a laptop stand or a pile of sturdy books, and use a separate keyboard and mouse.
- If you cannot raise the screen, take more frequent breaks and change position often.
- Sit at a table on a chair with back support, rather than on a bed, sofa or the floor, for longer work.

**Driving (briefly)**
- Adjust the seat so you can reach the pedals fully without stretching, with your knees slightly bent.
- Keep your back supported by the seat back, and adjust the headrest so it sits level with the back of your head.
- Hold the steering wheel with relaxed arms and elbows slightly bent.
- On long journeys, stop regularly to get out, walk and stretch, and to rest for safety.

## Common mistakes

- Using a laptop on your lap or in bed for hours.
- Scrolling on a phone with the head bent forward for long, unbroken periods.
- Cradling the phone between ear and shoulder.
- Driving for hours without stopping.
- Thinking that one "correct" position, held still all day, is the goal.

## Small changes that help

- **Set reminders to move.** A phone alarm or app can remind you to stand, walk or change position.
- **Move during calls.** Walk around while talking on the phone, using a headset.
- **Raise the screen.** A laptop stand or books, and a separate keyboard, can make long laptop sessions more comfortable.
- **Lift your eyes.** Look into the distance often to rest your eyes and your neck.
- **Use the phone less in one position.** Lying on your side or back, sitting, standing and walking all spread the load.
- **Stay active.** Regular physical activity helps your body cope with daily demands.
- **Try gentle neck movement.** Your physiotherapist may suggest [neck mobility](/physiotherapy/exercises/neck-mobility-exercise) during breaks.

## What the evidence says

S> There is no strong evidence that one perfect posture prevents neck pain from phone or laptop use. Comfort, variety of positions and regular breaks seem to matter more.

[evidence:limited] Research on "text neck" is mixed, and looking down at a phone has not been clearly shown to cause long-term neck damage.
[evidence:limited] Extra short breaks may reduce neck and arm discomfort for people who do a lot of keyboard work, but the studies are small and of low quality.
[evidence:limited] Changing your equipment or training in posture, on its own, has not been clearly shown to prevent neck and arm pain in screen workers.

Because the evidence is limited, it is best to treat these tips as ways to stay comfortable rather than strict rules.

## When to see a professional

!> See a physiotherapist or doctor if neck, shoulder or arm pain does not settle after a few weeks, keeps returning, or comes with headaches, numbness, tingling or weakness in the arms or hands. Get urgent medical help for neck pain with fever and a stiff neck, severe sudden headache, new weakness, or pain after a fall or road accident. You can [find a physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.`,
    references: refs(R.hdPosture, R.hseDsePosture, R.hseDseBreaks, R.cochraneOffice, R.nhsNeck),
    related: ["sitting-posture-and-desk-setup", "neck-pain", "whiplash", "neck-mobility-exercise"],
  },
  {
    slug: "lifting-safely",
    category: "physio-posture",
    sort: 3,
    title: "Lifting safely at home and at work",
    summary: "Practical tips for lifting and carrying at home and at work, including children, shopping and water containers, and an honest look at what research says about lifting technique and back pain.",
    seoTitle: "Lifting Safely at Home and at Work",
    seoDescription: "Practical tips for lifting and carrying children, shopping and loads at work, plus what research says about lifting technique and back pain.",
    body: `Lifting and carrying are part of everyday life: picking up a child, bringing home shopping, carrying water containers or gas cylinders, moving furniture, or handling loads at work. Your back is strong and designed to bend and lift. Planning a lift well and avoiding loads that are too heavy for you can make lifting more comfortable and reduce the chance of strain.

## Why it matters

Back pain is very common, and it is one of the leading causes of disability worldwide. Many people worry that bending or lifting will "damage" their back. In fact, most back pain is not caused by serious damage, and staying active is one of the most helpful things you can do. Still, lifting loads that are too heavy, awkward or far from the body, especially when tired or rushed, can lead to strains.

## What good looks like

These tips are based on workplace safety guidance from the UK Health and Safety Executive. They can be adapted to the task.

**Before you lift**
- **Think first.** Where is the load going? Is the path clear? Do you need help or a trolley?
- **Test the weight.** Rock or tip the load gently to see how heavy it is before lifting.
- **Split heavy loads** into smaller ones when you can, for example two half-filled bags instead of one full bag.

**During the lift**
- Stand close to the load with your feet apart, one foot slightly forward, for a stable base.
- Bend your hips and knees as feels natural to you, and get a firm grip.
- Keep the load close to your waist, with the heaviest side next to your body.
- Lift smoothly, without jerking.
- Turn by moving your feet rather than twisting your back while holding the load.
- Put the load down, then adjust its position if needed.

**At home**
- **Children:** Get close to the child before lifting, and avoid lifting a child out of a cot or car seat at arm's length. Encourage older toddlers to climb up onto your lap or a step.
- **Shopping:** Use a trolley or bag with wheels, and spread bags evenly between both hands.
- **Water containers, buckets and gas cylinders:** Use a trolley or ask for help, and fill water containers partly if they are too heavy.

## Common mistakes

- Lifting something heavy without testing the weight first.
- Holding the load away from the body.
- Twisting while lifting or carrying.
- Lifting in a hurry, when very tired, or with a slippery or uneven floor.
- Carrying all the shopping in one hand.
- Being afraid to bend at all; fear of movement can make back pain harder to manage.

## Small changes that help

- **Use aids.** Trolleys, wheeled bags and lifting equipment at work reduce the load.
- **Ask for help.** Two people can share an awkward or heavy load.
- **Store heavy items** between knee and shoulder height, so you lift less from the floor or overhead.
- **Pace yourself.** Take breaks during repeated lifting, such as moving house.
- **Stay strong and active.** Regular activity, including strengthening exercises, helps your body cope with everyday lifting. A physiotherapist can suggest exercises suited to you.

## What the evidence says

S> Lifting technique alone is not the whole answer. Planning the task, reducing the load, using equipment and staying generally active all play a part.

[evidence:moderate] Training workers in "correct" lifting technique, or giving them lifting aids, on their own, has not been shown to prevent back pain, according to a Cochrane review.
[evidence:limited] There is no strong evidence that one single "correct" way to bend or lift prevents back pain for everyone.
[evidence:moderate] For people with back pain, staying active and continuing daily activities is generally recommended over bed rest.

This does not mean lifting technique is useless. Good handling helps alongside sensible changes to the task, the load and the workplace. Employers have a responsibility to reduce manual handling risks at work.

## When to see a professional

!> See a physiotherapist or doctor if back pain after lifting does not ease within a few weeks, keeps returning, or spreads down a leg with numbness or tingling. Get urgent medical help, by calling 112 in India, 000 in Australia, or your local emergency number, for back pain with new loss of bladder or bowel control, numbness in the groin or buttocks, new or worsening leg weakness, or severe pain after a fall or accident. You can [find a physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.

[[find-help]]`,
    references: refs(R.hseHandling, R.hseManual, R.cochraneLifting, R.nhsBack, R.whoMsk),
    related: ["lower-back-pain", "posture-for-farm-and-manual-work", "physiotherapy-red-flags", "occupational-rehabilitation"],
  },
  {
    slug: "posture-for-farm-and-manual-work",
    category: "physio-posture",
    sort: 4,
    title: "Posture for farm and manual work",
    summary: "Practical tips for staying comfortable during agricultural, factory and other manual work, including bending, repetitive tasks, tools, working in heat and taking rest breaks.",
    seoTitle: "Posture for Farm and Manual Work: Practical Tips",
    seoDescription: "Practical tips for farm, factory and manual workers: bending, lifting, repetitive tasks, tools, working in heat, rest breaks and when to get help.",
    body: `Farm work, factory work, construction, loading and other manual jobs are physically demanding. In Punjab and across India, many families work long hours in the fields during sowing and harvest, often in strong heat. Bending to transplant paddy, cutting and carrying crops, lifting sacks of grain or fertiliser, milking, using hand tools and doing the same movement many times a day can all leave the back, neck, shoulders, wrists and knees sore. A few practical changes can make the work more comfortable and reduce strain.

## Why it matters

Back pain and other musculoskeletal conditions are among the leading causes of disability worldwide, according to the World Health Organization, and they can affect a person's ability to work and earn. Manual workers are often exposed to heavy lifting, long periods of bending or squatting, repetitive movements, vibration from machinery and heat. These loads add up over a day and over a season.

Muscle soreness after hard work is common and usually settles. Pain that keeps coming back or stops you working deserves attention.

## What good looks like

**Bending, squatting and kneeling**
- Change position often: switch between bending, squatting, kneeling on a pad and standing.
- Use long-handled tools where possible to reduce bending.
- Use a small stool or knee pad for low work such as weeding or milking.

**Lifting and carrying**
- Plan the lift, test the weight, and keep the load close to your body. See [lifting safely](/physiotherapy/posture/lifting-safely).
- Use trolleys, wheelbarrows, carts or tractors for heavy sacks and loads, and share heavy loads with another person.
- Smaller sacks or partly filled containers are easier to handle.

**Repetitive work**
- Swap between different tasks during the day so the same muscles are not working all the time.
- Use both sides of the body where you can, for example switching hands.
- Keep tools sharp and well maintained, so less force is needed.
- Choose tools with comfortable handles that fit your hand.

**Factory and standing work**
- Set the work surface at a height that suits you, if possible, so you are not stooping or reaching up.
- Use a mat or supportive footwear for long periods of standing, and change position often.

**Heat**
- Work during cooler hours of the day when possible, and rest in the shade.
- Drink water regularly, before you feel very thirsty.
- Wear a hat and loose, light-coloured clothing.
- Watch for signs of heat illness in yourself and others: heavy sweating, dizziness, headache, muscle cramps, nausea, or feeling weak.

## Common mistakes

- Working for long stretches bent over without standing up or changing position.
- Lifting heavy sacks alone when help or equipment is available.
- Ignoring early signs of heat illness to "finish the job".
- Using blunt or damaged tools that need extra force.
- Skipping meals, water and rest during busy seasons.
- Continuing to work through pain that is getting worse.

## Small changes that help

- **Take short, regular rest breaks**, ideally in the shade, and stand up and stretch after bending work.
- **Share and rotate tasks** within the family or team.
- **Prepare the body for the season.** Staying active during quieter months can help you cope with harvest work.
- **Look after tools and equipment.** Sharp tools, working trolleys and well-maintained machinery reduce effort.
- **Plan the day** around the heat.
- **Use gentle movement.** Your physiotherapist may suggest movements such as the [cat-camel](/physiotherapy/exercises/cat-camel-spine-mobility) or [wrist and finger mobility](/physiotherapy/exercises/wrist-and-finger-mobility) to ease stiffness.

## What the evidence says

S> No single "correct" working posture protects everyone. Reducing heavy loads, using equipment, varying tasks and taking breaks are more practical goals than holding a perfect position.

[evidence:moderate] Training in lifting technique alone, or providing lifting aids alone, has not been shown to prevent back pain in workers, according to a Cochrane review. Changes to the work itself also matter.
[evidence:limited] Extra rest breaks may reduce discomfort, mainly in studies of keyboard workers; there is little research in farm workers.
[evidence:strong] Very hot conditions increase the risk of heat illness, and rest, shade and water help protect against it.

Most research on work posture comes from high-income countries and office settings. We need more studies of farm and manual workers in India.

## When to see a professional

!> See a physiotherapist or doctor if pain from work does not settle after a few weeks, keeps returning, stops you working, or comes with numbness, tingling or weakness. Get urgent medical help for back pain with new loss of bladder or bowel control, numbness in the groin or buttocks, new leg weakness, or pain after a fall or a tractor or machinery accident.

E> Heatstroke is an emergency. If someone working in the heat becomes confused, collapses, has a seizure, or is very hot and stops sweating, call 112 in India, 000 in Australia, or your local emergency number. Move them to shade, cool them with water and fanning, and give sips of water if they are awake.

[[find-help]]

You can [find a physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.`,
    references: refs(R.hseHandling, R.cochraneLifting, R.nhsHeat, R.whoHeat, R.whoMsk),
    related: ["lifting-safely", "lower-back-pain", "occupational-rehabilitation", "physiotherapy-red-flags"],
  },
];
