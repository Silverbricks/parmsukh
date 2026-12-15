// Natural Health Knowledge Centre – English seed content, part 2 (SRS §5–§10): evidence, safety, life stages,
// getting help, the 25 FAQs and the 6 categories. Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked by web search when this file was written (December 2026).

import type { SeedArticle, SeedCategory, SeedFaq } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nhmrc: "NHMRC Statement on Homeopathy – National Health and Medical Research Council (Australia), 2015. https://www.nhmrc.gov.au/about-us/resources/homeopathy",
  nhmrcInfo: "Evidence on the effectiveness of homeopathy for treating health conditions – National Health and Medical Research Council (Australia), 2015. https://nhmrc.gov.au/about-us/publications/evidence-effectiveness-homeopathy-treating-health-conditions",
  hd: "Homeopathy – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/homeopathy",
  nhs: "Homeopathy – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/homeopathy/",
  nccih: "Homeopathy – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/homeopathy",
  tga: "Understanding listed and registered complementary medicine regulation – Therapeutic Goods Administration (Australia), accessed 2026. https://www.tga.gov.au/resources/guidance/understanding-listed-and-registered-complementary-medicine-regulation",
  hdContact: "Contact us (health helpline 1800 022 222) – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/contact-us",
  nhsUrgentBaby: "When to get urgent medical help for babies and children under 5 – NHS (UK), accessed 2026. https://www.nhs.uk/baby/health/when-to-get-urgent-medical-help-for-babies-and-children-under-5/",
  nhsSeriouslyIll: "Is your baby or toddler seriously ill? – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/baby/health/is-your-baby-or-toddler-seriously-ill/",
  erss: "Emergency Response Support System (ERSS, 112) – Ministry of Home Affairs, Government of India, accessed 2026. https://www.mha.gov.in/en/commoncontent/emergency-response-support-system-erss",
  in112: "About 112 India – Emergency Response Support System, Government of India, accessed 2026. https://112.gov.in/about",
  whoVacc: "Vaccines and immunization: What is vaccination? – World Health Organization, accessed 2026. https://www.who.int/news-room/questions-and-answers/item/vaccines-and-immunization-what-is-vaccination",
  placeboBh: "Placebo effect – Better Health Channel (Victoria State Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/placebo-effect",
  placeboNccih: "Placebo effect – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/placebo-effect",
  placeboCochrane: "Placebo interventions for all clinical conditions – Cochrane, accessed 2026. https://www.cochrane.org/CD003974/placebo-interventions-all-clinical-conditions",
  hdPregnancy: "Medicines during pregnancy – healthdirect Australia, 2025. https://www.healthdirect.gov.au/medicines-during-pregnancy",
  hdOlder: "Medicines safety for older people – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/medicines-safety-for-older-people",
  drugsRules: "Drugs Rules, 1945 (homoeopathic medicines, Part VII-A) – Central Drugs Standard Control Organisation, Government of India, 2022 compilation. https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2022/drug_rules/Drugs%20Rules,%201945.pdf",
};
const refs = (...lines: string[]) => lines.join("\n");

export const CATEGORIES: SeedCategory[] = [
  { slug: "understanding", sort: 1, name: "Understanding Homoeopathy", description: "What Homoeopathy is, where it came from and the ideas behind it, explained in plain language." },
  { slug: "medicines", sort: 2, name: "Medicines and potencies", description: "How homoeopathic medicines are made, what potencies like 6C or 30C mean and how to read a label." },
  { slug: "evidence", sort: 3, name: "Evidence and expectations", description: "What research does and does not show, so you can keep your expectations realistic." },
  { slug: "safety", sort: 4, name: "Safety first", description: "Possible risks, safe use, storage and buying, and when to stop and ask for advice." },
  { slug: "life-stages", sort: 5, name: "Different ages and stages", description: "Extra care for babies, children, pregnancy, adults and older people." },
  { slug: "getting-help", sort: 6, name: "Getting the right help", description: "Who to contact, from emergency services to your doctor, pharmacist or a qualified practitioner." },
];

