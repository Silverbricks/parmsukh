import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Batch: sexually transmitted infections overview, bacterial and parasitic STIs, pubic lice and scabies (SRS §6).
// Rewritten for all genders from the former men's pages (sexually-transmitted-infections, chlamydia, gonorrhoea, syphilis).

const NCCIH_HOMEOPATHY = "Homeopathy: what you need to know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/homeopathy";
const NCCIH_AYURVEDA = "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth";
const NCCIH_TEA_TREE = "Tea tree oil – National Center for Complementary and Integrative Health (NIH), 2025. https://www.nccih.nih.gov/health/tea-tree-oil";
const WHO_STI = "Sexually transmitted infections (STIs) fact sheet – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)";
const CDC_STI_2021 = "Sexually transmitted infections treatment guidelines, 2021 (Workowski KA et al., MMWR Recommendations and Reports 70(4)) – Centers for Disease Control and Prevention, 2021. https://www.cdc.gov/mmwr/volumes/70/rr/rr7004a1.htm";
const CDC_CHLAMYDIA = "Chlamydial infections: STI Treatment Guidelines – Centers for Disease Control and Prevention, 2021. https://www.cdc.gov/std/treatment-guidelines/chlamydia.htm";
const CDC_GONORRHOEA = "Gonococcal infections among adolescents and adults: STI Treatment Guidelines – Centers for Disease Control and Prevention, 2021 (reviewed 2022). https://www.cdc.gov/std/treatment-guidelines/gonorrhea-adults.htm";
const CDC_SYPHILIS = "Syphilis: STI Treatment Guidelines – Centers for Disease Control and Prevention, 2021 (reviewed 2024). https://www.cdc.gov/std/treatment-guidelines/syphilis.htm";
const CDC_MGEN = "Mycoplasma genitalium: STI Treatment Guidelines – Centers for Disease Control and Prevention, 2021. https://www.cdc.gov/std/treatment-guidelines/mycoplasmagenitalium.htm";
const CDC_TRICH = "Trichomoniasis: STI Treatment Guidelines – Centers for Disease Control and Prevention, 2021 (reviewed 2022). https://www.cdc.gov/std/treatment-guidelines/trichomoniasis.htm";
const CDC_ECTO = "Ectoparasitic infections (pediculosis pubis and scabies): STI Treatment Guidelines – Centers for Disease Control and Prevention, 2021. https://www.cdc.gov/std/treatment-guidelines/ectoparasitic.htm";
const refs = (...lines: string[]) => lines.join("\n");

