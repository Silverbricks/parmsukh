import type { AyurvedaCategorySlug, SeedCategory, SeedTranslation } from "./types";

/**
 * Ayurveda Knowledge Centre – starter categories, one per section (/treatments/ayurveda/<section>). First English
 * drafts are in ayurveda-en.ts (IN_REVIEW in production). Further
 * pages are written in Admin → Knowledge Centre and go through the same two-person review
 * (a qualified clinical reviewer approves each one). Admins change all of this in Admin → Knowledge Centre → Categories.
 */
export const AYURVEDA_CATEGORIES: SeedCategory<AyurvedaCategorySlug>[] = [
  { slug: "ay-about", sort: 1, section: "about", name: "What Ayurveda is", description: "The origins of Ayurveda, its main ideas and how it is practised today." },
  { slug: "ay-doshas", sort: 2, section: "doshas", name: "Doshas and Prakriti", description: "The traditional ideas of Vata, Pitta and Kapha and of constitution. These are traditional concepts, not medical diagnoses." },
  { slug: "ay-daily-routine", sort: 3, section: "daily-routine", name: "Daily and seasonal routine", description: "Dinacharya and Ritucharya: the traditional daily and seasonal routines, alongside general healthy-living advice." },
  { slug: "ay-diet", sort: 4, section: "diet", name: "Food and diet in Ayurveda", description: "Traditional food principles explained, with what general nutrition guidance says." },
  { slug: "ay-herbs", sort: 5, section: "herbs", name: "Ayurvedic herbs", description: "Educational profiles of herbs used in Ayurveda: traditional use, what research shows and safety. No doses." },
  { slug: "ay-therapies", sort: 6, section: "therapies", name: "Ayurvedic therapies", description: "What therapies such as Abhyanga and Panchakarma involve, who provides them and their safety considerations." },
  { slug: "ay-evidence", sort: 7, section: "evidence", name: "Research and evidence", description: "What scientific studies have found, where the evidence is limited and how to read claims." },
  { slug: "ay-safety", sort: 8, section: "safety", name: "Safety and product quality", description: "Interactions with medicines, pregnancy and children, product contamination risks and buying from regulated sources." },
];

/** Hindi and Punjabi category names: translation DRAFTS for a language reviewer to approve. */
export const AYURVEDA_CATEGORIES_HI: Pick<SeedTranslation<AyurvedaCategorySlug>, "categories"> = {
  categories: {
    "ay-about": { name: "आयुर्वेद क्या है", description: "आयुर्वेद की उत्पत्ति, इसके मुख्य विचार और आज इसका अभ्यास कैसे होता है।" },
    "ay-doshas": { name: "दोष और प्रकृति", description: "वात, पित्त और कफ तथा प्रकृति के पारंपरिक विचार। ये पारंपरिक अवधारणाएँ हैं, चिकित्सीय निदान नहीं।" },
    "ay-daily-routine": { name: "दैनिक और मौसमी दिनचर्या", description: "दिनचर्या और ऋतुचर्या: पारंपरिक दैनिक और मौसमी दिनचर्या, सामान्य स्वस्थ जीवन सलाह के साथ।" },
    "ay-diet": { name: "आयुर्वेद में भोजन और आहार", description: "पारंपरिक भोजन सिद्धांतों की व्याख्या, और सामान्य पोषण मार्गदर्शन क्या कहता है।" },
    "ay-herbs": { name: "आयुर्वेदिक जड़ी-बूटियाँ", description: "आयुर्वेद में प्रयुक्त जड़ी-बूटियों की शैक्षिक जानकारी: पारंपरिक उपयोग, शोध क्या दिखाता है और सुरक्षा। कोई खुराक नहीं।" },
    "ay-therapies": { name: "आयुर्वेदिक उपचार पद्धतियाँ", description: "अभ्यंग और पंचकर्म जैसी पद्धतियों में क्या होता है, इन्हें कौन देता है और सुरक्षा संबंधी बातें।" },
    "ay-evidence": { name: "शोध और प्रमाण", description: "वैज्ञानिक अध्ययनों में क्या पाया गया, प्रमाण कहाँ सीमित है और दावों को कैसे पढ़ें।" },
    "ay-safety": { name: "सुरक्षा और उत्पाद गुणवत्ता", description: "दवाओं के साथ परस्पर क्रिया, गर्भावस्था और बच्चे, उत्पाद संदूषण के जोखिम और विनियमित स्रोतों से ख़रीदना।" },
  },
};

