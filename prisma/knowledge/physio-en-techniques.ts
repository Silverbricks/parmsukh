// Physiotherapy Knowledge – English seed content: treatment techniques, physiotherapy through life, safety,
// rehabilitation and the Physiotherapy FAQs. Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedArticle, SeedFaq, PhysioCategorySlug } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nhsPhysio: "Physiotherapy – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/physiotherapy/",
  hdPhysio: "Physiotherapy – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthcare-and-services/roles-and-specialties/physiotherapy",
  niceNg59: "Low back pain and sciatica in over 16s: recommendations (NG59) – NICE, 2016, updated 2020. https://www.nice.org.uk/guidance/ng59/chapter/Recommendations",
  niceNg226: "Osteoarthritis in over 16s: recommendations (NG226) – NICE, 2022. https://www.nice.org.uk/guidance/ng226/chapter/Recommendations",
  niceNg193: "Chronic pain (primary and secondary) in over 16s: recommendations (NG193) – NICE, 2021. https://www.nice.org.uk/guidance/ng193/chapter/Recommendations",
  niceNg249: "Falls: assessment and prevention in older people and in people 50 and over at higher risk: recommendations (NG249) – NICE, 2025. https://www.nice.org.uk/guidance/ng249/chapter/Recommendations",
  nhsTens: "TENS (transcutaneous electrical nerve stimulation) – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/transcutaneous-electrical-nerve-stimulation-tens/",
  hdTens: "TENS – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/treatments-and-self-care/tens",
  cochraneUltrasound: "Therapeutic ultrasound for osteoarthritis of the knee or hip – Cochrane, accessed 2026. https://www.cochrane.org/evidence/CD003132_therapeutic-ultrasound-osteoarthritis",
  dryNeedlingAE: "Adverse events associated with therapeutic dry needling – International Journal of Sports Physical Therapy (PubMed Central, US NIH), 2020. https://pmc.ncbi.nlm.nih.gov/articles/PMC7015026/",
  cochraneTaping: "Kinesio taping for rotator cuff disease – Cochrane, accessed 2026. https://www.cochrane.org/evidence/CD012720_kinesio-taping-rotator-cuff-disease",
  cochraneAquatic: "Aquatic exercise for people with osteoarthritis of the knee or hip – Cochrane, accessed 2026. https://www.cochrane.org/evidence/CD005523_aquatic-exercise-people-osteoarthritis-knee-or-hip",
  cochraneFalls: "Exercise for preventing falls in older people living in the community – Cochrane, accessed 2026. https://www.cochrane.org/evidence/CD012424_exercise-preventing-falls-older-people-living-community",
  whoFalls: "Falls – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/falls",
  whoRehab: "Rehabilitation – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/rehabilitation",
  whoActivity: "Physical activity – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  nhsBack: "Back pain – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/back-pain/",
  nhsSciatica: "Sciatica – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/sciatica/",
  nhsSprains: "Sprains and strains – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/sprains-and-strains/",
  hdSprains: "Sprains and strains – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/accidents-and-injuries/sprains-and-strains",
  nhsStroke: "Symptoms of a stroke – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/stroke/symptoms/",
  nhsKnee: "Knee pain – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/knee-pain/",
  nhsFrozen: "Frozen shoulder – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/frozen-shoulder/",
  nhsCramps: "Leg cramps – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/leg-cramps/",
  nhsPregnancyExercise: "Exercise in pregnancy – NHS (UK), accessed 2026. https://www.nhs.uk/pregnancy/keeping-well/exercise/",
  bhcExerciseSafety: "Exercise safety – Better Health Channel (Victoria, Australia), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/exercise-safety",
  ahpraRegister: "Registers of practitioners – Australian Health Practitioner Regulation Agency (Ahpra), accessed 2026. https://www.ahpra.gov.au/Registration/Registers-of-Practitioners.aspx",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Physiotherapy – treatment techniques, through life, safety, rehabilitation. Educational only: no diagnosis, assessment, exercise prescription or doses. Awaiting physiotherapist review. */
