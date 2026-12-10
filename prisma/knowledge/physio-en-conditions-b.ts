// Physiotherapy Knowledge – English seed content: conditions B (knee, ankle and foot, hip, muscle cramps).
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedArticle, PhysioCategorySlug } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nhsOA: "Osteoarthritis – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/osteoarthritis/",
  niceOA: "Osteoarthritis in over 16s: diagnosis and management (NG226), recommendations – NICE (UK), 2022. https://www.nice.org.uk/guidance/ng226/chapter/Recommendations",
  cochKnee: "Is exercise an effective therapy to treat knee osteoarthritis? – Cochrane, 2024. https://www.cochrane.org/evidence/CD004376_exercise-effective-therapy-treat-knee-osteoarthritis",
  cochHip: "Is exercise an effective therapy for hip osteoarthritis? – Cochrane, accessed 2026. https://www.cochrane.org/evidence/CD007912_exercise-effective-therapy-hip-osteoarthritis",
  nhsKneePain: "Knee pain – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/knee-pain/",
  aaosPFPS: "Patellofemoral Pain Syndrome – OrthoInfo, American Academy of Orthopaedic Surgeons, accessed 2026. https://www.orthoinfo.org/bodypart/kneelower-leg/patellofemoral-pain-syndrome/",
  cochPF: "Exercise therapy for adolescents and adults with pain behind or around the kneecap (patellofemoral pain) – Cochrane, 2015. https://www.cochrane.org/evidence/CD010387_exercise-therapy-adolescents-and-adults-pain-behind-or-around-kneecap-patellofemoral-pain",
  aaosACL: "Anterior Cruciate Ligament (ACL) Injuries – OrthoInfo, American Academy of Orthopaedic Surgeons, accessed 2026. https://www.orthoinfo.org/bodypart/kneelower-leg/anterior-cruciate-ligament-acl-injuries/",
  mpACL: "Anterior cruciate ligament (ACL) injury – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/001074.htm",
  mpACLR: "ACL reconstruction – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/007208.htm",
  hdAnkle: "Sprained ankle – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/accidents-and-injuries/sprained-ankle",
  nhsSprain: "Sprains and strains – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/sprains-and-strains/",
  aaosAnkle: "Sprained Ankle – OrthoInfo, American Academy of Orthopaedic Surgeons, accessed 2026. https://www.orthoinfo.org/bodypart/foot-ankle/sprained-ankle/",
  nhsPF: "Plantar fasciitis – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/plantar-fasciitis/",
  hdPF: "Plantar fasciitis – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/joint-and-muscle-diseases/plantar-fasciitis",
  nhsHeel: "Heel pain – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/foot-pain/heel-pain/",
  mpAch: "Achilles tendinitis – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/001072.htm",
  aaosAch: "Achilles Tendinitis – OrthoInfo, American Academy of Orthopaedic Surgeons, accessed 2026. https://www.orthoinfo.org/bodypart/foot-ankle/achilles-tendinitis/",
  nhsHipPain: "Hip pain – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/hip-pain/",
  nhsHipRepl: "Hip replacement – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/hip-replacement/",
  hdHipRepl: "Hip replacement – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/procedures/surgery/hip-replacement",
  nhsCramps: "Leg cramps – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/leg-cramps/",
  mpCramps: "Muscle cramps – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/003193.htm",
  bhCramp: "Muscle cramp – Better Health Channel (Victoria, Australia), accessed 2026. https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/muscle-cramp",
  nhsDVT: "DVT (deep vein thrombosis) – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/deep-vein-thrombosis-dvt/",
  nhsHeat: "Heat exhaustion and heatstroke – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/heat-exhaustion-heatstroke/",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Physiotherapy conditions B. Educational only: no diagnosis, assessment, exercise prescription or doses. Awaiting physiotherapist review. */
