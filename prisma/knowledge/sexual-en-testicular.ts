import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Testicular and scrotal conditions (SRS 3.5). Drafts for editorial and clinical review; never publish unreviewed.

const R = {
  nhsPain: "Testicle pain – NHS (UK), reviewed 2025. https://www.nhs.uk/symptoms/testicle-pain/",
  hdPainful: "Swollen or painful testicle – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/swollen-or-painful-testicle",
  hdTorsion: "Testicular torsion – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/conditions/male-health/testicular-torsion",
  mpTorsion: "Testicular torsion – MedlinePlus Medical Encyclopedia (US National Library of Medicine), reviewed 2025. https://medlineplus.gov/ency/article/000517.htm",
  nhsEpi: "Epididymitis – NHS (UK), reviewed 2024. https://www.nhs.uk/conditions/epididymitis/",
  hdEpi: "Epididymitis – healthdirect Australia, reviewed 2026. https://www.healthdirect.gov.au/conditions/male-health/epididymitis",
  mpEpi: "Epididymitis – MedlinePlus Medical Encyclopedia (US National Library of Medicine), reviewed 2026. https://medlineplus.gov/ency/article/001279.htm",
  mpOrch: "Orchitis – MedlinePlus Medical Encyclopedia (US National Library of Medicine), reviewed 2025. https://medlineplus.gov/ency/article/001280.htm",
  ccOrch: "Orchitis – Cleveland Clinic, reviewed 2024. https://my.clevelandclinic.org/health/diseases/21658-orchitis",
  nhsMumps: "Mumps – NHS (UK), reviewed 2025. https://www.nhs.uk/conditions/mumps/",
  hdVar: "Varicocele – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/conditions/male-health/varicocele",
  hmVar: "Varicocele: symptoms, causes and treatments – Healthy Male (Andrology Australia), page undated, accessed 2026. https://healthymale.org.au/mens-health/varicocele",
  cochVar: "Surgery or radiological treatment for varicoceles in subfertile men (Cochrane systematic review) – Cochrane, 2021. https://www.cochrane.org/CD000479/MENSTR_surgery-or-radiological-treatment-varicoceles-subfertile-men",
  mpHyd: "Hydrocele – MedlinePlus Medical Encyclopedia (US National Library of Medicine), reviewed 2025. https://medlineplus.gov/ency/article/000518.htm",
  ccHyd: "Hydrocele – Cleveland Clinic, reviewed 2023. https://my.clevelandclinic.org/health/diseases/16294-hydrocele",
  hdBenign: "Surgery for benign scrotal lumps – healthdirect Australia, reviewed 2026. https://www.healthdirect.gov.au/surgery/surgery-for-benign-scrotal-lumps",
  ccMass: "Lump on testicle (scrotal masses) – Cleveland Clinic, reviewed 2023. https://my.clevelandclinic.org/health/symptoms/21026-scrotal-masses",
  hdTc: "Testicular cancer – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/conditions/cancer/testicular-cancer",
  nhsUdt: "Undescended testicles – NHS (UK), reviewed 2025. https://www.nhs.uk/conditions/undescended-testicles/",
  hdUdt: "Undescended testicles – healthdirect Australia, reviewed 2026. https://www.healthdirect.gov.au/conditions/male-health/undescended-testicles",
  ccUdt: "Undescended testicles (cryptorchidism) – Cleveland Clinic, reviewed 2024. https://my.clevelandclinic.org/health/diseases/17594-undescended-testicles",
  auaUdt: "Evaluation and treatment of cryptorchidism (guideline first published 2014, validity confirmed 2025) – American Urological Association, 2025. https://www.auanet.org/guidelines-and-quality/guidelines/cryptorchidism-guideline",
  mpUdt: "Undescended testicle – MedlinePlus Medical Encyclopedia (US National Library of Medicine), reviewed 2025. https://medlineplus.gov/ency/article/000973.htm",
  ccLowT: "Low testosterone (male hypogonadism) – Cleveland Clinic, reviewed 2026. https://my.clevelandclinic.org/health/diseases/15603-low-testosterone-male-hypogonadism",
  hdAas: "Anabolic steroids – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/medicines/anabolic-steroids",
  nhsAas: "Anabolic steroid misuse – NHS (UK), reviewed 2026. https://www.nhs.uk/conditions/anabolic-steroid-misuse/",
  nccihHom: "Homeopathy: what you need to know – National Center for Complementary and Integrative Health (US NIH), 2021. https://www.nccih.nih.gov/health/homeopathy",
  nccihAyu: "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (US NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  nccihSupp: "Using dietary supplements wisely – National Center for Complementary and Integrative Health (US NIH), 2019. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely",
  nccihHdi: "Herb-drug interactions (Clinical Digest for health professionals) – National Center for Complementary and Integrative Health (US NIH), 2024. https://www.nccih.nih.gov/health/providers/digest/herb-drug-interactions",
  nhsHerb: "Herbal medicines and complementary therapies – NHS (UK), reviewed 2026. https://www.nhs.uk/tests-and-treatments/herbal-medicines-and-complementary-therapies/",
  fda: "Sexual enhancement and energy product notifications (hidden drug ingredients) – US Food and Drug Administration, 2026. https://www.fda.gov/drugs/medication-health-fraud-notifications/sexual-enhancement-and-energy-product-notifications",
};
const refs = (...r: string[]) => r.join("\n");

const MH = "/sexual-health/mens-health";