export const PHYSIO_TECHNIQUES: SeedArticle<PhysioCategorySlug>[] = [
  // ------------------------------------------------------------------ Treatment techniques
  {
    slug: "manual-therapy",
    category: "physio-techniques",
    sort: 1,
    title: "Manual therapy",
    summary: "Manual therapy is hands-on treatment such as joint mobilisation and soft tissue techniques. It can ease pain and stiffness for some people, and works best as part of a plan that includes exercise.",
    seoTitle: "Manual Therapy in Physiotherapy: What to Expect",
    seoDescription: "What manual therapy is, including joint mobilisation and soft tissue work, how it is thought to work, possible risks and what the evidence says.",
    facts: `Type: Hands-on treatment
Includes: Joint mobilisation, manipulation, soft tissue techniques
Usually given with: Exercise and advice
Evidence: Moderate when combined with exercise; limited on its own`,
    body: `Manual therapy means a physiotherapist uses their hands to move, press on or stretch parts of your body. It is one of the oldest parts of physiotherapy and is often what people picture when they think of a "physio". Today it is usually one part of a wider plan, not a treatment on its own.

## What it is

Manual therapy covers several hands-on techniques:

- **Joint mobilisation** – slow, controlled movements of a joint, often small and repeated, within or near the joint's normal range.
- **Manipulation** – a quick, small movement of a joint. Not every physiotherapist uses this, and it is not suitable for everyone.
- **Soft tissue techniques** – massage and pressure on muscles, tendons and the tissue around them.
- **Passive stretching** – the physiotherapist gently moves a body part to stretch muscles or joints while you relax.

## Why it is used

Physiotherapists may use manual therapy to:

- ease pain for a short time so that moving feels easier
- reduce stiffness in a joint or the muscles around it
- help you start or continue an exercise programme
- check how a joint or muscle responds to movement, which helps with assessment

## How it is thought to work

Researchers are still studying exactly how manual therapy works. It is thought that hands-on treatment may change how the nervous system processes pain signals for a while, relax tight muscles, and make people feel more confident to move. It does not "put bones back in place", and the effects are usually short-term. This is why it is normally combined with exercise, which builds longer-lasting strength and movement.

## Who may benefit

Manual therapy may be part of a plan for people with:

- [lower back pain](/physiotherapy/conditions/lower-back-pain) and [neck pain](/physiotherapy/conditions/neck-pain)
- stiff joints, such as after an injury or with [knee osteoarthritis](/physiotherapy/conditions/knee-osteoarthritis)
- shoulder stiffness, such as [frozen shoulder](/physiotherapy/conditions/frozen-shoulder)

Your physiotherapist decides whether it is suitable for you after assessing you.

## What happens during treatment

Your physiotherapist will first ask about your symptoms and health, and examine the area. They should explain what they plan to do and ask for your consent before touching you. You may be asked to lie or sit in a comfortable position. Some techniques feel like pressure or gentle rocking; others may feel uncomfortable for a moment. You can ask them to stop at any time. You will usually be given advice and exercises to continue at home.

## Possible risks

Most side effects are mild and short-lived, such as soreness, aching or tiredness for a day or two. Serious problems are rare, but manipulation of the neck carries a small risk of serious complications, which is why physiotherapists check your history carefully first.

## When it should be avoided

Manual therapy, especially manipulation, may not be suitable if you have:

- a suspected broken bone, or bones weakened by osteoporosis or cancer
- an infection, or a hot, red, swollen joint
- a bleeding disorder or take blood-thinning medicines (tell your physiotherapist)
- any of the [red flag symptoms](/physiotherapy/safety/physiotherapy-red-flags), which need medical care first

## What the evidence says

[evidence:moderate] For low back pain, manual therapy may help when it is part of a treatment package that includes exercise.
[evidence:moderate] For osteoarthritis, manual therapy may be considered alongside therapeutic exercise.
[evidence:limited] Used on its own, without exercise, there is not enough evidence that manual therapy gives lasting benefit for back pain or osteoarthritis.

S> UK guidance from NICE says manual therapy (manipulation, mobilisation or soft tissue techniques such as massage) can be considered for low back pain and sciatica, but only as part of a treatment package that includes exercise. NICE's osteoarthritis guidance says the same, and explains that there is not enough evidence to support manual therapy alone.

## Questions to ask your physiotherapist

- Why do you think manual therapy will help me?
- Which technique will you use, and how might it feel?
- What side effects should I expect, and which ones should I report?
- What exercises or activities will go with this treatment?
- How will we know if it is working?`,
    references: refs(R.niceNg59, R.niceNg226, R.nhsPhysio, R.nhsBack),
    related: ["therapeutic-exercise", "lower-back-pain", "how-physiotherapy-works"],
  },
  {
    slug: "therapeutic-exercise",
    category: "physio-techniques",
    sort: 2,
    title: "Therapeutic exercise",
    summary: "Therapeutic exercise is movement chosen by a physiotherapist to improve strength, flexibility, balance and fitness. It has the strongest research support of all physiotherapy treatments for many common problems.",
    seoTitle: "Therapeutic Exercise and Stretching in Physiotherapy",
    seoDescription: "What therapeutic exercise and stretching involve, why physiotherapists use them, possible risks, and what the evidence says.",
    facts: `Type: Active treatment (you do the work)
Includes: Strengthening, stretching, balance, fitness and functional exercise
Evidence: Strong for osteoarthritis and falls prevention
Key point: Tailored by your physiotherapist`,
    body: `Therapeutic exercise is exercise with a purpose: specific movements and activities chosen to help a particular problem. Unlike most other treatments, you do the work, with your physiotherapist guiding, checking and adjusting the plan. For many common conditions it is the core of physiotherapy treatment.

## What it is

Therapeutic exercise can include:

- **Strengthening** – using body weight, bands, weights or everyday objects to build muscle strength.
- **Stretching and flexibility** – gentle, sustained movements to keep muscles and joints moving well.
- **Range of movement exercise** – moving a joint through its comfortable range, often after injury or surgery.
- **Balance and coordination** – activities that challenge your steadiness (see [gait and balance training](/physiotherapy/treatment-techniques/gait-and-balance-training)).
- **Aerobic fitness** – walking, cycling or swimming to improve heart and lung fitness.
- **Functional exercise** – practising real tasks, such as getting up from a chair, climbing stairs or lifting.

You can see examples in the [exercise library](/physiotherapy), but these are for learning only. Your physiotherapist chooses which exercises suit you.

## Why it is used

Exercise can reduce pain, improve how well joints move, build strength and stamina, improve balance, and help people return to work, sport and daily life. It also gives you something you can keep doing yourself, which supports long-term health.

## How it is thought to work

Muscles, tendons, bones and even cartilage adapt to the loads placed on them. Gradually increasing activity helps these tissues become stronger and more tolerant. Exercise also changes how the nervous system processes pain, improves circulation and mood, and builds confidence in moving.

## Who may benefit

Almost everyone, with the right plan. Therapeutic exercise is used for back and neck pain, osteoarthritis, sports injuries, recovery after surgery or fractures, stroke and other neurological conditions, heart and lung conditions, pregnancy-related problems, and for older people who want to stay strong and avoid falls.

## What happens during treatment

Your physiotherapist assesses how you move, then explains which exercises they suggest and why. They will show you how to do each one, watch your technique, and decide how much and how often is right for you. As you improve, they change the plan. Sessions may be one-to-one, in a group, or as a home programme with check-ins.

## Possible risks

Some muscle soreness or a short-term increase in pain is common when starting new exercise, especially with osteoarthritis. This usually settles. Exercising too hard too soon, or with poor technique, can cause strains. Read [exercising safely](/physiotherapy/safety/exercising-safely) for warning signs.

## When it should be avoided

Exercise is rarely completely off limits, but it may need to wait or be changed if you have:

- chest pain, severe breathlessness, dizziness or an irregular heartbeat
- a fever or acute illness
- a recent injury or surgery where your surgeon or physiotherapist has set limits
- any [red flag symptoms](/physiotherapy/safety/physiotherapy-red-flags)

## What the evidence says

[evidence:strong] For people with osteoarthritis, therapeutic exercise tailored to the person is a core treatment recommended by NICE.
[evidence:strong] Exercise programmes that mainly involve balance and functional training reduce falls in older people living in the community.
[evidence:moderate] Supervised group exercise programmes are recommended by NICE for people with chronic primary pain.
[evidence:limited] Stretching before exercise has not been shown to reliably prevent injury, although it may feel good and help some people prepare.

S> NICE recommends offering therapeutic exercise tailored to the person's needs to everyone with osteoarthritis, and explains that joint pain may increase at first but regular exercise brings benefits over time. A Cochrane review found exercise reduced the rate of falls in older people by around 23%. The Better Health Channel notes there is not a lot of evidence that stretching and warming up prevent injury.

## Questions to ask your physiotherapist

- What is each exercise meant to help?
- How will I know if I am doing it correctly?
- What amount of discomfort is acceptable, and what means I should stop?
- How and when will the programme change?
- What can I do if I miss sessions or find an exercise too hard?`,
    references: refs(R.niceNg226, R.cochraneFalls, R.niceNg193, R.bhcExerciseSafety),
    related: ["exercising-safely", "how-rehabilitation-works", "gait-and-balance-training", "knee-osteoarthritis"],
  },
  {
    slug: "electrotherapy-and-tens",
    category: "physio-techniques",
    sort: 3,
    title: "Electrotherapy and TENS",
    summary: "Electrotherapy uses small electrical currents. TENS may give some people short-term pain relief, but major guidelines do not recommend it for long-term back pain, osteoarthritis or chronic primary pain.",
    seoTitle: "TENS and Electrotherapy: Uses, Risks and Evidence",
    seoDescription: "What TENS and other electrotherapy are, how they are thought to ease pain, who should not use them, and what the evidence honestly says.",
    facts: `Type: Electrical stimulation through the skin
Common form: TENS (transcutaneous electrical nerve stimulation)
Effect: Short-term pain relief for some people
Avoid with: Pacemaker, epilepsy, pregnancy (unless advised)`,
    body: `Electrotherapy is a group of treatments that pass small electrical currents through the skin. The most common type is TENS, a small battery-powered machine that some people use at home. Others, such as interferential therapy and muscle stimulation, are used in clinics.

## What it is

- **TENS (transcutaneous electrical nerve stimulation)** – sticky pads on the skin connected by wires to a small device. It produces a tingling feeling and is used for pain relief.
- **Interferential therapy** – a clinic machine that uses two currents that meet in the tissues.
- **Neuromuscular electrical stimulation (NMES)** – currents that make a muscle contract, sometimes used when a muscle is very weak, for example after surgery or a stroke.

## Why it is used

TENS is used to ease pain for a short time, such as period pain, labour pain, or pain from an injury or arthritis. Muscle stimulation may be used to help weak muscles start working again as part of rehabilitation.

## How it is thought to work

TENS is thought to work by stimulating nerves so that pain messages are partly blocked before they reach the brain, and by encouraging the body to release its own natural painkillers called endorphins. Any effect usually lasts only while the machine is on or shortly after. TENS does not work for everyone and does not treat the cause of pain.

## Who may benefit

Some people find TENS helpful for short-term pain relief, such as during labour or after an injury, especially if it helps them stay active. Muscle stimulation may help some people in rehabilitation after surgery or neurological conditions, as decided by their physiotherapist.

## What happens during treatment

Your physiotherapist will check your skin and ask about your health. They place the pads near the painful area, turn the device on slowly and increase it until you feel a strong but comfortable tingling. It should never be painful. If you use TENS at home, ask a physiotherapist where to place the pads and how to use it safely.

## Possible risks

TENS is generally low risk when used correctly. Some people get itchy, red or irritated skin where the pads sit. If this happens, turn the machine off and remove the pads.

## When it should be avoided

Health services advise not to use TENS if you:

- have a pacemaker or another implanted heart device
- have epilepsy
- are pregnant, unless your doctor, midwife or physiotherapist has advised it
- have a new pain whose cause is not known – get it checked first

Do not place pads on broken, infected or numb skin, on the neck, mouth or eyes, or on the chest and back at the same time. Do not use TENS while sleeping, in the bath or shower, or while driving or using machinery.

## What the evidence says

[evidence:limited] TENS may reduce pain during or shortly after use for some people.
[evidence:none] NICE does not recommend TENS or interferential therapy for low back pain or sciatica.
[evidence:none] NICE does not recommend TENS for osteoarthritis or for chronic primary pain, because there is not enough evidence of benefit.

S> Electrotherapy is much less well supported than exercise. NICE guidance for low back pain, osteoarthritis and chronic primary pain says TENS should not be offered. Healthdirect Australia notes some evidence that TENS reduces pain during or right after treatment. If you try it, think of it as short-term pain relief that may help you stay active, not as a treatment for the underlying problem.

## Questions to ask your physiotherapist

- Why do you suggest electrotherapy for me?
- Is there an exercise-based treatment that might help more?
- Is TENS safe with my health conditions and medicines?
- Where should the pads go, and how long should one session last?
- How will we know whether it is helping?`,
    references: refs(R.nhsTens, R.hdTens, R.niceNg59, R.niceNg226, R.niceNg193),
    related: ["therapeutic-ultrasound", "therapeutic-exercise", "benefits-and-limits-of-physiotherapy"],
  },
  {
    slug: "therapeutic-ultrasound",
    category: "physio-techniques",
    sort: 4,
    title: "Therapeutic ultrasound",
    summary: "Therapeutic ultrasound uses sound waves applied through the skin. It has been widely used for decades, but the evidence that it helps is weak for most conditions, and major guidelines advise against it for back pain and osteoarthritis.",
    seoTitle: "Therapeutic Ultrasound: What the Evidence Really Says",
    seoDescription: "What therapeutic ultrasound is, how it is meant to work, its risks, and why guidelines say the evidence is weak for most uses.",
    facts: `Type: Sound-wave treatment through the skin
Not the same as: Ultrasound scans used for imaging
Evidence: Weak for most uses
Guidelines: Not recommended by NICE for low back pain or osteoarthritis`,
    body: `Therapeutic ultrasound is a treatment, not a scan. A physiotherapist moves a small handheld head over the skin, using gel, to send sound waves into the tissues below. It was very common in physiotherapy clinics for many years. Today, many physiotherapists use it less, because research has not shown clear benefits for most problems.

## What it is

The machine produces sound waves at a frequency too high to hear. The treatment head is moved slowly over the area with a gel in between to help the waves pass into the tissues. It can be given as a continuous beam or in short pulses.

## Why it is used

Ultrasound has been used for soft tissue injuries, tendon problems, joint pain and stiffness. The aim is to reduce pain and help tissues heal.

## How it is thought to work

It is thought that the sound waves gently warm the tissues and increase blood flow, and that pulsed ultrasound may affect cells involved in healing. These ideas come mostly from laboratory studies. Studies in people have not consistently shown that these effects lead to less pain or faster recovery.

## Who may benefit

The evidence does not clearly identify a group who benefits. A small number of low-quality studies suggest some people with knee osteoarthritis may feel less pain, but the results are uncertain. If ultrasound is offered, it should be alongside treatments with stronger evidence, such as [therapeutic exercise](/physiotherapy/treatment-techniques/therapeutic-exercise).

## What happens during treatment

You sit or lie comfortably. The physiotherapist puts gel on the skin and moves the treatment head over the area for a few minutes. Most people feel nothing, or slight warmth. Tell the physiotherapist straight away if it feels hot or painful.

## Possible risks

When used correctly by a trained person, side effects are uncommon. Possible problems include skin irritation from the gel and, if the head is held still or the setting is too high, discomfort or heat injury. Ultrasound can also take up treatment time that could be used for more effective care.

## When it should be avoided

Ultrasound is generally not used:

- over a pregnant abdomen or the lower back during pregnancy
- over areas with known or suspected cancer
- over areas with reduced feeling or poor circulation
- over the eyes, or over an implanted electrical device such as a pacemaker
- over open wounds or infected areas

## What the evidence says

[evidence:limited] A Cochrane review found that ultrasound may reduce knee osteoarthritis pain a little, but the trials were small and low quality, so the size of any effect is uncertain.
[evidence:none] NICE says ultrasound should not be offered for low back pain or sciatica.
[evidence:none] NICE says ultrasound should not be offered for osteoarthritis or for chronic primary pain, because there is not enough evidence of benefit.

S> Therapeutic ultrasound is a good example of a treatment that became popular before strong research was done. Later reviews have found weak or no evidence of meaningful benefit for most uses, and UK NICE guidelines for low back pain, osteoarthritis and chronic primary pain all advise against it. It is reasonable to ask your physiotherapist why they suggest it.

## Questions to ask your physiotherapist

- What evidence is there that ultrasound helps my condition?
- What else is in my treatment plan?
- Would my time be better spent on exercise or advice?
- Is it safe with my health conditions?
- How will we decide whether to continue?`,
    references: refs(R.cochraneUltrasound, R.niceNg59, R.niceNg226, R.niceNg193, R.nhsPhysio),
    related: ["electrotherapy-and-tens", "therapeutic-exercise", "benefits-and-limits-of-physiotherapy"],
  },
  {
    slug: "dry-needling",
    category: "physio-techniques",
    sort: 5,
    title: "Dry needling",
    summary: "Dry needling uses thin needles placed into muscles to try to ease pain and tightness. Minor soreness and bruising are common; serious problems such as a collapsed lung are rare but possible, so training and care matter.",
    seoTitle: "Dry Needling: How It Works, Risks and Evidence",
    seoDescription: "What dry needling involves, how it differs from acupuncture, its risks including rare pneumothorax, who should avoid it, and what the evidence says.",
    facts: `Type: Thin, solid needles into muscle
Common side effects: Soreness, bleeding, bruising
Rare serious risk: Pneumothorax (collapsed lung) near the chest
Practitioner: Should have specific additional training`,
    body: `Dry needling is a technique where a trained practitioner inserts very thin, solid needles into muscle. "Dry" means nothing is injected. It is used by some physiotherapists, usually as one small part of a wider treatment plan.

## What it is

The needles are similar to acupuncture needles. They are put into tight or tender areas of muscle, sometimes called trigger points. The needle may stay in for a short time or be moved gently in and out. Dry needling is based on Western ideas about muscles and nerves, while traditional acupuncture is based on Chinese medicine, but the techniques can look similar.

## Why it is used

Physiotherapists may use dry needling to try to reduce muscle pain and tightness, so that movement and exercise become easier. It is used for problems such as neck and shoulder pain, back pain and some long-term pain conditions.

## How it is thought to work

It is not fully understood. Ideas include the needle causing a brief muscle twitch that relaxes a tight area, changes in local blood flow, and effects on how the nervous system processes pain. Research has not confirmed which of these matters most.

## Who may benefit

Some adults with long-term muscle pain may find it helps for a while, particularly when combined with exercise. Your physiotherapist will decide whether it is suitable after assessing you, and you can always say no.

## What happens during treatment

Your physiotherapist should explain the procedure, its risks and alternatives, and ask for your consent. They clean the skin and use single-use, sterile needles. You may feel a small prick, a deep ache or a twitch in the muscle. Treatment usually takes a few minutes. Tell the practitioner if you feel faint or unwell.

## Possible risks

Minor side effects are common. In one large survey of physiotherapists, the most frequent were bleeding, bruising and pain during treatment. Soreness for a day or two afterwards is also common.

Serious problems are rare. The most important is a **pneumothorax** (collapsed lung), which can happen if a needle used around the chest, upper back, shoulder or lower neck goes too deep. Symptoms may start hours later.

!> Get urgent medical help if you develop chest pain, shortness of breath or a dry cough after dry needling, especially around the chest, shoulder or upper back. Call 112 in India, 000 in Australia, or your local emergency number if breathing is difficult.

Other rare risks include infection, nerve injury and fainting.

## When it should be avoided

Dry needling may not be suitable if you:

- have a strong fear of needles
- have a bleeding disorder or take blood-thinning medicines
- are pregnant (talk to your doctor and physiotherapist first)
- have a skin infection, wound or swelling at the site
- have a weakened immune system or a high risk of infection
- cannot give clear consent

## What the evidence says

[evidence:limited] NICE says a single course of acupuncture or dry needling may be considered for adults with chronic primary pain, under certain conditions.
[evidence:none] NICE says acupuncture or dry needling should not be offered for osteoarthritis.
[evidence:limited] Research on dry needling for other conditions is mixed and many studies are small.

S> Evidence for dry needling is limited and mixed, and it is not a first-line treatment for most problems. A 2020 survey of dry needling treatments found minor side effects were common, but major adverse events occurred in fewer than 1 in 1,000 treatments. In Australia, physiotherapists are registered by the Physiotherapy Board of Australia; ask any practitioner about their specific dry needling training.

## Questions to ask your physiotherapist

- What training do you have in dry needling?
- Why do you think it will help me, and what are the alternatives?
- Where will the needles go, and is that area near the lungs?
- What side effects should I watch for afterwards?
- What other treatment will go with it?`,
    references: refs(R.dryNeedlingAE, R.niceNg193, R.niceNg226, R.hdPhysio),
    related: ["manual-therapy", "therapeutic-exercise", "benefits-and-limits-of-physiotherapy"],
  },
  {
    slug: "taping",
    category: "physio-techniques",
    sort: 6,
    title: "Taping",
    summary: "Physiotherapists use rigid sports tape to support joints and stretchy kinesiology tape to try to ease pain. Taping is generally low risk, but good-quality evidence that it improves pain or recovery is lacking.",
    seoTitle: "Taping in Physiotherapy: Sports and Kinesiology Tape",
    seoDescription: "What sports tape and kinesiology tape are used for, how they are thought to work, skin risks, and why the evidence for taping is uncertain.",
    facts: `Types: Rigid sports tape, elastic kinesiology tape
Main risk: Skin irritation or allergy
Evidence: Very low to low certainty
Best used: Alongside exercise, not instead of it`,
    body: `Taping means sticking special tape onto the skin over or around a joint or muscle. You may have seen athletes with brightly coloured tape on their shoulders or knees. Physiotherapists use taping for support, comfort and sometimes to help people feel more confident moving.

## What it is

There are two main types:

- **Rigid (sports) tape** – firm, non-stretchy tape used to limit movement and support a joint, such as an ankle after a sprain.
- **Kinesiology tape** – thin, stretchy tape that moves with the skin. It is often applied in strips over muscles or around the kneecap or shoulder.

## Why it is used

Taping may be used to:

- support a joint during return to sport after an injury
- reduce pain during certain movements
- remind you about your posture or movement
- help you feel more confident while you rebuild strength

## How it is thought to work

Rigid tape works mechanically by restricting how far a joint can move. How kinesiology tape works is less clear. Suggested ideas include lifting the skin slightly, changing the signals the skin sends to the nervous system, and making people more aware of how they move. Studies comparing real tape with "fake" (sham) tape have mostly not shown clear differences.

## Who may benefit

Some people returning to sport after an [ankle sprain](/physiotherapy/conditions/ankle-sprain), and some people with knee or shoulder pain, find taping comfortable or reassuring. Taping is usually a short-term aid alongside [therapeutic exercise](/physiotherapy/treatment-techniques/therapeutic-exercise), not a treatment on its own.

## What happens during treatment

Your physiotherapist checks your skin, cleans and dries the area, and may trim hair. They apply the tape in a particular pattern and position. They should tell you how long to leave it on, how to remove it gently, and what to do if your skin reacts. They may teach you or a family member to apply it.

## Possible risks

The main risks involve the skin: itching, redness, blistering or an allergic reaction to the glue. Tape that is too tight can affect circulation. Remove the tape if you notice:

- itching, burning, blisters or a rash
- tingling, numbness, coldness or colour change below the tape
- increased pain or swelling

## When it should be avoided

Taping may not be suitable over:

- broken, fragile or sunburnt skin, or open wounds
- areas with reduced feeling, where you might not notice a problem
- areas with poor circulation or swelling from a blood clot
- skin known to react to adhesives

## What the evidence says

[evidence:limited] Rigid taping or bracing may help support an ankle when returning to activity after a sprain.
[evidence:limited] A Cochrane review found the effects of kinesiology taping on pain and function in rotator cuff (shoulder) disease are uncertain because the evidence is of very low certainty.
[evidence:none] There is no good evidence that taping on its own speeds up healing.

S> Taping is generally low risk and some people find it comfortable, but the research is weak. The Cochrane review of kinesiology taping for shoulder problems could not say whether it helps pain or function compared with fake taping or other treatments, and found little information on side effects. Taping should not replace exercise and advice.

## Questions to ask your physiotherapist

- What is the tape meant to do for me?
- How long should I keep it on?
- What should I do if my skin reacts?
- Can I learn to apply it myself, and do I need to?
- When will I no longer need it?`,
    references: refs(R.cochraneTaping, R.nhsSprains, R.hdPhysio),
    related: ["ankle-sprain", "sports-physiotherapy", "therapeutic-exercise"],
  },
  {
    slug: "heat-and-cold-therapy",
    category: "physio-techniques",
    sort: 7,
    title: "Heat and cold therapy",
    summary: "Ice packs and heat packs are simple ways to ease pain, swelling and stiffness. They are widely recommended for self-care, but they can burn the skin if used carelessly, and some people should avoid them.",
    seoTitle: "Heat and Cold Therapy: Safe Use of Ice and Heat Packs",
    seoDescription: "When ice or heat may help, how to avoid burns and cold injury, who should avoid them, and what the evidence says about heat and cold therapy.",
    facts: `Cold: Often used for new injuries, pain and swelling
Heat: Often used for stiffness and muscle spasm
Safety: Always wrap packs in a cloth; never sleep on them
Evidence: Limited, but widely recommended for comfort`,
    body: `Heat and cold are among the oldest pain-relief methods. Physiotherapists use them in clinics and often suggest them for home use. They are simple and cheap, but they still need care, because both can injure the skin.

## What it is

- **Cold therapy** – ice packs, a bag of frozen peas, cold gel packs or cold compresses.
- **Heat therapy** – heat packs, hot water bottles, warm towels or warm showers. Clinics may also use heated pads.

## Why it is used

Cold is usually used soon after an injury such as a [sprain or strain](/physiotherapy/conditions/ankle-sprain) to ease pain and reduce swelling. Heat is often used to relieve stiffness and muscle spasm, such as with long-standing back pain or a stiff shoulder. Both can make it easier to move and exercise.

## How it is thought to work

Cold narrows blood vessels and slows nerve signals, which can reduce swelling and numb pain for a while. Heat widens blood vessels, relaxes muscles and can make joints feel less stiff. Both also change the sensations the nervous system receives, which can reduce how strongly pain is felt. The effects are short-term.

## Who may benefit

Many people with everyday aches, new minor injuries or stiffness. UK NHS advice, for example, suggests an ice pack wrapped in a tea towel for pain and swelling, and a heat pack wrapped in a tea towel for joint stiffness or muscle spasms in back pain.

## What happens during treatment

In the clinic, your physiotherapist checks your skin and sensation first, wraps the pack in a cloth, and checks your skin during use. At home:

- always put a cloth between the pack and your skin
- keep sessions short – health services such as the NHS suggest no more than about 20 minutes at a time
- check your skin regularly
- never fall asleep on a heat pack, hot water bottle or ice pack
- for a new sprain or strain, the NHS advises avoiding heat for the first couple of days

## Possible risks

- **Burns** from heat packs, hot water bottles or microwaved wheat bags, especially if they are too hot, used too long or used on numb skin.
- **Cold injury and frostbite** if ice is placed directly on the skin or left on too long.
- Skin irritation or redness that does not fade.

Stop if your skin becomes very red, blistered, white, grey or numb, or if it hurts.

## When it should be avoided

Take extra care, or avoid heat and cold, if you:

- have reduced feeling in the skin, for example from diabetes or nerve damage
- have poor circulation or a circulation condition such as Raynaud's (for cold)
- have broken, fragile or infected skin
- cannot easily feel or report temperature, such as very young children, some older people, or people who are confused or very drowsy
- have a hot, red, swollen joint (avoid heat and get it checked)

## What the evidence says

[evidence:limited] Ice may help ease pain and swelling in the first few days after a sprain or strain, but the research on how much it helps is limited.
[evidence:limited] Heat may help ease stiffness and muscle spasm for some people with back pain.
[evidence:strong] Placing ice directly on the skin or using heat on numb skin can cause injury, so safe use matters.

S> Heat and cold are recommended by health services such as the NHS as simple self-care for comfort, mainly because they are cheap, easy and low risk when used safely. Good-quality research on their long-term benefit is limited. They work best as short-term relief that helps you keep moving.

## Questions to ask your physiotherapist

- Should I use heat, cold or neither for my problem?
- How long and how often is safe for me?
- Are there reasons heat or cold might not be safe for my skin or health?
- What should I do if my skin reacts?
- How does this fit with my exercises?`,
    references: refs(R.nhsSprains, R.nhsBack, R.nhsFrozen, R.nhsKnee),
    related: ["ankle-sprain", "lower-back-pain", "exercising-safely"],
  },
  {
    slug: "hydrotherapy",
    category: "physio-techniques",
    sort: 8,
    title: "Hydrotherapy",
    summary: "Hydrotherapy, or aquatic physiotherapy, means exercising in a warm pool under a physiotherapist's guidance. The water supports body weight, which can make movement easier, and research shows small short-term benefits for knee and hip osteoarthritis.",
    seoTitle: "Hydrotherapy (Aquatic Physiotherapy): Uses and Safety",
    seoDescription: "What hydrotherapy is, why warm-water exercise can help, who should avoid it, and what the evidence says about aquatic physiotherapy.",
    facts: `Setting: Warm, shallow pool
Led by: Physiotherapist or trained staff
Evidence: Moderate for small short-term benefit in knee and hip osteoarthritis
Screening: Needed before starting`,
    body: `Hydrotherapy, also called aquatic physiotherapy, is exercise and treatment done in water, usually in a specially heated pool. It is different from swimming lessons or spa treatments: it is planned and supervised by a physiotherapist for a health reason.

## What it is

Sessions take place in a pool that is warmer than a normal swimming pool and usually shallow enough to stand in. Your physiotherapist may guide you through walking, stretching, strengthening and balance activities in the water. Floats and other equipment may be used. Sessions may be individual or in small groups.

## Why it is used

Water supports part of your body weight, so joints carry less load. Warmth can help muscles relax. This means people who find exercise on land too painful or difficult can often move more freely in water. It may be used to build strength, improve movement and balance, and boost confidence before moving on to exercise on land.

## How it is thought to work

- **Buoyancy** reduces the load on joints.
- **Resistance** from the water makes muscles work as you move through it.
- **Warmth** may ease pain and stiffness.
- **Water pressure** around the body may help with swelling for some people.

## Who may benefit

Hydrotherapy may be part of care for people with osteoarthritis, back pain, some neurological conditions, recovery after some surgeries, and long-term pain. It can also help people who are anxious about falling on land. You do not need to be able to swim, but tell staff if you are nervous in water.

## What happens during treatment

Before you start, the physiotherapist checks your health to make sure the pool is safe for you. You shower before entering. Steps, ramps or a hoist may help you get in and out. A session is usually followed by rest and a drink of water, because warm water can make some people tired or light-headed.

## Possible risks

- slipping on wet floors when getting in or out
- feeling dizzy, faint or tired, especially after a warm session
- skin irritation from pool chemicals
- spreading infection if someone with an infection uses the pool

## When it should be avoided

Pool services screen people carefully. Hydrotherapy may not be suitable, or may need special precautions, if you have:

- a fever, infection, or recent vomiting or diarrhoea
- open or infected wounds
- uncontrolled heart failure, chest pain at rest or breathlessness at rest
- poorly controlled epilepsy or diabetes
- an allergy to pool chemicals
- incontinence (often manageable with planning – tell the staff)

Always follow the advice of the pool's physiotherapist.

## What the evidence says

[evidence:moderate] For knee and hip osteoarthritis, a Cochrane review found aquatic exercise gives small short-term improvements in pain, disability and quality of life compared with no exercise.
[evidence:limited] There is less research comparing water-based exercise with land-based exercise, and for many other conditions.

S> The Cochrane review of 13 trials found people who did aquatic exercise for knee or hip osteoarthritis had slightly less pain and disability at the end of the programme. The benefits were small, and exercise on land is also effective. Hydrotherapy can be a useful way to start being active when land-based exercise is too hard.

## Questions to ask your physiotherapist

- Why do you suggest water-based exercise for me?
- Is it safe with my health conditions and medicines?
- What should I bring, and how do I get in and out of the pool safely?
- How will I move on to exercise on land?
- Are there pool sessions near me, and what do they cost?`,
    references: refs(R.cochraneAquatic, R.nhsPhysio, R.hdPhysio, R.niceNg226),
    related: ["therapeutic-exercise", "hip-osteoarthritis", "knee-osteoarthritis"],
  },
  {
    slug: "gait-and-balance-training",
    category: "physio-techniques",
    sort: 9,
    title: "Gait and balance training",
    summary: "Gait and balance training helps people walk more safely and steadily. For older people, exercise focused on balance and everyday movement has strong evidence for reducing falls.",
    seoTitle: "Gait and Balance Training: Walking Safely, Fewer Falls",
    seoDescription: "What gait and balance training involves, who may benefit, risks and safety, and the strong evidence that balance exercise reduces falls in older people.",
    facts: `Focus: Walking pattern, balance, strength, confidence
Common users: Older people, after stroke or injury, neurological conditions
Evidence: Strong for reducing falls in older people
Includes: Walking aid advice where needed`,
    body: `"Gait" means the way you walk. Gait and balance training is physiotherapy that helps people walk more safely, steadily and confidently, and lowers the chance of falling. It is a major part of care for older people and after stroke, injury or surgery.

## What it is

Gait and balance training may include:

- practising standing and walking in different ways, such as turning, stepping over objects or walking on uneven ground
- balance activities that gradually become more challenging (see [standing balance practice](/physiotherapy/exercises/standing-balance-practice) for an example)
- strengthening the legs and trunk, such as practising [sit to stand](/physiotherapy/exercises/sit-to-stand)
- choosing, fitting and learning to use a walking aid such as a stick or frame
- practising getting up from the floor safely
- advice on footwear and home safety

## Why it is used

Falls are a major cause of injury and loss of independence. The World Health Organization reports that the risk of falling rises with problems in balance, strength, gait, vision and thinking, and with some medicines. Better walking and balance help people stay active, independent and confident.

## How it is thought to work

Balance depends on your muscles, joints, eyes, inner ear and brain working together. Practising challenging but safe tasks helps the body and brain improve how they control movement. Stronger leg muscles help you recover if you trip.

## Who may benefit

- older people, especially those who have fallen or feel unsteady
- people recovering from a stroke, or living with conditions such as Parkinson's disease or multiple sclerosis
- people after a leg injury, fracture or joint replacement
- people with dizziness from inner ear problems (see [vestibular physiotherapy](/physiotherapy/types/vestibular-physiotherapy))

## What happens during treatment

The physiotherapist watches you stand, walk and turn, and may use simple tests of balance and strength. They ask about falls, medicines, eyesight and your home. They then plan activities matched to your level, starting with support nearby and making them harder as you improve. Programmes work best when they continue over time and are regularly reviewed.

## Possible risks

The main risk is falling during practice, which is why training starts at a safe level, with something stable to hold and supervision where needed. Some people feel tired or have muscle soreness at first.

## When it should be avoided

Training may need to wait, or be changed, if you have:

- new dizziness, fainting or blackouts that have not been checked
- chest pain or severe breathlessness
- a new injury, sudden weakness or other [stroke signs](/physiotherapy/safety/physiotherapy-red-flags) – these need emergency care

## What the evidence says

[evidence:strong] Exercise programmes that mainly involve balance and functional training reduce the rate of falls in older people living in the community, by around 23% in a large Cochrane review.
[evidence:moderate] Tai chi may also reduce falls.
[evidence:limited] There is not enough evidence to say whether walking programmes alone reduce falls.

S> The World Health Organization and NICE recommend exercise that challenges balance and builds functional strength, with regular progress reviews, for older people at risk of falls. NICE's 2025 falls guideline recommends assessing gait and balance in people who have fallen, and offering a falls prevention exercise programme when there is a gait or balance problem.

## Questions to ask your physiotherapist

- What makes me more likely to fall, and what can we change?
- Do I need a walking aid, and how do I use it correctly?
- What can I practise safely at home, and with what support?
- What should I do if I fall?
- How long should I continue the programme?`,
    references: refs(R.cochraneFalls, R.whoFalls, R.niceNg249),
    related: ["geriatric-physiotherapy", "standing-balance-practice", "sit-to-stand", "physiotherapy-through-life"],
  },

  // ------------------------------------------------------------------ Age groups
  {
    slug: "physiotherapy-through-life",
    category: "physio-age-groups",
    sort: 1,
    title: "Physiotherapy through life",
    summary: "Physiotherapy can help people of every age, from babies and children to older adults. This guide explains how physiotherapy needs change through life and what to expect at each stage.",
    seoTitle: "Physiotherapy Through Life: Children to Older Adults",
    seoDescription: "How physiotherapy can help children, teenagers, adults, women, men and older people, and what to expect at each stage of life.",
    facts: `Ages: Babies to older adults
Children: Parent or guardian involved and gives consent
Women: Pregnancy, pelvic health and postnatal care
Older adults: Balance, strength, falls and independence`,
    body: `Physiotherapy is not just for athletes or people with back pain. People of all ages can have physiotherapy, including children and older people. What changes is the reason for seeing a physiotherapist and the way treatment is given. This guide gives a general picture of each life stage. Your physiotherapist will always tailor care to you.

## Children

Paediatric physiotherapists work with babies and children. They may help with:

- delays in reaching movement milestones such as sitting, crawling or walking
- conditions present from birth, or that affect the nerves and muscles, such as cerebral palsy
- recovery after injury, surgery or a long illness
- breathing problems in some conditions
- coordination difficulties

Treatment is usually play-based, so that it feels like games rather than exercise. A parent or guardian is closely involved: they give consent for assessment and treatment, stay during sessions, and learn activities to support the child at home. Older children should also be asked for their own agreement and have things explained in words they understand. See [paediatric physiotherapy](/physiotherapy/types/paediatric-physiotherapy).

i> Most children develop at their own pace, but if you are worried about how your child moves, sits, walks or plays, talk to your doctor, child health nurse or a paediatric physiotherapist.

## Teenagers

Teenagers grow quickly, play sport and spend long hours sitting and using phones. Physiotherapists commonly see teenagers for:

- **sports injuries** such as sprains, strains and knee or ankle problems
- **growth-related pain**, for example around the knee or heel where tendons attach to growing bone
- **posture and screen use** – see [phone and laptop posture](/physiotherapy/posture/phone-and-laptop-posture)
- returning safely to sport after injury

For teenagers under 18, parents or guardians are usually involved in decisions and consent, although rules about consent vary between countries. Teenagers should be included in planning their own care.

## Adults

Working-age adults often see a physiotherapist for:

- back and neck pain, including pain linked to desk work or manual work
- injuries at work, and help to return to work safely (see [occupational rehabilitation](/physiotherapy/types/occupational-rehabilitation))
- sports and fitness injuries
- recovery after surgery or fractures
- long-term conditions such as arthritis, heart or lung disease

The focus is often on keeping people active, working and doing the things that matter to them. Advice on [sitting and desk setup](/physiotherapy/posture/sitting-posture-and-desk-setup), [lifting](/physiotherapy/posture/lifting-safely) and [farm and manual work](/physiotherapy/posture/posture-for-farm-and-manual-work) may be part of care.

## Women

Women may see a physiotherapist at any age for the same reasons as everyone else, and also for:

- **pregnancy** – pelvic girdle pain, back pain and staying active safely
- **pelvic health** – bladder leakage, bowel problems, pelvic organ prolapse and pelvic pain
- **after birth (postnatal)** – recovering pelvic floor and tummy muscle strength, and returning to exercise
- bone health around and after menopause

Pelvic health physiotherapists have extra training in this area and will always explain any examination and ask for your consent first. See [women's health physiotherapy](/physiotherapy/types/womens-health-physiotherapy). The NHS advises that exercise is generally safe in pregnancy, but you should talk to your midwife or doctor about what is right for you.

## Men

Men commonly see physiotherapists for:

- **sport** – muscle strains, ligament injuries and tendon problems
- **occupational** problems – back pain and joint problems from physical or repetitive work
- recovery after surgery, including some pelvic health problems after prostate surgery
- heart and lung rehabilitation

Some men delay getting help for pain or injury. Getting advice early can make recovery easier.

## Older adults

As we age, muscle strength and balance tend to decline, and the risk of falls rises. Physiotherapists help older people to:

- improve **balance** and walking (see [gait and balance training](/physiotherapy/treatment-techniques/gait-and-balance-training))
- reduce the risk of **falls**, and recover confidence after a fall
- build **strength** for everyday tasks such as standing up, climbing stairs and carrying shopping
- manage arthritis and long-term pain
- stay **independent** at home, with advice on walking aids and home safety

[evidence:strong] For older people living in the community, exercise programmes that focus on balance and functional training reduce falls.

S> The World Health Organization notes that older people's risk of falling rises with problems in balance, strength, gait, vision and thinking, and recommends tailored exercise that challenges balance and improves functional strength. See [geriatric physiotherapy](/physiotherapy/types/geriatric-physiotherapy).

## At every age

Whatever your age, a good physiotherapist will listen to your goals, assess you, explain what they find, and agree a plan with you (or with a parent or guardian for a child). You can [find a verified physiotherapist on PARMSUKH](/practitioners?type=PHYSIOTHERAPY). PARMSUKH provides general education only and does not assess or treat.`,
    references: refs(R.nhsPhysio, R.hdPhysio, R.whoFalls, R.nhsPregnancyExercise, R.cochraneFalls),
    related: ["paediatric-physiotherapy", "geriatric-physiotherapy", "womens-health-physiotherapy", "gait-and-balance-training"],
  },

  // ------------------------------------------------------------------ Safety
  {
    slug: "physiotherapy-red-flags",
    category: "physio-safety",
    sort: 1,
    title: "Warning signs that need urgent medical care",
    summary: "Some symptoms are not a job for physiotherapy alone. Learn the red-flag warning signs, such as new loss of bladder control, leg weakness or stroke signs, that need emergency or urgent medical care straight away.",
    seoTitle: "Red Flags: When Pain Needs Urgent Medical Care",
    seoDescription: "Warning signs with back, neck or joint pain that need emergency care: bladder or bowel changes, saddle numbness, weakness, stroke signs and more.",
    facts: `Do not wait for: A physiotherapy appointment
Emergency numbers: 112 in India, 000 in Australia
Stroke signs: Face drooping, arm weakness, speech difficulty
Also urgent: Chest pain, breathlessness, suspected fracture`,
    body: `Most aches and pains, including most back pain, are not caused by anything serious. But a small number of symptoms can be signs of a serious problem that needs a doctor or hospital straight away. Physiotherapists call these "red flags". If you notice any of them, **do not wait for a physiotherapy appointment**.

E> Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department, if you have: new loss of bladder or bowel control, or new difficulty passing urine; numbness in the groin, genitals, bottom or inner thighs (the "saddle" area); new or worsening weakness in a leg or arm; severe pain after a fall or accident; a suspected broken bone; chest pain or breathlessness; or signs of a stroke – face drooping, arm weakness, or difficulty speaking. See a doctor urgently if pain comes with fever, unexplained weight loss, or you have a history of cancer.

[[find-help]]

## Bladder, bowel and saddle numbness

Back pain or sciatica with **new** problems controlling your bladder or bowels, difficulty passing urine, or numbness around your genitals, bottom or inner thighs, can be a sign that the nerves at the bottom of the spine are being squeezed. This is called cauda equina syndrome. It is rare but needs emergency hospital treatment to protect nerve function. Sciatica in both legs, or changes in sexual function, can also be warning signs.

## New or worsening weakness

Weakness that is new or getting worse – for example, your foot slapping down when you walk, your leg giving way, or difficulty gripping – needs urgent medical assessment, especially if it comes with back or neck pain. Weakness or numbness in both legs is an emergency.

## Pain after a fall or accident

Severe pain after a fall, car accident or sports collision needs medical assessment before any physiotherapy. Get emergency help if you heard a crack, a body part has changed shape or is at an odd angle, the area is numb or tingling, the skin is blue, grey or cold, or you cannot put any weight on it. These can be signs of a broken bone or a damaged blood supply. Do not drive yourself to hospital.

## Fever, weight loss or a history of cancer

Back or joint pain with fever, chills or feeling generally unwell can be a sign of infection. A hot, red, swollen joint with fever also needs urgent care. Pain with unexplained weight loss, pain that is worse at night or does not ease with rest, or new pain in someone who has had cancer, should be checked by a doctor soon, because rarely it can be linked to a serious illness.

## Chest pain and breathlessness

Chest pain, pain spreading to the arm, neck, jaw or back, or sudden breathlessness may be a heart or lung emergency. Do not assume it is a muscle strain. This includes breathlessness or chest pain after a needling treatment near the chest.

## Signs of a stroke

Remember **FAST**:

- **Face** – one side of the face may droop and it may be hard to smile
- **Arms** – weakness or numbness may make it hard to lift both arms
- **Speech** – words may be slurred or confused
- **Time** – call your emergency number straight away

Other signs include sudden weakness or numbness down one side, loss of vision, sudden confusion, dizziness or a severe headache. Get help even if the symptoms go away.

## What happens next

Physiotherapists are trained to look for red flags and will refer you to a doctor or hospital if they find any. But you know your body best between appointments. If something new and worrying happens, get medical help first. Once serious causes have been ruled out or treated, physiotherapy may play an important part in recovery.

S> These warning signs are drawn from NHS guidance on back pain, sciatica, sprains and strains, and stroke. NHS advice is to call an ambulance or go to the emergency department for loss of feeling around the genitals or anus, new bladder or bowel changes, or weakness or numbness in both legs with back pain, and to call straight away for stroke signs even if they stop.`,
    references: refs(R.nhsBack, R.nhsSciatica, R.nhsStroke, R.nhsSprains),
    related: ["exercising-safely", "lower-back-pain", "sciatica"],
  },
  {
    slug: "exercising-safely",
    category: "physio-safety",
    sort: 2,
    title: "Exercising safely",
    summary: "Six simple safety rules for exercising with a health problem or injury, how to tell normal discomfort from warning signs, and when to stop and get help.",
    seoTitle: "Exercising Safely: Pain, Warning Signs and When to Stop",
    seoDescription: "Six safety rules for exercise, how to tell normal discomfort from harm, and the warning signs that mean you should stop and get medical help.",
    facts: `Key idea: Some discomfort can be normal; sharp or worsening pain is not
Stop for: Chest pain, severe breathlessness, dizziness, new numbness or weakness
Best guide: Your own physiotherapist's advice
Emergency: 112 in India, 000 in Australia`,
    body: `Being active is one of the best things you can do for your health. The benefits of staying active far outweigh the risks for most people. But when you have pain, an injury or a health condition, it helps to know how to exercise safely. The exercises shown on PARMSUKH are for learning only. Your physiotherapist decides which exercises, and how much, are right for you.

## Six rules for exercising safely

1. **Follow your own physiotherapist's plan.** They have assessed you and know your condition. If general advice you read differs from what they told you, ask them.
2. **Start gently and build up gradually.** Doing too much too soon is a common cause of injury. Increase the amount slowly, as your physiotherapist advises.
3. **Use good technique.** Move in a slow, controlled way. Avoid bouncing while stretching. Ask your physiotherapist to check you are doing exercises correctly.
4. **Listen to your body.** Avoid or change any exercise that causes sharp or increasing pain, and tell your physiotherapist. Do not ignore signals of fatigue, discomfort or pain.
5. **Prepare well.** Wear suitable shoes and clothes, use safe equipment, drink water, and take extra care in very hot or cold weather.
6. **Know when to stop and get help.** Stop straight away for the warning signs below.

## Pain and harm are not the same thing

When you start exercising an injured or stiff area, some discomfort is common and does not usually mean you are causing damage. For example, NICE notes that joint pain may increase when people with osteoarthritis first start exercise, and that regular exercise is still beneficial. Muscles may also ache for a day or two after new activity.

In general, these are usually **acceptable**, but check with your physiotherapist:

- mild aching or stiffness during or after exercise that settles within a day or so
- muscles feeling tired or a little sore the next day

These are **warning signs** to stop and talk to your physiotherapist:

- sharp, stabbing or severe pain
- pain that keeps getting worse during the exercise
- pain or swelling that is clearly worse the next day and does not settle
- a joint locking, giving way or feeling unstable
- new pins and needles or numbness

## When to stop immediately

E> Stop exercising and get medical help straight away if you have chest pain or pain spreading to the neck, jaw or arm; extreme breathlessness; a very fast or irregular heartbeat; feeling faint or dizzy; sudden weakness, numbness or difficulty speaking; or any of the [red-flag symptoms](/physiotherapy/safety/physiotherapy-red-flags). Call 112 in India, 000 in Australia, or your local emergency number in an emergency.

[[find-help]]

## Special situations

Talk to your doctor, midwife or physiotherapist before starting new exercise if you:

- are pregnant or have recently given birth
- have heart or lung disease, diabetes, high blood pressure or another long-term condition
- have recently had surgery, a fracture or an injury
- are older and have had falls or feel unsteady

## What the evidence says

[evidence:strong] Regular physical activity has major health benefits for people of all ages, and the benefits outweigh the risks for most people.
[evidence:limited] Stretching and warming up have not been shown to reliably prevent injuries, though warming up may reduce muscle soreness.

S> The Better Health Channel advises stopping exercise and seeking medical help for chest pain, extreme breathlessness or a very rapid or irregular heartbeat, and warns that trying to "work through" an injury can delay healing. The World Health Organization recommends regular physical activity for everyone. For general everyday activity ideas, see [staying active every day](/library/natural-wellness/staying-active-every-day).`,
    references: refs(R.bhcExerciseSafety, R.whoActivity, R.niceNg226),
    related: ["physiotherapy-red-flags", "therapeutic-exercise", "how-rehabilitation-works"],
  },

  // ------------------------------------------------------------------ Rehabilitation
  {
    slug: "how-rehabilitation-works",
    category: "physio-rehabilitation",
    sort: 1,
    title: "How rehabilitation works",
    summary: "Rehabilitation helps people recover movement, strength and independence after injury, surgery or illness. This guide explains seven general stages that recovery often passes through, and why your physiotherapist sets your own pace.",
    seoTitle: "How Rehabilitation Works: Stages of Recovery Explained",
    seoDescription: "A plain guide to the general stages of physiotherapy rehabilitation, from understanding your condition to long-term maintenance, and common programmes.",
    facts: `What it is: Care that helps people function as well as possible
Stages: Seven general stages (an educational guide only)
Who sets the pace: Your physiotherapist and you, together
Common areas: Back, neck, joints, sport, surgery, stroke, falls, pregnancy`,
    body: `Rehabilitation is the process of getting back to doing the things that matter to you after an injury, surgery or illness, or when a long-term condition makes everyday life harder. The World Health Organization describes it as care that helps a child, adult or older person to be as independent as possible in everyday activities, education, work and family life.

!> The seven stages below are an **educational framework** to help you understand rehabilitation. They are not a treatment plan. Real recovery is rarely a straight line, stages overlap, and every person is different. Your physiotherapist assesses you and decides when and how you move forward.

## The seven general stages

### 1. Understanding the condition

Recovery starts with understanding what has happened and what to expect. Knowing which activities are safe, which to avoid for now, and what normal recovery feels like reduces worry and helps you take part in your own care. Reliable information, such as the [conditions guides](/physiotherapy), can help, but your own health professional's explanation matters most.

### 2. Professional assessment

A physiotherapist asks about your symptoms, health, work, home and goals, and examines how you move. They look for any [warning signs](/physiotherapy/safety/physiotherapy-red-flags) that need a doctor. Together you agree on goals, such as walking to the market, lifting a child or returning to sport.

### 3. Early rehabilitation

In the early phase the focus is often on easing pain and swelling, protecting healing tissues, and keeping gentle movement where it is safe. After surgery, this follows your surgeon's instructions. Advice on rest, positioning and staying as active as is safe is common.

### 4. Improving movement and strength

As healing progresses, your physiotherapist gradually introduces exercises to restore movement, build strength and improve balance and control. The amount and difficulty increase step by step, based on how you respond. See [therapeutic exercise](/physiotherapy/treatment-techniques/therapeutic-exercise).

### 5. Functional training

This stage practises real-life tasks: standing up, climbing stairs, carrying, bending, walking further, or sport-specific and work-specific movements. The aim is to make strength and movement useful in daily life.

### 6. Returning to normal activities

You gradually return to work, household tasks, hobbies or sport. Your physiotherapist may advise on a graded return, changes to how you do tasks, or equipment, and may test whether you are ready for more demanding activities.

### 7. Long-term maintenance

Many people benefit from continuing some exercise and healthy habits after formal treatment ends, to keep their gains and lower the chance of the problem coming back. Your physiotherapist can help you plan this.

## How long does rehabilitation take?

There is no single answer. Recovery time depends on the condition, how severe it is, your general health, age, and the support and time you have. Some people recover in weeks; others need months, and some long-term conditions need ongoing management. Your physiotherapist can give you a realistic, personal outlook, and it may change as you progress.

## Common rehabilitation programmes

Physiotherapists provide rehabilitation for many situations, including:

- back pain and neck pain
- shoulder, knee, hip and ankle problems
- sports injuries
- after a fracture (broken bone)
- after surgery, such as joint replacement or ligament repair
- stroke and other neurological conditions, such as Parkinson's disease or multiple sclerosis
- falls prevention and balance problems
- mobility and independence for older people
- work injuries and return to work
- pregnancy-related and postnatal problems

Each programme is designed around the person, not just the diagnosis. You can read about different [types of physiotherapy](/physiotherapy), such as [orthopaedic and post-surgical physiotherapy](/physiotherapy/types/orthopaedic-and-post-surgical-physiotherapy) and [neurological physiotherapy](/physiotherapy/types/neurological-physiotherapy).

## Your part in rehabilitation

Rehabilitation works best as a partnership. You can help by:

- asking questions until you understand your plan
- doing the activities your physiotherapist recommends, as advised
- telling them honestly what is helping and what is not
- reporting new or worrying symptoms early
- involving family or carers where helpful

## What the evidence says

[evidence:strong] Rehabilitation, including exercise, helps people recover function after many injuries, illnesses and surgeries, and is a core part of health care according to the World Health Organization.
[evidence:strong] For older people, exercise programmes with balance and functional training reduce falls.

S> The World Health Organization says anybody may need rehabilitation at some point in their lives, that it is person-centred, with interventions chosen to match each person's goals and preferences, and that it can reduce the impact of many health conditions and support healthy ageing. To start, you can [find a verified physiotherapist on PARMSUKH](/practitioners?type=PHYSIOTHERAPY).`,
    references: refs(R.whoRehab, R.nhsPhysio, R.cochraneFalls),
    related: ["therapeutic-exercise", "how-physiotherapy-works", "orthopaedic-and-post-surgical-physiotherapy", "exercising-safely"],
  },
];

