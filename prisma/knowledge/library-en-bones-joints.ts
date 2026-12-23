import type { LibraryDraft } from "./library-content";

/** Shared wording (kept identical across pages so reviewers can approve it once). */
const HOMOEO_EVIDENCE =
  "Reliable reviews have looked at this question carefully. NCCIH (the US National Center for Complementary and Integrative Health), Australia's National Health and Medical Research Council (2015) and the UK House of Commons Science and Technology Committee found no good-quality evidence that homoeopathy works better than placebo for any health condition. Homoeopathy must not delay or replace medical assessment and prescribed treatment.";
const AYUR_SAFETY =
  "Safety: some Ayurvedic products have been found to contain lead, mercury or arsenic (NCCIH; Saper and colleagues, JAMA 2004 and 2008), so products should come from a reliable, tested source and be used only under a qualified practitioner who knows about all other medicines being taken. Herbs can interact with prescribed medicines, including blood thinners, diabetes medicines and medicines that suppress the immune system.";

const NCCIH_HOMOEOPATHY = "NCCIH – Homeopathy: What You Need To Know – https://www.nccih.nih.gov/health/homeopathy";
const NCCIH_AYURVEDA = "NCCIH – Ayurvedic Medicine: In Depth – https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth";
const NCCIH_TURMERIC = "NCCIH – Turmeric – https://www.nccih.nih.gov/health/turmeric";
const NCCIH_OA = "NCCIH – Osteoarthritis: In Depth – https://www.nccih.nih.gov/health/osteoarthritis-in-depth";
const NCCIH_RA = "NCCIH – Rheumatoid Arthritis: In Depth – https://www.nccih.nih.gov/health/rheumatoid-arthritis-in-depth";
const NCCIH_LBP = "NCCIH – Low-Back Pain and Complementary Health Approaches: What You Need To Know – https://www.nccih.nih.gov/health/low-back-pain-and-complementary-health-approaches-what-you-need-to-know";

const BACK_EMERGENCY =
  "there is numbness or tingling around the bottom, anus or genitals (the 'saddle' area); there is new difficulty passing urine, or loss of bladder or bowel control; there is weakness, numbness or pain in both legs, or a leg or foot that suddenly will not work properly; the pain started after a serious fall, accident or injury; back pain comes with chest pain or difficulty breathing. These can be signs of cauda equina syndrome (severe pressure on the nerves at the base of the spine) or another serious problem, which needs emergency surgery assessment within hours. Do not drive yourself to hospital.";