export const PHYSIO_CONDITIONS_B: SeedArticle<PhysioCategorySlug>[] = [
  // ------------------------------------------------------------------ Knee
  {
    slug: "knee-osteoarthritis",
    category: "physio-knee",
    sort: 1,
    title: "Knee osteoarthritis",
    summary: "Knee osteoarthritis is a common, long-term joint condition that causes pain and stiffness. Exercise and, where it applies, weight management are the core treatments, and a physiotherapist can help you find a way to keep moving.",
    seoTitle: "Knee Osteoarthritis: Symptoms and How Physio May Help",
    seoDescription: "What knee osteoarthritis is, common symptoms and risk factors, how physiotherapy and exercise may help, honest evidence, and when to get urgent help.",
    facts: `Body area: Knee
Also called: Knee OA, "wear and tear" arthritis of the knee
Usually managed by: GP or family doctor, physiotherapist; orthopaedic surgeon for severe cases
Related exercises: Sit-to-stand, Bridge exercise, Standing balance practice`,
    body: `Osteoarthritis (OA) is the most common type of arthritis, and the knee is one of the joints it affects most often. It can be painful and frustrating, but it does not always get worse over time, and many people stay active and independent with the right support.

## What it is

In osteoarthritis, the smooth, protective cartilage on the ends of the bones in a joint breaks down. The joint can become painful, stiff and sometimes swollen, and small bony growths can form around it.

Osteoarthritis is a long-term condition. It cannot be cured, but the NHS notes that it does not necessarily get worse over time and can sometimes gradually improve.

## Common symptoms

- Knee pain that is worse when you use the joint, such as walking, climbing stairs or getting up from a chair
- Stiffness, especially after rest; morning stiffness is usually short (less than about 30 minutes)
- Swelling or tenderness around the knee
- A grating or crackling feeling or sound when the knee moves
- Difficulty bending or straightening the knee fully
- Symptoms that come and go, with "flares" on some days

Symptoms vary a lot from person to person. Some people have mild symptoms that come and go; others find everyday tasks hard.

## Possible causes and risk factors

The exact cause is not known, but these things make knee osteoarthritis more likely:

- **Age:** risk increases as you get older
- **Previous knee injury or surgery**, such as a ligament or cartilage injury
- **Being overweight:** extra body weight puts more load on the knees
- **Being a woman:** osteoarthritis is more common in women
- **Family history**
- **Other joint conditions**, such as rheumatoid arthritis or gout, that have damaged the joint

## How it is usually assessed

A doctor or physiotherapist will usually ask about your symptoms and examine your knee. In the UK, NICE guidance says osteoarthritis can usually be diagnosed **without X-rays or scans** in people aged 45 or over who have activity-related joint pain and little or no morning stiffness. Imaging or blood tests may be used if something does not fit, for example to rule out another type of arthritis or a fracture.

A physiotherapist will also look at how you walk, how strong your leg muscles are, and which daily activities are hardest for you. Only a qualified health professional who examines you can confirm what is causing your knee pain.

## How physiotherapy may help

A physiotherapist can explain the condition, help you build a personalised exercise plan, and support you to keep going when the knee is sore.

[evidence:strong] Therapeutic exercise (for example muscle strengthening and general fitness) is a core treatment for knee osteoarthritis and is recommended for everyone with the condition in NICE guidance.
[evidence:moderate] Large reviews show exercise can improve pain and physical function, although the average benefit in studies is modest and varies between people.
[evidence:strong] For people who are overweight, losing weight is likely to improve pain, function and quality of life.
[evidence:moderate] Walking aids such as a walking stick may be worth considering for some people with knee osteoarthritis.
[evidence:limited] Manual therapy (hands-on techniques) may be used alongside exercise, but there is not enough evidence to support it on its own.
[evidence:none] NICE advises against offering electrotherapy (such as TENS, therapeutic ultrasound, laser or interferential therapy), acupuncture or dry needling for osteoarthritis because there is not enough evidence of benefit.

Read more about [therapeutic exercise](/physiotherapy/treatment-techniques/therapeutic-exercise) and [electrotherapy and TENS](/physiotherapy/treatment-techniques/electrotherapy-and-tens).

## Everyday self-care

- **Keep moving.** Joint pain may increase a little when you start being more active; this is common and does not usually mean you are causing harm. Talk to your physiotherapist about how to pace activity.
- **Spread activities through the day** and mix active tasks with short rests.
- **Wear comfortable, supportive footwear.**
- **Look after your general health:** a healthy weight, good sleep and staying socially active all help.
- **Use aids that make daily tasks easier**, such as a stair rail or a higher chair.
- See [staying active every day](/library/natural-wellness/staying-active-every-day) for general ideas.

Ask a doctor or pharmacist before using any pain medicine, and do not change prescribed medicines without advice.

## Recovery outlook

Knee osteoarthritis is long-term, but symptoms often go up and down rather than steadily worsening. Many people manage well with exercise, weight management and support. If symptoms are seriously affecting quality of life and other treatments have not helped, a doctor may discuss referral for a knee replacement. Physiotherapy is an important part of recovery after joint replacement too.

## When to get urgent help

E> Get urgent medical help if your knee is very painful and you cannot move it or put any weight on it, it is badly swollen or has changed shape after an injury, or it is red and hot and you have a high temperature or feel hot, cold or shivery (this can be a sign of infection). In an emergency, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## What the evidence says

S> NICE (UK) guidance says the core treatments for osteoarthritis are therapeutic exercise and weight management (if appropriate), along with information and support. A large Cochrane review of 139 studies found exercise may improve pain, function and quality of life in knee osteoarthritis, but the average improvements were of uncertain clinical importance and many studies were small or of low quality. NICE recommends against electrotherapy, acupuncture, dry needling and glucosamine for osteoarthritis.

## Questions people ask

### Will exercise wear my knee out faster?

Current guidance says the opposite: regular, suitable exercise is a core treatment. Some extra pain when starting is common. A physiotherapist can help you choose and adjust activities that suit your knee.

### Do I need an X-ray?

Often not. NICE says osteoarthritis can usually be diagnosed from your symptoms and an examination. A doctor may order imaging if your symptoms are unusual or another problem is suspected.

### Is knee osteoarthritis the same as "wear and tear"?

People often call it that, but it is more than simple wear. The body is constantly repairing joints, and in osteoarthritis this balance changes. Exercise and staying active are still helpful.`,
    references: refs(R.niceOA, R.nhsOA, R.cochKnee, R.nhsKneePain),
    related: ["hip-osteoarthritis", "therapeutic-exercise", "sit-to-stand", "electrotherapy-and-tens"],
  },
  {
    slug: "patellofemoral-pain",
    category: "physio-knee",
    sort: 2,
    title: "Patellofemoral pain (runner's knee)",
    summary: "Patellofemoral pain is a dull ache at the front of the knee, around or behind the kneecap. It is common in active teenagers and young adults, and exercise therapy guided by a physiotherapist is the main treatment.",
    seoTitle: "Patellofemoral Pain (Runner's Knee): Physio Guide",
    seoDescription: "Pain around or behind the kneecap: common symptoms, causes, how physiotherapy and exercise may help, what the evidence says, and when to get urgent help.",
    facts: `Body area: Knee (front, around the kneecap)
Also called: Runner's knee, patellofemoral pain syndrome (PFPS), anterior knee pain
Usually managed by: Physiotherapist, sports physician or GP
Related exercises: Bridge exercise, Sit-to-stand, Standing balance practice`,
    body: `Patellofemoral pain is one of the most common causes of knee pain in people who are active, especially teenagers and young adults. It is often called "runner's knee", but it can affect anyone, including people who do not run.

## What it is

The kneecap (patella) glides in a groove at the end of the thigh bone (femur). This area is called the patellofemoral joint. Patellofemoral pain is pain felt around or behind the kneecap, usually when this joint is under load, such as when the knee is bent and carrying body weight.

It is usually an overload problem rather than damage you can see on a scan.

## Common symptoms

- A dull, aching pain at the front of the knee, around or behind the kneecap
- Pain that usually starts gradually and is linked to activity
- Pain when climbing stairs, squatting, kneeling, running or jumping
- Pain after sitting for a long time with the knees bent (sometimes called the "cinema sign")
- One or both knees may be affected
- Sometimes a cracking or popping feeling when climbing stairs or standing up

## Possible causes and risk factors

- **Overuse:** repeated activities that load the knee, such as running, jumping, squatting and stairs
- **A sudden change in activity**, such as training more often, for longer or harder
- **Training technique or equipment**, including changes in footwear or running surface
- **Muscle weakness or imbalance** around the hip and thigh, which can change how the kneecap is loaded
- **Age and activity:** most common in active adolescents and young adults

Often there is no single cause; several factors add up.

## How it is usually assessed

A physiotherapist or doctor will ask how the pain started, which activities bring it on and what your training or work involves. They will examine your knee, hip and foot, watch how you move (for example squatting or stepping), and check strength and flexibility.

X-rays or scans are not usually needed, but may be used if the history or examination suggests a different problem, such as an injury inside the joint or arthritis.

## How physiotherapy may help

A physiotherapist can explain what is causing the pain, help you adjust your activity so the knee settles, and build a gradual plan to strengthen the hip and thigh muscles.

[evidence:moderate] Exercise therapy may reduce pain and improve function, both in the short and long term, and help more people recover. The evidence is consistent, but the studies were of low quality.
[evidence:limited] Exercises for the hip as well as the knee may reduce pain more than knee exercises alone, but more research is needed.
[evidence:limited] Taping, knee braces or foot supports may help some people in the short term alongside exercise, but the evidence is mixed.
[evidence:moderate] Changing training load (how much, how often and how hard) is a common first step and is widely recommended.

Surgery is very rarely needed for patellofemoral pain.

## Everyday self-care

- **Adjust, don't stop.** Reduce activities that clearly make the pain worse for a while, and choose ones that are more comfortable, such as cycling or swimming if they suit you.
- **Build up gradually** when returning to running or sport.
- **Change position often** if sitting with your knees bent is painful.
- **Check your footwear**, especially if it is worn out or newly changed.
- **Ice packs** wrapped in a cloth may ease soreness after activity for some people.

Ask a pharmacist or doctor before using pain medicines.

## Recovery outlook

Most people improve with activity changes and exercise therapy, although it can take several weeks to months, and the pain may come back if training load rises too quickly. Some people have symptoms that last longer. A physiotherapist can help you understand what affects your knee so you can manage future flare-ups.

## When to get urgent help

E> Get urgent medical help if your knee is very painful after an injury, you cannot put any weight on it, it is badly swollen or has changed shape, it locks or gives way, or it is red and hot and you have a fever or feel shivery. In an emergency, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## What the evidence says

S> A Cochrane review of 31 studies found very low quality but consistent evidence that exercise therapy for patellofemoral pain may reduce pain, improve function and help long-term recovery. It could not say which type of exercise is best. Orthopaedic guidance (AAOS) also recommends activity changes and a therapeutic exercise programme first, with surgery only for rare severe cases.

## Questions people ask

### Should I stop running completely?

Not always. Many people can keep some activity by reducing how much and how hard they run, then building back up. A physiotherapist can help you decide what is right for you.

### Does cracking in my knee mean damage?

Painless clicking or cracking is common and usually normal. Tell a health professional if the knee locks, gives way or the clicking is painful.

### Why work on my hips for a knee problem?

The hip muscles help control how the thigh and knee line up when you move. Strengthening them may change how load passes through the kneecap.`,
    references: refs(R.aaosPFPS, R.cochPF, R.nhsKneePain),
    related: ["sports-physiotherapy", "therapeutic-exercise", "taping", "knee-osteoarthritis"],
  },
  {
    slug: "acl-injury",
    category: "physio-knee",
    sort: 3,
    title: "ACL injury (anterior cruciate ligament)",
    summary: "An ACL injury is a tear of a key ligament in the middle of the knee, often during sport. Rehabilitation with a physiotherapist is central, whether or not surgery is chosen, and return to sport takes months.",
    seoTitle: "ACL Injury: Symptoms, Rehab and Physiotherapy",
    seoDescription: "What an ACL tear is, common symptoms, how it is assessed, the role of physiotherapy with or without reconstruction, recovery time and when to get urgent help.",
    facts: `Body area: Knee
Also called: ACL tear, cruciate ligament injury, ACL rupture
Usually managed by: Orthopaedic surgeon or sports doctor with a physiotherapist
Related exercises: Bridge exercise, Sit-to-stand, Standing balance practice`,
    body: `The anterior cruciate ligament (ACL) is one of the main ligaments that keep the knee stable. ACL injuries are common in sports that involve sudden stops, twists and jumps, such as football, kabaddi, basketball, netball and skiing.

## What it is

The ACL runs diagonally through the middle of the knee, joining the thigh bone to the shin bone. It stops the shin bone sliding forward and helps control twisting. An ACL injury can be a partial or complete tear. Most ACL tears do not heal on their own because the torn ends separate.

ACL tears often happen together with other knee injuries, such as damage to the meniscus (the shock-absorbing cartilage) or other ligaments.

## Common symptoms

- A "pop" sound or feeling at the moment of injury
- The knee giving way under you
- Swelling that usually develops within hours of the injury
- Pain, especially when trying to put weight on the leg
- Loss of full movement in the knee
- A feeling that the knee is unstable or "wobbly", especially when turning or changing direction
- Difficulty continuing with sport

## Possible causes and risk factors

Most ACL injuries happen without contact, when the knee twists or overextends. Common ways include:

- Changing direction quickly
- Stopping suddenly or slowing down while running
- Landing awkwardly from a jump
- A direct blow to the knee, such as a tackle

Factors that may increase risk include being a female athlete (rates are several times higher than in males), being younger, having looser joints, higher body weight and weaker leg muscles.

## How it is usually assessed

A doctor, often an orthopaedic or sports doctor, will ask how the injury happened and examine both knees. Specific tests check how much the shin bone moves forward compared with the other knee. An X-ray may be used to check for a broken bone, and an MRI scan is often used to confirm the ACL tear and look for other injuries.

Physiotherapists are often involved early, helping with swelling, movement and walking, and in planning rehabilitation.

## How physiotherapy may help

Treatment depends on your age, activity level, other injuries and goals. Options include rehabilitation without surgery, or surgery (usually ACL reconstruction) followed by rehabilitation. Either way, physiotherapy is central.

[evidence:strong] Structured rehabilitation with a physiotherapist is a standard and essential part of recovery after ACL reconstruction, helping people regain movement, strength and confidence.
[evidence:moderate] Some people, particularly those who do not return to twisting or pivoting sports, can manage well with rehabilitation alone, without surgery.
[evidence:moderate] Injury-prevention warm-up programmes that train jumping and landing technique have been shown to reduce ACL injuries in sport.
[evidence:limited] Knee braces during sport have not been shown to specifically reduce ACL injuries.

**Rehabilitation after reconstruction, in general terms:** it usually starts soon after surgery with reducing swelling, regaining movement and walking normally. Over the following weeks and months, it builds strength, balance and control, then gradually returns to running, jumping and sport-specific movements. Your surgeon and physiotherapist will set the stages and decide with you when it is safe to move on. Read more about [how rehabilitation works](/physiotherapy/rehabilitation/how-rehabilitation-works) and [post-surgical physiotherapy](/physiotherapy/types/orthopaedic-and-post-surgical-physiotherapy).

## Everyday self-care

- **Straight after an injury:** stop playing, rest, use an ice pack wrapped in a cloth, raise the leg and get the knee checked.
- **Do not return to sport** until a health professional has assessed you.
- **Use crutches or a brace** only as advised.
- **Follow your rehabilitation plan** and ask questions if anything is unclear.
- **Stay generally active** in ways that are safe for your knee, to keep fitness and mood up.

## Recovery outlook

Recovery is a long process. After ACL reconstruction, many people use crutches or a brace for one to six weeks. Physiotherapy often continues for several months. MedlinePlus notes that a full return to activities and sport often takes 4 to 6 months, and up to 9 to 12 months for sports involving quick changes of direction. Most people have a stable knee after reconstruction, but returning to the same level of sport is not certain for everyone. Without treatment, an unstable knee can lead to further damage.

## When to get urgent help

E> Get emergency help if, after a knee injury, the foot is cold, pale or blue, the knee looks deformed, or there is numbness or tingling in the leg; this may mean a dislocation with injury to blood vessels or nerves. Get urgent medical care if you cannot put weight on the leg or the knee swells quickly after an injury. In an emergency, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## What the evidence says

S> Orthopaedic sources (AAOS, MedlinePlus) describe both non-operative management with physical therapy and surgical reconstruction as options, chosen according to the person's needs and goals. Rehabilitation is part of both paths. Prevention programmes that teach jumping and landing technique have been shown to reduce ACL injuries, while braces have not been shown to prevent ACL tears specifically.

## Questions people ask

### Will I definitely need surgery?

Not always. The decision depends on how unstable the knee is, other injuries, your age and the activities you want to return to. Discuss options with an orthopaedic surgeon and physiotherapist.

### How long before I can play sport again?

It often takes many months, and longer for pivoting sports. Your surgeon and physiotherapist will judge readiness by how your knee is functioning, not just by time.

### Can ACL injuries be prevented?

Not every injury can be prevented, but warm-up programmes that train strength, balance and landing technique can lower the risk.`,
    references: refs(R.aaosACL, R.mpACL, R.mpACLR, R.nhsKneePain),
    related: ["sports-physiotherapy", "orthopaedic-and-post-surgical-physiotherapy", "how-rehabilitation-works", "standing-balance-practice"],
  },

  // ------------------------------------------------------------------ Ankle and foot
  {
    slug: "ankle-sprain",
    category: "physio-ankle-foot",
    sort: 1,
    title: "Ankle sprain",
    summary: "An ankle sprain is a stretch or tear of the ligaments around the ankle, usually from rolling or twisting it. Most heal within weeks, and physiotherapy can help restore strength and balance and lower the risk of the ankle giving way again.",
    seoTitle: "Ankle Sprain: Symptoms, Self-care and Physiotherapy",
    seoDescription: "What an ankle sprain is, common symptoms, first self-care steps, how physiotherapy may help, recovery time, and signs of a fracture needing urgent help.",
    facts: `Body area: Ankle
Also called: Sprained ankle, rolled ankle, twisted ankle
Usually managed by: Self-care, GP, physiotherapist; doctor or emergency department if a fracture is possible
Related exercises: Ankle circles, Heel raises, Standing balance practice`,
    body: `An ankle sprain is one of the most common injuries, at home, at work and in sport. Stepping off a kerb, walking on uneven ground or landing badly from a jump can all roll the ankle.

## What it is

Ligaments are strong bands of tissue that connect bones and keep joints stable. In an ankle sprain, one or more of these ligaments is stretched or torn, most often on the outer side of the ankle when the foot rolls inwards. Sprains can be mild (a stretch), moderate (a partial tear) or severe (a complete tear).

## Common symptoms

- Pain around the ankle, often on the outer side
- Swelling and bruising
- Difficulty moving the ankle normally
- Difficulty or pain putting weight on the foot
- Sometimes a "pop" felt at the time of a more severe injury
- Later, a feeling that the ankle is weak or gives way

A severe sprain can look and feel similar to a broken bone, which is why some injuries need to be checked.

## Possible causes and risk factors

- Rolling or twisting the foot, often on uneven ground
- Sports with jumping, landing and quick changes of direction
- Tired muscles or not warming up
- A previous ankle sprain, especially if it did not fully recover
- Unsupportive or poorly fitting footwear

## How it is usually assessed

A doctor or physiotherapist will ask how the injury happened, look at the ankle, gently feel and move it, and check whether you can put weight on it. Diagnosis is mostly based on this history and examination.

An X-ray may be needed to rule out a broken bone, depending on your symptoms and the examination; a doctor decides this. X-rays do not show ligaments, so an MRI scan is occasionally used if other injuries are suspected or the ankle is not recovering.

## How physiotherapy may help

A physiotherapist can guide you through recovery and plan exercises to strengthen the muscles around the ankle, restore movement, and retrain balance and your sense of where your ankle is (proprioception).

[evidence:moderate] Physiotherapy and exercise-based rehabilitation, including balance and strengthening work, can help people recover from an ankle sprain and reduce the chance of the ankle feeling unstable later.
[evidence:moderate] In the first couple of days, protecting the ankle, ice, compression and elevation can help reduce pain and swelling, followed by a gradual return to movement once pain allows.
[evidence:limited] A brace or support may be advised for a time after a more severe sprain.
[evidence:none] There is not enough research to say that acupuncture is effective for a sprained ankle.

## Everyday self-care

For the first 2 to 3 days, health services such as the NHS and healthdirect suggest:

- **Protect and rest** the ankle and avoid activities that cause pain.
- **Ice:** an ice pack wrapped in a cloth, never directly on the skin.
- **Compression:** a bandage can help with swelling and support.
- **Elevation:** raise the ankle on a pillow when you can.
- **Avoid "HARM":** heat, alcohol, running and massage in the first days, as these may increase swelling.

When you can move the ankle without pain stopping you, try to keep it moving gently so it does not become stiff. Ask a pharmacist or doctor which pain relief is right for you.

## Recovery outlook

Most mild and moderate ankle sprains feel better within a few weeks; healthdirect says most take 4 to 6 weeks to heal. Severe sprains can take months. Some people still feel some discomfort up to a year later. If the ankle does not heal properly, it can stay weak and unstable (chronic ankle instability), and rehabilitation helps lower this risk. Surgery is rarely needed.

## When to get urgent help

E> Get emergency help if you heard a crack at the time of injury, the ankle looks deformed or is at an odd angle, the foot is numb, tingling or cold, or the skin has turned blue or grey; you may have broken a bone. See a doctor urgently if you cannot put weight on the ankle or walk more than a few steps, the pain or swelling is getting worse, or you have a high temperature or feel shivery. In an emergency, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## What the evidence says

S> Health services including the NHS, healthdirect Australia and AAOS agree that most ankle sprains are diagnosed by history and examination, with X-rays used when a fracture needs to be ruled out. Early self-care (protection, rest, ice, compression and elevation) followed by gradual movement and exercise-based rehabilitation is the usual approach. healthdirect notes there is not enough research to say acupuncture helps.

## Questions people ask

### Should I keep my ankle still until it is fully healed?

Usually not. After the first few days, gentle movement as pain allows tends to help recovery. A physiotherapist can guide when and how to progress.

### Why do I keep spraining the same ankle?

After a sprain, the ankle's strength and balance can stay reduced. Rehabilitation that includes balance training aims to address this.

### Do I need an X-ray?

Not always. A doctor will decide based on where it hurts, whether you can walk and how the ankle looks.`,
    references: refs(R.hdAnkle, R.nhsSprain, R.aaosAnkle),
    related: ["ankle-circles", "standing-balance-practice", "heat-and-cold-therapy", "sports-physiotherapy"],
  },
  {
    slug: "plantar-fasciitis",
    category: "physio-ankle-foot",
    sort: 2,
    title: "Plantar fasciitis (heel pain)",
    summary: "Plantar fasciitis causes pain under the heel and along the arch, often worst with the first steps in the morning. It usually settles with self-care, supportive footwear and stretching, though it can take months.",
    seoTitle: "Plantar Fasciitis: Heel Pain and How Physio May Help",
    seoDescription: "Heel and arch pain from plantar fasciitis: symptoms, causes, self-care, how physiotherapy may help, honest evidence and when heel pain needs urgent care.",
    facts: `Body area: Heel and sole of the foot
Also called: Plantar heel pain, policeman's heel, plantar fasciopathy
Usually managed by: Self-care, GP, physiotherapist, podiatrist
Related exercises: Ankle circles, Heel raises`,
    body: `Plantar fasciitis is one of the most common causes of heel pain in adults. It can make the first steps of the day very uncomfortable, but most people improve with simple measures, even if it takes some time.

## What it is

The plantar fascia is a strong, thick band of tissue that runs along the sole of the foot, from the heel bone to the toes. It supports the arch of the foot. Plantar fasciitis is pain and irritation of this tissue, usually where it attaches to the heel, often from repeated overload.

## Common symptoms

- Pain on the bottom of the foot, around the heel and arch
- Pain that is much worse with the first steps after sleeping or resting
- Pain that eases once you get moving, but returns after standing, walking or running for a long time
- Pain when stretching the sole of the foot, such as lifting the toes or climbing stairs

## Possible causes and risk factors

- Activities that load the heel, such as running, dancing, aerobics and jumping
- Suddenly increasing activity or starting a new type of exercise
- Spending long periods standing or walking, often on hard floors (common in some jobs)
- Being middle-aged or older
- Being overweight or pregnant
- Flat feet or high arches
- Unsupportive footwear, or walking barefoot on hard surfaces
- Tight calf muscles

## How it is usually assessed

A GP, physiotherapist or podiatrist will usually ask about your symptoms and examine your foot, checking for tenderness, tightness and weakness. An X-ray or ultrasound scan is often not needed, but may be used to rule out other causes of heel pain, such as a stress fracture.

## How physiotherapy may help

If heel pain does not settle with self-care, a physiotherapist can show you exercises to stretch and strengthen the foot and calf, and advise on activity and footwear. A podiatrist can advise on insoles, shoes or night splints.

[evidence:moderate] Stretching the sole of the foot and the calf is commonly recommended by health services and may help ease symptoms.
[evidence:moderate] Supportive, cushioned footwear and heel pads or arch supports are commonly recommended and may reduce pain for some people.
[evidence:limited] Supportive taping before activity may help some people in the short term.
[evidence:limited] For heel pain that does not improve, specialists may offer shockwave therapy or steroid injections; these are not first-line, and their benefits and risks should be discussed with the treating clinician.

Read more about [taping](/physiotherapy/treatment-techniques/taping) and [heat and cold therapy](/physiotherapy/treatment-techniques/heat-and-cold-therapy).

## Everyday self-care

General tips from health services include:

- **Rest the foot** when you can, and raise it on a stool.
- **Ice pack** wrapped in a cloth on the sore area for short periods.
- **Wear shoes with cushioned heels and good arch support**, and consider heel pads or insoles.
- **Avoid** high heels, tight pointed shoes, flip-flops and backless slippers, and try not to walk barefoot on hard surfaces.
- **Choose lower-impact activities** such as swimming while the heel settles.
- **Avoid standing or walking for very long periods** where possible.
- **Work towards a healthy weight** if you are overweight.

Ask a pharmacist or doctor before using pain medicines.

## Recovery outlook

Plantar fasciitis often lasts weeks to months. Most people improve with self-care and simple treatments, but it can take patience. Surgery is uncommon and is only considered when other treatments have not helped. The NHS suggests seeing a GP if the pain has not improved after about two weeks of self-care.

## When to get urgent help

E> Get urgent medical help if you have severe heel pain after an injury, heard a snap, grinding or popping noise at the time of injury, cannot walk or cannot stand on tiptoe, the foot or ankle has changed shape, or there is swelling and bruising in the calf and ankle; these may be signs of a broken bone or torn tendon. People with diabetes who have foot pain, numbness or tingling should see a doctor promptly. In an emergency, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## What the evidence says

S> The NHS and healthdirect Australia recommend rest, ice, supportive footwear, insoles or heel pads and stretching as first steps, with physiotherapy or podiatry if it does not improve. Shockwave therapy and steroid injections are options for persistent cases, and surgery is uncommon. Imaging is usually not needed to diagnose plantar fasciitis.

## Questions people ask

### Is it a heel spur?

Some people with heel pain have a small bony spur on an X-ray, but many people have spurs without any pain. A health professional can explain what is likely causing your symptoms.

### Why is the pain worst in the morning?

The plantar fascia and calf tighten while you rest. The first steps stretch them again, which is often painful. Pain usually eases as you move.

### Should I stop walking?

Usually you do not need to stop completely, but cutting down long periods on your feet and choosing supportive shoes can help.`,
    references: refs(R.nhsPF, R.hdPF, R.nhsHeel),
    related: ["achilles-tendinopathy", "heel-raises", "taping", "ankle-circles"],
  },
  {
    slug: "achilles-tendinopathy",
    category: "physio-ankle-foot",
    sort: 3,
    title: "Achilles tendinopathy",
    summary: "Achilles tendinopathy is pain and stiffness in the large tendon at the back of the heel, usually from overload. Guided, gradual loading exercises are a main treatment, but recovery often takes months. A sudden snap may mean a rupture and needs urgent care.",
    seoTitle: "Achilles Tendinopathy: Symptoms and Physiotherapy",
    seoDescription: "Pain at the back of the heel from Achilles tendinopathy: symptoms, causes, how physiotherapy may help, recovery time, and why a sudden snap needs urgent care.",
    facts: `Body area: Back of the heel and lower calf
Also called: Achilles tendinitis, Achilles tendinosis
Usually managed by: Physiotherapist, GP or sports doctor; orthopaedic surgeon if it does not improve
Related exercises: Heel raises, Ankle circles`,
    body: `The Achilles tendon is the largest tendon in the body. It joins the calf muscles to the heel bone and is used every time you walk, run, climb stairs or stand on your toes. When it is overloaded, it can become painful and stiff.

## What it is

Achilles tendinopathy is a painful condition of the Achilles tendon, usually caused by overuse. The word "tendinitis" suggests inflammation, but in longer-lasting cases the tendon tissue itself changes, so many health professionals prefer "tendinopathy". It can affect the middle part of the tendon or where it attaches to the heel bone.

It is different from an **Achilles tendon rupture**, where the tendon tears completely, usually during a sudden movement. A rupture needs urgent medical care.

## Common symptoms

- Pain along the tendon or at the back of the heel, especially with walking, running or going up on your toes
- Stiffness and pain in the morning or after rest
- Tenderness when the tendon is touched or squeezed
- Swelling, warmth or a thickened area along the tendon
- Difficulty standing on tiptoe or pushing off
- Discomfort from shoes rubbing on the back of the heel

## Possible causes and risk factors

- A sudden increase in the amount or intensity of activity
- Tight or weak calf muscles
- Running often, running on hard surfaces, or lots of jumping
- Footwear that does not give enough support
- In middle-aged and older adults, age-related changes in the tendon; arthritis can also play a part

## How it is usually assessed

A doctor or physiotherapist will ask about your symptoms and activities, and examine the tendon for tenderness, thickening and pain when you stand on your toes. They will also check that the tendon is intact. X-rays may be used to look at the heel bone, and an ultrasound or MRI scan may be used if a tear is suspected or surgery is being considered.

## How physiotherapy may help

A physiotherapist can help you manage your activity so the tendon is not overloaded, and guide a gradual strengthening programme for the calf and tendon.

[evidence:moderate] Gradual tendon-loading exercises (including eccentric strengthening for problems in the middle of the tendon), supervised at first by a physiotherapist, are a main non-surgical treatment and help many people.
[evidence:moderate] Reducing or changing activities that cause pain, such as switching to cycling or swimming for a time, helps symptoms settle.
[evidence:limited] Heel lifts, footwear changes, braces or boots may help some people in the short term.
[evidence:none] Steroid injections into the Achilles tendon are not recommended because they can weaken the tendon and increase the risk of rupture.

Loading exercises can damage the tendon if done incorrectly, which is one reason guidance suggests learning them with a physiotherapist first. Read more about [therapeutic exercise](/physiotherapy/treatment-techniques/therapeutic-exercise).

## Everyday self-care

- **Reduce activities that make the pain worse**, rather than stopping all activity.
- **Choose lower-impact activities** for a while, such as swimming or cycling.
- **Run or walk on softer, smoother surfaces** where possible.
- **Wear supportive shoes**, and avoid shoes that press on the back of the heel.
- **Ice** wrapped in a cloth may ease pain after activity; never put ice directly on skin.
- **Build activity back up gradually** after symptoms settle.

Ask a doctor or pharmacist before using pain medicines.

## Recovery outlook

Most people improve without surgery, but it is slow. MedlinePlus notes it may take at least 2 to 3 months for the pain to go, and AAOS notes pain can last longer than 3 months even with early treatment. Symptoms can return if activity increases too fast or the tendon is not kept strong. Surgery is considered only when months of non-surgical treatment have not helped, and recovery after surgery can take up to a year.

## When to get urgent help

E> A sudden snap or pop at the back of the heel or calf, often feeling like being kicked or hit with a stick, followed by difficulty walking, pushing off or standing on tiptoe, may mean the Achilles tendon has ruptured. See a doctor or go to an emergency department straight away; do not wait to see if it settles. Also get urgent help for severe pain with calf swelling, redness or warmth. In an emergency, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## What the evidence says

S> Orthopaedic and health sources (AAOS, MedlinePlus) describe non-surgical care as the main treatment: activity changes, footwear changes, pain relief, and physical therapy with stretching and strengthening, including eccentric exercises. Improvement often takes months. Steroid injections into the Achilles tendon are not recommended because of the risk of rupture.

## Questions people ask

### Should I rest completely?

Usually not. Complete rest can weaken the tendon. Most plans reduce aggravating activity while keeping the tendon working at a level it tolerates, then build up gradually.

### Is Achilles tendinopathy the same as a rupture?

No. Tendinopathy develops gradually from overload. A rupture is a sudden tear and needs urgent assessment.

### Why does it hurt more in the morning?

Tendons often stiffen after rest. Pain and stiffness frequently ease as you start moving, which is typical of tendinopathy.`,
    references: refs(R.mpAch, R.aaosAch, R.nhsHeel),
    related: ["heel-raises", "plantar-fasciitis", "sports-physiotherapy", "therapeutic-exercise"],
  },

  // ------------------------------------------------------------------ Hip and pelvis
  {
    slug: "hip-osteoarthritis",
    category: "physio-hip-pelvis",
    sort: 1,
    title: "Hip osteoarthritis",
    summary: "Hip osteoarthritis is a long-term condition causing pain and stiffness in the hip, often felt in the groin. Exercise, weight management and support are the core treatments, and physiotherapy is also key after hip replacement.",
    seoTitle: "Hip Osteoarthritis: Symptoms and How Physio May Help",
    seoDescription: "What hip osteoarthritis is, symptoms and risk factors, how physiotherapy may help, honest evidence, hip replacement rehab and when hip pain needs urgent help.",
    facts: `Body area: Hip
Also called: Hip OA, "wear and tear" arthritis of the hip
Usually managed by: GP or family doctor, physiotherapist; orthopaedic surgeon for severe cases
Related exercises: Bridge exercise, Sit-to-stand, Standing balance practice`,
    body: `The hip is one of the joints most often affected by osteoarthritis. It can make walking, putting on shoes and socks, getting in and out of cars, and sitting cross-legged or on the floor more difficult.

## What it is

In hip osteoarthritis, the cartilage that cushions the ball-and-socket joint of the hip wears down and the joint changes. This causes pain and stiffness. It is a long-term condition. It cannot be cured, but symptoms vary, do not always get worse, and can often be managed well.

## Common symptoms

- Pain in the groin, front of the thigh or buttock; sometimes felt down to the knee
- Pain that is worse with activity such as walking or climbing stairs
- Stiffness, especially after resting; morning stiffness is usually short
- Reduced movement, for example difficulty bending to put on socks or crossing your legs
- Limping or a change in the way you walk
- Grating or crackling when the joint moves

## Possible causes and risk factors

- **Age:** risk increases as you get older
- **Previous hip injury or other hip problems**
- **Being overweight**, which increases load on the hip
- **Being a woman:** osteoarthritis is more common in women
- **Family history**
- **Other joint conditions** that have damaged the joint

## How it is usually assessed

A doctor or physiotherapist will ask about your symptoms and examine how your hip moves, your strength and the way you walk. NICE guidance says osteoarthritis can usually be diagnosed without imaging in people aged 45 or over with activity-related joint pain and little or no morning stiffness. X-rays or other tests may be used if the symptoms are unusual or another condition is suspected. Hip pain can also come from the lower back, so a professional examination matters.

## How physiotherapy may help

A physiotherapist can explain the condition, design an exercise plan suited to you, advise on walking aids and daily activities, and help you stay active.

[evidence:strong] Therapeutic exercise tailored to the person is a core treatment for hip osteoarthritis and is recommended for everyone with the condition in NICE guidance.
[evidence:moderate] Reviews of trials suggest exercise probably improves hip pain and function, but the average improvements are small, and more and better studies focused on the hip are needed.
[evidence:strong] For people who are overweight, losing weight is likely to improve pain, function and quality of life.
[evidence:moderate] Walking aids such as a walking stick may help some people.
[evidence:limited] Manual therapy may be considered alongside exercise, but there is not enough evidence to support it on its own.
[evidence:none] NICE advises against electrotherapy (such as TENS, ultrasound and laser), acupuncture and dry needling for osteoarthritis because there is not enough evidence of benefit.

**After a hip replacement:** physiotherapy usually starts in hospital, helping you get out of bed and walk with an aid, and continues at home or as an outpatient. A physiotherapist explains how to look after the new hip, how to reduce the risk of dislocation, and how to rebuild strength and flexibility. Read more about [post-surgical physiotherapy](/physiotherapy/types/orthopaedic-and-post-surgical-physiotherapy).

## Everyday self-care

- **Keep active** in ways that suit you, such as walking, cycling or water-based exercise; see [hydrotherapy](/physiotherapy/treatment-techniques/hydrotherapy).
- **Pace yourself:** mix activity with short rests through the day.
- **Make daily tasks easier**, for example a higher chair, a long-handled shoehorn, or a raised toilet seat.
- **Wear comfortable, supportive shoes.**
- **Look after your general health**, including weight, sleep and mood.

Ask a doctor or pharmacist about pain relief, and do not change prescribed medicines without advice.

## Recovery outlook

Hip osteoarthritis is long-term, but many people stay active and manage symptoms with exercise and support. If symptoms seriously affect quality of life and other treatments have not helped, a doctor may discuss a hip replacement. After a hip replacement, recovery can take several months; healthdirect notes most people return to light daily activities after around 6 weeks and most usual activities after about 3 months, although this varies.

## When to get urgent help

E> Get emergency help if you have severe hip pain after a fall or injury, cannot walk or put weight on the leg, or have tingling or loss of feeling in the hip or leg after an injury; these may be signs of a fracture. Get urgent medical advice if severe hip pain starts suddenly without injury, the hip is swollen and hot, or you feel unwell with a high temperature. After hip surgery, get urgent help for calf pain and swelling, chest pain or breathlessness. In an emergency, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## What the evidence says

S> NICE (UK) guidance names therapeutic exercise and weight management (if appropriate), with information and support, as the core treatments for osteoarthritis, and advises against electrotherapy, acupuncture and dry needling. A Cochrane review found exercise probably leads to small improvements in hip pain and function compared with no treatment, and called for more and better studies focused on the hip.

## Questions people ask

### Is it too late for exercise if my hip is already stiff?

Exercise is recommended at all stages of osteoarthritis. A physiotherapist can suggest activities that fit what your hip can do now.

### Will I need a hip replacement?

Not everyone does. Surgery is considered when symptoms seriously affect quality of life and non-surgical treatment has not helped. Age and weight alone should not rule someone out of being considered.

### Why do I feel hip arthritis in my groin or knee?

Pain from the hip joint is often felt in the groin and can spread down the thigh towards the knee.`,
    references: refs(R.niceOA, R.cochHip, R.nhsOA, R.nhsHipPain, R.hdHipRepl),
    related: ["knee-osteoarthritis", "orthopaedic-and-post-surgical-physiotherapy", "hydrotherapy", "geriatric-physiotherapy"],
  },

  // ------------------------------------------------------------------ Other conditions
  {
    slug: "muscle-cramps",
    category: "physio-other-conditions",
    sort: 1,
    title: "Muscle cramps",
    summary: "Muscle cramps are sudden, painful tightening of a muscle, often in the calf and often at night. They are common and usually harmless, but frequent, long-lasting or unusual cramps, or cramps with other symptoms, need a doctor.",
    seoTitle: "Muscle Cramps: Causes, Self-care and When to See a Doctor",
    seoDescription: "Why muscle cramps happen, what may ease them, how a physiotherapist may help, and signs that leg pain or cramps need a doctor or urgent care.",
    facts: `Body area: Usually calf and foot; any muscle can be affected
Also called: Leg cramps, night cramps, muscle spasm, "charley horse"
Usually managed by: Self-care; GP or family doctor if frequent or severe; physiotherapist for stretching advice
Related exercises: Ankle circles, Heel raises`,
    body: `Almost everyone has a muscle cramp at some point. They can be very painful for a short time, but most are harmless. This page explains common triggers, what may help, and when cramps are a sign to see a doctor.

## What it is

A muscle cramp is a sudden, uncontrollable and painful tightening (spasm) of a muscle. The calf and foot muscles are most often affected, but any muscle can cramp. Cramps can last from a few seconds to about 10 minutes, and the muscle may feel sore for up to a day afterwards. Many people get them at night or when resting.

## Common symptoms

- Sudden, sharp pain in a muscle, often the calf
- A hard, tight lump in the muscle that you may be able to feel
- Difficulty moving the affected part until the cramp passes
- Soreness in the muscle afterwards

## Possible causes and risk factors

Often the cause of a cramp is not known. Things that can make cramps more likely include:

- **Overuse or strain** of a muscle, especially during exercise in hot or humid weather
- **Not drinking enough fluids** (dehydration), particularly with heavy sweating
- **Low levels of some minerals**, such as sodium, potassium, calcium or magnesium
- **Ageing**
- **Pregnancy**, usually later in pregnancy
- **Some medicines**, for example some medicines for cholesterol (statins) or blood pressure (diuretics); do not stop a prescribed medicine, but discuss it with your doctor
- **Some medical conditions**, such as an underactive thyroid, kidney disease, or liver disease related to alcohol

## How it is usually assessed

Occasional cramps usually do not need tests. If cramps are frequent, severe or unusual, a doctor will ask when they happen, how long they last, which muscles are affected, what medicines you take, and about your fluid intake, exercise and alcohol use. Blood tests may be used to check minerals, kidney function and thyroid function.

## How physiotherapy may help

Physiotherapy is not usually needed for occasional cramps, but a physiotherapist can show you how to stretch the muscles safely and look at exercise habits, footwear or training load that may be contributing.

[evidence:limited] Stretching and massaging the muscle during a cramp may ease the pain, although most cramps go away on their own.
[evidence:limited] Regular calf stretching may help reduce how often leg cramps happen, but may not stop them completely.
[evidence:moderate] During sport, drinking enough fluids may help prevent cramps linked to dehydration, although water alone does not always help.

## Everyday self-care

- **During a cramp:** gently stretch and massage the muscle. Standing up and putting weight on the leg may also help.
- **After a cramp:** warmth may relax the muscle; some people find an ice pack helps once the pain eases.
- **Drink enough fluids**, especially in hot weather and during exercise.
- **Warm up before exercise** and build up activity gradually.
- **Stay generally active**; see [staying active every day](/library/natural-wellness/staying-active-every-day).

Ask a pharmacist or doctor before taking any medicine for cramps.

## Recovery outlook

Most cramps pass within minutes and are not a sign of anything serious. If cramps are frequent, disturb your sleep, or are linked to an underlying condition or medicine, a doctor can look for the cause and discuss options.

## When to get urgent help

E> Some symptoms that feel like a cramp need urgent care. Get urgent medical help for throbbing pain and swelling in one leg, usually the calf, with red or darkened skin; this can be a blood clot (deep vein thrombosis). Call an ambulance if leg pain or swelling comes with chest pain or shortness of breath. Cramps with heavy sweating, dizziness, headache, confusion or a very high temperature in the heat can be heat exhaustion or heatstroke; heatstroke is an emergency. In an emergency, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

See a doctor (not urgently) if cramps disturb your sleep, last longer than 10 minutes, keep coming back, do not ease with stretching, or come with numbness, weakness or swelling in the legs.

## What the evidence says

S> The NHS, MedlinePlus and the Better Health Channel describe cramps as common and usually harmless. They suggest stretching and massage during a cramp and note regular calf stretching may help reduce cramps. They advise seeing a doctor if cramps are severe, frequent, long-lasting or come with other symptoms, as there may be an underlying cause.

## Questions people ask

### Are night cramps a sign of something serious?

Usually not, especially in older adults and in later pregnancy. If they are frequent, disturb sleep or come with other symptoms, see a doctor to check for causes such as medicines or other conditions.

### Will drinking more water stop my cramps?

It may help if cramps are related to dehydration, such as during hot-weather exercise, but water alone does not always stop cramps.

### How is a cramp different from a blood clot?

A cramp usually comes on suddenly and goes within minutes. Pain and swelling in one leg that lasts, with skin colour changes, needs urgent medical assessment.`,
    references: refs(R.nhsCramps, R.mpCramps, R.bhCramp, R.nhsDVT, R.nhsHeat),
    related: ["physiotherapy-red-flags", "exercising-safely", "heel-raises", "ankle-circles"],
  },
];
