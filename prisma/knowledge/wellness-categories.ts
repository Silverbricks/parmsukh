import type { SeedCategory, SeedTranslation, WellnessCategorySlug } from "./types";

/**
 * Natural Wellness – the twelve starter categories (SRS "PARMSUKH – Natural Wellness" §4). They are ordinary
 * KnowledgeCategory records with system WELLNESS: admins rename, reorder, hide or add categories in
 * Admin → Knowledge Centre → Categories without a code change.
 */
export const WELLNESS_CATEGORIES: SeedCategory<WellnessCategorySlug>[] = [
  { slug: "introduction", sort: 1, name: "Introduction to natural wellness", description: "What natural wellness means, what it can and cannot do, and how it fits alongside medical care." },
  { slug: "nutrition", sort: 2, name: "Nutrition and healthy eating", description: "Balanced meals, whole foods, portions, and simple ways to eat well on a normal budget." },
  { slug: "physical-wellness", sort: 3, name: "Physical activity and movement", description: "Walking, strength, flexibility and sitting less, at a level that suits your body." },
  { slug: "mental-wellness", sort: 4, name: "Mental and emotional wellbeing", description: "Coping with stress, looking after your mood, and knowing when to reach out for help." },
  { slug: "sleep-and-rest", sort: 5, name: "Sleep and rest", description: "How much sleep adults and children need, and habits that make good sleep more likely." },
  { slug: "hydration-and-body-care", sort: 6, name: "Hydration and body care", description: "Drinking enough water, staying cool in hot weather, and caring for skin, eyes and posture." },
  { slug: "yoga-and-breathing", sort: 7, name: "Yoga, breathing and relaxation", description: "Gentle yoga, breathing exercises and relaxation, with the precautions that keep them safe." },
  { slug: "environmental-wellness", sort: 8, name: "Your environment", description: "Cleaner air at home, daylight, green spaces, noise and a safer, calmer living space." },
  { slug: "healthy-ageing", sort: 9, name: "Healthy ageing", description: "Staying strong, steady, connected and independent as you get older." },
  { slug: "personal-care", sort: 10, name: "Personal care and hygiene", description: "Handwashing, oral care, skin care and everyday habits that help prevent infection." },
  { slug: "family-and-community", sort: 11, name: "Family, friends and community", description: "Relationships, loneliness, caring for others and building healthy habits together." },
  { slug: "daily-planning", sort: 12, name: "Daily routines and planning", description: "Putting it together: a realistic daily routine, small goals and habits that last." },
];

/** Hindi and Punjabi category names: loaded as translation DRAFTS for a language reviewer to approve. */
export const WELLNESS_CATEGORIES_HI: Pick<SeedTranslation<WellnessCategorySlug>, "categories"> = {
  categories: {
    introduction: { name: "प्राकृतिक स्वास्थ्य का परिचय", description: "प्राकृतिक स्वास्थ्य का क्या अर्थ है, यह क्या कर सकता है और क्या नहीं, और यह चिकित्सा देखभाल के साथ कैसे चलता है।" },
    nutrition: { name: "पोषण और स्वस्थ भोजन", description: "संतुलित भोजन, प्राकृतिक खाद्य पदार्थ, सही मात्रा, और सामान्य बजट में अच्छा खाने के आसान तरीके।" },
    "physical-wellness": { name: "शारीरिक गतिविधि और व्यायाम", description: "पैदल चलना, ताकत, लचीलापन और कम बैठना, आपके शरीर के अनुकूल स्तर पर।" },
    "mental-wellness": { name: "मानसिक और भावनात्मक स्वास्थ्य", description: "तनाव से निपटना, अपने मन का ध्यान रखना, और यह जानना कि मदद कब माँगनी है।" },
    "sleep-and-rest": { name: "नींद और आराम", description: "वयस्कों और बच्चों को कितनी नींद चाहिए, और वे आदतें जो अच्छी नींद की संभावना बढ़ाती हैं।" },
    "hydration-and-body-care": { name: "पानी और शरीर की देखभाल", description: "पर्याप्त पानी पीना, गर्मी में ठंडा रहना, और त्वचा, आँखों और मुद्रा की देखभाल।" },
    "yoga-and-breathing": { name: "योग, श्वास और विश्राम", description: "सौम्य योग, श्वास अभ्यास और विश्राम, उन सावधानियों के साथ जो इन्हें सुरक्षित रखती हैं।" },
    "environmental-wellness": { name: "आपका परिवेश", description: "घर में स्वच्छ हवा, दिन की रोशनी, हरियाली, शोर और एक सुरक्षित, शांत रहने की जगह।" },
    "healthy-ageing": { name: "स्वस्थ बुढ़ापा", description: "उम्र बढ़ने के साथ मज़बूत, संतुलित, जुड़े हुए और आत्मनिर्भर रहना।" },
    "personal-care": { name: "व्यक्तिगत देखभाल और स्वच्छता", description: "हाथ धोना, मुँह की देखभाल, त्वचा की देखभाल और संक्रमण से बचाने वाली रोज़ की आदतें।" },
    "family-and-community": { name: "परिवार, मित्र और समुदाय", description: "रिश्ते, अकेलापन, दूसरों की देखभाल और मिलकर स्वस्थ आदतें बनाना।" },
    "daily-planning": { name: "दिनचर्या और योजना", description: "सब कुछ एक साथ: एक व्यावहारिक दिनचर्या, छोटे लक्ष्य और टिकने वाली आदतें।" },
  },
};