export const AYURVEDA_CATEGORIES_PA: Pick<SeedTranslation<AyurvedaCategorySlug>, "categories"> = {
  categories: {
    "ay-about": { name: "ਆਯੁਰਵੇਦ ਕੀ ਹੈ", description: "ਆਯੁਰਵੇਦ ਦੀ ਸ਼ੁਰੂਆਤ, ਇਸਦੇ ਮੁੱਖ ਵਿਚਾਰ ਅਤੇ ਅੱਜ ਇਸਦਾ ਅਭਿਆਸ ਕਿਵੇਂ ਹੁੰਦਾ ਹੈ।" },
    "ay-doshas": { name: "ਦੋਸ਼ ਅਤੇ ਪ੍ਰਕ੍ਰਿਤੀ", description: "ਵਾਤ, ਪਿੱਤ ਅਤੇ ਕਫ਼ ਅਤੇ ਪ੍ਰਕ੍ਰਿਤੀ ਦੇ ਰਵਾਇਤੀ ਵਿਚਾਰ। ਇਹ ਰਵਾਇਤੀ ਧਾਰਨਾਵਾਂ ਹਨ, ਡਾਕਟਰੀ ਨਿਦਾਨ ਨਹੀਂ।" },
    "ay-daily-routine": { name: "ਰੋਜ਼ਾਨਾ ਅਤੇ ਮੌਸਮੀ ਦਿਨਚਰਿਆ", description: "ਦਿਨਚਰਿਆ ਅਤੇ ਰਿਤੂਚਰਿਆ: ਰਵਾਇਤੀ ਰੋਜ਼ਾਨਾ ਅਤੇ ਮੌਸਮੀ ਰੁਟੀਨ, ਆਮ ਸਿਹਤਮੰਦ ਜੀਵਨ ਸਲਾਹ ਦੇ ਨਾਲ।" },
    "ay-diet": { name: "ਆਯੁਰਵੇਦ ਵਿੱਚ ਭੋਜਨ ਅਤੇ ਖੁਰਾਕ", description: "ਰਵਾਇਤੀ ਭੋਜਨ ਸਿਧਾਂਤਾਂ ਦੀ ਵਿਆਖਿਆ, ਅਤੇ ਆਮ ਪੋਸ਼ਣ ਮਾਰਗਦਰਸ਼ਨ ਕੀ ਕਹਿੰਦਾ ਹੈ।" },
    "ay-herbs": { name: "ਆਯੁਰਵੈਦਿਕ ਜੜ੍ਹੀ-ਬੂਟੀਆਂ", description: "ਆਯੁਰਵੇਦ ਵਿੱਚ ਵਰਤੀਆਂ ਜੜ੍ਹੀ-ਬੂਟੀਆਂ ਬਾਰੇ ਸਿੱਖਿਆਤਮਕ ਜਾਣਕਾਰੀ: ਰਵਾਇਤੀ ਵਰਤੋਂ, ਖੋਜ ਕੀ ਦਿਖਾਉਂਦੀ ਹੈ ਅਤੇ ਸੁਰੱਖਿਆ। ਕੋਈ ਖੁਰਾਕ ਨਹੀਂ।" },
    "ay-therapies": { name: "ਆਯੁਰਵੈਦਿਕ ਇਲਾਜ ਪੱਧਤੀਆਂ", description: "ਅਭਯੰਗ ਅਤੇ ਪੰਚਕਰਮ ਵਰਗੀਆਂ ਪੱਧਤੀਆਂ ਵਿੱਚ ਕੀ ਹੁੰਦਾ ਹੈ, ਇਹ ਕੌਣ ਦਿੰਦਾ ਹੈ ਅਤੇ ਸੁਰੱਖਿਆ ਬਾਰੇ ਗੱਲਾਂ।" },
    "ay-evidence": { name: "ਖੋਜ ਅਤੇ ਸਬੂਤ", description: "ਵਿਗਿਆਨਕ ਅਧਿਐਨਾਂ ਵਿੱਚ ਕੀ ਮਿਲਿਆ, ਸਬੂਤ ਕਿੱਥੇ ਸੀਮਤ ਹਨ ਅਤੇ ਦਾਅਵਿਆਂ ਨੂੰ ਕਿਵੇਂ ਪੜ੍ਹਨਾ ਹੈ।" },
    "ay-safety": { name: "ਸੁਰੱਖਿਆ ਅਤੇ ਉਤਪਾਦ ਗੁਣਵੱਤਾ", description: "ਦਵਾਈਆਂ ਨਾਲ ਪਰਸਪਰ ਕਿਰਿਆ, ਗਰਭ ਅਵਸਥਾ ਅਤੇ ਬੱਚੇ, ਉਤਪਾਦ ਦੂਸ਼ਣ ਦੇ ਖ਼ਤਰੇ ਅਤੇ ਨਿਯੰਤ੍ਰਿਤ ਸਰੋਤਾਂ ਤੋਂ ਖ਼ਰੀਦਣਾ।" },
  },
};
