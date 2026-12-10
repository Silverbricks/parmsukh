// Physiotherapy Knowledge Centre – English seed content: "About physiotherapy" and "Types of physiotherapy".
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedArticle, PhysioCategorySlug } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  hdPhysio: "Physiotherapy – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthcare-and-services/roles-and-specialties/physiotherapy",
  hdRehab: "Rehabilitation after illness or injury – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthcare-and-services/roles-and-specialties/rehabilitation-after-illness-or-injury",
  hdGp: "The role of a GP – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthcare-and-services/roles-and-specialties/the-role-of-a-gp",
  hdBack: "Back pain – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/symptoms/aches-and-pains/back-pain",
  hdDizzy: "Dizziness – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/symptoms/dizziness",
  hdCp: "Cerebral palsy – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/disability-and-developmental-disorders/cerebral-palsy",
  nhsPhysio: "Physiotherapy – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/physiotherapy/",
  nhsStrokeSymptoms: "Stroke: symptoms – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/stroke/symptoms/",
  nhsStrokeRecovery: "Stroke: recovery – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/stroke/recovery/",
  nhsParkinsons: "Parkinson's disease: treatment – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/parkinsons-disease/treatment/",
  nhsVertigo: "Vertigo – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/vertigo/",
  nhsCp: "Cerebral palsy: treatment – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/cerebral-palsy/treatment/",
  nhsKnee: "Knee replacement: recovery – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/knee-replacement/recovery/",
  nhsHip: "Hip replacement – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/hip-replacement/",
  nhsSprains: "Sprains and strains – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/sprains-and-strains/",
  nhsFalls: "Falls – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/falls/",
  nhsPregPelvic: "Pelvic pain in pregnancy – NHS (UK), accessed 2026. https://www.nhs.uk/pregnancy/common-symptoms/pelvic-pain/",
  nhsIncontinence: "Urinary incontinence – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/urinary-incontinence/",
  nhsCarpal: "Carpal tunnel syndrome – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/carpal-tunnel-syndrome/",
  bhcPhysio: "Physiotherapist – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/serviceprofiles/physiotherapist-service",
  bhcPelvic: "Pelvic floor – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/pelvic-floor",
  pbbPelvic: "Pelvic floor exercises – Pregnancy, Birth and Baby (Australian Government), accessed 2026. https://www.pregnancybirthbaby.org.au/pregnancy/nutrition-and-lifestyle/pelvic-floor-exercises",
  csp: "What is physiotherapy? – Chartered Society of Physiotherapy (UK), accessed 2026. https://www.csp.org.uk/careers-jobs/what-physiotherapy",
  pba: "Physiotherapy Board of Australia – Ahpra, accessed 2026. https://www.physiotherapyboard.gov.au/",
  prsNcahp: "The National Commission for Allied and Healthcare Professions Bill, 2020 (passed 2021) – PRS Legislative Research (India), accessed 2026. https://prsindia.org/billtrack/the-national-commission-for-allied-and-healthcare-professions-bill-2020",
  aoa: "What does orthopaedics involve? – Australian Orthopaedic Association, accessed 2026. https://aoa.org.au/for-patients/celebrating-orthopaedics/what-does-orthopaedics-involve",
  whoRehab: "Rehabilitation – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/rehabilitation",
  whoMsk: "Musculoskeletal health – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/musculoskeletal-conditions",
  whoFalls: "Falls – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/falls",
  whoAgeing: "Ageing and health – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/ageing-and-health",
  whoCopd: "Chronic obstructive pulmonary disease (COPD) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/chronic-obstructive-pulmonary-disease-%28copd%29",
  niceBack: "Low back pain and sciatica in over 16s: assessment and management (NG59) – NICE, 2016 (updated). https://www.nice.org.uk/guidance/ng59",
  niceOa: "Osteoarthritis in over 16s: diagnosis and management (NG226) – NICE, 2022. https://www.nice.org.uk/guidance/ng226",
  niceStroke: "Stroke rehabilitation in adults (NG236) – NICE, 2023. https://www.nice.org.uk/guidance/ng236",
  niceCopd: "Chronic obstructive pulmonary disease in over 16s: diagnosis and management (NG115) – NICE, 2018 (updated). https://www.nice.org.uk/guidance/ng115",
  nicePelvic: "Pelvic floor dysfunction: prevention and non-surgical management (NG210) – NICE, 2021. https://www.nice.org.uk/guidance/ng210",
  niceFalls: "Falls: assessment and prevention in older people and in people 50 and over at higher risk (NG249) – NICE, 2025. https://www.nice.org.uk/guidance/ng249",
  niceWork: "Workplace health: long-term sickness absence and capability to work (NG146) – NICE, 2019. https://www.nice.org.uk/guidance/ng146",
  cochraneFalls: "Exercise for preventing falls in older people living in the community – Cochrane, 2019. https://www.cochrane.org/evidence/CD012424_exercise-preventing-falls-older-people-living-community",
  niamsSport: "Sports injuries – National Institute of Arthritis and Musculoskeletal and Skin Diseases (US NIH), accessed 2026. https://www.niams.nih.gov/health-topics/sports-injuries",
  nidcd: "Balance disorders – National Institute on Deafness and Other Communication Disorders (US NIH), accessed 2026. https://www.nidcd.nih.gov/health/balance-disorders",
  mlpCardiac: "Cardiac rehabilitation – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/cardiacrehabilitation.html",
  mlpHand: "Hand injuries and disorders – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/handinjuriesanddisorders.html",
  asht: "Patients: what does a hand therapist provide? – American Society of Hand Therapists, accessed 2026. https://www.asht.org/patients",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Physiotherapy – about and types. Educational only: no diagnosis, assessment, exercise prescription or doses. Awaiting physiotherapist review. */