/** Physiotherapy FAQs. Educational only: no diagnosis, assessment, exercise prescription or doses. Awaiting physiotherapist review. */
export const PHYSIO_FAQS: SeedFaq<PhysioCategorySlug>[] = [
  {
    sort: 1,
    category: "physio-back",
    question: "Why does my back hurt?",
    answer: `Back pain is very common, and often there is no single clear cause. Common reasons include a strained muscle or ligament, stiffness, or a nerve being irritated, and very rarely a serious illness. Most back pain improves within a few weeks, and staying gently active usually helps more than bed rest. A doctor or physiotherapist can assess your back; PARMSUKH cannot tell you the cause. Get emergency help for back pain with new bladder or bowel problems, numbness around the genitals or bottom, or weakness in the legs.`,
    references: refs(R.nhsBack),
    article: "lower-back-pain",
  },
  {
    sort: 2,
    category: "physio-knee",
    question: "Why are my knees stiff?",
    answer: `Knee stiffness has many possible causes, such as osteoarthritis (more common in older people), a recent injury, swelling in the joint, or not moving much for a while. Only a doctor or physiotherapist who examines you can say what is behind it. Get advice from a doctor urgently if your knee is very swollen, hot and red, locks or gives way, or you cannot put weight on it.`,
    references: refs(R.nhsKnee),
    article: "knee-osteoarthritis",
  },
  {
    sort: 3,
    category: "physio-shoulder",
    question: "What is frozen shoulder?",
    answer: `Frozen shoulder is a condition where the tissue around the shoulder joint becomes inflamed, then tightens, causing pain and stiffness that make it hard to move the arm. It can last for months or sometimes years, but the pain and stiffness usually go away eventually. Treatment may include pain relief and gentle exercises guided by a physiotherapist. A doctor or physiotherapist needs to examine your shoulder to tell whether this is the cause of your symptoms.`,
    references: refs(R.nhsFrozen),
    article: "frozen-shoulder",
  },
  {
    sort: 4,
    category: "physio-back",
    question: "What is sciatica?",
    answer: `Sciatica is pain, tingling, numbness or weakness caused by irritation or pressure on the sciatic nerve, which runs from the lower back down the back of each leg. The pain is usually felt in the buttock and leg, often more than in the back. It usually gets better within a few weeks to a few months. Get emergency help if you have sciatica in both legs, numbness around your genitals or bottom, or new problems with your bladder or bowels.`,
    references: "",
    article: "sciatica",
  },
  {
    sort: 5,
    category: "physio-other-conditions",
    question: "Why do I get muscle cramps?",
    answer: `Muscle cramps are sudden, painful tightenings of a muscle, often in the calf, and are usually harmless. They can be linked to ageing, hard exercise (especially in heat), pregnancy, not drinking enough fluids, some medicines, and sometimes no clear reason. Do not stop any prescribed medicine on your own – talk to your doctor if you think a medicine may be involved. See a doctor if cramps disturb your sleep, last longer than 10 minutes, or come with numbness or swelling.`,
    references: refs(R.nhsCramps),
    article: "muscle-cramps",
  },
  {
    sort: 6,
    category: "physio-posture",
    question: "How can I improve my posture?",
    answer: `There is no single "perfect" posture. Changing position often, taking regular movement breaks, and setting up your desk, chair and screen comfortably usually matter more than holding one position. Staying active and keeping your muscles strong also helps you sit and stand comfortably. If posture-related pain continues, a physiotherapist can assess you and give advice that suits your body and work.`,
    references: "",
    article: "sitting-posture-and-desk-setup",
  },
  {
    sort: 7,
    category: "physio-about",
    question: "What is the difference between a physiotherapist and an orthopaedic doctor?",
    answer: `A physiotherapist is a health professional who assesses movement and treats problems mainly through exercise, hands-on treatment, advice and education. An orthopaedic doctor (orthopaedic surgeon) is a medical doctor who specialises in bones and joints, and can order scans, prescribe medicines, give injections and perform surgery. They often work together: for example, a physiotherapist may refer you to a doctor if surgery or tests may be needed, and a surgeon may refer you for physiotherapy after an operation.`,
    references: "",
    article: "physiotherapist-or-orthopaedic-doctor",
  },
  {
    sort: 8,
    category: "physio-about",
    question: "What happens at the first physiotherapy appointment?",
    answer: `At your first appointment, the physiotherapist asks about your symptoms, medical history, lifestyle and goals. With your consent, they may look at and feel the affected area and check your movement, strength, flexibility and balance. They then explain what they think is happening, discuss treatment options, and agree a plan with you. It helps to wear comfortable clothes and bring a list of your medicines and any scan or test reports.`,
    references: refs(R.nhsPhysio, R.hdPhysio),
    article: "how-physiotherapy-works",
  },
  {
    sort: 9,
    category: "physio-about",
    question: "How do I find a qualified physiotherapist?",
    answer: `You can [find verified physiotherapists on PARMSUKH](/practitioners?type=PHYSIOTHERAPY). Whoever you see, ask about their qualifications and registration, because rules differ between countries and, in India, between states. In Australia, all physiotherapists must be registered with the Physiotherapy Board of Australia, and you can check their registration on the public register run by Ahpra. In the UK, physiotherapists must be registered with the Health and Care Professions Council (HCPC).`,
    references: refs(R.ahpraRegister, R.nhsPhysio),
    article: "what-is-physiotherapy",
  },
  {
    sort: 10,
    category: "physio-ankle-foot",
    question: "What should I do after a sports injury?",
    answer: `Stop playing straight away. For a minor sprain or strain, health services such as the NHS advise protecting the injury, resting it, using an ice pack wrapped in a cloth, light compression and keeping it raised for the first few days, and avoiding heat, alcohol and massage at first. Get emergency help if you heard a crack, the area has changed shape, is numb, blue or cold, or you cannot put any weight on it. If it is not improving, see a doctor or physiotherapist before returning to sport.`,
    references: refs(R.nhsSprains, R.hdSprains),
    article: "ankle-sprain",
  },
  {
    sort: 11,
    category: "physio-about",
    question: "Do I need a doctor's referral to see a physiotherapist?",
    answer: `It depends on where you live and how you are paying. In Australia, you do not need a referral to see a physiotherapist privately, although a doctor's referral may be needed for some Medicare-funded care. In the UK, many areas let you refer yourself to NHS physiotherapy. In India and elsewhere, rules and insurance requirements vary, so check with the physiotherapist, your insurer or your employer's health scheme before you book.`,
    references: refs(R.hdPhysio, R.nhsPhysio),
    article: "what-is-physiotherapy",
  },
  {
    sort: 12,
    category: "physio-about",
    question: "Can PARMSUKH tell me which exercises to do?",
    answer: `No. PARMSUKH provides general education only, and the exercises shown on the site are examples to help you learn. It does not assess, diagnose or prescribe exercises. A physiotherapist needs to assess you before recommending which exercises suit you and how much to do. You can [find a verified physiotherapist on PARMSUKH](/practitioners?type=PHYSIOTHERAPY).`,
    references: "",
    article: "how-physiotherapy-works",
  },
];
