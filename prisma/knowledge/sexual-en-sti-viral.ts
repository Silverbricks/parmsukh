import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Batch: viral sexually transmitted infections (herpes, genital warts, HPV, HIV, hepatitis B and C). All genders.

const NCCIH_HOMEOPATHY = "Homeopathy: what you need to know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/homeopathy";
const NCCIH_AYURVEDA = "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth";
const NCCIH_SUPPLEMENTS = "Using dietary supplements wisely – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely";
const NCCIH_SJW = "St. John's wort: usefulness and safety – National Center for Complementary and Integrative Health (NIH), 2025. https://www.nccih.nih.gov/health/st-johns-wort";
const NCCIH_HCV = "Hepatitis C and dietary supplements – National Center for Complementary and Integrative Health (NIH), 2018. https://www.nccih.nih.gov/health/hepatitis-c-and-dietary-supplements";
const WHO_HSV = "Herpes simplex virus: fact sheet – World Health Organization, 2025. https://www.who.int/news-room/fact-sheets/detail/herpes-simplex-virus";
const WHO_HPV = "Human papillomavirus and cancer: fact sheet – World Health Organization, 2024. https://www.who.int/news-room/fact-sheets/detail/human-papilloma-virus-and-cancer";
const CDC_WARTS = "Anogenital warts: STI Treatment Guidelines, 2021 – Centers for Disease Control and Prevention (US), 2021. https://www.cdc.gov/std/treatment-guidelines/anogenital-warts.htm";
const HD_WARTS = "Genital warts – healthdirect Australia, 2025. https://www.healthdirect.gov.au/genital-warts";
const WHO_HIV = "HIV and AIDS: fact sheet – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/hiv-aids";
const refs = (...lines: string[]) => lines.join("\n");

