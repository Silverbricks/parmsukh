import type { SeedArticle } from "./types";

/**
 * Homoeopathy Knowledge Centre – English seed content, part 1 (eight articles).
 *
 * Educational content only. It does not diagnose, prescribe or give doses.
 * Facts and dates were checked against the references listed with each article.
 * Body format: see the markdown-lite notes at the top of src/lib/knowledge.ts.
 */

const NHMRC_STATEMENT =
  "NHMRC Statement on Homeopathy and Information Paper – National Health and Medical Research Council (Australia), 2015. https://nhmrc.gov.au/node/6206";
const NTR_HOMEOPATHY =
  "Natural Therapies Review 2024: Homeopathy evidence evaluation – Australian Government Department of Health and Aged Care, 2024. https://www.health.gov.au/resources/publications/natural-therapies-review-2024-homeopathy-evidence-evaluation?language=en";
const NHS_HOMEOPATHY = "Homeopathy – NHS (United Kingdom), accessed 2026. https://www.nhs.uk/conditions/homeopathy/";
const NCCIH_HOMEOPATHY =
  "Homeopathy: What You Need To Know – National Center for Complementary and Integrative Health (US), accessed 2026. https://www.nccih.nih.gov/health/homeopathy";
const DELHI_ORIGIN =
  "Origin and Growth of Homoeopathy in India – Directorate of AYUSH, Government of NCT of Delhi, accessed 2026. https://homeopathy.delhi.gov.in/homeopathy/origin-and-growth-homeopathy-india";
const TGA_TYPES =
  "Understanding the different types of complementary medicines – Therapeutic Goods Administration (Australia), accessed 2026. https://www.tga.gov.au/resources/guidance/understanding-different-types-complementary-medicines";
const HEALTHDIRECT = "Homeopathy – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/homeopathy";

