import type { PhysioCategorySlug, SeedCategory, SeedTranslation } from "./types";

/**
 * Physiotherapy & Rehabilitation – starter categories (SRS "Parmsukh Physiotherapy" §4–§12). Each is an ordinary
 * KnowledgeCategory with system PHYSIOTHERAPY: `section` decides where it lists (/physiotherapy/<section>/…) and
 * `bodyParts` puts its pages on the body explorer. Admins change all of this in Admin → Knowledge Centre → Categories.
 */
export const PHYSIO_CATEGORIES: SeedCategory<PhysioCategorySlug>[] = [
  { slug: "physio-about", sort: 1, section: "about", name: "About physiotherapy", description: "What physiotherapy is, what physiotherapists do, and what to expect at an appointment." },
  { slug: "physio-types", sort: 2, section: "types", name: "Types of physiotherapy", description: "Musculoskeletal, sports, neurological, cardiorespiratory, paediatric, women's health and other areas of practice." },
  { slug: "physio-neck", sort: 3, section: "conditions", bodyParts: "head-neck", name: "Neck conditions", description: "Neck pain, stiffness and whiplash." },
  { slug: "physio-shoulder", sort: 4, section: "conditions", bodyParts: "shoulder", name: "Shoulder conditions", description: "Frozen shoulder, rotator cuff problems and other causes of shoulder pain." },
  { slug: "physio-back", sort: 5, section: "conditions", bodyParts: "lower-back,upper-back", name: "Back conditions", description: "Lower back pain, sciatica and related problems." },
  { slug: "physio-elbow-wrist-hand", sort: 6, section: "conditions", bodyParts: "arm-elbow,wrist-hand", name: "Elbow, wrist and hand conditions", description: "Tennis elbow, carpal tunnel syndrome and other arm and hand problems." },
  { slug: "physio-hip-pelvis", sort: 7, section: "conditions", bodyParts: "hip,glutes,abdomen", name: "Hip and pelvis conditions", description: "Hip pain, hip osteoarthritis and pelvic problems." },
  { slug: "physio-knee", sort: 8, section: "conditions", bodyParts: "knee,hamstrings", name: "Knee conditions", description: "Knee osteoarthritis, ligament injuries and pain around the kneecap." },
  { slug: "physio-ankle-foot", sort: 9, section: "conditions", bodyParts: "ankle-foot,calf", name: "Ankle and foot conditions", description: "Ankle sprains, heel pain and Achilles problems." },
  { slug: "physio-other-conditions", sort: 10, section: "conditions", bodyParts: "chest", name: "Other conditions", description: "Conditions affecting the whole body, the nerves, the heart and lungs, and recovery after illness." },
  { slug: "physio-ex-neck-shoulder", sort: 11, section: "exercises", bodyParts: "head-neck,shoulder", name: "Neck and shoulder exercises", description: "Gentle mobility and strengthening exercises for the neck and shoulders." },
  { slug: "physio-ex-back-core", sort: 12, section: "exercises", bodyParts: "lower-back,upper-back,abdomen", name: "Back and core exercises", description: "Mobility and strengthening exercises for the back and trunk." },
  { slug: "physio-ex-hip-knee", sort: 13, section: "exercises", bodyParts: "hip,knee,glutes,hamstrings", name: "Hip and knee exercises", description: "Strengthening and mobility exercises for the hips and knees." },
  { slug: "physio-ex-ankle-foot", sort: 14, section: "exercises", bodyParts: "ankle-foot,calf", name: "Ankle and foot exercises", description: "Exercises for ankle movement, calf strength and foot control." },
  { slug: "physio-ex-hand-wrist", sort: 15, section: "exercises", bodyParts: "wrist-hand,arm-elbow", name: "Hand and wrist exercises", description: "Exercises for grip, finger movement and wrist mobility." },
  { slug: "physio-ex-balance-mobility", sort: 16, section: "exercises", name: "Balance and mobility", description: "Exercises that help with steadiness, walking and everyday movement." },
  { slug: "physio-rehabilitation", sort: 17, section: "rehabilitation", name: "Rehabilitation", description: "How rehabilitation works, from the first assessment to returning to everyday life. Educational only." },
  { slug: "physio-posture", sort: 18, section: "posture", name: "Posture and ergonomics", description: "Working at a desk, using phones, lifting and carrying, and moving more through the day." },
  { slug: "physio-techniques", sort: 19, section: "treatment-techniques", name: "Treatment techniques", description: "What each technique is, why it is used, what happens, the risks and what the evidence says." },
  { slug: "physio-age-groups", sort: 20, section: "age-groups", name: "Physiotherapy through life", description: "Physiotherapy for children, adults, pregnancy and older age." },
  { slug: "physio-safety", sort: 21, section: "safety", name: "Safety", description: "Red flags, exercising safely and when to get urgent help." },
];

