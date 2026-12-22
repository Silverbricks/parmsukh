import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Batch: vaginal and cervical infections and inflammation, vaginal discharge, pelvic inflammatory disease.
// These are infection pages: conventional diagnosis and treatment come first, and every traditional-medicine section
// says in a !> box that the approach cannot treat the infection or take the place of medical treatment.

const NCCIH_HOMEOPATHY = "Homeopathy: what you need to know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/homeopathy";
const NCCIH_AYURVEDA = "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth";
const NCCIH_PROBIOTICS = "Probiotics: usefulness and safety – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/probiotics-what-you-need-to-know";
const NCCIH_TEA_TREE = "Tea tree oil: usefulness and safety – National Center for Complementary and Integrative Health (NIH), 2025. https://www.nccih.nih.gov/health/tea-tree-oil";
const CDC_DISCHARGE = "Diseases characterized by vulvovaginal itching, burning, irritation, odor or discharge – CDC Sexually Transmitted Infections Treatment Guidelines, 2021. https://www.cdc.gov/std/treatment-guidelines/vaginal-discharge.htm";
const CDC_BV = "Bacterial vaginosis – CDC Sexually Transmitted Infections Treatment Guidelines, 2021. https://www.cdc.gov/std/treatment-guidelines/bv.htm";
const CDC_BV_ABOUT = "About bacterial vaginosis (BV) – Centers for Disease Control and Prevention, 2023. https://www.cdc.gov/bacterial-vaginosis/about/index.html";
const CDC_VVC = "Vulvovaginal candidiasis (VVC) – CDC Sexually Transmitted Infections Treatment Guidelines, 2021. https://www.cdc.gov/std/treatment-guidelines/candidiasis.htm";
const CDC_CERVICITIS = "Urethritis and cervicitis – CDC Sexually Transmitted Infections Treatment Guidelines, 2021. https://www.cdc.gov/std/treatment-guidelines/urethritis-and-cervicitis.htm";
const CDC_PID = "Pelvic inflammatory disease (PID) – CDC Sexually Transmitted Infections Treatment Guidelines, 2021. https://www.cdc.gov/std/treatment-guidelines/pid.htm";
const CDC_PID_ABOUT = "About pelvic inflammatory disease (PID) – Centers for Disease Control and Prevention, 2023. https://www.cdc.gov/pid/about/index.html";
const AU_DISCHARGE = "Vaginal discharge – Australian STI Management Guidelines for Use in Primary Care (ASHM), 2026. https://sti.guidelines.org.au/syndromes/vaginal-discharge/";
const AU_BV = "Bacterial vaginosis – Australian STI Management Guidelines for Use in Primary Care (ASHM), 2026. https://sti.guidelines.org.au/sexually-transmissible-infections/bacterial-vaginosis/";
const AU_CANDIDA = "Candidiasis – Australian STI Management Guidelines for Use in Primary Care (ASHM), 2026. https://sti.guidelines.org.au/sexually-transmissible-infections/candidiasis/";
const AU_CERVICITIS = "Cervicitis – Australian STI Management Guidelines for Use in Primary Care (ASHM), 2026. https://sti.guidelines.org.au/syndromes/cervicitis/";
const AU_PID = "Pelvic inflammatory disease (PID) – Australian STI Management Guidelines for Use in Primary Care (ASHM), 2026. https://sti.guidelines.org.au/syndromes/pelvic-inflammatory-disease/";
const WHO_BV = "Bacterial vaginosis: fact sheet – World Health Organization, 2025. https://www.who.int/news-room/fact-sheets/detail/bacterial-vaginosis";
const WHO_TV = "Trichomoniasis: fact sheet – World Health Organization, 2025. https://www.who.int/news-room/fact-sheets/detail/trichomoniasis";
const WHO_SYNDROMIC = "Guidelines for the management of symptomatic sexually transmitted infections – World Health Organization, 2021. https://www.who.int/publications/i/item/9789240024168";
const NHS_BV = "Bacterial vaginosis – NHS (UK), 2026. https://www.nhs.uk/conditions/bacterial-vaginosis/";
const NHS_THRUSH = "Thrush in men and women – NHS (UK), 2023. https://www.nhs.uk/conditions/thrush-in-men-and-women/";
const NHS_DISCHARGE = "Vaginal discharge – NHS (UK), 2024. https://www.nhs.uk/symptoms/vaginal-discharge/";
const NHS_PID = "Pelvic inflammatory disease – NHS (UK), 2025. https://www.nhs.uk/conditions/pelvic-inflammatory-disease-pid/";
const HD_THRUSH = "Vaginal thrush – healthdirect Australia, 2025. https://www.healthdirect.gov.au/vaginal-thrush";
const HD_PID = "Pelvic inflammatory disease (PID) – healthdirect Australia, 2025. https://www.healthdirect.gov.au/pelvic-inflammatory-disease";
const BASHH_PID = "Pelvic inflammatory disease: patient information – British Association for Sexual Health and HIV (BASHH), 2021. https://www.bashh.org/resources/10/pelvic_inflammatory_disease/plain";
const MEDLINE_VAGINITIS = "Vaginitis (vulvovaginitis) – MedlinePlus, US National Library of Medicine, 2024. https://medlineplus.gov/vaginitis.html";
const MEDLINE_CERVICITIS = "Cervicitis – MedlinePlus Medical Encyclopedia, US National Library of Medicine, 2026. https://medlineplus.gov/ency/article/001495.htm";
const COCHRANE_VVC_PROBIOTICS = "Probiotics for vulvovaginal candidiasis in non-pregnant women – Cochrane review, 2017. https://www.cochrane.org/evidence/CD010496_probiotics-vulvovaginal-candidiasis-non-pregnant-women";
const refs = (...lines: string[]) => lines.join("\n");

const EMERGENCY_NUMBERS = "Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.";