export const ARTICLES_PART1: SeedArticle[] = [
  // ---------------------------------------------------------------- 1
  {
    slug: "about-homoeopathy",
    category: "understanding",
    sort: 1,
    title: "What is homoeopathy?",
    summary:
      "A plain-language introduction to homoeopathy: where it came from, the ideas behind it, how it is practised today in India and elsewhere, and what major health authorities say about the evidence.",
    seoTitle: "What is homoeopathy? A plain-language introduction",
    seoDescription:
      "An honest introduction to homoeopathy: its origins, main ideas, how it is practised today and what health authorities say about the evidence.",
    body: `Homoeopathy (also spelled homeopathy) is a system of natural medicine that began in Germany in the late 1700s. It was developed by a doctor named Samuel Hahnemann. Today it is used in many countries, and it is especially widespread in India, where it is recognised as one of the AYUSH systems of medicine.

This page explains what homoeopathy is in simple words. It does not tell you whether homoeopathy is right for you. That is a decision to make with an appropriate healthcare professional.

## The main ideas in a few sentences

Homoeopathy is built on a handful of traditional ideas:

- **Like cures like.** A substance that causes certain symptoms in a healthy person is believed to help similar symptoms in a sick person.
- **The individual picture.** A practitioner looks at the whole person – physical symptoms, mood, sleep, food likes and dislikes – and tries to match one medicine to that overall picture.
- **Dilution and shaking.** Medicines are made by diluting a starting substance many times and shaking it hard at each step. Practitioners call this potentisation.
- **The minimum dose.** Homoeopaths traditionally aim to use as little of a medicine as possible.

T> Homoeopaths believe that carefully chosen, highly diluted medicines encourage the body's own healing response.

S> Major reviews, including Australia's NHMRC review in 2015, found no health condition for which there is reliable evidence that homoeopathy is effective. Several of its key ideas do not fit with established chemistry and physics.

You can read more about these ideas in [How homoeopathy is said to work](/knowledge-centre/how-homoeopathy-works).

## What a homoeopathic consultation looks like

A first visit with a homoeopath is often long. You may be asked about your current complaint, your past illnesses, your family history, your emotions, your sleep and even the weather you prefer. Many people say they value this time and attention.

Being listened to carefully is a real and important part of good care. It is also one reason why people can feel better after a consultation, whatever the medicine itself does.

## What homoeopathic medicines are made from

Homoeopathic medicines come from plants, minerals, animal products and other sources. Most are sold as small sugar pills, liquid drops or tablets. Some, called mother tinctures, are not highly diluted at all and can contain meaningful amounts of the original substance. See [Homoeopathic medicines](/knowledge-centre/homoeopathic-medicines) and [Potencies explained](/knowledge-centre/potencies-explained).

## Homoeopathy in India and elsewhere

India has a large, formally regulated homoeopathy sector. Practitioners study for a recognised degree, and education and practice are regulated by the National Commission for Homoeopathy under the Ministry of AYUSH. Research is coordinated by the Central Council for Research in Homoeopathy.

In other countries the picture is different. In the United Kingdom, NHS England stopped funding homoeopathy in 2017 because the lack of evidence did not justify the cost. In Australia, homoeopathy has been excluded from private health insurance rebates since 1 April 2019.

i> Being regulated or officially recognised means there are rules about education, practice and products. It does not by itself show that a treatment works for a particular condition.

## A balanced way to think about it

You may hear very strong opinions about homoeopathy, for and against. A helpful approach is to:

1. Learn what homoeopathy claims, in its own words.
2. Learn what the scientific evidence shows, from trustworthy sources.
3. Talk it through with your doctor before making decisions, especially for children, during pregnancy, or for any serious or long-lasting illness.

!> Homoeopathy should not be used in place of vaccines or proven medical treatment for serious illness. Do not change or end any prescribed treatment without speaking to the doctor who prescribed it.

E> If someone has severe symptoms such as chest pain, difficulty breathing, signs of a stroke or heavy bleeding, call your local emergency number – 112 in India, 000 in Australia.

## Where to go next

- [A short history of homoeopathy](/knowledge-centre/history-of-homoeopathy)
- [What does the scientific evidence say?](/knowledge-centre/scientific-evidence)
- [Why people choose homoeopathy](/knowledge-centre/why-people-choose-homoeopathy)`,
    references: [NHMRC_STATEMENT, NHS_HOMEOPATHY, NCCIH_HOMEOPATHY, HEALTHDIRECT, DELHI_ORIGIN].join("\n"),
    related: ["how-homoeopathy-works", "history-of-homoeopathy", "scientific-evidence", "why-people-choose-homoeopathy"],
  },

  // ---------------------------------------------------------------- 2
  {
    slug: "history-of-homoeopathy",
    category: "understanding",
    sort: 2,
    title: "A short history of homoeopathy",
    summary:
      "From Samuel Hahnemann's experiments in 18th-century Germany to homoeopathy's arrival in Punjab in 1839 and its regulation in modern India – a short, dated timeline with sources.",
    seoTitle: "History of homoeopathy: Hahnemann to modern India",
    seoDescription:
      "A short, dated history of homoeopathy: Hahnemann's ideas, its arrival in India in 1839 and how it is regulated today.",
    body: `Homoeopathy has a history of more than two hundred years. Knowing that history helps explain why it is popular in some places and viewed with doubt in others.

i> A long history tells us that a practice has been used for a long time. It does not, on its own, show that the practice works.

## Samuel Hahnemann and the beginning

Samuel Hahnemann was a German doctor and translator. In his time, common treatments included bloodletting and harsh purges, which often did more harm than good. Hahnemann was unhappy with these methods and looked for a gentler approach.

In 1790, while translating a medical book by the Scottish physician William Cullen, he disagreed with Cullen's explanation of how cinchona bark (the source of quinine) worked against malaria. He took cinchona himself and reported that it produced symptoms he thought resembled malaria. From this he developed the idea that "like cures like".

He went on to test many substances on healthy volunteers, a process homoeopaths call "proving", and to dilute and shake medicines to make them gentler. He set out his system in a book called the Organon, first published in 1810. He revised it several times; his final edition was published only many years after his death.

T> Homoeopaths regard Hahnemann's provings and the Organon as the foundation of their practice.

S> Hahnemann's single self-experiment with cinchona has not been reliably reproduced, and modern reviews have not found reliable evidence that homoeopathy works for any health condition.

## Homoeopathy reaches India

Homoeopathy is generally said to have arrived in India in 1839, through the Transylvanian physician Johann Martin Honigberger. He is reported to have treated Maharaja Ranjit Singh, ruler of Punjab, during his visit. Much of this story comes from Honigberger's own book, and different sources give slightly different dates.

From Bengal, homoeopathy spread widely in the second half of the 19th century. The Calcutta School of Homoeopathy, later the Calcutta Homoeopathic Medical College, was founded in 1881 and is often described as India's oldest homoeopathic college.

## Timeline

~ 1755 | Samuel Hahnemann is born in Meissen, Saxony (in present-day Germany), on 10 April.
~ 1790 | Hahnemann's cinchona bark self-experiment, carried out while translating Cullen's Materia Medica.
~ 1810 | The first edition of the Organon, Hahnemann's main textbook, is published.
~ 1835 | Hahnemann moves to Paris.
~ 1839 | Homoeopathy is generally said to reach India with Dr Johann Martin Honigberger, who treats Maharaja Ranjit Singh of Punjab.
~ 1843 | Hahnemann dies in Paris on 2 July.
~ 1881 | The Calcutta School of Homoeopathy (later the Calcutta Homoeopathic Medical College) is founded.
~ 1973 | India passes the Homoeopathy Central Council Act, creating a central council to regulate homoeopathic education and practice.
~ 1978 | The Central Council for Research in Homoeopathy (CCRH) is constituted as an autonomous research body.
~ 1995 | The Government of India creates a Department of Indian Systems of Medicine and Homoeopathy.
~ 2003 | The department is renamed the Department of AYUSH.
~ 2014 | The Ministry of AYUSH is formed on 9 November.
~ 2015 | Australia's NHMRC publishes its statement finding no reliable evidence that homoeopathy is effective for any health condition.
~ 2017 | NHS England decides to stop funding homoeopathy.
~ 2019 | Australia excludes homoeopathy from private health insurance rebates from 1 April.
~ 2020 | India's National Commission for Homoeopathy Act is passed; the commission replaces the central council in 2021.
~ 2024 | Australia's Natural Therapies Review publishes its updated evaluation of the evidence on homoeopathy.

## Why history matters for you today

History explains why homoeopathy is part of everyday life for many families in India and Punjab. It also explains why health authorities in countries such as the United Kingdom and Australia have reviewed it closely and do not recommend it for treating health conditions.

Both facts can be true at the same time. The best way forward is to understand the history, look at the evidence and make decisions together with a qualified healthcare professional.

## Where to go next

- [What is homoeopathy?](/knowledge-centre/about-homoeopathy)
- [Homoeopathy and other systems of medicine](/knowledge-centre/homoeopathy-and-other-systems)
- [What does the scientific evidence say?](/knowledge-centre/scientific-evidence)`,
    references: [
      DELHI_ORIGIN,
      "A short history of the development of homeopathy in India – Homeopathy (journal), via PubMed, 2010. https://pubmed.ncbi.nlm.nih.gov/20471616/",
      "National Commission for Homoeopathy Act, 2020 – PRS Legislative Research, 2020. https://www.prsindia.org/billtrack/homoeopathy-central-council-amendment-bill-2020",
      NHMRC_STATEMENT,
      NHS_HOMEOPATHY,
      "Changing coverage for some natural therapies (fact sheet) – Australian Government Department of Health, 2019. https://www.health.gov.au/sites/default/files/changing-coverage-for-some-natural-therapies-fact-sheet.docx",
    ].join("\n"),
    related: ["about-homoeopathy", "homoeopathy-and-other-systems", "scientific-evidence"],
  },

  // ---------------------------------------------------------------- 3
  {
    slug: "homoeopathy-and-other-systems",
    category: "understanding",
    sort: 3,
    title: "Homoeopathy and other systems of medicine",
    summary:
      "How homoeopathy differs from modern (conventional) medicine, Ayurveda, naturopathy and herbal medicine – explained simply, with what each system is based on and how it is tested.",
    seoTitle: "Homoeopathy compared with other systems of medicine",
    seoDescription:
      "How homoeopathy differs from modern medicine, Ayurveda, naturopathy and herbal medicine, in simple words.",
    body: `People often use the words homoeopathy, Ayurveda, naturopathy and herbal medicine as if they mean the same thing. They do not. Each system has its own ideas, history and way of preparing medicines.

This page gives a simple, side-by-side picture. It does not rank one system above another for any particular illness.

## Modern (conventional) medicine

- **Also called:** allopathy, Western medicine or evidence-based medicine.
- **Main idea:** understand how the body works and what goes wrong in disease, then test treatments in careful studies.
- **Medicines:** usually contain measured amounts of an active ingredient. Their benefits and risks are studied in clinical trials before approval.
- **Everyday example:** a doctor checks your blood pressure, orders tests and may prescribe a medicine whose effect has been measured in large trials.

## Homoeopathy

- **Main idea:** "like cures like" – a substance that causes symptoms in a healthy person is believed to help similar symptoms in a sick person.
- **Medicines:** often diluted so many times that little or none of the original substance remains. Mother tinctures are an exception and are not highly diluted.
- **Approach:** a detailed, individual consultation to match one medicine to the whole person.
- **Evidence:** major reviews have found no health condition for which there is reliable evidence that homoeopathy is effective. See [What does the scientific evidence say?](/knowledge-centre/scientific-evidence)

## Ayurveda

- **Main idea:** a traditional Indian system based on balancing three doshas (vata, pitta and kapha), along with diet, daily routine and lifestyle.
- **Medicines:** often made from herbs, minerals and metals, usually in measurable amounts – not highly diluted.
- **Important safety point:** because Ayurvedic products can contain real amounts of active substances, they can cause side effects and interact with other medicines. Some products have been found to contain heavy metals.

## Naturopathy

- **Main idea:** supporting the body through lifestyle – diet, exercise, sleep, water therapy, fasting and other natural methods.
- **In India:** recognised as part of the AYUSH group as "Naturopathy" alongside Yoga.
- **Note:** naturopaths may use many different therapies, so the evidence depends on the specific therapy.

## Herbal medicine

- **Main idea:** using plants or plant extracts as medicines.
- **Medicines:** contain real, often measurable amounts of plant chemicals. Many modern medicines were first discovered in plants.
- **Important safety point:** "herbal" does not mean harmless. Herbs can cause side effects and can interact with prescribed medicines.

## How homoeopathy is different from herbal medicine

This is the most common mix-up. A herbal remedy made from a plant contains that plant's chemicals. A homoeopathic medicine made from the same plant may be diluted so far that the plant's chemicals are no longer present in any measurable amount.

i> Always tell your doctor and pharmacist about every product you take – homoeopathic, Ayurvedic, herbal or supplements. This helps them avoid interactions and spot problems early.

## Using more than one system

Many families in India use more than one system of medicine. If you do:

1. Keep every practitioner informed about everything you are taking.
2. Do not change or end prescribed treatment without talking to the doctor who prescribed it.
3. Seek medical care quickly if symptoms are severe, getting worse or not improving.

E> If someone has severe symptoms such as chest pain, difficulty breathing, signs of a stroke or heavy bleeding, call your local emergency number – 112 in India, 000 in Australia.

## Where to go next

- [What is homoeopathy?](/knowledge-centre/about-homoeopathy)
- [Homoeopathic medicines](/knowledge-centre/homoeopathic-medicines)
- [Why people choose homoeopathy](/knowledge-centre/why-people-choose-homoeopathy)`,
    references: [NCCIH_HOMEOPATHY, NHS_HOMEOPATHY, TGA_TYPES, NHMRC_STATEMENT].join("\n"),
    related: ["about-homoeopathy", "homoeopathic-medicines", "scientific-evidence", "why-people-choose-homoeopathy"],
  },

  // ---------------------------------------------------------------- 4
  {
    slug: "why-people-choose-homoeopathy",
    category: "understanding",
    sort: 4,
    title: "Why people choose homoeopathy",
    summary:
      "The common reasons people turn to homoeopathy – family tradition, time and attention, a wish for gentle treatment – and why personal experience and history are not the same as proof of effectiveness.",
    seoTitle: "Why people choose homoeopathy – and what to weigh up",
    seoDescription:
      "Common reasons people choose homoeopathy, and why personal experience and long use are not the same as evidence that it works.",
    body: `Millions of people use homoeopathy, and many speak warmly about it. Understanding why can help you think clearly about your own choices.

i> Your health deserves informed decisions. Learn about your options, understand the available evidence and speak with an appropriate healthcare professional before starting any treatment.

## Common reasons people give

- **Family tradition.** In many Indian and Punjabi homes, homoeopathy has been used for generations. It feels familiar and trusted.
- **Time and attention.** Homoeopathic consultations are often long and personal. Feeling listened to matters a great deal.
- **A wish for gentle treatment.** Many people worry about side effects from strong medicines and look for something they see as milder.
- **Natural appeal.** Homoeopathic medicines are made from plants, minerals and other natural sources, which many people find reassuring.
- **Cost and access.** In parts of India, homoeopathic clinics are easy to reach and affordable.
- **Frustration with other care.** People with long-lasting problems sometimes look for other options when they feel conventional care has not helped enough.

These are real, understandable reasons. They tell us a lot about what people want from healthcare: time, kindness, clear explanations and fewer side effects.

## Why "it worked for me" is not the same as proof

Many people honestly feel better after taking homoeopathy. That feeling is real. But personal experiences and historical use do not establish effectiveness. Here is why:

- **Many illnesses get better on their own.** Colds, many coughs and some aches improve with time, whatever we take.
- **Symptoms come and go.** People often seek help when they feel worst. Feeling better afterwards can simply be the natural ups and downs of an illness.
- **The care itself helps.** A long, caring consultation can reduce worry and improve how we feel. This is sometimes called the placebo or context effect.
- **Other changes happen at the same time.** People may also rest more, eat better or take other medicines.

This is why scientists use fair tests, such as randomised controlled trials, which compare a treatment with a placebo. When homoeopathy has been tested this way, major reviews have not found reliable evidence that it works better than placebo for any health condition. See [What does the scientific evidence say?](/knowledge-centre/scientific-evidence)

T> Supporters of homoeopathy point to their own experience and to two centuries of use as signs that it helps.

S> Long use and personal stories cannot separate the effect of a medicine from natural recovery, the placebo effect and other factors. Only fair, controlled studies can do that.

## Is homoeopathy risk-free?

Highly diluted homoeopathic pills are unlikely to cause harm by themselves. The bigger risks are indirect:

- delaying a proper diagnosis;
- using homoeopathy instead of effective treatment for a serious illness;
- products that are not highly diluted, such as mother tinctures, which can contain real amounts of active substances.

Read more in [Side effects and safety](/knowledge-centre/side-effects-and-safety).

!> Do not use homoeopathy in place of vaccines or proven treatment for serious illness, and do not change or end prescribed treatment without talking to the doctor who prescribed it.

## Questions to ask yourself

1. What am I hoping this treatment will do?
2. Have I had a proper diagnosis from a qualified doctor?
3. What does the best available evidence say for my situation?
4. Does my doctor know about everything I am taking?
5. How will I know if things are not getting better, and what will I do then?

E> If you or someone with you has severe symptoms – chest pain, difficulty breathing, signs of a stroke, a seizure or heavy bleeding – call your local emergency number – 112 in India, 000 in Australia.

## Where to go next

- [Benefits and limitations](/knowledge-centre/benefits-and-limitations)
- [When to contact a doctor](/knowledge-centre/when-to-contact-a-doctor)
- [What is homoeopathy?](/knowledge-centre/about-homoeopathy)`,
    references: [NHMRC_STATEMENT, NHS_HOMEOPATHY, NCCIH_HOMEOPATHY, NTR_HOMEOPATHY].join("\n"),
    related: ["scientific-evidence", "benefits-and-limitations", "when-to-contact-a-doctor", "about-homoeopathy"],
  },

  // ---------------------------------------------------------------- 5
  {
    slug: "how-homoeopathy-works",
    category: "understanding",
    sort: 5,
    title: "How homoeopathy is said to work",
    summary:
      "The traditional ideas behind homoeopathy – like cures like, dilution, succussion and potentisation – explained step by step, alongside what science says about each one.",
    seoTitle: "How homoeopathy is said to work: principles and science",
    seoDescription:
      "Like cures like, dilution, succussion and potentisation explained simply, with what science says about each idea.",
    body: `Homoeopathy rests on a few traditional principles. This page explains each one in simple words, then explains what science says about it. We use the words "is said to" because these are claims made by homoeopathy, not established scientific facts.

## 1. Like cures like

The first principle is called "similia similibus curentur", Latin for "let like be cured by like".

**Everyday example:** cutting an onion makes your eyes water and your nose run. In homoeopathy, a medicine prepared from red onion (Allium cepa) is traditionally chosen for a cold with watery eyes and a runny nose.

T> Homoeopaths believe that a substance which causes certain symptoms in a healthy person can, in prepared form, help a sick person with similar symptoms.

S> There is no established scientific mechanism by which "like cures like" would work, and controlled studies have not shown reliable benefit from homoeopathic medicines chosen this way.

## 2. Dilution

Homoeopathic medicines are prepared by diluting a starting substance again and again, usually in water or alcohol.

- In the **X** (or D) scale, each step is 1 part in 10.
- In the **C** scale, each step is 1 part in 100.

After many steps, the amount of the original substance becomes extremely small. Past a certain point – around 12C – it is unlikely that even a single molecule of the original substance remains. See [Potencies explained](/knowledge-centre/potencies-explained).

## 3. Succussion

At each dilution step, the liquid is shaken hard – traditionally by striking the container against a firm surface. This is called succussion.

T> Homoeopaths believe succussion is essential. They say it passes on the "healing properties" of the substance even when little or none of it remains.

S> There is no reliable scientific evidence that water or alcohol keeps a lasting "memory" of a substance that has been diluted away.

## 4. Potentisation

Dilution plus succussion together is called potentisation. Homoeopaths say that the more a medicine is diluted and shaken, the stronger, or more "potent", it becomes.

This is the opposite of what we see with ordinary medicines and chemicals, where less of a substance usually means less effect.

S> The claim that a medicine becomes more powerful the more it is diluted is not established by science. It conflicts with basic principles of chemistry and physics.

## How a homoeopathic medicine is prepared

[[diagram:preparation]]

## 5. The individual approach

Homoeopaths usually choose one medicine to match the whole person – physical symptoms, mood, sleep, food preferences and more – rather than the name of the illness. Two people with the same diagnosis may be given different medicines.

A careful, personal consultation can be a genuinely helpful experience. However, studies that compared individualised homoeopathy with placebo have not produced reliable evidence that the medicines themselves are effective.

## Putting it together

- The principles of homoeopathy are clear and consistent within the system itself.
- They were developed more than two hundred years ago, before modern chemistry and pharmacology.
- Science has not established a way in which they could work, and major reviews have not found reliable evidence that homoeopathy is effective for any health condition.

i> Understanding how homoeopathy is said to work helps you ask good questions. It is not advice to start or stop any treatment.

!> Never use homoeopathy instead of urgent medical care, vaccines or proven treatment for serious illness.

E> In an emergency, call your local emergency number – 112 in India, 000 in Australia.

## Where to go next

- [Potencies explained](/knowledge-centre/potencies-explained)
- [What does the scientific evidence say?](/knowledge-centre/scientific-evidence)
- [Homoeopathic medicines](/knowledge-centre/homoeopathic-medicines)`,
    references: [NCCIH_HOMEOPATHY, NHS_HOMEOPATHY, NHMRC_STATEMENT, NTR_HOMEOPATHY].join("\n"),
    related: ["potencies-explained", "scientific-evidence", "homoeopathic-medicines", "about-homoeopathy"],
  },

  // ---------------------------------------------------------------- 6
  {
    slug: "potencies-explained",
    category: "medicines",
    sort: 2,
    title: "Potencies explained: X, C, LM and mother tinctures",
    summary:
      "What the numbers and letters on a homoeopathic label mean – X (or D), C, LM (or Q) and mother tincture – with worked examples and a simple tool to see how diluted a potency is.",
    seoTitle: "Homoeopathic potencies explained: X, C, LM, Q and Ø",
    seoDescription:
      "What 6C, 30C, 6X, LM and mother tincture mean on a homoeopathic label, with worked examples and a dilution calculator.",
    body: `If you have looked at a homoeopathic medicine, you may have seen labels such as 6X, 30C, 200C, LM1 or "Q". These show the **potency** – how many times the starting substance was diluted, and on which scale.

i> A potency label tells you how a medicine was prepared. It does not tell you whether the medicine works, whether it is safe for you, or how good its quality is.

## The main scales

### X or D scale (decimal)

- Each step is a dilution of **1 part in 10**.
- "X" is used in India, the UK, the US and Australia. "D" is used in Germany and parts of Europe. 6X and D6 mean the same thing.

### C scale (centesimal)

- Each step is a dilution of **1 part in 100**.
- This is the most common scale in India. Labels such as 6C, 30C and 200C are often written simply as 6, 30 and 200.

### LM or Q scale (fifty-millesimal)

- Each step is commonly described as a dilution of about **1 part in 50,000**, although the full preparation method involves extra steps.
- LM and Q mean the same thing. Hahnemann described this method in the final edition of his Organon.

### Mother tincture (Ø or "Q" in India)

- A mother tincture is the starting liquid, usually a plant extracted in alcohol, **before** any homoeopathic dilution.
- In India, mother tinctures are often labelled "Q" or "Ø". Do not confuse this "Q" with the Q (LM) potency scale – check the label carefully.

!> Mother tinctures are not highly diluted. They can contain real, measurable amounts of plant chemicals and alcohol, so they can cause side effects and interact with other medicines. Ask a doctor or pharmacist before use, especially for children, during pregnancy, or if you take other medicines.

## Worked examples

- **1X** = 1 part in 10. This is one tenth (10^-1) of the starting strength.
- **2X** = 1 part in 100 (10^-2).
- **6C** = six steps of 1 in 100. That is 1 part in a million million, or 10^-12.
- **12C** = a nominal dilution of 10^-24.
- **30C** = a nominal dilution of 10^-60.

## What happens at very high dilutions?

A single drop of a substance contains a very large number of molecules – but not an infinite number. Around a nominal dilution of 10^-24 (roughly 12C or 24X), it becomes unlikely that even one molecule of the original substance remains in a typical dose.

This means that common potencies such as 30C or 200C are, in practical terms, expected to contain only the water, alcohol or sugar used to make them.

[[diagram:dilution]]

T> Homoeopaths believe higher potencies act more deeply and powerfully, even though they contain less of the original substance.

S> The idea that a medicine becomes stronger as it becomes more diluted is not established by science, and controlled studies have not shown reliable benefit from homoeopathic medicines at any potency.

## Try it yourself

Enter a potency from a label to see what scale it uses and how diluted it is.

[[tool:potency]]

## What a potency label does not tell you

- **Effectiveness:** a higher or lower number does not mean the medicine works better.
- **Safety:** a low potency or a mother tincture may contain real amounts of the substance. A high potency is mostly water, alcohol or sugar – but the risk of delaying proper care still applies.
- **Quality:** the label does not show how carefully the product was made. Buy from licensed manufacturers and pharmacies.
- **Dose:** this page never gives doses. Talk to a qualified professional about any medicine you are considering.

E> If someone has swallowed a large amount of any medicine or tincture, or has severe symptoms, call your local emergency number – 112 in India, 000 in Australia.

## Where to go next

- [Homoeopathic medicines](/knowledge-centre/homoeopathic-medicines)
- [How homoeopathy is said to work](/knowledge-centre/how-homoeopathy-works)
- [Side effects and safety](/knowledge-centre/side-effects-and-safety)`,
    references: [
      TGA_TYPES,
      NCCIH_HOMEOPATHY,
      NHS_HOMEOPATHY,
      "The methods of pharmaceutical preparation evolved by Hahnemann between 1801 and 1842 – British Homoeopathic Journal (Thieme), 2001. https://thieme-connect.de/products/ejournals/abstract/10.1016/S0007-0785%2805%2980395-3",
    ].join("\n"),
    related: ["homoeopathic-medicines", "how-homoeopathy-works", "side-effects-and-safety"],
  },

  // ---------------------------------------------------------------- 7
  {
    slug: "scientific-evidence",
    category: "evidence",
    sort: 1,
    title: "What does the scientific evidence say?",
    summary:
      "A fair, plain-language guide to the research on homoeopathy: how evidence is judged, what Australia's NHMRC (2015) and Natural Therapies Review (2024) found, and what the NHS, AYUSH and CCRH say.",
    seoTitle: "Homoeopathy and the scientific evidence – a fair summary",
    seoDescription:
      "What major reviews, including NHMRC 2015 and Australia's 2024 Natural Therapies Review, found about homoeopathy.",
    body: `Many people want to know a simple thing: does homoeopathy work? This page explains how scientists answer questions like that, and what the largest independent reviews have found.

## How evidence is judged

Not all evidence is equally strong. Researchers often think of an evidence ladder, from weaker to stronger:

1. **Personal stories and expert opinion** – useful for ideas, but easily influenced by chance and hope.
2. **Case reports and case series** – descriptions of what happened to individual patients, without a comparison group.
3. **Observational studies** – following groups of people over time. These can show links but not cause and effect.
4. **Randomised controlled trials (RCTs)** – people are randomly given either the treatment or a comparison, such as a placebo. Ideally neither they nor the researchers know who received which.
5. **Systematic reviews of good-quality trials** – combining all the well-conducted trials on a question. This is usually the strongest evidence.

i> A positive result in a single small study is not enough. Results need to be repeated in larger, well-designed studies before they can be trusted.

## Australia's NHMRC review (2015)

In March 2015, Australia's National Health and Medical Research Council (NHMRC) published a Statement, an Information Paper and an Administrative Report on homoeopathy. An independent contractor carried out an overview of systematic reviews, overseen by an expert working committee.

NHMRC concluded that there are no health conditions for which there is reliable evidence that homoeopathy is effective. It advised that people who choose homoeopathy may put their health at risk if they reject or delay treatments for which there is good evidence of safety and effectiveness.

Supporters of homoeopathy complained about how the review was carried out. The Commonwealth Ombudsman investigated and finalised its investigation in August 2023 without adverse findings against NHMRC.

## Australia's Natural Therapies Review (2024)

In 2024 the Australian Government's Natural Therapies Review looked again at the evidence, including newer studies. Its evaluation of homoeopathy found that, for the populations and conditions assessed:

- homoeopathy appeared to provide little to no benefit compared with placebo;
- for many conditions and outcomes, the effects were uncertain (very low certainty of evidence) or unknown.

## Other health authorities

- **NHS (United Kingdom):** states there is no good-quality evidence that homoeopathy is an effective treatment for any health condition. NHS England stopped funding it in 2017.
- **NCCIH (United States):** states there is little evidence to support homoeopathy as an effective treatment for any specific health condition, and that several of its key ideas are not consistent with fundamental concepts of chemistry and physics.
- **Ministry of AYUSH (India):** recognises homoeopathy as one of India's official systems of medicine and supports its education, practice and research.
- **CCRH (India):** the Central Council for Research in Homoeopathy, set up in 1978, is the government body that conducts and coordinates homoeopathy research in India.

## Why "more research" is not the same as "it works"

You may read that homoeopathy "needs more research" or that "studies are ongoing". Research is valuable, and good-quality studies help everyone. But the fact that research is being done does not mean a treatment is effective. Until well-designed studies show a reliable benefit, a treatment should not be described as proven.

## The science problem in brief

T> Homoeopaths believe that diluted and shaken medicines carry the healing properties of the original substance.

S> Most homoeopathic medicines are diluted so far that little or none of the original substance remains. No scientific mechanism has been established that would explain how they could have an effect beyond placebo.

## What this means for you

- If you are considering homoeopathy, talk to a doctor about your diagnosis and about treatments with good evidence.
- Do not delay or replace proven treatment for any serious, long-lasting or worsening condition.
- Tell every healthcare professional about everything you take.

E> In an emergency, call your local emergency number – 112 in India, 000 in Australia.

## Where to go next

- [Benefits and limitations](/knowledge-centre/benefits-and-limitations)
- [Why people choose homoeopathy](/knowledge-centre/why-people-choose-homoeopathy)
- [How homoeopathy is said to work](/knowledge-centre/how-homoeopathy-works)`,
    references: [
      NHMRC_STATEMENT,
      "NHMRC Information Paper: Evidence on the effectiveness of homeopathy for treating health conditions – National Health and Medical Research Council, 2015. https://nla.gov.au/nla.obj-788185806/view",
      NTR_HOMEOPATHY,
      NHS_HOMEOPATHY,
      NCCIH_HOMEOPATHY,
      DELHI_ORIGIN,
      "Indian Journal of Research in Homoeopathy: About the journal (published by the Central Council for Research in Homoeopathy) – CCRH, accessed 2026. https://ijrh.researchcommons.org/journal/about.html",
    ].join("\n"),
    related: ["how-homoeopathy-works", "benefits-and-limitations", "why-people-choose-homoeopathy", "about-homoeopathy"],
  },

  // ---------------------------------------------------------------- 8
  {
    slug: "homoeopathic-medicines",
    category: "medicines",
    sort: 1,
    title: "Homoeopathic medicines: what they are and how to read a label",
    summary:
      "What homoeopathic medicines are made from, the forms they come in, and how to read a label in India and Australia – with a simple label-reading tool. No doses are given.",
    seoTitle: "Homoeopathic medicines: sources, forms and label reading",
    seoDescription:
      "What homoeopathic medicines are, the forms they come in and how to read a homoeopathic label in India and Australia.",
    body: `Homoeopathic medicines are products prepared according to homoeopathic methods, usually by repeated dilution and shaking. This page explains what they are made from, the forms they come in and how to read a label. It does not recommend any medicine and never gives a dose.

## What they are made from

Homoeopathic medicines come from many sources:

- **Plants** – for example Allium cepa (red onion), Arnica montana and Belladonna (deadly nightshade).
- **Minerals and chemicals** – for example sodium chloride (Natrum muriaticum) or sulphur.
- **Animal products** – for example Apis (from the honeybee).
- **Other sources** – homoeopathy also uses some unusual starting materials, which are named on the label in Latin.

Some starting substances are poisonous in their natural form, such as Belladonna. In high potencies they are diluted far beyond measurable amounts, but in mother tinctures and low potencies they may still be present.

!> A Latin name you do not recognise could be a substance that is harmful in low dilutions. Always check with a pharmacist or doctor before using a mother tincture or low-potency product.

## The forms they come in

- **Globules or pills** – small sugar balls (usually sucrose or lactose) onto which the liquid medicine has been dropped.
- **Tablets** – often lactose-based.
- **Liquid dilutions** – drops in water and alcohol.
- **Mother tinctures** – alcohol extracts that are not highly diluted.
- **Creams, ointments and gels** – for use on the skin.
- **Combination products** – several homoeopathic ingredients in one product, often sold for a named complaint.

i> Pills and tablets may contain sugar or lactose, and liquids may contain alcohol. This matters for people with diabetes, lactose intolerance, alcohol avoidance, or for young children.

## How to read a label

[[tool:label]]

### In India

Homoeopathic medicines in India are regulated under the Drugs and Cosmetics Act, 1940 and the Drugs and Cosmetics Rules, 1945. Part IXA of the Rules covers the labelling and packing of homoeopathic medicines, and official quality standards are set out in the Homoeopathic Pharmacopoeia of India. Look for:

- the name of the medicine (often in Latin) and its **potency** (for example 30C, or "Q" for a mother tincture);
- the name and address of the **manufacturer** and the **manufacturing licence number**;
- the **batch number**, date of manufacture and expiry date;
- the alcohol content, where the product is a liquid;
- extra warnings that the Rules require on mother tinctures.

### In Australia

Homoeopathic medicines are regulated by the Therapeutic Goods Administration (TGA) as complementary medicines. Look for:

- **AUST L** – a listed medicine. Mother tinctures and preparations diluted only up to 1,000-fold (1X to 3X) must be listed. Listed medicines are not evaluated by the TGA for effectiveness before they are sold.
- **AUST R** – a registered medicine, which has been assessed in more detail. This is uncommon for homoeopathic products.
- **No AUST number** – many highly diluted homoeopathic products are exempt from being entered on the Australian Register of Therapeutic Goods. An exempt product has not been assessed by the TGA for quality, safety or effectiveness.

## What the label does not tell you

- It does not prove that the medicine works.
- A "natural" label does not mean it is safe for everyone.
- It does not tell you the right dose for you. Doses should only come from a qualified professional who knows your health history.

## Safe buying and storage

1. Buy from licensed pharmacies and registered manufacturers.
2. Check the expiry date and that the seal is unbroken.
3. Keep all medicines, including homoeopathic ones, out of reach of children.
4. Tell your doctor and pharmacist about every product you take.

!> Do not use homoeopathic medicines in place of vaccines or proven treatment for serious illness, and do not change prescribed treatment without talking to the doctor who prescribed it.

E> If a child swallows a bottle of any medicine or tincture, or someone becomes very unwell, call your local emergency number – 112 in India, 000 in Australia.

## Where to go next

- [Potencies explained](/knowledge-centre/potencies-explained)
- [How to use homoeopathy safely](/knowledge-centre/how-to-use-safely)
- [Side effects and safety](/knowledge-centre/side-effects-and-safety)`,
    references: [
      TGA_TYPES,
      "Overview of the regulation of listed medicines and registered complementary medicines – Therapeutic Goods Administration (Australia), accessed 2026. https://www.tga.gov.au/resources/resource/guidance/overview-regulation-listed-medicines-and-registered-complementary-medicines",
      "Drugs Rules, 1945 – Central Drugs Standard Control Organisation, Government of India, accessed 2026. https://cdsco.gov.in/opencms/opencms/en/Acts-and-rules/Drugs-Rules/",
      NCCIH_HOMEOPATHY,
      HEALTHDIRECT,
    ].join("\n"),
    related: ["potencies-explained", "how-to-use-safely", "side-effects-and-safety", "how-homoeopathy-works"],
  },
];