export const ARTICLES_PART2: SeedArticle[] = [
  // ------------------------------------------------------------------ §5
  {
    slug: "benefits-and-limitations",
    category: "evidence",
    sort: 2,
    title: "Benefits and limitations of homoeopathy",
    summary: "Many people say they feel better after using homoeopathy. This page separates what is traditionally claimed from what research has shown, and explains placebo, natural recovery and why feeling better after a product does not prove the product caused it.",
    seoTitle: "Homoeopathy: claimed benefits, evidence and limits",
    seoDescription: "Traditional claims, what research shows, the placebo effect and natural recovery – an honest guide to the benefits and limits of homoeopathy.",
    body: `People who use homoeopathy often describe it warmly. They talk about long, unhurried consultations, gentle-feeling medicines and a sense of being listened to. Those experiences are real and they matter. But "I felt better" and "the medicine worked" are two different statements, and this page explains why.

## What is traditionally claimed

Homoeopathy has been used for more than 200 years. Practitioners describe a number of benefits.

T> Practitioners believe homoeopathy treats the whole person rather than a single symptom, that carefully chosen medicines encourage the body's own healing response, and that it can help with long-term complaints such as allergies, skin problems, sleep difficulties and stress. These are traditional and practitioner beliefs, not established scientific findings.

Some people also value the low-dose approach, the time a practitioner spends with them, and having a sense of control over their own care.

## What has actually been established

Not all "evidence" is equally strong. It helps to know the different levels, from weakest to strongest:

1. **Traditional use** – a medicine has been used for a long time. This tells us people have trusted it, not that it works.
2. **Personal experience** – "it helped me" or "it helped my neighbour". Honest and meaningful, but easily influenced by the things explained below.
3. **Laboratory research** – experiments on cells or animals. Interesting, but results often do not carry over to people.
4. **Clinical studies** – a treatment is tested in people, ideally against a dummy treatment (placebo) without anyone knowing who got which.
5. **Systematic reviews** – experts gather all the good-quality clinical studies on a question and weigh them together.
6. **Established effectiveness** – consistent, reliable results from good studies, accepted by independent health authorities.

S> Australia's National Health and Medical Research Council assessed more than 1,800 papers and concluded that there are no health conditions for which there is reliable evidence that homeopathy is effective. The NHS in the UK and the US National Center for Complementary and Integrative Health reach similar conclusions: there is little or no good-quality evidence that homoeopathy works for any specific health condition.

This does not mean every person who felt better imagined it. It means that, when homoeopathy has been tested carefully, the improvement has not been shown to come from the medicine itself.

## Understanding the placebo effect

### What is a placebo?

A placebo is a "dummy" treatment, such as a sugar pill, that contains no active medicine. Researchers use placebos to check whether a real medicine does more than simply taking something.

### What is the placebo effect?

The placebo effect is when a person's health appears to improve after a dummy treatment. It is driven largely by expectation – believing a treatment will help, and the care and attention that come with it. It can genuinely change how symptoms such as pain or tiredness feel, although it does not affect every condition, and it usually does not change the underlying disease.

### Why people may feel better after care

Several things can make us feel better at the same time as taking a remedy:

- **Natural recovery** – colds, minor aches and many skin flare-ups get better on their own in days or weeks.
- **Symptoms that come and go** – many long-term conditions have good and bad patches. People often seek help at their worst point, so some improvement afterwards is likely anyway.
- **Attention and reassurance** – a long, caring conversation can reduce worry, and less worry can mean fewer symptoms.
- **Other changes** – better sleep, rest, diet or another treatment started at the same time.

### Why "I got better" does not prove the product worked

If you take a product on Monday and feel better on Thursday, it is natural to connect the two. But the improvement may have happened without the product. Only fair tests that compare a treatment with a placebo can show whether the product itself made the difference.

## A balanced way forward

- Enjoy the parts of care that help you feel supported, but keep your expectations realistic.
- Use Homoeopathy, if you choose to, only alongside – never instead of – treatment your doctor recommends.
- If symptoms are severe, getting worse or not improving, seek medical advice.

!> Never stop, reduce or replace prescribed medication because of homoeopathy without first discussing it with your treating healthcare professional.

## Where to go next

- [What does the scientific evidence say?](/knowledge-centre/scientific-evidence)
- [Are homoeopathic medicines safe?](/knowledge-centre/side-effects-and-safety)
- [How homoeopathy is said to work](/knowledge-centre/how-homoeopathy-works)`,
    references: refs(R.nhmrc, R.nhmrcInfo, R.nhs, R.nccih, R.placeboBh, R.placeboCochrane),
    related: ["scientific-evidence", "why-people-choose-homoeopathy", "side-effects-and-safety"],
  },

  // ------------------------------------------------------------------ §6
  {
    slug: "side-effects-and-safety",
    category: "safety",
    sort: 1,
    title: "Are homoeopathic medicines safe?",
    summary: "Homoeopathic medicines are often seen as harmless, but they can still carry risks – most of all when they delay proper treatment. Learn the main risks, what \"homoeopathic aggravation\" means, and exactly when to stop and get medical advice.",
    seoTitle: "Are homoeopathic medicines safe? Risks and warning signs",
    seoDescription: "The real risks of homoeopathic products, why worsening symptoms are not a sign of healing, and when to stop and seek medical help.",
    body: `E> If someone has trouble breathing, chest pain, a seizure, severe bleeding, sudden weakness or confusion, or is hard to wake, call your local emergency number – 112 in India, 000 in Australia – straight away. Do not wait to see whether a remedy works.

Many highly diluted homoeopathic medicines contain very little of their starting substance, so people often assume they are harmless. That assumption can be dangerous. Some risks come from the product itself, and the biggest risk usually comes from what is **not** done while relying on it.

## The main risks

1. **Delaying effective treatment.** Using Homoeopathy instead of proven care for a serious or worsening illness can let it become harder to treat. Health authorities in Australia, the UK and the US all warn about this.
2. **Missing a serious diagnosis.** Symptoms such as a lasting cough, weight loss, a lump or ongoing pain need a proper medical assessment, not only a remedy.
3. **Products that are not highly diluted.** Mother tinctures and low potencies (such as 1X–3X) can contain measurable amounts of plant, mineral or animal ingredients, which can cause side effects or interact with other medicines.
4. **Poor-quality or contaminated products.** Serious harm has been linked to products that contained more of an ingredient than expected, or heavy metals. In 2017 the US Food and Drug Administration warned about homeopathic teething products containing inconsistent amounts of belladonna.
5. **Allergies and sensitivities.** Tablets and pills often contain lactose or sucrose, and liquids may contain alcohol.
6. **Alcohol content.** Alcohol-based drops may not be suitable for babies, children, pregnancy, people avoiding alcohol for health or faith reasons, or people taking certain medicines.
7. **Stopping prescribed medicine.** Stopping or reducing treatment for conditions such as asthma, diabetes, epilepsy, heart disease or depression can be dangerous.
8. **False reassurance.** Feeling "covered" by a remedy can lead people to skip vaccinations, check-ups or screening.

S> Australia's healthdirect states that using homeopathy in place of prescribed treatment is unsafe, and the US National Center for Complementary and Integrative Health notes that serious harm has occurred when people used homeopathic products instead of effective treatment.

## What is "homoeopathic aggravation"?

T> Some practitioners believe that symptoms may briefly get worse after starting a homoeopathic medicine, and they call this an "aggravation" – a sign that the body is responding. This is a traditional belief and it has not been established by reliable research.

!> Worsening symptoms must never simply be assumed to be a sign of healing. Symptoms can get worse because the illness is getting worse, because of a reaction to the product, or because something new is going on. If symptoms get worse, stop and seek advice from a doctor or pharmacist.

## When to stop and seek advice

Stop using the product and talk to a doctor, pharmacist or the practitioner who advised it if:

- symptoms get worse, or new symptoms appear;
- there is no improvement after a few days for a short-term problem, or within the time your doctor suggested;
- you notice a rash, swelling, itching, stomach upset or any other unexpected reaction;
- a baby, young child, pregnant woman or older person is unwell;
- you are taking prescription medicines and are unsure about combining them;
- you have a fever that is high or lasting, or you simply feel something is wrong.

Seek **urgent** help for any of the emergency signs at the top of this page.

[[find-help]]

## Using products more safely

- Tell your doctor and pharmacist about every product you use, including homoeopathic and herbal ones.
- Buy from reliable sources and check the label carefully – see [Understand your medicine label](/knowledge-centre/understand-your-medicine-label).
- Keep all medicines out of reach of children.

!> Never stop, reduce or replace prescribed medication because of homoeopathy without first discussing it with your treating healthcare professional.

## Where to go next

- [How to use homoeopathic medicines safely](/knowledge-centre/how-to-use-safely)
- [Homoeopathic medicines: what they are and how to read a label](/knowledge-centre/homoeopathic-medicines)
- [When to contact a doctor](/knowledge-centre/when-to-contact-a-doctor)`,
    references: refs(R.hd, R.nccih, R.nhs, R.nhmrc, R.in112),
    related: ["how-to-use-safely", "when-to-contact-a-doctor", "homoeopathic-medicines"],
  },

  // ------------------------------------------------------------------ §7
  {
    slug: "how-to-use-safely",
    category: "safety",
    sort: 2,
    title: "How to use homoeopathic medicines safely",
    summary: "Practical steps before you use a homoeopathic product, the treatments it must never replace, how to store medicines safely, and how to tell a genuine, properly labelled product from a doubtful one.",
    seoTitle: "Using homoeopathic medicines safely: a practical guide",
    seoDescription: "Check before you use, never drop prescribed treatment, store medicines safely and buy genuine, properly labelled homoeopathic products.",
    body: `If you choose to use a homoeopathic product, a few simple habits make it much safer. Think of this page as a checklist you can come back to.

## Before you use a product

- **Know what you are treating.** If you are not sure what is causing your symptoms, see a doctor first. A remedy should never be a way of avoiding a diagnosis.
- **Tell your doctor and pharmacist.** Mention every product you take, including homoeopathic, herbal and vitamin products.
- **Read the whole label.** Check the ingredients, potency, dose, warnings, alcohol or lactose content and expiry date.
- **Take extra care for vulnerable people.** Babies, children, pregnant or breastfeeding women, older people and anyone with a long-term illness should get advice first.
- **Decide in advance when you will seek help.** For example: "If this cough is not better in a week, or I feel worse, I will see my GP."

## Treatments homoeopathy must not replace

!> Never stop, reduce or replace prescribed medication because of homoeopathy without first discussing it with your treating healthcare professional.

Homoeopathy must never be used instead of:

- emergency treatment;
- cancer treatment;
- diabetes management, including insulin and other diabetes medicines;
- asthma management, including preventer and reliever inhalers;
- antibiotics when they are medically required;
- vaccinations;
- treatment of serious infections;
- treatment of serious mental health conditions.

S> Health authorities including the NHS and healthdirect advise talking to your doctor before making any change to prescribed treatment or skipping vaccinations, and the NHMRC advises that homoeopathy should not be used for chronic, serious or potentially serious conditions.

## Storing medicines safely

- Keep all medicines, including homoeopathic ones, **out of reach and sight of children**. Sweet-tasting pills can be attractive to little ones.
- Store in a cool, dry place away from direct sunlight, as the label directs.
- Keep products in their original containers with the label, so you always know what they are.
- Close bottles tightly; alcohol-based liquids can evaporate and are flammable.
- Do not use anything past its expiry date or that looks or smells different. Ask your pharmacist how to dispose of old medicines.

## Buying genuine products

A trustworthy product tells you clearly what it is. Look for:

- **A genuine manufacturer** – a named company with a contact address.
- **Full ingredient information** – the medicine's name, its potency (for example 30C or 6X), and other ingredients such as alcohol, lactose or sucrose.
- **Sound packaging** – sealed, undamaged, with a batch number.
- **An expiry date** that has not passed.
- **Regulatory details for your country:**
  - **India** – homoeopathic medicines are regulated under the Drugs and Cosmetics Act, 1940 and the Drugs Rules, 1945. The label should show a manufacturing licence number, and medicines are expected to meet the standards of the Homoeopathic Pharmacopoeia of India.
  - **Australia** – many complementary medicines show an **AUST L** or **AUST R** number from the Australian Register of Therapeutic Goods. Some highly diluted homoeopathic preparations are exempt from being listed but must still follow labelling and advertising rules, while mother tinctures and very low potencies must be listed. Because these rules can change, check the Therapeutic Goods Administration (TGA) website for the current position.
- **A reliable supplier** – a registered pharmacy or established, reputable seller rather than an unknown website or social-media advert.

!> Be wary of any product or seller that promises a certain cure, claims to treat "all" diseases, says a product is completely risk-free, or tells you to drop your prescribed treatment. These are warning signs of an unreliable product.

[[tool:label]]

If you are unsure about a product, ask a pharmacist, or [ask PARMSUKH](/knowledge-centre/ask-parmsukh).

## Where to go next

- [Are homoeopathic medicines safe?](/knowledge-centre/side-effects-and-safety)
- [Homoeopathic medicines: what they are and how to read a label](/knowledge-centre/homoeopathic-medicines)
- [When to contact a doctor](/knowledge-centre/when-to-contact-a-doctor)`,
    references: refs(R.nhs, R.hd, R.nhmrc, R.tga, R.drugsRules, R.nccih),
    related: ["side-effects-and-safety", "homoeopathic-medicines", "potencies-explained"],
  },

  // ------------------------------------------------------------------ §8.2 / §8.3
  {
    slug: "homoeopathy-for-children",
    category: "life-stages",
    sort: 1,
    title: "Homoeopathy for children and babies",
    summary: "Children and especially babies can become seriously ill quickly. This page explains why necessary treatment must never be delayed, why babies need prompt medical assessment rather than self-treatment, and the warning signs that need urgent help.",
    seoTitle: "Homoeopathy for children and babies: safety first",
    seoDescription: "Why children and babies need prompt medical assessment, why treatment must never be delayed, and the urgent warning signs every parent should know.",
    body: `E> If a baby or child has difficulty breathing, blue, grey or very pale skin, a rash that does not fade when you press a glass on it, a fit (seizure), or is very hard to wake, call your local emergency number – 112 in India, 000 in Australia – now.

Parents often look for gentle options for their children, and it is natural to want to avoid "strong" medicines. This page is about keeping children safe whatever choices a family makes.

## Children

Children are not small adults. Their bodies handle illness and medicines differently, and they may not be able to explain how they feel.

!> Homoeopathy must never delay or replace necessary medical treatment for a child. This includes vaccinations, antibiotics when a doctor says they are needed, asthma inhalers, and treatment for any serious or worsening illness.

S> Health authorities including the NHS and the US National Center for Complementary and Integrative Health state that there is no good-quality evidence that homoeopathy works for any specific condition, and that homeopathic products are not a substitute for vaccination.

If you choose to use a homoeopathic product for a child:

- Talk to your doctor or pharmacist first, and tell them about every product your child takes.
- Check the label for alcohol, lactose or sugar, and for the age it is meant for.
- Keep all medicines out of reach – sweet pills can be mistaken for sweets.
- Set a limit: if your child is not better within a day or two, or gets worse, see a doctor.

In 2017 the US Food and Drug Administration warned parents about homeopathic teething products that contained inconsistent amounts of belladonna, a reminder that "homoeopathic" does not always mean "harmless".

## Babies and infants

Babies can become seriously unwell very quickly, and the signs can be subtle. A fever in a very young baby can be the first sign of a serious infection.

!> Babies and infants need prompt assessment by a doctor or nurse when they are unwell. Please do not try to treat an unwell baby yourself with homoeopathic or any other products.

The NHS advises getting urgent medical help if a baby or young child:

- has difficulty breathing, is grunting, or is sucking in under the ribs;
- has blue, grey, pale or blotchy skin, lips or tongue;
- has a rash that does not fade when a glass is pressed against it;
- is very hard to wake, or will not stay awake;
- has a fit (seizure) for the first time, even if they recover;
- has had no wet nappy for 12 hours;
- is under 8 weeks old and you are very worried about them.

Trust your instincts. You know your baby best, and if something feels wrong, get help.

[[find-help]]

## Getting advice

In Australia you can call healthdirect on 1800 022 222 to speak with a registered nurse at any time. In India, call 112 in an emergency. For non-urgent questions, your family doctor, paediatrician, child health nurse or pharmacist is the right person to ask.

## Where to go next

- [When to contact a doctor](/knowledge-centre/when-to-contact-a-doctor)
- [Homoeopathy during pregnancy and breastfeeding](/knowledge-centre/homoeopathy-during-pregnancy)
- [How to use homoeopathic medicines safely](/knowledge-centre/how-to-use-safely)`,
    references: refs(R.nhsUrgentBaby, R.nhsSeriouslyIll, R.nhs, R.nccih, R.hdContact),
    related: ["when-to-contact-a-doctor", "side-effects-and-safety", "homoeopathy-during-pregnancy"],
  },

  // ------------------------------------------------------------------ §8.5
  {
    slug: "homoeopathy-during-pregnancy",
    category: "life-stages",
    sort: 2,
    title: "Homoeopathy during pregnancy and breastfeeding",
    summary: "During pregnancy, every product you take can matter for two people. Diluted or natural does not automatically mean safe. Talk to your doctor, midwife or pharmacist first, and take extra care with alcohol-based liquids and mother tinctures.",
    seoTitle: "Homoeopathy in pregnancy: what to check first",
    seoDescription: "Before using homoeopathic products in pregnancy, speak with your doctor, midwife or pharmacist. Natural or diluted does not automatically mean safe.",
    body: `Pregnancy is a time when many people want to avoid medicines where they can, and some turn to natural or homoeopathic products for that reason. Wanting to protect your baby is exactly right – and it is also why it is worth checking before you take anything.

## Talk to someone first

!> Before using any homoeopathic product while you are pregnant, planning a pregnancy or breastfeeding, talk to your doctor, midwife or pharmacist.

They can look at the exact product, think about any other medicines or supplements you take, and help you decide. Bring the packet with you so they can read the label.

S> Australia's healthdirect advises that complementary medicines – which include vitamins, herbal medicines, aromatherapy and homoeopathy – may be described as natural, but that does not make them safe, and their safety in pregnancy is often poorly understood. It recommends talking to your doctor or pharmacist before using them.

## "Diluted" or "natural" does not automatically mean safe

It is easy to assume a gentle-sounding product cannot cause harm. In pregnancy, that is not a safe assumption:

- Not every homoeopathic product is highly diluted. Some contain measurable amounts of the original plant, mineral or animal ingredient.
- Product quality varies, and some products have been found to contain more of an ingredient than expected.
- Relying on a remedy may delay care for a problem that needs proper attention.

## Alcohol-based liquids

Many homoeopathic drops and liquids are made with alcohol. Check the label for alcohol content, and ask your doctor, midwife or pharmacist whether the product is suitable, whether there is an alcohol-free form, or whether it is needed at all.

## Mother tinctures

A mother tincture is the strong starting liquid used to make homoeopathic medicines, usually a plant extract in alcohol. Because it is not diluted, it contains much more of the original substance – and alcohol. Mother tinctures should not be used in pregnancy unless a doctor or pharmacist who knows your situation has said it is suitable.

## Symptoms that need medical care, not self-treatment

Contact your midwife, doctor or maternity unit promptly – rather than trying a remedy – if you have:

- bleeding from the vagina;
- severe or ongoing tummy pain;
- a fever;
- your baby moving less than usual;
- any symptom that worries you, or a feeling that something is wrong.

E> In an emergency, call your local emergency number – 112 in India, 000 in Australia.

## Don't stop prescribed care

!> Never stop, reduce or replace prescribed medication because of homoeopathy without first discussing it with your treating healthcare professional.

This includes medicines for conditions such as epilepsy, diabetes, thyroid problems, high blood pressure, asthma and depression, as well as recommended pregnancy supplements and vaccinations.

In Australia you can call healthdirect on 1800 022 222 at any time to speak to a registered nurse. For more about product safety, read [Are homoeopathic medicines safe?](/knowledge-centre/side-effects-and-safety).

## Where to go next

- [Are homoeopathic medicines safe?](/knowledge-centre/side-effects-and-safety)
- [Homoeopathy for children and babies](/knowledge-centre/homoeopathy-for-children)
- [When to contact a doctor](/knowledge-centre/when-to-contact-a-doctor)`,
    references: refs(R.hdPregnancy, R.hd, R.nccih, R.hdContact),
    related: ["side-effects-and-safety", "homoeopathic-medicines", "how-to-use-safely"],
  },

  // ------------------------------------------------------------------ §8.1 / §8.4
  {
    slug: "adults-and-older-people",
    category: "life-stages",
    sort: 3,
    title: "Homoeopathy for adults and older people",
    summary: "Adults and older people often manage long-term conditions and several medicines at once. Learn how to use homoeopathic products sensibly alongside medical care, why interactions and medicine lists matter, and when to seek advice.",
    seoTitle: "Homoeopathy for adults and older people: using it safely",
    seoDescription: "How adults and older people can think about homoeopathy alongside existing conditions and multiple medicines, and when to get medical advice.",
    body: `Many adults try homoeopathy for everyday complaints, or because they want a more personal kind of care. Older people may be drawn to it because they already take a lot of tablets and would like something gentler. This page helps you weigh those choices safely.

## Adults

For a healthy adult with a minor, short-lived problem – a mild cold or a stiff back after gardening – the main question is usually whether the problem is getting better.

- **Get a diagnosis for anything new, severe or lasting.** A remedy should not be a way of putting off a check-up.
- **Set a time limit.** If a short-term problem is not improving within a few days, or gets worse, see a doctor or pharmacist.
- **Keep up screening and vaccinations.** Cervical, breast and bowel screening, blood pressure checks and recommended vaccines catch problems early.
- **Be cautious about mental health.** Low mood, anxiety or sleep problems that last more than a couple of weeks deserve a proper conversation with a doctor.

S> Reviews by Australia's NHMRC and information from the NHS and the US NCCIH found no reliable evidence that homoeopathy is effective for any specific health condition. The NHMRC advises that it should not be used for chronic, serious or potentially serious conditions.

## Older people

### Existing conditions

Older adults are more likely to live with long-term conditions such as heart disease, diabetes, arthritis, lung disease or memory problems. These need regular medical care, and new or changing symptoms can be a sign that something needs attention.

### Many medicines and possible interactions

Taking five or more medicines is called **polypharmacy**. Healthdirect explains that as we age, changes in the body can make us more sensitive to medicines and slower to clear them, which raises the chance of side effects and interactions.

Highly diluted homoeopathic medicines are unlikely to interact with other medicines. But mother tinctures and low potencies can contain active ingredients, and alcohol-based liquids can matter if you take medicines that should not be mixed with alcohol. Adding any product also makes it easier to mix up doses.

### Practical tips

- Keep an up-to-date **list of everything you take**, including homoeopathic, herbal and over-the-counter products, and bring it to appointments.
- Ask your doctor or pharmacist for a regular **medicines review** – healthdirect suggests every 6 to 12 months, or sooner when something changes.
- Use a pill organiser, and keep products in their labelled packets.
- Ask a family member or carer to help if reading labels is difficult.

!> Never stop, reduce or replace prescribed medication because of homoeopathy without first discussing it with your treating healthcare professional.

## When to seek advice

Talk to your doctor or pharmacist before starting any new product, and seek medical help promptly for:

- new confusion, drowsiness, dizziness or falls;
- chest pain, breathlessness or new swelling of the legs;
- unexplained weight loss, bleeding or a new lump;
- a fever, or symptoms that are getting worse.

E> For chest pain, severe breathlessness, sudden weakness, slurred speech or a face that droops on one side, call your local emergency number – 112 in India, 000 in Australia – immediately.

## Where to go next

- [When to contact a doctor](/knowledge-centre/when-to-contact-a-doctor)
- [How to use homoeopathic medicines safely](/knowledge-centre/how-to-use-safely)
- [Are homoeopathic medicines safe?](/knowledge-centre/side-effects-and-safety)`,
    references: refs(R.hdOlder, R.nhmrc, R.nhs, R.nccih, R.hd),
    related: ["how-to-use-safely", "when-to-contact-a-doctor", "side-effects-and-safety"],
  },

  // ------------------------------------------------------------------ §9
  {
    slug: "when-to-contact-a-doctor",
    category: "getting-help",
    sort: 1,
    title: "When to contact a doctor",
    summary: "Knowing who to call can save precious time. This guide sorts symptoms into emergencies, problems that need urgent assessment, things your regular doctor can handle, and questions for a pharmacist or qualified practitioner.",
    seoTitle: "When to contact a doctor: emergency, urgent or routine",
    seoDescription: "Know when to call 112 or 000, when to get urgent care, when to see your GP and who to ask about homoeopathic products.",
    body: `Whatever kind of care you prefer, some situations need a doctor – and some need one right now. This page helps you decide quickly.

## Emergencies: call now

E> Call your local emergency number – **112 in India, 000 in Australia** – if someone has any of these signs.

- Difficulty breathing, or blue or grey lips or skin.
- Chest pain or pressure, especially if it spreads to the arm, jaw or back.
- Sudden weakness or numbness, a drooping face, slurred speech or confusion (possible stroke).
- A seizure (fit), collapse, or being very hard to wake.
- Severe bleeding, a serious injury or a severe burn.
- A severe allergic reaction: swelling of the face or throat, or trouble breathing or swallowing.
- Suspected poisoning or overdose.
- Thoughts of suicide or of harming someone, with immediate risk.

India's 112 is a single emergency number that connects to police, fire and ambulance services. In Australia, 000 connects you to police, fire and ambulance.

[[find-help]]

## Urgent: get seen today

Contact a doctor, after-hours service or urgent care centre the same day for:

- any illness in a baby under 3 months, or a baby or child who is not feeding, has far fewer wet nappies, or seems floppy or unusually sleepy;
- a high or lasting fever, especially with a rash, stiff neck or severe headache;
- vomiting or diarrhoea with signs of dehydration;
- severe or worsening pain;
- symptoms that are getting worse quickly;
- bleeding or severe pain during pregnancy, or a baby moving less than usual;
- a reaction after starting a new product or medicine.

In Australia you can call **healthdirect on 1800 022 222**, any time of day or night, to speak to a registered nurse who can tell you where to go.

## Routine: book an appointment

See your regular doctor (GP) for:

- symptoms that have lasted more than a couple of weeks, or keep coming back;
- unexplained weight loss, a new lump, or changes in a mole;
- a long-term condition that is not well controlled;
- low mood, anxiety or sleep problems that are affecting daily life;
- a medicines review, especially if you take several medicines;
- before making any change to prescribed treatment.

!> Never stop, reduce or replace prescribed medication because of homoeopathy without first discussing it with your treating healthcare professional.

## Questions about homoeopathic products

For questions about a particular product – what is in it, its potency, alcohol content, or whether it is suitable with your other medicines – you can ask:

- a **pharmacist**, who can also check for interactions;
- a **qualified practitioner** – in India, a registered homoeopathic doctor; elsewhere, check what registration applies, as in some countries (such as the UK) homeopaths are not legally regulated;
- the **PARMSUKH team** through [Ask PARMSUKH](/knowledge-centre/ask-parmsukh) for general product information (we cannot diagnose or give individual medical advice).

i> If you are ever unsure whether something is urgent, treat it as urgent and get advice.

## Where to go next

- [Are homoeopathic medicines safe?](/knowledge-centre/side-effects-and-safety)
- [How to use homoeopathic medicines safely](/knowledge-centre/how-to-use-safely)
- [Frequently asked questions](/knowledge-centre/faqs)`,
    references: refs(R.erss, R.in112, R.hdContact, R.nhsUrgentBaby, R.nhs),
    related: ["side-effects-and-safety", "homoeopathy-for-children", "adults-and-older-people"],
  },
];