export const SH_TESTICULAR: ShSeedArticle[] = [
  // ---------------------------------------------------------------- testicular-pain
  {
    slug: "testicular-pain",
    summary:
      "Pain in a testicle or the scrotum has many causes, including infection, injury, a hernia and swollen veins. Sudden, severe pain can be testicular torsion, an emergency that needs surgery within hours to save the testicle.",
    seoTitle: "Testicular pain: causes, warning signs and when to get help",
    seoDescription: "Causes of pain in the testicles or scrotum, why sudden severe pain is an emergency, how doctors assess it and the treatment options.",
    facts: `Also called: testicle pain, scrotal pain, orchialgia
Common signs: aching, heaviness, sharp pain, swelling or tenderness in the scrotum
See a doctor: for pain that worries you, or any lump, swelling or change in shape
Urgent: sudden or severe pain, or pain with feeling sick or vomiting – go to an emergency department now`,
    body: `## Overview

**Testicular pain** (sometimes called orchialgia) is pain felt in one or both testicles, or in the scrotum, the pouch of skin that holds them. The testicles are part of the male reproductive system: they make sperm and the hormone testosterone. Pain can start suddenly or build up slowly, can be sharp or dull, and may spread to the groin, lower tummy or back.

Testicular pain is a symptom, not a diagnosis. Many causes are not serious and settle with treatment, but one cause, **testicular torsion** (a twisted testicle), is an emergency. Because the testicles sit close to other structures, pain can also come from nearby, such as an inguinal hernia in the groin. Testicular pain can affect anyone with testicles, from newborns to older men.

## Symptoms

E> Sudden, severe pain in a testicle is an emergency. It may be testicular torsion, where the testicle twists and loses its blood supply. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now. Do not wait to see if it settles, and do not drive yourself.

[[find-help]]

The way pain feels depends on the cause. People describe:

- a dull ache or a heavy, dragging feeling in the scrotum
- sharp or stabbing pain in one testicle
- tenderness when the testicle is touched
- swelling, redness or warmth of the scrotum
- pain that spreads to the groin, lower tummy or thigh

Other symptoms can point to the cause. Fever, burning when passing urine or a discharge from the penis suggest an infection such as epididymitis. A soft lump above the testicle that is easier to feel when standing can be a varicocele. Feeling sick, vomiting, a testicle sitting higher than usual, or difficulty walking can be signs of torsion, according to healthdirect Australia.

**Symptoms that need urgent attention.** The NHS advises going to an emergency department straight away for sudden, severe pain in a testicle; testicle pain together with feeling sick, being sick or tummy pain; or testicle pain that has lasted more than an hour or continues while resting.

Symptoms vary a lot. Some people with a serious cause have only moderate pain at first, and children may describe pain in the tummy rather than the testicle, so the whole picture matters.

## Causes

The NHS and healthdirect Australia list these common causes:

- **Testicular torsion:** the spermatic cord (the cord that carries the blood supply) twists, cutting off blood flow. See [testicular torsion](${MH}/testicular-torsion).
- **Infection and inflammation:** [epididymitis](${MH}/epididymitis), inflammation of the coiled tube behind the testicle, and [orchitis](${MH}/orchitis), inflammation of the testicle itself. Together they are called epididymo-orchitis.
- **Injury:** a blow to the scrotum, including sports injuries; rarely, the testicle can rupture.
- **Inguinal hernia:** part of the bowel or fatty tissue pushes through the groin and into the scrotum.
- **Fluid collections:** a cyst or a [hydrocele](${MH}/hydrocele) (fluid around the testicle), usually painless but sometimes uncomfortable.
- **[Varicocele](${MH}/varicocele):** swollen veins in the scrotum, which can cause a dull ache.

healthdirect Australia also notes that pain or swelling can follow deliberate harm, including assault, sexual assault or self-harm. If this applies to you, you deserve care and support, and health services can help confidentially.

The NHS notes that pain on its own is not usually a sign of [testicular cancer](${MH}/testicular-cancer), which more often causes a painless lump or swelling.

## Risk factors

Risk depends on the cause:

- **Age:** torsion is most common in teenagers but can happen at any age (healthdirect Australia); MedlinePlus notes it is also more common in the first year of life.
- **Undescended testicles:** these raise the risk of torsion.
- **Sexual activity without condoms:** sexually transmitted infections such as chlamydia and gonorrhoea are a common cause of epididymitis in younger men.
- **Urinary problems:** an enlarged prostate, a urinary catheter or recent surgery to the groin, prostate or bladder make urine infections, and so epididymitis, more likely in older men.
- **Contact sport and heavy exercise:** these raise the risk of injury, and MedlinePlus notes torsion can follow heavy exercise or an injury.

## Types and classification

Doctors often describe testicular pain as:

- **Acute (sudden):** coming on over minutes to hours. The main causes are torsion, infection and injury. Sudden pain is treated as an emergency until torsion has been ruled out.
- **Chronic (long-lasting):** an ache lasting weeks or months, for example from a varicocele, a hydrocele, a hernia or after an infection.
- **Referred pain:** pain felt in the testicle that comes from elsewhere, such as the groin.

There is no general severity scale; what matters is how quickly the pain started and what other symptoms come with it.

## Diagnosis

A doctor will ask when the pain started, how it feels, whether it came on suddenly, and about urinary symptoms, sexual health and any injury. They will gently examine the scrotum, groin and tummy. The examination can feel awkward, but it is quick, private and very important; you can ask for a chaperone.

Tests depend on the likely cause. healthdirect Australia lists urine tests, an ultrasound scan and blood tests. Swabs or urine tests for sexually transmitted infections are used when infection is suspected. If torsion is likely, doctors may go straight to surgery, because waiting for tests can cost the testicle; a Doppler ultrasound (a scan that shows blood flow) may be used when the cause is unclear.

**What else it can be.** The main conditions doctors distinguish are torsion, epididymitis or orchitis, injury, hernia, fluid collections, varicocele and, less often, a tumour. Only an examination can tell them apart, so the NHS advises not to try to work out the cause yourself.

## Conventional medical treatment

Treatment depends on the cause:

- **Torsion:** emergency surgery to untwist the testicle and stitch it in place; the other testicle may be fixed too.
- **Bacterial infection:** antibiotics prescribed by a doctor, taken for the full course; if a sexually transmitted infection is the cause, sexual partners also need testing and treatment.
- **Injury:** assessment, pain relief, rest and support; surgery is occasionally needed.
- **Hernia, hydrocele or varicocele:** monitoring or planned surgery if symptoms are troublesome.

healthdirect Australia suggests supporting the testicles (for example with a rolled towel or supportive underwear) and using a cloth-wrapped ice pack, and says a pharmacist can advise on suitable pain relief. These ease discomfort but do not treat the cause, so an assessment comes first.

Most causes of testicular pain respond well to treatment. The outlook for torsion depends mostly on how quickly surgery happens.

## Lifestyle and prevention

- Wear a protective cup or box for cricket, hockey, martial arts and other contact sports.
- Use condoms and have regular sexual health checks if you have new partners, to lower the risk of infections that cause epididymitis.
- Get to know how your testicles normally look and feel, so you notice changes early.
- Teach boys and teenagers that sudden testicle pain means telling an adult and going to hospital straight away, not waiting until morning.
- See a doctor early for urinary symptoms, which can lead to infection in older men.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is a system developed in Germany more than 200 years ago, based on the idea of "like cures like" and on highly diluted preparations. Practitioners choose remedies according to the person's overall symptoms, including types of pain.

S> The US National Center for Complementary and Integrative Health (NCCIH) states there is little evidence that homoeopathy is effective for any specific condition, and reports that Australia's National Health and Medical Research Council found no reliable evidence that it works for any health condition. No study shows that homoeopathy can relieve torsion, clear an infection or heal an injury to the testicle.

!> Homoeopathy is not a substitute for medical assessment. Sudden testicle pain can mean the testicle is losing its blood supply, and any delay can lead to its loss. NCCIH notes that harm has been linked to people using homoeopathy in place of effective conventional treatment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, one of India's traditional systems of medicine, views health as a balance of the body's doshas. Traditional care for pain and swelling focuses on diet, rest, daily routine and plant-based preparations.

S> NCCIH reports that few well-designed clinical trials support Ayurvedic approaches for any condition, and there are no trials for testicular pain or its causes.

!> Ayurvedic care is no substitute for an urgent examination of a painful testicle. NCCIH warns that some Ayurvedic preparations may contain toxic amounts of lead, mercury or arsenic, and advises not to use Ayurveda as a reason to delay seeing a doctor. Seek advice before using any product if you are pregnant, breastfeeding or have a health condition.

## Herbal medicine: traditional use and evidence

T> Many cultures use herbal oils, poultices and teas for pain and swelling in the groin.

S> No herb or supplement has been shown in good-quality studies to treat torsion, infection or injury of the testicles.

!> Herbal products are not a substitute for medical treatment. NCCIH points out that "natural" does not always mean safe, that some supplements interact with medicines (for example, St John's wort makes many medicines less effective), and that products sold for sexual enhancement have been found to contain hidden prescription drugs. Tell your doctor or pharmacist about anything you take.

## When to see a doctor

E> Go to an emergency department now, or call 112 in India, 000 in Australia, or your local emergency number, if you have sudden or severe testicle pain, pain with feeling sick, vomiting or tummy pain, or pain that has lasted more than an hour or continues when resting.

[[find-help]]

- **Urgent appointment (same day if possible):** pain with fever, a discharge from the penis or burning when passing urine; a new lump or swelling; or one testicle becoming bigger than the other.
- **Routine appointment:** a mild ache that keeps coming back, or a change in shape or feel that is not painful.
- **If sudden pain went away by itself:** still see a doctor soon. healthdirect Australia explains that a testicle can twist and untwist, and surgery may be needed to stop it happening again.

A specialist in urinary and genital health (a urologist) may be involved for torsion, ongoing pain or surgery.

## Frequently asked questions

### Can testicle pain go away on its own?

Mild aches from minor bumps or strain often settle in a day or two. Sudden, severe or lasting pain should never be left to see if it improves, because torsion needs surgery within hours. If you are unsure, it is safer to be checked.

### Is testicle pain a sign of cancer?

Pain alone is not usually a sign of testicular cancer, according to the NHS. Cancer more often causes a painless lump or swelling. Any new lump should still be checked promptly.

### Why is sudden testicle pain treated as an emergency?

In torsion, the blood supply to the testicle is cut off. healthdirect Australia advises that surgery is needed within a few hours, ideally within six hours of the pain starting. After that, the chance of saving the testicle falls.

### Can a sexually transmitted infection cause testicle pain?

Yes. The NHS explains that in men under 35, epididymitis is usually caused by a sexually transmitted infection such as chlamydia or gonorrhoea. Testing and antibiotics are needed, and partners may need testing too.

### What will happen at the doctor's appointment?

The doctor will ask about your symptoms and gently examine your scrotum, groin and tummy. You may be asked for a urine sample and sent for an ultrasound scan. You can ask for a chaperone to be present.

### Can I take pain relief before seeing a doctor?

A pharmacist can advise on suitable over-the-counter pain relief. Pain relief can hide how bad the pain is, so it should never delay going to hospital with sudden or severe pain.

### My son says his tummy hurts. Could it be his testicle?

It can be. Boys sometimes feel testicle pain in the lower tummy, or feel too embarrassed to mention the testicle. If a boy has sudden tummy pain with vomiting, a doctor should check the testicles as well.

### Can testicular pain affect fertility?

Most causes, treated promptly, do not affect fertility. healthdirect Australia lists fertility problems among the possible complications of delayed treatment of torsion, and untreated infection can also affect fertility. Early care is the best protection.`,
    references: refs(R.nhsPain, R.hdPainful, R.hdTorsion, R.mpTorsion, R.nhsEpi, R.nccihHom, R.nccihAyu, R.nccihSupp),
    related: ["testicular-torsion", "epididymitis", "orchitis", "testicular-lumps-and-swelling", "varicocele"],
  },
  // ---------------------------------------------------------------- testicular-lumps-and-swelling
  {
    slug: "testicular-lumps-and-swelling",
    summary:
      "Lumps and swelling in the testicles or scrotum are common and most are not cancer. Causes include fluid collections, swollen veins, infection and hernias. Every new lump still needs a prompt doctor's check, because testicular cancer is very treatable when found early.",
    seoTitle: "Testicular lumps and swelling: causes and when to get checked",
    seoDescription: "Common causes of lumps and swelling in the testicles or scrotum, testicular cancer awareness, self-checks, tests and when to see a doctor.",
    facts: `Also called: testicular swelling, testicular lumps, scrotal mass
Common signs: a lump, swelling, heaviness, a change in size or shape, uneven testicles
See a doctor: promptly for any new lump or swelling – do not wait for it to go away
Urgent: sudden painful swelling – go to an emergency department now`,
    body: `## Overview

A **testicular lump or swelling** (doctors may say "scrotal mass") is any new lump, hard area or enlargement of a testicle or of the scrotum around it. The testicles are part of the male reproductive system, and the scrotum also contains the epididymis (a coiled tube behind each testicle that stores sperm), blood vessels and the spermatic cord.

Lumps and swellings are common and can happen at any age, from babies to older men. Most are not cancer: healthdirect Australia says most lumps are not cancer but that any new lump should be checked by a doctor promptly. Cleveland Clinic notes that many scrotal masses are harmless, but some can affect fertility or be serious, which is why early assessment matters.

## Symptoms

E> Sudden, painful swelling of a testicle or the scrotum can be testicular torsion or a serious infection. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

People may notice:

- a lump or hard area in or on a testicle, often painless
- swelling of one side of the scrotum, sometimes feeling like a "water balloon"
- a soft lump above the testicle that feels like a "bag of worms" and is more obvious when standing
- a heavy or dragging feeling in the scrotum
- one testicle getting bigger, or a change in its shape or feel
- an ache in the scrotum, groin or lower tummy

healthdirect Australia lists a painless lump or swelling in one testicle as the most common sign of testicular cancer, with less common signs including heaviness, a change in size or shape, uneven testicles and aches. These signs are much more often caused by something harmless, but only a doctor can tell.

**Symptoms that need urgent attention:** swelling that comes on suddenly or is painful, swelling with fever, redness or burning when passing urine, or a lump with pain in the tummy or back.

## Causes

Cleveland Clinic and healthdirect Australia list these causes:

- **[Hydrocele](${MH}/hydrocele):** fluid collecting around a testicle, causing smooth, usually painless swelling.
- **Epididymal cyst (spermatocele):** a fluid-filled cyst in the epididymis, felt as a small separate lump above or behind the testicle.
- **[Varicocele](${MH}/varicocele):** enlarged veins in the scrotum.
- **Infection and inflammation:** [epididymitis](${MH}/epididymitis) and [orchitis](${MH}/orchitis), which usually cause pain as well as swelling.
- **Inguinal hernia:** tissue from the tummy pushing through the groin into the scrotum.
- **Injury:** bruising or bleeding inside the scrotum after a blow.
- **Sperm granuloma:** a small, sometimes painful swelling that can follow a vasectomy (healthdirect Australia).
- **[Testicular cancer](${MH}/testicular-cancer):** less common than the causes above, but important to rule out.

## Risk factors

Most benign lumps have no clear risk factor. For specific causes:

- **Testicular cancer:** healthdirect Australia describes it as the most common cancer in males aged 20 to 39. Risk is higher with a previous cancer in the other testicle, [undescended testicles](${MH}/undescended-testicle), a family history, fertility problems, HIV, hypospadias (where the opening of the penis is not at the tip) and some intersex variations. It also states that hot baths, tight clothing and injury do not increase the risk.
- **Infection:** sex without condoms and urinary problems raise the risk of epididymitis.
- **Varicocele:** more likely with varicose veins in the legs or a family history (healthdirect Australia).
- **Hernia and hydrocele:** more common in babies and, for adult hydroceles, in older men.

## Types and classification

Doctors usually describe lumps by where they are and what they contain:

- **Inside the testicle:** a solid lump inside the testicle itself needs prompt assessment for cancer.
- **Outside the testicle:** lumps in the epididymis or spermatic cord (cysts, varicocele, hernia) are usually benign.
- **Fluid-filled or solid:** fluid collections such as hydroceles and cysts are usually benign.
- **Painful or painless:** painful swellings are more often infection, injury or torsion; painless lumps can be benign or, less often, cancer.
- **Sudden or gradual:** sudden swellings need urgent care; slow ones still need a prompt check.

## Diagnosis

The doctor will ask how long the lump has been there, whether it hurts, and about urinary or sexual health symptoms and any injury. They will gently examine both testicles while you lie and stand, and may shine a light through the scrotum (transillumination): MedlinePlus explains that a scrotum filled with clear fluid, as in a hydrocele, glows.

Cleveland Clinic describes the usual tests:

- **Ultrasound scan of the scrotum:** painless, and the main test to show where a lump is and whether it is solid or fluid.
- **Blood and urine tests:** to look for infection or inflammation.
- **Specialist referral:** to a urologist if cancer or another serious cause is a possibility.

**What else it can be.** Doctors distinguish the causes listed above, and check that a swelling is not a hernia, which needs a different treatment.

## Conventional medical treatment

Treatment depends entirely on the cause:

- **Small, painless benign lumps:** healthdirect Australia says these can often be left alone, with a check if anything changes.
- **Hydroceles and epididymal cysts:** surgery through a small cut in the scrotum if they are large, painful or bothersome. healthdirect Australia notes that draining fluid with a needle is possible but the fluid usually builds up again.
- **Infection:** antibiotics prescribed by a doctor; partners are tested if a sexually transmitted infection is found.
- **Varicocele:** monitoring, or surgery or embolisation (blocking the veins from inside) for pain, a shrinking testicle or fertility problems.
- **Hernia:** usually surgical repair.
- **Testicular cancer:** usually removal of the affected testicle (orchidectomy), sometimes followed by chemotherapy or radiotherapy. healthdirect Australia states that more than 9 in 10 people with testicular cancer are cured, particularly when it is found early.

## Lifestyle and prevention

There is no proven way to prevent most lumps, but you can find them early.

**Get to know your testicles.** healthdirect Australia advises males aged 15 and over to check their testicles for lumps every month.

1. Check during or after a warm shower, when the scrotum is relaxed.
2. Gently roll each testicle between your thumb and fingers.
3. Feel for lumps, hard areas or changes in size. The soft tube at the back (the epididymis) is normal.
4. See a doctor promptly if anything is new or different.

Use condoms to lower the risk of infections, and wear a protective cup for contact sports.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations chosen according to a person's symptoms. Practitioners have traditionally offered remedies for glandular swellings and cysts.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition. There is no reliable evidence that it shrinks a hydrocele, cyst, varicocele or tumour.

!> Homoeopathy is not a substitute for an examination of a lump. Delaying assessment could allow a treatable cancer to grow or spread.

## Ayurveda: traditional understanding and evidence

T> Ayurveda describes swellings in terms of imbalanced doshas, and traditional care uses diet, routine and plant-based preparations to restore balance.

S> NCCIH reports that few well-designed clinical trials support Ayurvedic approaches, and none show they can shrink a testicular lump or treat testicular cancer.

!> Ayurvedic care does not take the place of an ultrasound scan and a doctor's assessment of any lump. NCCIH warns that some Ayurvedic preparations may contain toxic amounts of lead, mercury or arsenic.

## Herbal medicine: traditional use and evidence

T> Herbal pastes and teas have traditionally been applied to swellings in many cultures.

S> No herb or supplement has been shown to dissolve or treat testicular lumps or testicular cancer.

!> Herbal products are not a substitute for medical care, and products that promise to "dissolve lumps" may delay diagnosis. The US FDA has found hidden prescription drugs in many products sold for male sexual health. If you are having cancer treatment, check every supplement with your specialist team, because some may interact with treatment.

## When to see a doctor

- **Promptly (within days):** any new lump, swelling, hardness, or change in size or shape of a testicle.
- **Urgently (same day):** swelling with fever, redness, discharge from the penis or burning when passing urine.
- **Emergency:** sudden, severe pain or swelling. Call 112 in India, 000 in Australia, or your local emergency number.

A lump is not usually an emergency, but please do not wait or hope it will go away. Your doctor may refer you to a urologist for further assessment.

## Frequently asked questions

### Does a lump mean I have cancer?

Usually not. Most lumps in the scrotum are caused by harmless conditions such as cysts, hydroceles or varicoceles. Only an examination, often with an ultrasound, can tell, so get any new lump checked.

### Is it normal for one testicle to be bigger or hang lower?

Yes, slight differences in size and position are normal. What matters is a new change, such as one testicle getting bigger, which should be checked by a doctor.

### What is the lump at the back of my testicle?

The soft, coiled tube at the back of each testicle is the epididymis, which is normal. A separate small, smooth lump in this area is often an epididymal cyst, but a doctor should confirm this.

### How often should I check my testicles?

healthdirect Australia advises males aged 15 and over to check monthly. The check takes only a few minutes and helps you learn what is normal for you.

### Is an ultrasound scan painful?

No. A gel is put on the scrotum and a small probe is moved over the skin. It shows the inside of the scrotum and does not use radiation.

### Do lumps need surgery?

Many do not. Small painless cysts and hydroceles can often be watched. Surgery is offered for large or painful lumps, hernias and testicular cancer.

### Can a lump affect fertility?

Most lumps do not. Varicoceles can affect sperm production in some men, and surgery for an epididymal cyst can occasionally reduce fertility, according to healthdirect Australia. Ask your doctor if fertility is important to you.

### If a testicle has to be removed, can I still have children?

healthdirect Australia explains that losing one testicle usually does not affect fertility, because the other testicle makes enough sperm. Chemotherapy and radiotherapy can affect fertility, so sperm storage can be discussed before treatment.`,
    references: refs(R.hdTc, R.ccMass, R.hdBenign, R.mpHyd, R.hdVar, R.nhsPain, R.nccihHom, R.nccihAyu, R.fda),
    related: ["testicular-cancer", "hydrocele", "varicocele", "epididymitis", "testicular-pain"],
  },
  // ---------------------------------------------------------------- orchitis
  {
    slug: "orchitis",
    summary:
      "Orchitis is inflammation of one or both testicles, usually caused by a bacterial infection (often with epididymitis) or by the mumps virus. It causes pain and swelling and needs a doctor's assessment, partly to rule out testicular torsion.",
    seoTitle: "Orchitis (inflamed testicle): causes, symptoms and treatment",
    seoDescription: "What orchitis is, how mumps and bacterial infections cause it, symptoms, tests, treatment, complications and prevention.",
    facts: `Also called: inflamed testicle, epididymo-orchitis (when the epididymis is also inflamed)
Common signs: painful, swollen, tender testicle, fever, heavy feeling in the scrotum
See a doctor: the same day for a painful or swollen testicle
Urgent: sudden severe pain may be torsion – go to an emergency department now`,
    body: `## Overview

**Orchitis** is inflammation of one or both testicles. The testicles make sperm and testosterone and are part of the male reproductive system. Orchitis is usually caused by an infection, either bacterial or viral.

When the epididymis (the coiled tube behind the testicle) is inflamed as well, doctors call it **epididymo-orchitis**. healthdirect Australia explains that epididymitis often happens at the same time as orchitis. Orchitis on its own is most often caused by the **mumps** virus, according to Cleveland Clinic. Orchitis can affect anyone with testicles; mumps orchitis is more likely after puberty.

## Symptoms

!> Sudden, severe testicle pain may be testicular torsion rather than orchitis. Torsion is an emergency: call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

MedlinePlus and Cleveland Clinic list these symptoms:

- pain, swelling and tenderness of one or both testicles
- a heavy feeling in the scrotum, and redness or discolouration of the skin
- groin pain
- fever, chills, tiredness, headache, muscle aches, nausea or vomiting
- blood in the semen or urine
- discharge from the penis, and pain when passing urine, during sex or on ejaculation

With mumps, MedlinePlus explains that orchitis often starts about four to six days after the mumps infection begins. With bacterial infection, urinary or sexual symptoms are more likely. Some people have mild discomfort; others have severe pain and feel very unwell.

## Causes

- **Mumps virus:** the most common viral cause. Other viruses, such as chickenpox, rubella and cytomegalovirus, are rarer causes (Cleveland Clinic).
- **Bacterial infection:** usually spreading from the epididymis, bladder, urethra or prostate. Cleveland Clinic notes that urinary tract infections and sexually transmitted infections such as [chlamydia](/sexual-health/sti-genital-infections/chlamydia) and [gonorrhoea](/sexual-health/sti-genital-infections/gonorrhoea) are the most common causes overall.
- **Prostate or epididymis infection:** orchitis can occur alongside these (MedlinePlus).

## Risk factors

MedlinePlus lists these risk factors:

- **For sexually transmitted causes:** several sexual partners, sex without condoms, a past sexually transmitted infection, or a partner with one.
- **For other bacterial causes:** age over 45, long-term use of a urinary catheter, repeated urinary tract infections, urinary tract surgery, an enlarged prostate, a narrowing of the urethra (urethral stricture), or urinary tract problems present from birth.
- **For mumps orchitis:** not being vaccinated against mumps.

## Types and classification

- **Viral orchitis:** mostly mumps orchitis. There is no specific antiviral treatment.
- **Bacterial orchitis:** usually part of epididymo-orchitis, caused by sexually transmitted or urinary bacteria, and treated with antibiotics.
- **Acute or chronic:** most orchitis is acute and settles with treatment; ongoing or repeated inflammation is less common and needs specialist review.
- **One-sided or both sides:** inflammation may start in one testicle and spread to the other or to the whole scrotum.

## Diagnosis

A doctor will ask about recent mumps or contact with it, urinary and sexual health symptoms, and vaccination history, and will gently examine the scrotum and groin. Tests may include (MedlinePlus, Cleveland Clinic):

- urine tests and a urine culture to look for bacteria
- a swab or urine test for chlamydia and gonorrhoea
- blood tests, including a full blood count
- an ultrasound scan of the testicles, which shows blood flow and helps rule out torsion

**What else it can be.** Testicular torsion is the most important condition to rule out. Other possibilities are epididymitis alone, injury, a hernia and, rarely, a tumour. MedlinePlus notes that if the testicle does not fully recover after treatment, further tests to rule out testicular cancer are needed.

## Conventional medical treatment

- **Bacterial orchitis:** antibiotics chosen for the likely bacteria, taken for the full course. If chlamydia or gonorrhoea is found, sexual partners need testing and treatment too, and sex should be avoided until both of you have finished treatment.
- **Mumps orchitis:** MedlinePlus explains there is no specific treatment; care focuses on relieving symptoms while the body clears the virus.
- **For both:** anti-inflammatory and pain-relief medicines (check with a doctor or pharmacist which are suitable), rest with the scrotum raised and supported, and a cold pack wrapped in a cloth.

Cleveland Clinic notes that symptoms usually improve within days, but swelling can take weeks to months to go down. MedlinePlus states that bacterial orchitis usually recovers well with proper treatment.

**Possible complications.** These include shrinking of the testicle (see [testicular atrophy](${MH}/testicular-atrophy)), a scrotal abscess (a collection of pus), a [hydrocele](${MH}/hydrocele), chronic epididymitis and, less often, reduced fertility. Cleveland Clinic notes that infertility is rare and mainly a risk when both testicles are affected. MedlinePlus explains that shrinking happens mainly after mumps orchitis, which can occasionally lead to sterility.

## Lifestyle and prevention

- **Mumps vaccination:** the measles, mumps and rubella (MMR) vaccine helps prevent mumps. The NHS says it is recommended for older children and adults who were not vaccinated when younger, and that having both doses makes mumps very unlikely.
- **Safer sex:** condoms lower the risk of sexually transmitted infections. Cleveland Clinic suggests regular sexual health testing if you have several partners.
- **Urinary health:** see a doctor early for urinary symptoms, especially if you have an enlarged prostate or use a catheter.
- **During recovery:** rest, supportive underwear and avoiding heavy lifting can ease discomfort.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations, chosen according to the person's symptoms, and practitioners have traditionally offered remedies for swollen, painful glands.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition. There are no reliable studies showing that it shortens orchitis or prevents its complications.

!> Homoeopathy cannot clear a bacterial infection and is not a substitute for medical treatment. Delayed antibiotic treatment can lead to an abscess or damage to the testicle.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally interprets painful swellings as inflammation linked to imbalanced doshas, with care focused on rest, a light diet and plant-based preparations.

S> NCCIH reports that few well-designed clinical trials support Ayurvedic approaches, and there are no trials for orchitis.

!> Ayurvedic care is not a substitute for medical assessment and, where needed, antibiotics. NCCIH warns that some Ayurvedic preparations may contain toxic amounts of lead, mercury or arsenic.

## Herbal medicine: traditional use and evidence

T> Cooling herbal compresses and anti-inflammatory herbs have traditionally been used for swelling in many cultures.

S> No herb or supplement has been shown to treat orchitis or to prevent its complications.

!> Herbal products cannot clear the infection and are not a substitute for medical treatment. NCCIH notes that many herb-drug interactions are possible; tell your doctor or pharmacist about any supplement you take alongside antibiotics or other medicines.

## When to see a doctor

- **Emergency:** sudden, severe testicle pain, which may be torsion. Call 112 in India, 000 in Australia, or your local emergency number.
- **Same day:** a painful or swollen testicle, especially with fever, discharge or burning when passing urine. The NHS advises getting urgent medical advice if you have mumps and painful or swollen testicles.
- **Follow-up:** if symptoms are not improving after a few days of treatment, if swelling has not settled after treatment, or if a testicle seems smaller afterwards.

A urologist may be involved if there is an abscess, ongoing pain or concern about fertility.

## Frequently asked questions

### What is the difference between orchitis and epididymitis?

Orchitis is inflammation of the testicle itself; epididymitis is inflammation of the coiled tube behind it. They often happen together, which doctors call epididymo-orchitis. Treatment is similar.

### Can mumps affect the testicles?

Yes. The NHS lists swollen testicles (orchitis) as a complication of mumps, more likely in teenagers and adults. It usually does not cause serious long-term problems.

### Does orchitis cause infertility?

Most people recover without lasting effects. Infertility is rare and mainly a risk if both testicles are affected. If you are worried, a doctor can arrange a semen test after you have recovered.

### Is orchitis a sexually transmitted infection?

Orchitis itself is not, but it can be caused by sexually transmitted infections such as chlamydia and gonorrhoea. If one is found, your partners need testing and treatment.

### How long does orchitis last?

Pain usually improves within a few days of starting treatment. Swelling can take weeks to months to go down completely.

### Can I prevent orchitis?

The MMR vaccine protects against mumps, and condoms lower the risk of sexually transmitted infections. Prompt treatment of urinary infections also helps.

### Should I avoid sex while I have orchitis?

If a sexually transmitted infection is the cause, avoid sex until you and your partners have finished treatment and your doctor says it is safe. Sex may also be uncomfortable until the swelling settles.

### Why did my doctor order an ultrasound?

An ultrasound shows blood flow to the testicle. It helps rule out torsion, which needs emergency surgery, and can show complications such as an abscess.`,
    references: refs(R.mpOrch, R.ccOrch, R.nhsMumps, R.hdEpi, R.mpTorsion, R.nccihHom, R.nccihAyu, R.nccihHdi),
    related: ["epididymitis", "testicular-pain", "testicular-atrophy", "testicular-torsion", "chlamydia"],
  },
  // ---------------------------------------------------------------- epididymitis
  {
    slug: "epididymitis",
    summary:
      "Epididymitis is painful swelling of the coiled tube at the back of the testicle, usually caused by a sexually transmitted infection in younger men or a urine infection in older men. It needs testing and usually antibiotics, and sexual partners may need testing too.",
    seoTitle: "Epididymitis: symptoms, causes, tests and treatment",
    seoDescription: "What epididymitis is, how STIs and urine infections cause it, symptoms, tests, antibiotic treatment, partner testing and when it is an emergency.",
    facts: `Also called: epididymo-orchitis (when the testicle is also inflamed)
Common signs: pain and swelling at the back of a testicle, warmth, redness, discharge, burning when passing urine
See a doctor: the same day or soon – it needs tests and usually antibiotics
Urgent: sudden severe testicle pain may be torsion – go to an emergency department now`,
    body: `## Overview

**Epididymitis** is inflammation of the **epididymis**, a coiled tube at the back of each testicle that stores sperm while they mature and carries them towards the vas deferens (the tube that takes sperm to the urethra). It is part of the male reproductive system.

Epididymitis is usually caused by an infection and is treated with antibiotics, according to the NHS. When the testicle itself is also inflamed, it is called **epididymo-orchitis** (see [orchitis](${MH}/orchitis)). It usually affects one side and comes on over hours to days. MedlinePlus notes it is most common in men aged 19 to 35, but it can affect anyone with testicles, including children and older men.

## Symptoms

!> Sudden, severe testicle pain may be testicular torsion, not epididymitis. MedlinePlus notes the symptoms can look alike. Torsion is an emergency: call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

The NHS and healthdirect Australia list:

- pain in one or both testicles, which may come on suddenly or gradually
- a tender, warm, swollen or firm scrotum, usually on one side
- fluid around the testicle (a hydrocele), which can feel like a lump
- fever and feeling generally unwell

Depending on the cause, there may also be:

- **with a sexually transmitted infection:** discharge from the penis and burning or stinging when passing urine
- **with a urine infection:** tummy pain, needing to pass urine often and burning when passing urine

MedlinePlus adds that early signs can include a low fever, chills and a heavy feeling in the testicle area, and that some people notice blood in the semen, pain on ejaculation or pain in the lower tummy or pelvis.

## Causes

The NHS explains the main causes by age:

- **Under 35:** usually a **sexually transmitted infection (STI)** such as [chlamydia](/sexual-health/sti-genital-infections/chlamydia) or [gonorrhoea](/sexual-health/sti-genital-infections/gonorrhoea).
- **Over 35:** usually a **urinary tract infection**, which is more likely with an enlarged prostate, a urinary catheter or recent surgery to the groin, prostate or bladder.

MedlinePlus notes that in children, older men and men who have sex with men, bowel bacteria such as *E. coli* are more common causes. Less common causes include mumps, tuberculosis, a groin injury, Behçet's disease and a heart-rhythm medicine called amiodarone (NHS). healthdirect Australia adds recent surgery such as vasectomy, recent catheterisation and autoimmune disease. Viral causes do not need antibiotics.

## Risk factors

MedlinePlus lists:

- sex with several partners without condoms
- an enlarged prostate
- regular use of a urinary catheter
- recent surgery to the urinary tract or groin
- past structural problems of the urinary tract

## Types and classification

- **Acute epididymitis:** comes on over hours to days and usually settles with treatment.
- **Chronic epididymitis:** pain or discomfort lasting longer, sometimes after an infection. The NHS says people whose symptoms continue after three months are referred for further tests.
- **By cause:** sexually transmitted, urinary (bacterial), viral or non-infectious (for example, medicine-related).
- **Epididymo-orchitis:** when the testicle is inflamed too.

## Diagnosis

The NHS says a doctor or sexual health clinic will usually do some tests to find the cause:

- a gentle examination of the groin and scrotum
- a swab from the urethra (the tube that carries urine out) to test for infection
- urine and blood tests, including tests for chlamydia and gonorrhoea
- sometimes a rectal examination to check the prostate

An ultrasound scan with Doppler (which shows blood flow) may be used to rule out torsion and other conditions. Sexual health clinics in many countries offer confidential testing, and many accept walk-in visits.

**What else it can be.** The most important condition to rule out is testicular torsion. Others include orchitis on its own, injury, a hernia, a fluid collection and, rarely, a tumour. The NHS advises seeing a doctor about any lump, change in shape or lasting ache, because these can be signs of testicular cancer.

## Conventional medical treatment

- **Antibiotics:** given as tablets, an injection or both, chosen for the likely cause. Finish the whole course even if you feel better. The NHS says symptoms usually improve within a few days, though full recovery can take up to three months.
- **Pain relief:** a pharmacist or doctor can advise which pain relief is suitable. The NHS notes that some anti-inflammatory painkillers should not be combined with certain antibiotics in people with a history of seizures, so check first.
- **Self-care:** rest, a cold pack wrapped in a tea towel, and supportive underwear.
- **Medicine-related epididymitis:** if amiodarone is the cause, a doctor may adjust the treatment. Do not change a prescribed medicine yourself.
- **Follow-up:** healthdirect Australia advises telling your doctor if symptoms have not improved after three days of treatment.

### Partner notification and testing

If an STI is the cause, current and recent sexual partners should be tested and treated. healthdirect Australia suggests telling partners from the past six months. The NHS advises avoiding sex until treatment is finished and for seven days afterwards. A doctor or sexual health clinic can help you work out how to tell partners.

**Outlook.** MedlinePlus states that epididymitis usually improves with antibiotics and that most people have no long-term sexual or reproductive problems, although it can come back. Possible complications, mainly if it is not treated, include a scrotal abscess, chronic epididymitis, chronic pain, damage to the testicle from poor blood supply and infertility (MedlinePlus, healthdirect Australia).

## Lifestyle and prevention

- Use condoms, limit the number of partners, and have regular sexual health checks if you have new partners.
- Finish every antibiotic course and go to follow-up appointments.
- See a doctor early for urinary symptoms, especially if you have an enlarged prostate.
- If you get urine infections often, ask your doctor about prevention.
- Read more about [sexually transmitted infections](/sexual-health/sti-genital-infections/sexually-transmitted-infections).

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations chosen according to a person's symptoms, and practitioners have traditionally offered remedies for painful, swollen glands.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition. No reliable study shows that it clears the bacteria behind epididymitis.

!> Homoeopathy cannot clear the infection and is not a substitute for testing and antibiotic treatment. Delay can lead to an abscess, spread of infection to partners or effects on fertility.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally describes painful swellings as inflammation linked to imbalanced doshas, with care focused on diet, rest and plant-based preparations.

S> NCCIH reports that few well-designed clinical trials support Ayurvedic approaches, and there are none for epididymitis.

!> Ayurvedic care cannot clear the infection and is not a substitute for medical treatment. NCCIH warns that some Ayurvedic preparations may contain toxic amounts of lead, mercury or arsenic.

## Herbal medicine: traditional use and evidence

T> Herbs are traditionally used in many cultures for "urinary health" and for soothing swellings.

S> No herb or supplement has been shown to clear the bacterial infections that cause epididymitis.

!> Herbal products are not a substitute for testing and prescribed treatment. NCCIH notes that herb-drug interactions are possible; tell your doctor or pharmacist about any supplements you use alongside antibiotics or other medicines.

## When to see a doctor

- **Emergency:** sudden, severe testicle pain, or pain after an injury. Call 112 in India, 000 in Australia, or your local emergency number.
- **Same day or soon:** pain or swelling in a testicle, discharge from the penis or burning when passing urine. A doctor or sexual health clinic can help.
- **Urgent care:** high fever, feeling very unwell, or swelling that gets worse despite treatment.
- **Follow-up:** no improvement after three days of antibiotics, or symptoms lasting longer than expected.

## Frequently asked questions

### Does epididymitis always mean an STI?

No. In younger men it is usually caused by an STI, but in men over 35 a urine infection is more common. Testing is the only way to know, and it guides the choice of antibiotic.

### Do my partners need to know?

If an STI is found, recent partners should be tested and treated, even if they have no symptoms. A doctor or sexual health clinic can advise how to tell them.

### How long does it take to get better?

Most people notice improvement within a few days of starting antibiotics. The NHS says full recovery can take up to three months.

### Can epididymitis affect fertility?

Most people recover fully with treatment and have no lasting problems. Untreated or repeated infection can sometimes affect fertility, so early treatment matters.

### Can I have sex while I have epididymitis?

If an STI is the cause, avoid sex until you and your partners have finished treatment and been told it is safe. The NHS advises waiting until treatment is complete plus seven days.

### What can I do at home to feel better?

Rest, supportive underwear and a cloth-wrapped cold pack can ease discomfort. These support recovery, but antibiotics prescribed by a doctor are still needed.

### Can children get epididymitis?

Yes, although it is less common. In children, sudden scrotal pain must always be checked urgently, because torsion has to be ruled out.

### Can epididymitis come back?

It can. Using condoms, treating partners and getting urinary problems checked lower the chance of it returning.`,
    references: refs(R.nhsEpi, R.hdEpi, R.mpEpi, R.hdTorsion, R.nccihHom, R.nccihAyu, R.nccihHdi),
    related: ["orchitis", "testicular-pain", "chlamydia", "gonorrhoea", "sexually-transmitted-infections", "male-infertility"],
  },
  // ---------------------------------------------------------------- varicocele
  {
    slug: "varicocele",
    summary:
      "A varicocele is a group of enlarged veins in the scrotum, usually on the left. It is common and often harmless, but it can cause a dull ache, slow the growth of a testicle in teenagers, or play a part in fertility problems.",
    seoTitle: "Varicocele: symptoms, fertility and treatment options",
    seoDescription: "What a varicocele is, how it feels, its possible link with fertility, how doctors diagnose it, and when surgery or embolisation is considered.",
    facts: `Also called: varicocoele, swollen veins in the scrotum
Common signs: soft lump above a testicle, dull ache or heaviness that is worse when standing
How common: roughly 15 in 100 people will have one in their lifetime (healthdirect Australia)
See a doctor: for any new lump, ache or change in the scrotum, or fertility concerns`,
    body: `## Overview

A **varicocele** is a collection of enlarged (widened) veins in the scrotum, similar to varicose veins in the legs. The veins involved, called the pampiniform plexus, drain blood from the testicle; they are part of the male reproductive system.

healthdirect Australia explains that a varicocele usually occurs on the left side, can occur on both sides and is rare on the right side alone. It usually develops after puberty and becomes more common with age; roughly 15 in every 100 people will have one during their lifetime. Many people never know they have one. A varicocele only affects people with testicles.

## Symptoms

Most people have no pain. healthdirect Australia describes:

- a lump in the scrotum, often above the testicle, which is easier to see or feel when standing, coughing or straining
- a lump that feels like a "bag of worms"
- a dull ache or heavy feeling in the scrotum, especially after exercise or long periods of standing, that usually eases when lying down
- in teenagers, one testicle growing more slowly than the other

Some varicoceles are found only during tests for fertility problems.

!> A sudden, severe pain or swelling in the scrotum is not typical of a varicocele and may be testicular torsion, an emergency. Call 112 in India, 000 in Australia, or your local emergency number. A varicocele that appears suddenly should also be checked promptly.

## Causes

The veins draining the testicle contain small one-way valves. healthdirect Australia explains that when these valves do not work properly, blood flows backward and pools, and the veins stretch. Healthy Male (Andrology Australia) notes that anatomical differences between the left and right sides make left-sided varicoceles more common.

Rarely, a growth in the tummy can press on the veins and cause a varicocele, which is one reason a new varicocele, especially a sudden one, should be checked by a doctor.

## Risk factors

healthdirect Australia lists:

- varicose veins in the legs
- a family history of varicocele
- a lower body weight (a body mass index under 25)

Age matters too: varicoceles usually appear after puberty and become more common later in life. There is no known way to prevent one.

## Types and classification

Healthy Male describes three grades by size, based on examination:

- **Small:** felt only when standing and bearing down or coughing.
- **Moderate:** felt when standing normally.
- **Large:** visible through the skin of the scrotum when standing.

Very small varicoceles seen only on ultrasound are sometimes called subclinical. Doctors also note which side is affected and whether the testicle on that side is smaller.

## Diagnosis

healthdirect Australia says a doctor can usually diagnose a varicocele by examining the scrotum and testicles, often while you stand and lie down, and sometimes asking you to cough or strain. Further tests may include:

- an **ultrasound scan** of the scrotum
- a **semen analysis**, if fertility is a concern
- a **testosterone blood test**

**What else it can be.** Other causes of a lump in the scrotum include a hydrocele, an epididymal cyst, an inguinal hernia and, rarely, a tumour (Cleveland Clinic). An examination and sometimes an ultrasound tell them apart.

## Conventional medical treatment

Many people need no treatment. healthdirect Australia says some may only need yearly check-ups. Treatment may be considered when a varicocele:

- causes pain or discomfort
- is making one testicle smaller
- may be contributing to fertility problems

The two main approaches are:

- **Surgery (ligation):** tying off the swollen veins, usually under general anaesthetic. healthdirect Australia notes most people go home the same day and recover in about a week.
- **Embolisation:** a keyhole procedure, usually under local anaesthetic, that blocks the veins from inside with coils or a chemical. Recovery typically takes a few days.

**What the evidence says about fertility.** A 2021 Cochrane review of 48 randomised trials involving 5,384 men found that treating a varicocele in men with fertility problems may improve pregnancy rates compared with no treatment (low-certainty evidence), but that the effect on live birth is uncertain. It found microsurgical subinguinal surgery probably gives a slightly higher pregnancy rate and fewer recurrences than other surgical methods. The right choice depends on age, symptoms, fertility plans and preference, and is discussed with a urologist or fertility specialist. See also [male infertility](/sexual-health/fertility-infertility/male-infertility).

healthdirect Australia lists reduced testosterone production from the affected testicle as a possible complication; if low testosterone is suspected, a doctor can test for it (see [low testosterone](/sexual-health/hormonal-health/low-testosterone)).

## Lifestyle and prevention

There is no known way to prevent a varicocele. Helpful habits include:

- checking your testicles regularly so you notice changes early
- supportive underwear and breaks from long periods of standing if aching occurs
- not smoking, limiting alcohol and keeping active, which support general and reproductive health
- talking to a doctor early if you and a partner are having difficulty conceiving

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations chosen according to a person's symptoms, and practitioners have traditionally offered remedies for varicose veins and a heavy, dragging feeling.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition. There is no reliable evidence that it shrinks a varicocele or improves fertility linked to one.

!> Homoeopathy is not a substitute for a medical examination of any lump in the scrotum or for fertility assessment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links swollen veins to imbalanced doshas and poor circulation, and emphasises diet, digestion and daily routine for overall vitality.

S> NCCIH reports that few well-designed clinical trials support Ayurvedic approaches. There is no reliable evidence that Ayurvedic treatment shrinks a varicocele or improves fertility linked to it.

!> Ayurvedic care is not a substitute for medical assessment. NCCIH warns that some Ayurvedic preparations may contain toxic amounts of lead, mercury or arsenic, which is especially important for anyone trying to conceive. Seek medical advice before using any product.

## Herbal medicine: traditional use and evidence

T> Herbs are traditionally used in many cultures to support "vein health" and male vitality.

S> No herb or supplement has been shown to treat a varicocele.

!> Herbal products are not a substitute for medical care. NCCIH notes that products marketed for sexual enhancement may contain hidden prescription drugs, and the US FDA keeps a public list of such products. Some supplements interact with medicines. Ask your doctor or pharmacist before using any supplement.

## When to see a doctor

- **Routine visit:** a soft lump or ache in the scrotum, or one testicle that seems smaller.
- **Prompt visit:** a varicocele that appears suddenly, or any lump that is hard or growing.
- **Specialist:** a urologist or fertility specialist if you are having difficulty conceiving, or if treatment is being considered.
- **Emergency:** sudden, severe pain or swelling in the scrotum. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is a varicocele dangerous?

Usually not. Most varicoceles are harmless, but a doctor should check any new lump in the scrotum to confirm what it is.

### Will a varicocele stop me having children?

Not necessarily. Many men with a varicocele father children. For some it plays a part in fertility problems, and a semen test can help show whether it is affecting sperm.

### Does it always need surgery?

No. Many people need only monitoring. Treatment is considered for pain, a shrinking testicle in teenagers or fertility concerns.

### Is surgery or embolisation better?

The Cochrane review found it is uncertain whether either approach is better for pregnancy or recurrence. The choice depends on your situation and the expertise available, and is best discussed with a specialist.

### Can a varicocele come back after treatment?

Yes, it can recur after either surgery or embolisation. The Cochrane review found that microsurgical subinguinal surgery probably reduces the chance of recurrence compared with other surgical methods.

### Can teenagers get a varicocele?

Yes. healthdirect Australia explains that varicoceles usually develop after puberty. In teenagers, a varicocele can make one testicle grow more slowly than the other, which is one reason a doctor may suggest treatment.

### Can a varicocele affect testosterone?

healthdirect Australia lists reduced testosterone production from the affected testicle as a possible complication. If you have symptoms of low testosterone, a doctor can arrange a blood test.

### Can exercise make a varicocele worse?

Exercise does not cause a varicocele, but some people notice more aching after exercise or long periods of standing. Supportive underwear and rest usually help, and exercise remains good for overall health.`,
    references: refs(R.hdVar, R.hmVar, R.cochVar, R.ccMass, R.nccihHom, R.nccihAyu, R.nccihSupp, R.fda),
    related: ["male-infertility", "testicular-lumps-and-swelling", "testicular-pain", "testicular-atrophy", "low-testosterone"],
  },
  // ---------------------------------------------------------------- hydrocele
  {
    slug: "hydrocele",
    summary:
      "A hydrocele is a build-up of fluid around a testicle that makes the scrotum swell. It is common in newborn babies and usually goes away by itself; in adults it is usually harmless but may need surgery if it is large or uncomfortable.",
    seoTitle: "Hydrocele: fluid around the testicle in babies and adults",
    seoDescription: "What a hydrocele is, why it happens in babies and adults, symptoms, how doctors diagnose it, when surgery is needed and warning signs.",
    facts: `Also called: hydrocoele, fluid around the testicle
Common signs: smooth, painless swelling of the scrotum, like a water balloon
How common: about 10% of newborns and about 1% of adults (Cleveland Clinic)
See a doctor: for any new swelling; urgently if painful`,
    body: `## Overview

A **hydrocele** is a fluid-filled sac around a testicle, inside the scrotum. It causes swelling of one or both sides of the scrotum. The testicles are part of the male reproductive system; the fluid collects in the thin layer of tissue that surrounds each testicle.

Cleveland Clinic states that about 10% of newborns have a hydrocele, which often clears within the first year, and that about 1% of adults have one. MedlinePlus notes that adult hydroceles are more common in older men. Hydroceles are usually harmless, but any new swelling needs a doctor's check to rule out other causes.

## Symptoms

The main sign, MedlinePlus explains, is a painless, oval swelling of the scrotum that feels like a water balloon. It may affect one or both sides; the right side is affected more often. Cleveland Clinic adds:

- swelling that may change in size during the day (especially in babies)
- a heavy feeling or discomfort when the hydrocele is large
- occasionally pain, particularly if there is an underlying infection or injury

The testicle may be hard to feel through the fluid. Cleveland Clinic notes that hydroceles usually do not affect fertility.

**Symptoms that need urgent attention.** MedlinePlus states that scrotal or testicular pain with an enlarged scrotum is an emergency. In a baby, a swelling in the groin or scrotum that becomes hard, red or painful needs urgent medical care.

## Causes

- **In babies:** as the testicles move down into the scrotum before birth, they pass through a channel from the tummy. MedlinePlus and Cleveland Clinic explain that if this channel (the processus vaginalis) does not close fully, fluid from the tummy can collect in the scrotum. Most of these clear within months.
- **In adults:** a hydrocele can form when too much fluid is made around the testicle or it does not drain well. Swelling or injury of the testicle or epididymis, including infections such as [epididymitis](${MH}/epididymitis) and [orchitis](${MH}/orchitis), can also cause one (MedlinePlus, Cleveland Clinic, NHS).

## Risk factors

- **Age:** newborns, and in adults, older men.
- **Infection or inflammation** of the testicle or epididymis.
- **Injury** to the scrotum.
- **An open channel from the tummy**, which can come with an inguinal hernia.

## Types and classification

Cleveland Clinic describes two main types:

- **Communicating hydrocele:** the channel to the tummy stays open, so fluid moves back and forth. The swelling may change size during the day, and it can come with an inguinal hernia.
- **Non-communicating hydrocele:** the channel has closed but fluid remains around the testicle. It usually stays the same size or grows slowly.

Hydroceles may also be described as present from birth (congenital) or developing later (acquired), and as one-sided or on both sides.

## Diagnosis

A doctor will ask about the swelling and examine the scrotum, sometimes pressing gently on the groin or asking you to cough. Cleveland Clinic and MedlinePlus describe:

- **Transillumination:** shining a light through the scrotum; clear fluid lets light through.
- **Checking for a hernia:** if the swelling changes size when the tummy or scrotum is pressed, an inguinal hernia is more likely.
- **Ultrasound scan:** the most common test to confirm a hydrocele and check the testicle underneath; CT is occasionally used.

**What else it can be.** An epididymal cyst, a hernia, a varicocele, epididymitis, torsion or a testicular tumour. MedlinePlus advises having a hydrocele assessed so that other causes of a lump can be ruled out.

## Conventional medical treatment

- **Watchful waiting:** MedlinePlus explains that hydroceles are usually harmless and treated only if they cause discomfort or infection. In babies, simple hydroceles often go away without surgery.
- **Surgery (hydrocelectomy):** offered for hydroceles that last, are large or cause discomfort, and promptly for those linked to a hernia. healthdirect Australia describes an operation through a small cut in the scrotum, usually under general anaesthetic, in which the fluid is drained and the sac removed or stitched to stop it coming back. Most people go home the same or next day.
- **Needle drainage:** possible, but MedlinePlus and healthdirect Australia note the fluid usually returns.

Cleveland Clinic states there are no medicines that shrink a hydrocele. MedlinePlus describes surgery in adults as a straightforward procedure with very good results, though a hydrocele can come back. Possible complications of surgery include bleeding, infection, ongoing swelling, chronic pain and, rarely, damage to the testicle.

## Lifestyle and prevention

- Hydroceles in babies cannot be prevented.
- Cleveland Clinic suggests wearing a protective cup for sport to lower the risk of injury in older children and adults.
- Use condoms and get urinary symptoms treated early to lower the risk of infections that can cause swelling.
- Supportive underwear can ease the heaviness of a large hydrocele while you wait for assessment or surgery.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations chosen according to a person's symptoms, and practitioners have traditionally offered remedies for fluid swellings.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition. There is no reliable evidence that it reduces a hydrocele; many hydroceles in babies go away by themselves, which can make any remedy seem to work.

!> Homoeopathy is not a substitute for a medical examination of scrotal swelling, which is needed to rule out a hernia, infection, torsion or a tumour.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally explains swelling of the scrotum as an imbalance of the doshas, and traditional care uses diet, routine and plant-based preparations.

S> NCCIH reports that few well-designed clinical trials support Ayurvedic approaches. There are no good-quality trials showing that Ayurvedic preparations reduce a hydrocele.

!> Ayurvedic care is not a substitute for medical assessment of scrotal swelling. NCCIH warns that some Ayurvedic preparations may contain toxic amounts of lead, mercury or arsenic; products should never be given to babies without a doctor's advice.

## Herbal medicine: traditional use and evidence

T> Herbal compresses and pastes have traditionally been applied to swellings in many cultures.

S> No herb or supplement has been shown to reduce a hydrocele.

!> Herbal products are not a substitute for medical care. The NHS advises that herbal medicines are not recommended for children and should be avoided in pregnancy and breastfeeding, with kidney or liver problems, or with certain medicines such as warfarin, antidepressants, statins and metformin.

## When to see a doctor

- **Routine visit:** any new, painless swelling of the scrotum, in a child or an adult, so the cause can be confirmed.
- **Specialist:** a paediatric surgeon or urologist if a baby's hydrocele has not gone by around the first birthday, if it changes size (suggesting a hernia), or if an adult's hydrocele is large or bothersome.
- **Emergency:** scrotal or testicular pain with swelling, or a hard, red or painful groin or scrotal swelling in a baby. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is a hydrocele dangerous?

Usually not. Hydroceles are generally harmless, but a doctor should check any swelling, because other causes such as a hernia or tumour need different treatment.

### Will my baby's hydrocele go away?

Most hydroceles in babies go away by themselves, often within the first year. A doctor will check it at routine visits and refer your baby if it lasts, grows or changes size.

### Does a hydrocele affect fertility?

Cleveland Clinic notes that hydroceles usually do not affect fertility. A doctor can advise if you have concerns.

### Can a hydrocele be drained with a needle?

It can, but the fluid usually comes back. Surgery is the usual treatment for a hydrocele that needs treating.

### How long does recovery from surgery take?

Cleveland Clinic says most people resume normal activities within a few days, though full healing can take several weeks. healthdirect Australia advises avoiding strenuous exercise for about a week.

### Can a hydrocele come back after surgery?

It can, but this is uncommon. MedlinePlus describes the results of surgery as very good.

### Why does my child's swelling get bigger during the day?

This can happen with a communicating hydrocele, where fluid moves between the tummy and the scrotum. It may also suggest a hernia, so a doctor should check it.

### Can adults get a hydrocele after an injury or infection?

Yes. Injury or inflammation of the testicle or epididymis can cause fluid to build up. The underlying cause is treated first.`,
    references: refs(R.mpHyd, R.ccHyd, R.hdBenign, R.nhsEpi, R.ccOrch, R.nccihHom, R.nccihAyu, R.nhsHerb),
    related: ["testicular-lumps-and-swelling", "epididymitis", "orchitis", "undescended-testicle", "testicular-pain"],
  },
  // ---------------------------------------------------------------- testicular-torsion
  {
    slug: "testicular-torsion",
    summary:
      "Testicular torsion is when a testicle twists on its cord and its blood supply is cut off. It causes sudden, severe pain and is a surgical emergency: surgery within a few hours, ideally within six, gives the best chance of saving the testicle.",
    seoTitle: "Testicular torsion: symptoms and emergency care",
    seoDescription: "Testicular torsion is a twisted testicle and a surgical emergency. Learn the warning signs, why speed matters, what surgery involves and the outlook.",
    facts: `Also called: twisted testicle, torsion of the testis
Common signs: sudden severe pain in one testicle, swelling, nausea or vomiting, a testicle sitting higher than usual
Who: most common in teenagers, but can happen at any age, including newborns
Urgent: this is an emergency – call 112 (India), 000 (Australia) or your local emergency number, or go to an emergency department now`,
    body: `## Overview

**Testicular torsion** (also called a twisted testicle) happens when a testicle rotates and twists the **spermatic cord**, the cord in the scrotum that carries the testicle's blood vessels and the tube for sperm. The twist cuts off the testicle's blood supply. Without treatment, the testicle can be permanently damaged within hours.

healthdirect Australia describes torsion as an emergency that is most common in teenage males but can happen at any age. MedlinePlus notes it is more common in the first year of life and at the start of puberty, and can also occur in older men. It affects the male reproductive system and only people with testicles.

## Symptoms

E> Sudden, severe pain in a testicle is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now. Do not wait to see if the pain settles and do not drive yourself. The NHS suggests bringing any medicines you take.

[[find-help]]

healthdirect Australia and MedlinePlus list:

- **sudden, severe pain in one testicle**, sometimes with no obvious cause
- swelling and redness of one side of the scrotum
- nausea or vomiting
- pain in the lower tummy, groin or thigh
- one testicle sitting higher than usual, or at an unusual angle
- difficulty walking because of the pain

Pain may come on during sport, after an injury, or at rest. Children and teenagers sometimes describe only tummy pain, or are too embarrassed to mention the testicle, so parents and doctors should ask.

**Pain that goes away.** healthdirect Australia explains that a testicle can twist and then untwist by itself. If sudden pain eases, still see a doctor promptly, because it may happen again, and surgery can stop it.

## Causes

The testicle is normally held in place within the scrotum so it cannot rotate freely. MedlinePlus explains that some people are more likely to have torsion because of differences in the connective tissue inside the scrotum. Torsion can follow an injury that causes swelling, or heavy exercise, and often happens with no clear trigger. healthdirect Australia notes there is often no known cause.

## Risk factors

healthdirect Australia lists:

- going through puberty
- [undescended testicles](${MH}/undescended-testicle)
- a recent injury to the scrotum
- an anatomical difference in how the scrotum or testicle formed

MedlinePlus adds the first year of life as a time of higher risk. A previous episode of sudden pain that settled on its own may be a sign of intermittent twisting.

## Types and classification

- **Complete or partial torsion:** MedlinePlus explains that on a Doppler ultrasound, no blood flow suggests complete torsion, while reduced flow suggests a partial twist. Both need urgent assessment.
- **Intermittent torsion:** the testicle twists and untwists by itself, causing episodes of sudden pain that settle.
- **By age:** torsion in newborns and infants, and torsion in older children, teenagers and adults.

## Diagnosis

Diagnosis is based on the story of the pain and a gentle examination of the scrotum. MedlinePlus notes the affected testicle is often very tender, swollen and sitting higher than the other.

healthdirect Australia explains that tests are usually not needed when torsion is likely, because surgery should not be delayed. An ultrasound may be used if the cause of the pain is unclear. A **Doppler ultrasound** shows whether blood is flowing to the testicle.

**What else it can be.** Doctors consider [epididymitis](${MH}/epididymitis) and [orchitis](${MH}/orchitis), injury, an inguinal hernia and other causes of [testicular pain](${MH}/testicular-pain). MedlinePlus notes that epididymitis can look like torsion, which is why sudden pain is treated as torsion until proven otherwise.

## Conventional medical treatment

**Emergency surgery** is the treatment. healthdirect Australia explains that surgery is needed within a few hours, ideally within six hours of the pain starting. Under general anaesthetic, the surgeon untwists the testicle and stitches it inside the scrotum so it cannot twist again (an orchidopexy). The other testicle is often fixed at the same time, because it may also be at risk.

If the testicle has been without blood for too long and cannot be saved, it may need to be removed. MedlinePlus explains that the chance of removal rises if blood flow has been reduced for more than six hours, and that most of the testicle can be saved if surgery happens within six hours, although a testicle can occasionally lose function even after shorter torsion.

**Outlook and complications.** When found early and treated promptly, the testicle may keep working normally. Possible complications include:

- shrinking of the testicle, which can appear days to months after surgery (see [testicular atrophy](${MH}/testicular-atrophy))
- infection
- fertility problems
- changes in the appearance of the scrotum
- slower development during puberty

healthdirect Australia lists these complications, mainly when treatment is delayed. In the context of testicular cancer surgery, healthdirect Australia explains that losing one testicle usually does not affect fertility. A doctor can arrange follow-up tests if there are concerns.

## Lifestyle and prevention

healthdirect Australia explains that torsion usually cannot be prevented. Some steps can help:

- **Know the warning signs** and act fast. Teach boys and teenagers that sudden testicle pain means going to hospital straight away, even at night.
- **Protect against injury:** wear a protective cup or box for contact sport. MedlinePlus advises avoiding injury to the scrotum.
- **Undescended testicles:** surgery to bring them down may reduce the future risk of torsion.
- **After an episode that settled:** see a doctor about surgery to stop it happening again.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations chosen according to a person's symptoms, including types of pain.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition. No remedy can untwist a testicle or restore its blood supply.

!> Homoeopathy has no role in the emergency care of torsion and is not a substitute for surgery. Any time spent on remedies reduces the chance of saving the testicle. NCCIH notes that harm has been linked to people using homoeopathy in place of effective conventional treatment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda describes sudden pain and swelling in terms of imbalanced doshas, with care traditionally focused on diet, rest and plant-based preparations.

S> NCCIH reports that few well-designed clinical trials support Ayurvedic approaches, and none for torsion.

!> Ayurvedic care has no role in the emergency treatment of torsion and is not a substitute for surgery. NCCIH advises not to use Ayurveda as a reason to delay seeing a doctor.

## Herbal medicine: traditional use and evidence

T> Herbal pain-relieving oils and compresses are traditionally used for pain in many cultures.

S> No herb or supplement can relieve torsion.

!> Herbal products are not a substitute for emergency surgery. After surgery, tell your doctor or pharmacist about any herbal medicines you use: the NHS advises checking with a pharmacist before taking a herbal medicine alongside other medicines, and NCCIH notes some supplements can increase bleeding risk around surgery.

## When to see a doctor

E> Torsion is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now if you or your child have sudden or severe testicle pain, testicle pain with feeling sick or vomiting, or sudden tummy or groin pain with a swollen or tender testicle.

[[find-help]]

- **Do not wait** to see if the pain settles. The NHS advises going to an emergency department for testicle pain that has lasted more than an hour or continues when resting.
- **If the pain went away by itself:** see a doctor promptly, as the testicle may twist again.
- **After surgery:** go to follow-up appointments, and see a doctor if the testicle seems smaller, or if you have fever, increasing pain or redness.

## Frequently asked questions

### How quickly does torsion need treatment?

healthdirect Australia advises that surgery is needed within a few hours, ideally within six hours of the pain starting. The sooner the blood supply is restored, the better the chance of saving the testicle.

### What does the operation involve?

healthdirect Australia explains that the operation is done under general anaesthetic. The surgeon untwists the testicle and stitches it inside the scrotum so it cannot twist again. The other testicle may be stitched in place too.

### Should I go to my family doctor or the hospital?

Go straight to an emergency department, or call 112 in India, 000 in Australia, or your local emergency number. MedlinePlus advises an emergency department rather than an urgent-care clinic, because surgery may be needed right away.

### Will both testicles be operated on?

Often, yes. Surgeons usually stitch the other testicle in place at the same time, because it may also be at risk of twisting in future.

### Will I still be able to have children?

Most people who keep one healthy testicle can still father children, because one testicle usually makes enough sperm. healthdirect Australia lists fertility problems among possible complications, so ask your doctor about follow-up if you are concerned.

### What if the testicle has to be removed?

If the testicle cannot be saved, it is removed, because a testicle without blood supply can lead to severe infection (MedlinePlus). A doctor can talk with you about follow-up, including whether a prosthetic (artificial) testicle might be an option.

### Could it be epididymitis instead?

It could, but MedlinePlus notes that epididymitis can look like torsion. Because torsion needs surgery within hours, doctors treat sudden testicle pain as torsion until it has been ruled out. Never assume it is an infection and wait.

### Can torsion be prevented?

Usually not. Knowing the warning signs and getting to hospital quickly is the best protection. Surgery after an episode that settled by itself can stop it happening again.`,
    references: refs(R.hdTorsion, R.mpTorsion, R.nhsPain, R.hdUdt, R.mpEpi, R.hdTc, R.nccihHom, R.nccihAyu, R.nhsHerb, R.nccihSupp),
    related: ["testicular-pain", "epididymitis", "undescended-testicle", "testicular-atrophy", "orchitis"],
  },
  // ---------------------------------------------------------------- undescended-testicle
  {
    slug: "undescended-testicle",
    summary:
      "An undescended testicle (cryptorchidism) is a testicle that has not moved down into the scrotum by birth. It is common, especially in premature babies, and often comes down by itself within a few months; if not, a small operation usually in the first two years is the standard treatment.",
    seoTitle: "Undescended testicle (cryptorchidism) in babies and boys",
    seoDescription: "What an undescended testicle is, who is affected, when it comes down by itself, why surgery is advised early, and later fertility and cancer considerations.",
    facts: `Also called: cryptorchidism, undescended testis
Common signs: an empty or small scrotum on one or both sides
How common: about 3% of babies at birth, and up to 30% of premature babies (Cleveland Clinic)
See a doctor: if a testicle has not come down by about 3–6 months of age, or if a testicle that was down moves up`,
    body: `## Overview

An **undescended testicle**, medically **cryptorchidism**, is a testicle that has not moved down into the scrotum before birth. Testicles form inside the tummy during pregnancy and normally move down into the scrotum before birth. Sometimes one or both stay higher, in the tummy or the groin.

The American Urological Association describes it as the most common genital condition identified at birth. Cleveland Clinic states that about 3% of babies have an undescended testicle at birth, and up to 30% of premature babies. The NHS explains that in many babies the testicle comes down by itself within the first few months. It affects the male reproductive system, and is usually found in babies; it is rare in adults.

## Symptoms

Usually there are no symptoms other than an empty scrotum. healthdirect Australia lists:

- a scrotum that looks empty or smaller on one or both sides
- being unable to feel one or both testicles in the scrotum
- sometimes a lump in the groin, where the testicle has stopped

An undescended testicle is not painful in itself.

!> Sudden pain or swelling in the groin, scrotum or lower tummy in a boy with an undescended testicle may be testicular torsion, an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

## Causes

The NHS and Cleveland Clinic explain that the cause is often not known. Cleveland Clinic notes that low testosterone during development in the womb may play a part in some babies. Rarely, another underlying condition is the cause (NHS).

## Risk factors

The NHS and healthdirect Australia list:

- premature birth (before 37 weeks)
- low birth weight
- a family history of undescended testicles
- smoking during pregnancy (healthdirect Australia notes that avoiding smoking can lower the risk)

## Types and classification

healthdirect Australia and MedlinePlus describe:

- **Undescended testicle:** has not come down into the scrotum by birth. It may be one-sided or on both sides, and may be felt in the groin (palpable) or not felt at all (non-palpable).
- **Retractile testicle:** a normal testicle that moves up into the groin, often when the child is cold or upset, and comes back down when warm or relaxed. A doctor can usually ease it back into the scrotum. MedlinePlus notes it usually settles at puberty and surgery is not needed, though doctors may check it over time.
- **Acquired (ascending) testicle:** a testicle that was in the scrotum at birth but moves up into the groin later in childhood, before puberty.
- **Absent testicle:** occasionally no testicle is found, even at surgery, which may be due to a problem during development.

## Diagnosis

An undescended testicle is usually found at the newborn check in the first few days after birth, by gentle examination (NHS). Health visitors and family doctors check again at routine reviews.

- healthdirect Australia notes that if a testicle cannot be felt, an ultrasound may be used to look for it, and doctors also check for an inguinal hernia or a retractile testicle.
- The child is referred to a paediatric surgeon or paediatric urologist for assessment.

**When referral happens.** The NHS says a child is usually referred to a specialist if one testicle has not come down by four to five months, and sooner, after about eight weeks, if both are affected. healthdirect Australia notes that testicles that have not come down by three to six months are unlikely to do so on their own.

## Conventional medical treatment

The standard treatment is surgery called **orchidopexy** (also spelled orchiopexy), which moves the testicle into the scrotum and fixes it there. The American Urological Association describes it as the standard of care.

- **Timing:** sources differ slightly. The NHS says surgery is usually done at about one year old; healthdirect Australia says from six months of age and before two years; Cleveland Clinic gives 12 to 24 months.
- **Success:** Cleveland Clinic describes surgery as highly successful, about 98% effective. The NHS describes it as safe and effective.
- **Hormone treatment:** has been tried in the past, but the American Urological Association notes it has fewer advocates than surgery.
- **In older children or adults:** MedlinePlus notes a testicle found undescended later in life may need removal, because it is unlikely to work well and may carry a cancer risk.

**Long-term considerations.** healthdirect Australia explains that, if untreated, undescended testicles can lead to reduced fertility, testicular torsion, a higher risk of [testicular cancer](${MH}/testicular-cancer) and inguinal hernia. The American Urological Association notes that surgery reduces, but does not remove, these long-term risks. MedlinePlus advises regular testicle checks after treatment.

## Lifestyle and prevention

- Most risk factors cannot be changed, but healthdirect Australia notes that not smoking during pregnancy can lower the risk.
- Go to routine baby checks, where the testicles are examined.
- After surgery, and as boys grow up, teach them to check their testicles monthly from around age 15, as healthdirect Australia advises for all males.
- Men who had undescended testicles should know they have a higher risk of testicular cancer and see a doctor promptly about any lump.

## Homoeopathy: traditional use and evidence

T> Some homoeopathic practitioners offer remedies for children with undescended testicles, chosen according to the child's overall symptoms.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition. There is no reliable evidence that it helps a testicle come down; many testicles come down naturally in the first months, which can make a remedy seem to work.

!> Homoeopathy is not a substitute for specialist assessment and timely surgery. Delaying surgery beyond the recommended age may affect later fertility.

## Ayurveda: traditional understanding and evidence

T> Ayurveda views a child's development in terms of balance of the doshas and nourishment, and traditional care emphasises diet and routine.

S> NCCIH reports that few well-designed clinical trials support Ayurvedic approaches, and none show that they help an undescended testicle come down.

!> Ayurvedic care is not a substitute for medical assessment and surgery when needed. NCCIH warns that some Ayurvedic preparations may contain toxic amounts of lead, mercury or arsenic, which is a particular danger for babies and young children. Do not give any product to a baby without a doctor's advice.

## Herbal medicine: traditional use and evidence

T> Herbal tonics have traditionally been given to children in many cultures to support growth.

S> No herb or supplement has been shown to make an undescended testicle come down.

!> Herbal products are not a substitute for medical care, and the NHS advises that herbal medicines are not recommended for children. NCCIH notes many supplements have not been tested in children. Speak with your child's doctor before giving any product.

## When to see a doctor

- **Routine:** at baby checks, mention if you cannot see or feel one or both testicles in the scrotum.
- **Specialist:** if a testicle has not come down by about three to six months, your child should be referred to a paediatric surgeon or urologist.
- **Later in childhood:** see a doctor if a testicle that was previously in the scrotum now seems to have moved up.
- **Emergency:** sudden pain or swelling in the groin, scrotum or lower tummy. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Will my baby's testicle come down by itself?

Often, yes. The NHS says it often happens within the first 12 weeks after birth. If it has not come down by three to six months, it is unlikely to do so and a specialist referral is advised.

### Why is surgery recommended so early?

Surgery in early childhood, before about two years, aims to protect the testicle's future function and allow it to be examined easily later. The American Urological Association notes surgery reduces, but does not remove, long-term risks.

### Is the operation safe?

The NHS describes orchidopexy as safe and effective, and Cleveland Clinic reports success in about 98% of cases. Your child's surgeon will explain the risks and recovery.

### Will my son be able to have children?

Untreated undescended testicles can reduce fertility later in life. MedlinePlus explains that bringing the testicle into the scrotum can improve sperm production and fertility, so timely treatment matters. A doctor can advise on your son's situation.

### Does an undescended testicle cause cancer?

It does not cause cancer directly, but it raises the risk of testicular cancer later in life, even after surgery. MedlinePlus notes the other testicle also has a higher risk. Regular self-checks help find any problem early.

### What is a retractile testicle?

It is a normal testicle that moves up into the groin, often when a child is cold or upset, and comes back down when warm or calm. It usually does not need surgery, but a doctor may check it over time.

### Can an undescended testicle cause pain?

It is not painful by itself, but it raises the risk of torsion. Sudden pain in the groin or tummy in a boy with an undescended testicle needs emergency care.

### Can adults have an undescended testicle?

It is rare, but it can happen if it was never treated. An adult with an undescended testicle should see a urologist, because the testicle may need surgery or removal.`,
    references: refs(R.nhsUdt, R.hdUdt, R.ccUdt, R.auaUdt, R.mpUdt, R.hdTc, R.nccihHom, R.nccihAyu, R.nccihSupp, R.nhsHerb),
    related: ["testicular-torsion", "testicular-cancer", "male-infertility", "hydrocele", "testicular-lumps-and-swelling"],
  },
  // ---------------------------------------------------------------- testicular-atrophy
  {
    slug: "testicular-atrophy",
    summary:
      "Testicular atrophy means a testicle has become smaller and may work less well. It can follow torsion, mumps orchitis or injury, and can be caused by anabolic steroids, hormone problems, a varicocele and some medical treatments. A doctor can find the cause.",
    seoTitle: "Testicular atrophy (shrinking testicle): causes and care",
    seoDescription: "What testicular atrophy is, common causes such as orchitis, torsion and anabolic steroids, symptoms, hormone tests, treatment and when to see a doctor.",
    facts: `Also called: shrinking testicle, small testicles
Common signs: one or both testicles getting smaller or softer; sometimes low sex drive or erection problems
Common causes: mumps orchitis, torsion, injury, anabolic steroids, hormone problems, varicocele
See a doctor: for any change in testicle size, or if you are worried about fertility or hormones`,
    body: `## Overview

**Testicular atrophy** means a testicle has shrunk and may make less sperm or testosterone. It can affect one or both testicles. The testicles are part of the male reproductive system and also of the hormone (endocrine) system: they make sperm and most of the body's testosterone, under the control of hormones from the pituitary gland in the brain.

Atrophy is a sign rather than a disease in itself. Cleveland Clinic lists shrinking testicles among the symptoms that strongly suggest low testosterone (male hypogonadism). It can happen at any age after puberty and only affects people with testicles. Slight differences in size between the two testicles are normal; atrophy means a noticeable change.

## Symptoms

People may notice:

- one or both testicles becoming smaller
- a testicle feeling softer than before
- in teenagers, one testicle growing more slowly than the other (healthdirect Australia, about varicocele)

If testosterone levels fall, Cleveland Clinic describes other symptoms:

- lower sex drive, fewer morning erections and difficulty getting or keeping an erection
- loss of underarm and pubic hair, and hot flushes
- low mood, poor concentration, less muscle strength and more body fat
- enlarged breast tissue (gynaecomastia)
- a low or zero sperm count

!> Sudden pain and swelling of a testicle, followed later by shrinking, may mean torsion occurred. Sudden, severe testicle pain is an emergency: call 112 in India, 000 in Australia, or your local emergency number.

## Causes

**Damage to the testicle:**

- **Torsion:** MedlinePlus explains that if the blood supply was cut off for a long time, the testicle can shrink days to months after treatment.
- **Orchitis:** MedlinePlus notes shrinking occurs mainly in boys and men who had mumps orchitis.
- **Injury, infection, chemotherapy or radiotherapy:** listed by Cleveland Clinic as acquired causes of testicle-related (primary) hypogonadism.
- **Varicocele:** healthdirect Australia notes that in teenagers, one testicle may grow more slowly, and that a varicocele can reduce testosterone production.

**Hormonal causes:**

- **Anabolic steroids:** healthdirect Australia and the NHS list shrinking testicles and reduced sperm production among the effects of anabolic steroids. Steroids suppress the brain's signals to the testicles.
- **Pituitary or hypothalamus problems:** Cleveland Clinic lists high prolactin, pituitary problems, opioid medicines and some other medicines, liver cirrhosis, kidney failure, iron overload and alcohol use disorder among causes of low testosterone.

**Present from birth:** conditions such as Klinefelter syndrome and [undescended testicles](${MH}/undescended-testicle) can cause small testicles (Cleveland Clinic).

## Risk factors

- use of anabolic steroids
- not being vaccinated against mumps
- a past torsion, scrotal injury or testicle infection
- a varicocele
- heavy alcohol use and liver disease
- cancer treatment affecting the testicles
- obesity and diabetes, which Cleveland Clinic links with most cases of low testosterone in men with symptoms

## Types and classification

- **One-sided or both sides:** one-sided atrophy usually follows a local problem (torsion, orchitis, varicocele). Both sides are more often affected with hormonal causes or steroid use.
- **Primary (testicular):** the testicle itself is damaged.
- **Secondary (hormonal):** the testicle is healthy, but signals from the brain are reduced, for example by anabolic steroids or pituitary problems.
- **Present from birth or acquired:** small testicles from birth, or shrinking that develops later.

## Diagnosis

A doctor will ask about past pain, injury, mumps, infections, medicines, steroid or supplement use, alcohol and fertility, and will examine both testicles and check for signs of low testosterone.

Tests may include:

- **Blood tests:** Cleveland Clinic describes measuring total testosterone, usually on two morning samples, and luteinising hormone (LH), which shows whether the pituitary is involved, as well as prolactin.
- **Ultrasound scan** of the scrotum, to look at the testicles and check for a varicocele or a lump.
- **Semen analysis**, if fertility is a concern.
- **Other tests** depending on the likely cause, such as genetic tests or tests of liver or pituitary function.

**What else it can be.** A testicle can seem smaller when the other is swollen. A hard or changing testicle should be checked to rule out a tumour.

## Conventional medical treatment

Treatment aims at the cause and its effects:

- **Stopping anabolic steroids:** with medical support; recovery can take a long time, and a doctor can monitor hormones and fertility. Do not stop any prescribed medicine without talking to your doctor first.
- **Treating a varicocele:** surgery or embolisation may be considered, particularly in teenagers with a smaller testicle or men with fertility concerns.
- **Hormone treatment:** if testosterone is low, Cleveland Clinic describes options including medicines that stimulate the body's own testosterone production and testosterone therapy. The right choice depends on whether you want children, so discuss fertility plans first (see [low testosterone](/sexual-health/hormonal-health/low-testosterone)).
- **Fertility care:** a fertility specialist can advise, including on sperm storage before cancer treatment (see [male infertility](/sexual-health/fertility-infertility/male-infertility)).
- **Managing health conditions:** weight, diabetes, alcohol use and liver health.

## Lifestyle and prevention

- **Avoid anabolic steroids.**
- **Mumps vaccination:** the MMR vaccine protects against mumps, a cause of orchitis.
- **Act fast on sudden testicle pain** to give a twisted testicle the best chance of survival.
- **Protect the testicles** with a cup during contact sport.
- **Limit alcohol**, keep a healthy weight and stay active.
- **Check your testicles** regularly so you notice changes early.

## Homoeopathy: traditional use and evidence

T> Homoeopathic practitioners have traditionally offered remedies for "weakness" of the reproductive organs, chosen according to the person's overall symptoms.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition. There is no reliable evidence that it restores testicle size, testosterone or sperm production.

!> Homoeopathy is not a substitute for medical assessment of a shrinking testicle. NCCIH notes that some products labelled homoeopathic contain substantial amounts of active ingredients that can cause side effects or interactions.

## Ayurveda: traditional understanding and evidence

T> Ayurveda describes reproductive vitality in terms of the balance of the doshas and the body's tissues, and has a long tradition of rejuvenating preparations.

S> NCCIH reports that few well-designed clinical trials support Ayurvedic approaches. There is no reliable evidence that Ayurvedic preparations reverse testicular atrophy.

!> Ayurvedic care is not a substitute for medical assessment and treatment. NCCIH warns that some Ayurvedic preparations may contain toxic amounts of lead, mercury or arsenic, which can harm health and fertility. In India, the law restricts the advertising of remedies for sexual disorders and infertility.

## Herbal medicine: traditional use and evidence

T> Many herbs are traditionally promoted as "male tonics" for strength and vitality.

S> No herb or supplement has been shown in good-quality studies to reverse testicular atrophy.

!> Herbal products are not a substitute for medical care. Products marketed for sexual enhancement or bodybuilding may contain hidden prescription drugs or unlisted ingredients, according to NCCIH, and the US FDA lists many such products. Ask your doctor or pharmacist before using any supplement.

## When to see a doctor

- **Routine visit:** any noticeable change in the size or feel of a testicle, or symptoms of low testosterone.
- **Specialist:** a urologist, endocrinologist (hormone specialist) or fertility specialist if tests show low hormones or sperm, or if you are trying for a baby.
- **Before stopping steroids or hormones:** talk to a doctor about how to stop safely and what to expect.
- **Emergency:** sudden, severe testicle pain. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is it normal for one testicle to be smaller?

A slight difference in size is common and normal. A testicle that is getting smaller, or is clearly different from before, should be checked.

### Can anabolic steroids shrink the testicles?

Yes. healthdirect Australia and the NHS list shrinking testicles and reduced sperm production among the effects of anabolic steroids. They reduce the brain's signals to the testicles.

### Will my testicles grow back if I stop steroids?

Recovery after stopping varies from person to person and can take a long time. A doctor can check your hormones and fertility and advise on what to expect.

### Can mumps cause testicular atrophy?

Yes. MedlinePlus notes that shrinking of the testicle occurs mainly after mumps orchitis. The MMR vaccine helps prevent mumps.

### Does a smaller testicle mean I am infertile?

Not necessarily. If one testicle is healthy, it often makes enough sperm. A semen test can show whether fertility is affected.

### Will testosterone treatment make my testicles bigger?

Testosterone treatment aims to relieve the symptoms of low testosterone. If you want children, discuss fertility with your doctor before starting any hormone treatment; Cleveland Clinic notes that other treatments are available for men who want to have children.

### Can a varicocele cause a testicle to shrink?

Yes. healthdirect Australia notes that in teenagers a varicocele can make one testicle grow more slowly. Treatment may be considered for this reason.

### Is testicular atrophy a sign of cancer?

Atrophy itself is not usually a sign of cancer. However, any hard lump or change in the shape of a testicle should be checked promptly.`,
    references: refs(R.ccLowT, R.hdAas, R.nhsAas, R.mpOrch, R.mpTorsion, R.hdVar, R.nccihHom, R.nccihAyu, R.nccihSupp, R.fda),
    related: ["low-testosterone", "orchitis", "testicular-torsion", "varicocele", "male-infertility"],
  },
];
