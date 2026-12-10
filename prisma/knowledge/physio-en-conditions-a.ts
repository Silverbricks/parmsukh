// Physiotherapy Knowledge – English seed content, conditions part A: back, neck, shoulder, elbow, wrist and hand.
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedArticle, PhysioCategorySlug } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nhsBack: "Back pain – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/back-pain/",
  hdBack: "Back pain – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/symptoms/aches-and-pains/back-pain",
  niceNg59Recs: "Low back pain and sciatica in over 16s: recommendations – NICE, 2016, updated 2020. https://www.nice.org.uk/guidance/ng59/chapter/Recommendations",
  whoBack: "Low back pain – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/low-back-pain",
  cochraneBack: "Exercise for treatment of chronic low back pain – Cochrane, 2021. https://www.cochrane.org/evidence/CD009790_exercise-treatment-chronic-low-back-pain",
  nhsSciatica: "Sciatica – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/sciatica/",
  hdSciatica: "Sciatica – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/back-and-spinal-disorders/sciatica",
  bhcSciatica: "Sciatica – Better Health Channel (Victoria, Australia), accessed 2026. https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/sciatica",
  nhsNeck: "Neck pain and stiff neck – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/neck-pain-and-stiff-neck/",
  hdNeck: "Neck pain – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/symptoms/aches-and-pains/neck-pain",
  mlNeck: "Neck Injuries and Disorders – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/neckinjuriesanddisorders.html",
  nhsHeadache: "Headaches – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/headaches/",
  nhsWhiplash: "Whiplash – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/whiplash/",
  hdWhiplash: "Whiplash – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/accidents-and-injuries/whiplash",
  nhsFrozen: "Frozen shoulder – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/frozen-shoulder/",
  hdFrozen: "Frozen shoulder – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/joint-and-muscle-diseases/frozen-shoulder",
  aaosFrozen: "Frozen Shoulder – OrthoInfo, American Academy of Orthopaedic Surgeons, accessed 2026. https://www.orthoinfo.org/bodypart/shoulder/frozen-shoulder/",
  nhsShoulder: "Shoulder pain – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/shoulder-pain/",
  hdRotator: "Rotator cuff injury – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/accidents-and-injuries/rotator-cuff-injury",
  aaosCuffTears: "Rotator Cuff Tears – OrthoInfo, American Academy of Orthopaedic Surgeons, accessed 2026. https://www.orthoinfo.org/bodypart/shoulder/rotator-cuff-tears/",
  aaosImpingement: "Shoulder Impingement/Rotator Cuff Tendinitis – OrthoInfo, American Academy of Orthopaedic Surgeons, accessed 2026. https://www.orthoinfo.org/bodypart/shoulder/shoulder-impingementrotator-cuff-tendinitis/",
  nhsTennis: "Tennis elbow – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/tennis-elbow/",
  hdTennis: "Tennis elbow – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/joint-and-muscle-diseases/tennis-elbow",
  aaosTennis: "Tennis Elbow (Lateral Epicondylitis) – OrthoInfo, American Academy of Orthopaedic Surgeons, accessed 2026. https://www.orthoinfo.org/bodypart/elbow/tennis-elbow-lateral-epicondylitis/",
  nhsCts: "Carpal tunnel syndrome – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/carpal-tunnel-syndrome/",
  hdCts: "Carpal tunnel syndrome – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/joint-and-muscle-diseases/carpal-tunnel-syndrome",
  aaosCts: "Carpal Tunnel Syndrome – OrthoInfo, American Academy of Orthopaedic Surgeons, accessed 2026. https://www.orthoinfo.org/bodypart/hand-wrist/carpal-tunnel-syndrome/",
  mlCts: "Carpal Tunnel Syndrome – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/carpaltunnelsyndrome.html",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Physiotherapy conditions, part A. Educational only: no diagnosis, assessment, exercise prescription or doses. Awaiting physiotherapist review. */