export const PHYSIO_ARTICLES_ABOUT: SeedArticle<PhysioCategorySlug>[] = [
  // ================================================================== About physiotherapy
  {
    slug: "what-is-physiotherapy",
    category: "physio-about",
    sort: 1,
    title: "What is physiotherapy?",
    summary: "Physiotherapy is a regulated health profession that uses movement, exercise, hands-on care and advice to help people move better, manage pain and recover after injury, illness or surgery.",
    seoTitle: "What Is Physiotherapy? A Plain-Language Guide",
    seoDescription: "What physiotherapists do, how your muscles, bones, joints and nerves work together, who physiotherapy can help, and how the profession is regulated.",
    facts: `Also called: Physio, physical therapy
Who provides it: Registered physiotherapists
Main tools: Movement, exercise, hands-on care, education and advice
Who it can help: Children, adults and older people`,
    body: `Physiotherapy (often called "physio", and "physical therapy" in some countries) is a health profession that helps people move and function as well as they can. Physiotherapists use movement, exercise, hands-on techniques, education and advice to help with pain, stiffness, weakness, injury and disability.

This page explains what physiotherapists do, how your body moves, who physiotherapy can help and how the profession is regulated.

## What a physiotherapist does

A physiotherapist is a university-trained health professional. In Australia, healthdirect describes physiotherapists as registered healthcare practitioners who **assess, diagnose, manage and treat** a broad range of conditions affecting the bones, muscles, nerves, lungs and other body systems.

In everyday terms, a physiotherapist will usually:

- **Listen** to your story: what happened, what hurts, and what you are finding hard to do
- **Examine** how you move, including strength, flexibility, balance and posture
- **Explain** what they think is going on, in words you can understand
- **Work with you** on a plan, which may include exercise, hands-on care, advice and education
- **Check your progress** and change the plan as you improve
- **Refer you** to a doctor or another professional if something needs a different kind of care

Physiotherapists work in many places: hospitals, community health centres, private clinics, sports clubs, aged care homes, schools, workplaces and people's own homes. Some also offer telephone or video appointments.

## How your body moves, in simple terms

Movement is teamwork between several parts of your body:

- **Bones** form the frame of your body and protect organs such as the brain and heart.
- **Joints** are where two bones meet, such as the knee, hip or shoulder. They let your body bend, twist and turn.
- **Muscles** pull on bones to create movement. They also hold you upright and steady.
- **Tendons** are strong cords that connect muscles to bones.
- **Ligaments** are tough bands that connect bones to other bones and keep joints stable.
- **Nerves** carry messages between your brain and the rest of your body. They tell muscles when to work and send back information about touch, position and pain.

When any part of this system is injured, worn, weak or not getting the right messages, movement can become painful or difficult. Physiotherapy looks at the whole picture, not just the sore spot.

## Who physiotherapy can help

People of all ages can see a physiotherapist, including babies, children and older people. The NHS notes that physiotherapy can ease pain and improve movement if you have an injury, illness or disability. Common reasons include:

- **Pain and stiffness**, such as back pain, neck pain or joint pain
- **Injuries**, such as sprains, strains and sports injuries
- **Recovery after surgery**, such as a joint replacement or a repaired ligament
- **Problems with mobility**, such as difficulty walking, climbing stairs or getting up from a chair
- **Conditions affecting the brain and nerves**, such as stroke or Parkinson's disease
- **Breathing and heart conditions**, such as COPD or recovery after a heart problem
- **Pregnancy and after birth**, such as pelvic pain or bladder leakage
- **Older age**, including balance problems and fear of falling
- **Disability**, to help people stay as active and independent as possible

## Preventing problems, not just treating them

Physiotherapy is not only for when something has already gone wrong. Physiotherapists also give advice on staying active, lifting safely, setting up a comfortable workstation and keeping strong and steady as you get older. The aim is to lower the chance of injury and help you keep doing what matters to you.

The World Health Organization (WHO) estimates that about **2.4 billion people** worldwide live with a health condition that could benefit from rehabilitation, and that about **1.71 billion people** live with musculoskeletal conditions such as back pain, neck pain and osteoarthritis. Physiotherapists are one of the main professions providing this care.

## A regulated profession

In many countries physiotherapy is a regulated profession. This means there are rules about training, registration and professional conduct, which help protect the public.

- **Australia:** all physiotherapists must be registered with the **Physiotherapy Board of Australia**, through the Australian Health Practitioner Regulation Agency (Ahpra). You can check a physiotherapist's registration on the public register.
- **United Kingdom:** physiotherapists must be registered with the Health and Care Professions Council (HCPC). Members of the Chartered Society of Physiotherapy use the letters MCSP.
- **India:** the National Commission for Allied and Healthcare Professions Act, 2021 lists physiotherapists among the allied and healthcare professions it covers. It provides for a national commission, State Councils and registers of qualified professionals. These arrangements are still being put in place and can differ between states, so ask your physiotherapist about their qualifications and registration.

!> On PARMSUKH, physiotherapists are verified before they are listed. You can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) near you. This website gives general education only: it does not diagnose, assess or prescribe exercises.

## What physiotherapy is not

Physiotherapy is not a quick fix. It usually works best when you take an active part, for example by practising the movements and following the advice you agree on together. It does not replace a doctor when you need medical tests, medicines or surgery, and a good physiotherapist will tell you when you need to see one.

E> If you have sudden severe pain after a fall or accident, chest pain, trouble breathing, or signs of a stroke (face drooping, arm weakness, speech difficulty), call 112 in India, 000 in Australia, or your local emergency number. Do not wait for a physiotherapy appointment.

[[find-help]]

## Learn more

- [How physiotherapy works, step by step](/physiotherapy/about/how-physiotherapy-works)
- [Benefits and limits of physiotherapy](/physiotherapy/about/benefits-and-limits-of-physiotherapy)
- [Physiotherapist or orthopaedic doctor: who should I see?](/physiotherapy/about/physiotherapist-or-orthopaedic-doctor)`,
    references: refs(R.hdPhysio, R.nhsPhysio, R.bhcPhysio, R.whoRehab, R.prsNcahp),
    related: ["how-physiotherapy-works", "benefits-and-limits-of-physiotherapy", "physiotherapist-or-orthopaedic-doctor", "physiotherapy-through-life"],
  },
  {
    slug: "how-physiotherapy-works",
    category: "physio-about",
    sort: 2,
    title: "How physiotherapy works: what to expect",
    summary: "A step-by-step guide to physiotherapy: the first consultation, physical assessment, planning, treatment and exercises, checking progress and staying well, plus what to bring and questions to ask.",
    seoTitle: "How Physiotherapy Works: What to Expect",
    seoDescription: "What happens at a physiotherapy appointment, from first consultation to recovery, what to wear and bring, and good questions to ask your physiotherapist.",
    facts: `Steps: Consultation, assessment, planning, treatment, progress checks, maintenance
Referral needed: Often not (check local rules and insurance)
Your role: Active partner in decisions and practice`,
    body: `Many people feel unsure before their first physiotherapy appointment. Knowing what usually happens can make it easier to relax and get the most from your visit. Every physiotherapist works a little differently, but most care follows six broad steps.

## Step 1: Initial consultation

Your first appointment starts with a conversation. The NHS explains that at your first appointment the physiotherapist will ask about your symptoms, medical history and lifestyle. Expect questions such as:

- What is the problem, and when and how did it start?
- What makes it better or worse?
- How is it affecting your sleep, work, family life or hobbies?
- What other health conditions do you have, and what medicines do you take?
- Have you had any scans, tests or operations?
- What would you most like to get back to doing?

Your physiotherapist will also check for warning signs that need a doctor's attention first. This is a normal part of safe care.

## Step 2: Physical assessment

Next, the physiotherapist looks at how your body moves. This may include watching you walk, sit, stand or bend; checking how far your joints move; testing strength, balance and reflexes; and gently feeling the area that hurts. They will explain what they are doing and ask for your permission before touching you. You can ask to stop at any time.

## Step 3: Treatment planning

Using what they have learned, your physiotherapist will explain what they think is going on and talk with you about treatment options. Together you agree on goals, such as walking to the market without pain, lifting a grandchild, returning to cricket or getting back to work. The NHS notes that the physiotherapist will also advise you about the number of sessions you may need. Plans can change as you progress.

## Step 4: Treatment and exercises

Treatment is tailored to you. It may include:

- **Exercise and movement** to build strength, flexibility, balance and confidence ([therapeutic exercise](/physiotherapy/treatment-techniques/therapeutic-exercise))
- **Hands-on techniques** such as joint mobilisation or soft tissue work ([manual therapy](/physiotherapy/treatment-techniques/manual-therapy))
- **Education and advice** about your condition, pain, posture, activity and pacing
- **Other aids** such as [taping](/physiotherapy/treatment-techniques/taping), splints, walking aids, or [heat and cold](/physiotherapy/treatment-techniques/heat-and-cold-therapy)

Much of the progress usually happens between appointments, through the activities you practise at home. Your physiotherapist will show you how to do these safely and check your technique.

i> PARMSUKH does not give exercise programmes or doses. Any exercises in our library are for general education. Your own physiotherapist decides what is right for you.

## Step 5: Progress monitoring

At follow-up visits your physiotherapist will ask how things are going and recheck how you move. If you are improving, they may make activities more challenging. If you are not improving as expected, they may change the plan, look for other causes, or suggest you see a doctor or another specialist. Tell them honestly what you have and have not managed to do: this helps them help you.

## Step 6: Recovery and maintenance

As you get better, appointments usually become less frequent. The aim is for you to manage on your own, with a clear plan for staying active and what to do if symptoms come back. For some long-term conditions, occasional check-ins can help you stay on track.

## What to wear and bring

- **Comfortable, loose clothing** that lets the physiotherapist see and move the area being treated (for example shorts for a knee problem, or a vest top for a shoulder)
- **Supportive footwear** if your problem affects walking
- **Any scans, test results, discharge letters or surgeon's notes**
- **A list of your medicines**, including anything bought without a prescription
- **Glasses, hearing aids or walking aids** you normally use
- **Notes or questions** you want to remember to ask

You are welcome to bring a family member or friend for support, or to ask for a physiotherapist of a particular gender if that makes you more comfortable.

## Questions you might ask

healthdirect suggests asking your physiotherapist questions about your care. Useful ones include:

- What do you think is causing my problem?
- What are my treatment options, and what does the evidence say about them?
- What can I do at home to help myself?
- How many sessions might I need, and what will it cost?
- How will we know if it is working?
- What signs mean I should stop and contact you or a doctor?

## Sharing decisions

Good physiotherapy is a partnership. You are the expert on your own life, goals and what is practical for you. Your physiotherapist brings knowledge about the body and what tends to help. Decisions work best when they are made together. You can always ask for more information, a different approach, or a second opinion.

## Do I need a referral?

In Australia you do not usually need a doctor's referral to see a physiotherapist, though one may be needed for some funding schemes. In the UK, many areas let you refer yourself to NHS musculoskeletal services. In India, arrangements vary by state, hospital and insurance policy, so check with the clinic or your insurer.

!> If your pain is severe, getting worse quickly, or comes with fever, unexplained weight loss, new weakness, numbness in the groin or saddle area, or new problems controlling your bladder or bowel, see a doctor promptly. Read more about [physiotherapy red flags](/physiotherapy/safety/physiotherapy-red-flags).

When you are ready, you can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.`,
    references: refs(R.nhsPhysio, R.hdPhysio, R.bhcPhysio, R.whoRehab),
    related: ["what-is-physiotherapy", "benefits-and-limits-of-physiotherapy", "how-rehabilitation-works", "physiotherapy-red-flags"],
  },
  {
    slug: "benefits-and-limits-of-physiotherapy",
    category: "physio-about",
    sort: 3,
    title: "Benefits and limits of physiotherapy",
    summary: "What physiotherapy can realistically help with, how strong the evidence is for different benefits, and its honest limits: it is not a cure, not every condition improves, and it works best with your active involvement.",
    seoTitle: "Physiotherapy Benefits and Limits: An Honest Guide",
    seoDescription: "What physiotherapy can help with, how strong the evidence is, and its limits, including when you need a doctor or other care instead.",
    facts: `Strongest evidence: Exercise-based care for many joint, back and balance problems
Works best when: You take an active part
Not a substitute for: Urgent medical care, tests, medicines or surgery when needed`,
    body: `Physiotherapy can make a real difference to how people move and feel. But like any health care, it has limits. This page sets out the main benefits, how strong the evidence is for each, and what physiotherapy cannot do, so you can have realistic expectations.

S> Evidence labels on this page: **strong** means consistent good-quality human trials or major clinical guidelines; **moderate** means several trials with more research needed; **limited** means small, early or mixed studies; **none** means no reliable evidence or shown not to help.

## Benefits

### Better movement, strength and flexibility

Much of physiotherapy is built around exercise and movement, tailored to the person. Clinical guidelines from NICE (UK) recommend therapeutic exercise as a core treatment for osteoarthritis, and exercise programmes for low back pain.

[evidence:strong] Therapeutic exercise can reduce pain and improve function for many people with knee or hip osteoarthritis.
[evidence:strong] Exercise-based care is a recommended part of managing persistent low back pain.

### Recovery after injury and surgery

After sprains, strains, fractures and operations such as joint replacements, physiotherapists help people get moving again, regain strength and return to daily activities. The NHS notes that physiotherapists help people walk again soon after knee replacement and give advice on recovery.

[evidence:moderate] Structured rehabilitation after injury and orthopaedic surgery helps many people regain function, although the best type and amount of rehabilitation varies by condition.

### Balance and fewer falls

Falls are a major cause of injury in older people. A large Cochrane review found that exercise programmes, especially balance and functional exercises, reduce the rate of falls in older people living in the community by around a quarter.

[evidence:strong] Exercise programmes that include balance and functional training reduce the rate of falls in older people living in the community.

### Independence and quality of life

For people living with stroke, Parkinson's disease, multiple sclerosis or disability, physiotherapy aims to help people do as much as they can for themselves: walking, moving in bed, getting in and out of a chair, and taking part in family and community life. The World Health Organization describes rehabilitation as a set of interventions designed to optimise functioning and reduce disability.

[evidence:strong] Rehabilitation that includes physiotherapy is a recommended part of recovery after stroke.
[evidence:moderate] Physiotherapy can help people with Parkinson's disease manage stiffness, walking and balance problems, though it does not change the course of the disease.

### Return to work and sport

Physiotherapists help people build up the strength, fitness and confidence needed for their job or sport, and advise on safe ways to return. See [occupational rehabilitation](/physiotherapy/types/occupational-rehabilitation) and [sports physiotherapy](/physiotherapy/types/sports-physiotherapy).

[evidence:moderate] Work-focused rehabilitation can support return to work after injury or illness, especially when the person, employer and health professionals work together.

### Some long-term conditions

Physiotherapy is part of recommended care for several long-term conditions. For example, pulmonary rehabilitation for COPD and cardiac rehabilitation after some heart problems include supervised exercise and education.

[evidence:strong] Pulmonary rehabilitation improves breathlessness, exercise ability and quality of life for many people with COPD.
[evidence:strong] Pelvic floor muscle training is recommended to help prevent and manage some types of bladder leakage in women.

### Lower chance of future problems

Learning how to move, lift and stay active safely can help reduce the chance of some injuries coming back, although no approach can prevent every injury.

[evidence:limited] Advice and exercise to prevent repeat episodes of back pain or sports injuries show some benefit, but results vary between studies.

## Limits

### Not every condition improves

Some conditions get better fully, some partly, and some not much at all. Recovery depends on the cause, how long the problem has been there, your general health, and many other factors. A good physiotherapist will be honest about what is realistic for you.

### Physiotherapy is not a cure

For many long-term conditions, such as osteoarthritis or Parkinson's disease, physiotherapy helps people manage symptoms and stay active. It does not reverse the underlying condition. Be cautious of anyone who promises a complete fix.

### Some techniques have weak evidence

Not every treatment offered in clinics is well supported by research. For example, NICE advises against offering ultrasound, TENS, interferential therapy or traction for low back pain, because the evidence does not show enough benefit. Some techniques may help a little in the short term but are best used alongside exercise and advice, not on their own.

[evidence:none] Therapeutic ultrasound and TENS are not recommended by NICE for managing low back pain.
[evidence:limited] Manual therapy may help some people with back pain in the short term, but NICE advises it only as part of a package that includes exercise.

See [therapeutic ultrasound](/physiotherapy/treatment-techniques/therapeutic-ultrasound) and [electrotherapy and TENS](/physiotherapy/treatment-techniques/electrotherapy-and-tens) for more.

### It needs your active participation

Physiotherapy is not something that is "done to" you. Most benefits come from what you practise and change between sessions. If time, money, pain or other worries make it hard to keep going, tell your physiotherapist so you can adjust the plan together.

### Sometimes other care is needed

Physiotherapy cannot replace a doctor when you need medical tests, scans, medicines, injections or surgery. It is also not the right first step if you have warning signs of a serious problem.

!> See a doctor first if you have new loss of bladder or bowel control, numbness in the groin or saddle area, new or worsening weakness in an arm or leg, severe pain after a fall or accident, a suspected broken bone, pain with fever or unexplained weight loss, or a history of cancer with new pain.

E> Chest pain, sudden breathlessness, or signs of a stroke (face drooping, arm weakness, speech difficulty) are emergencies. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Making the most of physiotherapy

- Be clear about your goals and share them early.
- Ask what the evidence says about any treatment offered.
- Ask how you will measure progress, and what will happen if things do not improve.
- Keep going with the activities you agree on, and report any problems.

When you are ready, you can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.`,
    references: refs(R.niceOa, R.niceBack, R.cochraneFalls, R.whoRehab, R.niceCopd),
    related: ["what-is-physiotherapy", "how-physiotherapy-works", "therapeutic-exercise", "physiotherapy-red-flags"],
  },
  {
    slug: "physiotherapist-or-orthopaedic-doctor",
    category: "physio-about",
    sort: 4,
    title: "Physiotherapist or orthopaedic doctor: who should I see?",
    summary: "How physiotherapists and orthopaedic doctors differ in training and role, when each is the right first step, how they work together, and the warning signs that mean you should see a doctor first.",
    seoTitle: "Physiotherapist or Orthopaedic Doctor? Who to See",
    seoDescription: "The difference between a physiotherapist and an orthopaedic doctor, when to see each, how they work together, and red flags that need a doctor first.",
    facts: `Physiotherapist: Movement, exercise, hands-on care, rehabilitation
Orthopaedic doctor: Medical diagnosis, tests, medicines, injections and surgery
Often: They work together as a team`,
    body: `If you have joint, muscle or bone pain, you may wonder whether to see a physiotherapist or an orthopaedic doctor first. Both look after the musculoskeletal system (bones, joints, muscles, tendons and ligaments), but they have different training and do different things. Often the best care involves both.

## Different training, different roles

### Physiotherapists

Physiotherapists complete a university degree in physiotherapy (a bachelor's or master's degree in many countries). They are experts in how the body moves and functions. healthdirect describes them as registered healthcare practitioners who assess, diagnose, manage and treat a broad range of conditions.

Physiotherapists typically:

- Assess movement, strength, flexibility, balance and posture
- Explain the likely cause of your problem in plain language
- Use exercise, hands-on techniques, education and advice
- Help with rehabilitation after injury or surgery
- Recognise warning signs and refer you to a doctor when needed

Physiotherapists generally do not perform surgery. Whether they can order scans or prescribe medicines depends on the country, the setting and any extra training, and in most places these are done by doctors.

### Orthopaedic doctors

An orthopaedic surgeon (sometimes called an orthopaedic doctor or orthopaedist) is a medical doctor who has completed a medical degree and then many years of specialist training. The Australian Orthopaedic Association describes an orthopaedic surgeon as a medical doctor with extensive training in the diagnosis and surgical, as well as non-surgical, treatment of the musculoskeletal system.

Orthopaedic doctors typically:

- Make a medical diagnosis, often with the help of X-rays, scans and blood tests
- Prescribe medicines and give some injections
- Treat broken bones, including setting fractures and applying casts
- Perform operations such as joint replacements, ligament reconstructions and fracture fixation
- Refer patients to physiotherapy before or after treatment

## When a physiotherapist may be a good first step

For many common problems, a physiotherapist is a sensible place to start, as long as there are no warning signs. Examples include:

- Back or neck pain that came on gradually or after a minor strain
- A mild sprain or strain that is slow to settle
- Stiffness and aches in the knees or hips
- Posture or work-related aches
- Getting back to sport after a minor injury
- Balance problems or fear of falling

In Australia you do not usually need a doctor's referral to see a physiotherapist. In the UK many areas let you refer yourself to NHS musculoskeletal services, and the NHS notes that a first contact physiotherapist may refer you to another specialist if needed. In India, practice varies, so check with the clinic.

## When to see a doctor first

See a doctor (your family doctor, a hospital doctor or an orthopaedic specialist) first if:

- You may have **broken a bone**, for example after a fall, accident or sports collision, especially if you cannot put weight on the limb or it looks out of shape
- You had a **major injury** such as a road accident or fall from a height
- Your joint is **hot, red and swollen**, or you have a **fever**
- You have pain with **unexplained weight loss**, or a **history of cancer**
- Your pain is **severe and getting worse**, or keeps you awake at night no matter what position you are in
- You have **new weakness, numbness or pins and needles** spreading down an arm or leg
- You have already been told you may need surgery and want to discuss it

!> Spinal red flags need urgent medical care: new loss of bladder or bowel control, numbness in the groin or saddle area, or new or worsening weakness in the legs. Go to a hospital emergency department.

E> Chest pain, breathlessness, or signs of a stroke (face drooping, arm weakness, speech difficulty) are emergencies. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## How they work together

Physiotherapists and orthopaedic doctors often share care:

- **Before surgery:** a physiotherapist may help you get stronger and prepare (sometimes called "prehab"), or help you try non-surgical care first.
- **After surgery:** physiotherapy is a usual part of recovery after operations such as knee and hip replacements. The NHS notes that physiotherapists help people start walking soon after knee replacement surgery.
- **Without surgery:** for many conditions, such as osteoarthritis and most back pain, guidelines recommend exercise-based care before considering surgery.
- **Referral both ways:** a physiotherapist may refer you to a doctor if something does not look right or you are not improving; a doctor may refer you to a physiotherapist for rehabilitation.

## If you are unsure

If you do not know where to start, your family doctor (GP) can help. GPs can assess you, arrange tests if needed, and refer you to the right specialist. A physiotherapist will also tell you honestly if your problem needs a doctor's attention.

i> PARMSUKH does not diagnose or decide who you should see. This page is general information. If you are unsure, speak to a doctor or [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) and ask.

## Learn more

- [What is physiotherapy?](/physiotherapy/about/what-is-physiotherapy)
- [Orthopaedic and post-surgical physiotherapy](/physiotherapy/types/orthopaedic-and-post-surgical-physiotherapy)
- [Physiotherapy red flags](/physiotherapy/safety/physiotherapy-red-flags)`,
    references: refs(R.aoa, R.hdPhysio, R.nhsPhysio, R.hdGp, R.nhsKnee),
    related: ["what-is-physiotherapy", "orthopaedic-and-post-surgical-physiotherapy", "physiotherapy-red-flags", "how-physiotherapy-works"],
  },
  // ================================================================== Types of physiotherapy
  {
    slug: "musculoskeletal-physiotherapy",
    category: "physio-types",
    sort: 1,
    title: "Musculoskeletal physiotherapy",
    summary: "Musculoskeletal physiotherapy helps with problems of the muscles, bones, joints, tendons and ligaments, such as back pain, neck pain, joint pain and sprains. It is the most common type of physiotherapy.",
    seoTitle: "Musculoskeletal Physiotherapy: Joints, Muscles, Back",
    seoDescription: "What musculoskeletal physiotherapy is, who it may help, common conditions such as back pain and arthritis, treatment approaches and when to seek help.",
    facts: `Focus: Muscles, bones, joints, tendons and ligaments
Also called: MSK or outpatient physiotherapy
Common settings: Private clinics, hospital outpatients, community services`,
    body: `## What it is

Musculoskeletal (often shortened to "MSK") physiotherapy looks after problems with the muscles, bones, joints, tendons and ligaments. It is the type of physiotherapy most people think of first, and it is offered in private clinics, hospital outpatient departments and community health services.

The World Health Organization estimates that about 1.71 billion people worldwide live with musculoskeletal conditions, and that low back pain is the single leading cause of disability in many countries.

## Who may benefit

- People with aches, pain or stiffness in the back, neck, shoulders, hips, knees or feet
- People recovering from sprains, strains or overuse injuries
- People with long-term joint conditions such as osteoarthritis
- People whose work or daily activities cause recurring aches

## Common conditions

- [Lower back pain](/physiotherapy/conditions/lower-back-pain) and [neck pain](/physiotherapy/conditions/neck-pain)
- [Sciatica](/physiotherapy/conditions/sciatica)
- Shoulder problems such as [frozen shoulder](/physiotherapy/conditions/frozen-shoulder) and [rotator cuff problems](/physiotherapy/conditions/rotator-cuff-problems)
- [Tennis elbow](/physiotherapy/conditions/tennis-elbow)
- [Knee osteoarthritis](/physiotherapy/conditions/knee-osteoarthritis) and [hip osteoarthritis](/physiotherapy/conditions/hip-osteoarthritis)
- [Plantar fasciitis](/physiotherapy/conditions/plantar-fasciitis) and [Achilles tendinopathy](/physiotherapy/conditions/achilles-tendinopathy)

## Treatment approaches

A musculoskeletal physiotherapist will usually combine several approaches, chosen for the person:

- **Education and reassurance** about what is happening and how to stay active
- **[Therapeutic exercise](/physiotherapy/treatment-techniques/therapeutic-exercise)** to improve strength, flexibility and confidence
- **[Manual therapy](/physiotherapy/treatment-techniques/manual-therapy)** such as joint mobilisation or soft tissue techniques
- **Advice on activity, posture and work set-up**, and sometimes [taping](/physiotherapy/treatment-techniques/taping) or [heat and cold](/physiotherapy/treatment-techniques/heat-and-cold-therapy)

[evidence:strong] Therapeutic exercise is recommended as a core treatment for osteoarthritis of the knee and hip.
[evidence:strong] Exercise-based care is recommended for persistent low back pain.
[evidence:limited] Manual therapy may give short-term relief for some back pain, and NICE advises it only alongside exercise.
[evidence:none] NICE advises against offering ultrasound, TENS or traction for low back pain.

## Goals you can expect to work towards

- Understanding your problem and what helps
- Less pain and stiffness during everyday activities
- Better strength and movement
- Getting back to work, hobbies and family life
- Knowing how to manage flare-ups yourself

Many musculoskeletal problems, such as most episodes of back pain and many sprains, settle over weeks to months, and staying gently active usually helps. Others, such as osteoarthritis, are long-term: physiotherapy then aims to help you manage symptoms and keep doing what matters, rather than make the condition disappear. Your physiotherapist can talk with you about a realistic outlook for your situation.

## When to seek professional help

Consider seeing a physiotherapist if pain or stiffness is not settling after a few weeks, keeps coming back, or is stopping you from doing normal activities.

!> See a doctor urgently if you have new loss of bladder or bowel control, numbness in the groin or saddle area, new or worsening leg or arm weakness, severe pain after a fall or accident, pain with fever or unexplained weight loss, or a history of cancer with new back pain. Read about [physiotherapy red flags](/physiotherapy/safety/physiotherapy-red-flags).

You can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.`,
    references: refs(R.whoMsk, R.niceBack, R.niceOa, R.hdBack),
    related: ["lower-back-pain", "knee-osteoarthritis", "manual-therapy", "therapeutic-exercise"],
  },
  {
    slug: "sports-physiotherapy",
    category: "physio-types",
    sort: 2,
    title: "Sports physiotherapy",
    summary: "Sports physiotherapy helps active people and athletes recover from sports injuries, return to their sport safely and reduce the chance of injury, from weekend cricketers to professional players.",
    seoTitle: "Sports Physiotherapy: Injury Recovery and Return to Sport",
    seoDescription: "What sports physiotherapy is, who it helps, common sports injuries, treatment approaches, return-to-sport goals and when to see a doctor first.",
    facts: `Focus: Sports and exercise injuries, return to sport
Who: Anyone who is active, not only professional athletes`,
    body: `## What it is

Sports physiotherapy focuses on injuries linked to sport, exercise and physical activity. Sports physiotherapists understand the demands of different sports and help people recover, rebuild fitness and return to play safely. You do not need to be a professional athlete: many people who see a sports physiotherapist play recreational cricket, football, kabaddi, badminton or netball, run, dance or go to the gym.

The US National Institutes of Health (NIAMS) notes that a rehabilitation programme including exercise is usually recommended before going back to the sport or activity that caused an injury.

## Who may benefit

- People with a sudden injury during sport, such as a sprain or strain
- People with pain that has built up gradually from training (overuse injuries)
- People returning to sport after surgery or a long break
- Young athletes and their coaches who want to reduce injury risk

## Common conditions

- [Ankle sprain](/physiotherapy/conditions/ankle-sprain)
- [ACL injury](/physiotherapy/conditions/acl-injury) and other knee injuries
- [Patellofemoral pain](/physiotherapy/conditions/patellofemoral-pain) (pain at the front of the knee)
- [Achilles tendinopathy](/physiotherapy/conditions/achilles-tendinopathy)
- [Tennis elbow](/physiotherapy/conditions/tennis-elbow) and shoulder problems in throwing or racquet sports
- Muscle strains, such as hamstring or groin strains, and [muscle cramps](/physiotherapy/conditions/muscle-cramps)

## Treatment approaches

- **Early injury advice**, including protecting the injured area and when to start moving again
- **Progressive exercise** to rebuild strength, flexibility, power and endurance
- **Sport-specific training**, such as running, jumping, landing, cutting and throwing drills
- **[Taping](/physiotherapy/treatment-techniques/taping)** or bracing in some situations
- **Education on training load**, warm-ups and recovery

[evidence:moderate] Structured rehabilitation that gradually increases load helps many people return to sport after common injuries.
[evidence:moderate] Exercise-based injury prevention programmes (for example, warm-ups focused on strength, balance and landing technique) can reduce some lower-limb injuries in team sports.
[evidence:limited] Taping may help some people feel more stable or confident, but evidence that it speeds recovery is mixed.

## Goals you can expect to work towards

- Understanding the injury and a realistic return timeline
- Rebuilding strength, movement and fitness
- Confidence to train and compete again
- A plan to lower the chance of the same injury happening again

## When to seek professional help

See a physiotherapist if an injury is not improving, keeps coming back, or you are unsure when it is safe to return to sport.

!> See a doctor or go to hospital first if you suspect a broken bone or dislocation, cannot put weight on the leg, the limb looks out of shape, you heard a loud pop with rapid swelling, or you had a head injury with confusion, vomiting or loss of consciousness.

E> For a serious injury or head injury with worrying signs, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

You can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.`,
    references: refs(R.niamsSport, R.nhsSprains, R.hdPhysio),
    related: ["ankle-sprain", "acl-injury", "taping", "exercising-safely"],
  },
  {
    slug: "neurological-physiotherapy",
    category: "physio-types",
    sort: 3,
    title: "Neurological physiotherapy",
    summary: "Neurological physiotherapy helps people whose movement is affected by conditions of the brain, spinal cord and nerves, such as stroke, Parkinson's disease, multiple sclerosis and spinal cord injury.",
    seoTitle: "Neurological Physiotherapy: Stroke, Parkinson's and More",
    seoDescription: "How neurological physiotherapy helps people with stroke, Parkinson's, MS and nerve conditions to move, balance and live as independently as possible.",
    facts: `Focus: Movement problems caused by brain, spinal cord or nerve conditions
Works with: Doctors, occupational therapists, speech therapists, nurses, families`,
    body: `## What it is

Neurological physiotherapy helps people whose movement, balance or coordination is affected by a condition of the brain, spinal cord or nerves. The nervous system controls every movement, so when it is damaged, people may have weakness, stiffness, poor balance, shaking or difficulty walking.

Neurological physiotherapists usually work as part of a team with doctors, nurses, occupational therapists and speech and language therapists, in hospitals, rehabilitation units, the community and people's homes.

## Who may benefit

- People recovering from a stroke or brain injury
- People living with progressive conditions such as Parkinson's disease or multiple sclerosis
- People with spinal cord injury
- People with nerve conditions affecting the arms or legs
- Families and carers who want to learn how to help safely

## Common conditions

- Stroke
- Parkinson's disease
- Multiple sclerosis (MS)
- Traumatic brain injury and spinal cord injury
- Peripheral neuropathy (nerve damage, for example from diabetes)
- Cerebral palsy in adults
- Motor neurone disease and other neuromuscular conditions

## Treatment approaches

- **Task practice**, such as repeatedly practising standing up, walking or reaching
- **Strength, flexibility and balance work**, adapted to what the person can do
- **[Gait and balance training](/physiotherapy/treatment-techniques/gait-and-balance-training)** and advice on walking aids
- **Managing stiffness** (spasticity) and positioning to prevent painful shortening of muscles
- **Teaching carers** how to help with moving, transfers and exercise safely

[evidence:strong] Rehabilitation including physiotherapy is recommended after stroke, and NICE advises that people should be offered regular therapy as part of a multidisciplinary programme.
[evidence:moderate] Physiotherapy can help people with Parkinson's disease with stiffness, walking and balance, but it does not slow the disease itself.
[evidence:moderate] Exercise and physiotherapy can help some people with MS manage fatigue, strength and mobility.

## Goals you can expect to work towards

- Moving more safely and independently, for example in and out of bed or a chair
- Walking further or more steadily, with or without aids
- Fewer falls
- Managing stiffness, fatigue and pain
- Taking part in family, work and community life

Recovery after stroke and brain injury varies a great deal. Progress can continue for months, but not everyone regains all movement. Your team can talk with you about what is realistic.

## When to seek professional help

Ask your doctor or rehabilitation team about neurological physiotherapy if movement, balance or walking has become harder because of a nervous system condition, or if you are falling.

E> Sudden face drooping, arm or leg weakness, speech difficulty, sudden loss of vision or severe sudden headache can be signs of a stroke. Call 112 in India, 000 in Australia, or your local emergency number straight away. Every minute matters.

[[find-help]]

You can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.`,
    references: refs(R.niceStroke, R.nhsStrokeRecovery, R.nhsParkinsons, R.nhsStrokeSymptoms),
    related: ["gait-and-balance-training", "how-rehabilitation-works", "vestibular-physiotherapy", "geriatric-physiotherapy"],
  },
  {
    slug: "orthopaedic-and-post-surgical-physiotherapy",
    category: "physio-types",
    sort: 4,
    title: "Orthopaedic and post-surgical physiotherapy",
    summary: "Orthopaedic and post-surgical physiotherapy helps people recover after fractures and bone, joint or ligament surgery, such as knee or hip replacement, working alongside the surgical team.",
    seoTitle: "Physiotherapy After Surgery and Fractures",
    seoDescription: "How physiotherapy helps after joint replacement, ligament repair and broken bones: what to expect, goals, and warning signs to report to your surgeon.",
    facts: `Focus: Recovery after fractures and orthopaedic surgery
Works with: Orthopaedic surgeons and hospital teams
Key rule: Follow your surgeon's specific instructions`,
    body: `## What it is

Orthopaedic and post-surgical physiotherapy helps people recover after broken bones (fractures) and operations on bones, joints, tendons and ligaments. Physiotherapists work closely with the orthopaedic surgeon and follow any specific instructions about how much weight you can put on a limb, which movements to avoid and when to progress.

Physiotherapy often starts in hospital, sometimes on the day of or day after surgery, and continues in outpatient clinics, at home or by telehealth. Some people also see a physiotherapist before surgery to prepare.

## Who may benefit

- People who have had a joint replacement, such as a knee or hip replacement
- People who have had ligament or tendon surgery, such as ACL reconstruction or shoulder repair
- People recovering from a fracture, with or without surgery
- People who have had spinal surgery

## Common conditions

- Knee and hip replacement (often for [knee osteoarthritis](/physiotherapy/conditions/knee-osteoarthritis) or [hip osteoarthritis](/physiotherapy/conditions/hip-osteoarthritis))
- [ACL injury](/physiotherapy/conditions/acl-injury) and reconstruction
- [Rotator cuff](/physiotherapy/conditions/rotator-cuff-problems) repair and other shoulder surgery
- Wrist, ankle and hip fractures
- Back and neck surgery

## Treatment approaches

- **Early movement** and help getting out of bed and walking safely, often with a frame, crutches or stick
- **Exercises** to restore range of movement, strength and control, increased step by step
- **Swelling and pain management advice**, such as positioning and [heat and cold](/physiotherapy/treatment-techniques/heat-and-cold-therapy)
- **[Gait training](/physiotherapy/treatment-techniques/gait-and-balance-training)** and stair practice
- **Advice on daily activities**, returning to driving, work and sport, as agreed with your surgeon

[evidence:moderate] Physiotherapy and exercise after knee and hip replacement help many people regain movement, strength and walking, though the best type and amount varies.
[evidence:moderate] Structured, progressive rehabilitation after ACL reconstruction is a standard part of care before returning to sport.

## Goals you can expect to work towards

- Walking safely, first with aids and then, for many people, without
- Bending and straightening the joint more comfortably
- Rebuilding strength and balance
- Returning to daily activities, work, and for some people sport
- Protecting the repair while it heals

## When to seek professional help

Go to all your planned follow-up appointments, and ask your surgeon or physiotherapist if you are unsure what you are allowed to do.

!> Contact your surgeon or hospital promptly if you notice increasing redness, heat, swelling or discharge around the wound, fever, calf pain or swelling, or pain that is getting worse instead of better.

E> Sudden breathlessness or chest pain after surgery can be a sign of a blood clot in the lungs. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

You can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.`,
    references: refs(R.nhsKnee, R.nhsHip, R.aoa, R.hdRehab),
    related: ["physiotherapist-or-orthopaedic-doctor", "acl-injury", "how-rehabilitation-works", "gait-and-balance-training"],
  },
  {
    slug: "geriatric-physiotherapy",
    category: "physio-types",
    sort: 5,
    title: "Physiotherapy for older people",
    summary: "Geriatric physiotherapy helps older people stay strong, steady and independent, with a focus on balance, falls prevention, joint pain, recovery after illness and staying active.",
    seoTitle: "Physiotherapy for Older People: Balance and Falls",
    seoDescription: "How physiotherapy helps older adults with balance, falls prevention, arthritis, recovery after hospital and staying independent at home.",
    facts: `Focus: Strength, balance, mobility and independence in later life
Also called: Physiotherapy for older people, gerontological physiotherapy`,
    body: `## What it is

Geriatric physiotherapy (also called physiotherapy for older people) focuses on the movement and health needs of people in later life. As we age, muscles tend to weaken, balance can become less steady, and long-term conditions such as arthritis become more common. Physiotherapists help older people stay as strong, steady and independent as possible.

The World Health Organization notes that older adults have the highest risk of death or serious injury from a fall, and that the world's population is ageing quickly. Staying active is one of the best ways to age well.

## Who may benefit

- Older people who have had a fall or are afraid of falling
- People who feel unsteady, weaker or slower than before
- People with arthritis or long-term pain
- People recovering after a hospital stay, illness or surgery
- People living with dementia, Parkinson's disease or after stroke, and their carers

## Common conditions

- Balance problems and falls
- [Knee osteoarthritis](/physiotherapy/conditions/knee-osteoarthritis) and [hip osteoarthritis](/physiotherapy/conditions/hip-osteoarthritis)
- Osteoporosis and recovery after fractures
- Deconditioning (loss of strength and fitness) after illness or time in bed
- Back pain and stiffness

## Treatment approaches

- **Strength and balance programmes**, done individually or in groups
- **[Gait and balance training](/physiotherapy/treatment-techniques/gait-and-balance-training)** and advice on walking aids
- **Home safety advice**, often with an occupational therapist
- **Teaching how to get up safely after a fall**
- **Gentle, adapted activity** to build confidence and fitness

[evidence:strong] Exercise programmes that include balance and functional training reduce the rate of falls in older people living in the community (Cochrane review).
[evidence:strong] Exercise is a core recommended treatment for osteoarthritis at any age.

## Goals you can expect to work towards

- Feeling steadier and more confident on your feet
- Fewer falls
- Getting in and out of chairs, beds, cars and toilets more easily
- Walking further, and managing steps and stairs
- Staying independent at home and involved in family and community life

## When to seek professional help

Talk to a doctor or physiotherapist if you have had a fall, feel unsteady, have stopped going out because of fear of falling, or find everyday tasks getting harder. The NHS notes that a GP may refer people who have had falls for strength and balance training.

!> If an older person falls and hits their head, cannot get up, has new pain in the hip or cannot bear weight, or seems confused afterwards, get medical help promptly.

E> For a serious fall, head injury with drowsiness or confusion, or signs of a stroke, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

See also [standing balance practice](/physiotherapy/exercises/standing-balance-practice) for general education, and [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.`,
    references: refs(R.cochraneFalls, R.whoFalls, R.niceFalls, R.nhsFalls, R.whoAgeing),
    related: ["gait-and-balance-training", "standing-balance-practice", "physiotherapy-through-life", "sit-to-stand"],
  },
  {
    slug: "paediatric-physiotherapy",
    category: "physio-types",
    sort: 6,
    title: "Paediatric physiotherapy (children)",
    summary: "Paediatric physiotherapy helps babies, children and teenagers with movement, development, injury and long-term conditions, working closely with parents, guardians and schools.",
    seoTitle: "Paediatric Physiotherapy: Physio for Children",
    seoDescription: "How physiotherapy helps babies, children and teenagers with development, injuries and conditions like cerebral palsy, and the role of parents.",
    facts: `Focus: Movement and development from birth to adolescence
Key partners: Parents, guardians, carers and schools`,
    body: `## What it is

Paediatric physiotherapy is physiotherapy for babies, children and teenagers. Children are not small adults: their bodies are still growing and developing, so paediatric physiotherapists have extra knowledge of child development and use play and games to make therapy fun and meaningful.

They work in hospitals, child development centres, schools, community clinics and family homes.

## Who may benefit

- Babies and young children who are slower than expected to roll, sit, crawl or walk
- Children with conditions that affect movement from birth or early life
- Children and teenagers with sports or play injuries
- Children recovering from surgery, illness or a hospital stay
- Children with breathing conditions that need help clearing the chest

## Common conditions

- Delays in motor development (movement milestones)
- Cerebral palsy
- Muscular dystrophy and other neuromuscular conditions
- Developmental coordination difficulties
- Torticollis (a tight neck muscle in babies)
- Sports injuries and growth-related knee or heel pain
- Cystic fibrosis and other chest conditions

## Treatment approaches

- **Play-based activities** that build strength, balance and coordination
- **Practising everyday skills**, such as sitting, standing, walking, climbing and playing
- **Stretching and positioning advice** to help prevent muscles from becoming tight
- **Advice on equipment**, such as walking aids, splints (orthoses) or special seating
- **Home programmes** that parents and carers help with

The NHS notes that, for children with cerebral palsy, physiotherapy aims to help maintain and improve movement, prevent muscles from shortening, and may include advice on walking aids and orthoses.

[evidence:moderate] Goal-directed, activity-based physiotherapy can help many children with cerebral palsy improve specific motor skills.
[evidence:limited] For many other childhood conditions, research is still growing, and care is guided by clinical experience as well as trials.

## Parent and guardian involvement

Parents, guardians and carers are central to paediatric physiotherapy. You know your child best, and most practice happens during everyday life at home, not in the clinic. A good paediatric physiotherapist will:

- Listen to your concerns and your child's interests
- Agree on goals that matter to your family
- Show you how to help safely through play and daily routines
- Work with your child's school or other therapists when helpful

## Goals you can expect to work towards

- Reaching movement milestones, or the next step for your child
- Moving, playing and joining in with other children
- Greater independence at home and school
- Returning to sport safely after injury

## When to seek professional help

Talk to your child's doctor or a paediatric physiotherapist if you are worried about how your child is moving or developing, if they have lost skills they used to have, or if pain or an injury is not settling.

!> Seek medical help promptly if your child has a limp with fever, cannot bear weight, has severe or night pain, or suddenly loses skills or strength.

E> If a child has difficulty breathing, is very drowsy or floppy, or has a serious injury, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

You can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH and ask whether they work with children.`,
    references: refs(R.nhsCp, R.hdCp, R.nhsPhysio),
    related: ["physiotherapy-through-life", "neurological-physiotherapy", "how-physiotherapy-works"],
  },
  {
    slug: "cardiopulmonary-physiotherapy",
    category: "physio-types",
    sort: 7,
    title: "Cardiopulmonary physiotherapy (heart and lungs)",
    summary: "Cardiopulmonary physiotherapy helps people with heart and lung conditions breathe more easily, clear their chest, build fitness and recover after illness or surgery, often through cardiac or pulmonary rehabilitation.",
    seoTitle: "Cardiopulmonary Physiotherapy: Heart and Lung Rehab",
    seoDescription: "How physiotherapy helps with COPD, asthma, heart conditions and recovery after surgery, including pulmonary and cardiac rehabilitation.",
    facts: `Focus: Breathing, chest clearance and fitness for heart and lung conditions
Often part of: Cardiac rehabilitation and pulmonary rehabilitation programmes`,
    body: `## What it is

Cardiopulmonary physiotherapy (also called cardiorespiratory physiotherapy) helps people with conditions that affect the heart and lungs. Physiotherapists help people breathe more efficiently, clear mucus from the chest, manage breathlessness and safely build up fitness.

It is offered in hospital wards and intensive care units, in outpatient cardiac and pulmonary rehabilitation programmes, and in the community. The NHS notes that physiotherapy can help ease breathing difficulty caused by conditions like asthma and chronic obstructive pulmonary disease (COPD).

## Who may benefit

- People with long-term lung conditions such as COPD, bronchiectasis or asthma
- People recovering from a heart attack, heart surgery or with heart failure (as part of cardiac rehabilitation)
- People recovering from pneumonia or a stay in intensive care
- People before and after chest or abdominal surgery
- Children and adults with cystic fibrosis

## Common conditions

- Chronic obstructive pulmonary disease (COPD)
- Bronchiectasis and cystic fibrosis
- Heart attack and coronary heart disease
- Heart failure
- Recovery after heart, lung or abdominal surgery
- Long-term breathlessness after serious illness

## Treatment approaches

- **Breathing techniques** to manage breathlessness and use the lungs more efficiently
- **Airway clearance techniques** to help clear mucus
- **Supervised exercise** to build fitness, strength and stamina safely
- **Education** about the condition, pacing, energy conservation and when to seek help
- **Positioning and early movement** in hospital to help recovery

The World Health Organization notes that COPD can be treated with medicines, oxygen and pulmonary rehabilitation.

[evidence:strong] Pulmonary rehabilitation improves breathlessness, exercise ability and quality of life for many people with COPD, and is recommended by NICE.
[evidence:strong] Exercise-based cardiac rehabilitation is a recommended part of recovery after a heart attack and for many people with heart disease.
[evidence:moderate] Airway clearance techniques can help some people with long-term mucus problems, such as bronchiectasis, clear their chest.

## Goals you can expect to work towards

- Feeling less breathless during daily activities
- Clearing your chest more easily
- Walking further and doing more for yourself
- Understanding your condition and recognising when to seek help
- Feeling more confident to be active

## When to seek professional help

Ask your doctor about cardiac or pulmonary rehabilitation if you have a heart or lung condition, have recently been in hospital, or breathlessness is limiting what you can do.

!> Do not start new exercise after a heart or lung event without advice from your medical team. Stop and seek help if activity brings on chest pain, severe breathlessness, dizziness or palpitations.

E> Chest pain, pressure or tightness, sudden severe breathlessness, blue lips, or collapse are emergencies. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

You can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.`,
    references: refs(R.niceCopd, R.whoCopd, R.mlpCardiac, R.nhsPhysio),
    related: ["benefits-and-limits-of-physiotherapy", "how-rehabilitation-works", "exercising-safely"],
  },
  {
    slug: "womens-health-physiotherapy",
    category: "physio-types",
    sort: 8,
    title: "Women's health and pelvic health physiotherapy",
    summary: "Women's health physiotherapy helps with pelvic floor problems, bladder and bowel leakage, pregnancy-related pain and recovery after childbirth. Pelvic health physiotherapists have extra training in these areas.",
    seoTitle: "Women's Health Physiotherapy: Pelvic Floor and Pregnancy",
    seoDescription: "How pelvic health physiotherapy helps with bladder leakage, pelvic floor problems, pregnancy pain and recovery after birth, and when to see a doctor.",
    facts: `Focus: Pelvic floor, pregnancy and after childbirth
Also called: Pelvic health physiotherapy, continence physiotherapy
Note: Some pelvic health physiotherapists also treat men`,
    body: `## What it is

Women's health physiotherapy, often called pelvic health physiotherapy, focuses on the pelvic floor and on the changes that happen during pregnancy, after childbirth and through later life. The pelvic floor is a group of muscles that sit like a hammock at the base of the pelvis. They support the bladder, bowel and uterus and help control when you pass urine, stool or wind.

The Better Health Channel explains that pelvic health physiotherapists are physiotherapists who have had extra training in treating pelvic floor issues. Some also work with men, for example after prostate surgery.

Many people feel embarrassed to talk about bladder leakage or pelvic symptoms. These problems are very common, and help is available.

## Who may benefit

- People who leak urine when they cough, sneeze, laugh or exercise, or who have sudden urges
- People who are pregnant and have back or pelvic pain
- People recovering after childbirth, including after a caesarean
- People with a feeling of heaviness or bulging in the vagina (possible prolapse)
- People going through menopause who notice pelvic changes

## Common conditions

- Urinary incontinence (stress, urge or mixed)
- Pelvic organ prolapse
- Pregnancy-related pelvic girdle pain and back pain
- Abdominal muscle separation after pregnancy (diastasis recti)
- Recovery after childbirth or gynaecological surgery
- Pelvic pain

## Treatment approaches

- **Pelvic floor muscle training**, taught and checked by a trained physiotherapist
- **Education** about bladder and bowel habits, lifting and activity
- **Advice on pain and movement during pregnancy**, including support belts in some cases
- **Gradual return to exercise** after birth
- **Referral** to a doctor or continence specialist when needed

[evidence:strong] NICE recommends pelvic floor muscle training to help prevent and manage pelvic floor dysfunction, including some types of urinary incontinence.
[evidence:moderate] Supervised pelvic floor muscle training may help some people with mild prolapse symptoms.
[evidence:moderate] Physiotherapy advice and exercise can help many people manage pelvic girdle pain in pregnancy.

i> Pelvic floor exercises are easy to do wrongly. The Better Health Channel advises checking with a pelvic health physiotherapist, doctor or continence advisor that you are doing them properly.

## Goals you can expect to work towards

- Fewer or no leaks during daily life and exercise
- Less pelvic or back pain during and after pregnancy
- Confidence to return to exercise and lifting after birth
- Understanding your body and what helps

## When to seek professional help

See a doctor or pelvic health physiotherapist if you have bladder or bowel leakage, a feeling of heaviness or bulging, or pelvic pain, at any age. These symptoms are common but not something you have to put up with.

!> During pregnancy, seek urgent medical care for vaginal bleeding, severe abdominal pain, fluid leaking from the vagina, severe headache or vision changes, or reduced baby movements.

E> If you have heavy bleeding, severe pain, chest pain or trouble breathing during pregnancy or after birth, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

You can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH and ask whether they offer pelvic health care.`,
    references: refs(R.nicePelvic, R.bhcPelvic, R.pbbPelvic, R.nhsPregPelvic, R.nhsIncontinence),
    related: ["physiotherapy-through-life", "pelvic-tilt", "exercising-safely"],
  },
  {
    slug: "vestibular-physiotherapy",
    category: "physio-types",
    sort: 9,
    title: "Vestibular physiotherapy (dizziness and balance)",
    summary: "Vestibular physiotherapy helps people with dizziness, vertigo and balance problems caused by the inner ear and balance system. Sudden dizziness can also be a sign of stroke, which needs emergency care.",
    seoTitle: "Vestibular Physiotherapy: Dizziness, Vertigo, Balance",
    seoDescription: "How vestibular physiotherapy helps with vertigo, dizziness and balance problems, and the warning signs that mean dizziness is an emergency.",
    facts: `Focus: Dizziness, vertigo and balance from the inner ear and balance system
Important: Sudden dizziness with stroke signs is an emergency`,
    body: `## What it is

Vestibular physiotherapy (also called vestibular rehabilitation) helps people with dizziness, vertigo and balance problems linked to the vestibular system. This is the balance system in the inner ear and the parts of the brain that process its signals. When it is not working properly, people may feel the room is spinning, feel unsteady, or feel sick when they move their head.

The US National Institute on Deafness and Other Communication Disorders explains that a vestibular rehabilitation therapist can help develop an individualised treatment plan.

## Who may benefit

- People with vertigo brought on by turning over in bed, looking up or bending down
- People who feel dizzy or unsteady after an inner ear infection
- People with ongoing balance problems after a head injury or concussion
- Older people with dizziness and unsteadiness who are at risk of falls

## Common conditions

- Benign paroxysmal positional vertigo (BPPV)
- Vestibular neuritis and labyrinthitis (inner ear inflammation)
- Ménière's disease (alongside medical care)
- Dizziness after concussion
- Persistent postural-perceptual dizziness (PPPD)
- Balance problems in older age

## Treatment approaches

- **Repositioning manoeuvres** for BPPV, carried out by a trained clinician
- **Habituation exercises** to gradually reduce dizziness triggered by movement
- **Gaze stabilisation exercises** to help the eyes stay focused while the head moves
- **[Balance training](/physiotherapy/treatment-techniques/gait-and-balance-training)** to improve steadiness and reduce falls
- **Education** about the condition, triggers and safe activity

The NHS notes that people with vertigo may be given exercises to help correct their balance.

[evidence:strong] Repositioning manoeuvres performed by a trained clinician are effective for many people with BPPV.
[evidence:moderate] Vestibular rehabilitation can reduce dizziness and improve balance for many people with ongoing inner ear (vestibular) problems.

## Goals you can expect to work towards

- Less dizziness with everyday movements
- Feeling steadier when walking, especially outdoors or in crowds
- Fewer falls
- Returning to work, driving (when safe and legal) and activities you enjoy

## When to seek professional help

See a doctor first if you have new dizziness, so the cause can be checked. Your doctor may then refer you to a vestibular physiotherapist. Seek help if dizziness keeps returning, is affecting your daily life, or you are falling.

E> Dizziness can be a sign of stroke. Call 112 in India, 000 in Australia, or your local emergency number straight away if dizziness comes with face drooping, arm or leg weakness, speech difficulty, sudden vision loss, a severe sudden headache, trouble walking or confusion.

[[find-help]]

!> Also see a doctor promptly if dizziness comes with sudden hearing loss, fainting, chest pain or palpitations.

You can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH and ask whether they offer vestibular rehabilitation.`,
    references: refs(R.nidcd, R.nhsVertigo, R.hdDizzy, R.nhsStrokeSymptoms),
    related: ["gait-and-balance-training", "standing-balance-practice", "neurological-physiotherapy", "geriatric-physiotherapy"],
  },
  {
    slug: "occupational-rehabilitation",
    category: "physio-types",
    sort: 10,
    title: "Occupational rehabilitation (return to work)",
    summary: "Occupational rehabilitation helps people return to work safely after injury or illness, and helps prevent work-related problems, through work-focused exercise, advice and planning with employers.",
    seoTitle: "Occupational Rehabilitation: Returning to Work",
    seoDescription: "How work-focused physiotherapy and rehabilitation help people return to work after injury or illness, and reduce work-related aches and injuries.",
    facts: `Focus: Returning to work and staying healthy at work
Works with: Workers, employers, doctors, insurers and occupational therapists`,
    body: `## What it is

Occupational rehabilitation is care that helps people stay at work, or return to work, after an injury or illness. Physiotherapists working in this area focus on the physical demands of a person's job, whether that is office work, farming, factory work, driving, nursing, construction or caring for others.

Good work is generally good for health. Long periods away from work can affect fitness, confidence, finances and mental wellbeing. NICE guidance on workplace health covers how to help people return to work after long-term sickness absence and avoid moving from short-term to long-term absence.

## Who may benefit

- People off work, or struggling at work, because of back pain, neck pain or other musculoskeletal problems
- People recovering from surgery, fractures or serious illness
- People with work-related aches from lifting, repetitive tasks or long hours of sitting
- Employers wanting to reduce injuries in the workplace

## Common conditions

- [Lower back pain](/physiotherapy/conditions/lower-back-pain) and [neck pain](/physiotherapy/conditions/neck-pain)
- Shoulder, elbow and wrist problems from repetitive work, such as [tennis elbow](/physiotherapy/conditions/tennis-elbow) and [carpal tunnel syndrome](/physiotherapy/conditions/carpal-tunnel-syndrome)
- Recovery after workplace injuries, fractures or surgery
- Long-term pain affecting the ability to work

## Treatment approaches

- **Assessing job demands**, such as lifting, carrying, standing, sitting and repetitive movements
- **Work-focused exercise** to build the strength and stamina the job requires
- **Graded return-to-work plans**, such as reduced hours or modified duties at first, agreed with the employer and doctor
- **Workplace advice**, such as [lifting safely](/physiotherapy/posture/lifting-safely), [desk set-up](/physiotherapy/posture/sitting-posture-and-desk-setup) and [posture for farm and manual work](/physiotherapy/posture/posture-for-farm-and-manual-work)
- **Communication** between the worker, employer, doctor and insurer, with the worker's consent

[evidence:moderate] Work-focused rehabilitation, especially when it involves the workplace, can help people with musculoskeletal problems return to work sooner.
[evidence:limited] Ergonomic changes on their own show mixed results for preventing work-related pain; they work best combined with activity and good work design.

## Goals you can expect to work towards

- A clear, realistic plan for returning to work
- Building the strength and confidence to do your job safely
- Adjustments that make work more manageable
- Knowing how to manage flare-ups at work

## When to seek professional help

Talk to your doctor or a physiotherapist if pain or an injury is stopping you from working, or if you are worried about how you will manage when you return. Early support is often easier than waiting until problems build up.

!> See a doctor first after a serious workplace accident, if you suspect a broken bone, or if you have red flag symptoms such as new weakness, numbness in the groin or saddle area, or loss of bladder or bowel control.

E> For serious injuries at work, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

You can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH.`,
    references: refs(R.niceWork, R.whoRehab, R.hdRehab, R.whoMsk),
    related: ["lifting-safely", "sitting-posture-and-desk-setup", "posture-for-farm-and-manual-work", "how-rehabilitation-works"],
  },
  {
    slug: "hand-therapy",
    category: "physio-types",
    sort: 11,
    title: "Hand therapy",
    summary: "Hand therapy is specialised care for injuries and conditions of the hand, wrist, elbow and arm, provided by physiotherapists or occupational therapists with extra training, often after injury or surgery.",
    seoTitle: "Hand Therapy: Hand, Wrist and Elbow Rehabilitation",
    seoDescription: "What hand therapy is, who it helps, common hand and wrist conditions, treatment such as splints and exercise, and when to see a doctor.",
    facts: `Focus: Hand, wrist, elbow and arm
Provided by: Physiotherapists or occupational therapists with extra training
Often includes: Custom splints, scar care and exercise`,
    body: `## What it is

Hand therapy is specialised rehabilitation for the hand, wrist, elbow and arm. Our hands are complex, with many small bones, joints, tendons and nerves packed into a small space, and we use them for almost everything. Hand therapists are physiotherapists or occupational therapists who have done extra training in this area.

The American Society of Hand Therapists explains that hand therapists help people move from medical care to everyday function, using activity and exercise programmes, custom splints (orthoses), management of pain and swelling, and wound and scar care.

## Who may benefit

- People who have broken a bone in the hand, wrist or arm
- People who have had hand or wrist surgery, such as tendon or nerve repair
- People with pain, numbness or stiffness in the hand or wrist
- People with arthritis affecting the hands
- People with work-related hand or arm problems

## Common conditions

- Wrist and finger fractures
- Tendon injuries and repairs
- [Carpal tunnel syndrome](/physiotherapy/conditions/carpal-tunnel-syndrome)
- [Tennis elbow](/physiotherapy/conditions/tennis-elbow)
- Trigger finger and de Quervain's tenosynovitis
- Osteoarthritis and rheumatoid arthritis of the hand
- Stiffness after injury or immobilisation

## Treatment approaches

- **Custom splints (orthoses)** to protect healing structures or rest painful joints
- **Exercise** to restore movement, strength and fine control, following the surgeon's protocol after surgery
- **Swelling and scar management**
- **Advice on daily tasks**, joint protection and adapted equipment
- **Work and activity modification**

The NHS notes that resting the hand and wearing a wrist splint can help ease symptoms of carpal tunnel syndrome.

[evidence:moderate] Wrist splinting can help relieve symptoms for some people with mild to moderate carpal tunnel syndrome.
[evidence:moderate] Supervised rehabilitation after hand tendon repair is a standard part of care to help protect the repair and restore movement.
[evidence:limited] For some hand conditions, such as hand osteoarthritis, evidence for specific exercise programmes is still developing.

## Goals you can expect to work towards

- Protecting the injured or repaired area while it heals
- Regaining movement, grip and fine finger control
- Less pain and swelling
- Returning to daily tasks, work and hobbies

## When to seek professional help

See a hand therapist if hand or wrist pain, stiffness or weakness is not improving, or if your surgeon or doctor recommends it after injury or surgery. You can [explore wrist and finger mobility](/physiotherapy/exercises/wrist-and-finger-mobility) for general education only.

!> See a doctor promptly if you have a deep cut to the hand (especially if you cannot bend or straighten a finger), numbness after an injury, a suspected broken bone, a hand that is hot, red and swollen, or increasing numbness and weakness.

E> For severe hand injuries, heavy bleeding or a crushed or partly severed finger, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

You can [find a registered physiotherapist](/practitioners?type=PHYSIOTHERAPY) on PARMSUKH and ask whether they offer hand therapy.`,
    references: refs(R.asht, R.nhsCarpal, R.mlpHand),
    related: ["carpal-tunnel-syndrome", "tennis-elbow", "wrist-and-finger-mobility", "occupational-rehabilitation"],
  },
];