/** Hindi and Punjabi category names: translation DRAFTS for a language reviewer to approve. */
export const PHYSIO_CATEGORIES_HI: Pick<SeedTranslation<PhysioCategorySlug>, "categories"> = {
  categories: {
    "physio-about": { name: "फिज़ियोथेरेपी के बारे में", description: "फिज़ियोथेरेपी क्या है, फिज़ियोथेरेपिस्ट क्या करते हैं, और अपॉइंटमेंट में क्या होता है।" },
    "physio-types": { name: "फिज़ियोथेरेपी के प्रकार", description: "मस्कुलोस्केलेटल, खेल, न्यूरोलॉजिकल, हृदय-श्वसन, बाल, महिला स्वास्थ्य और अन्य क्षेत्र।" },
    "physio-neck": { name: "गर्दन की समस्याएँ", description: "गर्दन का दर्द, अकड़न और व्हिपलैश।" },
    "physio-shoulder": { name: "कंधे की समस्याएँ", description: "फ्रोज़न शोल्डर, रोटेटर कफ की समस्याएँ और कंधे के दर्द के अन्य कारण।" },
    "physio-back": { name: "पीठ की समस्याएँ", description: "कमर दर्द, साइटिका और इनसे जुड़ी समस्याएँ।" },
    "physio-elbow-wrist-hand": { name: "कोहनी, कलाई और हाथ की समस्याएँ", description: "टेनिस एल्बो, कार्पल टनल सिंड्रोम और बाँह व हाथ की अन्य समस्याएँ।" },
    "physio-hip-pelvis": { name: "कूल्हे और श्रोणि की समस्याएँ", description: "कूल्हे का दर्द, कूल्हे का ऑस्टियोआर्थराइटिस और श्रोणि की समस्याएँ।" },
    "physio-knee": { name: "घुटने की समस्याएँ", description: "घुटने का ऑस्टियोआर्थराइटिस, लिगामेंट की चोटें और घुटने की टोपी के आसपास दर्द।" },
    "physio-ankle-foot": { name: "टखने और पैर की समस्याएँ", description: "टखने की मोच, एड़ी का दर्द और एकिलीज़ की समस्याएँ।" },
    "physio-other-conditions": { name: "अन्य समस्याएँ", description: "पूरे शरीर, नसों, हृदय और फेफड़ों से जुड़ी समस्याएँ, और बीमारी के बाद ठीक होना।" },
    "physio-ex-neck-shoulder": { name: "गर्दन और कंधे के व्यायाम", description: "गर्दन और कंधों के लिए हल्के गतिशीलता और मज़बूती वाले व्यायाम।" },
    "physio-ex-back-core": { name: "पीठ और कोर के व्यायाम", description: "पीठ और धड़ के लिए गतिशीलता और मज़बूती वाले व्यायाम।" },
    "physio-ex-hip-knee": { name: "कूल्हे और घुटने के व्यायाम", description: "कूल्हों और घुटनों के लिए मज़बूती और गतिशीलता वाले व्यायाम।" },
    "physio-ex-ankle-foot": { name: "टखने और पैर के व्यायाम", description: "टखने की गति, पिंडली की ताकत और पैर के नियंत्रण के व्यायाम।" },
    "physio-ex-hand-wrist": { name: "हाथ और कलाई के व्यायाम", description: "पकड़, उँगलियों की गति और कलाई की गतिशीलता के व्यायाम।" },
    "physio-ex-balance-mobility": { name: "संतुलन और गतिशीलता", description: "स्थिरता, चलने और रोज़ की गतिविधियों में मदद करने वाले व्यायाम।" },
    "physio-rehabilitation": { name: "पुनर्वास", description: "पुनर्वास कैसे काम करता है, पहले मूल्यांकन से रोज़मर्रा के जीवन में लौटने तक। केवल शैक्षिक।" },
    "physio-posture": { name: "मुद्रा और एर्गोनॉमिक्स", description: "डेस्क पर काम, फ़ोन का उपयोग, उठाना और ले जाना, और दिन भर अधिक चलना-फिरना।" },
    "physio-techniques": { name: "उपचार की तकनीकें", description: "हर तकनीक क्या है, क्यों उपयोग होती है, क्या होता है, जोखिम क्या हैं और प्रमाण क्या कहते हैं।" },
    "physio-age-groups": { name: "जीवन भर फिज़ियोथेरेपी", description: "बच्चों, वयस्कों, गर्भावस्था और बुढ़ापे में फिज़ियोथेरेपी।" },
    "physio-safety": { name: "सुरक्षा", description: "खतरे के संकेत, सुरक्षित व्यायाम और तुरंत मदद कब लें।" },
  },
};