export const WELLNESS_CATEGORIES_PA: Pick<SeedTranslation<WellnessCategorySlug>, "categories"> = {
  categories: {
    introduction: { name: "ਕੁਦਰਤੀ ਤੰਦਰੁਸਤੀ ਦੀ ਜਾਣ-ਪਛਾਣ", description: "ਕੁਦਰਤੀ ਤੰਦਰੁਸਤੀ ਦਾ ਕੀ ਅਰਥ ਹੈ, ਇਹ ਕੀ ਕਰ ਸਕਦੀ ਹੈ ਅਤੇ ਕੀ ਨਹੀਂ, ਅਤੇ ਇਹ ਡਾਕਟਰੀ ਦੇਖਭਾਲ ਦੇ ਨਾਲ ਕਿਵੇਂ ਚੱਲਦੀ ਹੈ।" },
    nutrition: { name: "ਪੋਸ਼ਣ ਅਤੇ ਸਿਹਤਮੰਦ ਖਾਣਾ", description: "ਸੰਤੁਲਿਤ ਭੋਜਨ, ਕੁਦਰਤੀ ਖਾਧ ਪਦਾਰਥ, ਸਹੀ ਮਾਤਰਾ, ਅਤੇ ਆਮ ਬਜਟ ਵਿੱਚ ਚੰਗਾ ਖਾਣ ਦੇ ਸੌਖੇ ਤਰੀਕੇ।" },
    "physical-wellness": { name: "ਸਰੀਰਕ ਗਤੀਵਿਧੀ ਅਤੇ ਕਸਰਤ", description: "ਤੁਰਨਾ, ਤਾਕਤ, ਲਚਕ ਅਤੇ ਘੱਟ ਬੈਠਣਾ, ਤੁਹਾਡੇ ਸਰੀਰ ਦੇ ਅਨੁਕੂਲ ਪੱਧਰ ਉੱਤੇ।" },
    "mental-wellness": { name: "ਮਾਨਸਿਕ ਅਤੇ ਭਾਵਨਾਤਮਕ ਤੰਦਰੁਸਤੀ", description: "ਤਣਾਅ ਨਾਲ ਨਜਿੱਠਣਾ, ਆਪਣੇ ਮਨ ਦਾ ਧਿਆਨ ਰੱਖਣਾ, ਅਤੇ ਇਹ ਜਾਣਨਾ ਕਿ ਮਦਦ ਕਦੋਂ ਮੰਗਣੀ ਹੈ।" },
    "sleep-and-rest": { name: "ਨੀਂਦ ਅਤੇ ਆਰਾਮ", description: "ਬਾਲਗਾਂ ਅਤੇ ਬੱਚਿਆਂ ਨੂੰ ਕਿੰਨੀ ਨੀਂਦ ਚਾਹੀਦੀ ਹੈ, ਅਤੇ ਉਹ ਆਦਤਾਂ ਜੋ ਚੰਗੀ ਨੀਂਦ ਦੀ ਸੰਭਾਵਨਾ ਵਧਾਉਂਦੀਆਂ ਹਨ।" },
    "hydration-and-body-care": { name: "ਪਾਣੀ ਅਤੇ ਸਰੀਰ ਦੀ ਦੇਖਭਾਲ", description: "ਕਾਫ਼ੀ ਪਾਣੀ ਪੀਣਾ, ਗਰਮੀ ਵਿੱਚ ਠੰਢੇ ਰਹਿਣਾ, ਅਤੇ ਚਮੜੀ, ਅੱਖਾਂ ਅਤੇ ਬੈਠਣ-ਖੜ੍ਹਨ ਦੇ ਢੰਗ ਦੀ ਦੇਖਭਾਲ।" },
    "yoga-and-breathing": { name: "ਯੋਗ, ਸਾਹ ਅਤੇ ਆਰਾਮ", description: "ਹੌਲੇ ਯੋਗ ਆਸਣ, ਸਾਹ ਦੇ ਅਭਿਆਸ ਅਤੇ ਆਰਾਮ, ਉਨ੍ਹਾਂ ਸਾਵਧਾਨੀਆਂ ਨਾਲ ਜੋ ਇਹਨਾਂ ਨੂੰ ਸੁਰੱਖਿਅਤ ਰੱਖਦੀਆਂ ਹਨ।" },
    "environmental-wellness": { name: "ਤੁਹਾਡਾ ਆਲਾ-ਦੁਆਲਾ", description: "ਘਰ ਵਿੱਚ ਸਾਫ਼ ਹਵਾ, ਦਿਨ ਦੀ ਰੌਸ਼ਨੀ, ਹਰਿਆਲੀ, ਸ਼ੋਰ ਅਤੇ ਇੱਕ ਸੁਰੱਖਿਅਤ, ਸ਼ਾਂਤ ਰਹਿਣ ਦੀ ਥਾਂ।" },
    "healthy-ageing": { name: "ਸਿਹਤਮੰਦ ਬੁਢਾਪਾ", description: "ਉਮਰ ਵਧਣ ਦੇ ਨਾਲ ਮਜ਼ਬੂਤ, ਸੰਤੁਲਿਤ, ਜੁੜੇ ਹੋਏ ਅਤੇ ਆਤਮ-ਨਿਰਭਰ ਰਹਿਣਾ।" },
    "personal-care": { name: "ਨਿੱਜੀ ਦੇਖਭਾਲ ਅਤੇ ਸਫ਼ਾਈ", description: "ਹੱਥ ਧੋਣਾ, ਮੂੰਹ ਦੀ ਦੇਖਭਾਲ, ਚਮੜੀ ਦੀ ਦੇਖਭਾਲ ਅਤੇ ਲਾਗ ਤੋਂ ਬਚਾਉਣ ਵਾਲੀਆਂ ਰੋਜ਼ਾਨਾ ਆਦਤਾਂ।" },
    "family-and-community": { name: "ਪਰਿਵਾਰ, ਦੋਸਤ ਅਤੇ ਭਾਈਚਾਰਾ", description: "ਰਿਸ਼ਤੇ, ਇਕੱਲਾਪਣ, ਦੂਜਿਆਂ ਦੀ ਦੇਖਭਾਲ ਅਤੇ ਮਿਲ ਕੇ ਸਿਹਤਮੰਦ ਆਦਤਾਂ ਬਣਾਉਣਾ।" },
    "daily-planning": { name: "ਰੋਜ਼ਾਨਾ ਰੁਟੀਨ ਅਤੇ ਯੋਜਨਾ", description: "ਸਭ ਕੁਝ ਇਕੱਠਾ: ਇੱਕ ਵਿਹਾਰਕ ਰੋਜ਼ਾਨਾ ਰੁਟੀਨ, ਛੋਟੇ ਟੀਚੇ ਅਤੇ ਟਿਕਣ ਵਾਲੀਆਂ ਆਦਤਾਂ।" },
  },
};
