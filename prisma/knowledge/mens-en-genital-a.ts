// Men's Health – English seed content: penis and genital health (part A: Peyronie's disease to genital itching).
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) in December 2026.

import type { SeedArticle, MensHealthCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, remedy promotion or guaranteed results. Awaiting qualified medical review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nhsPeyronie: "Peyronie's disease – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/peyronies-disease/",
  hmPeyronie: "Peyronie's disease – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/peyronies-disease",
  nhsBalanitis: "Balanitis – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/balanitis/",
  hdBalanitis: "Balanitis and balanoposthitis – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/male-health/balanitis-and-balanoposthitis",
  nhsPhimosis: "Tight foreskin (phimosis) – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/phimosis/",
  hmPhimosis: "Phimosis – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/phimosis",
  hdPenisCare: "Penis care – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/treatments-and-self-care/penis-care",
  hdSti: "Sexually transmitted infections (STI) – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/sexually-transmitted-infections-sti",
  nhsCircumcision: "Circumcision – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/circumcision/",
  nhsUrethritis: "Urethritis – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/urethritis/",
  nhsGonorrhoea: "Gonorrhoea – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/gonorrhoea/",
  nhsChlamydia: "Chlamydia – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/chlamydia/",
  whoSti: "Sexually transmitted infections (STIs) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)",
  nhsThrush: "Thrush in men and women – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/thrush-in-men-and-women/",
  nhsContactDerm: "Contact dermatitis – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/contact-dermatitis/",
  nhsLichen: "Lichen sclerosus – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/lichen-sclerosus/",
  nhsItchy: "Itchy skin – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/itchy-skin/",
  nhsRingworm: "Ringworm – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/ringworm/",
  hdTinea: "Tinea – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/parasite-and-fungal-infections/tinea",
  nhsPubicLice: "Pubic lice – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/pubic-lice/",
  nhsScabies: "Scabies – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/scabies/",
  fdaTainted: "Sexual enhancement and energy product notifications – US Food and Drug Administration, accessed 2026. https://www.fda.gov/drugs/medication-health-fraud-notifications/sexual-enhancement-and-energy-product-notifications",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Men's Health – penis and genital health (part A). General education only; awaiting qualified medical review. */
export const MENS_GENITAL_A: SeedArticle<MensHealthCategorySlug>[] = [
  {
    slug: "peyronies-disease",
    category: "mh-genital",
    sort: 1,
    title: "Peyronie's disease (curved penis)",
    summary: "Peyronie's disease is scar tissue inside the penis that can cause a new bend, a lump or painful erections. It is a recognised medical condition that doctors and urologists can assess and treat.",
    seoTitle: "Peyronie's Disease: Signs, Causes and Getting Help",
    seoDescription: "Peyronie's disease causes a new curve, lump or painful erections. Learn the signs, possible causes, how doctors assess it and the treatment options.",
    facts: `Also called: curved penis, penile curvature caused by scar tissue
Common signs: new bend when erect, hard lump under the skin, painful erections, change in length or shape
See a doctor: if there is a new curve, a lump, or pain during erections
Urgent: sudden pain, a cracking sound and swelling during sex is an emergency`,
    body: `Peyronie's disease is a recognised condition that doctors see regularly. A visit is private, and treatments can help.

## What is Peyronie's disease?

Peyronie's disease happens when a patch of scar tissue (called a plaque) forms inside the penis. The scar tissue does not stretch as well as the tissue around it, so the penis may bend or change shape during an erection.

Penises naturally vary in size and shape, and a slight curve that has always been there is usually normal. Peyronie's disease is different: the change is new.

It often has two phases. In the **active phase**, there may be pain and the curve may change. In the **stable phase**, the pain usually settles and the curve stops getting worse, although the scar can still be felt.

## Common signs and symptoms

People with Peyronie's disease may notice:

- a new bend upwards, downwards or to the side when erect
- a firm lump or band under the skin of the shaft
- pain with erections, especially early on
- a narrowing, dent or shortening of the penis
- difficulty with sex, or problems getting or keeping an erection

## Possible causes and contributing factors

The exact cause is not always known. It may follow small, repeated injuries to the penis, often during sex, although many men do not remember any injury.

It is linked with:

- older age
- diabetes, high blood pressure, high cholesterol and heart disease
- Dupuytren's contracture (a condition that bends the fingers)
- a family history of the condition
- some medicines, such as beta blockers or certain antidepressants (never stop a prescribed medicine without talking to your doctor)

## Lifestyle and health factors

Smoking, heavy drinking and poorly controlled diabetes can harm blood vessels and may make erection problems worse. Looking after heart health supports penile health too. See [erectile dysfunction](/mens-health/erectile-dysfunction) and [heart health for men](/mens-health/heart-health-for-men).

## When to seek medical attention

See a doctor if you notice a new curve, a lump, or pain during erections. Early assessment helps, especially in the active phase.

E> If sex is followed by a sudden cracking or popping sound, sharp pain, quick loss of erection and swelling or bruising, this may be a serious penile injury. It needs emergency care. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Diagnosis and standard medical assessment

A GP or a urologist (a specialist in the urinary system and male genitals) may ask when the change started, whether it hurts, and how it affects sex. They may gently feel the penis for scar tissue and may suggest an ultrasound scan. Everything is confidential.

## Available treatment approaches

Treatment depends on the phase, the curve and how much it affects your life. A doctor may suggest:

- **watching and waiting**, if the curve is mild and sex is still possible
- **pain relief** during the active phase
- **traction devices** worn on the penis under medical guidance
- **injections** into the plaque, given by a specialist
- **surgery**, usually once the condition has been stable for some time

If erections are also a problem, a doctor may prescribe medicines such as PDE5 inhibitors after checking they are safe for you. These must never be taken with nitrate heart medicines.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally views the health of the reproductive organs as linked with *shukra dhatu* and the balance of the doshas. Classical texts describe approaches to vitality, but they do not describe Peyronie's disease as modern medicine understands it.

[evidence:none] There is no reliable evidence that Ayurvedic preparations reduce penile scar tissue or straighten a curve.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is a system of highly diluted preparations chosen for the whole person.

S> There is no reliable scientific evidence that Homoeopathy treats Peyronie's disease. Please do not delay seeing a doctor or urologist.

## Herbal wellness – research and safety

Vitamin E has been tried for Peyronie's disease. Healthy Male notes that oral treatments like this show minimal benefit.

[evidence:limited] Studies of supplements for Peyronie's disease have not shown a clear benefit.

!> Regulators such as the US FDA have repeatedly found "sexual enhancement" products sold online containing hidden prescription medicines. These can be dangerous, especially for people taking heart medicines (nitrates). Never massage oils, creams or pastes into the penis to "straighten" it, and never try to bend the curve by force.

## Lifestyle recommendations

- Stop smoking: see [quitting tobacco](/lifestyle-guidance/special-topics/quitting-tobacco).
- Keep blood sugar, blood pressure and cholesterol in a healthy range with your doctor's help.
- Be gentle during sex and use lubricant if needed, to lower the chance of injury.
- Talk openly with your partner; feeling stressed about changes is common.

## Questions people ask

### Is a slightly curved penis always Peyronie's disease?

No. Many penises have a natural slight curve. A new bend, a lump or pain is the reason to see a doctor.

### Will it go away on its own?

Often the pain settles over time. A doctor can explain what to expect.

### Is it cancer or an infection?

No. It is scar tissue. It is not cancer and it cannot be passed to a partner.`,
    references: refs(R.nhsPeyronie, R.hmPeyronie, R.fdaTainted),
    related: ["erectile-dysfunction", "sexual-pain", "erection-problems"],
  },
  {
    slug: "penile-skin-irritation",
    category: "mh-genital",
    sort: 2,
    title: "Penile skin irritation (redness, soreness and rash)",
    summary: "Redness, soreness or a rash on the penis is common and often caused by soaps, sweat, friction or thrush. Some causes need a doctor's check, including infections and skin conditions.",
    seoTitle: "Penile Skin Irritation: Causes, Care and When to Get Help",
    seoDescription: "Why the skin of the penis can become red, sore or itchy, gentle care that helps, and when irritation needs a doctor or sexual health clinic.",
    facts: `Common signs: redness, soreness, itch, burning, dry or flaky skin, small rash
See a doctor: if it lasts more than a week, keeps coming back, or there are sores, discharge or lumps
Urgent: unable to pass urine, or severe pain and swelling`,
    body: `The skin of the penis is thin and sensitive, so it reacts easily. Irritation is very common, and it does not mean someone is "unclean". Most causes are mild and settle with gentle care, but some need a doctor's check.

## What is penile skin irritation?

Penile skin irritation is a general term for redness, soreness, itching or a rash on the penis or foreskin. It is a symptom rather than one condition. When the head of the penis becomes inflamed, doctors call it [balanitis](/mens-health/balanitis).

## Common signs and symptoms

People may notice:

- red, sore or tender skin
- itching or burning
- dry, flaky or shiny patches
- a small rash or tiny spots
- discomfort when passing urine or during sex

## Possible causes and contributing factors

Common causes include:

- **contact dermatitis** – a reaction to soap, shower gel, perfumed wipes, washing powder, lubricants, spermicides or latex condoms
- **friction** from tight underwear, exercise or sex
- **thrush** (a yeast infection), which is more likely with diabetes or after antibiotics
- **too much washing**, which strips natural oils from the skin
- **skin conditions** such as eczema, psoriasis or lichen sclerosus
- **sexually transmitted infections (STIs)**, which can cause soreness, sores or discharge

## Lifestyle and health factors

Diabetes raises the chance of thrush and skin infections. Heat, sweat and long hours in damp clothing can also irritate the skin. Some people have sensitive skin or allergies that make reactions more likely.

## When to seek medical attention

!> See a doctor or a sexual health clinic if irritation lasts more than a week, keeps coming back, or comes with sores, blisters, lumps, discharge, bleeding or white patches. Also see a doctor if you might have been exposed to an STI.

E> If you cannot pass urine, or there is severe pain and swelling, get urgent same-day care. Call 112 in India, 000 in Australia, or your local emergency number if it is severe.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor or nurse may ask about new products, sexual contacts, symptoms when passing urine and any skin conditions elsewhere. They will look at the skin. They may take a gentle swab, a urine sample, or a blood test for diabetes. The visit is confidential.

## Available treatment approaches

Treatment depends on the cause. A doctor may suggest:

- avoiding the product causing the reaction
- a moisturiser (emollient) used instead of soap
- a mild steroid cream for a skin reaction
- an antifungal cream for thrush
- antibiotics or antivirals, prescribed after testing, for an infection

Infections need medical treatment. Natural approaches cannot treat them.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally links skin redness and burning with an imbalance of *pitta* and places importance on cleanliness and cooling, gentle care.

[evidence:traditional] These ideas come from traditional teaching. They have not been tested as treatments for penile skin conditions.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is sometimes used for skin complaints in general.

S> There is no reliable scientific evidence that Homoeopathy treats penile skin irritation or its causes. Please do not delay medical care, especially if an infection is possible.

## Herbal wellness – research and safety

[evidence:none] No herbal product has good evidence for treating irritation of the penis.

!> Genital skin is easily damaged. Strong home pastes, undiluted oils, antiseptics and fragranced products can cause burns or allergic reactions and make things worse. Do not apply anything new to the area without advice from a doctor or pharmacist.

## Lifestyle recommendations

- Wash gently once a day with warm water. A plain emollient can be used instead of soap.
- Dry gently by patting, not rubbing.
- Choose loose, breathable cotton underwear and change out of damp clothes.
- Try fragrance-free washing powder and non-latex condoms if a reaction is suspected.
- If you have diabetes, keep your blood sugar in your target range.
- Use condoms to lower the risk of STIs.

## Questions people ask

### Is it because I do not wash enough?

Not usually. Washing too often or with harsh soap is a more common cause than not washing.

### Can I pass it on to my partner?

Skin reactions cannot be passed on, but thrush and STIs can. If an infection is possible, get checked before sex.

### Should I use an antiseptic?

No. Antiseptics can irritate genital skin. Ask a doctor or pharmacist what is suitable.`,
    references: refs(R.nhsContactDerm, R.nhsBalanitis, R.nhsThrush, R.nhsLichen),
    related: ["balanitis", "genital-itching", "sexually-transmitted-infections"],
  },
  {
    slug: "balanitis",
    category: "mh-genital",
    sort: 3,
    title: "Balanitis (inflamed head of the penis)",
    summary: "Balanitis is soreness, redness and swelling of the head of the penis. It is common, especially with a foreskin, and usually treatable once a doctor finds the cause, such as thrush, irritation or an infection.",
    seoTitle: "Balanitis: Symptoms, Causes and Treatment Options",
    seoDescription: "Balanitis is inflammation of the head of the penis. Learn the common signs and causes, gentle care, and when to see a doctor or sexual health clinic.",
    facts: `Also called: balanoposthitis (when the foreskin is inflamed too)
Common signs: red, sore or swollen head of the penis, itch, discharge under the foreskin, unpleasant smell
See a doctor: for any symptoms of balanitis, or if treatment has not worked
Urgent: unable to pass urine, or a stuck foreskin that will not go back`,
    body: `Balanitis is common and can affect people of any age who have a penis, including young boys. It is not something to be ashamed of, and it usually clears with the right treatment.

## What is balanitis?

Balanitis means inflammation of the glans (the head of the penis). When the foreskin is also inflamed, doctors call it balanoposthitis. It is more common in people who have not been circumcised.

## Common signs and symptoms

People with balanitis may notice:

- redness, soreness or swelling of the head of the penis
- itching or a burning feeling
- a thick discharge under the foreskin
- an unpleasant smell
- pain when passing urine
- difficulty pulling back the foreskin

## Possible causes and contributing factors

According to the NHS and healthdirect, causes include:

- **thrush** (a yeast infection)
- **bacterial infections**
- less often, **sexually transmitted infections (STIs)** such as gonorrhoea or chlamydia
- **irritation** from soap, shower gel, wipes or condoms
- **washing too much or too little** under the foreskin
- **a tight foreskin** ([phimosis](/mens-health/phimosis)) that makes cleaning difficult
- **skin conditions** such as eczema, psoriasis or lichen sclerosus

## Lifestyle and health factors

Diabetes is an important factor: sugar in the urine can encourage thrush, so a doctor may check for diabetes, especially if balanitis keeps coming back. Obesity, recent antibiotics and a weak immune system also raise the chance of infection.

## When to seek medical attention

!> See a doctor or a sexual health clinic if you have symptoms of balanitis, if it keeps coming back, or if treatment has not worked. If there is discharge or you may have been exposed to an STI, you need testing, and sexual partners may need testing too.

E> Get urgent same-day care if you cannot pass urine. If a pulled-back foreskin will not go back over the head of the penis, this is an emergency (paraphimosis). Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor or nurse will look at the penis and ask about symptoms, hygiene products, sexual contacts and general health. They may gently take a swab from the head of the penis to test for infection, and may suggest a urine or blood test for diabetes. Sexual health clinics often see people quickly, and visits are confidential. In India, government STI clinics (sometimes called Suraksha clinics) offer free, confidential care in many hospitals.

## Available treatment approaches

Treatment depends on the cause. A doctor may prescribe:

- an **antifungal** cream for thrush
- **antibiotics** for a bacterial infection or an STI
- a mild **steroid** cream for skin inflammation

If balanitis keeps coming back and medicine has not helped, a doctor may discuss circumcision. Infections need medical treatment: natural approaches cannot treat them.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally links inflammation, burning and discharge with imbalances of *pitta* and *kapha*, and stresses cleanliness of the body.

[evidence:none] There is no reliable evidence that Ayurvedic preparations treat balanitis or the infections that cause it.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is a traditional system that uses highly diluted preparations.

S> There is no reliable evidence that Homoeopathy treats balanitis. An infection needs proper testing and treatment, so please do not delay medical care.

## Herbal wellness – research and safety

[evidence:none] No herbal remedy has been shown to treat balanitis.

!> Do not put home pastes, essential oils, antiseptics or "natural" creams on the head of the penis. They can burn sensitive skin and hide signs a doctor needs to see.

## Lifestyle recommendations

- Wash the penis gently each day with warm water. If you have a foreskin, gently pull it back (if it moves easily), rinse, and return it.
- Use water or a plain emollient instead of soap or shower gel.
- Dry gently afterwards.
- Wash your hands before touching your penis or passing urine.
- Use condoms to lower the risk of STIs.
- If you have diabetes, work with your doctor to keep blood sugar in range: see [diabetes and sexual health](/mens-health/diabetes-and-sexual-health).

## Questions people ask

### Is balanitis an STI?

Not always. Many cases are caused by thrush or skin irritation. Some are caused by STIs, which is why testing matters.

### Can young boys get balanitis?

Yes. Gently wash the outside of a child's penis with water. Do not force back a young boy's foreskin.

### Will it come back?

It can. Finding the cause, such as a product, thrush or diabetes, helps prevent it returning.`,
    references: refs(R.nhsBalanitis, R.hdBalanitis, R.hdPenisCare, R.nhsThrush),
    related: ["phimosis", "penile-skin-irritation", "penile-discharge", "diabetes-and-sexual-health"],
  },
  {
    slug: "phimosis",
    category: "mh-genital",
    sort: 4,
    title: "Phimosis (foreskin that does not pull back)",
    summary: "Phimosis means the foreskin cannot be pulled back over the head of the penis. It is normal in babies and young boys. In older boys and adults it can cause problems, and a doctor can help.",
    seoTitle: "Phimosis: Normal in Boys, Treatable in Adults",
    seoDescription: "Phimosis is a foreskin that will not pull back. Why it is normal in young boys, when it needs a doctor, and the treatment options for adults.",
    facts: `Also called: tight foreskin, non-retractable foreskin
Common signs: foreskin will not pull back, ballooning when passing urine, soreness, painful erections
See a doctor: if there is pain, swelling, bleeding, discharge, trouble passing urine or painful erections
Urgent: a pulled-back foreskin that will not go back is an emergency (paraphimosis)`,
    body: `Questions about the foreskin are very common, both from parents and from adults. Phimosis is usually easy to manage, and doctors deal with it often.

## What is phimosis?

Phimosis means the foreskin is too tight to be pulled back (retracted) over the head of the penis.

i> A foreskin that does not pull back is **normal in babies and young boys**. At birth the foreskin is joined to the head of the penis and separates slowly over the years. The NHS says most boys' foreskins do not pull back before the age of 5, and for some it is not possible until 10 or older. This is not a disease.

In older boys and adults, phimosis can happen when scarring, infection or a skin condition makes the foreskin tight. For the everyday picture, including a stuck foreskin, see [tight foreskin](/mens-health/tight-foreskin).

## Common signs and symptoms

People with phimosis may notice:

- the foreskin will not pull back, or only partly
- the foreskin balloons when passing urine
- soreness, redness or swelling
- pain during erections or sex
- a weak urine stream
- repeated infections under the foreskin

## Possible causes and contributing factors

- **normal development** in babies and young boys
- **repeated balanitis** or infections that scar the foreskin
- **skin conditions** such as lichen sclerosus, eczema or psoriasis
- **forcing the foreskin back**, which can cause small tears and scarring
- **diabetes**, which Healthy Male notes makes phimosis much more common in adults

## Lifestyle and health factors

Poorly controlled diabetes raises the risk of thrush and infections that can tighten the foreskin. Gentle daily care helps keep the skin healthy. See [diabetes and sexual health](/mens-health/diabetes-and-sexual-health).

## When to seek medical attention

!> **Never force a foreskin back**, in a child or an adult. Forcing it can be painful, cause tears and scarring, and lead to problems later. For a young boy without symptoms, no action is needed.

See a doctor if the foreskin is tight and sore or swollen, if there is bleeding, a thick discharge or an unpleasant smell, if passing urine is painful or difficult, or if erections hurt.

E> If a foreskin has been pulled back and will not return over the head of the penis, and the head becomes swollen and painful, this is paraphimosis. It is a medical emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor will ask about symptoms, how long the foreskin has been tight, and any problems passing urine or during sex. They will look at the penis. Usually no tests are needed, but a swab, urine test or blood sugar test may be done if an infection or diabetes is possible. The visit is private and respectful, including for children with a parent present.

## Available treatment approaches

In young boys without symptoms, treatment is usually not needed: the foreskin loosens with time. When phimosis causes problems, a doctor may suggest:

- a **steroid cream** to soften the foreskin, used as directed
- **antibiotics** or **antifungal** treatment if there is an infection
- **surgery**, such as circumcision or a smaller procedure to widen the foreskin

## Ayurveda – traditional understanding and evidence

T> Ayurvedic texts describe a condition of a narrowed foreskin (*niruddha prakasha*) and traditional care for it.

[evidence:none] There is no reliable modern evidence that Ayurvedic treatments loosen a tight foreskin. A doctor should assess any foreskin that causes symptoms.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy uses highly diluted preparations chosen for the whole person.

S> There is no reliable evidence that Homoeopathy treats phimosis. Please do not delay seeing a doctor if there is pain, infection or trouble passing urine.

## Herbal wellness – research and safety

[evidence:none] No herbal product has been shown to treat phimosis.

!> Do not rub oils, pastes or herbal creams into the foreskin or try to stretch it by force. This can cause irritation, tears and scarring.

## Lifestyle recommendations

- Wash the penis gently each day with warm water. A gentle, unperfumed product is fine; scrubbing and strong soaps can irritate.
- Adults: only pull the foreskin back as far as it goes easily, rinse, dry, and always return it.
- Children: clean only the outside of the penis. A young boy can learn to gently clean under the foreskin once it moves easily on its own.
- Keep blood sugar in range if you have diabetes.

## Questions people ask

### My son's foreskin does not pull back. Is that a problem?

Usually not. This is normal in young boys. See a doctor only if there is pain, swelling, infection or trouble passing urine.

### Does phimosis always need circumcision?

No. Many adults improve with steroid cream. Surgery is considered if other treatment does not work.

### Can phimosis affect sex?

It can make erections or sex painful. Treatment usually helps, so it is worth talking to a doctor.`,
    references: refs(R.nhsPhimosis, R.hmPhimosis, R.nhsCircumcision, R.hdPenisCare),
    related: ["tight-foreskin", "balanitis", "penile-skin-irritation"],
  },
  {
    slug: "tight-foreskin",
    category: "mh-genital",
    sort: 5,
    title: "Tight foreskin (including a stuck foreskin)",
    summary: "A tight foreskin is hard to pull back or can feel uncomfortable. It is normal in young boys and often treatable in adults. A pulled-back foreskin that will not return (paraphimosis) is an emergency.",
    seoTitle: "Tight Foreskin: Common Causes and When It Is an Emergency",
    seoDescription: "Why the foreskin can feel tight, gentle everyday care, treatment options, and why a pulled-back foreskin that is stuck needs emergency care.",
    facts: `Also called: phimosis; a stuck pulled-back foreskin is called paraphimosis
Common signs: foreskin hard to pull back, tightness during erections, soreness, small splits in the skin
See a doctor: if there is pain, swelling, splitting, discharge or difficulty passing urine
Urgent: a pulled-back foreskin that will not go back over the head of the penis – emergency`,
    body: `Many people notice at some point that their foreskin feels tight. It is a common and private worry, and doctors are used to helping with it. This page explains the everyday picture. For more detail on the medical condition, see [phimosis](/mens-health/phimosis).

## What is a tight foreskin?

A tight foreskin is one that is difficult or uncomfortable to pull back over the head of the penis. Doctors call this phimosis.

In babies and young boys, a tight foreskin is normal and usually loosens with age. In teenagers and adults it may be tight from birth or become tight because of scarring, infection or a skin condition.

Sometimes a tight foreskin is pulled back and then gets stuck behind the head of the penis. This is called **paraphimosis**. The head of the penis can swell, making it harder to return the foreskin. It is an emergency.

## Common signs and symptoms

People with a tight foreskin may notice:

- the foreskin is hard or impossible to pull back
- tightness or pain during erections or sex
- small splits or cracks in the foreskin
- soreness, redness or swelling
- ballooning of the foreskin when passing urine

## Possible causes and contributing factors

- normal development in childhood
- repeated [balanitis](/mens-health/balanitis) or thrush
- skin conditions such as lichen sclerosus or eczema
- scarring from tears or forcing the foreskin back
- diabetes, which raises the risk of infections

Paraphimosis can happen when the foreskin is pulled back for washing, sex, a medical examination or inserting a urinary catheter, and is not returned.

## Lifestyle and health factors

Keeping the skin healthy with gentle washing, and keeping diabetes well controlled, lowers the chance of infections that can tighten the foreskin.

## When to seek medical attention

E> A pulled-back foreskin that will not go back over the head of the penis is an emergency (paraphimosis). The swelling can reduce blood flow to the penis. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now. Do not wait to see if it settles.

[[find-help]]

See a doctor soon if the foreskin is tight and sore, splits, bleeds, has a discharge or smell, if erections are painful, or if passing urine is difficult.

## Diagnosis and standard medical assessment

A doctor will ask what you have noticed, look at the foreskin and check for infection or a skin condition. Swabs or a blood sugar test may be done. For paraphimosis, the emergency team will act quickly to return the foreskin, often using pain relief. Assessment is private and confidential.

## Available treatment approaches

For a tight foreskin, a doctor may suggest:

- a **steroid cream** to help the skin stretch, used as directed
- treatment of any **infection** or skin condition
- **surgery** (circumcision or a smaller procedure) if other treatment does not help

For paraphimosis, a doctor returns the foreskin to its normal position. Circumcision may be recommended later to stop it happening again.

## Ayurveda – traditional understanding and evidence

T> Classical Ayurvedic texts describe conditions of a narrowed foreskin and of a retracted foreskin that will not return, among the minor diseases (*kshudra roga*).

[evidence:none] There is no reliable modern evidence that Ayurvedic treatments loosen a tight foreskin. Paraphimosis always needs emergency medical care.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy uses highly diluted preparations chosen for the whole person.

S> There is no reliable evidence that Homoeopathy treats a tight or stuck foreskin. Do not delay medical care, and never delay emergency care for paraphimosis.

## Herbal wellness – research and safety

[evidence:none] No herbal product has been shown to loosen a tight foreskin.

!> Oils, pastes and stretching by force can cause tears and scarring, which can make the foreskin tighter.

## Lifestyle recommendations

- Wash gently each day with warm water. Only pull the foreskin back as far as it goes easily.
- **Always return the foreskin** over the head of the penis after washing, passing urine or sex.
- Use lubricant during sex to reduce friction and splitting.
- Never force a child's foreskin back.
- If you have diabetes, keep blood sugar in range.

## Questions people ask

### What should I do if my foreskin is stuck?

Treat it as an emergency and get help now. Do not keep pulling hard. Medical teams handle this often and calmly.

### Is a tight foreskin my fault?

No. It often happens naturally or because of a skin condition. It is not caused by anything shameful.

### Will a tight foreskin affect sex?

It can cause pain or splitting. Treatment usually helps, so talk to a doctor.`,
    references: refs(R.nhsPhimosis, R.hmPhimosis, R.nhsCircumcision, R.hdPenisCare),
    related: ["phimosis", "balanitis", "sexual-pain"],
  },
  {
    slug: "penile-discharge",
    category: "mh-genital",
    sort: 6,
    title: "Penile discharge",
    summary: "Discharge from the tip of the penis is often a sign of infection, including sexually transmitted infections (STIs). It usually needs STI testing, and most causes are treatable with medicine from a doctor.",
    seoTitle: "Penile Discharge: Causes, STI Testing and Treatment",
    seoDescription: "Discharge from the penis is often caused by an infection such as an STI. Learn why testing matters, what to expect and how partners can be protected.",
    facts: `Also called: urethral discharge; urethritis when the tube is inflamed
Common signs: white, yellow, green or cloudy fluid from the tip, burning when passing urine, sore tip
See a doctor: for any new discharge – testing at a doctor or sexual health clinic is usually needed
Urgent: fever with pain, testicle pain or swelling, or being unable to pass urine`,
    body: `Noticing discharge from the penis can be worrying and embarrassing. It is a common reason to visit a doctor or sexual health clinic, and staff see it every day without judgement. Testing is simple and confidential, and most causes are treatable.

## What is penile discharge?

Penile discharge is fluid that comes from the opening at the tip of the penis (the urethra) and is not urine or semen. It may be clear, white, yellow, green or cloudy.

Discharge from the tip is different from smegma, a normal whitish substance that can collect under the foreskin. Smegma is not an infection and is removed by gentle washing.

## Common signs and symptoms

People with penile discharge may notice:

- fluid from the tip, sometimes staining underwear
- pain or burning when passing urine
- an itchy or sore tip of the penis
- needing to pass urine more often
- sometimes pain in the testicles

Some infections cause few or no symptoms, so a person can pass on an infection without knowing.

## Possible causes and contributing factors

Discharge usually comes from inflammation of the urethra (urethritis). Common causes include:

- **sexually transmitted infections (STIs)** such as [gonorrhoea](/mens-health/gonorrhoea), [chlamydia](/mens-health/chlamydia), trichomoniasis and *Mycoplasma genitalium*
- **urinary tract infections**
- infection or inflammation under the foreskin ([balanitis](/mens-health/balanitis))
- less often, irritation from products or an injury

## Lifestyle and health factors

The main risk factor is sex without a condom, including oral and anal sex, or a new or more than one sexual partner. Having had an STI before also raises the chance. These are common health facts, not judgements.

## When to seek medical attention

!> Any new discharge from the penis usually needs STI testing. See a doctor or go to a sexual health clinic. Avoid sex until you have been tested and treated, and until your doctor says it is safe. Recent sexual partners may need testing and treatment too.

E> Get urgent care if discharge comes with fever, severe pain, sudden testicle pain or swelling, or if you cannot pass urine. Call 112 in India, 000 in Australia, or your local emergency number if it is severe.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor or nurse will ask about symptoms and recent sexual contacts. This is to choose the right tests, not to judge. Testing usually means a urine sample, a swab from the tip of the penis, or both. You may be offered blood tests for HIV and syphilis.

Sexual health clinics are confidential and often free. In India, government STI clinics (sometimes called Suraksha clinics) at many hospitals offer free, confidential testing and treatment. Australia and the UK have sexual health clinics too.

## Available treatment approaches

Treatment depends on the test results. Bacterial STIs are usually treated with antibiotics prescribed by a doctor. It is important to:

- take the full course exactly as prescribed
- avoid sex until treatment is finished and your doctor says it is safe
- make sure recent partners are told so they can be tested and treated
- return for a repeat test if your doctor advises

Infections need medical treatment. Natural approaches cannot treat STIs.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally describes disorders with genital discharge and burning, and links them with imbalances of the doshas.

[evidence:none] There is no reliable evidence that Ayurvedic preparations treat STIs or other infections that cause discharge.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy uses highly diluted preparations chosen for the whole person.

S> There is no reliable evidence that Homoeopathy treats penile discharge or the infections that cause it. Delaying testing and treatment can lead to complications and spread infection to partners.

## Herbal wellness – research and safety

[evidence:none] No herbal product has been shown to treat the infections that cause penile discharge.

!> Be wary of products sold online claiming to "clear" discharge or STIs. They can delay proper treatment. Untreated infections can cause pain, swelling of the testicles and, in some cases, fertility problems.

## Lifestyle recommendations

- Use condoms for vaginal, anal and oral sex.
- Have regular STI checks if you have a new partner or more than one partner.
- Talk openly with partners about testing.
- Wash the penis gently each day with warm water; washing does not prevent or treat STIs.
- Ask a doctor about vaccines that protect against some STIs, such as hepatitis B and HPV.

## Questions people ask

### Can discharge go away on its own?

Symptoms sometimes fade, but the infection may still be there and can still be passed on. Testing is the only way to know.

### Will my partner find out from the clinic?

Clinics keep your information confidential. Staff can give you advice and support on how to tell partners so they can be tested.

### Is it normal to have some fluid when aroused?

Yes. Clear fluid during arousal (pre-ejaculate) is normal. New discharge at other times needs checking.`,
    references: refs(R.nhsUrethritis, R.nhsGonorrhoea, R.nhsChlamydia, R.whoSti, R.hdSti),
    related: ["sexually-transmitted-infections", "gonorrhoea", "chlamydia", "epididymitis"],
  },
  {
    slug: "genital-itching",
    category: "mh-genital",
    sort: 7,
    title: "Genital itching in men (groin, penis and scrotum)",
    summary: "Itching around the groin, penis or scrotum is very common. It is often caused by sweat, friction, a fungal infection or a skin reaction, and sometimes by lice, scabies or an STI. Most causes are easy to treat.",
    seoTitle: "Genital Itching in Men: Common Causes and Care",
    seoDescription: "Why the groin, penis or scrotum can itch – jock itch, thrush, skin reactions, lice, scabies or STIs – gentle care, and when to see a doctor.",
    facts: `Also called: groin itch, jock itch (tinea cruris) when caused by a fungus
Common signs: itch, red or ring-shaped rash, flaky skin, small bumps, worse at night or with sweat
See a doctor: if it does not settle with simple care, keeps coming back, or there are sores, lumps or discharge`,
    body: `Itching in the genital area is one of the most common skin complaints in men. It can feel awkward to talk about, but pharmacists and doctors deal with it every day, and most causes are simple to treat.

## What is genital itching?

Genital itching is an itch on the penis, scrotum, groin or the skin between the legs. It is a symptom, not one condition. The groin is warm, moist and covered, which makes it easy for skin to become irritated or for fungus to grow.

## Common signs and symptoms

People may notice:

- itching, sometimes worse at night or after sweating
- a red, brown or ring-shaped rash, often in the groin folds
- dry, flaky or cracked skin
- small bumps, spots or tracks
- soreness from scratching

## Possible causes and contributing factors

Common causes include:

- **jock itch** (tinea cruris), a fungal infection of the groin, often spread from athlete's foot
- **thrush**, a yeast infection that can affect the penis
- **contact dermatitis**, a reaction to soap, washing powder, wipes, lubricants or condoms
- **sweat and friction** from tight clothing or exercise
- **pubic lice** ("crabs"), usually passed on through close body contact
- **scabies**, tiny mites that cause an intense itch, often worse at night
- **sexually transmitted infections (STIs)**, such as herpes or trichomoniasis
- **skin conditions**, such as eczema, psoriasis or lichen sclerosus

## Lifestyle and health factors

Hot, humid weather, heavy sweating, tight synthetic underwear and staying in damp clothes all raise the risk of fungal infection. Diabetes and being overweight increase the chance of thrush and skin-fold rashes. Itching is not a sign of being unclean, and washing more often can make some causes worse.

## When to seek medical attention

!> See a pharmacist, doctor or sexual health clinic if itching does not improve with simple care after a couple of weeks, or keeps coming back. See a doctor sooner if there are sores, blisters, lumps, discharge, bleeding, white patches, or if you may have been exposed to an STI. Lice and scabies need treatment for close contacts too.

## Diagnosis and standard medical assessment

A doctor or nurse will ask how long the itch has lasted, whether it is worse at night, about products you use, and about sexual and household contacts. They will look at the skin, and may take a small skin scraping or swab. STI tests or a blood sugar test may be suggested. Everything is confidential.

## Available treatment approaches

Treatment depends on the cause. A doctor or pharmacist may suggest:

- an **antifungal** cream for jock itch or thrush
- a **mild steroid** cream for a skin reaction, used as directed
- a **lotion or cream** to treat lice or scabies, with the same treatment for close contacts and washing of bedding
- prescribed treatment for an STI after testing
- **antihistamines** to ease itch in some cases

Infections and infestations need proper treatment: natural approaches cannot treat them.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally describes itching (*kandu*) as linked with *kapha* imbalance and places importance on keeping the skin clean, dry and cool.

[evidence:traditional] These are traditional ideas. They have not been tested as treatments for genital itching or its causes.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is sometimes used for skin complaints in general.

S> There is no reliable evidence that Homoeopathy treats fungal infections, lice, scabies or STIs that cause genital itching. Please do not delay proper treatment.

## Herbal wellness – research and safety

[evidence:none] No herbal product has good evidence for treating genital itching or its causes.

!> Genital skin is thin and sensitive. Undiluted essential oils, home pastes, antiseptics and strong soaps can burn or irritate it and make the itch worse.

## Lifestyle recommendations

- Wash gently each day with warm water, then dry well, especially in the skin folds.
- Wear loose, breathable cotton underwear and change it daily, and after exercise.
- Change out of sweaty or wet clothes promptly.
- Get athlete's foot treated too, as the same fungus can spread to the groin.
- Do not share towels.
- Try to avoid scratching: it can break the skin and let infection in.
- Use condoms to lower the risk of STIs.

## Questions people ask

### Is jock itch an STI?

No. It is a common fungal infection. It is not caused by sex, although it can spread through close skin contact or shared towels.

### Why is the itch worse at night?

Warmth and fewer distractions make many itches feel worse at night. A strong night-time itch can also be a sign of scabies, so see a doctor.

### Can I use my partner's cream?

It is better not to. Different causes need different treatments, and the wrong cream can make some rashes worse.`,
    references: refs(R.nhsItchy, R.nhsRingworm, R.hdTinea, R.nhsPubicLice, R.nhsScabies),
    related: ["penile-skin-irritation", "balanitis", "sexually-transmitted-infections", "genital-herpes"],
  },
];