export const PHYSIO_CATEGORIES_PA: Pick<SeedTranslation<PhysioCategorySlug>, "categories"> = {
  categories: {
    "physio-about": { name: "ਫਿਜ਼ੀਓਥੈਰੇਪੀ ਬਾਰੇ", description: "ਫਿਜ਼ੀਓਥੈਰੇਪੀ ਕੀ ਹੈ, ਫਿਜ਼ੀਓਥੈਰੇਪਿਸਟ ਕੀ ਕਰਦੇ ਹਨ, ਅਤੇ ਮੁਲਾਕਾਤ ਵਿੱਚ ਕੀ ਹੁੰਦਾ ਹੈ।" },
    "physio-types": { name: "ਫਿਜ਼ੀਓਥੈਰੇਪੀ ਦੀਆਂ ਕਿਸਮਾਂ", description: "ਮਸਕੂਲੋਸਕੈਲੇਟਲ, ਖੇਡ, ਨਿਊਰੋਲੋਜੀਕਲ, ਦਿਲ-ਸਾਹ, ਬੱਚਿਆਂ, ਔਰਤਾਂ ਦੀ ਸਿਹਤ ਅਤੇ ਹੋਰ ਖੇਤਰ।" },
    "physio-neck": { name: "ਗਰਦਨ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ", description: "ਗਰਦਨ ਦਾ ਦਰਦ, ਅਕੜਾਅ ਅਤੇ ਵ੍ਹਿਪਲੈਸ਼।" },
    "physio-shoulder": { name: "ਮੋਢੇ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ", description: "ਫ੍ਰੋਜ਼ਨ ਸ਼ੋਲਡਰ, ਰੋਟੇਟਰ ਕਫ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ ਅਤੇ ਮੋਢੇ ਦੇ ਦਰਦ ਦੇ ਹੋਰ ਕਾਰਨ।" },
    "physio-back": { name: "ਪਿੱਠ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ", description: "ਲੱਕ ਦਾ ਦਰਦ, ਸਾਇਟਿਕਾ ਅਤੇ ਇਨ੍ਹਾਂ ਨਾਲ ਜੁੜੀਆਂ ਸਮੱਸਿਆਵਾਂ।" },
    "physio-elbow-wrist-hand": { name: "ਕੂਹਣੀ, ਗੁੱਟ ਅਤੇ ਹੱਥ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ", description: "ਟੈਨਿਸ ਐਲਬੋ, ਕਾਰਪਲ ਟਨਲ ਸਿੰਡਰੋਮ ਅਤੇ ਬਾਂਹ ਤੇ ਹੱਥ ਦੀਆਂ ਹੋਰ ਸਮੱਸਿਆਵਾਂ।" },
    "physio-hip-pelvis": { name: "ਕੁੱਲ੍ਹੇ ਅਤੇ ਪੇਡੂ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ", description: "ਕੁੱਲ੍ਹੇ ਦਾ ਦਰਦ, ਕੁੱਲ੍ਹੇ ਦਾ ਓਸਟੀਓਆਰਥਰਾਈਟਿਸ ਅਤੇ ਪੇਡੂ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ।" },
    "physio-knee": { name: "ਗੋਡੇ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ", description: "ਗੋਡੇ ਦਾ ਓਸਟੀਓਆਰਥਰਾਈਟਿਸ, ਲਿਗਾਮੈਂਟ ਦੀਆਂ ਸੱਟਾਂ ਅਤੇ ਗੋਡੇ ਦੀ ਚੱਪਣੀ ਦੁਆਲੇ ਦਰਦ।" },
    "physio-ankle-foot": { name: "ਗਿੱਟੇ ਅਤੇ ਪੈਰ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ", description: "ਗਿੱਟੇ ਦੀ ਮੋਚ, ਅੱਡੀ ਦਾ ਦਰਦ ਅਤੇ ਐਕਿਲੀਜ਼ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ।" },
    "physio-other-conditions": { name: "ਹੋਰ ਸਮੱਸਿਆਵਾਂ", description: "ਸਾਰੇ ਸਰੀਰ, ਨਸਾਂ, ਦਿਲ ਅਤੇ ਫੇਫੜਿਆਂ ਨਾਲ ਜੁੜੀਆਂ ਸਮੱਸਿਆਵਾਂ, ਅਤੇ ਬਿਮਾਰੀ ਤੋਂ ਬਾਅਦ ਠੀਕ ਹੋਣਾ।" },
    "physio-ex-neck-shoulder": { name: "ਗਰਦਨ ਅਤੇ ਮੋਢੇ ਦੀਆਂ ਕਸਰਤਾਂ", description: "ਗਰਦਨ ਅਤੇ ਮੋਢਿਆਂ ਲਈ ਹਲਕੀਆਂ ਗਤੀਸ਼ੀਲਤਾ ਅਤੇ ਮਜ਼ਬੂਤੀ ਵਾਲੀਆਂ ਕਸਰਤਾਂ।" },
    "physio-ex-back-core": { name: "ਪਿੱਠ ਅਤੇ ਕੋਰ ਦੀਆਂ ਕਸਰਤਾਂ", description: "ਪਿੱਠ ਅਤੇ ਧੜ ਲਈ ਗਤੀਸ਼ੀਲਤਾ ਅਤੇ ਮਜ਼ਬੂਤੀ ਵਾਲੀਆਂ ਕਸਰਤਾਂ।" },
    "physio-ex-hip-knee": { name: "ਕੁੱਲ੍ਹੇ ਅਤੇ ਗੋਡੇ ਦੀਆਂ ਕਸਰਤਾਂ", description: "ਕੁੱਲ੍ਹਿਆਂ ਅਤੇ ਗੋਡਿਆਂ ਲਈ ਮਜ਼ਬੂਤੀ ਅਤੇ ਗਤੀਸ਼ੀਲਤਾ ਵਾਲੀਆਂ ਕਸਰਤਾਂ।" },
    "physio-ex-ankle-foot": { name: "ਗਿੱਟੇ ਅਤੇ ਪੈਰ ਦੀਆਂ ਕਸਰਤਾਂ", description: "ਗਿੱਟੇ ਦੀ ਹਰਕਤ, ਪਿੰਨੀ ਦੀ ਤਾਕਤ ਅਤੇ ਪੈਰ ਦੇ ਕੰਟਰੋਲ ਲਈ ਕਸਰਤਾਂ।" },
    "physio-ex-hand-wrist": { name: "ਹੱਥ ਅਤੇ ਗੁੱਟ ਦੀਆਂ ਕਸਰਤਾਂ", description: "ਪਕੜ, ਉਂਗਲਾਂ ਦੀ ਹਰਕਤ ਅਤੇ ਗੁੱਟ ਦੀ ਗਤੀਸ਼ੀਲਤਾ ਲਈ ਕਸਰਤਾਂ।" },
    "physio-ex-balance-mobility": { name: "ਸੰਤੁਲਨ ਅਤੇ ਗਤੀਸ਼ੀਲਤਾ", description: "ਸਥਿਰਤਾ, ਤੁਰਨ ਅਤੇ ਰੋਜ਼ਾਨਾ ਹਰਕਤ ਵਿੱਚ ਮਦਦ ਕਰਨ ਵਾਲੀਆਂ ਕਸਰਤਾਂ।" },
    "physio-rehabilitation": { name: "ਮੁੜ-ਵਸੇਬਾ (ਰੀਹੈਬਿਲੀਟੇਸ਼ਨ)", description: "ਮੁੜ-ਵਸੇਬਾ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ, ਪਹਿਲੇ ਮੁਲਾਂਕਣ ਤੋਂ ਰੋਜ਼ਾਨਾ ਜੀਵਨ ਵਿੱਚ ਵਾਪਸੀ ਤੱਕ। ਸਿਰਫ਼ ਸਿੱਖਿਆ ਲਈ।" },
    "physio-posture": { name: "ਮੁਦਰਾ ਅਤੇ ਐਰਗੋਨੋਮਿਕਸ", description: "ਡੈਸਕ 'ਤੇ ਕੰਮ, ਫ਼ੋਨ ਦੀ ਵਰਤੋਂ, ਚੁੱਕਣਾ ਅਤੇ ਲਿਜਾਣਾ, ਅਤੇ ਦਿਨ ਭਰ ਵੱਧ ਹਿਲਣਾ-ਜੁਲਣਾ।" },
    "physio-techniques": { name: "ਇਲਾਜ ਦੀਆਂ ਤਕਨੀਕਾਂ", description: "ਹਰ ਤਕਨੀਕ ਕੀ ਹੈ, ਕਿਉਂ ਵਰਤੀ ਜਾਂਦੀ ਹੈ, ਕੀ ਹੁੰਦਾ ਹੈ, ਖ਼ਤਰੇ ਕੀ ਹਨ ਅਤੇ ਸਬੂਤ ਕੀ ਕਹਿੰਦੇ ਹਨ।" },
    "physio-age-groups": { name: "ਜੀਵਨ ਭਰ ਫਿਜ਼ੀਓਥੈਰੇਪੀ", description: "ਬੱਚਿਆਂ, ਬਾਲਗਾਂ, ਗਰਭ ਅਵਸਥਾ ਅਤੇ ਬੁਢਾਪੇ ਵਿੱਚ ਫਿਜ਼ੀਓਥੈਰੇਪੀ।" },
    "physio-safety": { name: "ਸੁਰੱਖਿਆ", description: "ਖ਼ਤਰੇ ਦੇ ਸੰਕੇਤ, ਸੁਰੱਖਿਅਤ ਕਸਰਤ ਅਤੇ ਤੁਰੰਤ ਮਦਦ ਕਦੋਂ ਲੈਣੀ ਹੈ।" },
  },
};