export const SH_STI_VIRAL: ShSeedArticle[] = [
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "genital-herpes",
    summary: "Genital herpes is a very common infection caused by the herpes simplex virus. Many people have no symptoms; others get painful blisters or sores that can come back. It cannot be cured, but antiviral medicines prescribed by a doctor ease outbreaks and lower the chance of passing it on.",
    seoTitle: "Genital herpes (HSV): symptoms, testing and treatment",
    seoDescription: "Genital herpes in all genders: signs, how it spreads, swab testing, antiviral treatment, telling partners, pregnancy and when to get help.",
    facts: `Also called: herpes simplex virus (HSV) infection
Common signs: often none; tingling, then small blisters that break into painful sores and heal
Testing: a swab from a sore, ideally while it is fresh
Treatment: antiviral medicines manage outbreaks; there is no cure
See a doctor: for any genital blisters or sores, and in pregnancy if you or a partner have herpes`,
    body: `## Overview

**Medical name:** genital herpes (genital herpes simplex virus infection). **Common names:** herpes, HSV.

Genital herpes is a sexually transmitted infection caused by the **herpes simplex virus (HSV)**. There are two types. HSV-2 spreads mainly through sex and is the usual cause of genital herpes. HSV-1 mainly spreads through mouth contact (it causes most cold sores) and can reach the genitals through oral sex. The infection affects the skin and moist linings of the genitals, anus and nearby areas, and it affects people of every gender.

It is extremely common. The World Health Organization (WHO) estimates that about 520 million people aged 15 to 49 worldwide (13%) have HSV-2, and that 205 million people in that age group had at least one episode of symptomatic genital herpes in 2020. healthdirect Australia reports that about 1 in 8 sexually active Australian adults have genital herpes.

After the first infection the virus stays in the body in a resting state and can become active again from time to time. Herpes is a manageable skin condition, not a reflection on anyone's character. With accurate information and medical support, people with herpes have healthy sex lives and relationships.

## Symptoms

WHO notes that most people with HSV have no symptoms or only mild ones, so many do not know they have it. When symptoms happen, they may include:

- tingling, itching or burning of the skin, often before blisters appear;
- small blisters that burst and leave red, open, painful sores on the vulva, vagina, penis, scrotum, anus, buttocks or thighs;
- pain when passing urine over the sores;
- unusual discharge from the vagina or penis;
- during a first episode, flu-like symptoms such as fever, aches, headache and swollen glands in the groin.

Later outbreaks are usually milder and shorter, and for many people they become less frequent over time. Symptoms vary a lot: some people have one episode and never notice another; others have regular recurrences.

!> Get prompt medical care if sores are very painful, you cannot pass urine, you feel very unwell, or you have a weakened immune system. If you are pregnant and develop genital sores, contact your midwife, obstetrician or doctor straight away.

## Causes

Genital herpes is caused by infection with HSV-1 or HSV-2. The virus enters through the skin or moist linings during sexual contact.

### How it spreads

According to the NHS, herpes spreads through:

- skin-to-skin contact during vaginal, anal or oral sex;
- oral sex with someone who has a cold sore;
- fingers carrying the virus from someone's genitals;
- sharing sex toys.

Herpes can spread even when there are no visible sores, although it is most infectious from the first tingling until the sores have completely healed. The NHS states that it is not spread through towels, swimming pools, saunas or toilet seats. Rarely, the virus can pass from a mother to a baby during birth.

Once someone has the virus, outbreaks may be triggered by things such as illness, stress, tiredness, friction, ultraviolet light, smoking and alcohol, although triggers differ between people.

## Risk factors

- being sexually active, especially with a new partner or more than one partner;
- not using condoms or dental dams;
- having a partner who has herpes (including a partner with no symptoms);
- receiving oral sex from someone with a cold sore;
- a weakened immune system, which can make outbreaks more frequent or severe.

## Types and classification

- **By virus type:** HSV-1 or HSV-2. The type can affect how often outbreaks return.
- **First (primary) episode:** often the most severe, sometimes with flu-like symptoms.
- **Recurrent episodes:** usually milder and shorter.
- **Asymptomatic infection:** the virus is present but causes no noticeable symptoms; it can still be passed on.

## Diagnosis

A doctor or nurse at a sexual health clinic or general practice will ask about your symptoms and sexual contact (these questions are routine and confidential) and look at the area.

### Testing

- **Swab test:** a swab from a blister or sore is the main test. healthdirect advises that it is best taken while the blister is fresh (less than about 4 days old). The NHS notes that testing is not possible without visible sores.
- **Laboratory method:** the US Centers for Disease Control and Prevention (CDC) 2021 guidelines describe a nucleic acid (PCR) test on the swab as the most sensitive method.
- **Blood tests:** type-specific blood tests can sometimes help, for example when there are no sores. CDC does not recommend routine HSV-2 blood screening of people without symptoms in the general population.
- **Other STI tests:** CDC recommends that everyone diagnosed with genital herpes is offered an HIV test, and other STI tests are often offered at the same visit.

A negative swab does not completely rule out herpes, because the virus is released on and off.

**What else it can be:** other causes of genital sores, such as [syphilis](/sexual-health/sti-genital-infections/syphilis), injury or friction, thrush, or skin conditions. See [genital sores and ulcers](/sexual-health/sti-genital-infections/genital-sores).

## Conventional medical treatment

There is no cure for genital herpes, but it can be managed well.

- **Antiviral medicines** prescribed by a doctor shorten and ease outbreaks. WHO notes they work best when started within 48 hours of symptoms. The NHS says that for a first episode antivirals can reduce severity if started within 5 days, and that for recurrences they may shorten an outbreak if started as soon as symptoms appear.
- **Suppressive treatment:** people with frequent outbreaks may take an antiviral every day for a period. CDC reports that this reduces recurrences by roughly 70 to 80% and lowers the chance of passing HSV-2 to a partner. It does not remove the virus, and the decision is usually reviewed with a doctor each year.
- **Symptom relief:** simple pain relief, numbing creams and salt-water bathing can make sores more comfortable.

**Pregnancy:** tell your midwife, obstetrician or doctor if you or a partner have herpes. A first infection late in pregnancy carries the highest risk to the baby. Antiviral medicine may be offered towards the end of pregnancy, and a caesarean birth may be advised in some situations. WHO describes neonatal herpes as rare but serious.

### Partner notification and testing

Talking to partners can feel difficult, but it lets them make informed choices. CDC advises telling current and future partners. Partners with symptoms should be assessed and treated in the same way, and partners without symptoms may be offered a type-specific blood test. Many sexual health clinics can help you plan the conversation.

### Complications

- recurrent outbreaks and the emotional impact of the diagnosis;
- a higher risk of acquiring HIV: WHO states that HSV-2 roughly triples the risk;
- neonatal herpes if the virus passes to a baby at birth (rare, but can cause lasting disability or death);
- more severe or frequent outbreaks in people with weakened immune systems.

## Lifestyle and prevention

- **Use condoms and dental dams.** They lower the risk but do not remove it, because they do not cover all genital skin.
- **Avoid sex during outbreaks.** healthdirect advises avoiding sex while blisters or sores are present and for one week after they heal. Avoid kissing and oral sex when a cold sore is present.
- **Suppressive treatment** can lower the chance of passing HSV-2 to a partner.
- **During an outbreak (NHS advice):** wear loose clothing, avoid touching the sores except to apply cream, do not put ice directly on the skin, and wash hands afterwards.
- **Look after your general health:** sleep, stress management, and reducing smoking and alcohol may help some people who notice these as triggers.
- **Regular sexual health checks** help find other infections, including HIV.

## Homoeopathy: traditional use and evidence

T> Some people use homoeopathic remedies for recurring skin conditions, including herpes outbreaks, based on the idea that highly diluted substances prompt the body to heal itself.

S> The US National Center for Complementary and Integrative Health (NCCIH) reports that Australia's National Health and Medical Research Council found no reliable evidence that homoeopathy is effective for any health condition (2015). NCCIH advises that homoeopathy should not take the place of proven medical care.

!> It cannot treat the infection or take the place of antiviral medicines, testing and medical advice. Please see a doctor or sexual health clinic for any genital sores.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, a traditional Indian system of medicine, views skin eruptions in terms of imbalance and uses diet, routine and plant-based preparations to restore balance.

S> NCCIH notes that few well-designed clinical trials support Ayurvedic approaches and there is little evidence for most uses. We found no reliable clinical evidence that any Ayurvedic preparation clears HSV or prevents its spread.

!> It cannot treat the infection or substitute for medical treatment. NCCIH warns that some Ayurvedic preparations contain toxic levels of lead, mercury or arsenic. Check with a doctor before using any product, especially in pregnancy or breastfeeding.

## Herbal medicine: traditional use and evidence

T> Many cultures have applied plant preparations to soothe sore or blistered skin.

S> International guidelines from WHO, CDC and the NHS recommend antiviral medicines for herpes; none of them recommends herbal products as treatment. NCCIH warns that supplements can interact with medicines and that product labels may not match their contents.

!> It cannot treat the infection or replace medical treatment. Do not apply strong or irritating substances to genital sores. Tell your doctor or pharmacist about any supplement you use, particularly in pregnancy or if you take other medicines.

## When to see a doctor

- **Routine (as soon as you can):** any blisters, sores or unexplained pain in the genital or anal area. Go while the sores are present, as a swab is most useful then. Avoid sex until you have been checked.
- **Specialist:** sexual health clinics see herpes every day; your GP may refer you for frequent or severe outbreaks.
- **Urgent care:** severe pain, being unable to pass urine, feeling very unwell, a weakened immune system, or genital sores during pregnancy.
- **Emergency:** a newborn baby who is unwell (for example feverish, floppy, feeding poorly or with blisters) needs immediate medical help. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Can genital herpes be cured?

No. The virus stays in the body, but antiviral medicines ease outbreaks and can reduce how often they happen. For many people outbreaks become milder and less frequent over time.

### Can I pass on herpes if I have no sores?

Yes. The NHS explains that herpes can spread without visible sores, although it is most infectious from the first tingling until the sores heal. Condoms, avoiding sex during outbreaks and suppressive treatment all lower the risk.

### Is a cold sore the same virus?

Most cold sores are caused by HSV-1, which can also cause genital herpes through oral sex. Avoid kissing and oral sex while a cold sore is present.

### How is herpes tested?

The main test is a swab from a blister or sore, ideally while it is fresh. Blood tests exist but are used only in particular situations. A clinic can explain which test suits you.

### My partner has just been diagnosed. Did they cheat?

Not necessarily. Most people with HSV have no symptoms, so the virus may have been present for months or years before anyone noticed. A diagnosis does not show when or from whom it came.

### Do I have to tell my partners?

It is your decision, but CDC advises telling current and future partners so they can make informed choices. A sexual health clinic can help you plan what to say.

### Can I have a baby if I have herpes?

Yes. Many people with herpes have healthy babies. Tell your midwife or doctor, as antiviral medicine may be offered late in pregnancy and the birth plan may be adjusted. A first infection late in pregnancy carries the highest risk.

### Can I catch herpes from a toilet seat or towel?

No. The NHS states that herpes is not spread through towels, swimming pools, saunas or toilet seats.

### Does herpes affect HIV risk?

Yes. WHO states that HSV-2 roughly triples the risk of acquiring HIV. Regular HIV testing, condoms and, where appropriate, HIV prevention medicine (PrEP) can help. See [HIV](/sexual-health/sti-genital-infections/hiv).

### Can natural remedies treat herpes?

No natural remedy has been shown to clear the herpes virus. Guidelines recommend antiviral medicines. Tell your doctor about any supplement you use, as some can interact with medicines.`,
    references: refs(
      WHO_HSV,
      "Genital herpes – NHS (UK), 2023. https://www.nhs.uk/conditions/genital-herpes/",
      "Genital herpes: STI Treatment Guidelines, 2021 – Centers for Disease Control and Prevention (US), 2022. https://www.cdc.gov/std/treatment-guidelines/herpes.htm",
      "Genital herpes – healthdirect Australia, 2025. https://www.healthdirect.gov.au/genital-herpes",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["genital-sores", "syphilis", "hiv", "sexually-transmitted-infections", "genital-warts"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "genital-warts",
    summary: "Genital warts are small growths on or around the genitals or anus caused by some types of human papillomavirus (HPV). They are common, are not usually harmful to general health, and can be treated by a doctor or nurse. HPV vaccination helps prevent them.",
    seoTitle: "Genital warts: causes, treatment and HPV vaccination",
    seoDescription: "Genital warts in all genders: what they look like, how HPV spreads, clinic treatments, telling partners, pregnancy and how vaccination helps prevent them.",
    facts: `Also called: anogenital warts, HPV warts
Common signs: small, painless skin-coloured lumps on or around the genitals or anus, sometimes itchy
Cause: certain low-risk types of human papillomavirus (HPV)
Treatment: creams, freezing or removal by a clinician; warts can come back
Prevention: HPV vaccination; condoms lower the risk`,
    body: `## Overview

**Medical name:** anogenital warts (condylomata acuminata). **Common names:** genital warts, HPV warts.

Genital warts are small growths on the skin of the genital or anal area. They are caused by some types of **human papillomavirus (HPV)**. The US Centers for Disease Control and Prevention (CDC) states that HPV types 6 and 11 cause about 90% of anogenital warts, and that these types are not the ones linked to cancer. Warts affect the skin of the reproductive and anal area in people of every gender.

Genital warts are one of the most common sexually transmitted infections. They can feel embarrassing, but doctors and nurses see them often, a check is confidential, and they are usually harmless to general health. This page covers warts; for the virus itself, including the types linked to cancer, see [human papillomavirus (HPV)](/sexual-health/sti-genital-infections/human-papillomavirus).

## Symptoms

The NHS describes genital warts as small, rough or smooth bumps that:

- appear around the vagina, vulva, penis, scrotum, anus, groin or upper thighs, or on the skin between the genitals and the anus;
- can be single or grouped together, sometimes with a cauliflower-like look;
- may be skin-coloured, darker or lighter, and firm or soft;
- are often painless, but can itch, become sore or bleed.

Warts can also occur inside the vagina, on the cervix, in the urethra or inside the anus, where they may not be visible. healthdirect Australia notes that some people notice changes when passing urine or blood in urine or stools.

Warts may appear weeks, months or even longer after contact with HPV, so it is often impossible to know when or from whom the virus came. Many people with these HPV types never develop warts at all.

## Causes

Genital warts are caused by infection of the skin with certain low-risk HPV types.

### How it spreads

According to the NHS and healthdirect, the HPV types that cause warts spread through:

- skin-to-skin contact during vaginal or anal sex;
- oral sex (less commonly);
- sharing sex toys.

HPV can spread even when no warts are visible. The NHS states that warts are not spread by kissing or by sharing towels, cups or cutlery.

## Risk factors

- being sexually active, particularly with a new partner or several partners;
- not being vaccinated against HPV;
- smoking, which the NHS notes makes treatment less effective;
- a weakened immune system, for example from HIV or some medicines, which healthdirect notes makes warts less likely to clear on their own.

## Types and classification

- **By appearance:** raised, flat, single or clustered (cauliflower-like).
- **By site:** external (visible on the skin) or internal (vagina, cervix, urethra or anus).
- **Course:** CDC notes that untreated warts may go away, stay the same, or grow.
- **Recurrent warts:** warts often return, especially in the first few months after treatment.

## Diagnosis

A doctor or nurse can usually diagnose genital warts by looking at them, sometimes with a magnifying lens. They may examine inside the vagina or anus depending on where the warts are. The questions about your sexual history are routine and confidential.

### Testing

- **Examination** is usually enough. CDC states that HPV testing is not recommended to diagnose warts.
- **Biopsy:** a small sample may be taken if a lump looks unusual, the diagnosis is uncertain, or the warts do not respond to treatment.
- **Other STI tests** are often offered, because more than one infection can be present.
- **Cervical screening:** people with a cervix should keep up with routine cervical screening; warts themselves are not a sign of cervical cancer.

**What else it can be:** normal skin features (such as small bumps on the penis or vulva), skin tags, cysts, molluscum contagiosum (a different viral skin infection) or, rarely, precancerous skin changes. This is why a check is worthwhile.

## Conventional medical treatment

Treatment removes visible warts and eases symptoms. It does not clear the virus itself, and warts can come back. The NHS notes that some warts clear on their own within about 6 months. CDC explains that no single treatment is best for everyone; the choice depends on the size, number and position of the warts, your preference, and side effects.

- **Treatments you apply at home:** prescription creams, liquids or ointments applied to the warts over several weeks. Some are not suitable in pregnancy.
- **Treatments given at a clinic:** freezing (cryotherapy), which may need repeating; an acid solution applied by a clinician; or removal by minor surgery, heat (cautery) or laser.

Treatment can take weeks or months, and more than one method may be needed.

!> Do not use pharmacy wart or verruca products meant for hands or feet on genital skin. The NHS advises against them because they are not designed for genital warts and can harm delicate skin. Do not try to cut or burn warts off yourself.

**Pregnancy:** the NHS notes warts may grow or become irritated in pregnancy and that most treatment creams are not recommended. CDC states that a caesarean birth is not routinely needed to prevent passing HPV to the baby. Your midwife or doctor will advise.

### Partner notification and testing

CDC advises that sexual partners should be told about the diagnosis. Partners may benefit from an examination and testing for other STIs, but HPV testing is not recommended for partners. Because warts can appear long after infection, a diagnosis does not show who passed it on.

### Complications

- recurrence after treatment, which is common;
- discomfort, itching or bleeding, and worry about appearance or relationships;
- larger or harder-to-treat warts in people with weakened immune systems;
- warts that grow during pregnancy.

The HPV types that usually cause warts are not the types linked to cancer, but a person can have more than one HPV type, so cervical screening remains important.

## Lifestyle and prevention

- **HPV vaccination** is the most effective prevention. CDC reports that vaccination has reduced anogenital warts among adolescents and young adults. It works best before any exposure and does not treat existing warts.
- **Condoms** lower the risk, but healthdirect notes that they do not cover all the genital skin.
- **Avoid sex during treatment** or use condoms until the warts have gone (NHS advice).
- **Stop smoking:** it helps treatment work better.
- **Regular STI checks** and, for people with a cervix, routine cervical screening.

## Homoeopathy: traditional use and evidence

T> Homoeopathy has long been used by some people for warts of many kinds, based on the idea that highly diluted substances prompt the body to heal itself.

S> The US National Center for Complementary and Integrative Health (NCCIH) reports that Australia's National Health and Medical Research Council found no reliable evidence that homoeopathy is effective for any health condition (2015). NCCIH advises that homoeopathy should not delay seeing a health professional.

!> It cannot treat the infection or replace medical treatment. Some warts clear by themselves, which can make any remedy appear to work. Please have any genital lump checked by a doctor or nurse.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, the traditional Indian system of medicine, describes skin growths in terms of imbalance and may use diet, routine and plant-based applications.

S> NCCIH notes that few well-designed trials support Ayurvedic approaches and there is little evidence for most uses. We found no reliable clinical evidence for Ayurvedic preparations for genital warts.

!> It cannot treat the infection or substitute for assessment and treatment by a clinician. NCCIH warns that some Ayurvedic preparations contain toxic levels of lead, mercury or arsenic. Do not apply caustic or unknown substances to genital skin.

## Herbal medicine: traditional use and evidence

T> Plant extracts have been applied to warts in many traditions.

S> Some regulated prescription wart treatments are derived from plants, but they are medicines prescribed and monitored by clinicians, and CDC advises that some should be avoided in pregnancy. Unregulated plant products are a different matter: NCCIH warns that labels may not match the contents.

!> It cannot treat the infection or replace medical treatment. Home-made or unregulated preparations can burn or scar genital skin. Ask a doctor or pharmacist before using any product, especially if pregnant.

## When to see a doctor

- **Routine:** any new lump, growth or change on or around the genitals or anus, for a confidential check.
- **Sooner:** a lump that bleeds, changes quickly or looks unusual; warts with sores, discharge or pain; warts during pregnancy; or warts that keep returning.
- **Specialist:** a sexual health clinic, dermatologist or gynaecologist may be involved for extensive, internal or persistent warts.
- **Urgent care:** genital warts are not an emergency, but heavy bleeding from the anus or genitals needs prompt medical attention.

## Frequently asked questions

### Are genital warts dangerous?

They are not usually harmful to general health. CDC states that HPV types 6 and 11, which cause most warts, are not the types linked to cancer. Any lump that looks unusual should still be checked.

### Will genital warts go away without treatment?

Sometimes. The NHS notes that some clear on their own within about 6 months, but others stay or grow. Treatment can speed up removal and ease symptoms.

### Can warts come back after treatment?

Yes. Treatment removes the warts but not necessarily the virus, so they can return, especially in the first few months. Further treatment is usually effective.

### Can I use an over-the-counter wart treatment?

No. Products for warts on hands or feet are not designed for genital skin and can cause burns. A doctor or nurse can prescribe suitable treatment.

### Does the HPV vaccine help if I already have warts?

The vaccine does not treat existing warts or infection. It can still protect against HPV types you have not met, so a clinician may recommend it depending on your age and situation.

### Should my partner be tested?

Partners should be told and may benefit from a check and tests for other STIs. CDC states that HPV testing is not recommended for partners. Because warts can appear long after infection, it is usually impossible to know who passed it on.

### Do condoms prevent genital warts?

They lower the risk but do not remove it, because HPV can be on skin that a condom does not cover. HPV vaccination gives the strongest protection.

### Can I have a vaginal birth if I have warts?

Usually, yes. CDC states that a caesarean birth is not routinely recommended to prevent passing HPV to the baby. Your midwife or obstetrician will advise if warts are very large.

### Do genital warts mean I will get cancer?

No. The HPV types that usually cause warts are low-risk types. People with a cervix should still keep up with routine cervical screening.`,
    references: refs(
      "Genital warts – NHS (UK), 2023. https://www.nhs.uk/conditions/genital-warts/",
      CDC_WARTS,
      HD_WARTS,
      WHO_HPV,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["human-papillomavirus", "genital-herpes", "sexually-transmitted-infections", "genital-sores", "hiv"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "human-papillomavirus",
    summary: "Human papillomavirus (HPV) is a very common group of viruses passed on by intimate skin contact. Most infections cause no symptoms and clear within two years, but some types cause genital warts and others can lead to cancers. Vaccination and cervical screening protect against most of the harm.",
    seoTitle: "Human papillomavirus (HPV): vaccination and screening",
    seoDescription: "HPV explained for everyone: how it spreads, why most infections clear, links to warts and cancer, HPV vaccination and cervical screening.",
    facts: `Also called: HPV
Common signs: usually none; some types cause genital warts
How common: most sexually active people who are not vaccinated will get HPV at some point
Prevention: HPV vaccination, ideally before sexual activity starts; condoms lower the risk
Screening: regular cervical screening for people with a cervix`,
    body: `## Overview

**Medical name:** human papillomavirus infection. **Common name:** HPV.

HPV is a group of about 200 related viruses, according to the World Health Organization (WHO). Some types infect the genital and anal area and the mouth and throat. They are divided roughly into **low-risk types**, which can cause [genital warts](/sexual-health/sti-genital-infections/genital-warts), and **high-risk types**, which can cause changes in cells that may, over many years, develop into cancer.

HPV affects people of every gender. The US Centers for Disease Control and Prevention (CDC) states that nearly everyone who is not vaccinated will get HPV at some point in their lives. Having HPV is a normal part of being sexually active for most people and says nothing about a person's behaviour or character.

The good news is that WHO reports about 90% of infections clear on their own, usually within a year or two, and that vaccination and screening can prevent most HPV-related cancers.

## Symptoms

Most people with HPV have no symptoms and never know they had it. When HPV does cause problems, they can include:

- **genital warts** (low-risk types), small lumps on or around the genitals or anus;
- **abnormal cervical cells** (high-risk types), which cause no symptoms and are found through cervical screening;
- **symptoms of HPV-related cancer**, which usually develop many years after infection. These vary by site and can include unusual vaginal bleeding (between periods, after sex or after menopause), a lump or sore that does not heal on the vulva, penis or anus, or a persistent sore throat or lump in the neck.

Any of these symptoms has many possible causes, most not cancer, but they should always be checked by a doctor.

## Causes

HPV infection is caused by contact with the virus on the skin or moist linings.

### How it spreads

CDC explains that HPV spreads through intimate skin-to-skin contact, including vaginal, anal and oral sex, even when the person with HPV has no signs or symptoms. Because it lives on skin, it can be passed on through genital contact without penetration.

Most infections are controlled and cleared by the immune system. Infection with a high-risk type that does not clear (a **persistent infection**) is what can lead to cell changes and cancer.

## Risk factors

**For getting HPV:** being sexually active, more partners, and not being vaccinated.

**For an infection persisting and causing cell changes:**

- smoking (WHO notes that not smoking lowers the chance of persistent infection);
- a weakened immune system, including HIV: WHO reports that HPV is more common among women living with HIV;
- not attending cervical screening.

## Types and classification

- **Low-risk types:** cause genital warts; CDC states that types 6 and 11 cause about 90% of anogenital warts.
- **High-risk types:** can cause cancers of the cervix, vulva, vagina, penis, anus and back of the throat.
- **Transient infection:** clears without causing problems (most infections).
- **Persistent infection:** lasts and may cause cell changes; this is the group screening aims to find.

WHO estimates that in 2019 HPV caused about 620,000 cancer cases in women and 70,000 in men. Cervical cancer is the most common HPV-related cancer.

## Diagnosis

### Testing

- **Cervical screening** is the only HPV-related cancer screening currently available, according to WHO. Depending on the programme, a sample from the cervix is checked for high-risk HPV, abnormal cells, or both.
- **Who is screened:** programmes differ. WHO recommends screening every 5 to 10 years from age 30, and every 3 years from age 25 for women living with HIV. In Australia, healthdirect advises cervical screening every 5 years for people with a cervix aged 25 to 74 who have ever been sexually active. Follow the programme in your country.
- **Everyone with a cervix** should be screened, including trans men and non-binary people who have a cervix, and people who are vaccinated.
- **No routine test for others:** there is no routine HPV screening test for people without a cervix. Warts are diagnosed by examination, and other HPV-related conditions by examination and biopsy.

An HPV-positive screening result is common and usually means closer follow-up, not cancer.

## Conventional medical treatment

There is no medicine that clears HPV itself; the immune system usually does that. Treatment is aimed at what the virus causes:

- **genital warts:** creams, freezing or removal by a clinician;
- **abnormal cervical cells:** monitoring, or removal of the affected area through a procedure at a specialist clinic (colposcopy service), which aims to stop cancer from developing;
- **HPV-related cancers:** treated by specialist cancer teams with surgery, radiotherapy, chemotherapy or a combination.

### Partner notification and testing

Because HPV is so common, often symptomless and can be present for years, partners are not routinely tested for HPV. Partners of someone with warts may benefit from a check and tests for other STIs. A positive cervical screening result does not mean a partner has been unfaithful.

### Complications

- genital warts;
- precancerous changes and cancers of the cervix, vulva, vagina, penis, anus and back of the throat (WHO and CDC);
- worry and stress after an abnormal screening result, which good information and support can ease.

## Lifestyle and prevention

- **HPV vaccination** is the best protection. WHO recommends vaccinating girls aged 9 to 14, before they become sexually active, and states that the vaccine contains no live virus and cannot cause HPV-related illness. Many countries also vaccinate boys. In the UK, the NHS offers it to children aged 12 to 13, with catch-up up to age 25 and for men who have sex with men up to age 45. In Australia, healthdirect describes it as free through the school programme at about 12 to 13, with a free catch-up for people under 26. Ask your doctor about your national programme.
- **Cervical screening** is still needed after vaccination, because the vaccine does not cover every high-risk type (NHS).
- **Condoms** reduce the risk but do not give full protection, because they do not cover all genital skin (WHO).
- **Do not smoke.**
- **Know your body:** report unusual bleeding, lumps or sores that do not heal.

## Homoeopathy: traditional use and evidence

T> Some people use homoeopathic remedies hoping to support the immune system against viruses, based on the idea that highly diluted substances prompt self-healing.

S> The US National Center for Complementary and Integrative Health (NCCIH) reports that Australia's National Health and Medical Research Council found no reliable evidence that homoeopathy is effective for any health condition. NCCIH states that homoeopathic products should not be used in place of conventional vaccination.

!> It cannot treat the infection, remove abnormal cells or take the place of HPV vaccination and cervical screening.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, the traditional Indian system of medicine, emphasises strengthening the body through diet, daily routine and plant-based preparations.

S> NCCIH notes that few well-designed trials support Ayurvedic approaches and there is little evidence for most uses. We found no reliable clinical evidence that any Ayurvedic preparation clears HPV or reverses abnormal cervical cells.

!> It cannot treat the infection or substitute for screening, follow-up and medical treatment. NCCIH warns that some Ayurvedic preparations contain toxic levels of lead, mercury or arsenic.

## Herbal medicine: traditional use and evidence

T> Various plant products are promoted for "immune support" against viruses.

S> We found no reliable clinical evidence that any herbal product clears high-risk HPV or prevents HPV-related cancer. NCCIH warns that supplements may interact with medicines and that labels may not match the contents.

!> It cannot treat the infection or replace vaccination, screening and follow-up of abnormal results. Do not delay a colposcopy appointment to try other approaches.

## When to see a doctor

- **Routine:** for HPV vaccination, for cervical screening when invited, and for any genital lumps.
- **Sooner:** unusual vaginal bleeding (between periods, after sex or after menopause), a sore or lump on the vulva, penis or anus that does not heal, or a persistent sore throat, hoarseness or neck lump.
- **Specialist:** if screening finds high-risk HPV or abnormal cells, you may be referred for colposcopy; please attend.
- **Urgent care:** heavy or persistent bleeding needs prompt medical attention.

## Frequently asked questions

### How common is HPV?

Very common. CDC states that nearly everyone who is not vaccinated will get HPV at some point. Most people never know because it causes no symptoms.

### Does HPV always go away?

Most of the time. WHO reports that about 90% of infections clear within a year or two. Persistent infection with a high-risk type is what screening looks for.

### Does having HPV mean I will get cancer?

No. Most infections clear, and screening finds cell changes years before cancer could develop, when they can be removed. Keep up with screening and report symptoms.

### Who should get the HPV vaccine?

WHO recommends it for girls aged 9 to 14, and many countries also vaccinate boys and offer catch-up doses to young adults and some higher-risk groups. Ask your doctor or nurse about your national programme.

### Is the HPV vaccine safe?

WHO states that the vaccine contains no live virus and cannot cause HPV-related illness. The NHS notes that side effects are usually mild, such as a sore arm or headache. healthdirect states there is no evidence that it causes cancer or infertility.

### Do I still need cervical screening if I am vaccinated?

Yes. The vaccine does not protect against every high-risk type, so the NHS advises continuing cervical screening.

### Can men or people without a cervix be tested for HPV?

There is no routine HPV screening test for people without a cervix. Warts and other changes are diagnosed by examination. Vaccination is the main protection.

### My screening test found HPV. Has my partner been unfaithful?

Not necessarily. HPV can stay in the body for years without symptoms, so a positive result cannot show when or from whom it came.

### Do condoms protect against HPV?

They lower the risk but do not prevent all infections, because HPV can be on skin a condom does not cover. Vaccination gives the strongest protection.`,
    references: refs(
      WHO_HPV,
      "About HPV – Centers for Disease Control and Prevention (US), 2024. https://www.cdc.gov/hpv/about/index.html",
      "HPV vaccine – NHS (UK), 2023. https://www.nhs.uk/vaccinations/hpv-vaccine/",
      "Human papillomavirus and HPV vaccine – healthdirect Australia, 2026. https://www.healthdirect.gov.au/human-papillomavirus-hpv",
      HD_WARTS,
      CDC_WARTS,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["genital-warts", "hiv", "sexually-transmitted-infections", "cervicitis"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "hiv",
    summary: "HIV is a virus that weakens the immune system. It is passed on through certain body fluids, most often during sex without a condom or by sharing injecting equipment. There is no cure, but daily treatment lets people living with HIV live long, healthy lives, and people with an undetectable viral load do not pass HIV on through sex.",
    seoTitle: "HIV: testing, treatment, PrEP, PEP and U=U",
    seoDescription: "HIV explained for everyone: how it spreads, testing, lifelong treatment, undetectable = untransmittable, PrEP, and PEP within 72 hours after exposure.",
    facts: `Also called: human immunodeficiency virus
Common signs: often none for years; some people have a short flu-like illness a few weeks after infection
Testing: blood, finger-prick or saliva tests, including self-tests; a positive result needs confirming
Treatment: antiretroviral therapy (ART) taken for life controls the virus; there is no cure
Urgent: after a possible exposure, PEP must start within 72 hours, ideally within 24`,
    body: `## Overview

**Medical name:** human immunodeficiency virus (HIV) infection. **Advanced stage:** acquired immunodeficiency syndrome (AIDS).

HIV is a virus that attacks the immune system, the body's defence against infection, by destroying a type of white blood cell called CD4 cells. Without treatment, the immune system gradually weakens and serious infections and some cancers can develop. The World Health Organization (WHO) describes AIDS as the most advanced stage of HIV infection. HIV affects people of every gender, age and background.

WHO estimates that 41.0 million people were living with HIV at the end of 2025, that 1.2 million people acquired HIV in 2025, and that 570,000 people died from HIV-related causes that year. UNAIDS reports that 32.1 million people were receiving antiretroviral treatment at the end of 2025.

HIV today is very different from the HIV of the past. With effective treatment, people living with HIV can expect a long and healthy life, have relationships and children, and, once the virus is undetectable, do not pass HIV on to sexual partners. Stigma remains one of the biggest barriers to testing and care. Nobody deserves blame or discrimination because of their HIV status.

## Symptoms

The NHS explains that some people have a short flu-like illness 2 to 6 weeks after infection, with a sore throat, high temperature, swollen glands, aches, tiredness or a rash. Many people then have no symptoms for years, which is why many do not know they have HIV.

Without treatment, as the immune system weakens, WHO lists symptoms such as swollen lymph nodes, weight loss, fever, diarrhoea and cough. healthdirect Australia notes that women may first notice gynaecological problems. Later, serious illnesses such as tuberculosis (TB), some forms of meningitis and some cancers can develop.

Because symptoms are unreliable, **testing is the only way to know your HIV status.**

## Causes

HIV infection is caused by the virus entering the bloodstream through contact with certain body fluids of a person who has HIV and a detectable viral load.

### How it spreads

WHO states that HIV is passed on through blood, semen, vaginal fluids and breast milk, and from a mother to her baby during pregnancy, birth or breastfeeding. The main routes are:

- vaginal, anal or oral sex without a condom (NHS);
- sharing needles, syringes or other injecting equipment;
- from a mother to her baby, if the mother is not on effective treatment;
- unsterile tattoo or piercing equipment, needlestick injuries, and unscreened blood products in some settings.

HIV is **not** spread by kissing, hugging, shaking hands, sharing cups, food or water, or toilet seats (WHO and NHS). WHO also states that people on treatment with an undetectable viral load do not transmit HIV to sexual partners. Having another STI, such as syphilis or herpes, increases the risk of acquiring HIV.

## Risk factors

- condomless vaginal or anal sex with a partner whose HIV status is unknown or who has a detectable viral load;
- having another sexually transmitted infection;
- sharing injecting equipment;
- having had sex under pressure, without consent, or in exchange for money or goods;
- living in or coming from a region where HIV is more common.

Risk depends on what people do, not who they are. Anyone who has had a possible exposure should consider testing.

## Types and classification

- **Acute (early) infection:** the first weeks, when some people have flu-like symptoms.
- **Chronic infection:** often years without symptoms while the virus slowly damages the immune system if untreated.
- **AIDS (advanced HIV disease):** a severely weakened immune system with serious infections or cancers. healthdirect notes that without treatment HIV can progress to AIDS, often within about 10 years. With treatment, most people never develop AIDS.

## Diagnosis

### Testing

- **Types of test:** a blood test, a finger-prick test or a saliva test. Rapid tests can give results the same day, and self-tests you use at home are available in many countries.
- **Confirmation:** WHO and the NHS state that a positive rapid or self-test must be confirmed by a laboratory test or a trained health worker.
- **Window period:** a test can miss a very recent infection. WHO notes a window of about 28 days for many tests, and healthdirect advises that infection may not show for about six weeks. If you had a recent exposure, you may need to test again.
- **Where to test:** sexual health clinics, GPs, hospitals and community services. In India, the National AIDS Control Organisation (NACO) lists Integrated Counselling and Testing Centres (ICTCs) and ART centres and runs the toll-free 24-hour HIV/AIDS helpline 1097.

After diagnosis, blood tests measure the **CD4 count** (immune health) and the **viral load** (amount of virus in the blood), and check for other infections such as hepatitis B, hepatitis C, TB and other STIs.

**What else it can be:** the early flu-like illness looks like many common viral infections, such as flu or glandular fever, which is why a test after a possible exposure matters.

## Conventional medical treatment

There is no cure for HIV, but treatment is highly effective.

- **Antiretroviral therapy (ART):** a combination of antiretroviral medicines, usually taken daily, that stops the virus from multiplying. WHO explains that ART strengthens the immune system and allows people living with HIV to live long, healthy lives. The NHS notes that some people later switch from tablets to long-acting injections.
- **Undetectable viral load:** the NHS explains that treatment usually brings the virus to an undetectable level within about 6 months. Treatment is lifelong; stopping allows the virus to return.
- **Regular monitoring** of viral load and general health with an HIV specialist team or clinic.
- **Preventing and treating other infections,** including vaccinations and, where needed, TB prevention.
- **Pregnancy:** WHO advises that pregnant women with HIV start ART as soon as possible, which protects their health and greatly reduces the chance of passing HIV to the baby.
- **Emotional support:** counselling, peer support and community organisations help many people after diagnosis.

i> **Undetectable = Untransmittable (U=U).** WHO, CDC, the NHS and healthdirect all state that people living with HIV who take treatment and keep an undetectable viral load do not pass HIV on to sexual partners.

### Partner notification and testing

Partners who may have been exposed should be offered an HIV test and, if the exposure was within the last 72 hours, PEP. Many sexual health and HIV services can help you tell partners, and some can let partners know without giving your name. Partners of people living with HIV who are not yet undetectable can use condoms or PrEP.

### Complications

Without treatment, HIV can lead to:

- serious "opportunistic" infections such as TB, pneumonia and cryptococcal meningitis;
- some cancers;
- AIDS and death.

WHO also notes that HIV can worsen hepatitis B and hepatitis C. Treatment prevents most of these complications. Mental health matters too: depression and anxiety are common after diagnosis and are treatable.

## Lifestyle and prevention

- **Condoms** with water-based lubricant are highly effective against HIV (CDC).
- **PrEP (pre-exposure prophylaxis)** is medicine taken by HIV-negative people to prevent getting HIV. WHO describes forms including tablets, a vaginal ring and long-acting injections. CDC states it is highly effective when taken as prescribed. healthdirect notes that PrEP does not protect against other STIs. It is prescribed and monitored by a clinician.
- **PEP (post-exposure prophylaxis)** is emergency medicine taken after a possible exposure. CDC and healthdirect state it must start within 72 hours, and sooner is better. CDC describes a 28-day course. It is not intended for people with frequent exposures; PrEP suits them better.
- **U=U:** effective treatment of partners living with HIV prevents sexual transmission.
- **Never share injecting equipment;** use needle and syringe programmes where available.
- **Regular testing** for HIV and other STIs, especially with new partners.
- **In pregnancy,** HIV testing is part of routine antenatal care in many countries.
- **Healthy living** with HIV: not smoking, staying active, eating well, limiting alcohol and keeping vaccinations up to date support long-term health.

E> If you may have been exposed to HIV in the last 72 hours (for example condomless sex, a condom breaking, shared injecting equipment or sexual assault), go to an emergency department or sexual health clinic now and ask about PEP. It works best the sooner it starts, ideally within 24 hours. In an emergency call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Homoeopathy: traditional use and evidence

T> Some people living with HIV use homoeopathy hoping to improve wellbeing, based on the idea that highly diluted substances prompt the body to heal itself.

S> The US National Center for Complementary and Integrative Health (NCCIH) reports that Australia's National Health and Medical Research Council found no reliable evidence that homoeopathy is effective for any health condition. NCCIH advises that it should not take the place of proven medical treatment.

!> It cannot treat the infection or replace antiretroviral therapy, PrEP or PEP. Stopping or delaying HIV treatment allows the virus to damage the immune system. Never stop prescribed treatment without your HIV team's advice.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, the traditional Indian system of medicine, focuses on strengthening the body through diet, daily routine and plant-based preparations, and some people use it alongside HIV care for general wellbeing.

S> NCCIH notes that few well-designed trials support Ayurvedic approaches and there is little evidence for most uses. No Ayurvedic preparation has been shown to control HIV.

!> It cannot treat the infection or substitute for antiretroviral therapy. NCCIH warns that some Ayurvedic preparations contain toxic levels of lead, mercury or arsenic, and plant products can interact with HIV medicines. Tell your HIV team about anything you take.

## Herbal medicine: traditional use and evidence

T> Herbal products are widely promoted for "immune boosting".

S> NCCIH states that St John's wort can weaken the effects of many medicines, including some HIV medicines, and that interactions can make life-saving medicines less effective. NCCIH also warns that supplement labels may not match the contents.

!> It cannot treat the infection or replace HIV treatment. Check with your HIV doctor or pharmacist before taking any herbal product or supplement, because some can make antiretroviral medicines stop working properly.

## When to see a doctor

- **Routine:** for an HIV test if you have ever had a possible exposure, as part of regular sexual health checks, in pregnancy, or if you are diagnosed with another STI, TB or hepatitis.
- **To discuss PrEP:** if you are HIV-negative and at ongoing risk.
- **Specialist:** everyone diagnosed with HIV should be linked to an HIV clinic or ART centre for treatment and monitoring.
- **Urgent (same day):** a possible exposure in the last 72 hours, for PEP.
- **Emergency:** for a person living with HIV, severe breathlessness, confusion, a severe headache with a stiff neck, seizures or collapse. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Can HIV be cured?

Not yet. Antiretroviral therapy controls the virus very well and lets people living with HIV live long and healthy lives, but it must be taken for life.

### What does "undetectable = untransmittable" mean?

When treatment keeps the amount of virus in the blood so low that tests cannot detect it, HIV is not passed on to sexual partners. WHO, CDC, the NHS and healthdirect all state this. Regular viral load tests confirm that treatment is working.

### What is PEP and how quickly do I need it?

PEP is emergency medicine taken after a possible exposure to HIV. It must start within 72 hours, and the sooner the better, ideally within 24 hours. Go to an emergency department or sexual health clinic straight away.

### What is PrEP?

PrEP is medicine that HIV-negative people take to prevent HIV. It comes as tablets and, in some places, as a vaginal ring or long-acting injection. It is prescribed and monitored by a clinician and does not protect against other STIs.

### How soon after sex can I test?

Many tests can miss an infection in the first few weeks (the window period). Test when you are worried, and test again later if your clinic advises. After a recent exposure, ask about PEP first.

### Can I get HIV from kissing or sharing food?

No. HIV is not spread by kissing, hugging, sharing cups, food or water, or toilet seats.

### Can people living with HIV have children without passing HIV on?

Yes. With treatment during pregnancy and care around birth and feeding, the chance of passing HIV to a baby is greatly reduced. Partners can also conceive safely when the partner living with HIV has an undetectable viral load. Discuss plans with your HIV team.

### Do I have to tell my partners?

Telling partners lets them test and get PEP or PrEP if needed. HIV services can help you tell them, or tell them anonymously. Laws about disclosure differ between countries, so ask your clinic for local advice.

### Can herbal or traditional remedies treat HIV?

No. No herbal, homoeopathic or Ayurvedic remedy controls HIV, and some, such as St John's wort, can stop HIV medicines from working properly. Always tell your HIV team about anything you take.

### Where can I get help in India or Australia?

In India, NACO runs the toll-free 24-hour HIV/AIDS helpline 1097 and lists testing and ART centres. In Australia, healthdirect explains that PEP is available from hospital emergency departments and sexual health clinics, and your GP or a sexual health clinic can arrange testing and PrEP.`,
    references: refs(
      WHO_HIV,
      "Global HIV & AIDS statistics: fact sheet – UNAIDS, 2026. https://www.unaids.org/en/resources/fact-sheet",
      "HIV and AIDS – NHS (UK), 2025. https://www.nhs.uk/conditions/hiv-and-aids/",
      "Preventing HIV – Centers for Disease Control and Prevention (US), 2024. https://www.cdc.gov/hiv/prevention/index.html",
      "Preventing HIV with PEP – Centers for Disease Control and Prevention (US), 2024. https://www.cdc.gov/hiv/prevention/pep.html",
      "HIV infection and AIDS – healthdirect Australia, 2025. https://www.healthdirect.gov.au/hiv-infection-and-aids",
      "PEP (post-exposure prophylaxis) – healthdirect Australia, 2024. https://www.healthdirect.gov.au/pep-post-exposure-prophylaxis",
      "National AIDS Control Organisation (NACO), Ministry of Health and Family Welfare, Government of India, 2024. https://naco.mohfw.gov.in/",
      NCCIH_SJW,
      NCCIH_HOMEOPATHY,
    ),
    related: ["sexually-transmitted-infections", "syphilis", "genital-herpes", "hepatitis-b", "hepatitis-c", "human-papillomavirus"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "hepatitis-b",
    summary: "Hepatitis B is a viral infection of the liver passed on through blood and body fluids, including during sex, and from mother to baby at birth. Many people have no symptoms. Some infections become long-term and can damage the liver, but a safe, effective vaccine prevents it and treatment can control long-term infection.",
    seoTitle: "Hepatitis B: symptoms, testing, vaccination and treatment",
    seoDescription: "Hepatitis B for everyone: how it spreads (including sex), blood tests, vaccination, care after exposure, long-term treatment and liver monitoring.",
    facts: `Also called: HBV, hep B
Common signs: often none; sometimes tiredness, nausea, tummy pain, dark urine or yellow skin and eyes (jaundice)
Testing: blood tests show current, past or vaccine protection
Prevention: hepatitis B vaccine, given to babies in many countries and to adults at risk
Treatment: no cure; long-term infection can be controlled with antiviral medicines and regular liver checks`,
    body: `## Overview

**Medical name:** hepatitis B virus (HBV) infection. **Common names:** hep B, HBV.

Hepatitis B is an infection of the liver caused by the hepatitis B virus. "Hepatitis" means inflammation of the liver. The infection can be **acute** (short-term) or **chronic** (lasting more than 6 months). It affects people of every gender and age, and is one of the viral infections that can be passed on during sex.

The World Health Organization (WHO) estimates that 240 million people were living with chronic hepatitis B in 2024, with about 0.9 million new infections each year and 1.1 million deaths, mostly from cirrhosis (scarring of the liver) and liver cancer. WHO also reports that only 27% of people with hepatitis B knew their status in 2024.

Hepatitis B is preventable with a safe and effective vaccine, and people living with chronic hepatitis B can lead full lives with monitoring and, when needed, treatment.

## Symptoms

Many people, especially young children, have no symptoms. When symptoms happen, the NHS and WHO list:

- tiredness and high temperature;
- loss of appetite, nausea or vomiting;
- pain in the upper tummy;
- an itchy raised rash;
- yellowing of the skin and whites of the eyes (jaundice), dark urine and pale stools.

healthdirect Australia notes that symptoms, if they occur, usually appear 2 to 3 months after infection. Chronic hepatitis B often causes no symptoms for decades, even while it damages the liver.

!> Seek urgent medical help for yellow skin or eyes with confusion or drowsiness, vomiting blood, black stools, or a swollen tummy. These can be signs of serious liver problems.

## Causes

### How it spreads

The US Centers for Disease Control and Prevention (CDC) explains that hepatitis B spreads when blood, semen or certain other body fluids from a person with the virus enter the body of someone who is not immune. According to WHO and the NHS, the main routes are:

- from mother to baby at birth or in early childhood (the most common route worldwide);
- vaginal, anal or oral sex without a condom;
- sharing needles or other injecting equipment;
- needlestick injuries and unsterile tattoo, piercing, medical or dental equipment;
- transfusions in countries that do not screen blood.

CDC states that hepatitis B is **not** spread by kissing, hugging, sharing utensils, coughing, sneezing, breastfeeding, or food and water. CDC's STI guidelines note that hepatitis B is more infectious and more stable in the environment than HIV or hepatitis C.

## Risk factors

- not being vaccinated;
- being born to a mother with hepatitis B, or being born or brought up in a region where it is common;
- sex without condoms with a partner who has hepatitis B, multiple partners, sex between men, or a history of other STIs (CDC);
- injecting drugs;
- living with someone who has hepatitis B;
- some jobs, such as healthcare work with blood exposure.

## Types and classification

- **Acute hepatitis B:** the first 6 months after infection. The NHS notes it usually lasts 1 to 3 months and often clears by itself in adults.
- **Chronic hepatitis B:** infection lasting longer than 6 months. WHO reports that about 95% of infections acquired in infancy or early childhood become chronic, compared with under 5% of infections in adults.
- **Phases of chronic infection:** specialists describe stages based on how active the virus is and whether the liver is inflamed, which guides treatment decisions.

## Diagnosis

### Testing

- **Blood tests** are the only way to diagnose hepatitis B; WHO notes that symptoms cannot tell it apart from other types of viral hepatitis. healthdirect explains that the tests can show current infection, past infection that has cleared, protection from vaccination, or liver damage.
- **Who should test:** CDC recommends that all adults are screened at least once and that pregnant women are tested in every pregnancy. healthdirect lists higher-risk groups including people who inject drugs, men who have sex with men, Aboriginal and/or Torres Strait Islander peoples, and pregnant women.
- **Other tests:** CDC's STI guidelines recommend that people with hepatitis B are also tested for HIV, syphilis, gonorrhoea and chlamydia.
- **Assessing the liver:** people with chronic hepatitis B have regular blood tests and liver scans to check for liver damage and, where needed, liver cancer screening.

**What else it can be:** other causes of hepatitis, such as hepatitis A, C or E, alcohol, some medicines and supplements, and fatty liver disease.

## Conventional medical treatment

- **Acute hepatitis B:** there is no specific treatment. CDC and healthdirect describe care with rest, nutrition and fluids, and medicine for nausea or pain if needed. The NHS notes that a GP will usually refer you to a liver specialist.
- **Chronic hepatitis B:** there is no cure. Some people need regular monitoring only. Others are prescribed **antiviral medicines**, which WHO explains slow the progression of cirrhosis and reduce the risk of liver cancer. WHO notes that most people who start treatment need to continue it for life.
- **Regular check-ups** with a liver specialist, specialist nurse or GP, including liver cancer surveillance where advised.
- **Pregnancy:** healthdirect explains that treatment in pregnancy can lower the chance of passing the virus to the baby, and babies receive vaccination soon after birth; the NHS notes that babies born to mothers with hepatitis B are given additional vaccinations.

**After a possible exposure:** CDC's guidelines state that people who are not immune should receive hepatitis B vaccine, and in some situations an antibody injection (hepatitis B immunoglobulin), preferably within 24 hours. Contact a doctor, sexual health clinic or emergency department straight away after a needlestick injury, sexual assault or condomless sex with a partner who has hepatitis B.

### Partner notification and testing

CDC advises that sexual partners and household contacts of someone with hepatitis B are tested and, if not immune, vaccinated. Until a partner is confirmed to be protected, condoms reduce the risk. Telling partners can feel hard; clinics can help.

### Complications

- **Cirrhosis** (liver scarring) and liver failure;
- **liver cancer**, which WHO identifies as a main cause of death from hepatitis B;
- passing the infection to babies, partners or household contacts.

## Lifestyle and prevention

- **Vaccination** is the best prevention (NHS, CDC, WHO). WHO recommends a first dose within 24 hours of birth followed by further doses, and describes almost complete protection lasting at least 20 years and probably for life. CDC recommends vaccination for all adults aged 19 to 59 and for older adults at risk. In Australia, healthdirect notes it is free for babies through the National Immunisation Program and for people under 20. Check your national programme.
- **Condoms** for vaginal, anal and oral sex until a partner is known to be immune.
- **Do not share** needles, razors or toothbrushes.
- **Look after your liver:** limit or avoid alcohol, keep a healthy weight, and check with a doctor before starting any medicine or supplement.
- **Get tested,** especially in pregnancy or if you have any risk factor.

## Homoeopathy: traditional use and evidence

T> Some people use homoeopathic remedies for liver complaints, based on the idea that highly diluted substances prompt the body to heal itself.

S> The US National Center for Complementary and Integrative Health (NCCIH) reports that Australia's National Health and Medical Research Council found no reliable evidence that homoeopathy is effective for any health condition. NCCIH states that homoeopathic products should not be used in place of conventional vaccination.

!> It cannot treat the infection or replace hepatitis B vaccination, monitoring or antiviral treatment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, the traditional Indian system of medicine, has many preparations traditionally used for jaundice and liver health.

S> NCCIH notes that few well-designed trials support Ayurvedic approaches and there is little evidence for most uses. No Ayurvedic preparation has been shown to clear hepatitis B or prevent its complications.

!> It cannot treat the infection or substitute for medical care. NCCIH warns that some Ayurvedic preparations contain toxic levels of lead, mercury or arsenic, which can add harm to an already strained liver.

## Herbal medicine: traditional use and evidence

T> Many plants are traditionally promoted for "liver support" or "detox".

S> NCCIH reports that liver injury linked to supplements, although rare, is increasing and can be severe, and that supplement labels may not match the contents.

!> It cannot treat the infection or replace medical treatment. People with hepatitis B should check with their doctor before taking any herbal product, because some can damage the liver or interact with antiviral medicines.

## When to see a doctor

- **Routine:** for a hepatitis B test and vaccination if you have not been vaccinated or have any risk factor; in every pregnancy; and for regular check-ups if you have chronic hepatitis B.
- **Specialist:** people with chronic hepatitis B should be assessed by a liver specialist or experienced clinician.
- **Urgent (same day):** a needlestick injury, sexual assault, or condomless sex with a partner who has hepatitis B, if you are not known to be immune; also jaundice or dark urine.
- **Emergency:** jaundice with confusion or drowsiness, vomiting blood, black stools, or a swollen, painful tummy. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Can hepatitis B be cured?

Most adults clear an acute infection on their own. There is no cure for chronic hepatitis B, but antiviral medicines can control it and lower the risk of liver damage and cancer.

### Is hepatitis B a sexually transmitted infection?

It can be passed on through sex, as well as through blood and from mother to baby. CDC notes that it is more infectious than HIV or hepatitis C.

### Who should have the vaccine?

WHO recommends it for all babies, starting within 24 hours of birth. CDC recommends it for all adults aged 19 to 59 and for older adults at risk. Ask your doctor whether you are protected.

### Can I get hepatitis B from kissing or sharing food?

CDC states it is not spread by kissing, hugging, sharing utensils, coughing, sneezing, or food and water. Do not share razors or toothbrushes, which can carry tiny amounts of blood.

### I have hepatitis B. How do I protect my partner?

Your partner should have a blood test and, if not immune, be vaccinated. Use condoms until their protection has been confirmed.

### Can I have a baby if I have hepatitis B?

Yes. Tell your midwife or doctor early. Treatment in pregnancy and vaccination of the baby soon after birth greatly reduce the chance of passing it on.

### Can I breastfeed with hepatitis B?

CDC states that hepatitis B is not spread through breastfeeding. Discuss feeding with your midwife or doctor, especially if your nipples are cracked or bleeding.

### What should I do after a needlestick injury or possible exposure?

Contact a doctor, sexual health clinic or emergency department straight away. If you are not immune, vaccination (and sometimes an antibody injection) is recommended, preferably within 24 hours.

### Does everyone with chronic hepatitis B need medicine?

No. Some people need regular monitoring only. Your specialist will recommend treatment based on blood tests and the health of your liver.

### Can herbal remedies protect my liver?

No herbal remedy has been shown to clear hepatitis B, and some supplements can harm the liver. Always talk to your doctor before taking any product.`,
    references: refs(
      "Hepatitis B: fact sheet – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/hepatitis-b",
      "Hepatitis B – NHS (UK), 2025. https://www.nhs.uk/conditions/hepatitis-b/",
      "Hepatitis B basics – Centers for Disease Control and Prevention (US), 2025. https://www.cdc.gov/hepatitis-b/about/index.html",
      "Hepatitis B virus infection: STI Treatment Guidelines, 2021 – Centers for Disease Control and Prevention (US), 2021. https://www.cdc.gov/std/treatment-guidelines/hbv.htm",
      "Hepatitis B – healthdirect Australia, 2025. https://www.healthdirect.gov.au/hepatitis-b",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["hepatitis-c", "hiv", "sexually-transmitted-infections", "syphilis"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "hepatitis-c",
    summary: "Hepatitis C is a viral infection of the liver spread mainly through blood. Sexual transmission is less common but does happen. Many people have no symptoms for years. A course of antiviral tablets, usually lasting a few months, cures more than 95% of people, so testing matters.",
    seoTitle: "Hepatitis C: symptoms, testing and curative treatment",
    seoDescription: "Hepatitis C for everyone: how it spreads (including during sex), two-step blood testing, curative antiviral tablets, reinfection and liver care.",
    facts: `Also called: HCV, hep C
Common signs: usually none for years; sometimes tiredness, nausea, tummy pain or jaundice
Spread: mainly blood-to-blood; sex where blood may be present carries some risk
Testing: an antibody blood test, then a test for the virus itself
Treatment: antiviral tablets cure most people; there is no vaccine, and reinfection is possible`,
    body: `## Overview

**Medical name:** hepatitis C virus (HCV) infection. **Common names:** hep C, HCV.

Hepatitis C is an infection of the liver caused by the hepatitis C virus. It is spread mainly through blood. It can be **acute** (the first months after infection) or **chronic** (long-term). Untreated chronic infection can slowly scar the liver over many years. It affects people of every gender and age.

The World Health Organization (WHO) estimates that about 47 million people worldwide live with chronic hepatitis C, with about 0.9 million new infections each year, and that 239,000 people died in 2024, mostly from cirrhosis (liver scarring) and liver cancer.

The most important fact about hepatitis C today is that it can be **cured**. WHO and the US Centers for Disease Control and Prevention (CDC) report that modern antiviral treatment cures more than 95% of people.

## Symptoms

Most people have no symptoms, often for many years. WHO notes that when symptoms of a new infection occur, they usually appear 2 weeks to 6 months after infection. The NHS lists:

- high temperature and tiredness;
- loss of appetite, nausea or vomiting;
- tummy pain;
- yellowing of the skin and whites of the eyes (jaundice) and dark urine.

Chronic hepatitis C usually causes no symptoms or only vague ones, such as tiredness, until the liver is significantly damaged. healthdirect Australia notes that damage can take years to develop.

!> Seek urgent medical help for yellow skin or eyes with confusion or drowsiness, vomiting blood, black stools, or a swollen tummy. These can be signs of serious liver problems.

## Causes

### How it spreads

Hepatitis C spreads when blood from a person with the virus enters another person's bloodstream; CDC notes that even microscopic amounts can carry it. According to WHO and the NHS, the main routes are:

- sharing needles, syringes or other drug-injecting equipment (healthdirect also mentions snorting equipment);
- unsafe medical or dental care, and unscreened blood transfusions;
- unsterile tattoo or piercing equipment;
- sharing razors or toothbrushes;
- from a mother to her baby (less common);
- sex where blood may be present (less common).

**Sexual transmission:** CDC's STI guidelines explain that hepatitis C is not efficiently spread through sex, and most studies of long-term heterosexual couples show little or no added risk. Sexual transmission does occur, especially among men who have sex with men who are living with HIV. Factors linked to higher risk include condomless receptive anal sex, sex that may cause bleeding, genital ulcers or other STIs, group sex, and drug use during sex.

Hepatitis C is **not** spread by hugging, kissing, sharing food or drink, or utensils (NHS and CDC).

## Risk factors

- injecting drugs now or in the past;
- medical or dental treatment, tattoos or piercings where infection control may have been poor;
- a blood transfusion before blood screening began (in the UK, before 1996, according to the NHS);
- being born to a mother with hepatitis C;
- living with HIV, and sexual practices that may involve blood;
- having had hepatitis C before, as you can be infected again.

## Types and classification

- **Acute hepatitis C:** WHO reports that about 30% of people clear the virus without treatment within 6 months.
- **Chronic hepatitis C:** the remaining 70% develop long-term infection.
- **Genotypes:** there are several strains of the virus. Modern "pan-genotypic" medicines work across all of them.
- **Liver damage stage:** from no scarring to cirrhosis, which affects the length of treatment and follow-up.

## Diagnosis

### Testing

WHO describes a two-step blood test:

1. **An antibody test** shows whether you have ever been infected. It stays positive even after the virus has cleared or been cured.
2. **A test for the virus itself (HCV RNA)** confirms whether the infection is current.

- **Who should test:** CDC recommends testing for all adults, every pregnancy, and anyone who may have been recently exposed. People with ongoing risks should test regularly.
- **Where:** GPs, sexual health clinics and drug and alcohol services. The NHS notes free home finger-prick tests are available in England for adults.
- **Timing:** the NHS notes a recent infection may not show up straight away and a test may need repeating after 6 months.
- **After diagnosis:** blood tests and a liver scan check for liver damage, and tests for HIV, hepatitis B and other STIs are usually offered.

**What else it can be:** other causes of hepatitis, such as hepatitis A, B or E, alcohol, some medicines and supplements, and fatty liver disease.

## Conventional medical treatment

- **Direct-acting antiviral (DAA) medicines:** WHO reports that pan-genotypic DAAs cure more than 95% of people. The NHS and CDC describe most courses as antiviral tablets taken daily for 8 to 12 weeks; WHO notes that longer courses may be needed for people with cirrhosis. The full course must be completed.
- **Side effects** are uncommon and usually mild, such as tiredness, headache or nausea (NHS).
- **If treatment does not work,** a specialist can recommend a different medicine.
- **Liver follow-up:** people with cirrhosis need ongoing monitoring, including liver cancer checks, even after cure.
- **Pregnancy and young children:** CDC recommends treatment for everyone except pregnant women and children under 3, who are managed by specialists.

### Partner notification and testing

CDC advises that people with hepatitis C in a long-term relationship with one partner do not need to change their sexual practices but should talk with their partner about the risk and testing. People with several partners, especially those living with HIV, are advised to use condoms. Partners of people living with both hepatitis C and HIV should be tested for both. Anyone who has shared injecting equipment should be offered testing.

### Complications

- **Cirrhosis** and liver failure;
- **liver cancer**;
- **reinfection:** CDC and the NHS stress that being cured does not give immunity, so you can get hepatitis C again;
- other health effects of long-term infection, which treatment reduces.

## Lifestyle and prevention

- **There is no vaccine** for hepatitis C (WHO, CDC, healthdirect).
- **Never share** needles, syringes, spoons, filters, straws or other drug equipment; use needle and syringe programmes.
- **Use condoms** for anal sex and for sex that may involve blood, especially with multiple partners or if you are living with HIV.
- **Do not share** razors or toothbrushes.
- **Licensed premises only** for tattoos and piercings (NHS advice).
- **Protect your liver:** limit or avoid alcohol, and get vaccinated against hepatitis A and B if advised.
- **Test again** after cure if you have any ongoing risk, using a test for the virus itself.

## Homoeopathy: traditional use and evidence

T> Some people use homoeopathic remedies for liver complaints, based on the idea that highly diluted substances prompt the body to heal itself.

S> The US National Center for Complementary and Integrative Health (NCCIH) reports that Australia's National Health and Medical Research Council found no reliable evidence that homoeopathy is effective for any health condition, and advises that it should not take the place of proven care.

!> It cannot treat the infection or replace antiviral medicines, which cure most people. Please get tested and treated.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, the traditional Indian system of medicine, has many preparations traditionally used for jaundice and liver health.

S> NCCIH notes that few well-designed trials support Ayurvedic approaches and there is little evidence for most uses. No Ayurvedic preparation has been shown to clear hepatitis C.

!> It cannot treat the infection or substitute for antiviral treatment. NCCIH warns that some Ayurvedic preparations contain toxic levels of lead, mercury or arsenic, which can add harm to the liver.

## Herbal medicine: traditional use and evidence

T> Plants such as milk thistle have long been promoted for "liver support".

S> NCCIH states that no dietary supplement has been shown to be effective for hepatitis C. In a study it co-funded, milk thistle at higher-than-usual amounts was no better than a placebo (dummy treatment) at improving a measure of liver function in people with chronic hepatitis C. NCCIH also warns that some supplements are unsafe and can interact with treatment.

!> It cannot treat the infection or replace medical treatment. Tell your doctor about any supplement before and during antiviral treatment.

## When to see a doctor

- **Routine:** for a hepatitis C test if you have ever injected drugs, had a tattoo or medical care where infection control may have been poor, are pregnant, are living with HIV, or simply have never been tested.
- **Specialist:** anyone with current hepatitis C should be offered treatment; your GP or clinic can arrange it or refer you.
- **Urgent:** a needlestick injury or other blood exposure; jaundice or dark urine.
- **Emergency:** jaundice with confusion or drowsiness, vomiting blood, black stools, or a swollen, painful tummy. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Can hepatitis C be cured?

Yes. WHO and CDC report that modern antiviral tablets cure more than 95% of people. Most courses last 8 to 12 weeks.

### Is hepatitis C a sexually transmitted infection?

It spreads mainly through blood. CDC explains that sexual transmission is not efficient, but it does happen, especially during sex that may involve blood and among men who have sex with men who are living with HIV.

### I tested antibody-positive. Do I have hepatitis C now?

Not necessarily. The antibody test stays positive after the virus has cleared or been cured. A second test for the virus itself (HCV RNA) shows whether you have a current infection.

### Is there a vaccine?

No. There is no vaccine for hepatitis C. Vaccines exist for hepatitis A and B, and your doctor may recommend them to protect your liver.

### Can I get hepatitis C again after being cured?

Yes. Cure does not give immunity. If you have any ongoing risk, test regularly with a test for the virus itself.

### Does my long-term partner need to use condoms?

CDC states that people with hepatitis C in a long-term relationship with one partner do not need to change their sexual practices, but should talk with their partner about the risk and testing. Condoms are advised for people with several partners or living with HIV.

### Can I pass hepatitis C to my baby?

It is possible but less common. Tell your midwife or doctor; your baby can be tested and followed up.

### Can I get hepatitis C from kissing or sharing food?

No. It is not spread by hugging, kissing, or sharing food, drink or utensils. Do not share razors or toothbrushes.

### Does milk thistle help hepatitis C?

NCCIH states that no dietary supplement has been shown to be effective for hepatitis C, and milk thistle was no better than placebo in a study it co-funded. Antiviral treatment is the effective option.`,
    references: refs(
      "Hepatitis C: fact sheet – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/hepatitis-c",
      "Hepatitis C – NHS (UK), 2026. https://www.nhs.uk/conditions/hepatitis-c/",
      "Hepatitis C basics – Centers for Disease Control and Prevention (US), 2025. https://www.cdc.gov/hepatitis-c/about/index.html",
      "Hepatitis C virus infection: STI Treatment Guidelines, 2021 – Centers for Disease Control and Prevention (US), 2021. https://www.cdc.gov/std/treatment-guidelines/hcv.htm",
      "Hepatitis C – healthdirect Australia, 2025. https://www.healthdirect.gov.au/hepatitis-c",
      NCCIH_HCV,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["hepatitis-b", "hiv", "sexually-transmitted-infections"],
  },
];