export const SH_STI_BACTERIAL: ShSeedArticle[] = [
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "sexually-transmitted-infections",
    summary: "Sexually transmitted infections (STIs) are infections passed on mainly through vaginal, anal or oral sex and close genital contact. Most cause no symptoms, so testing is the only way to know. Many are cured with prescribed treatment, and the rest can be managed well.",
    seoTitle: "Sexually transmitted infections (STIs): an overview",
    seoDescription: "What STIs are, common types, why most have no symptoms, testing, treatment, partner notification, pregnancy risks and how to lower your risk.",
    facts: `Also called: STIs, STDs, sexually transmitted diseases
Affects: anyone who is sexually active, of any gender or sexuality
Often: no symptoms at all; testing is the only way to know
Treatment: many STIs are curable; viral STIs can be managed`,
    body: `## Overview

**Medical name:** sexually transmitted infections (STIs). **Common names:** STDs, sexually transmitted diseases, VD (an older term).

STIs are infections passed from one person to another mainly through vaginal, anal or oral sex and close genital skin contact. They can affect the genitals, anus, throat, eyes and, for some infections, the whole body. They affect **everyone** who is sexually active: women, men, and trans and non-binary people, whatever their sexuality.

STIs are very common. The World Health Organization (WHO) estimates that more than 1 million curable STIs are acquired every day worldwide among people aged 15 to 49, most of them without symptoms. In 2020 WHO estimated 374 million new infections with four curable STIs: chlamydia (129 million), gonorrhoea (82 million), syphilis (7.1 million) and trichomoniasis (156 million).

i> Having an STI says nothing about your character. Testing and treatment are routine, private parts of looking after your health, and clinics see these infections every day.

## Symptoms

Most STIs cause **no symptoms**, or symptoms so mild they are missed. The NHS lists these as possible signs:

- unusual discharge from the vagina, penis or anus;
- pain or burning when passing urine;
- lumps, skin growths, blisters, sores or warts around the genitals or anus;
- a rash, or itching in the genital or anal area;
- unusual vaginal bleeding, such as after sex or between periods.

Other signs can include pain in the lower tummy, pain during sex, pain or swelling in the testicles, a sore throat after oral sex, or red, sore eyes. Some infections, such as syphilis and HIV, can cause a rash, fever or flu-like illness. Symptoms differ between infections and between people, and they can come and go while the infection stays.

!> Severe pain in the lower tummy with fever, or a sudden severe pain in a testicle, needs urgent same-day care. See "When to see a doctor" below.

## Causes

STIs are caused by germs that pass between people during sex:

- **Bacteria:** [chlamydia](/sexual-health/sti-genital-infections/chlamydia), [gonorrhoea](/sexual-health/sti-genital-infections/gonorrhoea), [syphilis](/sexual-health/sti-genital-infections/syphilis) and [Mycoplasma genitalium](/sexual-health/sti-genital-infections/mycoplasma-genitalium). These are usually curable with antibiotics.
- **Viruses:** [genital herpes](/sexual-health/sti-genital-infections/genital-herpes), [human papillomavirus (HPV)](/sexual-health/sti-genital-infections/human-papillomavirus) and [genital warts](/sexual-health/sti-genital-infections/genital-warts), [HIV](/sexual-health/sti-genital-infections/hiv) and [hepatitis B](/sexual-health/sti-genital-infections/hepatitis-b). These can be treated or controlled; some can be prevented by vaccines.
- **Parasites:** [trichomoniasis](/sexual-health/sti-genital-infections/trichomoniasis), plus [pubic lice](/sexual-health/sti-genital-infections/pubic-lice) and [scabies](/sexual-health/sti-genital-infections/scabies), which spread through close body contact.

### How it spreads

Depending on the infection, STIs spread through:

- vaginal, anal or oral sex without a condom or dental dam;
- genital skin-to-skin contact, even without penetration (for example herpes, HPV, syphilis, lice and scabies);
- sharing sex toys that are not washed and covered with a new condom;
- from a pregnant person to the baby during pregnancy or birth;
- for some infections (syphilis, HIV, hepatitis B and C), through shared needles or, rarely, blood.

People can pass on an STI without knowing they have one.

## Risk factors

Anyone who has sex can get an STI. The chance is higher with:

- a new partner, or more than one partner;
- sex without condoms or dams;
- a partner who has an STI or has other partners;
- a past STI;
- younger age: the US Centers for Disease Control and Prevention (CDC) recommends yearly chlamydia and gonorrhoea screening for sexually active women under 25;
- alcohol or drug use that makes safer sex harder.

WHO notes that some groups carry a higher burden, including young people, men who have sex with men, sex workers and transgender people, often because of barriers to testing and care rather than anything about the people themselves.

## Types and classification

STIs are grouped by:

- **the germ:** bacterial, viral or parasitic;
- **whether they are curable:** bacterial and parasitic STIs are usually curable; viral STIs are usually long-term but can be treated or controlled;
- **how they show up:** discharge (for example chlamydia, gonorrhoea, trichomoniasis), sores or ulcers (herpes, syphilis), lumps (warts) or itching (lice, scabies);
- **where they are:** genital, anal, throat, eye, or whole-body infection.

Linked conditions include [pelvic inflammatory disease](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease), [epididymitis](/sexual-health/mens-health/epididymitis), [cervicitis](/sexual-health/womens-health/cervicitis) and [genital sores](/sexual-health/sti-genital-infections/genital-sores).

## Diagnosis

### Testing

Testing is the only way to know whether you have an STI. A doctor, nurse or sexual health clinic will ask a few routine, private questions about symptoms and sexual contacts, so they can offer the right tests. Tests are usually quick and often painless:

- **a urine sample**;
- **swabs**, often self-collected, from the vagina, penis, throat or anus;
- **blood tests**, for example for syphilis, HIV and hepatitis;
- **a look at the skin** for sores, warts, lice or a rash.

The NHS explains that sexual health clinics are confidential, and some services offer home test kits. Some infections take time to show up on tests, so a clinic may advise repeating a test later. The CDC recommends testing for other STIs when one is found, because they often occur together.

**How often to test:** a check with each new partner, after sex without a condom, and at least yearly if you have new or several partners is a common approach. People in some groups may be advised to test more often.

**What else it can be:** many symptoms have other causes, such as [bacterial vaginosis](/sexual-health/womens-health/bacterial-vaginosis), [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis), urinary tract infections, [balanitis](/sexual-health/mens-health/balanitis) or skin conditions. Testing sorts these out.

## Conventional medical treatment

Treatment depends on the infection:

- **Bacterial STIs** are usually cured with antibiotics prescribed by a doctor, sometimes as a single dose or injection.
- **Trichomoniasis** is cured with a specific type of antibiotic.
- **Viral STIs** are managed with antiviral medicines: herpes outbreaks can be shortened, HIV can be controlled so it cannot be passed on through sex, and hepatitis B can be controlled. Genital warts can be removed.
- **Pubic lice and scabies** are treated with creams, lotions or tablets that kill the parasites.

The NHS advises finishing the full course, not having sex until you and your partners have finished treatment, and returning for any follow-up test you are offered. The CDC recommends retesting about 3 months after treatment for chlamydia, gonorrhoea and trichomoniasis, because reinfection is common.

### Partner notification and testing

Current and recent sexual partners need to know so they can be tested and treated, even if they feel well. This protects them, prevents serious complications and stops the infection being passed back. Clinics can help notify partners, and the NHS notes this can be done without naming you. In some countries a doctor can give you treatment to pass to a partner.

### Complications

Untreated STIs can cause:

- [pelvic inflammatory disease](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease), long-term pelvic pain, ectopic pregnancy and [female infertility](/sexual-health/fertility-infertility/female-infertility);
- painful infection of the testicles ([epididymitis](/sexual-health/mens-health/epididymitis));
- a higher chance of getting or passing on HIV;
- damage to the heart, brain, eyes and nerves (late syphilis);
- cancers linked to HPV.

**Pregnancy and newborns:** WHO describes how STIs passed from mother to child can cause stillbirth, newborn death, low birth weight, prematurity, sepsis, newborn eye infection and birth defects. WHO estimates that in 2022 about 1.1 million pregnant women had syphilis, resulting in more than 390,000 adverse birth outcomes. Testing in pregnancy is offered so infections can be treated early.

## Lifestyle and prevention

- **Use condoms** for vaginal and anal sex, and a condom or dental dam for oral sex. WHO describes correct, consistent condom use as one of the most effective ways to prevent STIs, including HIV, though condoms do not fully protect against infections spread from skin outside the area they cover, such as herpes and syphilis.
- **Get vaccinated** where offered: vaccines protect against HPV and hepatitis B, and the CDC also recommends hepatitis A vaccination for some people.
- **Test regularly**, especially with new partners, and ask partners to test too.
- **HIV prevention medicine (PrEP)** is available for people at higher risk of HIV in many countries. WHO also recommends an antibiotic taken after sex (post-exposure prophylaxis, often called doxy-PEP) as an option to prevent syphilis and chlamydia for men who have sex with men and transgender women.
- **Do not share sex toys**, or wash them and use a new condom for each person.
- **Talk openly** with partners about testing and safer sex; it is a normal part of caring for each other.
- **Alcohol and drugs:** keeping to lower amounts makes it easier to stick to safer-sex choices.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is based on the idea that highly diluted substances can prompt the body to heal itself. Some people look to it for genital discomfort or recurrent symptoms.

S> The US National Center for Complementary and Integrative Health (NCCIH) states there is little evidence that homoeopathy is effective for any specific health condition, and that Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There is no good evidence that it clears any STI.

!> This approach cannot treat an STI and does not replace testing or medical treatment. Untreated infections can cause infertility, pregnancy problems and long-term harm, and can be passed to partners. Tell your doctor about anything you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda is a traditional Indian system of medicine that takes a whole-person view, explaining illness as an imbalance of the body's doshas and using diet, daily routine and plant-based (and sometimes mineral or metal) preparations.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few and most studies are small or poorly designed. There is no reliable evidence that Ayurvedic preparations clear sexually transmitted infections.

!> This approach cannot treat the infection and is not a substitute for antibiotics, antivirals or other medical treatment. NCCIH warns that some Ayurvedic products have been found to contain lead, mercury or arsenic. Be wary of any product sold as a remedy for STIs or sexual problems.

## Herbal medicine: traditional use and evidence

T> Many cultures have used herbal washes, teas and creams for genital itching, discharge or soreness.

S> There is no reliable clinical evidence that any plant product clears a sexually transmitted infection. Washes and douches can also upset the natural balance of the vagina.

!> Plant products cannot treat an STI or replace medical treatment, and using them can delay testing while an infection does harm or spreads. Some products interact with prescribed medicines or are unsafe in pregnancy, so speak to a doctor or pharmacist first.

## When to see a doctor

- **Routine (soon):** any symptom listed above; a partner tells you they have an STI; sex without a condom with a new or casual partner; or you would simply like a check-up.
- **Specialist:** sexual health clinics specialise in STIs, and many do not need a referral.
- **Urgent (same day):** lower tummy pain with fever, pain during sex with fever or unusual bleeding, a painful swollen testicle, a rash with fever, or symptoms during pregnancy.
- **HIV exposure:** if you think you were recently exposed to HIV, seek care straight away and ask about post-exposure prophylaxis (PEP), which works best when started as soon as possible.

E> Severe tummy pain with fainting or shoulder-tip pain (possible ectopic pregnancy), sudden severe testicle pain, or sudden loss of vision with a rash is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Frequently asked questions

### Can I have an STI without any symptoms?

Yes. WHO states that most curable STIs cause no symptoms. You can still pass the infection on and develop complications, which is why testing matters even when you feel well.

### How soon after sex should I get tested?

Some infections take time to show on tests. The NHS suggests waiting about 7 weeks after unprotected sex if you have no symptoms, but you should be seen sooner if you have symptoms or were exposed to HIV. A clinic can advise you and may repeat a test later.

### Is STI testing painful?

Usually not. Most tests use a urine sample, a self-taken swab or a blood test. A clinician may look at the genital area if you have symptoms.

### Will my results be kept private?

Sexual health services are confidential. The NHS notes that clinics do not share your information outside the clinic without your permission, though rules differ between countries, so you can always ask how your information is used.

### Do condoms protect against all STIs?

Condoms greatly lower the risk of most STIs, including HIV, when used correctly every time. They give less protection against infections spread from skin they do not cover, such as herpes, syphilis, pubic lice and scabies.

### Can I get an STI from oral sex?

Yes. Gonorrhoea, chlamydia, syphilis and herpes can all be passed on through oral sex. Using a condom or dental dam lowers the risk, and throat swabs can be part of testing.

### If I have been treated, can I get the same STI again?

Yes. Treatment does not make you immune. Reinfection is common if a partner has not been treated, which is why partners need treatment and retesting is often advised after about 3 months.

### Do I have to tell my partners?

Partners need to know so they can be tested and treated. If telling them yourself is difficult, a clinic can help, and in many places can notify them without naming you.

### Can STIs affect pregnancy?

Yes. Some STIs can cause miscarriage, premature birth, stillbirth or infection in the baby. Tests are offered in pregnancy, and treatment protects both parent and baby.

### Can home or traditional remedies clear an STI?

No. There is no reliable evidence that homoeopathic, Ayurvedic or plant products clear any STI. Testing and prescribed treatment are needed, and delay can cause lasting harm.`,
    references: refs(
      WHO_STI,
      "Sexually transmitted infections (STIs) – NHS (UK), 2024. https://www.nhs.uk/conditions/sexually-transmitted-infections-stis/",
      CDC_STI_2021,
      CDC_CHLAMYDIA,
      "Syphilis fact sheet – World Health Organization, 2025. https://www.who.int/news-room/fact-sheets/detail/syphilis",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["chlamydia", "gonorrhoea", "syphilis", "hiv", "genital-herpes", "pelvic-inflammatory-disease"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "chlamydia",
    summary: "Chlamydia is one of the most common sexually transmitted infections. Most people have no symptoms, but untreated it can cause pelvic inflammatory disease, infertility and problems in pregnancy. A simple urine test or swab finds it, and antibiotics cure it.",
    seoTitle: "Chlamydia: symptoms, testing and treatment",
    seoDescription: "Chlamydia in women and men: why most people have no symptoms, how it spreads, simple tests, antibiotic treatment, partner testing and pregnancy risks.",
    facts: `Caused by: the bacterium Chlamydia trachomatis
Often: no symptoms at all
Test: a urine sample or swab (often self-collected)
Treatment: antibiotics prescribed by a doctor; partners need treatment too`,
    body: `## Overview

**Medical name:** chlamydia (genital *Chlamydia trachomatis* infection).

Chlamydia is a sexually transmitted infection caused by bacteria. It can infect the cervix, urethra (the tube urine passes through), rectum, throat and eyes. It belongs to the reproductive and urinary systems and affects **everyone** who is sexually active.

It is very common. WHO estimates there were about 128.5 million new infections among adults aged 15 to 49 worldwide in 2020. healthdirect Australia describes it as the most frequently reported infectious disease in Australia, with sexually active people under 30 at highest risk.

i> Chlamydia is easy to test for and cure. Most people who have it feel completely well, so a test is the only way to know.

## Symptoms

The NHS states that most people with chlamydia do not have any symptoms. If symptoms appear, they can start from about a week to several months after infection.

**Symptoms in people with a vagina** can include:

- unusual vaginal discharge;
- bleeding after sex or between periods;
- pain or burning when passing urine;
- pain in the lower tummy, or pain during sex.

**Symptoms in people with a penis** can include:

- white, cloudy or watery discharge from the tip of the penis;
- burning or itching in the urethra, or pain when passing urine;
- pain and swelling in the testicles.

**Other sites:** infection in the rectum can cause pain, discharge or bleeding; infection in the eyes can cause redness and discharge (conjunctivitis). WHO notes that throat infections usually cause no symptoms.

**Needs urgent attention:** lower tummy pain with fever, pain during sex with bleeding, or a painful swollen testicle.

## Causes

Chlamydia is caused by the bacterium *Chlamydia trachomatis*.

### How it spreads

The NHS explains that chlamydia spreads through:

- vaginal, anal or oral sex without a condom;
- genital contact, and vaginal fluid or semen on sex toys or hands;
- from a pregnant person to the baby during birth.

It is not spread by kissing, hugging, sharing towels or toilet seats. People without symptoms can still pass it on.

## Risk factors

- being sexually active and younger, especially under 25;
- a new partner, or more than one partner;
- sex without condoms;
- a partner with chlamydia or another STI;
- a past STI.

## Types and classification

- **Uncomplicated chlamydia:** infection of the cervix, urethra, rectum or throat.
- **Complicated chlamydia:** infection that has spread, for example to the womb and fallopian tubes ([pelvic inflammatory disease](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease)) or the tube behind the testicle ([epididymitis](/sexual-health/mens-health/epididymitis)).
- **Lymphogranuloma venereum (LGV):** WHO describes this rarer strain, which can cause genital ulcers, swollen lymph nodes and inflammation of the rectum, and has resurged in some countries, especially among men who have sex with men. It needs a specific laboratory test.
- **Newborn infection:** eye infection or pneumonia caught during birth.

## Diagnosis

### Testing

Chlamydia is diagnosed with a nucleic acid amplification test (NAAT), a sensitive laboratory test that detects the bacteria's genetic material. The CDC describes it as the recommended test. Samples include:

- a vaginal swab, which people can usually take themselves;
- a first-catch urine sample or a swab for people with a penis;
- swabs from the rectum or throat, depending on the kind of sex you have had.

A blood test cannot detect chlamydia. The NHS notes that tests are available at sexual health clinics and GPs, and home kits are available in some places. The CDC recommends testing for HIV, gonorrhoea and syphilis at the same time.

**Screening:** the CDC recommends yearly screening for sexually active women under 25, and for older women at higher risk; screening in pregnancy for those under 25 or at higher risk; and yearly rectal screening for men who have receptive anal sex with men.

**What else it can be:** [gonorrhoea](/sexual-health/sti-genital-infections/gonorrhoea), [Mycoplasma genitalium](/sexual-health/sti-genital-infections/mycoplasma-genitalium), [trichomoniasis](/sexual-health/sti-genital-infections/trichomoniasis), [bacterial vaginosis](/sexual-health/womens-health/bacterial-vaginosis), [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis) and urinary tract infections.

## Conventional medical treatment

Chlamydia is cured with **antibiotics** prescribed by a doctor. WHO and healthdirect describe treatment with a tetracycline-class or macrolide antibiotic, given either as a single dose or as a course of tablets. The CDC prefers a course of a tetracycline-class antibiotic, which works well for genital, rectal and throat infection. Tetracycline-class antibiotics are not used later in pregnancy, so a different antibiotic is chosen.

After treatment:

- avoid vaginal, anal and oral sex for 7 days after single-dose treatment or until a course is finished and symptoms have gone, and until partners have been treated;
- retest about 3 months later, as the CDC and healthdirect advise, because reinfection is common;
- if you are pregnant, a test of cure is recommended about 4 weeks after treatment.

### Partner notification and testing

Current and recent partners need testing and treatment, even without symptoms. The CDC advises that partners from the 60 days before symptoms or diagnosis be checked and treated, and that the most recent partner always be treated. Clinics can help notify partners, and in some countries (including parts of Australia and the US) a doctor can provide treatment for you to give to your partner.

### Complications

Untreated chlamydia can cause:

- **in women and people with a womb:** pelvic inflammatory disease, long-term pelvic pain, [female infertility](/sexual-health/fertility-infertility/female-infertility) and ectopic pregnancy (a pregnancy outside the womb);
- **in men and people with testicles:** painful infection of the testicles and epididymis, which WHO says rarely causes infertility;
- **in anyone:** reactive arthritis (joint pain), eye inflammation, rectal inflammation and a higher risk of HIV.

**Pregnancy and newborns:** WHO notes untreated chlamydia in pregnancy can cause preterm birth and low birth weight, and the baby can develop an eye infection or pneumonia. Testing and treatment in pregnancy prevent this; the CDC notes that the eye ointment given to newborns does not reliably prevent chlamydial eye infection.

## Lifestyle and prevention

- Use condoms for vaginal and anal sex, and a condom or dental dam for oral sex.
- Test yearly, and with each new partner, especially if you are under 25.
- Do not share sex toys, or wash them and cover them with a new condom for each person.
- Make sure partners are treated before having sex again, to avoid catching it back.
- Talk with partners about testing; it is a routine part of a healthy sex life.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms, such as discharge or burning.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it clears chlamydia.

!> This approach cannot treat chlamydia and is not a substitute for antibiotics. Because chlamydia often has no symptoms, feeling better is not a sign it has gone, and untreated infection can lead to infertility.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally describes genital discharge and burning as an imbalance of the doshas, and uses diet, hygiene and plant-based preparations.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations clear chlamydia.

!> This approach cannot treat the infection or replace medical treatment. Some Ayurvedic products have been found to contain lead, mercury or arsenic, which is a particular concern in pregnancy.

## Herbal medicine: traditional use and evidence

T> Herbal washes, douches and teas have traditionally been used for genital discomfort and discharge.

S> No good clinical evidence shows that any plant product clears chlamydia. Douching can disturb the natural balance of the vagina.

!> Plant products cannot treat chlamydia or replace medical treatment. Some interact with prescribed medicines or are unsafe in pregnancy, so check with a doctor or pharmacist.

## When to see a doctor

- **Routine (soon):** symptoms listed above, a partner with chlamydia, a new partner, or sex without a condom.
- **Specialist:** a sexual health clinic, or a gynaecologist or urologist for complications.
- **Urgent (same day):** lower tummy pain with fever, pain during sex with unusual bleeding, a painful swollen testicle, or symptoms in pregnancy.

E> Severe lower tummy pain with fainting, dizziness or shoulder-tip pain, especially if you could be pregnant, can be an ectopic pregnancy. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Frequently asked questions

### How would I know if I have chlamydia?

Most people have no symptoms, so the only way to know is a test. Testing is quick, often uses a urine sample or self-taken swab, and is confidential.

### Can chlamydia go away on its own?

You should not rely on it going away. Infection can persist for months or longer without symptoms, causing damage and spreading to partners. Antibiotics cure it reliably.

### Can I have sex during treatment?

No. Avoid all sex for 7 days after single-dose treatment, or until a course is finished, and until your partners have also been treated.

### Does chlamydia cause infertility?

It can. Untreated infection can spread to the womb and fallopian tubes and cause pelvic inflammatory disease, which can lead to infertility or ectopic pregnancy. Early testing and treatment greatly lower this risk.

### Can men get complications from chlamydia?

Yes. It can cause painful infection of the testicles and epididymis, and joint and eye inflammation. WHO notes it rarely causes infertility in men.

### Can I catch chlamydia from oral sex?

Yes, though throat infection usually causes no symptoms. Using a condom or dental dam lowers the risk.

### Why should I be retested after treatment?

Reinfection is common, often from an untreated partner. The CDC and healthdirect advise retesting about 3 months after treatment.

### What if I am pregnant?

Testing is often offered in pregnancy. Treatment is safe and protects the baby from eye and lung infections; a test of cure is usually done about 4 weeks after treatment.

### Can traditional remedies clear chlamydia?

No. There is no reliable evidence that homoeopathic, Ayurvedic or plant products clear chlamydia. Antibiotics prescribed by a doctor are needed.`,
    references: refs(
      "Chlamydia fact sheet – World Health Organization, 2025. https://www.who.int/news-room/fact-sheets/detail/chlamydia",
      CDC_CHLAMYDIA,
      "Chlamydia – NHS (UK), 2024. https://www.nhs.uk/conditions/chlamydia/",
      "Chlamydia – healthdirect Australia, 2024. https://www.healthdirect.gov.au/chlamydia",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["gonorrhoea", "pelvic-inflammatory-disease", "epididymitis", "mycoplasma-genitalium", "sexually-transmitted-infections", "female-infertility"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "gonorrhoea",
    summary: "Gonorrhoea is a common bacterial sexually transmitted infection. Many people have no symptoms, especially in the throat, rectum or cervix. It is treated with antibiotics, but the bacteria are becoming resistant, so testing, follow-up and partner treatment matter.",
    seoTitle: "Gonorrhoea: symptoms, testing, treatment and resistance",
    seoDescription: "Gonorrhoea in women and men: symptoms, why many have none, testing, antibiotic treatment, rising drug resistance, partner testing and pregnancy risks.",
    facts: `Also called: gonorrhea, the clap
Caused by: the bacterium Neisseria gonorrhoeae
Often: no symptoms, especially in women and in throat or rectal infection
Concern: growing antibiotic resistance; follow-up testing is important`,
    body: `## Overview

**Medical name:** gonorrhoea (*Neisseria gonorrhoeae* infection). **Common names:** gonorrhea, the clap.

Gonorrhoea is a sexually transmitted infection caused by bacteria. It can infect the cervix, urethra, rectum, throat and eyes. It belongs to the reproductive and urinary systems and affects **everyone** who is sexually active.

WHO estimates 82.4 million new infections among adults aged 15 to 49 in 2020. It is most common among adolescents and young people, men who have sex with men, sex workers and transgender women.

!> Gonorrhoea is becoming resistant to antibiotics. WHO describes this as a serious and growing problem that risks making it untreatable, so it is important to test, finish treatment, attend follow-up and make sure partners are treated.

## Symptoms

WHO notes that most infections have no symptoms, including most infections in women, most anal infections and many throat infections. When symptoms occur, they usually start 1 to 14 days after sex.

**Symptoms in people with a penis** (NHS, WHO):

- discharge from the penis;
- pain or burning when passing urine;
- sore, painful or swollen testicles.

**Symptoms in people with a vagina:**

- unusual vaginal discharge, which may be yellow or green;
- pain or burning when passing urine;
- lower tummy or pelvic pain;
- bleeding between periods or after sex.

**Other sites:** the rectum (discharge, pain or itching), the throat (usually no symptoms, sometimes soreness) and the eyes (painful red eyes with discharge).

**Needs urgent attention:** lower tummy pain with fever, a painful swollen testicle, painful red eyes, or joint pain with a rash and fever.

## Causes

Gonorrhoea is caused by the bacterium *Neisseria gonorrhoeae*.

### How it spreads

The NHS explains that it spreads through vaginal fluid and semen during vaginal, anal or oral sex without a condom, by sharing sex toys that are not washed and covered with a new condom, and from a pregnant person to the baby during birth. People without symptoms can still pass it on. It is not spread by kissing on the cheek, hugging, sharing cups or toilet seats.

## Risk factors

- younger age;
- a new partner, or more than one partner;
- sex without condoms, including oral sex;
- a partner with gonorrhoea or another STI;
- a past STI;
- sex with partners from countries where resistant strains are more common, which the CDC notes is relevant to testing and treatment.

## Types and classification

- **Uncomplicated infection** of the urethra, cervix, rectum or throat.
- **Complicated infection** that has spread to the womb and tubes ([pelvic inflammatory disease](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease)), testicles ([epididymitis](/sexual-health/mens-health/epididymitis)) or prostate ([prostatitis](/sexual-health/mens-health/prostatitis)).
- **Disseminated gonococcal infection (DGI):** an uncommon spread through the bloodstream. The CDC notes it can cause skin spots and painful or swollen joints and, rarely, infection of the brain lining or heart valves, and often needs hospital care.
- **Newborn eye infection** caught during birth.

## Diagnosis

### Testing

The CDC and WHO describe nucleic acid amplification tests (NAATs) as the most sensitive tests. Samples include:

- a first-catch urine sample or swab for people with a penis;
- a vaginal or cervical swab, often self-collected;
- throat and rectal swabs, depending on the kind of sex you have had.

**Culture tests** grow the bacteria in a laboratory to see which antibiotics still work. STI Guidelines Australia advises collecting samples for culture from all infected sites before treatment, without delaying treatment. Culture is especially important if treatment may have failed.

The CDC recommends yearly screening for sexually active women under 25 and for men who have sex with men (more often if at higher risk). People with gonorrhoea should also be tested for chlamydia, syphilis and HIV.

**What else it can be:** [chlamydia](/sexual-health/sti-genital-infections/chlamydia), [Mycoplasma genitalium](/sexual-health/sti-genital-infections/mycoplasma-genitalium), [trichomoniasis](/sexual-health/sti-genital-infections/trichomoniasis), urinary tract infections and other causes of [penile discharge](/sexual-health/mens-health/penile-discharge) or [vaginal discharge](/sexual-health/womens-health/vaginal-discharge).

## Conventional medical treatment

Gonorrhoea is treated with **antibiotics**, started as soon as possible. WHO and the CDC describe a cephalosporin antibiotic, usually given as a single injection, as the preferred treatment. Chlamydia is often treated at the same time unless it has been ruled out. Treatment choices differ between countries because resistance patterns differ; Australia's guidelines, for example, recommend two antibiotics together for most people.

**Antimicrobial resistance:** WHO reports high resistance to quinolones, macrolides and extended-spectrum cephalosporins in surveillance data. The CDC notes that older treatments are no longer recommended and that suspected treatment failures should be reported to public health authorities. STI Guidelines Australia notes that reduced response to first-line treatment is emerging in urban Australia and that throat infections are the most likely to fail treatment. This is why self-treatment or using leftover antibiotics is unsafe.

**After treatment:**

- avoid all sex for 7 days after treatment and until partners have been treated and symptoms have gone;
- a **test of cure** is advised in some situations: the CDC recommends it for throat infections 7 to 14 days after treatment, the NHS advises returning about a week after treatment, and Australian guidelines recommend it about 2 weeks after treatment at each infected site;
- **retest about 3 months later**, because reinfection is common;
- return promptly if symptoms do not settle within a few days.

### Partner notification and testing

The CDC advises that partners from the previous 60 days be tested and treated; Australian guidelines use 2 months. Partners need treatment even if they feel well. Clinics can help notify partners, sometimes without naming you.

### Complications

Untreated gonorrhoea can cause:

- **in women and people with a womb:** pelvic inflammatory disease, ectopic pregnancy and [female infertility](/sexual-health/fertility-infertility/female-infertility);
- **in men and people with testicles:** epididymitis, scrotal swelling and prostatitis; WHO notes its effect on male fertility is uncertain;
- **in anyone:** spread to the skin, joints, heart or brain (DGI), and a higher risk of getting and passing on HIV.

**Pregnancy and newborns:** the NHS notes gonorrhoea in pregnancy raises the risk of premature birth and low birth weight. Babies can develop a serious eye infection during birth, which WHO says can lead to blindness if untreated; eye ointment given to newborns helps prevent it. Testing and treatment before birth protect the baby.

## Lifestyle and prevention

- Use condoms for vaginal and anal sex, and a condom or dental dam for oral sex.
- Test regularly, especially with new partners.
- Finish treatment, go to follow-up tests, and make sure partners are treated before having sex again.
- Never use leftover or borrowed antibiotics; this encourages resistance.
- Do not share sex toys, or wash them and use a new condom for each person.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms, such as discharge or burning.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it clears gonorrhoea.

!> This approach cannot treat gonorrhoea and is not a substitute for antibiotics. Delay allows the infection to cause complications and spread, and inadequately treated infection adds to the problem of resistance.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally describes burning urination and discharge as an imbalance of the doshas, and uses diet, fluids and plant-based preparations.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations clear gonorrhoea.

!> This approach cannot treat the infection or replace medical treatment. Some Ayurvedic products have been found to contain lead, mercury or arsenic.

## Herbal medicine: traditional use and evidence

T> Herbal teas and washes have traditionally been used for burning urination and genital discharge.

S> No good clinical evidence shows that any plant product clears gonorrhoea.

!> Plant products cannot treat gonorrhoea or replace prescribed antibiotics. Some interact with medicines or are unsafe in pregnancy. Be wary of products sold online that claim to clear STIs.

## When to see a doctor

- **Routine (soon):** symptoms listed above, a partner with gonorrhoea, a new partner, or sex without a condom.
- **Specialist:** a sexual health clinic, especially if symptoms continue after treatment.
- **Urgent (same day):** lower tummy pain with fever, a painful swollen testicle, painful red eyes with discharge, joint pain with a rash and fever, or symptoms in pregnancy.

E> A newborn with red, swollen eyes or discharge in the first weeks of life, or anyone with severe tummy pain and fainting, needs emergency care. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Frequently asked questions

### Can I have gonorrhoea without symptoms?

Yes. WHO states that most infections have no symptoms, including most infections in women and in the throat or rectum. Testing is the only way to know.

### What does antibiotic resistance mean for me?

It means some antibiotics no longer work against gonorrhoea. Doctors use the treatments that still work, and follow-up tests check the infection has gone. Finishing treatment and avoiding leftover antibiotics help slow resistance.

### Why might I need a test after treatment?

A test of cure checks that treatment worked, which matters more as resistance grows, especially for throat infections. A retest at about 3 months checks for reinfection.

### Can gonorrhoea be caught from oral sex?

Yes. Throat infection is common, usually has no symptoms and is harder to treat. Condoms and dental dams lower the risk.

### Can I have sex after treatment?

Wait at least 7 days after treatment, until symptoms have gone, and until partners have been treated. Your clinic may advise waiting for a test of cure.

### Can gonorrhoea affect fertility?

Yes, in women it can cause pelvic inflammatory disease, which can lead to infertility or ectopic pregnancy. In men it can cause epididymitis; WHO notes its effect on male fertility is uncertain.

### Is gonorrhoea dangerous for babies?

It can be. A baby can develop a serious eye infection at birth that can damage sight. Testing and treatment in pregnancy, and eye ointment at birth, protect the baby.

### Do my partners need treatment if they feel well?

Yes. Most infections have no symptoms. Treating partners protects them and stops the infection coming back to you.

### Can traditional remedies clear gonorrhoea?

No. There is no reliable evidence that homoeopathic, Ayurvedic or plant products clear gonorrhoea. It needs prescribed antibiotics and follow-up.`,
    references: refs(
      "Gonorrhoea (Neisseria gonorrhoeae infection) fact sheet – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/gonorrhoea-(neisseria-gonorrhoeae-infection)",
      CDC_GONORRHOEA,
      "Gonorrhoea – NHS (UK), 2024. https://www.nhs.uk/conditions/gonorrhoea/",
      "Gonorrhoea (the clap) – healthdirect Australia, 2025. https://www.healthdirect.gov.au/gonorrhoea-the-clap",
      "Gonorrhoea – Australian STI Management Guidelines for Use in Primary Care (ASHM), accessed 2026. https://sti.guidelines.org.au/sexually-transmissible-infections/gonorrhoea/",
      WHO_STI,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["chlamydia", "pelvic-inflammatory-disease", "epididymitis", "penile-discharge", "sexually-transmitted-infections", "mycoplasma-genitalium"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "syphilis",
    summary: "Syphilis is a bacterial sexually transmitted infection that develops in stages. Its first sign is often a painless sore that heals by itself while the infection stays. Untreated, it can damage the heart, brain, eyes and nerves and harm a baby in pregnancy. A blood test finds it, and antibiotics cure it.",
    seoTitle: "Syphilis: stages, symptoms, testing and treatment",
    seoDescription: "Syphilis in women and men: its stages, painless sores and rash, blood tests, antibiotic treatment, partner testing, and why testing in pregnancy matters.",
    facts: `Caused by: the bacterium Treponema pallidum
First sign: often a painless sore that heals on its own
Test: a blood test, sometimes with a swab from a sore
Pregnancy: testing is offered to protect the baby; treatment is safe`,
    body: `## Overview

**Medical name:** syphilis (*Treponema pallidum* infection).

Syphilis is a sexually transmitted infection caused by bacteria. It starts at the place of contact, such as the genitals, anus or mouth, but can spread through the whole body. It affects **everyone** who is sexually active, and it can pass from a pregnant person to the baby (congenital syphilis).

WHO estimates that 8 million adults aged 15 to 49 acquired syphilis in 2022, and states that most infections are asymptomatic or unrecognised. healthdirect Australia reports that cases in Australia have increased significantly over the past 10 years. Gay, bisexual and other men who have sex with men are disproportionately affected.

i> Syphilis is curable with antibiotics, especially when found early. Because symptoms are often missed or fade, regular testing is the best protection.

## Symptoms

Syphilis develops in stages, and symptoms can be mild, painless or unnoticed.

**Primary stage:** a firm, usually painless sore (chancre) where the bacteria entered, such as the penis, vagina, cervix, anus, mouth or lips. healthdirect notes it appears 10 to 90 days after infection. WHO notes it is often unnoticed, especially inside the vagina, anus or mouth. It heals without treatment, but the infection remains.

**Secondary stage:** weeks later, a non-itchy rash, often on the palms of the hands and soles of the feet; white or grey patches in the mouth or moist areas; flu-like illness, swollen glands, patchy hair loss and tiredness. The NHS also lists warty growths on the genitals or anus. These fade without treatment too.

**Latent stage:** no symptoms, but the infection is still present and found only by blood tests.

**Tertiary (late) stage:** healthdirect notes it develops in about 1 in 3 people with untreated latent syphilis, often years later, and can damage the heart, brain, nerves, eyes, bones and other organs.

**At any stage**, the CDC notes syphilis can affect the brain and nerves (neurosyphilis), the eyes (ocular syphilis) or hearing and balance (otosyphilis), which can cause permanent loss of vision or hearing.

## Causes

Syphilis is caused by the bacterium *Treponema pallidum*.

### How it spreads

The NHS explains that syphilis spreads mainly through vaginal, anal or oral sex, including contact with a sore or rash. It can also pass to an unborn baby during pregnancy, through shared drug-injecting equipment and, rarely, through blood transfusions or transplants (donations are screened in many countries). Condoms lower the risk, but WHO notes transmission can still occur from areas a condom does not cover.

## Risk factors

- a new partner, or several partners;
- sex without condoms;
- being a man who has sex with men;
- a past STI, or HIV;
- sharing drug-injecting equipment;
- for babies: a pregnant parent with untreated syphilis.

## Types and classification

- **Early syphilis:** primary, secondary and early latent stages, when it is most infectious.
- **Late syphilis:** late latent and tertiary stages.
- **Neurosyphilis, ocular syphilis and otosyphilis:** involvement of the nervous system, eyes or ears, which can happen at any stage.
- **Congenital syphilis:** infection passed to a baby before birth. WHO lists possible effects including rash, organ inflammation, anaemia, bone and joint problems, blindness, deafness, meningitis, developmental delay and seizures, some of which appear only later in life.

## Diagnosis

### Testing

The CDC explains that diagnosis usually needs **two types of blood test**: a treponemal test, which confirms infection and usually stays positive for life, and a non-treponemal test, which shows activity and is used to track treatment. A swab from a sore can also detect the bacteria. WHO notes that rapid tests can give results within minutes so treatment can start at the same visit.

Antibodies take time to develop, so healthdirect advises repeating a negative test after about 2 weeks if exposure was very recent. A lumbar puncture (spinal fluid test) may be needed if there are signs affecting the brain or nerves. People with syphilis should be tested for HIV and other STIs.

**Testing in pregnancy:** WHO recommends testing at the first antenatal visit. In Australia, healthdirect describes testing at the first visit, at 28 to 32 weeks and at 36 weeks, with retesting after birth for those at high risk. WHO also advises at least yearly testing for people at higher risk.

**What else it can be:** [genital herpes](/sexual-health/sti-genital-infections/genital-herpes) and other causes of [genital sores](/sexual-health/sti-genital-infections/genital-sores); the rash can look like many skin conditions.

## Conventional medical treatment

Syphilis is cured with **antibiotics**. WHO and the CDC describe a penicillin-class antibiotic given by injection as the preferred treatment at every stage. The type and length of treatment depend on the stage; later stages need more treatment. Other antibiotics may be used for people with a penicillin allergy, but in pregnancy penicillin is the only treatment proven to prevent infection of the baby, so the CDC advises that people with a penicillin allergy be desensitised (carefully helped to tolerate it) in hospital.

**What to expect:**

- within about 24 hours of the first treatment some people get fever, headache and aches (the Jarisch–Herxheimer reaction). The CDC notes this is a reaction to the bacteria dying, not an allergy, and should not delay treatment;
- avoid all sex until treatment is complete; the NHS advises waiting until 2 weeks after you and your partner finish treatment, while healthdirect advises at least 7 days and until symptoms have gone;
- **follow-up blood tests** check that treatment has worked: healthdirect describes tests at 3, 6 and 12 months.

### Partner notification and testing

Partners need testing and often treatment, even if their tests are negative. The CDC advises presumptive treatment for partners exposed within about 90 days of an early-stage diagnosis. healthdirect advises telling partners from the past 12 months. Clinics can help notify partners, and the NHS notes this can be done without naming you.

### Complications

Untreated syphilis can cause:

- damage to the heart and blood vessels, brain, spinal cord and nerves, sometimes many years later;
- permanent loss of vision or hearing;
- a higher risk of getting and passing on HIV.

**Pregnancy:** WHO states that 50 to 80 per cent of pregnancies with untreated, late-treated or incorrectly treated syphilis have adverse outcomes, including miscarriage, stillbirth, premature birth, low birth weight, newborn death and lifelong problems for the child. Treating the parent early prevents most of this.

## Lifestyle and prevention

- Use condoms for vaginal and anal sex, and condoms or dental dams for oral sex, while knowing they do not cover all skin.
- Test regularly; WHO advises at least yearly testing for people at higher risk, and more often may be advised.
- Go to every antenatal appointment and accept syphilis testing in pregnancy.
- Do not share needles or drug-injecting equipment.
- Make sure partners are tested and treated before having sex again.
- WHO recommends an antibiotic taken after sex (doxy-PEP) as an option to prevent syphilis for men who have sex with men and transgender women; ask a sexual health service whether it is suitable for you.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms, and some people use it for skin rashes or sores.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it clears syphilis.

!> This approach cannot treat syphilis and is not a substitute for antibiotics. Sores and rashes fade without treatment while the infection continues to damage the body or a developing baby.

## Ayurveda: traditional understanding and evidence

T> Ayurveda takes a whole-person view, explaining skin eruptions and sores as an imbalance of the doshas, and uses diet, daily routine and plant-based (and sometimes mineral or metal) preparations.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations clear syphilis.

!> This approach cannot treat syphilis or replace medical treatment. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic at harmful levels, which is a particular danger in pregnancy.

## Herbal medicine: traditional use and evidence

T> Herbal washes, oils and creams have traditionally been used to soothe genital sores and rashes.

S> There is no good clinical evidence that any plant product clears syphilis. Penicillin-class antibiotics are the treatment WHO recommends.

!> Plant products cannot treat syphilis or replace prescribed antibiotics. Some interact with medicines or are unsafe in pregnancy. Do not delay testing or treatment.

## When to see a doctor

- **Routine (soon):** any genital, anal or mouth sore, even if painless or healed; an unexplained rash on the palms or soles; a partner with syphilis; or if you would like a test.
- **Specialist:** a sexual health clinic, or an infectious diseases, eye or ear specialist if those areas are affected.
- **Urgent (same day):** any new sore, rash or symptom in pregnancy; changes in vision or hearing; a severe headache, confusion or weakness.

E> Sudden loss of vision, sudden hearing loss, severe headache with a stiff neck, confusion or weakness on one side of the body is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Frequently asked questions

### The sore has healed. Do I still have syphilis?

Possibly. Syphilis sores heal without treatment while the infection stays in the body and can still be passed on. A blood test is the only way to know.

### Is syphilis curable?

Yes. Antibiotics cure syphilis, and early treatment prevents long-term damage. Damage that has already happened may not be reversible, which is why early testing matters.

### Why will my syphilis test stay positive after treatment?

One type of syphilis blood test usually stays positive for life, even after cure. Doctors use the other type of test to check that treatment has worked.

### Can I catch syphilis from oral sex?

Yes. Contact with a sore or rash during oral, vaginal or anal sex can pass it on. Condoms and dental dams lower but do not remove the risk.

### Why is syphilis testing offered in pregnancy?

Untreated syphilis can cause miscarriage, stillbirth and serious illness in the baby. Treatment during pregnancy is safe and greatly reduces the risk to the baby.

### What is the reaction some people get after treatment?

Some people get fever, headache and aches within about a day of starting treatment. This is called the Jarisch–Herxheimer reaction, is not an allergy and usually settles quickly.

### Can I get syphilis again?

Yes. Treatment does not give immunity. Partners need treatment, and regular testing helps catch any new infection early.

### Do I need follow-up tests?

Yes. Blood tests over the following year check that treatment has worked. Your clinic will explain the schedule.

### Can traditional remedies clear syphilis?

No. There is no reliable evidence that homoeopathic, Ayurvedic or plant products clear syphilis, and some products contain harmful metals. Prescribed antibiotics are needed.`,
    references: refs(
      "Syphilis fact sheet – World Health Organization, 2025. https://www.who.int/news-room/fact-sheets/detail/syphilis",
      CDC_SYPHILIS,
      "Syphilis – NHS (UK), 2026. https://www.nhs.uk/conditions/syphilis/",
      "Syphilis – healthdirect Australia, 2025. https://www.healthdirect.gov.au/syphilis",
      WHO_STI,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["genital-sores", "genital-herpes", "hiv", "sexually-transmitted-infections", "gonorrhoea"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "mycoplasma-genitalium",
    summary: "Mycoplasma genitalium (Mgen) is a bacterial sexually transmitted infection that often causes no symptoms. It can cause urethritis, cervicitis and pelvic inflammatory disease. It is increasingly resistant to antibiotics, so testing is targeted and treatment is guided by resistance tests.",
    seoTitle: "Mycoplasma genitalium (Mgen): symptoms, tests, treatment",
    seoDescription: "Mycoplasma genitalium in women and men: symptoms, who should be tested, antibiotic resistance, resistance-guided treatment, partner testing and complications.",
    facts: `Also called: Mgen, MG
Often: no symptoms
Testing: only for people with symptoms or a partner with Mgen; not routine screening
Concern: high antibiotic resistance; treatment is chosen carefully`,
    body: `## Overview

**Medical name:** *Mycoplasma genitalium* infection. **Common names:** Mgen, MG.

*Mycoplasma genitalium* is a very small bacterium passed on through sex. The CDC describes it as a common sexually transmitted infection that can infect the cervix, urethra (the tube urine passes through) and rectum. It belongs to the reproductive and urinary systems and affects **everyone** who is sexually active.

It is a well-recognised cause of urethritis (inflammation of the urethra). The CDC states that it accounts for about 15 to 20 per cent of non-gonococcal urethritis and about 40 per cent of persistent or recurrent urethritis in men.

!> Mgen has become highly resistant to some antibiotics. Testing and treatment by a doctor or sexual health clinic, with follow-up, is important; self-treatment is unsafe.

## Symptoms

Many people have no symptoms. When symptoms occur, the CDC and Healthy WA (Western Australia Department of Health) describe:

**In people with a penis:**

- discharge from the penis;
- burning or pain when passing urine;
- pain or redness at the opening of the penis;
- pain or swelling in the testicles or scrotum.

**In people with a vagina:**

- unusual vaginal discharge;
- burning when passing urine;
- bleeding after sex or between periods;
- pain in the lower tummy or during sex, which can be signs of spread to the womb and tubes.

Symptoms that keep coming back after treatment for urethritis or cervicitis can be a sign of Mgen.

## Causes

The infection is caused by the bacterium *Mycoplasma genitalium*.

### How it spreads

The CDC explains that it spreads through vaginal or anal sex without a condom, and that spread through oral sex is still being studied. People without symptoms can pass it on. STI Guidelines Australia estimates the chance of passing it to a partner is high: about 40 to 50 per cent for women and for men who have sex with men, and about 30 per cent for heterosexual men.

## Risk factors

- a partner with Mgen;
- a new partner, or several partners;
- sex without condoms;
- a past STI;
- persistent or recurrent urethritis or cervicitis.

## Types and classification

- **Urethritis** in men (inflammation of the urethra), including persistent or recurrent urethritis.
- **Cervicitis** (inflammation of the cervix); see [cervicitis](/sexual-health/womens-health/cervicitis).
- **Pelvic inflammatory disease**: the CDC links Mgen to PID, and Healthy WA notes untreated infection in women can lead to infertility or ectopic pregnancy.
- **Rectal infection**, which is often symptomless.
- **Macrolide-resistant or macrolide-susceptible**: a laboratory classification that guides treatment.

## Diagnosis

### Testing

Mgen is diagnosed with a nucleic acid amplification test (NAAT) on a urine sample or swab. STI Guidelines Australia describes vaginal swabs (clinician- or self-collected) as the most sensitive sample; urine is used for people with a penis, with rectal swabs where relevant. Throat swabs are not recommended.

**Who should be tested:** Mgen is not part of a standard STI check. The CDC and Australian guidelines recommend testing people with persistent or recurrent urethritis or cervicitis, pelvic inflammatory disease or bleeding after sex, and ongoing partners of someone with Mgen. **Screening people without symptoms is not recommended**, partly because of rising resistance and the limited number of effective antibiotics.

**Resistance testing:** where available, the laboratory also checks for genetic markers of resistance to macrolide antibiotics. Australian guidelines recommend this, as it lets treatment be chosen to work.

Testing for other STIs is usually done at the same time.

**What else it can be:** [chlamydia](/sexual-health/sti-genital-infections/chlamydia), [gonorrhoea](/sexual-health/sti-genital-infections/gonorrhoea), [trichomoniasis](/sexual-health/sti-genital-infections/trichomoniasis), urinary tract infections and other causes of [penile discharge](/sexual-health/mens-health/penile-discharge) or [vaginal discharge](/sexual-health/womens-health/vaginal-discharge).

## Conventional medical treatment

Mgen is treated with **antibiotics** chosen by a doctor, usually in two steps:

1. a first antibiotic to reduce the number of bacteria;
2. a second antibiotic chosen according to whether the infection is resistant to macrolides.

The CDC reports that this resistance-guided approach cures more than 90 per cent of infections, and Australian guidelines state it raises first-line cure from about 60 per cent to over 90 per cent. Some of the antibiotics used are not suitable in pregnancy or breastfeeding, so a doctor will consider this.

**Antimicrobial resistance:** the CDC reports macrolide resistance markers in 44 to 90 per cent of infections in the United States, Canada, Western Europe and Australia, and warns that a single course of one macrolide alone can select for resistant strains. STI Guidelines Australia reports macrolide resistance above 60 per cent in Australia (above 80 per cent in men who have sex with men) and rising fluoroquinolone resistance of about 15 to 20 per cent in urban centres.

**After treatment:**

- avoid sex without a condom until you are told the infection has cleared; Australian guidelines advise waiting for a test of cure;
- a **test of cure** may be offered no earlier than 14 to 21 days after treatment ends, as earlier tests can be falsely positive;
- return if symptoms continue.

### Partner notification and testing

Ongoing sexual partners should be tested and treated, even without symptoms, to avoid passing the infection back and forth. The CDC notes partners can be given the same treatment if testing is not possible. Healthy WA notes you can tell partners yourself, ask your clinic to help, or use an anonymous notification service.

### Complications

- **In women and people with a womb:** pelvic inflammatory disease, which can lead to blocked tubes, ectopic pregnancy, infertility and long-term pelvic pain (CDC). The CDC notes possible links to preterm birth and pregnancy loss, though the evidence is less certain.
- **In men and people with a penis:** persistent or recurrent urethritis; the CDC notes long-term effects in men are not known.
- **For everyone:** treatment stops the infection but does not reverse damage already done.

## Lifestyle and prevention

- Use condoms for vaginal and anal sex.
- Make sure ongoing partners are tested and treated before having sex again.
- Attend follow-up and test-of-cure appointments.
- Never take leftover or borrowed antibiotics; this drives resistance.
- Talk with partners about sexual health and testing.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms, such as urinary burning or discharge.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it clears Mgen.

!> This approach cannot treat Mgen and is not a substitute for antibiotics chosen by a doctor. Untreated infection can lead to pelvic inflammatory disease and infertility.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally describes burning urination and discharge as an imbalance of the doshas, and uses diet, fluids and plant-based preparations.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations clear Mgen.

!> This approach cannot treat the infection or replace medical treatment. Some Ayurvedic products have been found to contain lead, mercury or arsenic.

## Herbal medicine: traditional use and evidence

T> Herbal teas and washes have traditionally been used for urinary burning and genital discomfort.

S> No good clinical evidence shows that any plant product clears Mgen.

!> Plant products cannot treat Mgen or replace prescribed antibiotics. Some interact with medicines, including antibiotics, so tell your doctor about anything you take.

## When to see a doctor

- **Routine (soon):** discharge, burning when passing urine, bleeding after sex, or symptoms that come back after STI treatment; or a partner with Mgen.
- **Specialist:** a sexual health clinic, which can arrange resistance testing and follow-up.
- **Urgent (same day):** lower tummy pain with fever, pain during sex with fever, a painful swollen testicle, or symptoms in pregnancy.

E> Severe lower tummy pain with fainting, dizziness or shoulder-tip pain, especially if you could be pregnant, is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Frequently asked questions

### Why was I not tested for Mgen in my routine STI check?

Guidelines do not recommend screening people without symptoms. Testing is offered when there are symptoms, such as recurrent urethritis or cervicitis, or when a partner has Mgen.

### Why is Mgen hard to treat?

It has become resistant to some antibiotics. Doctors now use resistance tests and a two-step treatment so the antibiotic chosen is likely to work.

### Can Mgen come back after treatment?

Yes. The CDC notes reinfection is possible, especially if a partner has not been treated, and resistant infections may not clear with the first antibiotic. Return to your clinic if symptoms continue.

### Do I need a test after treatment?

A test of cure may be advised, especially if symptoms continue or the risk of complications is high. It is usually done 14 to 21 days or more after treatment ends.

### Does my partner need treatment?

Ongoing partners should be tested and treated, even without symptoms, so the infection is not passed back.

### Can Mgen affect fertility?

In women, untreated infection can cause pelvic inflammatory disease, which can lead to infertility or ectopic pregnancy. Long-term effects in men are not known.

### Can I have sex during treatment?

Avoid sex, or at least sex without a condom, until treatment is finished and your clinic confirms the infection has gone. Ask your clinic what applies to you.

### Can traditional remedies clear Mgen?

No. There is no reliable evidence that homoeopathic, Ayurvedic or plant products clear Mgen. Treatment needs carefully chosen antibiotics.`,
    references: refs(
      CDC_MGEN,
      "About Mycoplasma genitalium – Centers for Disease Control and Prevention, 2025. https://www.cdc.gov/mgen/about/index.html",
      "Mycoplasma genitalium – Australian STI Management Guidelines for Use in Primary Care (ASHM), accessed 2026. https://sti.guidelines.org.au/sexually-transmissible-infections/mycoplasma-genitalium/",
      "Mycoplasma genitalium – HealthyWA, Government of Western Australia Department of Health, 2026. https://healthywa.wa.gov.au/Articles/J_M/Mycoplasma-genitalium",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["chlamydia", "gonorrhoea", "pelvic-inflammatory-disease", "cervicitis", "penile-discharge", "sexually-transmitted-infections"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "trichomoniasis",
    summary: "Trichomoniasis is a common sexually transmitted infection caused by a tiny parasite. Most people have few or no symptoms, though it can cause discharge and soreness. It can last for months if untreated and affect pregnancy. A swab or urine test finds it, and a specific antibiotic cures it.",
    seoTitle: "Trichomoniasis: symptoms, testing and treatment",
    seoDescription: "Trichomoniasis in women and men: symptoms, why most have none, how it spreads, testing, antibiotic treatment, partner treatment and pregnancy risks.",
    facts: `Also called: trich, TV (Trichomonas vaginalis)
Caused by: a tiny parasite, Trichomonas vaginalis
Often: few or no symptoms, especially in men
Treatment: a specific antibiotic; partners need treatment too`,
    body: `## Overview

**Medical name:** trichomoniasis (*Trichomonas vaginalis* infection). **Common names:** trich, TV.

Trichomoniasis is a sexually transmitted infection caused by a tiny single-celled parasite, *Trichomonas vaginalis*. It mainly infects the vagina and urethra (the tube urine passes through), and in men can also affect the prostate. It belongs to the reproductive and urinary systems and affects **everyone** who is sexually active.

WHO estimates about 156 million new infections in people aged 15 to 49 in 2020, making it the most common curable STI worldwide. The CDC describes it as the most common non-viral STI.

i> Trichomoniasis is curable. Because most people have few or no symptoms, testing is the only reliable way to know.

## Symptoms

The CDC states that about 70 to 85 per cent of people with trichomoniasis have few or no genital symptoms. The NHS notes symptoms can start 5 to 28 days after infection but sometimes much later.

**In people with a vagina** (NHS, WHO, healthdirect):

- vaginal discharge, which may be yellow-green, frothy or fishy-smelling;
- itching, soreness, redness or swelling around the vagina;
- pain when passing urine or during sex;
- bleeding after sex or between periods;
- lower tummy discomfort.

**In people with a penis:**

- discharge from the penis;
- pain when passing urine, or needing to pass urine often;
- soreness of the penis, testicles or bottom, or pain when ejaculating.

WHO notes that most infections in men have no symptoms. Without treatment, the CDC notes infection can last for months to years.

## Causes

Trichomoniasis is caused by the parasite *Trichomonas vaginalis*.

### How it spreads

The NHS explains that it spreads through vaginal sex without a condom, genital skin-to-skin contact and sharing sex toys. healthdirect notes it can occasionally spread through sharing wet towels, as the parasite can survive on them for a few hours, but not through toilet seats. It is not usually passed on through oral or anal sex. People without symptoms can pass it on, and you can be reinfected.

## Risk factors

- a new partner, or more than one partner;
- sex without condoms;
- a partner with trichomoniasis;
- a past STI.

## Types and classification

- **Symptomatic or asymptomatic infection.**
- **Vaginal infection (vaginitis)** and urethritis; see [vaginitis](/sexual-health/womens-health/vaginitis).
- **In men**, the CDC notes it can cause urethritis, epididymitis and prostatitis.
- **Persistent or recurrent infection**, usually from reinfection by an untreated partner and less often from treatment failure.

## Diagnosis

### Testing

A doctor or clinic will ask about symptoms and may examine the genital area. Tests include:

- a vaginal swab, which you can often take yourself;
- a urine sample or a swab for people with a penis.

The CDC recommends nucleic acid amplification tests (NAATs), which are highly sensitive, over looking at a sample under a microscope, which misses many infections. WHO recommends testing for other STIs, such as HIV and syphilis, at the same time. The CDC recommends routine screening for women with HIV.

**What else it can be:** [bacterial vaginosis](/sexual-health/womens-health/bacterial-vaginosis), [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis), [chlamydia](/sexual-health/sti-genital-infections/chlamydia), [gonorrhoea](/sexual-health/sti-genital-infections/gonorrhoea) and other causes of [vaginal discharge](/sexual-health/womens-health/vaginal-discharge) or [penile discharge](/sexual-health/mens-health/penile-discharge).

## Conventional medical treatment

Trichomoniasis is cured with a **specific type of antibiotic**. The CDC states that nitroimidazole antibiotics are the only class proven to work. The NHS and healthdirect describe a single dose or a 7-day course. healthdirect advises avoiding alcohol during treatment and for a short time afterwards, as directed by your doctor or pharmacist. The CDC recommends testing and treatment for pregnant people with symptoms.

**After treatment:**

- avoid sex until at least 1 week after you and your partners finish treatment and symptoms have gone (NHS);
- the CDC recommends retesting sexually active women about 3 months after treatment, because reinfection is common;
- return if symptoms continue; WHO notes treatment fails in a small number of people, and other treatments are available.

### Partner notification and testing

The CDC describes treating all sex partners as essential to prevent reinfection. Current and recent partners should be treated, even without symptoms. Clinics can advise on notifying partners without naming you, and healthdirect mentions anonymous notification services.

### Complications

Untreated trichomoniasis can cause:

- a higher risk of getting HIV; WHO reports about a 1.5-fold increase;
- pelvic inflammatory disease and bacterial vaginosis (NHS);
- prostatitis in men;
- **pregnancy problems:** WHO and the CDC link it to premature rupture of the membranes, preterm birth and low birth weight. The NHS notes it can pass to the baby during birth and raises the risk of infection after delivery.

## Lifestyle and prevention

- Use condoms for vaginal sex.
- Do not share sex toys, or wash them and use a new condom for each person.
- Avoid sharing wet towels.
- Test with each new partner, or yearly if you have new partners.
- Make sure partners are treated before having sex again.
- Avoid douching, which can upset the natural balance of the vagina.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms, such as discharge or itching.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it clears trichomoniasis.

!> This approach cannot treat trichomoniasis and is not a substitute for prescribed antibiotics. Untreated infection can persist for years, affect pregnancy and raise HIV risk.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally describes abnormal vaginal discharge as an imbalance of the doshas and uses diet, hygiene and plant-based preparations, including washes.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations clear trichomoniasis.

!> This approach cannot treat the infection or replace medical treatment. Some Ayurvedic products have been found to contain lead, mercury or arsenic, which is a particular concern in pregnancy.

## Herbal medicine: traditional use and evidence

T> Herbal washes, douches and pessaries have traditionally been used for vaginal discharge and itching.

S> There is no good clinical evidence that any plant product clears trichomoniasis. Douches and washes can irritate the vagina and upset its natural balance.

!> Plant products cannot treat trichomoniasis or replace prescribed antibiotics. Some interact with medicines or are unsafe in pregnancy.

## When to see a doctor

- **Routine (soon):** unusual discharge, itching or soreness, pain when passing urine, a partner with trichomoniasis, or a new partner.
- **Specialist:** a sexual health clinic, or a gynaecologist if symptoms keep returning.
- **Urgent (same day):** symptoms in pregnancy, lower tummy pain with fever, or a painful swollen testicle.

!> Severe lower tummy pain with fever, fainting or heavy bleeding needs emergency care. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department.

## Frequently asked questions

### Can I have trichomoniasis without symptoms?

Yes. The CDC estimates that 70 to 85 per cent of people have few or no symptoms. You can still pass it on, so testing matters.

### Is trichomoniasis curable?

Yes. A specific type of antibiotic cures most infections. Partners also need treatment so you are not reinfected.

### Can men get trichomoniasis?

Yes. Men often have no symptoms but can carry and pass on the infection. Some get discharge, pain when passing urine or soreness.

### Can I drink alcohol during treatment?

healthdirect advises avoiding alcohol during treatment and for a short time afterwards. Follow the advice your doctor or pharmacist gives with your medicine.

### Can trichomoniasis be caught from towels or toilet seats?

Toilet seats do not spread it. healthdirect notes it can occasionally spread through sharing wet towels, but sex is by far the most common route.

### Is trichomoniasis dangerous in pregnancy?

It is linked to early birth and low birth weight. Treatment in pregnancy is recommended for those with symptoms, so tell your antenatal team if you have symptoms.

### Why should I be retested?

Reinfection is common, usually from an untreated partner. The CDC recommends retesting women about 3 months after treatment.

### Does trichomoniasis affect HIV risk?

Yes. WHO reports it is linked to about a 1.5-fold higher risk of getting HIV. Treating it lowers this risk.

### Can traditional remedies clear trichomoniasis?

No. There is no reliable evidence that homoeopathic, Ayurvedic or plant products clear trichomoniasis. A prescribed antibiotic is needed.`,
    references: refs(
      "Trichomoniasis fact sheet – World Health Organization, 2025. https://www.who.int/news-room/fact-sheets/detail/trichomoniasis",
      CDC_TRICH,
      "Trichomoniasis – NHS (UK), 2025. https://www.nhs.uk/conditions/trichomoniasis/",
      "Trichomoniasis – healthdirect Australia, 2025. https://www.healthdirect.gov.au/trichomoniasis",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["bacterial-vaginosis", "vaginal-discharge", "vaginitis", "penile-discharge", "sexually-transmitted-infections", "chlamydia"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "pubic-lice",
    summary: "Pubic lice (crabs) are tiny insects that live in coarse body hair, mainly pubic hair. They spread mostly through close body contact during sex and cause itching. Treatment with creams or lotions from a pharmacy or clinic usually works, and partners need treatment too.",
    seoTitle: "Pubic lice (crabs): symptoms, treatment and prevention",
    seoDescription: "Pubic lice in women and men: itching, how they spread, treatment, washing bedding and clothes, partner treatment, eyelash lice and STI testing.",
    facts: `Also called: crabs, Pthirus pubis
Common signs: itching (worse at night), tiny blue spots, eggs on hairs
Spread: mainly close body contact during sex; condoms do not protect
Treatment: creams or lotions that kill lice, usually repeated`,
    body: `## Overview

**Medical name:** pediculosis pubis (*Pthirus pubis* infestation). **Common names:** pubic lice, crabs.

Pubic lice are tiny grey-brown insects, about 2 millimetres long, that live on coarse body hair. The NHS explains they are mainly found in pubic hair but can also live in hair on the chest, armpits, face, eyebrows and eyelashes; they do not live in head hair. They involve the skin and genital area and affect **everyone**, whatever their gender.

Pubic lice are counted among sexually transmitted infections because they spread mainly during sex. They are not dangerous and are treatable, but they can be very itchy.

i> Pubic lice have nothing to do with how clean you are. Anyone who has close body contact with someone who has them can catch them.

## Symptoms

The NHS and healthdirect Australia describe:

- itching around the genitals or anus, often worse at night;
- small red or blue spots on the skin from bites, often on the thighs or lower tummy;
- tiny white or yellow eggs (nits) stuck to hairs;
- dark spots in underwear (lice droppings) or small spots of blood;
- visible lice moving in the hair.

Scratching can break the skin and lead to a skin infection. Lice in the **eyelashes** can make the eyelids itchy or sore. Some people have few symptoms.

## Causes

Pubic lice are caused by the insect *Pthirus pubis*. The lice feed on blood and lay eggs on hairs.

### How it spreads

The NHS explains that pubic lice spread mainly through close body contact, most often during sex. They crawl from hair to hair but cannot jump or fly. Catching them from clothes, bedding or towels is possible but rare. healthdirect notes that pets cannot pass them on. **Condoms do not protect against pubic lice**, because the lice live on hair outside the area a condom covers.

## Risk factors

- close body or sexual contact with someone who has pubic lice;
- several partners;
- sharing clothes, bedding or towels with someone who has lice;
- a partner who has not been treated.

## Types and classification

- **Pubic hair infestation**, the most common type.
- **Infestation of other body hair**, such as the chest, armpits or beard.
- **Eyelash or eyebrow infestation**, which needs a different treatment.

## Diagnosis

A doctor, nurse or pharmacist can usually diagnose pubic lice by looking closely at the hair for lice and eggs, sometimes with a magnifying glass.

### Testing

The CDC advises that people with pubic lice be tested for HIV, syphilis, chlamydia and gonorrhoea, because other STIs often occur at the same time. A sexual health clinic can do this in one visit.

**What else it can be:** [scabies](/sexual-health/sti-genital-infections/scabies), eczema or dermatitis, [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis), and other causes of [genital itching](/sexual-health/mens-health/genital-itching).

## Conventional medical treatment

Pubic lice are treated with **creams, lotions or shampoos that kill lice (insecticides)**. These are available from a pharmacy or on prescription.

- The NHS describes applying the treatment over the whole body, avoiding the eyebrows and eyelashes, leaving it on for the recommended time, then washing it off.
- Treatment is usually **repeated**, because it may not kill eggs: the NHS suggests about a week later, and healthdirect 1 to 2 weeks later.
- Follow the product instructions or your pharmacist's advice exactly.
- If treatment fails, a doctor can prescribe other options; the CDC notes that lice have become resistant to some treatments.
- **Eyelash lice** need a different treatment, such as a bland eye ointment or petroleum jelly applied to the edges of the eyelids for several days, as the CDC and healthdirect describe. Do not use lice creams near the eyes. An eye specialist may be needed.
- **Pregnancy and breastfeeding:** the CDC notes that some treatments are suitable, so ask a doctor or pharmacist before using any product.

**At home**, on the day of treatment:

- wash clothes, towels and bedding on a hot cycle (the NHS suggests 50°C or higher) and dry them hot, or dry clean them;
- items that cannot be washed can be sealed in a bag; the NHS suggests at least 2 weeks, and the CDC at least 72 hours;
- vacuum the mattress;
- fumigating your home is not needed (CDC).

### Partner notification and testing

The CDC advises treating anyone you have had sexual contact with in the previous month, and healthdirect gives the same window. Avoid sex and close body contact until you and your partners have been treated and the lice have gone.

### Complications

Pubic lice rarely cause serious problems. Possible complications include:

- skin infection from scratching;
- sore, inflamed eyelids with eyelash infestation;
- reinfestation if partners are not treated;
- missed STIs if testing is not done.

## Lifestyle and prevention

- Avoid close body and sexual contact with someone who has pubic lice until they have been treated.
- Do not share clothes, towels, bedding or razors.
- Remember that condoms do not protect against lice, though they lower the risk of other STIs.
- Make sure partners are treated at the same time.
- Have a full sexual health check.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms, such as itching.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it removes lice.

!> This approach cannot treat pubic lice and does not replace proven treatment. Untreated lice continue to spread to partners and household members.

## Ayurveda: traditional understanding and evidence

T> Ayurveda uses plant-based oils, pastes and washes for skin complaints and itching, alongside hygiene and daily routine.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations get rid of pubic lice.

!> This approach cannot treat the infestation or replace proven treatment. Applying pastes or oils to genital skin can cause irritation, and some Ayurvedic products have been found to contain lead, mercury or arsenic.

## Herbal medicine: traditional use and evidence

T> Plant oils, such as tea tree oil, are sometimes used at home for lice.

S> NCCIH reports that tea tree oil has been studied for head lice only in combination with other ingredients, so it is unclear whether it has any effect itself. There is no good evidence for its use against pubic lice. NCCIH warns that tea tree oil should never be swallowed and can irritate the skin.

!> Plant oils cannot reliably treat pubic lice or replace proven treatment. Genital skin is sensitive, and essential oils can cause irritation or allergic reactions. Never put them near the eyes.

## When to see a doctor

- **Pharmacy or clinic (soon):** itching with lice or eggs in body hair, or a partner with lice.
- **Doctor or sexual health clinic:** if you are unsure of the diagnosis, are pregnant or breastfeeding, treatment has not worked, or you would like STI testing.
- **Prompt:** lice in the eyelashes or eyebrows, or lice in a child.
- **Urgent (same day):** spreading redness, swelling, pus or fever from infected scratches.

!> Pubic lice are not an emergency. If you develop a fever with rapidly spreading redness or feel very unwell, get urgent care, or call 112 in India, 000 in Australia, or your local emergency number if you are seriously unwell.

## Frequently asked questions

### Are pubic lice the same as head lice?

No. They are a different species. Pubic lice live in coarse body hair, not on the scalp, and spread mainly through close body contact during sex.

### Can I catch pubic lice from a toilet seat?

This is very unlikely. Lice cannot jump or fly and do not survive long away from the body. Close body contact is the main route; shared bedding or towels are a rare route.

### Do condoms protect against pubic lice?

No. Lice live on hair outside the area a condom covers. Condoms still lower the risk of other STIs.

### Can pubic lice spread to other parts of the body?

Yes. They can move to other coarse body hair, such as the chest, armpits, beard, eyebrows or eyelashes, but not the scalp. Treatment is usually applied over the whole body, avoiding the eyes.

### Why do I need to repeat the treatment?

Treatment may not kill all the eggs. A second treatment, as directed, kills lice that have hatched since the first.

### Do my partners need treatment?

Yes. Anyone you have had sexual or close body contact with in the past month should be checked and treated, even without symptoms.

### Should I have an STI test?

Yes. The CDC recommends testing for HIV, syphilis, chlamydia and gonorrhoea, because other STIs often occur at the same time.

### What if lice are in my eyelashes?

Do not use lice creams near your eyes. See a doctor, who may suggest a bland eye ointment or petroleum jelly, or refer you to an eye specialist.

### Can home or traditional remedies get rid of pubic lice?

There is no good evidence that homoeopathic, Ayurvedic or plant products remove pubic lice, and some oils irritate genital skin. Proven treatments work well.`,
    references: refs(
      CDC_ECTO,
      "Pubic lice – NHS (UK), 2026. https://www.nhs.uk/conditions/pubic-lice/",
      "Pubic lice (crabs) – healthdirect Australia, 2025. https://www.healthdirect.gov.au/pubic-lice-crabs",
      NCCIH_TEA_TREE,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["scabies", "genital-itching", "sexually-transmitted-infections", "chlamydia"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "scabies",
    summary: "Scabies is an itchy skin infestation caused by tiny mites that burrow into the skin. It spreads through prolonged skin-to-skin contact, including sex, and can affect the genitals. Creams or tablets prescribed or recommended by a health professional treat it, and household members and partners need treatment at the same time.",
    seoTitle: "Scabies (including genital scabies): symptoms and care",
    seoDescription: "Scabies, including genital scabies: intense itching, how it spreads, crusted scabies, treatment for the whole household and partners, and complications.",
    facts: `Also called: genital scabies when it affects the genitals
Common signs: intense itching (worse at night), a rash, burrow lines
Spread: prolonged skin-to-skin contact, including sex and living together
Treatment: everyone in the household and recent partners treated at the same time`,
    body: `## Overview

**Medical name:** scabies (*Sarcoptes scabiei* infestation). **Common names:** genital scabies when it affects the genitals.

Scabies is a skin condition caused by tiny mites that burrow into the top layer of skin and lay eggs. It affects the skin anywhere on the body, and the genitals are a common site in adults. It affects **everyone**: women, men and children.

WHO estimates that at least 200 million people have scabies at any one time, and that it is most common in hot, tropical and crowded places. healthdirect Australia notes it is more common in school-aged children, in Aboriginal and Torres Strait Islander communities and in closed settings such as residential aged care. The CDC notes that in adults scabies is often caught through sex, while in children it usually is not.

i> Scabies has nothing to do with cleanliness. It spreads through close contact, and treatment works well when everyone who needs it is treated at the same time.

## Symptoms

The NHS, healthdirect and WHO describe:

- intense itching, usually worse at night;
- a rash of small red bumps or spots;
- thin, wavy burrow lines in the skin;
- common sites: between the fingers, wrists, elbows, armpits, waist, groin, buttocks, and on the genitals and breasts;
- in babies and young children, the rash can be more widespread, including the palms, soles, ankles, head and scalp.

In **genital scabies**, WHO notes inflamed itchy bumps on the genitals.

**Timing:** the CDC explains that in a first infestation, itching takes some weeks to start (WHO says usually 4 to 6 weeks), because the body must first become sensitised to the mites. If you have had scabies before, itching can start within a day or so. People can pass scabies on before they have symptoms.

**Crusted scabies** looks different: thick, scaly, crusted skin, often with little itching (see below).

## Causes

Scabies is caused by the mite *Sarcoptes scabiei*. The itch and rash are mainly an allergic reaction to the mites, their eggs and their droppings.

### How it spreads

WHO explains that scabies spreads mainly through prolonged skin-to-skin contact, such as living in the same household, sexual contact and caring for someone. healthdirect notes that as little as 20 minutes of close contact can be enough. Spread through clothing or bedding is unlikely with ordinary scabies but more possible with crusted scabies. It cannot be caught from pets (NHS).

## Risk factors

- living in crowded housing, or close contact with someone who has scabies;
- sexual contact with someone who has scabies;
- living or working in residential care, childcare or other shared settings;
- a weakened immune system, older age or disability, which raise the risk of crusted scabies;
- hot climates and limited access to health care.

## Types and classification

- **Classic (common) scabies:** a small number of mites, with intense itching.
- **Genital scabies:** classic scabies affecting the genitals, often sexually acquired in adults.
- **Crusted (Norwegian) scabies:** WHO describes a severe form, mainly in people with weakened immune systems, with thousands to millions of mites. It causes thick crusts, is highly contagious and can be life-threatening. It needs specialist care and combined treatment.

## Diagnosis

A doctor, nurse or pharmacist can usually diagnose scabies from the pattern of itching and rash, the burrows, and whether others close to you are itchy. Sometimes skin scrapings are looked at under a microscope, or a magnifying device is used to see the mites.

### Testing

If scabies may have been caught through sex, the CDC's guidance on ectoparasitic STIs supports offering a full sexual health check, including tests for other STIs such as HIV, syphilis, chlamydia and gonorrhoea.

**What else it can be:** eczema, dermatitis, insect bites, [pubic lice](/sexual-health/sti-genital-infections/pubic-lice), psoriasis, and other causes of [genital itching](/sexual-health/mens-health/genital-itching). Genital lumps can be confused with other conditions, so testing helps.

## Conventional medical treatment

Scabies is treated with **creams or lotions that kill mites (scabicides)**, or with an **anti-parasitic tablet** prescribed by a doctor. The CDC notes creams and tablets work about equally well.

- **Creams or lotions** are applied over the whole body as directed, left on for the recommended time, then washed off. The NHS advises including the scalp and face (avoiding the eyes); other guidance differs, so follow the product instructions or a health professional's advice.
- **Treatment is repeated**, usually after 7 days (NHS, healthdirect), because it may not kill eggs.
- **Tablets** are not suitable for everyone, including in pregnancy and for small children (WHO).
- **Pregnant or breastfeeding people, babies and young children:** the CDC notes cream is preferred; the NHS advises that children under 2 see a doctor rather than use pharmacy treatment.
- **Crusted scabies** needs specialist care with combined cream and tablet treatment.
- **Antibiotics** may be needed if skin becomes infected from scratching.
- **In communities with very high rates**, WHO supports treating everyone at once (mass drug administration).

**Itching after treatment:** the CDC notes itching and rash can last up to 2 weeks after successful treatment, and the NHS and healthdirect say it can continue for a few weeks. This does not mean treatment failed. See a doctor if itching continues 2 to 4 weeks after treatment, if new burrows appear, or if you think you have been reinfested.

**At home**, on the first day of treatment:

- wash bedding, towels and clothes used in recent days on a hot cycle (the NHS and healthdirect suggest 60°C or higher) and dry them hot;
- seal items that cannot be washed in a bag (the NHS suggests at least 3 days; the CDC at least 72 hours);
- vacuum carpets and furniture;
- keep fingernails short to limit skin damage from scratching.

### Partner notification and testing

Everyone in the household and recent sexual partners need treatment **at the same time**, even without symptoms, or scabies will be passed back. The NHS advises treating anyone you have had sexual contact with in the past 8 weeks; the CDC and healthdirect advise treating close, household and sexual contacts from the previous month. Avoid sex and close body contact until treatment is complete.

### Complications

- **Skin infections** from scratching, such as impetigo or cellulitis, which WHO notes can lead to abscesses or bloodstream infection (sepsis).
- **Kidney and heart problems:** WHO explains that in places where scabies is common, related skin infections are a major risk factor for a kidney condition (post-streptococcal glomerulonephritis) and are linked to rheumatic fever and rheumatic heart disease.
- **Worsening of eczema or psoriasis** (NHS).
- **Crusted scabies** can cause outbreaks in care settings and serious illness.

## Lifestyle and prevention

- Treat everyone who needs it at the same time.
- Avoid close skin contact and sex with someone who has scabies until treatment is complete.
- Do not share bedding, towels or clothes with someone who has scabies.
- Wash bedding and clothes as advised on the day of treatment.
- The NHS advises that children aged 5 and over can return to school once treatment has started, avoiding close contact for the first 24 hours; healthdirect advises staying home until 24 hours after treatment.
- Have a sexual health check if scabies may have come from a sexual partner.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms, such as itching and rash.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it kills scabies mites.

!> This approach cannot treat scabies and does not replace proven treatment. Untreated scabies keeps spreading to family and partners and can lead to skin infections and, in some settings, kidney and heart problems.

## Ayurveda: traditional understanding and evidence

T> Ayurveda describes itchy skin eruptions in terms of dosha imbalance and traditionally uses plant-based oils, pastes and washes along with diet and hygiene.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations get rid of scabies.

!> This approach cannot treat the infestation or replace proven treatment. Pastes and oils can irritate broken or genital skin, and some Ayurvedic products have been found to contain lead, mercury or arsenic.

## Herbal medicine: traditional use and evidence

T> Plant oils, such as tea tree oil, are sometimes used at home for itchy skin and infestations.

S> NCCIH's review of tea tree oil does not include good evidence for scabies, and good-quality clinical trials showing that plant products reliably cure scabies are lacking. NCCIH warns that tea tree oil should never be swallowed and can irritate the skin.

!> Plant oils cannot reliably treat scabies or replace proven treatment. Essential oils can irritate or cause allergic reactions on sensitive or broken skin, especially on the genitals.

## When to see a doctor

- **Pharmacy or doctor (soon):** intense itching, especially at night, with a rash or burrows, or if someone you live with or a partner has scabies.
- **Doctor:** a child under 2 with symptoms; pregnancy or breastfeeding; itching that continues 2 to 4 weeks after treatment; or genital lumps or sores, which also need STI testing.
- **Prompt:** a thick, crusted, scaly rash, especially in an older or unwell person, which may be crusted scabies.
- **Urgent (same day):** signs of infected skin, such as spreading redness, swelling, pus or fever.

!> If infected scabies leads to fever, rapidly spreading redness, confusion or feeling very unwell, it may be a serious infection. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department.

## Frequently asked questions

### Is scabies a sexually transmitted infection?

It can be. In adults scabies is often caught through sex, but it also spreads through other prolonged skin contact, such as living together or caring for someone.

### Why does the itching continue after treatment?

The itch is an allergic reaction to the mites, and it can take a few weeks to settle after they have died. See a doctor if it continues beyond 2 to 4 weeks or new burrows appear.

### Does everyone in my house need treatment?

Yes. Household members and recent sexual partners need treatment at the same time, even without symptoms, or scabies will spread back.

### Can I catch scabies from bedding or clothes?

With ordinary scabies, this is unlikely, but it is more possible with crusted scabies. Washing bedding and clothes on the day of treatment is still advised.

### Can I catch scabies from my pet?

No. Animals get a different mite, and the NHS states scabies cannot be caught from pets.

### When can I go back to school or work?

The NHS says people aged 5 and over can return once treatment has started, avoiding close contact for the first 24 hours; healthdirect advises staying home until 24 hours after treatment. Avoid sex and close contact until the full course is finished.

### What is crusted scabies?

It is a severe form with very large numbers of mites, mostly in people with weakened immune systems. It causes thick crusts, is highly contagious and needs specialist treatment.

### Is scabies treatment safe in pregnancy?

Some treatments are suitable in pregnancy and breastfeeding, and others are not. Ask a doctor or pharmacist before using any product.

### Do I need an STI test?

If scabies may have been caught from a sexual partner, a sexual health check is a good idea, as other STIs can occur at the same time.

### Can home or traditional remedies get rid of scabies?

There is no good evidence that homoeopathic, Ayurvedic or plant products reliably remove scabies, and some oils irritate skin. Proven treatments work well when everyone is treated together.`,
    references: refs(
      "Scabies fact sheet – World Health Organization, 2023. https://www.who.int/news-room/fact-sheets/detail/scabies",
      CDC_ECTO,
      "Scabies – NHS (UK), 2023. https://www.nhs.uk/conditions/scabies/",
      "Scabies – healthdirect Australia, 2024. https://www.healthdirect.gov.au/scabies",
      NCCIH_TEA_TREE,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["pubic-lice", "genital-itching", "sexually-transmitted-infections", "genital-sores"],
  },
];