// ------------------------------------------------------------------ §10 FAQs (SRS order)
export const FAQS: SeedFaq[] = [
  {
    sort: 1, category: "understanding", question: "What is homoeopathy?", article: "about-homoeopathy",
    answer: "Homoeopathy is a system of natural medicine developed in Germany in the late 1700s. It uses very small, often highly diluted, doses of substances from plants, minerals or animals, chosen according to the idea of \"like cures like\". It is widely used in India and many other countries. Major health authorities have found no reliable evidence that it is effective for any specific health condition, so it should only ever be used alongside, not instead of, medical care.",
    references: refs(R.nhs, R.nhmrc),
  },
  {
    sort: 2, category: "understanding", question: "Who developed homoeopathy?", article: "history-of-homoeopathy",
    answer: "Homoeopathy was developed by Samuel Hahnemann, a German physician, in the late 18th century. He was unhappy with harsh medical practices of his time, such as bloodletting, and looked for a gentler approach. His ideas spread through Europe, to America and to India, where homoeopathy remains popular today.",
    references: refs(R.nhs, R.nccih),
  },
  {
    sort: 3, category: "understanding", question: "What is the meaning of like cures like?", article: "how-homoeopathy-works",
    answer: "\"Like cures like\" is the central idea of homoeopathy: a substance that causes certain symptoms in a healthy person is believed, in tiny doses, to help similar symptoms in someone who is unwell. For example, onion makes the eyes water, so a remedy made from onion is traditionally used for watery-eyed colds. This is a traditional principle, not an established scientific finding.",
    references: refs(R.nccih, R.nhs),
  },
  {
    sort: 4, category: "medicines", question: "How are homoeopathic medicines prepared?", article: "homoeopathic-medicines",
    answer: "A starting substance is first made into a strong liquid, called a mother tincture, or ground with lactose. It is then diluted step by step, usually 1 part in 10 or 1 part in 100, and shaken firmly between each step (called succussion). The final liquid is used as drops or added to small sugar pills or tablets.",
    references: refs(R.nccih, R.nhs),
  },
  {
    sort: 5, category: "medicines", question: "What does 6C, 30C or 200C mean?", article: "potencies-explained",
    answer: "The letter shows how each step was diluted: \"C\" means 1 part in 100, and \"X\" (or \"D\") means 1 part in 10. The number shows how many times this was repeated. So 6C has been diluted 1 in 100 six times, and 30C thirty times. At around 12C and above, it is very unlikely that even one molecule of the original substance remains.",
    references: refs(R.nccih, R.nhs),
  },
  {
    sort: 6, category: "medicines", question: "What is a mother tincture?", article: "homoeopathic-medicines",
    answer: "A mother tincture (often written \"Q\" or \"Ø\") is the strong starting liquid used to make many homoeopathic medicines, usually a plant extract in alcohol. Because it is not diluted, it contains much more of the original substance than higher potencies, as well as alcohol. That means it can cause side effects or interactions, so take extra care and ask a pharmacist, especially in pregnancy, for children or if you take other medicines.",
    references: refs(R.tga, R.nccih),
  },
  {
    sort: 7, category: "medicines", question: "Are all homoeopathic medicines highly diluted?", article: "potencies-explained",
    answer: "No. Many are highly diluted, but mother tinctures and low potencies such as 1X to 3X can contain measurable amounts of their ingredients. The US National Center for Complementary and Integrative Health notes that some products labelled as homeopathic may contain substantial amounts of active ingredients. Always check the potency on the label.",
    references: refs(R.nccih, R.tga),
  },
  {
    sort: 8, category: "medicines", question: "Do homoeopathic medicines contain original ingredients?", article: "potencies-explained",
    answer: "It depends on the potency. Mother tinctures and low potencies still contain the original ingredient, sometimes in meaningful amounts. Very high potencies, such as 30C, are so diluted that it is unlikely any of the original substance remains; what is left is mainly water, alcohol, lactose or sugar. Practitioners believe the preparation process leaves an effect behind, but this has not been shown by reliable research.",
    references: refs(R.nccih, R.nhs),
  },
  {
    sort: 9, category: "safety", question: "Can Homoeopathic medicines cause side effects?", article: "side-effects-and-safety",
    answer: "Yes, they can. Low potencies and mother tinctures can contain active ingredients, poor-quality products may be contaminated, and pills or drops can contain lactose, sugar or alcohol. The biggest risk is usually indirect: delaying or replacing effective treatment. If you notice any unexpected reaction, or your symptoms get worse, stop and speak to a doctor or pharmacist.",
    references: refs(R.nccih, R.hd),
  },
  {
    sort: 10, category: "safety", question: "Can Homoeopathy interact with other medicines?", article: "how-to-use-safely",
    answer: "Highly diluted products are unlikely to interact with other medicines, but mother tinctures and low potencies may, because they contain active ingredients. Alcohol-based liquids can also matter if you take medicines that should not be mixed with alcohol. Always tell your doctor and pharmacist about every product you take so they can check.",
    references: refs(R.nccih, R.hdOlder),
  },
  {
    sort: 11, category: "safety", question: "Can I take homoeopathy with conventional medicine?", article: "how-to-use-safely",
    answer: "Many people do, and it is usually only a concern if a product contains active ingredients or alcohol. The important thing is that homoeopathy is used alongside, never instead of, the treatment your doctor recommends. Tell your doctor and pharmacist what you are using so your care stays safe and joined up.",
    references: refs(R.hd, R.nhs),
  },
  {
    sort: 12, category: "safety", question: "Can I stop my regular medicines?", article: "how-to-use-safely",
    answer: "No – not without first talking to the healthcare professional who prescribed them. Stopping or reducing medicines for conditions such as asthma, diabetes, epilepsy, heart disease or depression can be dangerous. Health authorities including healthdirect advise keeping up prescribed treatment and talking to your doctor before making any change.",
    references: refs(R.hd, R.nhs),
  },
  {
    sort: 13, category: "life-stages", question: "Is Homoeopathy suitable for children?", article: "homoeopathy-for-children",
    answer: "Children can become unwell quickly and need proper medical assessment, so talk to a doctor or pharmacist before using any product for a child. Homoeopathy must never delay or replace necessary treatment, vaccinations or antibiotics when a doctor says they are needed. Babies who are unwell should always be seen promptly by a doctor or nurse rather than treated at home.",
    references: refs(R.nhsUrgentBaby, R.nccih),
  },
  {
    sort: 14, category: "life-stages", question: "Can pregnant women use homoeopathy?", article: "homoeopathy-during-pregnancy",
    answer: "Talk to your doctor, midwife or pharmacist before using any homoeopathic product while pregnant or breastfeeding. Healthdirect points out that complementary medicines may be described as natural, but that does not make them safe, and their safety in pregnancy is often poorly understood. Take extra care with alcohol-based liquids and mother tinctures.",
    references: refs(R.hdPregnancy),
  },
  {
    sort: 15, category: "life-stages", question: "Is Homoeopathy suitable for older people?", article: "adults-and-older-people",
    answer: "Older people often have long-term conditions and take several medicines, which raises the chance of side effects and interactions. If you want to try a homoeopathic product, check with your doctor or pharmacist first and add it to your medicines list. Never use it in place of treatment for an existing condition.",
    references: refs(R.hdOlder),
  },
  {
    sort: 16, category: "safety", question: "Can Homoeopathy be used instead of vaccinations?", article: "side-effects-and-safety",
    answer: "No. Vaccination is a proven way to protect against serious infectious diseases, and the World Health Organization explains that vaccines train the immune system to recognise and fight specific infections. The US National Center for Complementary and Integrative Health states there is no evidence that homeopathic products sold as \"immunizations\" protect against infection. Please follow the vaccination schedule your doctor or health service recommends.",
    references: refs(R.whoVacc, R.nccih, R.nhs),
  },
  {
    sort: 17, category: "evidence", question: "Can Homoeopathy cure serious diseases?", article: "scientific-evidence",
    answer: "There is no reliable evidence that homoeopathy can cure serious diseases such as cancer, heart disease, diabetes or serious infections. Australia's NHMRC advises that it should not be used for chronic, serious or potentially serious conditions. People who choose homoeopathy instead of effective treatment may put their health at serious risk.",
    references: refs(R.nhmrc, R.nccih),
  },
  {
    sort: 18, category: "safety", question: "How can I identify a genuine medicine?", article: "how-to-use-safely",
    answer: "Look for a named manufacturer, clear ingredients and potency, sealed packaging, a batch number and an expiry date. In India, check for a manufacturing licence number; in Australia, look for an AUST L or AUST R number or check the TGA website. Buy from a registered pharmacy or reputable supplier, and be wary of any seller promising a certain cure. Our [medicine label guide](/knowledge-centre/understand-your-medicine-label) can help.",
    references: refs(R.drugsRules, R.tga),
  },
  {
    sort: 19, category: "medicines", question: "How do I understand potency?", article: "potencies-explained",
    answer: "Potency tells you how many times a medicine has been diluted and shaken. \"X\" means each step was 1 in 10, \"C\" means 1 in 100, and the number is how many steps were done. A higher number means a more diluted product, not a stronger one in the everyday sense. Our potency tool on the [Potencies explained](/knowledge-centre/potencies-explained) page shows this step by step.",
    references: refs(R.nccih),
  },
  {
    sort: 20, category: "safety", question: "How long should I use a product?", article: "how-to-use-safely",
    answer: "Follow the label or the advice of your pharmacist or practitioner, and decide in advance when you will seek help. For a short-term problem, if you are not improving within a few days, or you are getting worse, stop and see a doctor. Do not keep using a product for months for a problem that has never been properly diagnosed.",
    references: refs(R.hd),
  },
  {
    sort: 21, category: "safety", question: "What should I do if symptoms become worse?", article: "side-effects-and-safety",
    answer: "Stop the product and speak to a doctor or pharmacist. Some practitioners describe a temporary worsening called an \"aggravation\", but worsening symptoms must never be assumed to be a sign of healing – they may mean the illness is getting worse or that you are reacting to the product. For emergency signs such as difficulty breathing or chest pain, call 112 in India or 000 in Australia.",
    references: refs(R.hd, R.in112),
  },
  {
    sort: 22, category: "evidence", question: "Can I use homoeopathy for long-term health problems?", article: "benefits-and-limitations",
    answer: "Long-term conditions such as asthma, diabetes, arthritis or depression need proper diagnosis and regular medical care. Australia's NHMRC advises against using homoeopathy for chronic or serious conditions, as there is no reliable evidence that it is effective. If you choose to use it, do so only alongside your prescribed treatment and tell your doctor.",
    references: refs(R.nhmrc, R.hd),
  },
  {
    sort: 23, category: "evidence", question: "Is Homoeopathy scientifically proven?", article: "scientific-evidence",
    answer: "No. Its effectiveness has not been established by reliable scientific evidence. A major review by Australia's NHMRC, which assessed more than 1,800 papers, found no health condition for which there was reliable evidence that homoeopathy is effective, and the NHS and the US NCCIH reach similar conclusions. Many people still report feeling better, which may be explained by natural recovery and the placebo effect.",
    references: refs(R.nhmrc, R.nhmrcInfo, R.nhs, R.nccih),
  },
  {
    sort: 24, category: "understanding", question: "What is the difference between homoeopathy and herbal medicine?", article: "homoeopathy-and-other-systems",
    answer: "Herbal medicine uses measurable amounts of plant material, such as teas, capsules or extracts, so the plant's chemicals are present and can have effects and side effects. Homoeopathy uses substances from plants, minerals or animals that are usually diluted many times, often until little or none of the original remains, and is based on the idea of \"like cures like\". Mother tinctures are the exception: they are close to herbal extracts in strength.",
    references: refs(R.nhs, R.nccih),
  },
  {
    sort: 25, category: "getting-help", question: "Where can I ask questions about a homoeopathic product?", article: "when-to-contact-a-doctor",
    answer: "You can [Ask PARMSUKH](/knowledge-centre/ask-parmsukh) for general information about a product. A pharmacist can check the label and any interactions with your other medicines, and a qualified practitioner can answer questions about homoeopathic care. For anything about your symptoms or treatment, talk to your doctor.",
    references: "",
  },
];