/** Bones & joints: drafted 2026-12-23 for clinical review. Sources checked by the drafter. Nothing here is published until approved. */
export const LIBRARY_BONES_JOINTS: LibraryDraft[] = [
  {
    slug: "arthritis",
    summary:
      "Arthritis is a general word for conditions that cause pain, swelling and stiffness in one or more joints. It is not one disease: the most common types are osteoarthritis (wear and repair of the joint), rheumatoid arthritis (the immune system attacking the joint lining) and gout (crystals of uric acid in the joint). Other types include ankylosing spondylitis, psoriatic arthritis and juvenile arthritis in children. Each type has its own page in this library, because the right care depends on the type.",
    causes:
      "Causes depend on the type. Osteoarthritis follows gradual breakdown of the cartilage that cushions the ends of bones, often after injury, overuse or with age and extra body weight. Rheumatoid arthritis, psoriatic arthritis and ankylosing spondylitis are autoimmune or inflammatory conditions, where the immune system causes inflammation in the joints. Gout is caused by uric acid crystals forming in a joint. Infection inside a joint (septic arthritis) is less common but serious.",
    symptoms:
      "Common signs are joint pain, swelling, stiffness (often worse in the morning or after rest), reduced movement, warmth or redness over a joint, and weakness of the muscles around it. Symptoms may come and go, with sudden worsening called flare-ups. Inflammatory types can also cause tiredness, a mild fever or weight loss. Gout typically causes sudden, very painful swelling, often of the big toe.",
    riskFactors:
      "Risk rises with age, a family history of arthritis, previous joint injury, overweight, physically demanding work or sport with repeated joint strain, and being female (for osteoarthritis and rheumatoid arthritis). Smoking increases the risk of rheumatoid arthritis. Diets high in purines, alcohol and some medicines raise uric acid and the risk of gout. Psoriasis increases the risk of psoriatic arthritis.",
    diagnosis:
      "A doctor asks about the pattern of symptoms (which joints, morning stiffness, flare-ups) and examines the joints. Blood tests may look for inflammation, rheumatoid factor, anti-CCP antibodies or uric acid. X-rays, ultrasound or MRI can show joint damage. Sometimes fluid is drawn from a swollen joint to look for crystals or infection. Telling the types apart early matters, because inflammatory arthritis needs specialist treatment quickly.",
    conventionalCare:
      "Treatment depends on the type and is decided by a doctor. It commonly includes exercise and physiotherapy, occupational therapy, weight management, pain relievers and non-steroidal anti-inflammatory drugs (as tablets or gels), and for inflammatory arthritis, disease-modifying anti-rheumatic drugs (DMARDs) and biologic medicines that slow joint damage. Gout is managed with medicines for attacks and urate-lowering medicines to prevent them. Steroid injections, walking aids and joint replacement surgery are options when needed.",
    selfCare:
      "Keeping active is one of the most helpful things for most types of arthritis: regular low-impact exercise such as walking, swimming, cycling, tai chi or yoga keeps joints moving and muscles strong. Reaching and keeping a healthy weight eases the load on knees and hips. Heat can ease stiffness and cold packs can calm a hot, swollen joint. Pacing activities, supportive footwear and simple aids around the home help. Stopping smoking and limiting alcohol support joint health. A hot, red, very swollen joint should be checked rather than exercised.",
    prevention:
      "Not all arthritis can be prevented, but the risk and severity can be reduced by keeping a healthy weight, staying active, protecting joints from injury in sport and at work, not smoking, limiting alcohol and sugary drinks (for gout), and getting early medical advice for joint swelling that lasts.",
    premiumGuide:
      "Types: osteoarthritis is the most common type and mostly affects the knees, hips, hands and spine; it tends to build up slowly. Rheumatoid arthritis usually starts in the small joints of the hands and feet on both sides of the body, with long morning stiffness. Gout causes sudden attacks of severe pain, often in the big toe, and is linked to high uric acid. Ankylosing spondylitis mainly causes back pain and stiffness in younger adults that improves with movement. Psoriatic arthritis can occur with the scaly skin rash psoriasis. Juvenile idiopathic arthritis affects children under 16. Each of these has its own page in this library.\n\nThe usual course: osteoarthritis often has good and bad spells and does not always get worse. Inflammatory arthritis (rheumatoid, psoriatic, ankylosing spondylitis) can damage joints if left untreated, which is why early specialist treatment matters. Gout attacks settle in days, but repeated attacks can harm the joint unless uric acid is controlled.\n\nLiving with arthritis day to day: a mix of movement and rest works best. Gentle range-of-motion exercises, muscle strengthening and aerobic activity are all useful; a physiotherapist can set a programme. Many people find it helps to plan demanding tasks for the time of day when joints feel best, use labour-saving tools, and keep a symptom diary to spot triggers for flare-ups. Arthritis can affect mood and sleep, and support for these is part of good care.\n\nGeneral dietary guidance: a balanced diet with plenty of vegetables, fruit, whole grains, pulses, nuts and oily fish, and fewer highly processed foods, supports a healthy weight and overall health. For gout, limiting alcohol (especially beer), sugary drinks and large amounts of red meat, organ meats and some seafood is usually advised. No single food or diet has been shown to stop arthritis. Specific diets for gout, kidney disease or diabetes need to be personalised with a doctor or dietitian.\n\nQuestions to ask a practitioner: Which type of arthritis is this, and how sure are you? Does it need blood tests or a referral to a rheumatologist? What exercises are safe? Which pain relievers suit my other health conditions? Are any supplements or herbal products likely to interact with my medicines?",
    naturalApproaches:
      "Exercise-based care, weight management, tai chi and yoga have the best evidence among non-drug approaches, mainly for osteoarthritis. Some supplements have been studied (turmeric, Boswellia, fish oil for rheumatoid arthritis), with small or mixed results. Natural approaches can sit alongside medical care, but for inflammatory arthritis they must never delay or replace disease-modifying treatment, because delay can lead to permanent joint damage.",
    homoeopathyInfo:
      "Homoeopaths traditionally take a detailed history of the person's joint symptoms (what makes them better or worse, the effect of weather, rest and movement) along with general and emotional features, and select an individualised remedy. " +
      HOMOEO_EVIDENCE,
    ayurvedaInfo:
      "Ayurveda describes several joint disorders. Amavata is often compared with rheumatoid arthritis and is understood as a build-up of ama (poorly digested residue) with vata in the joints; sandhivata (vata in the joints) is often compared with osteoarthritis; vatarakta is often compared with gout. Traditional care focuses on digestion, a regular daily routine, warm and easily digested food, gentle movement and, under a practitioner, external oil therapies and fomentation. Herbs traditionally used include turmeric (haridra), Boswellia (shallaki), ginger (shunthi) and guggulu. Research is limited: a few small trials, mostly of mixed or poor quality, have suggested some benefit in osteoarthritis and rheumatoid arthritis, and NCCIH describes this evidence as preliminary. " +
      AYUR_SAFETY,
    herbalInfo:
      "Turmeric or curcumin has small trials suggesting some easing of knee osteoarthritis pain and stiffness, but higher-quality studies are needed. It may increase bleeding risk with blood thinners, and rare cases of liver injury have been reported, especially with highly absorbable curcumin products. Boswellia showed slight improvements in osteoarthritis in reviews. Fish oil (omega-3) has some evidence for reducing pain in rheumatoid arthritis and may add to the effect of blood thinners. Glucosamine and chondroitin have mixed results and may interact with warfarin. US regulators have warned about some arthritis supplements that secretly contained prescription drugs.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Exercise and weight management have good evidence for osteoarthritis, while herbal and supplement evidence is small or mixed, and homoeopathy has no reliable evidence beyond placebo.",
    precautions:
      "Herbal products and supplements can interact with blood thinners, anti-inflammatory painkillers, steroids, DMARDs and biologic medicines. Turmeric and fish oil may increase bleeding risk; people with liver disease should avoid curcumin products unless a doctor agrees. Pregnancy and breastfeeding need medical advice before any supplement. People taking immune-suppressing medicines should not stop or change them without their specialist. Anti-inflammatory painkillers are not suitable for everyone, especially people with kidney disease, stomach ulcers, heart disease or asthma.",
    seekHelp:
      "See a doctor if joint pain, swelling or stiffness lasts more than a few weeks, if morning stiffness lasts more than 30 minutes, if several joints are swollen, or if symptoms are getting worse or stopping daily activities. Seek urgent same-day care for a single joint that becomes suddenly hot, red and very swollen, or joint pain with a fever or feeling unwell, as this may be an infection.",
    emergencySigns:
      "a joint is suddenly hot, red and very swollen with a high temperature or shivering (possible joint infection); there is severe joint pain after a fall or injury, a joint looks out of place, or it cannot take any weight; there is numbness, coldness or tingling below an injured joint.",
    faqs:
      "Q: Is arthritis just a part of getting old?\nA: No. Age increases the risk of osteoarthritis, but arthritis can affect people of any age, including children, and the inflammatory types often start in young or middle-aged adults.\nQ: Should painful joints be rested?\nA: Short rest during a flare-up can help, but long-term rest usually makes stiffness and weakness worse. Regular, gentle movement is recommended for most types.\nQ: Can natural products stop arthritis getting worse?\nA: No natural product has been shown to stop joint damage. For inflammatory arthritis, disease-modifying medicines prescribed by a doctor are what protect the joints.\nQ: Is gout a type of arthritis?\nA: Yes. Gout is an inflammatory arthritis caused by uric acid crystals, and it has its own page in this library.",
    sources: [
      "NHS – Arthritis – https://www.nhs.uk/conditions/arthritis/",
      "MedlinePlus – Arthritis – https://medlineplus.gov/arthritis.html",
      "NHS – Joint pain – https://www.nhs.uk/conditions/joint-pain/",
      NCCIH_OA,
      NCCIH_RA,
      NCCIH_TURMERIC,
      NCCIH_HOMOEOPATHY,
      NCCIH_AYURVEDA,
    ],
    practitionerSystems: ["PHYSIOTHERAPY", "AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "Arthritis explained: types (osteoarthritis, rheumatoid, gout), signs, causes, medical care, exercise and the honest evidence on natural approaches.",
  },
  {
    slug: "osteoarthritis",
    summary:
      "Osteoarthritis is the most common type of arthritis. The smooth cartilage that cushions the ends of bones becomes thinner and rougher, and the joint tries to repair itself, sometimes forming small bony growths. This leads to pain, stiffness and reduced movement, most often in the knees, hips, hands and spine. It can be controlled well for many people, and it does not always get worse.",
    causes:
      "The exact cause is not fully understood. It develops when the normal wear and repair of a joint gets out of balance. Contributing factors include ageing, previous joint injury or surgery, repeated strain from work or sport, extra body weight (especially for knees and hips), joint shape problems, other joint diseases such as rheumatoid arthritis or gout, and family history.",
    symptoms:
      "Joint pain that is worse with use and towards the end of the day, short-lived stiffness after rest or on waking (usually less than 30 minutes), reduced range of movement, a grating or crackling feeling when moving, occasional swelling, and bony enlargement of finger joints. Muscles around the joint may weaken. Symptoms often come and go.",
    riskFactors:
      "People over 45, women, people with overweight or obesity, those with a past joint injury, people in jobs or sports with repeated kneeling, squatting or heavy lifting, and people with a family history of osteoarthritis or metabolic conditions such as diabetes.",
    diagnosis:
      "Diagnosis is usually made from the symptoms and an examination, especially in people over 45 with typical activity-related pain and brief morning stiffness. X-rays can show joint narrowing and bony growths but do not always match how much pain someone feels. Blood tests are used mainly to rule out other types of arthritis.",
    conventionalCare:
      "Core treatment is exercise (strengthening and general fitness), weight loss where needed, and education about the condition, usually led by a physiotherapist. Pain relief may include anti-inflammatory gels applied to the skin and, for short periods, anti-inflammatory tablets when suitable. Steroid injections can give short-term relief in a flare. Walking aids, braces and supportive footwear help. Joint replacement surgery is considered when symptoms remain severe despite other treatment. International guidelines find glucosamine and opioid painkillers generally unhelpful. A doctor decides which options fit.",
    selfCare:
      "Regular exercise is the most effective self-care: strengthening the muscles around the joint (for example thigh muscles for knee osteoarthritis), low-impact aerobic activity such as walking, cycling or swimming, and gentle stretching. Tai chi has good evidence for knee osteoarthritis. Losing even a modest amount of weight reduces knee and hip pain. Heat packs, cushioned footwear, a walking stick held in the opposite hand, and pacing activities through the day can all help.",
    prevention:
      "Keeping a healthy weight, staying physically active with muscle-strengthening exercise, warming up and using good technique in sport, avoiding repeated heavy kneeling or lifting where possible, and getting joint injuries properly treated and rehabilitated all lower the risk.",
    premiumGuide:
      "Stages: in early osteoarthritis there may be occasional pain after heavy use. In moderate osteoarthritis pain is more frequent, with stiffness after rest and some loss of movement. In advanced osteoarthritis pain may occur at rest or at night and walking distance may be limited; this is when joint replacement is usually discussed. X-ray findings and symptoms do not always match.\n\nThe usual course: osteoarthritis often changes slowly over years and has good and bad spells. Many people stay stable or improve with exercise and weight management. It is not an inevitable result of ageing, and staying active does not wear joints out faster; inactivity usually makes symptoms worse.\n\nLiving with it day to day: plan a regular exercise routine, ideally guided by a physiotherapist at first, and build it up gradually. Some discomfort during exercise is acceptable if it settles within a day. Use aids that reduce strain, such as a raised chair or toilet seat, long-handled tools, and jar openers for hand osteoarthritis. Break up long periods of sitting. Good sleep and managing low mood help pain coping.\n\nGeneral dietary guidance: a balanced diet that helps reach and keep a healthy weight matters more than any single food. Plenty of vegetables, fruit, pulses, whole grains and oily fish, and fewer sugary and highly processed foods, support weight and general health. Weight-loss plans should be realistic and, for people with diabetes or other conditions, personalised with a doctor or dietitian.\n\nQuestions to ask a practitioner: Which exercises suit my joint and fitness level? How much weight loss would make a difference for me? Which pain relievers are safe with my other conditions and medicines? When would a joint injection or surgery be worth discussing? Will any supplement I am considering interact with my medicines?",
    naturalApproaches:
      "Tai chi, yoga, structured exercise and weight loss are the best-supported non-drug approaches. Acupuncture may ease pain but is not clearly better than sham acupuncture. Turmeric and Boswellia have small trials suggesting slight benefit; glucosamine and chondroitin have mixed results and are not generally recommended by guidelines.",
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy after asking how the joint pain behaves (for example whether it is worse on first movement, in damp weather or with continued use) together with the person's general features. " +
      HOMOEO_EVIDENCE,
    ayurvedaInfo:
      "In Ayurveda, osteoarthritis is usually compared with sandhivata, understood as aggravated vata drying and degenerating the joint. Traditional care emphasises warm, nourishing food, regular routine, gentle exercise and, under a practitioner, external oil massage and fomentation. Herbs traditionally used include shallaki (Boswellia), haridra (turmeric), guggulu and ginger. Research is limited: a 2013 trial of knee osteoarthritis found two Ayurvedic plant-extract formulations gave similar relief to glucosamine and a conventional anti-inflammatory, and NCCIH notes that most Ayurvedic trials are small or poorly designed. " +
      AYUR_SAFETY,
    herbalInfo:
      "Turmeric or curcumin: several small trials and meta-analyses report some easing of knee pain and stiffness, but higher-quality evidence is needed. Turmeric may increase bleeding risk with blood thinners such as warfarin and antiplatelet medicines, and liver injury has been reported, mostly with highly absorbable curcumin products; anyone with tiredness, nausea, dark urine or yellowing of the skin should stop and see a doctor. Boswellia serrata and avocado-soybean unsaponifiables showed slight improvements in a review, possibly too small to notice. Topical capsaicin (from chilli) may ease pain but can sting. Glucosamine and chondroitin show mixed results and may interact with warfarin. SAMe results are inconsistent.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Exercise, tai chi and weight loss are well supported, while turmeric and Boswellia have only small or low-quality trials and homoeopathy has no reliable evidence beyond placebo.",
    precautions:
      "Anti-inflammatory tablets are not suitable for people with stomach ulcers, kidney disease, some heart conditions or some types of asthma, and long-term use needs a doctor's review. Turmeric, fish oil, glucosamine and some other supplements may interact with blood thinners. People with liver disease or gallstones should avoid curcumin products unless a doctor agrees. Pregnant or breastfeeding women should get medical advice before taking supplements. Shellfish allergy is a caution with some glucosamine products.",
    seekHelp:
      "See a doctor if joint pain lasts more than a few weeks, keeps returning, stops normal activities or sleep, or if a joint becomes swollen without an obvious reason. Seek prompt care if a joint gives way repeatedly or locks, or if stiffness lasts longer than 30 minutes each morning, which may suggest a different type of arthritis.",
    emergencySigns:
      "a joint suddenly becomes hot, red and very swollen with a fever or shivering (possible infection); there is severe pain after a fall, especially in the hip, and the person cannot stand or put weight on the leg; a leg below a painful joint becomes cold, pale or numb.",
    faqs:
      "Q: Does exercise wear joints out faster?\nA: No. Regular exercise strengthens the muscles that support the joint and usually reduces pain. Some discomfort that settles within a day is acceptable.\nQ: Can osteoarthritis go away?\nA: There is no treatment that makes it go away for good, but it can be controlled, and many people stay stable or improve.\nQ: Is turmeric worth trying?\nA: Small studies suggest it may ease knee pain a little. It can interact with blood thinners and rarely affects the liver, so check with a doctor or pharmacist first.\nQ: When is a joint replacement needed?\nA: It is usually discussed when pain and loss of function remain severe despite exercise, weight management and pain relief.",
    sources: [
      "NHS – Osteoarthritis – https://www.nhs.uk/conditions/osteoarthritis/",
      "World Health Organization – Osteoarthritis fact sheet – https://www.who.int/news-room/fact-sheets/detail/osteoarthritis",
      "healthdirect – Osteoarthritis (OA) – https://www.healthdirect.gov.au/osteoarthritis",
      NCCIH_OA,
      NCCIH_TURMERIC,
      NCCIH_HOMOEOPATHY,
      NCCIH_AYURVEDA,
    ],
    practitionerSystems: ["PHYSIOTHERAPY", "AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "Osteoarthritis: causes, signs, exercise, weight management, medical care and what research shows on turmeric, Boswellia and other natural approaches.",
  },
  {
    slug: "rheumatoid-arthritis",
    summary:
      "Rheumatoid arthritis (RA) is a long-term autoimmune condition in which the immune system attacks the lining of the joints, causing pain, swelling and stiffness, usually in the hands, wrists and feet on both sides of the body. It can also affect the whole body. Early treatment with disease-modifying medicines can prevent permanent joint damage, so delaying medical treatment is harmful.",
    causes:
      "The immune system mistakenly targets the synovium (the lining of the joints), causing inflammation that can damage cartilage and bone. The exact trigger is not known. Genes, hormones and environmental factors, especially smoking, are thought to play a part.",
    symptoms:
      "Painful, swollen, warm joints, often the small joints of the hands and feet and usually on both sides of the body; stiffness that lasts longer than 30 minutes in the morning or after rest; tiredness, a mild fever, weight loss and feeling generally unwell. Symptoms often come in flares. Over time, untreated inflammation can change the shape of joints. RA can also affect the eyes, lungs, heart and blood vessels.",
    riskFactors:
      "Women are affected about two to three times more often than men. It most commonly starts in middle age but can begin at any age. Smoking, a family history of RA and being overweight increase the risk.",
    diagnosis:
      "A doctor examines the joints and asks about stiffness and the pattern of swelling. Blood tests may include inflammation markers (ESR, CRP), rheumatoid factor and anti-CCP antibodies, although some people with RA have normal antibody tests. X-rays or ultrasound may show joint inflammation or damage. People with suspected RA are usually referred urgently to a rheumatologist so that treatment can start early.",
    conventionalCare:
      "A rheumatologist usually starts disease-modifying anti-rheumatic drugs (DMARDs) as soon as possible, because early treatment reduces joint damage. Biologic and targeted medicines are used if standard DMARDs are not enough. Short courses of steroids and anti-inflammatory painkillers may be used to control symptoms while DMARDs start working. Physiotherapy, occupational therapy, foot care and sometimes surgery are part of care. Treatment needs regular blood monitoring and is decided by the specialist.",
    selfCare:
      "Taking prescribed medicines regularly and attending monitoring blood tests is the most important step. Regular gentle exercise, including stretching, strengthening and low-impact aerobic activity, helps keep joints moving and reduces tiredness. Balancing activity with rest during flares, using joint-protection techniques and aids for the hands, and keeping warm can help. Stopping smoking improves the response to treatment. Learning to recognise early signs of a flare helps people seek advice quickly.",
    prevention:
      "There is no proven way to prevent RA, but not smoking lowers the risk, and early diagnosis and treatment prevent much of the joint damage. Vaccinations recommended by the doctor (for example flu and pneumonia) help prevent infections, which are more likely with some RA medicines.",
    premiumGuide:
      "The usual course: RA is long-term and usually has periods of flare and periods of calm. With modern treatment started early, many people reach low disease activity or remission and keep working and living normally. Without treatment, ongoing inflammation can cause joint deformity, disability and a higher risk of heart disease.\n\nWhy early treatment matters: joint damage can begin within the first months. Disease-modifying medicines slow or stop this damage, which is why guidelines recommend urgent referral to a rheumatologist and early treatment. Delaying treatment to try other approaches first can lead to permanent joint damage that cannot be reversed.\n\nLiving with RA day to day: keep a diary of symptoms and flares, plan demanding tasks for the time of day when joints are best, and use joint-protection techniques (spreading load over larger joints, using two hands, using aids). Fatigue is common and is helped by regular gentle exercise and good sleep. Some RA medicines reduce resistance to infection, so infections, fever and new symptoms should be reported. Some medicines need to be stopped before pregnancy, so family planning should be discussed with the specialist early.\n\nGeneral dietary guidance: a balanced, Mediterranean-style diet with vegetables, fruit, whole grains, pulses, nuts, olive oil and oily fish supports heart health, which matters because RA raises heart disease risk. Enough calcium and vitamin D helps protect bones, especially with steroid use. Alcohol needs to be limited with some DMARDs. No diet has been shown to do the work of disease-modifying medicines, and very restrictive diets can cause harm.\n\nQuestions to ask a practitioner: How active is my RA and what is the treatment target? What side effects should I watch for and how often are blood tests needed? Which vaccinations do I need? Is it safe to use fish oil, turmeric or herbal products with my medicines? What should I do in a flare?",
    naturalApproaches:
      "Natural approaches can only be added alongside disease-modifying treatment, never instead of it. Regular exercise and physiotherapy help. Fish oil (omega-3) has some evidence for reducing pain. Most herbs have very little research. Any supplement should be checked with the rheumatologist because of possible interactions and effects on blood tests.",
    homoeopathyInfo:
      "Homoeopaths traditionally take a detailed, individualised history of the joint pattern and the person's general features before choosing a remedy. In rheumatoid arthritis, relying on homoeopathy instead of disease-modifying treatment risks permanent joint damage. " +
      HOMOEO_EVIDENCE,
    ayurvedaInfo:
      "In Ayurveda, rheumatoid arthritis is often compared with amavata, understood as ama (toxic residue from poor digestion) combining with vata and settling in the joints. Traditional care focuses on improving digestion, light warm food, avoiding heavy and cold foods, fasting or lightening the diet under supervision, and dry fomentation. Herbs traditionally used include guggulu, shunthi (ginger), haridra (turmeric) and ashwagandha. Research is preliminary: a small 2011 pilot study suggested an Ayurvedic approach and a conventional DMARD gave similar results, but NCCIH stresses this needs confirmation in larger studies. Ayurvedic care must not replace or delay rheumatology treatment. " +
      AYUR_SAFETY,
    herbalInfo:
      "Fish oil (omega-3): a review of studies found a favourable effect on pain in RA; it may add to the effect of blood thinners. Gamma-linolenic acid oils (evening primrose, borage, blackcurrant) may help a little but have few studies; some borage products can contain substances harmful to the liver. Thunder god vine has some evidence but can cause serious side effects, including bone loss and male infertility, and badly prepared extracts can be poisonous; NCCIH says its risks may outweigh benefits. Turmeric has small studies only and may interact with blood thinners. Cat's claw, feverfew, willow bark and others have too little research to judge. US regulators have warned about arthritis supplements secretly containing prescription drugs.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Fish oil has some evidence for easing pain alongside medical treatment, other herbs have little or preliminary evidence, and no natural approach has been shown to prevent joint damage.",
    precautions:
      "Never stop or reduce disease-modifying or biologic medicines without the rheumatologist. Many herbs and supplements interact with DMARDs or affect the liver, which is also monitored for some DMARDs; alcohol and liver-affecting herbs need special care. Fish oil, turmeric and ginger may increase bleeding with blood thinners. Echinacea and other 'immune-boosting' products may not be suitable with immune-suppressing medicines. Some RA medicines must be stopped well before pregnancy, so pregnancy plans need specialist advice. Live vaccines may not be suitable with some treatments.",
    seekHelp:
      "See a doctor promptly, ideally within days, if small joints of the hands or feet are swollen and stiff, if morning stiffness lasts more than 30 minutes, or if several joints are affected, so that referral to a rheumatologist is not delayed. People on RA treatment should contact their team about flares, new symptoms, infections, mouth ulcers, unusual bruising or side effects.",
    emergencySigns:
      "there is a high fever, shivering or feeling very unwell while taking RA medicines that suppress the immune system; a single joint becomes suddenly hot, red and very swollen; there is new breathlessness, chest pain or coughing up blood; there is sudden weakness, numbness or tingling in the arms or legs with neck pain (rarely, RA can affect the neck bones).",
    faqs:
      "Q: Why is early treatment so important?\nA: Joint damage can start early. Disease-modifying medicines started promptly can slow or stop it, while delaying them can lead to permanent damage.\nQ: Can diet or herbs control RA instead of medicines?\nA: No. A healthy diet and some supplements may help alongside treatment, but none has been shown to prevent joint damage.\nQ: Is fish oil safe with RA medicines?\nA: It is often used alongside treatment, but it can add to the effect of blood thinners, so check with the rheumatologist or pharmacist.\nQ: Does RA only affect joints?\nA: No. It can cause tiredness and affect the eyes, lungs, heart and blood vessels, which is why regular check-ups matter.",
    sources: [
      "NHS – Rheumatoid arthritis – https://www.nhs.uk/conditions/rheumatoid-arthritis/",
      "healthdirect – Rheumatoid arthritis (RA) – https://www.healthdirect.gov.au/rheumatoid-arthritis",
      "World Health Organization – Rheumatoid arthritis fact sheet – https://www.who.int/news-room/fact-sheets/detail/rheumatoid-arthritis",
      "MedlinePlus – Rheumatoid Arthritis – https://medlineplus.gov/rheumatoidarthritis.html",
      NCCIH_RA,
      NCCIH_HOMOEOPATHY,
      NCCIH_AYURVEDA,
    ],
    practitionerSystems: ["PHYSIOTHERAPY", "AYURVEDA", "HERBAL", "HOMOEOPATHY"],
    seoDescription: "Rheumatoid arthritis: signs, why early treatment prevents joint damage, medical care, and honest evidence on fish oil, herbs and Ayurveda.",
  },
  {
    slug: "back-pain",
    summary:
      "Back pain, especially lower back pain, is very common and is the leading cause of disability worldwide. Most back pain is 'non-specific', meaning there is no serious underlying cause, and it usually improves within a few weeks. Staying active is the best approach. Rarely, back pain is a sign of a serious problem that needs urgent care.",
    causes:
      "Most back pain comes from strain of muscles, ligaments or joints, often after lifting, twisting, poor posture, long periods of sitting or sudden activity. Other causes include a slipped (herniated) disc, sciatica, age-related changes in the spine, ankylosing spondylitis and osteoporotic fractures. Very rarely, it is caused by infection, cancer or pressure on the nerves at the base of the spine (cauda equina syndrome).",
    symptoms:
      "Aching, stiffness or sharp pain in the lower or upper back, which may spread to the buttocks or thighs. Pain may be worse with bending, lifting, sitting or standing for long periods, and may ease with gentle movement. Muscle spasm is common. Pain travelling below the knee with tingling or numbness suggests a nerve is involved (sciatica).",
    riskFactors:
      "Age between 30 and 60, lack of regular exercise, overweight, heavy lifting or long hours of sitting or driving at work, smoking, previous back pain, stress, anxiety and low mood. Pregnancy commonly causes back pain.",
    diagnosis:
      "A doctor or physiotherapist asks about the pain and checks for warning signs, then examines the back, nerves and leg strength. Most people do not need X-rays or scans, because they rarely change treatment and often show age-related changes that are not the cause of pain. Imaging and blood tests are used when warning signs suggest a serious cause or when surgery is being considered.",
    conventionalCare:
      "Care centres on staying active, reassurance and exercise, often guided by a physiotherapist. Anti-inflammatory painkillers may help for a short time if suitable; simple painkillers alone are not recommended for low back pain, and strong opioid painkillers are generally avoided for long-term back pain. Manual therapy, psychological approaches such as cognitive behavioural therapy, and group exercise programmes help persistent pain. Surgery is only for specific causes such as severe nerve compression. A doctor decides which options are suitable.",
    selfCare:
      "Keep moving and continue usual activities as far as possible; bed rest slows recovery. Walking, swimming, yoga and pilates may help. Heat or cold packs, wrapped in a cloth, can ease pain. Gentle back stretches and exercises are useful, stopping any that make pain clearly worse. Change position often when sitting, set up a workstation at a comfortable height, and use good lifting technique. Stress and poor sleep can make pain worse, so relaxation and sleep routines help.",
    prevention:
      "Regular exercise that strengthens the back and core, a healthy weight, not smoking, good posture, breaking up long periods of sitting, safe lifting (bend the knees, keep the load close) and a supportive mattress help lower the risk of back pain returning.",
    premiumGuide:
      "Types: acute back pain lasts less than six weeks, and most people recover in this time. Subacute pain lasts six to twelve weeks. Chronic back pain lasts longer than three months. About nine in ten cases are non-specific, with no particular structural cause. Specific causes include a slipped disc with sciatica, spinal stenosis, ankylosing spondylitis, fractures and, rarely, infection or cancer.\n\nThe usual course: most acute back pain improves a lot within a few weeks, though it often returns. Chronic pain is influenced by physical fitness, sleep, mood, stress and fear of movement, and treatment works best when all of these are addressed together.\n\nLiving with it day to day: pain does not always mean harm. Gradually increasing activity, even when sore, helps recovery. Set small, regular goals, such as walking a little further each day. Pace tasks rather than doing too much on good days and nothing on bad days. Return to work as early as possible, with adjustments if needed. A physiotherapist can design a home programme and teach safe movement.\n\nGeneral dietary guidance: there is no special diet for back pain. A balanced diet supporting a healthy weight reduces load on the spine, and enough calcium, vitamin D and protein helps bones and muscles, especially in older adults. Weight-loss plans for people with other conditions should be personalised.\n\nWarning signs to know: numbness around the bottom or genitals, bladder or bowel changes, weakness in both legs, fever, unexplained weight loss, a history of cancer, pain after a major injury, or severe constant pain at night need prompt or emergency medical assessment.\n\nQuestions to ask a practitioner: Are there any warning signs in my case? Which exercises are right for me and how should I build them up? Is a scan needed, and why? How can I manage flare-ups? Which pain relief is safe with my other medicines?",
    naturalApproaches:
      "Yoga, spinal manipulation, massage (for short-term pain) and acupuncture have some evidence for low back pain, and exercise therapy is widely recommended. Topical capsaicin (cayenne) has evidence of pain relief; devil's claw and white willow bark might help but evidence is limited. Natural approaches should not delay assessment when warning signs are present.",
    homoeopathyInfo:
      "Homoeopaths traditionally choose an individualised remedy based on how the back pain behaves (for example whether it eases with movement or rest, warmth or cold) and the person's general features. " +
      HOMOEO_EVIDENCE,
    ayurvedaInfo:
      "Ayurveda generally regards back pain (often described as katishula or katigraha, pain or stiffness of the lower back) as a vata disorder. Traditional care includes rest from strain, warm foods, regular routine and, under a practitioner, external oil massage, fomentation and medicated oil retention over the lower back (kati basti). Herbs traditionally used include guggulu, nirgundi, ashwagandha and shallaki. Good-quality research is scarce: most studies are small and poorly controlled, so the evidence is weak. " +
      AYUR_SAFETY,
    herbalInfo:
      "Topical cayenne (capsaicin) has evidence of reducing back pain but can cause skin burning and should be kept away from eyes and broken skin. Devil's claw and white willow bark taken by mouth might help, but the evidence is limited. Willow bark contains salicylates related to aspirin, so it is unsuitable for people allergic to aspirin, children and teenagers, people with stomach ulcers, and those on blood thinners. Devil's claw may upset the stomach and may not be suitable with stomach ulcers, gallstones or diabetes medicines. Herbs should be checked with a doctor or pharmacist first.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Exercise, yoga and spinal manipulation have low- to moderate-quality evidence for modest benefit, herbal evidence is limited, and homoeopathy has no reliable evidence beyond placebo.",
    precautions:
      "Anti-inflammatory painkillers are not suitable for everyone, including people with stomach ulcers, kidney disease, some heart conditions and some types of asthma. Willow bark should not be combined with aspirin or anti-inflammatory painkillers. Spinal manipulation is not suitable with osteoporosis, spinal fractures, nerve compression with weakness, or blood-thinning medicines without medical advice. Pregnant women should check with a doctor before herbal products or manipulation. Hot packs can burn skin, especially where feeling is reduced.",
    seekHelp:
      "See a doctor if back pain has not improved after a few weeks, is getting worse, stops sleep or work, or keeps returning. Seek urgent same-day advice if back pain comes with a fever or feeling hot and shivery, unexplained weight loss, a history of cancer, steroid use or weakened immunity, severe constant pain at night, or pain that is sudden and severe or rapidly getting worse.",
    emergencySigns: BACK_EMERGENCY,
    faqs:
      "Q: Should someone with back pain rest in bed?\nA: No. Long bed rest slows recovery. Staying as active as possible and gradually returning to normal activity is recommended.\nQ: Is a scan needed for back pain?\nA: Usually not. Scans are used when there are warning signs or when surgery is being considered.\nQ: What are the warning signs of cauda equina syndrome?\nA: Numbness around the bottom or genitals, new problems passing urine or controlling the bladder or bowels, and weakness or numbness in both legs. These need emergency care.\nQ: Can yoga help?\nA: Studies show yoga can give small to moderate improvements in chronic low back pain. A qualified teacher can adapt poses.",
    sources: [
      "NHS – Back pain – https://www.nhs.uk/conditions/back-pain/",
      "World Health Organization – Low back pain fact sheet – https://www.who.int/news-room/fact-sheets/detail/low-back-pain",
      "healthdirect – Back pain – https://www.healthdirect.gov.au/back-pain",
      "MedlinePlus – Back Pain – https://medlineplus.gov/backpain.html",
      NCCIH_LBP,
      NCCIH_HOMOEOPATHY,
      NCCIH_AYURVEDA,
    ],
    practitionerSystems: ["PHYSIOTHERAPY", "AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "Back pain: common causes, staying active, physiotherapy, warning signs such as cauda equina syndrome, and evidence on yoga, herbs and Ayurveda.",
  },
  {
    slug: "sciatica",
    summary:
      "Sciatica is pain, tingling, numbness or weakness that travels from the lower back or buttock down the back of one leg, along the path of the sciatic nerve. It happens when a nerve root in the lower spine is irritated or squeezed, most often by a slipped disc. It usually improves within weeks to a few months, but it can be very painful.",
    causes:
      "The most common cause is a slipped (herniated) disc pressing on a nerve root. Other causes include spinal stenosis (narrowing of the spaces where nerves pass), spondylolisthesis (a vertebra slipping forward), tight muscles in the buttock (piriformis syndrome), injury, and, rarely, infection or tumours.",
    symptoms:
      "Sharp, burning or shooting pain down the back of one leg, sometimes into the foot and toes; tingling or pins and needles; numbness; and weakness of the leg or foot. Leg pain is usually worse than back pain. Pain may be worse with sitting, coughing, sneezing or bending. Symptoms on both sides, or numbness around the bottom or genitals, are warning signs.",
    riskFactors:
      "Age between about 30 and 50 (disc problems) and older age (spinal stenosis), jobs with heavy lifting, twisting or long periods of driving or sitting, overweight, lack of exercise, smoking and previous back problems. Pregnancy can cause similar pain.",
    diagnosis:
      "Diagnosis is mainly from the history and examination, including testing leg strength, reflexes and feeling, and a straight-leg-raise test. Scans such as MRI are not needed for most people, but are arranged if symptoms are severe, not improving after several weeks, or if there are warning signs or surgery is being considered.",
    conventionalCare:
      "Most sciatica is managed with staying active, exercises and stretches, and physiotherapy. Doctors may suggest anti-inflammatory painkillers for a short time, or specific medicines for nerve pain; simple painkillers alone are unlikely to help. For severe, persistent pain, specialist options include epidural steroid injections and radiofrequency procedures. Surgery (decompression of the nerve) is considered for persistent severe pain or worsening weakness, and urgently for cauda equina syndrome. A doctor decides which options suit.",
    selfCare:
      "Stay as active as possible and keep up normal activities within the limits of pain; bed rest is not recommended. Use heat packs on the lower back or buttock, and try gentle stretches for the back and hamstrings. Avoid sitting for long periods and change position often. A small pillow between the knees when lying on the side may ease night pain. Build activity up gradually.",
    prevention:
      "Regular exercise to strengthen the back and core muscles, keeping a healthy weight, good posture, safe lifting technique, avoiding long periods of sitting and not smoking may lower the risk of sciatica developing or returning.",
    premiumGuide:
      "Types and causes: disc-related sciatica is most common in younger and middle-aged adults and often starts after lifting or bending. Spinal stenosis causes leg pain and heaviness when walking or standing that eases on sitting or bending forward, mostly in older adults. 'Sciatica-like' buttock pain can also come from muscles or joints without nerve compression.\n\nThe usual course: most people improve within four to six weeks, and many disc bulges shrink naturally over months. Some people have symptoms for longer, and sciatica can return. Persistent numbness or weakness, especially foot drop (difficulty lifting the front of the foot), needs medical review because nerve damage can become lasting.\n\nLiving with it day to day: keep moving, even if only short walks at first. Find positions that ease the leg pain and use them for rest breaks. Use heat, gentle stretches and pacing. Return to work with adjusted duties where possible. A physiotherapist can teach nerve-gliding and strengthening exercises and advise on safe movement.\n\nGeneral dietary guidance: there is no specific diet for sciatica. A balanced diet that supports a healthy weight reduces load on the lower back. Anyone using strong pain medicines that cause constipation will benefit from fluids and fibre-rich foods, but dietary needs for other conditions should be personalised.\n\nWarning signs: cauda equina syndrome is rare but an emergency. It can cause numbness around the bottom or genitals, problems passing urine or controlling the bladder or bowels, sexual dysfunction, and pain or weakness in both legs. Anyone with these signs needs emergency care straight away.\n\nQuestions to ask a practitioner: What is the likely cause of my sciatica? Which exercises are safe now? Do I need a scan? What medicines might help nerve pain and what are their side effects? When would injections or surgery be considered?",
    naturalApproaches:
      "Staying active and exercise therapy are the mainstays. Spinal manipulation, yoga and acupuncture have some evidence for low back pain, though less specifically for sciatica. Topical capsaicin may ease back pain. Natural approaches should be avoided as a reason to delay care when there is leg weakness, numbness or bladder or bowel change.",
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy for nerve-type leg pain based on the character of the pain, what makes it better or worse, and the person's general features. " +
      HOMOEO_EVIDENCE,
    ayurvedaInfo:
      "Ayurveda describes sciatica as gridhrasi, a vata disorder in which pain runs from the lower back down the leg, sometimes with kapha involvement causing heaviness and stiffness. Traditional care includes rest from strain, warm food, external oil massage and fomentation, and procedures such as basti (medicated enema) given by a qualified practitioner. Herbs traditionally used include nirgundi, guggulu, rasna and ashwagandha. Research consists mainly of small, poorly controlled studies, so the evidence is weak. " +
      AYUR_SAFETY,
    herbalInfo:
      "There is very little research on herbs specifically for sciatica. For low back pain more generally, topical capsaicin (cayenne) has evidence of reducing pain, while devil's claw and white willow bark might help but evidence is limited. Willow bark is related to aspirin and is unsuitable with aspirin allergy, stomach ulcers or blood thinners. Herbs can interact with nerve-pain medicines and painkillers, so a doctor or pharmacist should check them first.",
    evidenceLabel: "INSUFFICIENT",
    evidenceNote:
      "Exercise and staying active are recommended, but herbal and Ayurvedic evidence specific to sciatica is scarce or weak, and homoeopathy has no reliable evidence beyond placebo.",
    precautions:
      "Spinal manipulation is not suitable when there is progressive leg weakness, numbness in the saddle area, osteoporosis or use of blood thinners without medical advice. Nerve-pain medicines can cause drowsiness and should not be combined with alcohol or sedating herbs. Anti-inflammatory painkillers are unsuitable for people with stomach ulcers, kidney disease and some heart conditions. Pregnant women should get medical advice before using herbs or treatments.",
    seekHelp:
      "See a doctor if sciatica has not improved after a few weeks of self-care, is getting worse, stops daily activities, or if there is numbness or weakness in the leg or foot. Seek urgent same-day advice for sciatica with fever, unexplained weight loss, a history of cancer, or severe pain at night.",
    emergencySigns: "there is sciatica in both legs at once; " + BACK_EMERGENCY,
    faqs:
      "Q: How long does sciatica last?\nA: Most people improve within four to six weeks, although some have symptoms for several months.\nQ: Is bed rest helpful?\nA: No. Staying as active as possible usually helps recovery.\nQ: When is surgery needed?\nA: Surgery is considered for severe pain that does not improve over time, worsening weakness, or urgently for cauda equina syndrome.\nQ: What are the emergency signs?\nA: Sciatica in both legs, numbness around the bottom or genitals, and problems controlling the bladder or bowels need emergency care.",
    sources: [
      "NHS – Sciatica – https://www.nhs.uk/conditions/sciatica/",
      "healthdirect – Sciatica – https://www.healthdirect.gov.au/sciatica",
      "MedlinePlus – Sciatica – https://medlineplus.gov/ency/article/000686.htm",
      "NHS – Back pain – https://www.nhs.uk/conditions/back-pain/",
      NCCIH_LBP,
      NCCIH_HOMOEOPATHY,
      NCCIH_AYURVEDA,
    ],
    practitionerSystems: ["PHYSIOTHERAPY", "AYURVEDA", "HERBAL", "HOMOEOPATHY"],
    seoDescription: "Sciatica: causes, signs, self-care, physiotherapy and medical options, emergency warning signs, and the evidence on natural approaches.",
  },
  {
    slug: "cervical-spondylosis",
    summary:
      "Cervical spondylosis is age-related wear of the discs and joints in the neck. It is very common, and many people have changes on X-ray without any symptoms. When it does cause problems, the usual signs are neck pain and stiffness that come and go, sometimes with headaches. Rarely, it presses on a nerve or the spinal cord, which needs medical care.",
    causes:
      "With age, the discs between the neck bones lose water and height, and the joints develop wear and small bony growths (bone spurs). These changes can narrow the spaces where nerves and the spinal cord pass. Previous neck injury, repetitive neck movements and long periods with the head bent forward may contribute.",
    symptoms:
      "Neck pain and stiffness, often worse after long periods in one position; headaches starting at the back of the head; pain spreading to the shoulder or shoulder blade. If a nerve is pinched (radiculopathy), pain, pins and needles, numbness or weakness may travel down an arm. If the spinal cord is squeezed (myelopathy), there may be clumsy hands, difficulty with fine tasks like buttons, unsteady walking, and rarely bladder or bowel problems.",
    riskFactors:
      "Increasing age (most people over 60 have some changes), jobs with repetitive neck movement, awkward postures or overhead work, long hours looking down at screens or phones, previous neck injury, smoking and family history.",
    diagnosis:
      "A doctor asks about symptoms and examines neck movement, arm and leg strength, reflexes and feeling. Most people with neck pain alone do not need scans. X-rays, MRI or nerve tests are used when there are arm or leg symptoms, weakness, signs of spinal cord compression, or symptoms that are not improving.",
    conventionalCare:
      "Care usually includes staying active, neck exercises and posture advice, often with physiotherapy if symptoms do not improve within a few weeks. Painkillers or anti-inflammatory medicines may be used for short periods, and sometimes a muscle relaxant or a medicine for long-term nerve pain. Steroid injections are occasionally used. Surgery is considered for severe nerve compression or spinal cord compression (myelopathy). A doctor decides which options are suitable.",
    selfCare:
      "Gentle neck movements and stretches through the day help prevent stiffness. Set screens at eye level, sit with the head balanced over the shoulders, and take regular breaks from desk work or phone use. Use one firm, supportive pillow. Heat packs can ease stiffness. Avoid wearing a neck collar for long periods, as it can weaken neck muscles. Regular general exercise and stress management help.",
    prevention:
      "Good posture at desks and while using phones, regular breaks, neck and upper back strengthening exercises, a supportive pillow, safe technique when lifting or working overhead, and not smoking may slow symptoms developing.",
    premiumGuide:
      "Types: cervical spondylosis may cause neck pain alone (the most common pattern), cervical radiculopathy (a pinched nerve causing arm pain, tingling or weakness on one side), or cervical myelopathy (pressure on the spinal cord causing clumsy hands, unsteady walking or weakness, which needs prompt specialist care).\n\nThe usual course: neck pain from spondylosis tends to come and go, with flare-ups after strain, poor sleep or long hours at a desk. Most flare-ups settle within weeks. Radiculopathy often improves with time and physiotherapy. Myelopathy can gradually worsen and may need surgery to stop it progressing.\n\nLiving with it day to day: keep the neck moving with gentle exercises, adjust workstations, and take breaks from screens. Strengthening the upper back and shoulder muscles supports the neck. Learn which positions trigger symptoms and change them. Driving may need care if turning the head is limited.\n\nGeneral dietary guidance: no diet treats cervical spondylosis. A balanced diet supporting a healthy weight, with enough calcium, vitamin D and protein for bone and muscle health, is sensible, especially in older adults. Needs vary with other conditions and should be personalised.\n\nWarning signs to know: new clumsiness of the hands, difficulty walking or balancing, weakness in the arms or legs, or bladder or bowel problems may mean the spinal cord is affected and need urgent assessment. Neck pain with fever, weight loss or after a significant injury also needs prompt care.\n\nQuestions to ask a practitioner: Is this neck pain alone, or is a nerve or the spinal cord involved? Which exercises are safe? Do I need a scan? Is neck manipulation safe for me? What changes at work could help?",
    naturalApproaches:
      "Exercise, posture correction and physiotherapy are the mainstay. Massage, acupuncture and gentle manual therapy may give short-term relief for some people. Yoga adapted for the neck may help general wellbeing. High-velocity neck manipulation carries a small risk of serious harm and should only be done by trained practitioners after screening.",
    homoeopathyInfo:
      "Homoeopaths traditionally take an individualised history of the neck pain (character, triggers, effect of movement, weather and posture) and the person's general features before choosing a remedy. " +
      HOMOEO_EVIDENCE,
    ayurvedaInfo:
      "Ayurveda generally understands neck stiffness and pain from cervical spondylosis as a vata disorder of the neck (often described as greeva graha or greeva stambha, meaning neck stiffness). Traditional care includes regular routine, warm food, external oil massage, fomentation and, under a practitioner, medicated oil retention over the neck (greeva basti) and nasal oil therapy (nasya). Herbs traditionally used include guggulu, ashwagandha, nirgundi and shallaki. Research consists mostly of small, low-quality studies. " +
      AYUR_SAFETY,
    herbalInfo:
      "No herb has good evidence for cervical spondylosis specifically. Topical capsaicin has some evidence in other musculoskeletal pain such as low back pain; it can sting and must be kept away from eyes. Turmeric and Boswellia have been studied mainly for knee osteoarthritis, with small benefits, and turmeric can interact with blood thinners and has rarely been linked to liver injury.",
    evidenceLabel: "INSUFFICIENT",
    evidenceNote:
      "Exercise and physiotherapy are recommended, but there is little good-quality research on herbal or Ayurvedic treatments for cervical spondylosis, and homoeopathy has no reliable evidence beyond placebo.",
    precautions:
      "Neck manipulation is not suitable with osteoporosis, rheumatoid arthritis affecting the neck, signs of spinal cord compression, or blood-thinning medicines, and rarely can injure blood vessels in the neck. Herbal products can interact with blood thinners and painkillers. People with liver or kidney disease and pregnant women should get medical advice before herbal products. Heat packs can burn skin where feeling is reduced.",
    seekHelp:
      "See a doctor if neck pain or stiffness lasts more than a few weeks, keeps returning, or stops sleep or work. Seek an urgent appointment for pins and needles, numbness or weakness in an arm, heaviness or weakness in the arms or legs, pain between the shoulder blades, or neck pain that is sudden and severe or rapidly worsening.",
    emergencySigns:
      "there is new difficulty walking, sudden loss of balance or coordination, or sudden clumsiness of the hands (such as being unable to do up buttons); there is loss of bladder or bowel control; there is face drooping, arm weakness or slurred speech (possible stroke); there is severe neck pain after a fall or accident; there is neck pain with a high fever, severe headache and a stiff neck that cannot bend forward.",
    faqs:
      "Q: Is cervical spondylosis serious?\nA: Usually not. It is a normal part of ageing and many people have no symptoms. It becomes serious if it presses on the spinal cord.\nQ: Should a neck collar be worn?\nA: Not for long periods. Collars can weaken the neck muscles; gentle movement is usually better.\nQ: Will it get worse with time?\nA: Changes on X-ray increase with age, but symptoms often come and go and can be controlled with exercise and posture changes.\nQ: Is neck manipulation safe?\nA: It carries a small risk of serious harm and is not suitable for everyone. It should only be done by a trained practitioner after screening.",
    sources: [
      "NHS – Cervical spondylosis – https://www.nhs.uk/conditions/cervical-spondylosis/",
      "MedlinePlus – Cervical spondylosis – https://medlineplus.gov/ency/article/000436.htm",
      NCCIH_LBP,
      NCCIH_TURMERIC,
      NCCIH_HOMOEOPATHY,
      NCCIH_AYURVEDA,
    ],
    practitionerSystems: ["PHYSIOTHERAPY", "AYURVEDA", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "Cervical spondylosis (neck arthritis): signs, posture and exercise, physiotherapy, medical care, warning signs and the evidence on natural approaches.",
  },
  {
    slug: "osteoporosis",
    summary:
      "Osteoporosis is a condition in which bones become thinner and weaker, so they break more easily, often after a minor fall. It develops slowly and usually causes no symptoms until a bone breaks, commonly the wrist, hip or spine. Treatment, exercise, diet and fall prevention can lower the risk of fractures.",
    causes:
      "Bone is constantly broken down and rebuilt. After about the age of 35, bone is gradually lost faster than it is made. Loss speeds up after the menopause because of falling oestrogen. Other causes include long-term steroid tablets, low body weight, low calcium or vitamin D, lack of exercise, smoking, heavy drinking, and conditions such as rheumatoid arthritis, overactive thyroid, coeliac disease, diabetes and early menopause.",
    symptoms:
      "Osteoporosis itself usually has no symptoms. The first sign is often a broken bone after a minor fall or bump. Fractures of the spine can cause sudden back pain, loss of height or a stooped (curved) back. Many spinal fractures go unnoticed.",
    riskFactors:
      "Women after the menopause, older age, a parent who broke a hip, low body weight, early menopause, long-term steroid tablets, smoking, more than moderate alcohol, little physical activity, low calcium or vitamin D, and conditions such as rheumatoid arthritis, diabetes, coeliac disease and some hormone disorders. Men can also develop osteoporosis.",
    diagnosis:
      "A doctor assesses fracture risk using age, history and risk factors, sometimes with a risk calculator. A bone density scan (DEXA scan) measures bone strength. Blood tests look for causes such as low vitamin D, thyroid or kidney problems. Spine X-rays may show fractures.",
    conventionalCare:
      "Medicines can strengthen bones and reduce fracture risk. Bisphosphonates slow bone breakdown; other options include denosumab, hormone-related treatments for some women, and anabolic medicines that build new bone for people at very high risk. Calcium and vitamin D supplements are given when diet or sunlight is not enough. Fall prevention, physiotherapy and exercise are part of care. A doctor decides treatment based on scan results, age, sex and fracture history, and prescribed treatment should not be stopped without medical advice.",
    selfCare:
      "Do regular weight-bearing exercise (walking, dancing, stair climbing), muscle-strengthening exercise and balance training such as tai chi, adapted to fitness and any previous fractures. Eat calcium-rich foods and get safe sunlight exposure for vitamin D, with supplements if a doctor advises. Do not smoke and keep alcohol low. Reduce fall risk at home: good lighting, removing loose rugs, handrails, non-slip mats and suitable footwear. Have eyesight and medicines reviewed.",
    prevention:
      "Building strong bones in youth and keeping them through life: regular weight-bearing and strengthening exercise, a balanced diet with enough calcium and protein, enough vitamin D, a healthy body weight, not smoking and limiting alcohol. Those at higher risk should ask about bone health checks.",
    premiumGuide:
      "Stages: osteopenia means bone density is lower than average but not yet in the osteoporosis range. Osteoporosis is diagnosed by bone density or after a fragility fracture (a fracture from a fall from standing height or less). Severe osteoporosis includes osteoporosis with one or more fractures.\n\nThe usual course: bone loss is gradual. Without treatment, the risk of fractures rises with age; hip fractures in particular can reduce independence. With treatment and fall prevention, the risk of further fractures can be lowered substantially. Treatment is usually long-term and reviewed regularly.\n\nLiving with it day to day: keep active, because inactivity weakens bones further. A physiotherapist can advise safe exercises and how to lift and bend safely, especially after spinal fractures. Avoid high-impact or twisting movements if advised. Make the home safer to reduce falls, review medicines that cause dizziness, and consider hip protectors if falls are common. Pain after a spinal fracture can be managed with medical help.\n\nGeneral dietary guidance: include calcium-rich foods such as milk, curd, paneer, cheese, ragi (finger millet), sesame seeds, green leafy vegetables, tofu and calcium-set foods, along with enough protein from pulses, dairy, eggs, fish or meat. Vitamin D comes mainly from sunlight; dietary sources include oily fish, egg yolks and fortified foods, and many people in India and Australia still need a supplement. Limit salt, excess caffeine and fizzy drinks. Calcium and vitamin D needs differ with age, kidney disease and kidney stones, so supplements should be personalised by a doctor.\n\nQuestions to ask a practitioner: What is my fracture risk? Do I need a DEXA scan? Which medicine is right for me and for how long? Do I need calcium or vitamin D supplements? What exercises are safe? How can I reduce my risk of falling?",
    naturalApproaches:
      "Weight-bearing and strengthening exercise, balance training such as tai chi, adequate calcium, vitamin D and protein, and fall prevention are well-recognised supportive measures. No herb has been shown to prevent fractures. Natural approaches must never replace prescribed bone-strengthening treatment.",
    homoeopathyInfo:
      "Homoeopaths traditionally consider the person as a whole, including bone health history and general features, when choosing an individualised remedy. " +
      HOMOEO_EVIDENCE +
      " No homoeopathic preparation has been shown to strengthen bones or reduce fractures.",
    ayurvedaInfo:
      "Ayurveda relates weakening of bone to asthi kshaya (depletion of the bone tissue, asthi dhatu), often linked with aggravated vata and ageing. Traditional advice includes nourishing food, milk and sesame, regular routine, oil massage and gentle exercise. Herbs traditionally used include ashwagandha, shatavari, arjuna and hadjod (Cissus quadrangularis). Research is very limited: there are only small studies, and no good evidence that any Ayurvedic herb prevents fractures. Some traditional mineral preparations (bhasmas) carry particular risk of heavy-metal content. " +
      AYUR_SAFETY,
    herbalInfo:
      "Calcium and vitamin D, from food first and supplements when a doctor advises, support bone health, especially in people with low intake. Soy isoflavones and red clover have been studied for bone loss after menopause with small or inconsistent results, and they are not a substitute for bone medicines; they may not be suitable after hormone-sensitive cancers. Excessive vitamin A and very high calcium supplementation may be harmful. Herbal products can interact with bone medicines and should be checked with a doctor or pharmacist.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Exercise, calcium, vitamin D and fall prevention support bone health, but no herb has been shown to prevent fractures and homoeopathy has no reliable evidence beyond placebo.",
    precautions:
      "Never stop prescribed bone medicines without medical advice; stopping some, such as denosumab, can lead to rapid bone loss. Calcium supplements need medical advice for people with kidney stones, kidney disease or heart disease, and should be taken separately from some medicines (thyroid medicines, some antibiotics and bisphosphonates). High-impact exercise, forward bending with twisting, and spinal manipulation may not be suitable after spinal fractures. Herbal products with plant oestrogens may not be suitable after breast cancer. Pregnancy and breastfeeding need medical advice before supplements.",
    seekHelp:
      "See a doctor about bone health after a fracture from a minor fall, for women who had early menopause, for anyone taking long-term steroid tablets, with a family history of hip fracture, or for noticeable loss of height or a curving upper back. See a doctor promptly for new, sudden back pain in someone with osteoporosis.",
    emergencySigns:
      "there is severe hip or groin pain after a fall and the person cannot stand or put weight on the leg, or the leg looks shortened or turned outwards; there is sudden severe back pain with weakness, numbness or loss of bladder or bowel control; a bone looks deformed after a fall; there is a head injury, confusion or drowsiness after a fall.",
    faqs:
      "Q: Does osteoporosis cause pain?\nA: Not on its own. Pain usually comes from a fracture, such as a spinal fracture causing sudden back pain.\nQ: Can men get osteoporosis?\nA: Yes, although it is more common in women after the menopause.\nQ: Is exercise safe with osteoporosis?\nA: Yes, and it is recommended. A physiotherapist can advise which exercises are safe, especially after a fracture.\nQ: Are calcium and vitamin D enough on their own?\nA: For people with osteoporosis, they usually support prescribed medicines rather than replace them. A doctor advises on the right approach.",
    sources: [
      "NHS – Osteoporosis – https://www.nhs.uk/conditions/osteoporosis/",
      "healthdirect – Osteoporosis – https://www.healthdirect.gov.au/osteoporosis",
      "MedlinePlus – Osteoporosis – https://medlineplus.gov/osteoporosis.html",
      NCCIH_HOMOEOPATHY,
      NCCIH_AYURVEDA,
    ],
    practitionerSystems: ["PHYSIOTHERAPY", "AYURVEDA", "WELLNESS"],
    seoDescription: "Osteoporosis (weak bones): risk factors, DEXA scans, treatment, calcium, vitamin D, exercise, fall prevention and evidence on natural approaches.",
  },
  {
    slug: "joint-stiffness",
    summary:
      "Joint stiffness is a feeling that a joint is hard to move or does not move as far as usual, often with discomfort. Mild stiffness after rest, sleep or unusual activity is common and usually eases with gentle movement. Stiffness that lasts a long time each morning, or comes with swelling, can be a sign of arthritis or another condition that needs assessment.",
    causes:
      "Common causes include inactivity or long periods in one position, overuse or strain, minor injury, osteoarthritis, and ageing changes in joints and tendons. Inflammatory conditions such as rheumatoid arthritis, psoriatic arthritis, ankylosing spondylitis, polymyalgia rheumatica and lupus cause longer-lasting stiffness. Gout, bursitis, tendinitis, frozen shoulder, viral infections, an underactive thyroid and the menopause can also cause stiff, achy joints.",
    symptoms:
      "Difficulty moving a joint, reduced range of movement, a tight or 'rusty' feeling, discomfort or pain on moving, and sometimes swelling, warmth or crackling. Stiffness from osteoarthritis usually eases within 30 minutes of getting moving. Stiffness from inflammatory arthritis often lasts longer than 30 minutes in the morning and affects several joints on both sides of the body.",
    riskFactors:
      "Older age, inactivity, overweight, previous joint injury, repetitive strain at work or sport, a family history of arthritis, autoimmune conditions, psoriasis and the menopause.",
    diagnosis:
      "A doctor asks how long the stiffness lasts, which joints are affected, and whether there is swelling, rash, fever or tiredness, then examines the joints. Blood tests (inflammation markers, rheumatoid factor, anti-CCP, thyroid function, uric acid) and X-rays or ultrasound may be used to find the cause.",
    conventionalCare:
      "Treatment depends on the cause and is decided by a doctor. It often includes exercise and physiotherapy to restore movement, pain relievers or anti-inflammatory medicines for short periods, treatment of the underlying condition (for example disease-modifying medicines for inflammatory arthritis or thyroid treatment), and steroid injections in some situations.",
    selfCare:
      "Gentle movement is usually the best remedy: range-of-motion exercises after waking or long sitting, regular walking, swimming or cycling, and stretching. A warm shower or heat pack before exercise can loosen joints. Break up long periods of sitting. Keep to a healthy weight. Stop any activity that causes sharp pain, and seek advice if stiffness does not improve.",
    prevention:
      "Regular physical activity, stretching, muscle strengthening, a healthy weight, good posture, avoiding long periods in one position, and protecting joints from injury all help keep joints supple.",
    premiumGuide:
      "Types of stiffness: short-lived stiffness after rest that eases within minutes to half an hour is typical of osteoarthritis or simple inactivity. Prolonged morning stiffness lasting longer than 30 minutes, with swelling in several joints, suggests inflammatory arthritis such as rheumatoid arthritis, which needs early medical assessment. Stiffness and aching in the shoulders and hips in people over 50 can be polymyalgia rheumatica. Back stiffness in younger adults that improves with exercise and is worse at night can be ankylosing spondylitis. A single stiff, painful shoulder can be frozen shoulder.\n\nThe usual course: stiffness from inactivity or strain usually improves within days to weeks with movement. Stiffness from arthritis tends to come and go and can be controlled with exercise and treatment of the cause.\n\nLiving with it day to day: start the day with gentle movements in bed or a warm shower. Pace activities and change position often. Keep active with low-impact exercise most days. Use aids that make tasks easier, such as tools with thicker handles. Keep warm in cold weather, as many people notice more stiffness in the cold.\n\nGeneral dietary guidance: a balanced diet with vegetables, fruit, whole grains, pulses, nuts and oily fish supports a healthy weight and general health. No single food has been shown to relieve joint stiffness. If stiffness is caused by gout, thyroid disease or diabetes, dietary advice should be personalised with a doctor or dietitian.\n\nQuestions to ask a practitioner: What is the likely cause of this stiffness? Do I need blood tests or a referral? Which exercises are safe? Could any of my medicines be contributing? Will any supplement I am considering interact with my medicines?",
    naturalApproaches:
      "Regular exercise, stretching, tai chi and yoga help many people with stiff joints and have reasonable evidence in osteoarthritis. Heat therapy and massage may give short-term relief. Supplements such as turmeric have small studies in knee osteoarthritis only. Persistent stiffness should be assessed before relying on natural approaches.",
    homoeopathyInfo:
      "Homoeopaths traditionally select an individualised remedy after asking how the stiffness behaves (for example whether it is worse on first movement and eases with continued motion, or is affected by weather) along with the person's general features. " +
      HOMOEO_EVIDENCE,
    ayurvedaInfo:
      "In Ayurveda, joint stiffness (sandhi stambha, stiffness of the joints) is usually linked to vata, and when there is heaviness, swelling and poor digestion, to ama, as in amavata. Traditional advice includes warm, easily digested food, avoiding cold and heavy foods, a regular routine, gentle exercise or yoga, and, under a practitioner, oil massage and fomentation. Herbs traditionally used include shunthi (ginger), haridra (turmeric), guggulu and shallaki (Boswellia). Research is limited to small studies, mostly in osteoarthritis. " +
      AYUR_SAFETY,
    herbalInfo:
      "Turmeric or curcumin has small trials suggesting some improvement in knee osteoarthritis pain and stiffness; it may interact with blood thinners, and liver injury has rarely been reported. Boswellia showed slight improvement in osteoarthritis. Fish oil has some evidence for pain in rheumatoid arthritis. Ginger has been studied for osteoarthritis with small and inconsistent results and may increase bleeding with blood thinners. No herb treats the underlying cause of inflammatory stiffness.",
    evidenceLabel: "LIMITED",
    evidenceNote:
      "Exercise and movement have good support for easing stiffness, while herbal evidence is limited to small studies mostly in osteoarthritis, and homoeopathy has no reliable evidence beyond placebo.",
    precautions:
      "Stiffness with swelling in several joints should be assessed before trying herbal products, so that inflammatory arthritis is not missed. Turmeric, ginger and fish oil may increase bleeding with blood thinners; curcumin products should be avoided in liver disease unless a doctor agrees. Anti-inflammatory painkillers are unsuitable for people with stomach ulcers, kidney disease and some heart conditions. Pregnant or breastfeeding women should seek medical advice before supplements.",
    seekHelp:
      "See a doctor if stiffness lasts more than 30 minutes each morning, affects several joints, comes with joint swelling, or does not improve after a few weeks. Seek prompt advice for stiffness and aching in the shoulders and hips in people over 50, especially with headache, jaw pain or vision changes, or for stiffness with a rash, fever, tiredness or weight loss.",
    emergencySigns:
      "a joint is suddenly hot, red and very swollen with a high temperature or shivering (possible infection); there is a severe headache with a stiff neck, fever or a rash that does not fade when pressed (possible meningitis); there is sudden loss of vision with headache or jaw pain in someone over 50; a joint cannot be moved or take weight after an injury, or looks out of place.",
    faqs:
      "Q: Is morning stiffness normal?\nA: Brief stiffness after sleep is common. Stiffness lasting more than 30 minutes, especially with swollen joints, should be checked by a doctor.\nQ: Should stiff joints be rested?\nA: Usually not. Gentle, regular movement is the best way to ease most stiffness.\nQ: Does cold weather make joints stiffer?\nA: Many people notice more stiffness in cold or damp weather. Keeping warm and moving can help.\nQ: Can supplements help stiff joints?\nA: Turmeric and Boswellia have small studies in osteoarthritis with modest results. Check with a doctor or pharmacist first, because of possible interactions.",
    sources: [
      "NHS – Joint pain – https://www.nhs.uk/conditions/joint-pain/",
      "MedlinePlus – Joint pain – https://medlineplus.gov/ency/article/003261.htm",
      "NHS – Arthritis – https://www.nhs.uk/conditions/arthritis/",
      NCCIH_OA,
      NCCIH_TURMERIC,
      NCCIH_HOMOEOPATHY,
      NCCIH_AYURVEDA,
    ],
    practitionerSystems: ["PHYSIOTHERAPY", "AYURVEDA", "HERBAL", "HOMOEOPATHY", "WELLNESS"],
    seoDescription: "Joint stiffness: common causes, when morning stiffness needs a doctor, exercise and self-care, and the evidence on natural approaches.",
  },
];
