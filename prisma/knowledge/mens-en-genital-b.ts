// Men's Health – English seed content: penis & genital health, part B (genital sores, warts and sexually transmitted infections).
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) in December 2026.

import type { SeedArticle, MensHealthCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, remedy promotion or guaranteed results. Awaiting qualified medical review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  whoSti: "Sexually transmitted infections (STIs) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)",
  whoGon: "Gonorrhoea (Neisseria gonorrhoeae infection) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/gonorrhoea-(neisseria-gonorrhoeae-infection)",
  whoChl: "Chlamydia – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/chlamydia",
  whoSyp: "Syphilis – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/syphilis",
  whoHsv: "Herpes simplex virus – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/herpes-simplex-virus",
  whoHpv: "Human papillomavirus and cancer – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/human-papilloma-virus-and-cancer",
  nhsSti: "Sexually transmitted infections (STIs) – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/sexually-transmitted-infections-stis/",
  nhsWarts: "Genital warts – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/genital-warts/",
  nhsHerpes: "Genital herpes – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/genital-herpes/",
  nhsGon: "Gonorrhoea – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/gonorrhoea/",
  nhsChl: "Chlamydia – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/chlamydia/",
  nhsSyp: "Syphilis – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/syphilis/",
  hdSti: "Sexually transmitted infections (STIs) – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/sexually-transmitted-infections-sti",
  hdWarts: "Genital warts – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/sexually-transmitted-infections-sti/genital-warts",
  hdHerpes: "Genital herpes – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/sexually-transmitted-infections-sti/genital-herpes",
  hdGon: "Gonorrhoea (the clap) – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/sexually-transmitted-infections-sti/gonorrhoea-the-clap",
  hdChl: "Chlamydia – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/sexually-transmitted-infections-sti/chlamydia",
  hdSyp: "Syphilis – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/sexually-transmitted-infections-sti/syphilis",
  mlSores: "Genital sores – male – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/003221.htm",
  mlSti: "Sexually transmitted infections – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/sexuallytransmittedinfections.html",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Men's Health – penis & genital health, part B. General education only; awaiting qualified medical review. */
export const MENS_GENITAL_B: SeedArticle<MensHealthCategorySlug>[] = [
  {
    slug: "genital-sores",
    category: "mh-genital",
    sort: 8,
    title: "Genital sores and ulcers",
    summary: "A sore, blister or ulcer on the penis, scrotum or around the anus has many possible causes, including sexually transmitted infections such as herpes and syphilis. It needs a confidential check by a doctor, not home treatment.",
    seoTitle: "Genital Sores in Men: Causes and When to Get Checked",
    seoDescription: "Sores, blisters or ulcers on the penis or genitals: common causes including STIs, why testing matters, and how a confidential doctor visit works.",
    facts: `Also called: genital ulcers, genital blisters
Common signs: a sore, blister, ulcer, open patch or painful spot on the penis, scrotum or around the anus
See a doctor: for any new genital sore, even if it is painless or heals by itself
Urgent: sores with fever, severe pain, or being unable to pass urine
Testing: confidential; partners may need testing too`,
    body: `Finding a sore on your genitals can be worrying and embarrassing. It is a common reason people visit a doctor or sexual health clinic, and the visit is confidential. Many causes can be treated well once the cause is known.

## What is a genital sore?

A genital sore is any blister, ulcer, open patch or broken area of skin on the penis, scrotum, groin or around the anus. Some sores hurt and some do not. A sore that does not hurt is still important: the first sore of syphilis is often painless and can heal on its own while the infection stays in the body.

## Common signs and symptoms

People with genital sores may notice:

- one or more small blisters that break open and form shallow, painful ulcers
- a single firm, round sore that does not hurt
- redness, itching, tingling or burning before a sore appears
- pain when passing urine if urine touches the sore
- swollen, tender glands in the groin
- feeling unwell or feverish, especially with a first episode of herpes

## Possible causes and contributing factors

Common causes are infections passed on through sexual contact, including:

- **genital herpes** – small painful blisters that can come back
- **syphilis** – often a single painless sore (a chancre)
- less common infections such as chancroid and lymphogranuloma venereum

Sores can also come from friction or injury, allergies, skin conditions such as psoriasis, and other infections. Rarely, a sore that does not heal is a sign of skin cancer. These look alike, so photos online cannot tell them apart.

## Lifestyle and health factors

The chance of an STI is higher with new or several partners, sex without condoms, or a past STI. Diabetes and a weakened immune system can slow healing. Alcohol and drugs can make safer sex harder.

## When to seek medical attention

See a doctor or sexual health clinic for **any** new genital sore, even if it is painless, small, or has already healed. Avoid sexual contact until you have been checked.

E> Get same-day urgent care if you have genital sores with a high fever, severe pain, spreading redness, or you are unable to pass urine. If you are very unwell, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor will ask about your symptoms, recent sexual contact and any past infections. These questions are routine and private, and your answers are kept confidential. They will look at the area and may:

- take a gentle swab from the sore
- arrange a blood test for syphilis and HIV
- offer tests for other STIs, as more than one infection can be present

!> Sexually transmitted infections need testing and treatment prescribed by a doctor. Natural approaches cannot treat them. Sexual partners may need testing and treatment too.

## Available treatment approaches

Treatment depends on the cause and is chosen by a doctor after assessment: antibiotics prescribed by a doctor for bacterial infections such as syphilis, antiviral medicines prescribed by a doctor for herpes, and other treatments for skin conditions and allergies.

## Ayurveda – traditional understanding and evidence

T> In Ayurveda, skin eruptions and ulcers are traditionally described in terms of imbalance of the doshas and impurity of the blood (*rakta*), with attention to hygiene, diet and daily routine.

[evidence:none] There is no reliable evidence that Ayurvedic preparations treat sexually transmitted infections or heal infectious genital sores. Using them instead of testing can let an infection spread or cause complications.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is traditionally used to address a person's overall symptoms and constitution.

S> There is no reliable evidence that Homoeopathy treats genital sores or the infections that cause them. Do not delay testing or prescribed treatment.

## Herbal wellness – research and safety

Laboratory studies of plant extracts do not show that a product works or is safe on genital skin. Herbal creams, oils and powders can irritate broken skin and cause allergic reactions. Be cautious of products sold online that claim to clear STIs: they have not been shown to work.

## Lifestyle recommendations

- Keep the area clean and dry; use plain water and avoid perfumed products.
- Wear loose cotton underwear.
- Avoid sex, including oral sex, until a doctor says it is safe.
- Use condoms with new or casual partners. Condoms reduce the risk of many STIs, though they do not cover all skin.
- Have regular sexual health checks if you have new partners.
- Read about [cutting down alcohol](/lifestyle-guidance/special-topics/alcohol-and-health).

## Questions people ask

### Will anyone else find out about my test?

No. Sexual health testing is confidential. In India, government hospitals have STI clinics; in Australia and the UK, sexual health clinics offer private, often free, testing. See [getting private help](/mens-health/private-help).

### The sore has healed. Do I still need a check?

Yes. Some infections, such as syphilis, cause a sore that heals on its own while the infection continues inside the body.

### Should my partner be tested?

Usually yes, if the cause is an infection. Your doctor can explain how to tell partners, and some services can notify partners anonymously.`,
    references: refs(R.mlSores, R.whoSti, R.nhsSti, R.hdSti),
    related: ["genital-herpes", "syphilis", "sexually-transmitted-infections", "penile-skin-irritation"],
  },
  {
    slug: "genital-warts",
    category: "mh-genital",
    sort: 9,
    title: "Genital warts (HPV)",
    summary: "Genital warts are small growths on or around the genitals or anus caused by some types of human papillomavirus (HPV). They are common and not usually harmful, and a doctor can treat them. HPV vaccination helps prevent them.",
    seoTitle: "Genital Warts in Men: HPV, Treatment and Vaccination",
    seoDescription: "Genital warts are caused by HPV. Learn the signs, why over-the-counter wart products are not for genital skin, doctor treatments and how HPV vaccination helps.",
    facts: `Also called: anogenital warts, HPV warts
Common signs: small painless skin-coloured lumps on the penis, scrotum, groin or around the anus, sometimes itchy
See a doctor: for any new lump on the genitals, for a confidential check
Cause: some types of human papillomavirus (HPV), passed on by skin-to-skin genital contact
Prevention: HPV vaccination and condoms reduce the risk`,
    body: `Genital warts are one of the most common sexually transmitted infections. They can feel embarrassing, but they are usually not harmful to your general health, and doctors see them often. A check is confidential.

## What are genital warts?

Genital warts are small growths caused by some types of **human papillomavirus (HPV)**. HPV is very common and is passed on through skin-to-skin contact during vaginal, anal or oral sex, and by sharing sex toys. Many people with HPV never get warts and do not know they have it. The types of HPV that cause warts are different from the high-risk types linked to some cancers.

## Common signs and symptoms

People with genital warts may notice:

- small, skin-coloured or slightly darker lumps on the penis, scrotum, groin, thighs or around the anus
- lumps that are flat, raised, or grouped together with a cauliflower-like look
- itching or mild irritation; occasionally bleeding

Warts can appear weeks, months or even years after contact with HPV, so it is often impossible to know when or from whom the virus came.

## Possible causes and contributing factors

The cause is infection with certain HPV types. The chance is higher with more sexual partners, a new partner, not using condoms, smoking, and a weakened immune system. Not every lump is a wart: harmless skin features such as pearly penile papules, cysts and other skin conditions can look similar, so a check is worthwhile.

## Lifestyle and health factors

Smoking is linked to more persistent HPV infection. A weakened immune system, for example from HIV or some medicines, can make warts more common and harder to clear. Looking after your general health supports the immune system.

## When to seek medical attention

See a doctor or sexual health clinic if you notice any new lump on your genitals or around your anus. See one promptly if a lump bleeds, changes quickly, or you have warts and also sores, discharge or pain.

!> Do not use over-the-counter wart or verruca products meant for hands or feet on genital skin: they can burn the delicate skin. Do not try to cut or burn warts off yourself.

## Diagnosis and standard medical assessment

A doctor or nurse usually diagnoses genital warts by looking at them. They may ask about your sexual history; these questions are routine and the visit is confidential. They may offer tests for other STIs, because more than one infection can be present.

!> Sexually transmitted infections need testing and treatment prescribed by a doctor. Natural approaches cannot treat them. Sexual partners may need checking too.

## Available treatment approaches

A doctor chooses treatment based on the number, size and position of warts. Options include:

- prescription creams or liquids applied to the warts
- freezing (cryotherapy), which may need to be repeated
- removal by minor surgery, laser or heat in some cases

Treatment removes the warts but may not remove the virus, so warts can come back. Sometimes warts go away without treatment.

## Ayurveda – traditional understanding and evidence

T> Ayurvedic texts describe various skin growths and their management with attention to diet, hygiene and balance of the doshas.

[evidence:none] There is no reliable evidence that Ayurvedic preparations clear genital warts or HPV infection. Applying unregulated preparations to genital skin can cause burns and irritation.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is traditionally used with an individualised approach to warts and skin growths.

S> There is no reliable evidence that Homoeopathy treats genital warts or HPV infection. Do not delay a medical check or prescribed treatment.

## Herbal wellness – research and safety

Some plant-derived compounds have been studied as treatments applied to warts, but only in specific prescription-grade products made and tested to medical standards. Home-made or online herbal pastes, oils and "wart removers" are not the same, can contain harsh chemicals, and can damage genital skin.

## Lifestyle recommendations

- **HPV vaccination**: the HPV vaccine protects against the types of HPV that cause most genital warts and some cancers. It is offered to boys as well as girls in several countries. Ask your doctor whether it is suitable for you.
- Use condoms. Condoms reduce the risk of HPV, but do not cover all genital skin.
- Avoid sexual contact with the affected area until treatment is finished.
- If you smoke, consider [quitting tobacco](/lifestyle-guidance/special-topics/quitting-tobacco).
- Have regular sexual health checks with new partners.

## Questions people ask

### Do genital warts mean I will get cancer?

The HPV types that cause genital warts are usually low-risk types, not the main types linked to cancer. A doctor can explain your own situation.

### Is it worth getting the HPV vaccine if I am already sexually active?

It may still help protect against HPV types you have not met. Ask your doctor; it works best before any sexual contact.

### Will my test or treatment be kept private?

Yes. Sexual health care is confidential. See [getting private help](/mens-health/private-help).`,
    references: refs(R.whoHpv, R.nhsWarts, R.hdWarts, R.whoSti),
    related: ["sexually-transmitted-infections", "genital-sores", "genital-itching", "genital-herpes"],
  },
  {
    slug: "sexually-transmitted-infections",
    category: "mh-genital",
    sort: 10,
    title: "Sexually transmitted infections (STIs)",
    summary: "STIs are infections passed on through sexual contact. They are very common, many cause no symptoms, and most can be cured or well managed with medical care. Testing is simple and confidential.",
    seoTitle: "Sexually Transmitted Infections (STIs) in Men",
    seoDescription: "What STIs are, common signs, why many have no symptoms, confidential testing, partner testing, condoms and doctor-prescribed treatment.",
    facts: `Also called: STDs, sexually transmitted diseases, venereal disease
Common signs: often none; discharge, burning when passing urine, sores, lumps, itching, testicular pain
See a doctor: after unprotected sex with a new partner, if a partner has an STI, or with any genital symptoms
Testing: confidential; urine test, swab or blood test
Prevention: condoms, regular testing, HPV and hepatitis B vaccination`,
    body: `Sexually transmitted infections (STIs) are among the most common infections in the world. Getting one says nothing about a person's character. Most STIs can be cured or well managed, and testing is a normal, confidential part of looking after your health.

## What are sexually transmitted infections?

STIs are infections passed from one person to another mainly through vaginal, anal or oral sex, and sometimes through close genital skin contact. Some can also pass from a mother to her baby, or through blood. The World Health Organization reports that more than 1 million curable STIs are acquired every day worldwide among people aged 15–49, and that most of these cause no symptoms.

Common STIs include:

- bacterial infections that antibiotics can cure: [chlamydia](/mens-health/chlamydia), [gonorrhoea](/mens-health/gonorrhoea), [syphilis](/mens-health/syphilis) and trichomoniasis
- viral infections that can be managed: [genital herpes](/mens-health/genital-herpes), HPV (which can cause [genital warts](/mens-health/genital-warts)), HIV and hepatitis B

## Common signs and symptoms

Many STIs cause **no symptoms**, so a person can have and pass on an infection without knowing. When symptoms happen, people may notice:

- discharge from the penis
- burning or pain when passing urine
- sores, blisters or ulcers on the genitals, anus or mouth ([genital sores](/mens-health/genital-sores))
- lumps, warts, a rash or itching
- pain or swelling in the testicles

## Possible causes and contributing factors

STIs are caused by bacteria, viruses or parasites. The chance of infection rises with sex without condoms, a new partner or several partners, a partner who has other partners, and a past STI.

## Lifestyle and health factors

Alcohol and drugs can make it harder to plan safer sex. Some STIs, such as herpes and syphilis, increase the risk of getting or passing on HIV. Untreated infections can lead to long-term problems such as pain, fertility problems and, rarely, serious illness.

## When to seek medical attention

Get tested if you have had sex without a condom with a new or casual partner, if a partner tells you they have an STI, or if you notice any symptom above. Regular checks are sensible if you have new partners, even without symptoms.

E> Get urgent same-day care for sudden severe pain or swelling in a testicle, which can be an emergency. Call 112 in India, 000 in Australia, or your local emergency number if you are very unwell.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor or nurse will ask about symptoms and recent sexual contact. These questions are routine, and everything is confidential. Tests may include a urine sample, a swab from the penis, throat or anus, and a blood test for HIV, syphilis and hepatitis. Results usually take a few days.

!> STIs need testing and treatment prescribed by a doctor. Natural approaches cannot treat them. Sexual partners may need testing and treatment too, so the infection is not passed back.

## Available treatment approaches

Bacterial STIs are treated with antibiotics prescribed by a doctor after testing. Viral STIs such as herpes and HIV are managed with antiviral medicines prescribed by a doctor. Take the whole course, and avoid sex until your doctor says the treatment has worked. A follow-up test may be advised.

## Ayurveda – traditional understanding and evidence

T> Classical Ayurvedic texts describe diseases of the genital organs and emphasise hygiene, restraint and balanced living.

[evidence:none] There is no reliable evidence that Ayurvedic preparations cure or treat any STI. They should not be used in place of testing and prescribed medicines.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is traditionally used with an individualised approach to a person's symptoms.

S> There is no reliable evidence that Homoeopathy treats STIs. Delaying medical treatment allows infections to spread and cause complications.

## Herbal wellness – research and safety

No herbal product has been shown to cure an STI. Products sold online or in markets that promise to "clean the blood" or cure "secret diseases" are not proven and can delay real treatment. Taking herbal products can also interact with prescribed medicines; tell your doctor what you use.

## Lifestyle recommendations

- Use condoms for vaginal, anal and oral sex. Used correctly and consistently, condoms are one of the most effective ways to reduce the risk of STIs, including HIV, though they do not protect fully against infections spread by skin contact.
- Have regular sexual health checks with new partners.
- Ask your doctor about vaccines for HPV and hepatitis B.
- Talk openly with partners about testing.
- Read about [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).

## Questions people ask

### Is STI testing confidential?

Yes. Doctors and sexual health clinics keep your results private. In India, government hospitals offer STI clinics; Australia and the UK have sexual health clinics. See [getting private help](/mens-health/private-help).

### Can I have an STI without symptoms?

Yes. Many STIs, especially chlamydia and gonorrhoea, often cause no symptoms. Testing is the only way to know.

### Do I need to tell my partners?

Partners may need testing and treatment. Your clinic can help, and some services let you notify partners anonymously.`,
    references: refs(R.whoSti, R.nhsSti, R.hdSti, R.mlSti),
    related: ["chlamydia", "gonorrhoea", "syphilis", "genital-herpes"],
  },
  {
    slug: "genital-herpes",
    category: "mh-genital",
    sort: 11,
    title: "Genital herpes",
    summary: "Genital herpes is a very common viral infection that can cause painful blisters that come and go. It cannot be cured, but antiviral medicines prescribed by a doctor manage it well, and most people with herpes live full, healthy lives and relationships.",
    seoTitle: "Genital Herpes in Men: Symptoms, Testing and Management",
    seoDescription: "Genital herpes is common and manageable. The signs, confidential testing, antiviral treatment from a doctor, and how to lower the chance of passing it on.",
    facts: `Also called: HSV, herpes simplex virus infection
Common signs: often none; tingling, then small painful blisters or sores that heal, and may return
See a doctor: for any genital blisters or sores, ideally while they are present
Treatment: antiviral medicines prescribed by a doctor manage outbreaks; there is no cure
Testing: confidential; partners may want a check too`,
    body: `Genital herpes is very common. Many people who carry the virus never know, because they have no symptoms or only very mild ones. A diagnosis can feel upsetting at first, but herpes is a manageable skin condition, not a judgement on anyone. With good information and medical support, people with herpes have normal sex lives and relationships.

## What is genital herpes?

Genital herpes is an infection with the **herpes simplex virus (HSV)**. There are two types. HSV-2 is the main cause of genital herpes; HSV-1, which commonly causes cold sores, can also cause genital herpes through oral sex. The World Health Organization estimates that about 520 million people aged 15–49 worldwide (13%) have HSV-2, and that most HSV infections cause no symptoms or are not recognised.

After the first infection, the virus stays in the body in a resting state and can become active again from time to time.

## Common signs and symptoms

Many people have no symptoms. When symptoms happen, people may notice:

- tingling, burning or itching in the skin before blisters appear
- small blisters that break into shallow, painful sores, then crust and heal
- pain when passing urine over the sores
- during a first episode, flu-like feelings, fever and swollen glands in the groin

Later outbreaks are usually milder and shorter, and often become less frequent over time.

## Possible causes and contributing factors

Herpes is passed on by skin-to-skin contact during vaginal, anal or oral sex, including from a partner who has no visible sores. Outbreaks may be triggered by illness, stress, tiredness, friction or a weakened immune system.

## Lifestyle and health factors

Looking after general health, sleep and stress may help some people have fewer outbreaks. Having HSV-2 increases the risk of getting or passing on HIV, so regular sexual health checks are sensible.

## When to seek medical attention

See a doctor or sexual health clinic if you notice genital blisters or sores, ideally while they are present, as a swab is most accurate then. Avoid sex until you have been checked.

E> Get urgent care if you cannot pass urine, have a severe headache with a stiff neck, or are very unwell. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor will ask about symptoms and sexual contact (routine questions, kept confidential) and look at the area. A swab from a sore can confirm herpes. They may offer tests for other STIs.

!> Like all STIs, herpes needs testing and treatment prescribed by a doctor. Natural approaches cannot treat it. Partners may wish to be tested too.

## Available treatment approaches

There is no cure for genital herpes, but it can be managed well:

- **antiviral medicines** prescribed by a doctor shorten and ease outbreaks; they work best when started early
- for frequent outbreaks, a doctor may suggest taking antivirals every day to reduce outbreaks and the chance of passing on the virus
- simple pain relief and bathing in salt water can ease discomfort, if your doctor agrees

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally describes spreading, burning skin eruptions under the concept of *visarpa*, linked to imbalance of *pitta* and the blood.

[evidence:none] There is no reliable evidence that Ayurvedic preparations cure herpes or prevent outbreaks. They should not replace prescribed antiviral treatment.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is traditionally used in an individualised way for recurring skin conditions.

S> There is no reliable evidence that Homoeopathy treats herpes or reduces outbreaks. Do not delay medical care.

## Herbal wellness – research and safety

[evidence:limited] A few plant extracts have been studied for cold sores in small trials, with mixed results; they have not been shown to treat genital herpes.

Creams and oils can irritate broken genital skin. Be wary of products sold online promising to "cure" herpes.

## Lifestyle recommendations

- Avoid sex, including oral sex, from the first tingling until sores have fully healed.
- Use condoms between outbreaks. Condoms reduce the risk of passing on herpes, though they do not cover all skin.
- Keep sores clean and dry; wash your hands after touching them.
- Get enough sleep and manage stress; see [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).
- Talk with partners honestly; your clinic can help with how.

It is normal to feel anxious or low after a diagnosis. Talking to a doctor, counsellor or support service can help; see [understanding anxiety](/lifestyle-guidance/mental-wellness/understanding-anxiety).

If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

## Questions people ask

### Can I still have relationships and a sex life?

Yes. Many people with herpes have long-term relationships. Avoiding sex during outbreaks, using condoms, and daily antivirals if advised greatly reduce the chance of passing it on.

### Does herpes affect fertility?

Herpes does not usually affect a man's fertility. Tell your doctor if a partner is pregnant, as herpes needs special care in pregnancy.

### Is my diagnosis private?

Yes. Sexual health care is confidential. See [getting private help](/mens-health/private-help).`,
    references: refs(R.whoHsv, R.nhsHerpes, R.hdHerpes, R.whoSti),
    related: ["genital-sores", "sexually-transmitted-infections", "stress-and-anxiety-in-men", "genital-warts"],
  },
  {
    slug: "gonorrhoea",
    category: "mh-genital",
    sort: 12,
    title: "Gonorrhoea",
    summary: "Gonorrhoea is a common bacterial sexually transmitted infection. It can cause discharge and burning when passing urine, but sometimes causes no symptoms. It is cured with antibiotics prescribed by a doctor, and growing antibiotic resistance makes correct testing and treatment important.",
    seoTitle: "Gonorrhoea in Men: Symptoms, Testing and Treatment",
    seoDescription: "Gonorrhoea signs, confidential testing, doctor-prescribed antibiotics, why resistance matters, and why partners need testing too.",
    facts: `Also called: the clap, gonococcal infection
Common signs: discharge from the penis, burning when passing urine, painful or swollen testicles; sometimes none
See a doctor: with any discharge or burning, or if a partner has gonorrhoea
Urgent: sudden severe testicular pain or swelling
Testing: confidential urine test or swab; partners need testing too`,
    body: `Gonorrhoea is a common sexually transmitted infection that is easy to test for and can be cured with the right treatment. If you are worried, a confidential visit to a doctor or sexual health clinic is the right next step.

## What is gonorrhoea?

Gonorrhoea is an infection caused by the bacterium *Neisseria gonorrhoeae*. It spreads through vaginal, anal and oral sex. It can infect the urethra (the tube inside the penis), the rectum, the throat and, less often, the eyes.

The World Health Organization describes antibiotic resistance in gonorrhoea as a serious and growing problem: the bacteria have become resistant to many classes of antibiotics, with a risk of the infection becoming untreatable. This is why testing, the right prescribed treatment and avoiding self-medication matter so much.

## Common signs and symptoms

According to WHO, symptoms in men usually begin 1–14 days after sexual contact and may include:

- a white, yellow or green discharge from the penis
- pain or burning when passing urine
- painful or swollen testicles

Infection in the rectum or throat often causes **no symptoms**, and some men with genital infection also have none. Many chlamydia and gonorrhoea infections cause no symptoms at all. A person can pass on gonorrhoea without knowing they have it.

## Possible causes and contributing factors

Gonorrhoea is caught through sexual contact with someone who has the infection. The chance is higher with sex without condoms, new or multiple partners, and a past STI.

## Lifestyle and health factors

Untreated gonorrhoea can spread to the testicles and epididymis, causing pain and sometimes affecting fertility. It also increases the risk of getting HIV. Alcohol and drug use can make safer-sex choices harder.

## When to seek medical attention

See a doctor or sexual health clinic if you have discharge, burning when passing urine, testicular pain, or if a partner tells you they have gonorrhoea. Avoid sex until you have been tested and treated.

E> Sudden severe pain or swelling in a testicle needs emergency care, because it can be testicular torsion. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor or nurse will ask about symptoms and recent sexual contact; these are routine questions and your answers are confidential. Testing is usually a urine sample or a swab from the penis, throat or rectum. Testing for chlamydia, syphilis and HIV is usually offered too. If treatment does not work, a culture test can check which antibiotics the bacteria respond to.

!> Gonorrhoea needs testing and treatment prescribed by a doctor. Natural approaches cannot treat it. All recent sexual partners need testing and treatment, or the infection can be passed back and forth.

## Available treatment approaches

Gonorrhoea is treated with antibiotics prescribed by a doctor, often as an injection, sometimes with tablets. Because of resistance, doctors follow up-to-date national guidelines. Important points:

- do not use leftover antibiotics or buy antibiotics without a prescription; this can fail and adds to resistance
- avoid sex until you and your partners have finished treatment and your doctor says it is safe
- return to your doctor if symptoms do not clear within a few days
- a test after treatment may be advised to check the infection has gone

## Ayurveda – traditional understanding and evidence

T> Older Ayurvedic texts describe conditions with painful, burning urination and genital discharge, and traditionally emphasise hygiene and restraint.

[evidence:none] There is no reliable evidence that Ayurvedic preparations cure gonorrhoea. Relying on them delays treatment and allows the infection to spread and cause complications.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is traditionally used with an individualised approach to a person's symptoms.

S> There is no reliable evidence that Homoeopathy treats gonorrhoea. Do not delay testing or prescribed antibiotics.

## Herbal wellness – research and safety

No herbal product has been shown to cure gonorrhoea. Products that claim to "flush out" infection or "cure discharge" are unproven and may hide the symptoms while the infection continues. Tell your doctor about any herbal products you take, as some interact with medicines.

## Lifestyle recommendations

- Use condoms for vaginal, anal and oral sex; they greatly reduce the risk of gonorrhoea.
- Have regular sexual health checks with new partners, even without symptoms.
- Finish treatment exactly as prescribed.
- Read about [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).

## Questions people ask

### Can gonorrhoea go away by itself?

It should not be left to clear on its own. Untreated infection can spread and cause complications, and can be passed to others.

### Why does antibiotic resistance matter to me?

Some antibiotics no longer work against gonorrhoea. Seeing a doctor ensures you get a treatment that is currently effective, and a check that it has worked.

### Is testing confidential?

Yes. Your results are private. See [getting private help](/mens-health/private-help).`,
    references: refs(R.whoGon, R.nhsGon, R.hdGon, R.whoSti),
    related: ["chlamydia", "sexually-transmitted-infections", "penile-discharge", "epididymitis"],
  },
  {
    slug: "chlamydia",
    category: "mh-genital",
    sort: 13,
    title: "Chlamydia",
    summary: "Chlamydia is one of the most common bacterial sexually transmitted infections. Many people have no symptoms, so testing is the only way to know. It is cured with antibiotics prescribed by a doctor, and partners need testing too.",
    seoTitle: "Chlamydia in Men: Symptoms, Testing and Treatment",
    seoDescription: "Chlamydia often has no symptoms. Learn the possible signs, simple confidential urine testing, doctor-prescribed antibiotics and partner testing.",
    facts: `Common signs: often none; burning when passing urine, discharge from the penis, testicular pain
See a doctor: after unprotected sex with a new partner, if a partner has chlamydia, or with symptoms
Urgent: sudden severe testicular pain or swelling
Testing: confidential urine test or swab
Partners: need testing and treatment too`,
    body: `Chlamydia is very common, especially among young adults, and it is easy to test for and cure. Because it often causes no symptoms, many people only find out through a routine check. Testing is simple and confidential.

## What is chlamydia?

Chlamydia is an infection caused by the bacterium *Chlamydia trachomatis*. It spreads through vaginal, anal and oral sex and can infect the urethra (the tube inside the penis), the rectum, the throat and the eyes. The World Health Organization estimates there were about 128.5 million new chlamydia infections among adults aged 15–49 worldwide in 2020.

## Common signs and symptoms

**Many people with chlamydia have no symptoms**, or only mild ones. When symptoms happen, WHO notes they may not appear until up to three weeks after sex with someone who has the infection. Men may notice:

- burning or pain when passing urine
- a white, cloudy or watery discharge from the penis
- pain or discomfort in the testicles
- pain, discharge or bleeding from the rectum if the rectum is infected

## Possible causes and contributing factors

Chlamydia is caught through sexual contact with someone who has the infection, even if they have no symptoms. The chance is higher with sex without condoms, a new partner, multiple partners, and being under 25.

## Lifestyle and health factors

Untreated chlamydia can spread to the testicles and epididymis, causing pain and swelling, and may affect fertility. It can also cause reactive arthritis (painful joints and eyes) in some people. In female partners, untreated infection can lead to pelvic inflammatory disease and fertility problems, which is one reason partner testing matters.

## When to seek medical attention

Get tested if you have had sex without a condom with a new or casual partner, if a partner tells you they have chlamydia, or if you notice symptoms. Avoid sex until you have been tested and treated.

E> Sudden severe pain or swelling in a testicle needs emergency care, as it can be testicular torsion. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor or nurse will ask about symptoms and sexual contact; these questions are routine and the visit is confidential. For men, testing is usually a simple urine sample. Swabs may be taken from the throat or rectum depending on the type of sex. Tests for gonorrhoea, syphilis and HIV are usually offered at the same time.

!> Chlamydia needs testing and treatment prescribed by a doctor. Natural approaches cannot treat it. Sexual partners need testing and treatment too, or the infection can come back.

## Available treatment approaches

Chlamydia is usually cured with a course of antibiotic tablets prescribed by a doctor. To make treatment work:

- take the full course exactly as prescribed
- avoid sex until you and your partners have finished treatment and your doctor says it is safe
- a repeat test may be advised a few months later, because reinfection is common

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally describes disorders of the urinary and genital passages and emphasises hygiene, diet and balanced living.

[evidence:none] There is no reliable evidence that Ayurvedic preparations cure chlamydia. Delaying prescribed antibiotics risks complications and passing the infection on.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is traditionally used with an individualised approach to a person's symptoms.

S> There is no reliable evidence that Homoeopathy treats chlamydia. Do not delay testing or prescribed treatment.

## Herbal wellness – research and safety

No herbal product has been shown to cure chlamydia. Herbal "urinary cleansers" or "detox" products have not been shown to help and may hide symptoms while the infection continues. Some herbs interact with medicines, so tell your doctor about anything you take.

## Lifestyle recommendations

- Use condoms for vaginal, anal and oral sex; they greatly reduce the risk of chlamydia.
- Have a sexual health check with each new partner, or regularly if you have several partners.
- Talk with partners about testing; your clinic can help, including anonymous partner notification in some services.
- Read about [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).

## Questions people ask

### If I feel fine, do I need a test?

Yes, if you have had unprotected sex with a new partner. Many chlamydia and gonorrhoea infections cause no symptoms, so testing is the only way to know.

### Can chlamydia affect fertility?

Untreated chlamydia can affect fertility, particularly in women, and can cause testicular inflammation in men. Prompt treatment prevents most complications.

### Will my results be kept private?

Yes. Doctors and clinics keep your results confidential. See [getting private help](/mens-health/private-help).`,
    references: refs(R.whoChl, R.nhsChl, R.hdChl, R.whoSti),
    related: ["gonorrhoea", "sexually-transmitted-infections", "epididymitis", "male-infertility"],
  },
  {
    slug: "syphilis",
    category: "mh-genital",
    sort: 14,
    title: "Syphilis",
    summary: "Syphilis is a bacterial sexually transmitted infection that develops in stages. Early signs, such as a painless sore or a rash, can go unnoticed and fade, but untreated syphilis can seriously harm the brain, nerves, eyes and heart. A blood test finds it; antibiotics prescribed by a doctor cure it.",
    seoTitle: "Syphilis in Men: Stages, Testing and Treatment",
    seoDescription: "Syphilis stages, from a painless sore to rash and hidden infection, why untreated syphilis is serious, confidential blood tests and doctor-prescribed treatment.",
    facts: `Common signs: a painless sore on the genitals, anus or mouth; later a non-itchy rash on palms or soles; often none
See a doctor: for any genital sore or unexplained rash, or if a partner has syphilis
Urgent: sudden changes in vision or hearing, severe headache or confusion
Testing: confidential blood test; partners need testing too
Treatment: antibiotics prescribed by a doctor, usually penicillin injections`,
    body: `Syphilis is an infection that is easy to test for and can be cured, especially when found early. Because its early signs often go unnoticed, regular sexual health checks matter. Testing is a simple, confidential blood test.

## What is syphilis?

Syphilis is a sexually transmitted infection caused by the bacterium *Treponema pallidum*. It spreads mainly through direct contact with a syphilis sore during vaginal, anal or oral sex, and can pass from a pregnant woman to her baby. The World Health Organization notes that most infections have no symptoms or are not recognised, and estimates that 8 million adults aged 15–49 acquired syphilis worldwide in 2022.

## Common signs and symptoms

Syphilis develops in **stages**, which can overlap:

1. **Primary stage** – a round, firm, usually **painless** sore (chancre) on the penis, anus, mouth or elsewhere. It may not be noticed and heals by itself, but the infection remains.
2. **Secondary stage** – a non-itchy rash, often on the palms of the hands and soles of the feet, sometimes with flu-like feelings, swollen glands, patchy hair loss or moist patches in the groin. These also fade without treatment.
3. **Latent stage** – no symptoms, sometimes for years, while the infection stays in the body.
4. **Tertiary stage** – years later, untreated syphilis can damage the brain, nerves, eyes, heart, blood vessels, bones and joints, and can be fatal.

Syphilis can affect the nervous system, eyes or ears at any stage, causing headaches, vision changes or hearing loss.

## Possible causes and contributing factors

Syphilis is caught through contact with an infected sore or rash, usually during sex. The chance is higher with sex without condoms, new or multiple partners, and a past STI. WHO notes that gay, bisexual and other men who have sex with men are disproportionately affected, so regular testing is especially helpful for them.

## Lifestyle and health factors

Syphilis sores make it easier to get or pass on HIV. Untreated syphilis in pregnancy can cause miscarriage, stillbirth or serious illness in the baby, which is why partners of pregnant women should be tested and treated.

## When to seek medical attention

See a doctor or sexual health clinic for any genital or mouth sore (even painless), an unexplained rash on the palms or soles, or if a partner has syphilis. Avoid sex until you have been checked.

E> Get urgent same-day care for sudden changes in vision or hearing, a severe headache, confusion, or weakness. Call 112 in India, 000 in Australia, or your local emergency number if someone is very unwell.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor will ask about symptoms and sexual contact; these questions are routine and everything is kept confidential. Syphilis is usually diagnosed with a **blood test**, and a swab may be taken from a sore. Tests for HIV and other STIs are usually offered too. After treatment, repeat blood tests check that it has worked.

!> Syphilis needs testing and treatment prescribed by a doctor. Natural approaches cannot treat it. Sexual partners need testing and treatment too, sometimes going back several months.

## Available treatment approaches

Syphilis is cured with antibiotics prescribed by a doctor, most often **penicillin injections**; the number of injections depends on the stage. Other antibiotics may be used if a person is allergic to penicillin. Treatment stops the infection getting worse, but cannot always reverse damage already done in late stages, which is why early treatment matters. Avoid sex until your doctor says it is safe, and attend follow-up blood tests.

## Ayurveda – traditional understanding and evidence

T> Classical Ayurvedic texts describe a condition called *phiranga*, thought to refer to syphilis, and historically used mineral preparations for it.

[evidence:none] There is no reliable evidence that Ayurvedic preparations cure syphilis, and some traditional mineral preparations can contain heavy metals. Only prescribed antibiotics cure syphilis.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy has historically described a "syphilitic" constitutional pattern, which is a theoretical idea and not a diagnosis of the infection.

S> There is no reliable evidence that Homoeopathy treats syphilis. Delaying treatment allows it to progress to serious stages.

## Herbal wellness – research and safety

No herbal product has been shown to cure syphilis. Products sold as "blood purifiers" or cures for "secret diseases" are unproven, may contain undeclared substances, and can delay life-saving treatment.

## Lifestyle recommendations

- Use condoms for vaginal, anal and oral sex. Condoms reduce the risk of syphilis, though sores outside the area covered can still pass it on.
- Have regular sexual health checks, including a syphilis blood test, if you have new or multiple partners.
- Tell partners so they can be tested; your clinic can help.
- Read about [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).

## Questions people ask

### The sore went away. Am I cured?

No. The sore heals by itself, but the infection continues and can move to later stages. Only treatment prescribed by a doctor cures syphilis.

### Can I get syphilis again?

Yes. Being treated once does not protect you from a new infection.

### Is the blood test confidential?

Yes. Your results are private. See [getting private help](/mens-health/private-help).`,
    references: refs(R.whoSyp, R.nhsSyp, R.hdSyp, R.whoSti),
    related: ["genital-sores", "sexually-transmitted-infections", "gonorrhoea", "chlamydia"],
  },
];