export const SH_WOMEN_INFECTIONS: ShSeedArticle[] = [
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "vaginitis",
    summary: "Vaginitis means inflammation of the vagina, often with itching, soreness, odour or a change in discharge. The most common causes are bacterial vaginosis, thrush and trichomoniasis; irritants and low oestrogen can also cause it. Each cause needs a different treatment, so testing matters.",
    seoTitle: "Vaginitis: causes, symptoms, tests and treatment",
    seoDescription: "What vaginitis is, common causes such as bacterial vaginosis, thrush, trichomoniasis and irritants, how it is tested and treated, and when to get help.",
    facts: `Common signs: itching, soreness, burning, a change in vaginal discharge or odour
Main causes: bacterial vaginosis, thrush (candida), trichomoniasis, irritants, low oestrogen
See a doctor: for new or changed symptoms, or if self-treatment has not worked
Urgent: discharge with pelvic pain, fever, or pain during pregnancy`,
    body: `## Overview

**Medical name:** vaginitis or vulvovaginitis. **Common names:** vaginal inflammation, vaginal infection.

Vaginitis is inflammation (irritation and swelling) of the vagina. When the vulva (the external genital skin) is also affected, doctors call it vulvovaginitis. It belongs to the female reproductive system and can affect anyone with a vagina, at any age, though the causes differ between children, people of reproductive age and people after menopause.

MedlinePlus explains that vaginitis usually happens when the normal balance of bacteria or yeast in the vagina changes. A healthy vagina has a natural mix of microbes, mostly protective lactobacilli, and a slightly acidic environment. When that balance is upset, symptoms can follow.

Vaginitis is not one illness but a description. The US Centers for Disease Control and Prevention (CDC) names three infections as the most common causes: [bacterial vaginosis](/sexual-health/womens-health/bacterial-vaginosis), [trichomoniasis](/sexual-health/sti-genital-infections/trichomoniasis) and [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis) (vulvovaginal candidiasis).

i> Vaginitis is very common and treatable. Because the causes look alike but need different medicines, a proper check is better than guessing.

## Symptoms

Common symptoms include:

- itching, burning or soreness of the vagina or vulva;
- a change in the colour, amount, texture or smell of discharge;
- pain or stinging when passing urine;
- pain or discomfort during sex;
- redness or swelling of the vulva.

Symptoms depend on the cause. MedlinePlus describes bacterial vaginosis as often causing a thin white or grey discharge with a fishy smell, especially after sex; thrush as causing thick, white, "cottage cheese" discharge with itching and redness; and trichomoniasis as causing itching, burning, soreness and a grey-green discharge that may smell unpleasant. Bacterial vaginosis and trichomoniasis can also cause no symptoms at all.

Symptoms that need prompt attention include discharge with lower tummy or pelvic pain, fever, bleeding between periods or after sex, sores or blisters, or any new symptoms during pregnancy.

## Causes

### How it spreads

Some causes are passed on through sex and some are not:

- **Bacterial vaginosis:** an imbalance of vaginal bacteria. It is linked to sexual activity, new partners and douching, but it is not usually classed as a sexually transmitted infection (STI).
- **Thrush:** an overgrowth of candida, a yeast that normally lives in the body. It is not classed as an STI.
- **Trichomoniasis:** an STI caused by a tiny parasite. WHO describes it as the most common non-viral STI worldwide.
- **Irritation or allergy:** reactions to sprays, douches, spermicides, soaps, detergents or latex.
- **Hormonal change:** lower oestrogen during breastfeeding, after menopause or with some medicines can make the vaginal lining thinner and drier (see [genitourinary syndrome of menopause](/sexual-health/womens-health/genitourinary-syndrome-of-menopause)).
- **Other causes:** the Australian STI Management Guidelines also list a retained tampon or other foreign body, skin conditions such as lichen planus, and inflammatory forms of vaginitis.

The CDC notes that cervicitis (inflammation of the cervix, often from chlamydia or gonorrhoea) can also cause abnormal discharge.

## Risk factors

Things that make vaginitis more likely include:

- recent antibiotics (thrush);
- douching or washing inside the vagina, and perfumed products;
- a new sexual partner, several partners, or sex without condoms (bacterial vaginosis and trichomoniasis);
- pregnancy, poorly controlled diabetes or a weakened immune system (thrush);
- low oestrogen during breastfeeding or after menopause;
- a copper intrauterine device (IUD) for bacterial vaginosis, according to the CDC.

## Types and classification

Doctors usually group vaginitis by cause:

- **Infectious:** bacterial vaginosis, candidiasis (thrush) and trichomoniasis are the main three.
- **Irritant or allergic (contact) vaginitis.**
- **Atrophic vaginitis:** linked to low oestrogen.
- **Less common inflammatory types**, such as desquamative inflammatory vaginitis.

It can be **acute** (a single episode) or **recurrent** (coming back several times a year). More than one cause can be present at the same time.

## Diagnosis

### Testing

The CDC states that a history alone is not enough to diagnose the cause of vaginal symptoms: a careful history, an examination and laboratory tests are needed. A doctor or nurse may:

- ask about symptoms, periods, sexual partners, contraception, products used and recent medicines;
- look at the vulva and, with a speculum, the vagina and cervix;
- check the **vaginal pH** (acidity) with a test strip. The CDC notes a pH above 4.5 is common with bacterial vaginosis or trichomoniasis;
- look at a sample of discharge under a microscope, or send a swab to a laboratory;
- offer a **nucleic acid amplification test (NAAT)**, a sensitive DNA test, for trichomoniasis, chlamydia and gonorrhoea.

The CDC notes that microscopy can miss trichomoniasis and yeast, so a negative result does not always rule out infection. Self-collected vaginal swabs are often accepted.

**What else it can be:** cervicitis, [genital herpes](/sexual-health/sti-genital-infections/genital-herpes), [vulvar skin conditions](/sexual-health/womens-health/vulvar-skin-conditions) such as [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus), urinary tract infection, or normal discharge.

## Conventional medical treatment

Treatment depends on the cause:

- **Bacterial vaginosis:** antibiotics, as tablets or as a vaginal gel or cream.
- **Thrush:** antifungal medicines (azoles), as vaginal creams or pessaries or as tablets.
- **Trichomoniasis:** antibiotics, with treatment of sexual partners.
- **Irritant vaginitis:** stopping the product that caused it, and gentle skin care.
- **Atrophic vaginitis:** vaginal moisturisers or lubricants, and sometimes vaginal oestrogen prescribed by a doctor.

### Partner notification and testing

Partners of people with trichomoniasis (or with an STI found during testing) need testing and treatment, and sex should be avoided until both have finished treatment. Partner management for bacterial vaginosis and thrush is explained on those pages.

### Complications

Most vaginitis settles with the right treatment. The CDC and WHO link untreated bacterial vaginosis and trichomoniasis with a higher chance of catching other STIs, including HIV, and with problems in pregnancy. Persistent symptoms with no clear cause should be referred to a specialist.

## Lifestyle and prevention

- Wash the vulva gently with warm water and, if you wish, a mild unperfumed soap. Avoid douching and washing inside the vagina.
- Avoid perfumed soaps, bubble baths, vaginal deodorants and scented wipes.
- Wear breathable underwear and change out of damp clothes.
- Use condoms with new partners and get tested for STIs.
- If you have diabetes, keeping blood sugar in range lowers the chance of thrush.
- Do not self-treat repeatedly with pharmacy products without a diagnosis.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms. Some people use homoeopathic remedies for discharge, itching or recurrent vaginal symptoms.

S> The US National Center for Complementary and Integrative Health (NCCIH) states there is little evidence that homoeopathy is effective for any specific health condition, and that Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There are no good-quality trials showing it helps vaginitis.

!> It cannot treat bacterial vaginosis, thrush or trichomoniasis and is not a substitute for testing and medical treatment. Untreated infection can cause complications, especially in pregnancy.

## Ayurveda: traditional understanding and evidence

T> Ayurveda is a traditional Indian system of medicine that explains illness as an imbalance of the body's doshas. Traditional care for vaginal discharge and irritation includes diet, hygiene routines and plant-based preparations, sometimes applied locally.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations treat the causes of vaginitis.

!> These preparations cannot treat a vaginal infection and are not a substitute for medical diagnosis and treatment. Some Ayurvedic products have been found to contain lead, mercury or arsenic. Do not put any product into the vagina without medical advice, and tell your doctor about anything you use, especially in pregnancy or breastfeeding.

## Herbal medicine: traditional use and evidence

T> Many cultures have used herbal washes, plant oils and foods such as yoghurt or garlic for vaginal itching or odour.

S> WHO warns that vaginal cleansing, douching and intravaginal practices such as inserting herbs or other products can increase the risk of bacterial vaginosis. Plant oils can irritate sensitive skin, and NCCIH states that tea tree oil should never be swallowed.

!> Do not use herbal products to try to treat suspected vaginitis. They cannot treat the infection and are not a substitute for medical treatment, and some can make irritation worse.

## When to see a doctor

- **Routine appointment (within days):** symptoms for the first time; symptoms that keep coming back; symptoms that have not settled after pharmacy treatment; or if you are worried about an STI.
- **Specialist:** a gynaecologist or sexual health clinic for symptoms that persist or recur without a clear cause.
- **Urgent care (same day):** discharge with pelvic or lower tummy pain, fever, or bleeding between periods or after sex; any new symptoms during pregnancy.
- **Emergency:** severe pelvic pain, fainting or feeling very unwell. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is vaginitis a sexually transmitted infection?

Not always. Trichomoniasis is an STI, but thrush and irritant vaginitis are not, and bacterial vaginosis is linked to sex without usually being classed as an STI. A test is the only way to know which cause is involved.

### Can I tell the cause from the type of discharge?

Discharge can give clues, but the causes overlap and more than one can be present. The CDC advises that history alone is not enough and that tests are needed. Guessing can lead to the wrong treatment.

### Can I use a pharmacy thrush treatment?

If you have had thrush diagnosed before and recognise the same symptoms, many people use pharmacy treatments. If it is your first time, you are pregnant, or the symptoms are different or keep returning, see a doctor or nurse first.

### Does vaginitis mean I am not clean?

No. Vaginitis is not caused by poor hygiene. Over-washing, douching and perfumed products are more likely to upset the vaginal balance than help it.

### Should my partner be treated?

For trichomoniasis and other STIs, yes: partners need testing and treatment. For thrush, partners usually do not need treatment. Guidance on bacterial vaginosis has recently changed; see that page.

### Can vaginitis happen after menopause?

Yes. Lower oestrogen can make the vaginal lining thin and dry, causing soreness and discharge. This is treatable, so mention it to your doctor.

### Is vaginitis dangerous in pregnancy?

Some causes, such as bacterial vaginosis and trichomoniasis, are linked with pregnancy problems. If you are pregnant and notice a change in discharge, talk to your doctor or midwife promptly.

### Can I have sex while I have symptoms?

It is usually best to avoid sex until symptoms settle and any treatment is finished, particularly if an STI is possible. Some vaginal creams can weaken latex condoms, so check the product information.

### Can children get vaginitis?

Yes, children can have vaginal soreness, itching or discharge. The causes in children are often different from those in adults. A doctor should assess a child with vaginal symptoms rather than using adult treatments.`,
    references: refs(MEDLINE_VAGINITIS, CDC_DISCHARGE, AU_DISCHARGE, NHS_DISCHARGE, WHO_BV, WHO_TV, NCCIH_HOMEOPATHY, NCCIH_AYURVEDA, NCCIH_TEA_TREE),
    related: ["bacterial-vaginosis", "vulvovaginal-candidiasis", "trichomoniasis", "vaginal-discharge", "genitourinary-syndrome-of-menopause"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "vulvovaginal-candidiasis",
    summary: "Vaginal thrush is a common yeast infection that causes itching, soreness and a thick white discharge. It is not classed as a sexually transmitted infection and is treated with antifungal medicines. See a doctor the first time, in pregnancy, or if it keeps coming back.",
    seoTitle: "Vaginal thrush (candidiasis): symptoms and treatment",
    seoDescription: "Signs of vaginal thrush, what makes it more likely, how it is diagnosed and treated, recurrent thrush, pregnancy, and when to see a doctor.",
    facts: `Common signs: itching, soreness, thick white discharge that does not usually smell
How common: about 3 in 4 women have at least one episode (CDC)
Not an STI: but sex can sometimes trigger it
See a doctor: first episode, pregnancy, or four or more episodes a year`,
    body: `## Overview

**Medical name:** vulvovaginal candidiasis (VVC). **Common names:** vaginal thrush, vaginal yeast infection, thrush.

Vaginal thrush is an infection of the vagina and vulva with candida, a yeast (a type of fungus). Candida normally lives harmlessly on the skin, in the mouth, gut and vagina. Thrush happens when it overgrows and causes inflammation. It belongs to the female reproductive system and affects people with a vagina, most often between puberty and menopause. healthdirect Australia notes it is uncommon before puberty and after menopause.

The US Centers for Disease Control and Prevention (CDC) estimates that about 75% of women will have at least one episode of thrush, and 40 to 45% will have two or more.

i> Thrush is common, usually mild and treatable. It is not a sign of poor hygiene and is not classed as a sexually transmitted infection (STI).

## Symptoms

The NHS and healthdirect describe:

- itching and irritation of the vulva and vagina;
- a thick, white discharge, often compared to cottage cheese, that does not usually smell;
- soreness or stinging during sex or when passing urine;
- redness, swelling or small cracks in the vulval skin.

The CDC notes that none of these symptoms is specific to thrush; other conditions can feel the same. Some people carry candida without any symptoms, and that does not need treatment.

A strong fishy smell, a green, yellow or frothy discharge, pelvic pain, fever, sores or bleeding point to a different cause and need assessment.

## Causes

Thrush is caused by candida, most often *Candida albicans*. Other species, such as *Candida glabrata*, cause a minority of cases and can be harder to treat.

### How it spreads

Thrush is not classed as an STI. The NHS explains that sex can trigger it and it can occasionally be passed on during sex. It is not caught from toilet seats or towels.

Overgrowth is more likely when the balance of the vagina changes, for example:

- after antibiotics;
- with higher oestrogen levels, in pregnancy, or with menopausal hormone therapy;
- with poorly controlled diabetes;
- with a weakened immune system, for example from HIV, chemotherapy or corticosteroid medicines;
- with irritated or damaged skin.

## Risk factors

- Recent or frequent antibiotic use.
- Pregnancy.
- Diabetes, especially when blood sugar is high.
- A weakened immune system.
- Hormone therapy that raises oestrogen.
- Irritant products such as soaps, shower gels, douches and vaginal deodorants.

## Types and classification

The CDC divides thrush into:

- **Uncomplicated:** occasional, mild to moderate episodes, probably caused by *Candida albicans*, in people with a healthy immune system. This is the most common type.
- **Complicated:** severe or recurrent episodes, infection with non-albicans species, or thrush in people with diabetes, a weakened immune system or in pregnancy. The CDC estimates 10 to 20% of women have complicated thrush.

**Recurrent thrush** is defined differently by different guidelines: the CDC uses three or more symptomatic episodes in a year, while the Australian STI Management Guidelines and the NHS use four or more in 12 months. The CDC states that recurrent thrush affects fewer than 5% of women and that most have no clear underlying cause.

## Diagnosis

### Testing

Many people with typical symptoms and a past diagnosis recognise thrush. A doctor or nurse will usually:

- ask about symptoms, past episodes, medicines, diabetes and sexual health;
- examine the vulva and vagina;
- check the **vaginal pH**, which the CDC notes is usually normal (below 4.5) in thrush;
- look at discharge under a microscope, or send a swab for **culture** (growing the yeast in a laboratory).

The Australian guidelines advise a swab for microscopy and culture, with identification of the species, for recurrent thrush, and suggest considering diabetes or HIV if thrush is hard to control.

**What else it can be:** [bacterial vaginosis](/sexual-health/womens-health/bacterial-vaginosis), [trichomoniasis](/sexual-health/sti-genital-infections/trichomoniasis), [genital herpes](/sexual-health/sti-genital-infections/genital-herpes), dermatitis (skin irritation or allergy), and [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus) or other [vulvar skin conditions](/sexual-health/womens-health/vulvar-skin-conditions).

## Conventional medical treatment

Treatment uses **antifungal medicines**, mainly from the azole group:

- **vaginal creams or pessaries** (inserted into the vagina), with cream for the vulva if it is itchy;
- **oral antifungal tablets**, which are not used in pregnancy.

Many are available from pharmacies. The NHS advises seeing a pharmacist or doctor if you need treatment more than twice in six months. For **severe** thrush, a longer course may be needed. For **recurrent** thrush, doctors may confirm the diagnosis with a culture and then use a longer initial course followed by a maintenance course over several months. Non-albicans infections may need different medicines and specialist advice.

**Pregnancy:** the CDC recommends only vaginal (topical) azole treatment for seven days in pregnancy. See a doctor or midwife rather than self-treating.

Antifungal creams and pessaries can weaken latex condoms and diaphragms, so they may not protect against pregnancy or STIs during treatment.

### Partner notification and testing

The CDC and the Australian guidelines state that partners do not usually need treatment, and contact tracing is not recommended. A partner with a penis who has symptoms of balanitis (an inflamed, itchy glans) should see a doctor.

### Complications

Thrush is usually harmless, though uncomfortable. Scratching can damage the skin, and recurrent thrush can affect sleep, sex and wellbeing. Thrush that keeps returning, or does not respond, needs medical review.

## Lifestyle and prevention

The NHS and healthdirect suggest:

- washing with water and an emollient (a moisturising soap substitute) rather than soap, and drying gently;
- wearing cotton underwear and avoiding tight underwear or tights;
- avoiding soaps, shower gels, douches and deodorants on the vulva;
- avoiding sex while it is uncomfortable;
- using a new condom when switching between oral, anal and vaginal sex.

If you have diabetes, good blood sugar control helps. Not every episode can be prevented.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms. Some people use it for itching or recurrent thrush.

S> The CDC's 2021 guideline states that homoeopathic remedies lack substantial evidence for thrush. NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and that Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015.

!> It cannot treat a yeast infection and is not a substitute for antifungal treatment or medical assessment. Recurrent symptoms need testing, because another condition may be the cause.

## Ayurveda: traditional understanding and evidence

T> Ayurveda explains illness as an imbalance of the body's doshas. Traditional approaches to vaginal itching and white discharge include diet, hygiene routines and plant-based preparations, sometimes used as washes.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations treat thrush.

!> These preparations cannot treat a yeast infection and are not a substitute for medical treatment. Some Ayurvedic products have been found to contain lead, mercury or arsenic. Avoid putting products into the vagina, and tell your doctor about anything you use, especially in pregnancy.

## Herbal medicine: traditional use and evidence

T> People have long used yoghurt, garlic, tea tree oil and other plant products for thrush. Probiotics (live bacteria such as lactobacilli) are also popular.

S> A 2017 Cochrane review found that adding probiotics to antifungal treatment might help short-term recovery, but the evidence was low or very low quality and insufficient to recommend them. The CDC also says probiotics lack substantial evidence. NCCIH notes that tea tree oil can irritate skin and should never be swallowed.

!> Probiotics and plant products cannot treat thrush on their own and are not a substitute for antifungal treatment. Applying oils or foods to the vulva or inside the vagina can irritate sensitive skin.

## When to see a doctor

The NHS and healthdirect advise seeing a doctor if:

- it is the first time you have had these symptoms;
- you are under 16 or over 60;
- you are pregnant or breastfeeding;
- you have four or more episodes in a year;
- treatment has not worked;
- you have a weakened immune system;
- you have lower tummy pain, vulval pain or abnormal bleeding, or you are worried about an STI.

**Urgent care (same day):** symptoms with fever, pelvic pain or feeling unwell. **Specialist:** a gynaecologist or sexual health clinic for recurrent or hard-to-treat thrush. In an emergency, call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is thrush a sexually transmitted infection?

No. It is not classed as an STI, although sex can sometimes trigger it and it can occasionally pass between partners. People who have never had sex can get thrush.

### Why do I get thrush after antibiotics?

Antibiotics can reduce the protective bacteria in the vagina, which lets candida overgrow. If this happens often, talk to your doctor before your next course.

### Does my partner need treatment?

Usually not. Partners only need to see a doctor if they have symptoms themselves.

### Can I treat thrush myself?

If a doctor has diagnosed thrush before and the symptoms are the same, pharmacy treatment is often appropriate. See a doctor if it is your first time, you are pregnant, or it keeps coming back.

### What counts as recurrent thrush?

Guidelines differ slightly: three or more episodes in a year (CDC) or four or more in 12 months (Australian guidelines and NHS). Recurrent thrush needs a swab to confirm the diagnosis and a longer treatment plan.

### Is thrush in pregnancy harmful?

Thrush is more common in pregnancy. Treatment uses vaginal products rather than tablets, so see your doctor or midwife rather than buying an oral treatment.

### Could my diabetes be linked to thrush?

Yes. High blood sugar makes thrush more likely. Recurrent thrush can occasionally be a sign of undiagnosed diabetes, so a doctor may check.

### Do probiotics or yoghurt prevent thrush?

The evidence is weak and uncertain. They are not a replacement for antifungal treatment when you have symptoms.

### Can I have sex during treatment?

It may be uncomfortable, and creams can weaken latex condoms. Many people wait until symptoms settle and treatment is finished.

### Can thrush cause infertility?

None of the guidelines cited here lists infertility as a complication of thrush. It is an infection of the surface of the vagina and vulva, not of the womb or fallopian tubes.`,
    references: refs(CDC_VVC, AU_CANDIDA, NHS_THRUSH, HD_THRUSH, COCHRANE_VVC_PROBIOTICS, NCCIH_HOMEOPATHY, NCCIH_AYURVEDA, NCCIH_TEA_TREE),
    related: ["vaginitis", "bacterial-vaginosis", "vaginal-discharge", "vulvar-skin-conditions", "dyspareunia"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "bacterial-vaginosis",
    summary: "Bacterial vaginosis (BV) is a common change in the balance of bacteria in the vagina. It can cause a thin grey-white discharge with a fishy smell, but often causes no symptoms. It is treated with antibiotics, and recent Australian guidance recommends treating male partners at the same time.",
    seoTitle: "Bacterial vaginosis (BV): symptoms, tests and treatment",
    seoDescription: "What bacterial vaginosis is, its symptoms and causes, how it is diagnosed and treated, why it comes back, partner treatment, pregnancy and prevention.",
    facts: `Common signs: thin grey-white discharge with a fishy smell, often after sex
Often silent: the NHS says half of women with BV have no symptoms
Treatment: antibiotics, as tablets or vaginal gel or cream
See a doctor: for a new or changed discharge, or symptoms in pregnancy`,
    body: `## Overview

**Medical name:** bacterial vaginosis. **Common name:** BV.

Bacterial vaginosis is a change in the balance of bacteria in the vagina. The protective lactobacilli that normally keep the vagina slightly acidic are replaced by an overgrowth of other bacteria, such as *Gardnerella*. It belongs to the female reproductive system and affects people with a vagina, most often during the reproductive years.

The US Centers for Disease Control and Prevention (CDC) describes BV as the most common vaginal condition in women aged 15 to 44, and WHO cites a recent review that puts its global prevalence at 23 to 29%.

i> BV is common and treatable. It is not caused by poor hygiene, and many people have it without knowing.

## Symptoms

The NHS describes the main symptom as an unusual discharge with a strong fishy smell, especially after sex. The discharge may be thin and greyish-white. BV does not usually cause soreness or itching, though WHO and the CDC note some people have itching, irritation or burning when passing urine.

The NHS states that half of women with BV have no symptoms.

A green, yellow or frothy discharge, thick white discharge with itching, pelvic pain, fever, bleeding between periods or after sex, or sores suggest another cause and need assessment.

## Causes

The exact cause is not fully understood. BV develops when the normal vaginal bacteria are disturbed.

### How it spreads

BV is linked to sex. The CDC notes it rarely affects people who have never had sex, and it is not caught from toilet seats, bedding or swimming pools. The NHS says it is not classed as a sexually transmitted infection (STI), but sex can trigger it or pass it to a partner.

The Australian STI Management Guidelines now describe BV as having "the epidemiological profile of a sexually transmissible infection": risk rises with new partners, more partners, and sex without condoms. The CDC also reports a high level of BV shared between female sex partners.

Other triggers include douching and washing inside the vagina, perfumed products, and a copper intrauterine device (IUD). WHO warns that intravaginal practices, such as inserting herbs or other products, can increase the risk.

## Risk factors

According to the CDC, the NHS and WHO:

- a new sexual partner, multiple partners, or not using condoms;
- douching, vaginal washes and intravaginal products;
- a copper IUD;
- smoking (the NHS advises not smoking to lower risk);
- having a female partner with BV.

The CDC states that hormonal contraception does not increase the risk.

## Types and classification

There are no formal types, but doctors distinguish:

- **symptomatic** and **asymptomatic** BV;
- a **first episode** and **recurrent** BV, which is common. The NHS says BV often returns within a few months.

Laboratory scoring of a Gram stain (the Nugent score) grades the vaginal bacteria as normal, intermediate or consistent with BV.

## Diagnosis

### Testing

A doctor or nurse will ask about symptoms and examine the vagina. The CDC and Australian guidelines describe the **Amsel criteria**: BV is diagnosed when at least three of four signs are present:

1. a thin, grey-white, even discharge;
2. a vaginal pH above 4.5;
3. a fishy smell when a drop of a test solution is added to the discharge (the "whiff test");
4. "clue cells" (vaginal cells coated with bacteria) seen under a microscope.

A laboratory Gram stain is the reference standard. The Australian guidelines note that a positive *Gardnerella* DNA test alone does not diagnose BV, because the bacterium can be present without BV. The CDC advises that people with BV should also be offered testing for HIV and other STIs.

**What else it can be:** [trichomoniasis](/sexual-health/sti-genital-infections/trichomoniasis), [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis), [cervicitis](/sexual-health/womens-health/cervicitis) or normal discharge.

## Conventional medical treatment

BV is treated with **antibiotics**, given as tablets or as a gel or cream placed in the vagina. WHO describes BV as treatable and curable, and notes treatment works best with advice to avoid douching and intravaginal practices.

- The Australian guidelines note that single-dose and very short courses are linked to more recurrence.
- Avoid sex, or use condoms consistently, during treatment.
- Some vaginal creams can weaken latex condoms and diaphragms.
- **Recurrent BV:** repeat treatment, and for frequent recurrences a longer suppressive course may be offered. The NHS mentions this for BV that returns more than four times a year.
- **Pregnancy:** the CDC recommends treating BV with symptoms in pregnancy because it is linked with premature birth and other complications. Some antibiotics are avoided in pregnancy, so see your doctor or midwife.

### Partner notification and testing

Guidance has changed. The CDC's 2021 guideline did not recommend routine treatment of partners because earlier trials had not shown benefit. Since then, an Australian randomised trial found that treating male partners at the same time improved cure, and the Australian STI Management Guidelines now recommend that a partner with a penis in an ongoing relationship be treated at the same time as the woman starts treatment. The NHS notes that partners with a vagina may also need treatment. Ask your clinic what applies to you.

### Complications

The CDC and WHO link BV with:

- a higher chance of catching STIs, including HIV, chlamydia, gonorrhoea and trichomoniasis;
- pregnancy problems such as premature birth, early rupture of the membranes and, WHO notes, miscarriage;
- infection after gynaecological surgery;
- [pelvic inflammatory disease](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease) (WHO).

The NHS stresses that BV causes no problems in most pregnancies.

## Lifestyle and prevention

- Wash the vulva with water and plain soap; showers rather than baths, the NHS suggests.
- Avoid douching, vaginal washes, deodorants, bubble baths and perfumed products.
- Do not insert herbs or other products into the vagina.
- Use condoms, particularly with new partners.
- Do not smoke.
- Finish the full course of treatment.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms. Some people use it for discharge or odour.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There are no good-quality trials showing it helps BV.

!> It cannot treat bacterial vaginosis and is not a substitute for antibiotic treatment. Untreated BV is linked with STIs and pregnancy complications.

## Ayurveda: traditional understanding and evidence

T> Ayurveda explains illness as an imbalance of the body's doshas. Traditional approaches to abnormal discharge include diet, hygiene routines and plant-based preparations, sometimes used as washes or applied locally.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations treat BV, and WHO warns that intravaginal practices can increase the risk of BV.

!> These preparations cannot treat bacterial vaginosis and are not a substitute for medical treatment. Some Ayurvedic products have been found to contain lead, mercury or arsenic. Do not insert products into the vagina, and tell your doctor about anything you use.

## Herbal medicine: traditional use and evidence

T> Yoghurt, garlic, tea tree oil, vinegar washes and probiotics are popular home approaches for vaginal odour.

S> The CDC's 2021 guideline states that no studies support probiotic products as an addition to or replacement for BV treatment. NCCIH notes that probiotic products have sometimes contained microbes not listed on the label, and that tea tree oil should never be swallowed. WHO warns that inserting herbs or other products into the vagina can increase the risk of BV.

!> Home and plant products cannot treat bacterial vaginosis and are not a substitute for antibiotics. Douching and intravaginal products can make BV more likely.

## When to see a doctor

- **Routine appointment:** an unusual discharge or fishy odour, especially for the first time; BV that keeps coming back; or if you want STI testing.
- **During pregnancy:** tell your doctor or midwife about any change in discharge.
- **Specialist:** a sexual health clinic or gynaecologist for frequent recurrences.
- **Urgent care (same day):** discharge with pelvic pain, fever, or bleeding; or symptoms soon after a gynaecological procedure.
- **Emergency:** severe pelvic pain or feeling very unwell. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is BV a sexually transmitted infection?

BV has not traditionally been classed as an STI, but it is closely linked to sex. Australian guidelines now describe it as behaving like a sexually transmissible infection. It rarely occurs in people who have never had sex.

### Why does BV keep coming back?

Recurrence is common. The Australian guidelines report recurrence rates of 60 to 80% in people with an ongoing partner when the partner is not treated, mainly because of reinfection. Treating partners and avoiding douching can help.

### Should my male partner be treated?

Current Australian guidelines recommend treating a male partner in an ongoing relationship at the same time. The CDC's 2021 guideline, written before the newest trial, did not recommend routine partner treatment. Ask your clinic for advice.

### What if my partner is a woman?

BV is often shared between female partners. The CDC notes there is limited research on treating female partners, but the NHS says partners with a vagina may need treatment. A clinic can advise.

### Is BV harmful in pregnancy?

BV is linked to premature birth and other complications, but most pregnancies are not affected. Symptoms in pregnancy should be checked and treated.

### Can I drink alcohol during treatment?

Advice varies between guidelines and medicines. Ask your doctor or pharmacist about the specific antibiotic you are given.

### Does washing more help?

No. Douching and perfumed washes can upset the vaginal balance and make BV more likely. Plain water and a mild soap on the outside is enough.

### Do probiotics help BV?

The CDC states that no studies support probiotics as an addition to or replacement for treatment. Research is ongoing.

### Can BV affect my fertility?

WHO links untreated BV with a higher risk of pelvic inflammatory disease, which can affect fertility. Treating BV and getting STI testing lowers these risks.`,
    references: refs(CDC_BV, CDC_BV_ABOUT, WHO_BV, AU_BV, NHS_BV, NCCIH_HOMEOPATHY, NCCIH_AYURVEDA, NCCIH_PROBIOTICS, NCCIH_TEA_TREE),
    related: ["vaginitis", "vulvovaginal-candidiasis", "trichomoniasis", "vaginal-discharge", "pelvic-inflammatory-disease"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "cervicitis",
    summary: "Cervicitis is inflammation of the cervix, the neck of the womb. It is often caused by chlamydia or gonorrhoea and frequently has no symptoms, though it can cause discharge or bleeding after sex. Testing, antibiotics when an infection is likely, and partner treatment prevent complications.",
    seoTitle: "Cervicitis: causes, symptoms, testing and treatment",
    seoDescription: "What cervicitis is, its causes (often chlamydia or gonorrhoea), symptoms, testing, antibiotic treatment, partner testing and why it matters.",
    facts: `Common signs: often none; sometimes discharge, bleeding after sex or between periods
Main causes: chlamydia and gonorrhoea; also trichomoniasis, Mycoplasma genitalium, herpes
Testing: a swab or urine DNA test (NAAT)
Urgent: pelvic pain, fever or pain during sex may mean pelvic inflammatory disease`,
    body: `## Overview

**Medical name:** cervicitis. **Common names:** inflammation of the cervix.

The cervix is the lower, narrow part of the uterus (womb) that opens into the top of the vagina. Cervicitis means inflammation of the cervix. It belongs to the female reproductive system and can affect anyone with a cervix, including trans men and non-binary people who have not had their cervix removed.

Cervicitis matters because it is often a sign of a sexually transmitted infection (STI). The US Centers for Disease Control and Prevention (CDC) notes it can also be a sign of infection spreading higher into the uterus, which can lead to [pelvic inflammatory disease](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease) (PID).

i> Cervicitis is often silent and is very treatable. Regular STI testing, especially with new partners, finds it early.

## Symptoms

The CDC and MedlinePlus note that cervicitis often causes no symptoms. When symptoms occur, they can include:

- abnormal vaginal discharge;
- bleeding between periods or after sex;
- pain during sex;
- pain or burning when passing urine;
- vaginal itching or a feeling of pelvic pressure.

A doctor may see a yellowish discharge from the cervix, or a cervix that bleeds easily when touched with a swab. The CDC describes these as the two main signs.

Lower tummy or pelvic pain, deep pain during sex, fever or vomiting can mean the infection has spread (PID) and need urgent care.

## Causes

### How it spreads

The CDC and the Australian STI Management Guidelines list:

- **[Chlamydia](/sexual-health/sti-genital-infections/chlamydia) and [gonorrhoea](/sexual-health/sti-genital-infections/gonorrhoea):** the most common identified causes. Both are passed on through vaginal, anal or oral sex without a condom.
- **Other STIs:** [trichomoniasis](/sexual-health/sti-genital-infections/trichomoniasis), [Mycoplasma genitalium](/sexual-health/sti-genital-infections/mycoplasma-genitalium) and [genital herpes](/sexual-health/sti-genital-infections/genital-herpes).
- **[Bacterial vaginosis](/sexual-health/womens-health/bacterial-vaginosis)** and frequent douching.
- **Non-infectious causes:** latex or spermicide allergy, chemicals, devices such as a diaphragm, injury, radiotherapy and, rarely, cancer.

The CDC notes that in many cases no organism is found, particularly in women over 30.

## Risk factors

MedlinePlus and the CDC list:

- being under 25;
- a new partner, more than one partner, or a partner with other partners or an STI;
- sex without condoms;
- a past STI;
- douching and vaginal deodorants.

## Types and classification

Doctors describe cervicitis as:

- **acute**, usually from an infection;
- **persistent or recurrent**, which may follow reinfection, incomplete treatment, an untreated partner, bacterial vaginosis, or a non-infectious cause;
- **infectious** or **non-infectious**.

## Diagnosis

### Testing

A doctor or nurse will ask about symptoms and sexual history and usually perform a speculum examination of the cervix. The Australian guidelines describe a speculum examination and a swab from the cervix as the minimum for diagnosis. Tests include:

- a **nucleic acid amplification test (NAAT)** for chlamydia and gonorrhoea, on a cervical or vaginal swab or urine;
- tests for trichomoniasis and bacterial vaginosis;
- a test for *Mycoplasma genitalium*, especially if symptoms persist;
- a check for signs of PID, such as tenderness when the cervix or uterus is gently moved;
- tests for HIV and syphilis when an STI is found;
- a cervical screening test if it is due.

**What else it can be:** cervical ectropion (a harmless area of delicate cells on the cervix), cervical polyps, [vaginitis](/sexual-health/womens-health/vaginitis), PID, or, rarely, cervical cancer. Bleeding after sex should always be checked.

## Conventional medical treatment

- **Antibiotics:** the CDC advises starting treatment for chlamydia (and for gonorrhoea when the risk is high) on the day of the visit for people at higher risk, for example those under 25, with a new partner, or who may not return for results. People at lower risk may wait for test results so treatment can be targeted.
- **Other causes:** trichomoniasis and bacterial vaginosis are treated if found; herpes is treated with antiviral medicines.
- **Non-infectious causes:** removing the irritant, or gynaecological referral for polyps or other changes.
- **Abstain from sex:** the Australian guidelines advise avoiding sex for seven days after starting treatment, or until the course is finished and symptoms have gone, whichever is later.

### Partner notification and testing

The CDC advises that partners from the previous 60 days be tested and treated if chlamydia, gonorrhoea or trichomoniasis is found. Partners should also avoid sex until they have finished treatment. Clinics can help you tell partners, including anonymously in some places.

### Complications

Untreated infection can spread to the uterus and fallopian tubes (PID), which can cause long-term pelvic pain, infertility and ectopic pregnancy. MedlinePlus notes cervicitis can last months to years and cause pain during sex. The CDC notes cervicitis can increase HIV shedding from the cervix, and treatment reduces this.

## Lifestyle and prevention

- Use condoms for vaginal, anal and oral sex, especially with new partners.
- Have regular STI tests; the CDC advises yearly chlamydia and gonorrhoea testing for sexually active people under 25.
- Make sure partners are tested and treated before having sex again.
- Avoid douching and vaginal deodorants.
- Keep up to date with cervical screening and HPV vaccination.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms. Some people use it for discharge or pelvic discomfort.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it helps cervicitis.

!> It cannot treat chlamydia, gonorrhoea or any other cause of cervicitis and is not a substitute for testing and antibiotics. Untreated infection can spread and affect fertility.

## Ayurveda: traditional understanding and evidence

T> Ayurveda explains illness as an imbalance of the body's doshas. Traditional care for discharge and pelvic discomfort includes diet, daily routine and plant-based preparations.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations treat the infections that cause cervicitis.

!> These preparations cannot treat a sexually transmitted infection and are not a substitute for medical treatment. Some Ayurvedic products have been found to contain lead, mercury or arsenic. Tell your doctor about anything you use, and do not delay testing.

## Herbal medicine: traditional use and evidence

T> Herbal washes, vaginal inserts and supplements are used in many cultures for discharge and "cleansing".

S> There is no good clinical evidence that any herbal product treats cervicitis or the STIs that cause it. WHO warns that intravaginal practices, such as inserting herbs, can increase the risk of bacterial vaginosis, itself linked to cervicitis.

!> These products cannot treat an STI and are not a substitute for antibiotics. Do not insert products into the vagina, and tell your doctor about any supplements you take.

## When to see a doctor

- **Routine appointment or sexual health clinic:** any unusual discharge; bleeding after sex or between periods; a partner diagnosed with an STI; or for regular STI testing.
- **Specialist:** a gynaecologist for cervicitis that persists after partners are treated and infection is ruled out.
- **Urgent care (same day):** pelvic or lower tummy pain, deep pain during sex, or fever.
- **Emergency:** severe pelvic pain, fainting, or pain with a positive pregnancy test. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Can I have cervicitis without symptoms?

Yes. Cervicitis is often silent, which is why regular STI testing is recommended for sexually active people, especially under 25 or with a new partner.

### Is cervicitis always an STI?

No. Chlamydia and gonorrhoea are the most common causes, but irritants, allergies and bacterial vaginosis can also cause it, and sometimes no cause is found.

### Why was I treated before my results came back?

When the risk of chlamydia or gonorrhoea is higher, doctors often start antibiotics straight away to prevent complications. Results may then guide further treatment.

### Does my partner need to be tested?

If an STI is found, yes: recent partners should be tested and treated, and you should both avoid sex until treatment is finished. Otherwise you can be reinfected.

### Can cervicitis affect fertility?

Cervicitis itself is usually treated easily, but untreated infection can spread and cause pelvic inflammatory disease, which can damage the fallopian tubes. Early treatment greatly lowers this risk.

### Is bleeding after sex a sign of cancer?

Usually it is not; infection and harmless cervical changes are more common causes. However, bleeding after sex should always be checked by a doctor, and cervical screening kept up to date.

### Will I need a speculum examination?

Usually, yes, because the doctor needs to see the cervix. If this is difficult for you, say so; the clinician can go slowly, and self-collected swabs can be used for some tests.

### When can I have sex again?

The Australian guidelines advise waiting seven days after starting treatment, or until treatment is complete and symptoms have gone, whichever is later, and until partners are treated.

### What happens if cervicitis keeps coming back?

The doctor will check for reinfection, untreated partners, bacterial vaginosis and *Mycoplasma genitalium*, and may refer you to a gynaecologist to look for non-infectious causes.`,
    references: refs(CDC_CERVICITIS, AU_CERVICITIS, MEDLINE_CERVICITIS, CDC_PID_ABOUT, WHO_SYNDROMIC, WHO_BV, NCCIH_HOMEOPATHY, NCCIH_AYURVEDA),
    related: ["chlamydia", "gonorrhoea", "mycoplasma-genitalium", "pelvic-inflammatory-disease", "vaginal-discharge"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "vaginal-discharge",
    summary: "Vaginal discharge is normal and changes through the menstrual cycle. A change in colour, smell or texture, or discharge with itching, pain or bleeding, can be a sign of infection such as bacterial vaginosis, thrush or an STI. This page explains what is normal and when to get checked.",
    seoTitle: "Vaginal discharge changes: what is normal and when to check",
    seoDescription: "What normal vaginal discharge looks like, what changes in colour, smell or texture can mean, how causes are tested and treated, and when to see a doctor.",
    facts: `Normal: clear or white, no strong smell, varies through the cycle
Check if: change in colour, smell or texture, or itching, soreness, pain or bleeding
Common causes of change: bacterial vaginosis, thrush, trichomoniasis, chlamydia, gonorrhoea
Urgent: discharge with pelvic pain or fever, or in pregnancy`,
    body: `## Overview

**Medical name:** vaginal discharge (physiological or abnormal). **Common names:** white discharge, leucorrhoea.

Vaginal discharge is fluid and mucus made by the cervix and vaginal walls. The NHS explains that it keeps the vagina clean and moist and helps protect it from infection. Discharge is part of the female reproductive system and is normal for anyone with a vagina from puberty onwards.

The Australian STI Management Guidelines state that normal (physiological) discharge is the most common reason for vaginal discharge in people of reproductive age. A *change* from your usual pattern, or discharge with other symptoms, can be a sign of infection or another condition.

i> Discharge itself is healthy. What matters is a change from what is normal for you.

## Symptoms

### What normal discharge is like

The NHS describes normal discharge as clear or white, without a strong or unpleasant smell, and thick and sticky or slippery and wet. The amount varies. It is often heavier in pregnancy, with sexual activity or with some contraception, and clearer and wetter around ovulation (mid-cycle).

### Changes that may mean infection

The NHS and the Australian guidelines describe these patterns, though they overlap:

- **thin, grey-white with a fishy smell:** often [bacterial vaginosis](/sexual-health/womens-health/bacterial-vaginosis);
- **thick, white, like cottage cheese, with itching:** often [thrush](/sexual-health/womens-health/vulvovaginal-candidiasis);
- **green, yellow or frothy, sometimes smelly:** possibly [trichomoniasis](/sexual-health/sti-genital-infections/trichomoniasis);
- **with pelvic pain or bleeding:** possibly [chlamydia](/sexual-health/sti-genital-infections/chlamydia) or [gonorrhoea](/sexual-health/sti-genital-infections/gonorrhoea);
- **with blisters or sores:** possibly [genital herpes](/sexual-health/sti-genital-infections/genital-herpes).

Other symptoms that need attention include itching or soreness, pain when passing urine, pain during sex, bleeding between periods or after sex, and lower tummy pain. Fever or a fast heartbeat with pelvic pain can mean [pelvic inflammatory disease](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease).

## Causes

### How it spreads

Some causes of abnormal discharge are sexually transmitted and some are not. The Australian guidelines group them as:

- **STIs:** chlamydia, gonorrhoea, trichomoniasis, [Mycoplasma genitalium](/sexual-health/sti-genital-infections/mycoplasma-genitalium) and herpes. These pass between partners through sex.
- **Non-STI infections:** bacterial vaginosis (linked to sex but not classed as an STI), thrush, and less commonly streptococcal infection.
- **Non-infectious causes:** hormonal contraception, cervical ectropion or polyps, a forgotten tampon or other foreign body, allergy or dermatitis, skin conditions such as lichen planus, low oestrogen after menopause or while breastfeeding (and with testosterone use), a fistula (an abnormal connection between organs), and, rarely, cancer.

## Risk factors

- A new partner, several partners, or sex without condoms.
- Douching, vaginal washes and perfumed products.
- Recent antibiotics, pregnancy, diabetes or a weakened immune system (thrush).
- A copper intrauterine device (IUD) (bacterial vaginosis).
- Low oestrogen during breastfeeding or after menopause.

## Types and classification

- **Physiological:** normal discharge, which changes with the cycle, pregnancy, arousal and contraception.
- **Abnormal, infectious:** vaginal infections (vaginitis) or cervical infections (cervicitis).
- **Abnormal, non-infectious:** foreign body, allergy, skin conditions, hormonal or structural causes.

WHO's guidelines on symptomatic STIs describe a "vaginal discharge syndrome", used where laboratory tests are not available so that health workers can treat the most likely causes based on symptoms and risk.

## Diagnosis

### Testing

The CDC states that a careful history, examination and laboratory tests are needed; history alone is not enough. A clinician may:

- ask about the colour, smell, amount and timing of discharge, other symptoms, sexual partners, contraception, products used and recent medicines;
- examine the vulva and, with a speculum, the vagina and cervix, and sometimes do an internal (bimanual) examination to check for pelvic tenderness;
- test the vaginal pH;
- look at discharge under a microscope, or send swabs for culture;
- offer DNA tests (NAAT) for chlamydia, gonorrhoea, trichomoniasis and sometimes *Mycoplasma genitalium*, on a self-collected vaginal swab, cervical swab or urine;
- offer a cervical screening test if it is due.

People with persistent symptoms and no clear cause may be referred to a specialist.

## Conventional medical treatment

Treatment depends on the cause:

- **Normal discharge:** reassurance; no treatment needed.
- **Bacterial vaginosis:** antibiotics.
- **Thrush:** antifungal medicines.
- **Trichomoniasis, chlamydia, gonorrhoea or Mycoplasma genitalium:** antibiotics, with partner treatment.
- **Foreign body:** removal, usually simple.
- **Low oestrogen:** moisturisers, lubricants or vaginal oestrogen.

The Australian guidelines note that treatment may start before results are back if an infection is likely. Some vaginal creams can weaken latex condoms.

### Partner notification and testing

If an STI is found, recent partners need testing and treatment, and sex should be avoided until both have finished treatment. The Australian guidelines state that partner tracing is not needed for thrush; for bacterial vaginosis, see that page.

### Complications

Untreated STIs can spread upwards and cause pelvic inflammatory disease, with a risk of long-term pain, infertility and ectopic pregnancy. Bacterial vaginosis and trichomoniasis are linked with pregnancy complications and a higher chance of catching other STIs.

## Lifestyle and prevention

The NHS notes discharge cannot and should not be prevented, but irritation can be reduced:

- wash the vulva gently with warm water and, if you wish, mild unperfumed soap;
- avoid douching, perfumed soaps and gels, deodorants and scented wipes;
- use condoms and test for STIs with new partners;
- remember to remove tampons;
- consider hepatitis B and HPV vaccination, which the Australian guidelines suggest reviewing at sexual health visits.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms. Some people use it for white discharge.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015.

!> It cannot treat the infections that cause abnormal discharge and is not a substitute for testing and medical treatment. Normal discharge needs no treatment at all.

## Ayurveda: traditional understanding and evidence

T> Ayurveda explains illness as an imbalance of the body's doshas and has long described excessive white discharge as a condition needing care, often with diet, routine and plant-based preparations.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations treat the infections that change discharge. Normal discharge, which the Australian guidelines identify as the most common cause of discharge in people of reproductive age, needs no treatment at all.

!> These preparations cannot treat a vaginal or sexually transmitted infection and are not a substitute for medical treatment. Some Ayurvedic products have been found to contain lead, mercury or arsenic. Tell your doctor about anything you use.

## Herbal medicine: traditional use and evidence

T> Herbal washes, vaginal steaming, and inserting plant products are traditional practices in many countries.

S> WHO warns that vaginal cleansing, douching and intravaginal practices, such as inserting herbs, can increase the risk of bacterial vaginosis. There is no good evidence that herbal products treat abnormal discharge.

!> Washes and inserts cannot treat a vaginal infection and are not a substitute for medical treatment; they can upset the vaginal balance and make discharge worse.

## When to see a doctor

- **Routine appointment or sexual health clinic:** a change in colour, smell or texture; more discharge than usual; itching or soreness; or if you are worried about an STI. The NHS advises not to self-diagnose.
- **During pregnancy:** tell your doctor or midwife about any change in discharge.
- **Urgent care (same day):** discharge with pelvic or lower tummy pain, fever, bleeding between periods or after sex, or pain when passing urine.
- **Emergency:** severe pelvic pain, fainting, or feeling very unwell. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### How much discharge is normal?

It varies from person to person and through the month. More discharge around ovulation, in pregnancy or with arousal is normal. A sudden change from your usual pattern is worth checking.

### Is white discharge a disease?

Usually not. Clear or white discharge without a strong smell, itching or pain is normal and keeps the vagina healthy.

### Why does my discharge change through the month?

Hormones change the cervical mucus. Around ovulation it is often clear, wet and stretchy; at other times it is thicker or creamier.

### Can I tell what infection I have from the colour?

Colour and smell give clues, but causes overlap and more than one can be present. Tests are needed for an accurate diagnosis.

### Is brown or pink discharge normal?

Light brown or pink discharge just before or after a period is common. Bleeding between periods, after sex or after menopause should be checked by a doctor.

### Should I wash inside my vagina?

No. The vagina cleans itself. Douching and internal washing can upset the natural balance and make infection more likely.

### Can contraception change discharge?

Yes. Hormonal contraception and IUDs can change the amount or type of discharge. A copper IUD is linked with bacterial vaginosis.

### Does discharge mean I have an STI?

Not necessarily. Many causes are not sexually transmitted. If you have had a new partner or sex without a condom, an STI test is sensible.

### Should I be checked if my discharge has a bad smell?

Yes. A fishy smell often means bacterial vaginosis, and a bad smell can also come from trichomoniasis or a forgotten tampon. All are treatable.

### Is discharge a concern after menopause?

New discharge, especially if blood-stained, should be checked after menopause. Low oestrogen can also cause watery discharge and soreness, which is treatable.`,
    references: refs(NHS_DISCHARGE, AU_DISCHARGE, CDC_DISCHARGE, WHO_SYNDROMIC, MEDLINE_VAGINITIS, WHO_BV, NCCIH_HOMEOPATHY, NCCIH_AYURVEDA),
    related: ["vaginitis", "bacterial-vaginosis", "vulvovaginal-candidiasis", "trichomoniasis", "cervicitis", "chlamydia"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "pelvic-inflammatory-disease",
    summary: "Pelvic inflammatory disease (PID) is an infection of the womb, fallopian tubes and ovaries, often caused by chlamydia or gonorrhoea. It can cause pelvic pain, discharge and fever, or no symptoms. Early antibiotic treatment lowers the risk of infertility, ectopic pregnancy and long-term pain. Severe pain is an emergency.",
    seoTitle: "Pelvic inflammatory disease (PID): symptoms and treatment",
    seoDescription: "Signs of pelvic inflammatory disease, causes and risk factors, diagnosis, antibiotic treatment, partner testing, complications, and when to seek emergency care.",
    facts: `Common signs: pelvic or lower tummy pain, deep pain during sex, unusual discharge or bleeding
Often caused by: chlamydia or gonorrhoea; also other vaginal bacteria
Treatment: antibiotics started promptly, often before results are back
Urgent: severe pain, fever, vomiting or fainting is an emergency`,
    body: `## Overview

**Medical name:** pelvic inflammatory disease (PID). **Related terms:** salpingitis (infection of the fallopian tubes), endometritis (infection of the lining of the womb), tubo-ovarian abscess (a pocket of pus near a tube and ovary).

PID is an infection of the upper female reproductive tract: the uterus (womb), fallopian tubes, ovaries and nearby pelvic tissue. It usually starts when bacteria travel up from the vagina and cervix. It affects anyone with these organs, including trans men and non-binary people, and is most common in sexually active people under 25.

The NHS explains that PID can be easily treated with antibiotics if diagnosed early. Without treatment, it can scar the fallopian tubes. The US Centers for Disease Control and Prevention (CDC) states that about 1 in 8 women with a history of PID have difficulty getting pregnant.

E> Severe or worsening pain in the lower tummy or pelvis, pain with fever, vomiting, fainting or heavy bleeding, or sudden sharp pelvic pain when you could be pregnant, is an emergency. ${EMERGENCY_NUMBERS}

[[find-help]]

## Symptoms

PID ranges from no symptoms to severe illness. The NHS, healthdirect Australia and the Australian STI Management Guidelines list:

- pain in the lower tummy or pelvis, often on both sides;
- deep pain during sex;
- unusual vaginal discharge, which may be yellow, green or blood-stained;
- bleeding between periods or after sex, or heavier, more painful periods;
- pain when passing urine;
- fever, chills, nausea or vomiting, which suggest more severe infection.

The Australian guidelines note that pain can sometimes spread to under the right ribs. Symptoms may start suddenly or develop slowly. Many people have mild symptoms or none, which is one reason PID can be missed.

**Emergency warning signs (the NHS):** severe or worsening pain; pain with heavy bleeding; sudden sharp lower tummy pain; pain under the right ribs or in the right shoulder; dizziness or fainting; a very high temperature; or vomiting and feeling very unwell. Do not drive yourself.

## Causes

### How it spreads

Most PID follows a sexually transmitted infection (STI) that has spread up from the cervix:

- [chlamydia](/sexual-health/sti-genital-infections/chlamydia) and [gonorrhoea](/sexual-health/sti-genital-infections/gonorrhoea) are common causes, though the CDC notes their share is falling;
- [Mycoplasma genitalium](/sexual-health/sti-genital-infections/mycoplasma-genitalium) may play a role;
- bacteria normally found in the vagina, including those linked to [bacterial vaginosis](/sexual-health/womens-health/bacterial-vaginosis), can also cause it.

Less often, PID follows a procedure that opens the cervix, such as fitting an intrauterine device (IUD), abortion, or childbirth. The Australian guidelines note that no organism is found in about 70% of cases, so a negative STI test does not rule PID out.

## Risk factors

The CDC, the NHS and BASHH list:

- being sexually active and aged 25 or under;
- an untreated STI, or a partner with an STI;
- a new partner, more than one partner, or a partner with other partners;
- previous PID;
- douching;
- a recently fitted IUD (the added risk is mainly in the first three weeks after insertion);
- recent childbirth, miscarriage, abortion or another procedure involving the womb.

## Types and classification

- **Mild to moderate PID:** usually treated at home with antibiotics.
- **Severe PID:** high fever, vomiting, a tubo-ovarian abscess or peritonitis (inflammation of the lining of the abdomen), usually treated in hospital.
- **Subclinical PID:** infection with few or no symptoms, which the CDC notes can still damage fertility.

PID can be a single episode or can recur.

## Diagnosis

### Testing

There is no single test for PID. The CDC advises a low threshold for diagnosis because symptoms are often subtle, and the Australian guidelines advise starting treatment on a provisional diagnosis. Assessment may include:

- questions about pain, periods, sexual partners, contraception and recent procedures;
- an internal examination, looking for tenderness when the cervix, uterus or ovaries are gently moved, which is the key sign;
- a **pregnancy test**, to rule out ectopic pregnancy;
- swabs for chlamydia, gonorrhoea and *Mycoplasma genitalium* by DNA test (NAAT), and tests for bacterial vaginosis;
- urine and blood tests, including markers of inflammation;
- a transvaginal ultrasound scan if the diagnosis is uncertain or an abscess is suspected;
- occasionally, laparoscopy (keyhole surgery to look inside the pelvis).

HIV and syphilis testing are also recommended.

**What else it can be:** ectopic pregnancy, appendicitis, an ovarian cyst that has twisted or burst, endometriosis, urinary tract infection and bowel problems. Some of these are surgical emergencies.

## Conventional medical treatment

- **Antibiotics, started promptly:** the CDC and Australian guidelines recommend a combination of antibiotics that covers chlamydia, gonorrhoea and other bacteria. For mild to moderate PID, the NHS describes an antibiotic injection followed by antibiotic tablets for two weeks. Treatment usually starts before test results are back.
- **Pain relief:** simple painkillers and rest.
- **Hospital treatment:** antibiotics through a drip if you are very unwell, pregnant, unable to keep tablets down, have an abscess, or are not improving. A surgical emergency must be ruled out.
- **Review:** the CDC and Australian guidelines advise review within about 72 hours; if there is no improvement, hospital assessment is needed.
- **IUD:** it usually does not need to come out, but removal may be considered if there is no improvement within 48 to 72 hours.
- **Surgery:** occasionally needed to drain an abscess.
- **Sex:** avoid sex until you and your partners have finished treatment and symptoms have gone. The CDC recommends retesting about three months later if chlamydia or gonorrhoea was found.

### Partner notification and testing

The CDC advises that partners from the 60 days before symptoms started be tested and treated for chlamydia and gonorrhoea, even if their tests are negative. The Australian guidelines advise treating current partners straight away. Clinics can help notify partners, including anonymously in some places.

### Complications

The CDC, NHS and healthdirect describe:

- **infertility**, from scarring of the fallopian tubes;
- **ectopic pregnancy**, where a pregnancy grows outside the womb;
- **chronic pelvic pain** (see [chronic pelvic pain](/sexual-health/sexual-pain-disorders/chronic-pelvic-pain));
- **tubo-ovarian abscess**;
- **repeat infection**.

The CDC notes that treatment cannot reverse damage already done, which is why early treatment matters. See [female infertility](/sexual-health/fertility-infertility/female-infertility).

## Lifestyle and prevention

- Use condoms, especially with new partners.
- Have regular STI tests; the CDC advises yearly chlamydia and gonorrhoea testing for sexually active people under 25.
- Make sure partners are tested and treated, and avoid sex until treatment is complete.
- Avoid douching.
- Ask about STI testing before IUD fitting or abortion, as healthdirect suggests.
- Finish every course of antibiotics, even if you feel better.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms. Some people use it for pelvic pain or period problems.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it helps PID.

!> It cannot treat pelvic inflammatory disease and is not a substitute for antibiotics. Any delay in treatment increases the risk of infertility, ectopic pregnancy and abscess.

## Ayurveda: traditional understanding and evidence

T> Ayurveda explains illness as an imbalance of the body's doshas. Traditional care for pelvic pain and abnormal discharge includes diet, rest and plant-based preparations.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations treat PID.

!> These preparations cannot treat a pelvic infection and are not a substitute for urgent antibiotic treatment. Some Ayurvedic products have been found to contain lead, mercury or arsenic. Tell your doctor about anything you use, especially if you might be pregnant.

## Herbal medicine: traditional use and evidence

T> Herbal teas, warm compresses and plant-based supplements are used in many cultures for pelvic pain and to "cleanse" the womb.

S> There is no good clinical evidence that herbal products treat PID. Some herbal products can interact with prescribed medicines, and their safety in pregnancy is often unknown.

!> These products cannot treat a pelvic infection and are not a substitute for antibiotics. Do not delay medical care for pelvic pain while trying home remedies.

## When to see a doctor

E> Go to an emergency department now, or call 112 in India, 000 in Australia, or your local emergency number, if you have severe or worsening pelvic pain, pain with a high fever or vomiting, sudden sharp pain, dizziness or fainting, or pelvic pain and heavy bleeding.

[[find-help]]

- **Urgent appointment (same day):** if you think you might have PID; pelvic pain that comes and goes; pelvic pain when you are or might be pregnant; or if you are not better after three days of antibiotics (the NHS).
- **Routine appointment or sexual health clinic:** unusual discharge, bleeding after sex, or a partner diagnosed with an STI.
- **Specialist:** a gynaecologist for severe, recurrent or complicated PID, or a fertility specialist later if you have trouble conceiving.

## Frequently asked questions

### Is PID a sexually transmitted infection?

PID is a complication rather than an STI itself. It is often caused by STIs such as chlamydia or gonorrhoea, but can also come from other vaginal bacteria. Because STIs are a common cause, partners are usually tested and treated.

### Can I have PID without symptoms?

Yes. Many people have mild or no symptoms, and the CDC notes that even mild PID can affect fertility. This is why regular STI testing matters.

### Will PID make me infertile?

Not usually, especially when it is treated early. The CDC states that about 1 in 8 women with a history of PID have difficulty getting pregnant, and the risk rises with repeated episodes. Prompt treatment lowers the risk.

### Why did I get antibiotics before my results?

Delaying treatment can increase damage to the fallopian tubes. Guidelines advise starting antibiotics as soon as PID is suspected.

### Does my partner need treatment if their test is negative?

Yes, usually. Guidelines advise treating recent partners for chlamydia and gonorrhoea anyway, because tests can miss infection and reinfection is common.

### Do I need to have my IUD removed?

Usually not. Guidelines say an IUD can stay in place, but removal may be considered if you do not improve within two to three days of antibiotics.

### Can PID come back?

Yes. Reinfection can occur, especially if partners are not treated. Using condoms and regular testing lower the risk.

### Can I get PID while pregnant?

PID is uncommon in pregnancy but needs hospital treatment if it happens. Pelvic pain in pregnancy should always be checked urgently, as it could also be an ectopic pregnancy.

### Will I need to go to hospital?

Most people are treated at home. Hospital care is needed if you are very unwell, pregnant, unable to take tablets, have an abscess, or are not improving.

### When can I have sex again?

Wait until you and your partners have finished treatment and your symptoms have gone. Using condoms afterwards reduces the chance of reinfection.`,
    references: refs(CDC_PID, CDC_PID_ABOUT, AU_PID, NHS_PID, HD_PID, BASHH_PID, NCCIH_HOMEOPATHY, NCCIH_AYURVEDA),
    related: ["chlamydia", "gonorrhoea", "female-infertility", "chronic-pelvic-pain", "bacterial-vaginosis", "cervicitis"],
  },
];