export const PHYSIO_CONDITIONS_A: SeedArticle<PhysioCategorySlug>[] = [
  // ------------------------------------------------------------------ Back
  {
    slug: "lower-back-pain",
    category: "physio-back",
    sort: 1,
    title: "Lower back pain",
    summary: "Lower back pain is very common and usually improves within a few weeks. Learn the usual symptoms and causes, how it is assessed, how physiotherapy may help, everyday self-care and the warning signs that need urgent care.",
    seoTitle: "Lower Back Pain: Causes, Physiotherapy and Self-Care",
    seoDescription: "Why lower back pain happens, how it is assessed, what the evidence says about physiotherapy and exercise, everyday self-care and urgent warning signs.",
    facts: `Body area: Lower back
Also called: Low back pain, lumbago, non-specific low back pain
Usually managed by: GP, physiotherapist
Related exercises: Pelvic tilt, cat-camel spine mobility, bridge exercise`,
    body: `Lower back pain is one of the most common health problems in the world. The World Health Organization reports that it is the leading cause of disability worldwide. Most episodes are not caused by serious damage, and most people feel much better within a few weeks. This page explains what is known and how physiotherapy may help. It is general information only and cannot tell you what is causing your own pain.

## What it is

Lower back pain is pain, stiffness or muscle tension between the bottom of the ribs and the top of the legs. In most people no single damaged structure can be found, so doctors call it **non-specific low back pain**. This does not mean the pain is imagined. Joints, discs, muscles, ligaments and the nervous system can all play a part, and the brain's processing of pain signals also matters.

Health services usually describe back pain by how long it has lasted:

- **Acute**: less than about 6 weeks
- **Subacute**: about 6 to 12 weeks
- **Chronic (long-lasting)**: more than 12 weeks

A smaller number of people have back pain from a specific cause, such as a nerve being irritated (see [sciatica](/physiotherapy/conditions/sciatica)), a fracture, an infection or, rarely, cancer. These need medical care.

## Common symptoms

- Aching, stiffness or sharp pain in the lower back
- Pain that changes with position or movement, for example worse after sitting for a long time
- Muscle tightness or spasm
- Difficulty bending, lifting, turning over in bed or getting up from a chair
- Pain that spreads into the buttock or upper thigh

Pain, tingling or numbness that travels below the knee may suggest a nerve is involved and should be checked by a health professional.

## Possible causes and risk factors

Often there is no clear trigger. Things that are linked with back pain include:

- Lifting, twisting or bending awkwardly, or a sudden increase in physical work
- Long periods of sitting or standing in one position
- Low physical activity and reduced fitness
- Heavy manual work, including farm and construction work
- Smoking and excess body weight
- Stress, low mood, poor sleep and worry about the pain, which can make pain feel worse and last longer
- Ageing changes in the spine, which are very common in people without any pain

i> Scans often show "wear and tear", disc bulges or arthritis even in people with no back pain at all. NICE advises that imaging is not routinely needed for non-specific low back pain, because it rarely changes treatment.

## How it is usually assessed

A doctor or physiotherapist will ask about how the pain started, what makes it better or worse, your general health, your work and daily activities, and any warning signs. They will usually examine how you move, and may check feeling, strength and reflexes in your legs. They use this to rule out serious causes and decide on a plan. Scans and blood tests are only needed in particular situations. Please do not try to diagnose yourself from this page.

## How physiotherapy may help

A physiotherapist aims to help you understand your pain, stay active and return to normal activities. Approaches may include:

- **Education and reassurance** about back pain and how to manage flare-ups
- **Therapeutic exercise** chosen for you, which might include stretching, strengthening, aerobic activity, yoga or Pilates-style work (see [therapeutic exercise](/physiotherapy/treatment-techniques/therapeutic-exercise))
- **Hands-on treatment** such as spinal mobilisation, manipulation or soft tissue work, used alongside exercise (see [manual therapy](/physiotherapy/treatment-techniques/manual-therapy))
- **Advice on work, lifting and posture** (see [lifting safely](/physiotherapy/posture/lifting-safely))
- **Combined physical and psychological programmes** for long-lasting pain that is affecting daily life

[evidence:strong] Staying active and continuing normal activities as much as possible helps recovery more than bed rest.
[evidence:strong] Exercise is recommended by NICE and the World Health Organization for long-lasting (chronic) low back pain; a 2021 Cochrane review found it probably reduces pain and improves function compared with no treatment or usual care, although the benefit is usually modest.
[evidence:moderate] Manual therapy may help when combined with exercise as part of a treatment package; it is not recommended on its own.
[evidence:moderate] Programmes that combine physical and psychological approaches may help people whose pain has lasted a long time and is limiting their life.
[evidence:none] NICE recommends against TENS, therapeutic ultrasound, interferential therapy, traction, and back belts or corsets for low back pain, because they have not been shown to help.

No single type of exercise has been shown to be clearly best. The right approach is usually one you can do safely and keep doing.

## Everyday self-care

- **Keep moving gently.** Carry on with daily activities as much as you can, even if you need to go a bit slower. Gentle walking is often a good start.
- **Avoid long bed rest.** Lying down for long periods usually makes stiffness worse.
- **Pace yourself.** Break heavy or long tasks into smaller parts and change position often.
- **Heat** such as a warm shower or heat pack may ease muscle tension for some people (see [heat and cold therapy](/physiotherapy/treatment-techniques/heat-and-cold-therapy)).
- **Look after sleep, stress and mood**, as these strongly affect how pain feels.
- **Ask a pharmacist or doctor** about pain relief that is suitable for you.

## Recovery outlook

Most people with a new episode of lower back pain improve a lot within a few weeks. Back pain can come back, and some people have pain that lasts longer or flares up from time to time. Even then, most people can stay active, keep working and enjoy life, especially with good information and support. Recovery is different for everyone, and nobody can promise how quickly any one person will improve.

## When to get urgent help

E> Go to an emergency department or call 112 in India, 000 in Australia, or your local emergency number if back pain comes with: new loss of bladder or bowel control or difficulty passing urine; numbness around the genitals, bottom or inner thighs (saddle area); new or worsening weakness in one or both legs; severe pain after a fall, accident or other injury; back pain with fever or feeling very unwell; or chest pain or breathlessness. See a doctor soon if you have unexplained weight loss, a history of cancer, pain that is worse at night or does not ease with rest, or a lump or change in the shape of your back.

[[find-help]]

## What the evidence says

S> NICE guidance (NG59) and the World Health Organization agree that people with low back pain should be encouraged to stay active, and that exercise is a key part of treatment. NICE advises that manual therapy should only be used alongside exercise, and that TENS, ultrasound, interferential therapy, traction and back belts should not be used. Routine scans are not recommended unless a serious cause is suspected or the result would change treatment.

## Questions people ask

### Should I rest until the pain goes away?

Short breaks are fine, but long bed rest is not recommended. Moving gently and continuing everyday activities usually helps recovery. A physiotherapist can help you find a level of activity that feels manageable.

### Do I need an X-ray or MRI?

Usually not. Most lower back pain does not need a scan. A doctor will arrange one if there are warning signs or if the result would change your treatment.

### Can I see a physiotherapist without a doctor's referral?

In many places, including India and Australia, you can see a physiotherapist directly. A physiotherapist will refer you to a doctor if anything needs medical attention. You can [find a verified physiotherapist](/practitioners?type=PHYSIOTHERAPY) through PARMSUKH.`,
    references: refs(R.niceNg59Recs, R.whoBack, R.cochraneBack, R.nhsBack, R.hdBack),
    related: ["sciatica", "pelvic-tilt", "lifting-safely", "therapeutic-exercise"],
  },
  {
    slug: "sciatica",
    category: "physio-back",
    sort: 2,
    title: "Sciatica",
    summary: "Sciatica is pain, tingling or numbness that travels from the lower back or buttock down the leg, usually because a nerve root is irritated. It often settles within weeks to months. Learn how it is assessed, how physiotherapy may help and which symptoms need emergency care.",
    seoTitle: "Sciatica: Symptoms, Physiotherapy and Warning Signs",
    seoDescription: "What sciatica is, common causes, how it is assessed, what the evidence says about physiotherapy, everyday self-care and emergency warning signs.",
    facts: `Body area: Lower back, buttock and leg
Also called: Lumbar radiculopathy, nerve root pain, "pinched nerve"
Usually managed by: GP, physiotherapist; sometimes a spinal specialist
Related exercises: Pelvic tilt, cat-camel spine mobility`,
    body: `Sciatica describes pain that travels along the path of the sciatic nerve, from the lower back or buttock down the back of the leg, sometimes to the foot. It can be very painful and worrying, but it usually gets better with time and gentle activity. This page is general information and cannot tell you what is causing your own symptoms.

## What it is

The sciatic nerve is the longest nerve in the body. It is formed from nerve roots that leave the lower spine. When one of these roots is irritated or pressed on, pain and other symptoms can be felt in the leg, often more than in the back. Doctors may call this **lumbar radiculopathy** or nerve root pain.

Sciatica is a description of symptoms rather than a single disease. The most common cause is a bulging or slipped (herniated) disc in the lower back.

## Common symptoms

- Pain in the buttock and down the back of one leg, sometimes into the foot
- Pain that may be described as burning, shooting or electric
- Tingling ("pins and needles") or numbness in the leg or foot
- Weakness in the leg or foot
- Pain that is worse when sitting, coughing, sneezing or straining
- Lower back pain, which may be milder than the leg pain

Symptoms usually affect one leg. Symptoms in both legs need prompt medical attention.

## Possible causes and risk factors

- A bulging or herniated disc pressing on a nerve root (the most common cause)
- Narrowing of the spaces around the nerves (spinal stenosis), more common with ageing
- A vertebra slipping forward over another (spondylolisthesis)
- Less commonly, injury, infection or a growth near the spine

Things linked with a higher chance of sciatica include age (most common between about 30 and 50), heavy lifting or physically demanding work, long periods of sitting or driving, smoking, excess body weight and low physical activity. Pregnancy can also cause sciatica-like pain.

## How it is usually assessed

A doctor or physiotherapist will ask about where the pain travels, how it started and any warning signs. They will usually check your movement, and test feeling, strength and reflexes in your legs, and may do a straight-leg raise test. Scans such as MRI are usually only needed if symptoms are severe, getting worse, not improving after several weeks, or if surgery or an injection is being considered. Please do not try to diagnose yourself from this page.

## How physiotherapy may help

The aim is to ease pain, keep you moving and help you return to normal activities while the nerve settles. Approaches may include:

- **Explaining the problem** and how to manage pain and flare-ups
- **Advice on staying active** and changing position, including at work
- **Therapeutic exercise** chosen for you to keep the spine and hips moving and build strength as symptoms allow
- **Hands-on treatment** used alongside exercise
- **Help to return to work**, driving and activities you enjoy

[evidence:strong] Staying active and avoiding long periods of bed rest is recommended for sciatica, as for low back pain.
[evidence:moderate] NICE recommends considering a group exercise programme, and manual therapy only as part of a package that includes exercise.
[evidence:limited] Studies of specific exercise programmes for sciatica are smaller and less consistent than for low back pain, so the size of the benefit is uncertain.
[evidence:none] NICE recommends against traction, TENS, therapeutic ultrasound and interferential therapy for sciatica.

If symptoms are severe or do not improve, a doctor may discuss medicines, spinal injections or, for a small number of people, surgery.

## Everyday self-care

- **Keep moving gently.** Short walks and continuing daily activities as much as possible usually help.
- **Avoid sitting or lying still for long periods.** Change position often.
- **Heat packs** on painful areas may ease discomfort for some people.
- **Pace activities** and build up slowly rather than pushing through severe pain.
- **Ask a pharmacist or doctor** about pain relief. The NHS notes that paracetamol is unlikely to help sciatica, so medical advice is worthwhile.

## Recovery outlook

The NHS says sciatica usually gets better in a few weeks to a few months, but it can sometimes last longer. Leg pain often eases before numbness or tingling does. Some people have repeat episodes. A small number need further treatment from a specialist. Everyone's recovery is different.

## When to get urgent help

E> Sciatica with any of these could be cauda equina syndrome, a rare emergency. Go to an emergency department or call 112 in India, 000 in Australia, or your local emergency number if you notice: new loss of bladder or bowel control or difficulty passing urine; numbness around the genitals, bottom or inner thighs (saddle area); sciatica in both legs; or new or worsening weakness in a leg or foot, such as foot drop. Also get urgent help for severe pain after a fall or accident, or sciatica with fever.

[[find-help]]

## What the evidence says

S> NICE guidance (NG59) covers both low back pain and sciatica. It recommends self-management advice to stay active, exercise programmes, and manual therapy only alongside exercise. It does not recommend traction, TENS, ultrasound or interferential therapy. For persistent severe sciatica, NICE advises that spinal injections or surgery may be considered by a specialist.

## Questions people ask

### Is sciatica the same as a slipped disc?

Not exactly. A slipped (herniated) disc is the most common cause of sciatica, but other problems, such as narrowing around the nerves, can cause it too.

### Will I need surgery?

Most people do not. Sciatica usually improves without surgery. Surgery may be considered by a specialist when there are serious nerve problems or when severe pain continues despite other treatment.

### Is it harmful to move when it hurts?

The NHS advises that even if moving hurts, it is not harmful and can help you get better faster. A physiotherapist can help you find activities that feel manageable. Sudden weakness or bladder or bowel changes are different and need urgent help.`,
    references: refs(R.niceNg59Recs, R.nhsSciatica, R.hdSciatica, R.bhcSciatica),
    related: ["lower-back-pain", "cat-camel-spine-mobility", "physiotherapy-red-flags", "sitting-posture-and-desk-setup"],
  },
  // ------------------------------------------------------------------ Neck
  {
    slug: "neck-pain",
    category: "physio-neck",
    sort: 1,
    title: "Neck pain",
    summary: "Neck pain and stiffness are common and usually improve within a few weeks. Learn about common causes, including posture and desk work, headaches that start in the neck, how neck pain is assessed, how physiotherapy may help and when to get urgent care.",
    seoTitle: "Neck Pain: Causes, Physiotherapy and Self-Care",
    seoDescription: "Common causes of neck pain and stiffness, neck-related headaches, how physiotherapy may help, everyday self-care and warning signs that need urgent care.",
    facts: `Body area: Neck and upper shoulders
Also called: Stiff neck, non-specific neck pain, cervical pain
Usually managed by: GP, physiotherapist
Related exercises: Neck mobility exercise`,
    body: `Most people have neck pain at some point. It is often linked to how we sit, sleep, work or use phones and laptops, and it usually settles within a few weeks. This page explains common causes, how physiotherapy may help and the warning signs to look out for. It is general information only.

## What it is

Neck pain is pain or stiffness anywhere from the base of the skull to the top of the shoulders. In most people, no serious cause is found, and it is called **non-specific neck pain**. It may come from the muscles, joints or ligaments of the neck.

Sometimes a nerve in the neck is irritated, which can cause pain, tingling or weakness that spreads into the arm. This is called **cervical radiculopathy** and should be checked by a health professional.

### Headaches that start in the neck

A **cervicogenic headache** is a headache that comes from a problem in the neck. It is usually on one side, starts at the back of the head or neck and may spread forward, and is often made worse by certain neck movements or positions. Other kinds of headache are more common, so a doctor or physiotherapist needs to check which type it is.

### Forward head posture

Spending long periods with the head pushed forward, for example looking down at a phone or leaning towards a screen, is often blamed for neck pain. Research has not shown that any one posture causes pain. Staying in **any** position for a long time can make the neck feel stiff and sore, so changing position regularly is usually more useful than holding a "perfect" posture (see [phone and laptop posture](/physiotherapy/posture/phone-and-laptop-posture)).

## Common symptoms

- Aching or stiffness in the neck
- Pain that is worse when holding the head in one position for a long time
- Difficulty turning or tilting the head
- Muscle tightness in the neck and upper shoulders
- Headache, often at the back of the head
- Pain, pins and needles or numbness spreading into the shoulder or arm (if a nerve is involved)

## Possible causes and risk factors

- Sleeping in an awkward position or using an unsuitable pillow
- Long periods at a desk, laptop or phone without breaks
- Carrying heavy bags or loads on one shoulder or the head
- Muscle strain from sport, work or a sudden movement
- Stress and tension
- Age-related changes in the neck (cervical spondylosis), which are common and often cause no symptoms
- Injury, such as [whiplash](/physiotherapy/conditions/whiplash)

## How it is usually assessed

A doctor or physiotherapist will ask how the pain started, what makes it better or worse, whether it spreads into the arms and whether there are headaches or other symptoms. They will usually examine neck movement and may test feeling, strength and reflexes in your arms. Scans are not usually needed unless there are warning signs or nerve symptoms that are not improving. Please do not try to diagnose yourself from this page.

## How physiotherapy may help

A physiotherapist aims to ease pain, restore comfortable movement and help you manage things that may be keeping the pain going. Approaches may include:

- **Advice and reassurance** about neck pain and staying active
- **Therapeutic exercise** chosen for you, such as gentle movement, stretching and strengthening of the neck and upper back
- **Hands-on treatment** such as joint mobilisation and soft tissue work, usually combined with exercise
- **Advice on work set-up**, breaks and daily habits (see [sitting posture and desk set-up](/physiotherapy/posture/sitting-posture-and-desk-setup))

[evidence:moderate] Exercise programmes, especially those that include strengthening, may reduce pain and improve function in long-lasting neck pain.
[evidence:moderate] Manual therapy combined with exercise may give short-term relief for some people, more than either treatment alone.
[evidence:limited] Exercise and manual therapy may help cervicogenic headache, but studies are fewer and smaller.
[evidence:limited] Passive treatments such as TENS, therapeutic ultrasound, traction and neck collars have weak or mixed evidence for neck pain and are not a substitute for staying active.

## Everyday self-care

- **Keep your neck moving gently** and carry on with normal activities as much as you can.
- **Take regular breaks** from screens and change position often.
- **Bring screens up** closer to eye level where possible, rather than looking down for long periods.
- **Warmth**, such as a warm shower or heat pack, may ease stiffness for some people.
- **Use a supportive pillow** that keeps your head and neck in a natural position while you sleep, not too high.
- **Manage stress and sleep**, which can affect muscle tension and pain.
- **Ask a pharmacist or doctor** about suitable pain relief.

## Recovery outlook

Most neck pain improves within a few days to a few weeks. Some people find it comes back from time to time, especially during busy or stressful periods, and a smaller number have pain that lasts longer. Even then, understanding the pain and staying active usually helps people manage well. Each person's recovery is different.

## When to get urgent help

E> Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department, if neck pain comes after a fall, road accident or other injury; comes with fever, a severe headache and a stiff neck (possible meningitis), or sensitivity to light; comes with chest pain, breathlessness or pain spreading to the jaw or arm; or comes with stroke signs such as face drooping, arm weakness or speech difficulty. Get urgent medical help for new weakness, numbness or clumsiness in the arms or legs, problems with walking or balance, or loss of bladder or bowel control.

[[find-help]]

## What the evidence says

S> Health services such as the NHS and healthdirect Australia advise that most neck pain is not serious and gets better by itself, and that keeping the neck moving helps. Research reviews support exercise for long-lasting neck pain, often combined with hands-on treatment. Evidence for passive treatments such as ultrasound and TENS is weak. See a doctor if neck pain does not improve after a few weeks, is very painful, or comes with pins and needles or weakness in the arms.

## Questions people ask

### Is my phone causing my neck pain?

Looking down at a phone for long periods can make the neck feel stiff and sore, but research has not shown that phone use alone causes lasting damage. Changing position, taking breaks and staying active are usually the most helpful steps.

### Should I wear a neck collar?

Soft neck collars are not usually recommended for everyday neck pain, because keeping the neck moving tends to help recovery. A doctor may recommend a collar after certain injuries.

### Can neck problems cause headaches?

Yes, some headaches start in the neck. However, many headaches have other causes, so it is important to have new, severe or unusual headaches checked by a doctor.`,
    references: refs(R.nhsNeck, R.hdNeck, R.mlNeck, R.nhsHeadache),
    related: ["neck-mobility-exercise", "phone-and-laptop-posture", "sitting-posture-and-desk-setup", "manual-therapy"],
  },
  {
    slug: "whiplash",
    category: "physio-neck",
    sort: 2,
    title: "Whiplash",
    summary: "Whiplash is a neck injury caused by a sudden jolt of the head, most often in a road accident. It usually gets better within 2 to 3 months. Learn the symptoms, why a medical check comes first after an accident, how physiotherapy may help and the warning signs that need emergency care.",
    seoTitle: "Whiplash: Symptoms, Recovery and Physiotherapy",
    seoDescription: "What whiplash is, symptoms after a road accident or fall, why a medical check comes first, how physiotherapy may help and urgent warning signs.",
    facts: `Body area: Neck and upper back
Also called: Whiplash-associated disorder (WAD), neck sprain or strain
Usually managed by: Emergency doctor or GP first, then physiotherapist
Related exercises: Neck mobility exercise`,
    body: `Whiplash is a neck injury that happens when the head is suddenly thrown forwards, backwards or sideways. It is most common after road accidents, but can also happen in sport, falls or a sudden blow. Most people recover well. This page is general information. After any accident, a medical check comes first.

## What it is

During a whiplash injury, the soft tissues of the neck, such as muscles, ligaments and joints, are stretched or strained by the sudden movement. Doctors sometimes call the symptoms that follow a **whiplash-associated disorder**. In most cases there is no broken bone or nerve damage, but these need to be ruled out by a doctor after a significant accident.

## Common symptoms

Symptoms may start straight away or develop over the next day or two. They can include:

- Neck pain and stiffness
- Difficulty moving the head
- Headaches, often at the base of the skull
- Pain in the shoulders, upper back or arms
- Muscle spasms
- Tiredness, dizziness, poor concentration or trouble sleeping
- Worry or low mood after the accident, which is common and worth talking about

## Possible causes and risk factors

- **Road accidents**, especially being hit from behind, including on two-wheelers and in auto-rickshaws
- **Sport**, such as contact sports, horse riding or cricket and kabaddi collisions
- **Falls** or a sudden blow to the head
- **Being pushed or shaken**

Things that may be linked with slower recovery include severe pain early on, many symptoms at the start, and high levels of worry or distress after the accident. Most people still recover.

## How it is usually assessed

After a road accident or fall, a doctor or emergency team will first check for serious injury. They use questions and examination, and sometimes X-rays or other scans, to rule out a fracture, nerve damage or injury to blood vessels. Once serious injury has been ruled out, a physiotherapist may assess how your neck moves, which activities are difficult and what is affecting your recovery. Please do not try to diagnose yourself from this page.

## How physiotherapy may help

The main aim is to help you return to your usual activities while the neck recovers. Approaches may include:

- **Reassurance and clear information** about whiplash and recovery
- **Advice to keep moving** and continue everyday activities
- **Therapeutic exercise** chosen for you to restore neck movement and strength
- **Hands-on treatment** alongside exercise, where suitable
- **Help with pacing, sleep and return to work or driving**
- **Referral** for psychological support or pain services if symptoms last or are very distressing

[evidence:moderate] Continuing normal activities and keeping the neck moving is advised by health services, and resting the neck in a collar does not help recovery.
[evidence:limited] In the first weeks after whiplash, structured physiotherapy sessions have not been shown to work better than good advice to stay active for most people.
[evidence:limited] For symptoms that last more than a few months, exercise-based physiotherapy may help some people, but studies show small and mixed benefits.
[evidence:limited] Passive treatments such as TENS and ultrasound have little good evidence for whiplash.

## Everyday self-care

- **Keep your neck moving gently** and carry on with everyday activities as much as you can. The NHS notes it might hurt a little but helps recovery.
- **Avoid a neck brace or collar** unless a doctor has given one for a specific reason.
- **Avoid resting the neck for long periods.**
- **Warmth or cold packs** may ease pain for some people; use whichever feels better, protecting the skin.
- **Ask a pharmacist or doctor** about suitable pain relief.
- **Look after sleep and stress**, and talk to someone if the accident has left you anxious.

## Recovery outlook

The NHS says whiplash usually gets better within 2 to 3 months, but some people have symptoms for longer. Many people notice improvement within the first few weeks. A smaller group develop long-lasting neck pain, headaches or other symptoms, and may benefit from support from a physiotherapist, doctor, psychologist or pain service. Nobody can predict exactly how long any one person's recovery will take.

## When to get urgent help

E> After a road accident, fall or blow to the head, call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department, if there is: severe neck pain or pain in the middle of the back of the neck; tingling, numbness or weakness in the arms or legs; a sudden "electric shock" feeling down the spine; difficulty walking or sitting upright; loss of bladder or bowel control; a severe headache, confusion, vomiting or drowsiness; or stroke signs such as face drooping, arm weakness or speech difficulty. Do not move someone who may have a neck injury unless they are in danger.

[[find-help]]

## What the evidence says

S> The NHS advises people with whiplash to keep doing everyday activities, take suitable pain relief and avoid neck braces or long periods of rest, and to see a GP if symptoms have not improved after 1 week or pain relief is not working. Trials suggest that most people recover with advice and staying active, and that extra physiotherapy may be most useful for people whose symptoms are not settling.

## Questions people ask

### Should I wear a neck collar after whiplash?

The NHS advises not to use a neck brace or collar for whiplash, because it does not help recovery. A collar may be used by emergency teams if a more serious injury is suspected.

### Why do my symptoms feel worse the day after the accident?

It is common for stiffness and pain to build up over the first day or two. If symptoms are severe or include numbness, weakness or a bad headache, get medical help straight away.

### Can I drive after whiplash?

Only drive when you can turn your head fully and comfortably to check mirrors and blind spots. If you are unsure, ask your doctor or physiotherapist.`,
    references: refs(R.nhsWhiplash, R.hdWhiplash, R.mlNeck),
    related: ["neck-pain", "neck-mobility-exercise", "physiotherapy-red-flags"],
  },
  // ------------------------------------------------------------------ Shoulder
  {
    slug: "frozen-shoulder",
    category: "physio-shoulder",
    sort: 1,
    title: "Frozen shoulder",
    summary: "Frozen shoulder makes the shoulder painful and stiff for months, sometimes years, but most people slowly improve. Learn the stages, who is more likely to get it, how it is assessed, how physiotherapy and other treatments may help and when to get urgent care.",
    seoTitle: "Frozen Shoulder: Stages, Treatment and Physiotherapy",
    seoDescription: "What frozen shoulder is, its stages and risk factors such as diabetes, how it is assessed, what the evidence says about physiotherapy and self-care.",
    facts: `Body area: Shoulder
Also called: Adhesive capsulitis
Usually managed by: GP, physiotherapist; sometimes an orthopaedic specialist
Related exercises: Shoulder pendulum exercise`,
    body: `Frozen shoulder is a condition where the shoulder becomes painful and then increasingly stiff, making everyday tasks like dressing, combing hair or reaching up difficult. It can last a long time, but most people slowly get better. This page is general information and cannot tell you what is causing your own shoulder pain.

## What it is

The shoulder joint is surrounded by a capsule of strong connective tissue. In frozen shoulder, this capsule becomes inflamed, thickened and tight, so the joint loses movement in every direction. Doctors call it **adhesive capsulitis**.

It often passes through three overlapping stages:

1. **Freezing (painful) stage**: pain builds up, often worse at night, and movement starts to reduce.
2. **Frozen (stiff) stage**: pain may ease, but the shoulder becomes very stiff.
3. **Thawing stage**: movement slowly returns.

## Common symptoms

- Shoulder pain, often a dull ache, which can be worse at night and disturb sleep
- Stiffness that makes it hard to move the arm in any direction
- Difficulty with everyday tasks such as dressing, reaching behind the back or lifting the arm above the head
- Pain when lying on the affected side

Other shoulder problems, such as rotator cuff problems or arthritis, can cause similar symptoms, so a proper assessment matters.

## Possible causes and risk factors

The exact cause is not fully understood. It is more common in:

- People aged about 40 to 60, and women more than men
- People with **diabetes**, which is a strong risk factor and common in India
- People with thyroid problems, heart disease or Parkinson's disease
- People whose shoulder has been kept still for a long time, for example after an injury, fracture, surgery or stroke

## How it is usually assessed

A doctor or physiotherapist will usually diagnose frozen shoulder from your symptoms and an examination of how the shoulder moves, both when you move it yourself and when they move it for you. An X-ray or ultrasound may be used to rule out other problems such as arthritis. Blood tests may be suggested to check for diabetes. Please do not try to diagnose yourself from this page.

## How physiotherapy may help

Physiotherapy aims to ease pain, keep as much movement as possible and help you manage daily tasks while the shoulder recovers. What is helpful often depends on the stage:

- **Advice and education** about the condition and its long course
- **Gentle movement and stretching** chosen for you, adjusted to pain levels (for example, gentle swinging movements such as the [shoulder pendulum exercise](/physiotherapy/exercises/shoulder-pendulum-exercise) are sometimes used early on)
- **Hands-on joint mobilisation**, usually alongside exercise
- **Advice on sleeping positions and everyday tasks**
- **Working with your doctor** if pain relief, a steroid injection or other treatments are being considered

[evidence:moderate] A steroid injection into the shoulder, given by a doctor, can reduce pain in the short term, especially in the early painful stage.
[evidence:limited] Exercise and hands-on mobilisation may help pain and movement, but studies are small and of mixed quality; they may work better combined with a steroid injection than alone.
[evidence:limited] Electrotherapy, ultrasound and similar passive treatments have little good evidence for frozen shoulder.

If symptoms are severe and not improving, a specialist may discuss procedures such as hydrodilatation, manipulation under anaesthetic or keyhole surgery to release the capsule.

## Everyday self-care

- **Keep using the arm** for everyday tasks within comfortable limits.
- **Avoid forcing the shoulder** into very painful positions.
- **Heat or cold packs** may ease pain for some people; protect your skin.
- **Try a pillow** to support the arm at night if lying is painful.
- **Look after general health**, including blood sugar if you have diabetes.
- **Ask a pharmacist or doctor** about suitable pain relief.

## Recovery outlook

The NHS says frozen shoulder can take months or years to get better. Most people find the pain eases and movement slowly returns, although some are left with mild stiffness for a long time. Treatment mainly helps manage pain and movement while the condition runs its course. Everyone's recovery is different.

## When to get urgent help

E> Shoulder pain can sometimes come from the heart or lungs. Call 112 in India, 000 in Australia, or your local emergency number if shoulder or arm pain comes with chest pain or pressure, breathlessness, sweating or feeling faint, or pain spreading to the jaw. Get urgent help if the shoulder looks deformed or you cannot move the arm after a fall or injury, if the shoulder is hot, red and swollen with fever, or if there is sudden weakness or numbness in the arm or face.

[[find-help]]

## What the evidence says

S> Frozen shoulder usually improves slowly over months to years. Health services such as the NHS and healthdirect Australia describe treatment as pain relief, shoulder exercises and physiotherapy, with steroid injections or procedures for some people. Research supports steroid injections for short-term pain relief; evidence for exercise and hands-on treatment is less certain, but they are widely used to help keep movement and function.

## Questions people ask

### Will my shoulder ever move normally again?

Most people regain much or most of their movement over time, but it can take a long time, and some people keep mild stiffness. A physiotherapist or doctor can explain what to expect in your situation.

### Is frozen shoulder linked to diabetes?

Yes. People with diabetes are more likely to get frozen shoulder, and it may take longer to settle. Keeping diabetes well managed is good for overall health.

### Should I push through the pain to loosen it?

Forcing a painful shoulder is not usually recommended, especially in the early painful stage. A physiotherapist can help you find the right balance between movement and rest.`,
    references: refs(R.nhsFrozen, R.hdFrozen, R.aaosFrozen),
    related: ["shoulder-pendulum-exercise", "rotator-cuff-problems", "heat-and-cold-therapy", "manual-therapy"],
  },
  {
    slug: "rotator-cuff-problems",
    category: "physio-shoulder",
    sort: 2,
    title: "Rotator cuff problems",
    summary: "The rotator cuff is a group of muscles and tendons that keep the shoulder stable. Tendon irritation, pain when lifting the arm (sometimes called impingement) and tears are common causes of shoulder pain. Learn how they are assessed, how physiotherapy and exercise may help and when to get urgent care.",
    seoTitle: "Rotator Cuff Problems: Tendinopathy, Tears and Physio",
    seoDescription: "Rotator cuff tendinopathy, tears and impingement-related shoulder pain: symptoms, causes, assessment, what the evidence says about exercise and red flags.",
    facts: `Body area: Shoulder
Also called: Rotator cuff tendinopathy, rotator cuff-related shoulder pain, subacromial pain, shoulder impingement, rotator cuff tear
Usually managed by: GP, physiotherapist; sometimes an orthopaedic specialist
Related exercises: Shoulder pendulum exercise`,
    body: `The rotator cuff is a group of four muscles and their tendons that wrap around the top of the upper arm bone. They keep the ball of the shoulder centred in its socket and help lift and turn the arm. Rotator cuff problems are one of the most common causes of shoulder pain, especially in adults over 40. This page is general information only.

## What it is

Rotator cuff problems include:

- **Rotator cuff tendinopathy**: the tendons become painful and less able to cope with load, often after overuse or with ageing. It used to be called tendinitis.
- **Impingement-related shoulder pain**: pain when lifting the arm, especially between shoulder and head height. It was once thought to be caused by the tendon being "pinched" under bone; experts now think it is usually the tendon being irritated, and often use the term **rotator cuff-related shoulder pain** or subacromial pain.
- **Rotator cuff tears**: a partial or full tear in one or more tendons. Tears can happen suddenly from an injury or develop slowly with age. Many people over 60 have tears on scans without any pain.
- **Bursitis**: irritation of a small fluid-filled sac (bursa) above the tendons, which often occurs with tendon problems.

## Common symptoms

- Pain at the top or outer side of the shoulder, sometimes spreading down the upper arm
- Pain when lifting the arm out to the side or overhead, or reaching behind the back
- Pain at night, especially lying on the affected side
- Weakness when lifting or turning the arm
- Clicking or catching with some movements
- After an injury: sudden pain, weakness and difficulty lifting the arm

## Possible causes and risk factors

- Age: tendon changes are more common after about 40
- Repeated overhead work, such as painting, construction, lifting onto shelves or harvesting
- Sports with overhead or throwing movements, such as cricket bowling, badminton, tennis, swimming and volleyball
- A sudden increase in activity or load
- A fall onto an outstretched arm or a sudden heavy pull (can cause a tear)
- Smoking, diabetes and reduced fitness

## How it is usually assessed

A doctor or physiotherapist will ask about how the pain started and which movements are difficult, and will test shoulder movement and strength. Ultrasound or MRI scans may be used, particularly after an injury with sudden weakness or when surgery is being considered. Because tears and tendon changes are common in people without pain, scan findings are always considered alongside your symptoms. Please do not try to diagnose yourself from this page.

## How physiotherapy may help

For most rotator cuff problems that come on gradually, exercise-based physiotherapy is the main treatment. Approaches may include:

- **Explaining the problem** and how to adjust activities without stopping completely
- **Therapeutic exercise** chosen for you, which usually builds strength and control of the shoulder and shoulder blade gradually over weeks to months
- **Hands-on treatment or taping**, sometimes used alongside exercise (see [taping](/physiotherapy/treatment-techniques/taping))
- **Advice on work and sport technique** and returning to overhead activities
- **Working with your doctor** if a steroid injection, scan or surgical opinion is needed

[evidence:moderate] Exercise therapy reduces pain and improves function in rotator cuff-related shoulder pain, and large trials have found that surgery to "make more space" for the tendon (subacromial decompression) works no better than non-surgical care for most people.
[evidence:moderate] A steroid injection can ease pain in the short term, but the benefit usually fades and it does not repair the tendon.
[evidence:limited] For degenerative (age-related) tears, exercise-based physiotherapy often gives results similar to surgery, but the research is still developing.
[evidence:limited] Passive treatments such as therapeutic ultrasound, TENS and taping on their own have weak or mixed evidence.

People with a sudden, significant tear after an injury, especially younger and active adults, may need an early specialist opinion because surgical repair may be considered.

## Everyday self-care

- **Keep the shoulder moving** in comfortable ranges rather than resting it completely.
- **Reduce aggravating tasks for a while**, such as repeated overhead lifting, and build back up gradually.
- **Keep objects close to your body** when lifting (see [lifting safely](/physiotherapy/posture/lifting-safely)).
- **Heat or cold packs** may ease pain for some people; protect your skin.
- **Support the arm with a pillow** at night if lying is uncomfortable.
- **Ask a pharmacist or doctor** about suitable pain relief.

## Recovery outlook

Many people with rotator cuff tendinopathy or impingement-related pain improve over several weeks to months with activity changes and exercise. Recovery can be slow and may have ups and downs. Some tears cause few problems over time, while others need surgery. Recovery after surgery can take many months. Each person's outlook depends on the type of problem, age, general health and the demands of their work and activities.

## When to get urgent help

E> Call 112 in India, 000 in Australia, or your local emergency number if shoulder or arm pain comes with chest pain or pressure, breathlessness, sweating, or pain spreading to the jaw, or with stroke signs such as face drooping, arm weakness or speech difficulty. Go to an emergency department if you cannot lift or move the arm after a fall or injury, the shoulder looks deformed or dislocated, or the shoulder is hot, red and swollen with fever.

[[find-help]]

## What the evidence says

S> Health services and orthopaedic organisations agree that most rotator cuff problems that develop gradually are first treated without surgery, using activity changes, pain relief, exercise-based physiotherapy and sometimes a steroid injection. Large UK and Finnish trials found that subacromial decompression surgery gave no meaningful extra benefit over non-surgical care for most people. Surgery remains an option for some tears, especially after injury.

## Questions people ask

### Is impingement the same as a rotator cuff tear?

No. Impingement-related pain usually means the tendon is irritated, without a tear. A tear is an actual break in the tendon. They can cause similar symptoms, which is why assessment by a professional matters.

### My scan shows a tear. Do I need surgery?

Not always. Many people, especially over 60, have tears without pain, and many tears are managed well without surgery. A specialist will consider your age, symptoms, strength and how the tear happened.

### Should I stop using my arm?

Complete rest is not usually recommended, because it can lead to stiffness and weakness. Reducing activities that clearly make the pain worse, while keeping the shoulder moving, is often more helpful.`,
    references: refs(R.nhsShoulder, R.hdRotator, R.aaosCuffTears, R.aaosImpingement),
    related: ["frozen-shoulder", "shoulder-pendulum-exercise", "therapeutic-exercise", "sports-physiotherapy"],
  },
  // ------------------------------------------------------------------ Elbow, wrist and hand
  {
    slug: "tennis-elbow",
    category: "physio-elbow-wrist-hand",
    sort: 1,
    title: "Tennis elbow",
    summary: "Tennis elbow causes pain on the outer side of the elbow and forearm, usually from repeated gripping and wrist movements. Most people do not get it from tennis. Learn the symptoms, how it is assessed, how physiotherapy may help, and how it differs from golfer's elbow.",
    seoTitle: "Tennis Elbow: Symptoms, Physiotherapy and Self-Care",
    seoDescription: "What tennis elbow is, common causes such as gripping and repeated wrist movement, how physiotherapy may help, golfer's elbow and when to see a doctor.",
    facts: `Body area: Outer elbow and forearm
Also called: Lateral epicondylitis, lateral elbow tendinopathy, lateral epicondylalgia
Usually managed by: GP, physiotherapist; sometimes a hand therapist or orthopaedic specialist
Related exercises: Wrist and finger mobility`,
    body: `Tennis elbow is a common cause of pain on the outer side of the elbow. Despite its name, most people who get it do not play tennis. It is usually linked to repeated gripping, lifting or twisting with the hand and wrist. It can be slow to settle, but most people get better. This page is general information only.

## What it is

The muscles that bend the wrist and fingers backwards attach by a shared tendon to a bony point on the outer elbow. In tennis elbow, this tendon becomes painful and less able to cope with load, usually because of repeated strain. Health professionals call it **lateral elbow tendinopathy** or lateral epicondylitis. It is thought to be mostly a problem of tendon overload rather than ongoing inflammation.

### Golfer's elbow

**Golfer's elbow** (medial epicondylitis) is a similar problem on the **inner** side of the elbow, affecting the tendon of the muscles that bend the wrist and fingers forwards. It is less common than tennis elbow and is managed in a similar way.

## Common symptoms

- Pain and tenderness on the outer side of the elbow, sometimes spreading down the forearm
- Pain when gripping, lifting, or twisting, for example opening a jar, turning a door handle, shaking hands or lifting a kettle or bucket
- Weaker grip
- Pain when straightening the wrist or fingers against resistance
- Stiffness in the elbow in the morning

## Possible causes and risk factors

- Repeated gripping or wrist movements at work or home, such as using tools, typing and mouse use, sewing, cooking, cleaning, carrying bags or farm work
- Sports such as tennis, badminton and squash, especially with poor technique or unsuitable equipment
- A sudden increase in a repetitive activity
- Age: it is most common between about 35 and 54
- Smoking and some medical conditions may be linked with a higher risk

## How it is usually assessed

A doctor or physiotherapist will ask about your work, hobbies and which movements are painful, and will examine the elbow, wrist and neck. Pain on the outer elbow can sometimes come from the neck or from other elbow problems, so a professional assessment matters. Scans are not usually needed unless symptoms are unusual or not improving. Please do not try to diagnose yourself from this page.

## How physiotherapy may help

Physiotherapy aims to reduce pain and gradually help the tendon cope with everyday loads again. Approaches may include:

- **Education** about the condition and how to adjust activities without stopping completely
- **Therapeutic exercise** chosen for you, usually progressive strengthening of the wrist and forearm muscles
- **Advice on grip, tools, technique and workstation set-up**
- **Hands-on treatment** of the elbow or neck in some cases
- **Supports** such as a forearm strap (brace) for some people

[evidence:moderate] Progressive exercise to load the tendon is recommended and may help pain and function, although trials differ in which exercises they use and results vary.
[evidence:moderate] Steroid injections can ease pain for a few weeks, but research has found that people who have them may do worse over the following months and have more recurrences than those who wait and see or have physiotherapy.
[evidence:limited] Forearm straps, taping, manual therapy and shockwave therapy may help some people in the short term, but evidence is mixed.
[evidence:limited] Therapeutic ultrasound and laser therapy have weak evidence for tennis elbow.

The NHS notes that physiotherapy may help if symptoms have not improved after trying treatments at home for 6 weeks, and that surgery may be an option if tennis elbow is still present after 6 to 12 months.

## Everyday self-care

- **Reduce or change the activities** that cause pain for a while, rather than stopping using the arm completely.
- **Use your whole arm** and both hands when lifting, and keep objects close to your body.
- **Use tools with larger, comfortable grips** where possible.
- **Take regular breaks** from repetitive tasks such as typing or tool use.
- **Cold packs** for short periods may ease pain for some people; protect your skin.
- **Ask a pharmacist or doctor** about suitable pain relief, including gels.

## Recovery outlook

Tennis elbow often settles gradually. The NHS says it usually goes away with rest but can sometimes last over a year. Many people improve within several months, especially when they adjust aggravating activities. Symptoms can come back if heavy or repetitive tasks are resumed too quickly. Everyone's recovery is different.

## When to get urgent help

E> Get urgent medical help, or call 112 in India, 000 in Australia, or your local emergency number, if elbow pain follows a fall or injury and the elbow looks deformed, is very swollen or you cannot move it; if the elbow is hot, red and swollen with fever; or if arm pain comes with chest pain, breathlessness, sweating, or stroke signs such as face drooping, arm weakness or speech difficulty. See a doctor if you have numbness or tingling in the hand or fingers.

[[find-help]]

## What the evidence says

S> Tennis elbow usually improves over time. Health services such as the NHS and healthdirect Australia recommend first reducing activities that cause pain, pain relief and exercise, with physiotherapy if it is not settling. Research suggests steroid injections give only short-term relief and may slow longer-term recovery. Surgery is only considered for the small number of people whose symptoms continue for many months despite other treatment.

## Questions people ask

### I have never played tennis. Can I still get tennis elbow?

Yes. Most people with tennis elbow get it from everyday work or household tasks that involve repeated gripping and wrist movement.

### Should I wear an elbow strap?

A forearm strap may ease pain for some people during activities, but it does not suit everyone and the evidence is mixed. A physiotherapist can help you decide whether it is worth trying.

### Is a steroid injection a good idea?

It can give short-term relief, but studies suggest it may slow longer-term recovery and the pain may come back. Talk through the pros and cons with your doctor.`,
    references: refs(R.nhsTennis, R.hdTennis, R.aaosTennis),
    related: ["wrist-and-finger-mobility", "hand-therapy", "therapeutic-exercise", "carpal-tunnel-syndrome"],
  },
  {
    slug: "carpal-tunnel-syndrome",
    category: "physio-elbow-wrist-hand",
    sort: 2,
    title: "Carpal tunnel syndrome",
    summary: "Carpal tunnel syndrome happens when a nerve at the wrist is squeezed, causing tingling, numbness and pain in the hand, often at night. It sometimes settles on its own. Learn the symptoms, risk factors such as pregnancy and diabetes, how it is assessed and how splints, physiotherapy and other treatments may help.",
    seoTitle: "Carpal Tunnel Syndrome: Symptoms, Splints and Physio",
    seoDescription: "What carpal tunnel syndrome is, symptoms such as night-time tingling, risk factors, how it is assessed and what the evidence says about splints and physio.",
    facts: `Body area: Wrist and hand
Also called: CTS, median nerve compression at the wrist
Usually managed by: GP, physiotherapist or hand therapist; sometimes a hand surgeon
Related exercises: Wrist and finger mobility`,
    body: `Carpal tunnel syndrome is a common condition that causes tingling, numbness and pain in the hand and fingers. It happens when a nerve at the wrist is squeezed. It can often be managed without surgery, especially when it is mild. This page is general information only.

## What it is

The **carpal tunnel** is a narrow passage in the wrist, formed by small wrist bones and a strong band of tissue across the front of the wrist. The **median nerve** and the tendons that bend the fingers pass through it. If the space becomes tighter, or the tissues inside swell, the nerve can be squeezed. This affects feeling in the thumb, index finger, middle finger and part of the ring finger, and can weaken some thumb muscles.

## Common symptoms

- Tingling, pins and needles or numbness in the thumb, index, middle and part of the ring finger
- Symptoms that are often worse at night and may wake you, sometimes eased by shaking the hand
- Pain or aching in the hand, wrist or forearm
- Weak grip or clumsiness, such as dropping things or difficulty with buttons
- In long-standing cases, wasting of the muscles at the base of the thumb

Symptoms may affect one or both hands.

## Possible causes and risk factors

Often there is no single cause. Things linked with carpal tunnel syndrome include:

- **Pregnancy**, because of fluid build-up; it often settles after the baby is born
- **Diabetes**, thyroid problems (especially an underactive thyroid) and rheumatoid arthritis
- **Excess body weight**
- **Repetitive or forceful hand and wrist movements**, gripping, or using vibrating tools
- **A wrist injury** such as a fracture
- **Family history**
- Being a woman, and being in middle or older age

## How it is usually assessed

A doctor, physiotherapist or hand therapist will ask about your symptoms and when they happen, and will examine feeling and strength in the hand. They may do simple tests that tap or press over the nerve or hold the wrist in certain positions. **Nerve conduction studies** may be arranged to confirm the diagnosis and check how severe it is, especially if surgery is being considered. Blood tests may check for related conditions such as diabetes or thyroid problems. Tingling in the hand can also come from the neck or other nerves, so please do not try to diagnose yourself from this page.

## How physiotherapy may help

Physiotherapists and hand therapists can help manage mild to moderate carpal tunnel syndrome and support recovery after surgery. Approaches may include:

- **Education** about the condition and activities that may make symptoms worse
- **Wrist splints**, especially worn at night, to keep the wrist in a neutral position
- **Advice on hand use**, tools, grip and work set-up
- **Nerve and tendon gliding movements** chosen for you
- **Rehabilitation after surgery**, including scar care and return to hand use (see [hand therapy](/physiotherapy/types/hand-therapy))

[evidence:moderate] Wearing a wrist splint, particularly at night, may ease symptoms in mild to moderate carpal tunnel syndrome, although the quality of the studies varies.
[evidence:moderate] A steroid injection into the wrist, given by a doctor, can ease symptoms for weeks to months, but symptoms may return.
[evidence:strong] Carpal tunnel release surgery is effective for people with severe or long-lasting symptoms, or signs of nerve damage such as muscle wasting.
[evidence:limited] Nerve and tendon gliding exercises, manual therapy, therapeutic ultrasound and laser therapy have limited or uncertain evidence.

## Everyday self-care

- **Take regular breaks** from repetitive hand tasks and change your grip and position often.
- **Avoid bending the wrist** fully up or down for long periods, including while sleeping.
- **Reduce the force** you use when gripping, and use tools with comfortable handles where possible.
- **Keep your hands warm**, which may ease pain and stiffness.
- **Look after general health**, including blood sugar if you have diabetes.
- **Ask a pharmacist or doctor** about suitable pain relief.

## Recovery outlook

The NHS says carpal tunnel syndrome sometimes gets better by itself in a few months, particularly if it is caused by pregnancy, but it can take months to improve. Mild symptoms often respond to splints and activity changes. Symptoms can come back after injections. Surgery helps most people with more severe symptoms, although numbness that has been present for a long time may not fully recover. Getting it checked early gives the best chance of avoiding lasting nerve damage.

## When to get urgent help

E> Call 112 in India, 000 in Australia, or your local emergency number if sudden numbness or weakness in the hand or arm comes with face drooping, speech difficulty, confusion or weakness on one side of the body, as these are signs of a stroke. Get urgent medical help for numbness or weakness after a wrist injury or fracture, a hand that is very swollen, cold, pale or blue, or rapidly worsening numbness. See a doctor soon if numbness is constant, you are dropping things, or the muscles at the base of the thumb look thinner.

[[find-help]]

## What the evidence says

S> Health services such as the NHS, healthdirect Australia and the American Academy of Orthopaedic Surgeons recommend starting with non-surgical treatment for mild to moderate carpal tunnel syndrome, such as wrist splints, activity changes and sometimes a steroid injection. Surgery is recommended when symptoms are severe, keep coming back or there are signs of nerve damage. Evidence for exercises, ultrasound and other passive treatments is limited.

## Questions people ask

### Why are my symptoms worse at night?

Many people sleep with their wrists bent, which increases pressure in the carpal tunnel. A night splint that keeps the wrist straighter can help some people.

### Does computer use cause carpal tunnel syndrome?

Research does not clearly show that keyboard or mouse use causes it, although repeated or forceful hand use may make symptoms worse in some people. Using vibrating tools has a stronger link.

### Will it go away after pregnancy?

It often settles within weeks to months after the baby is born. If symptoms continue or are severe, see your doctor.`,
    references: refs(R.nhsCts, R.hdCts, R.aaosCts, R.mlCts),
    related: ["wrist-and-finger-mobility", "hand-therapy", "sitting-posture-and-desk-setup", "tennis-elbow"],
  },
];
