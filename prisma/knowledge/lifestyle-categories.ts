import type { LifestyleCategorySlug, SeedCategory, SeedTranslation } from "./types";

/**
 * Lifestyle Guidance & Healthy Living – starter categories (Lifestyle SRS §4–§13). Each is an ordinary KnowledgeCategory
 * with system LIFESTYLE; `section` decides where it lists (/lifestyle-guidance/<section>/…). Admins change all of this in
 * Admin → Knowledge Centre → Categories.
 */
export const LIFESTYLE_CATEGORIES: SeedCategory<LifestyleCategorySlug>[] = [
  { slug: "ls-understanding-health", sort: 1, section: "health", name: "Understanding health", description: "What good health means, healthy lifestyles, wellbeing and preventive care." },
  { slug: "ls-nutrition-basics", sort: 2, section: "nutrition", name: "Nutrition basics", description: "Food groups, energy, portions and reading food labels." },
  { slug: "ls-macronutrients", sort: 3, section: "nutrition", name: "Carbohydrates, protein and fats", description: "What the main nutrients do and where they come from." },
  { slug: "ls-vitamins", sort: 4, section: "nutrition", name: "Vitamins", description: "What each vitamin does, food sources and when to get advice. No supplement recommendations." },
  { slug: "ls-minerals", sort: 5, section: "nutrition", name: "Minerals", description: "Calcium, iron, iodine and other minerals: why the body needs them and food sources." },
  { slug: "ls-fibre-digestion", sort: 6, section: "nutrition", name: "Fibre and digestive health", description: "Fibre, gut health, bowel habits and fermented foods." },
  { slug: "ls-hydration", sort: 7, section: "nutrition", name: "Hydration", description: "Why the body needs water and staying hydrated in heat and exercise." },
  { slug: "ls-food-library", sort: 8, section: "nutrition", name: "Food library", description: "Everyday foods and what they offer: fruits, vegetables, grains, pulses and more." },
  { slug: "ls-diet-types", sort: 9, section: "healthy-diet", name: "Healthy eating patterns", description: "Balanced, vegetarian, vegan, Mediterranean, traditional Indian and other eating patterns." },
  { slug: "ls-meal-planning", sort: 10, section: "meal-planning", name: "Meal planning", description: "General meal ideas and planning tips. Not a personalised meal plan." },
  { slug: "ls-weight", sort: 11, section: "weight-management", name: "Healthy weight", description: "Body weight, BMI and its limits, and sustainable habits without stigma." },
  { slug: "ls-exercise", sort: 12, section: "exercise", name: "Exercise and physical activity", description: "Starting safely, walking, strength, flexibility and staying active at any age." },
  { slug: "ls-sleep", sort: 13, section: "sleep", name: "Sleep", description: "Why sleep matters, how much people need and healthy sleep routines." },
  { slug: "ls-mental-wellness", sort: 14, section: "mental-wellness", name: "Mental wellbeing", description: "Stress, mindfulness, connection and when to seek support." },
  { slug: "ls-daily-habits", sort: 15, section: "healthy-habits", name: "Daily habits", description: "Routines for mornings, meals, screens, sitting less and the workplace." },
  { slug: "ls-hygiene", sort: 16, section: "healthy-habits", name: "Hygiene", description: "Handwashing, oral hygiene and everyday skin care." },
  { slug: "ls-age-groups", sort: 17, section: "age-based-guidance", name: "Healthy living through life", description: "Lifestyle guidance for children, teenagers, adults, women, men and seniors." },
  { slug: "ls-special-topics", sort: 18, section: "special-topics", name: "Special topics", description: "Cooking, food safety, salt and sugar, travel, shift work, heat, tobacco and alcohol." },
];

/** Hindi and Punjabi category names: translation DRAFTS for a language reviewer to approve. */
export const LIFESTYLE_CATEGORIES_HI: Pick<SeedTranslation<LifestyleCategorySlug>, "categories"> = {
  categories: {
    "ls-understanding-health": { name: "स्वास्थ्य को समझना", description: "अच्छे स्वास्थ्य का अर्थ, स्वस्थ जीवनशैली, कल्याण और निवारक देखभाल।" },
    "ls-nutrition-basics": { name: "पोषण की मूल बातें", description: "खाद्य समूह, ऊर्जा, मात्रा और फ़ूड लेबल पढ़ना।" },
    "ls-macronutrients": { name: "कार्बोहाइड्रेट, प्रोटीन और वसा", description: "मुख्य पोषक तत्व क्या करते हैं और कहाँ से मिलते हैं।" },
    "ls-vitamins": { name: "विटामिन", description: "हर विटामिन क्या करता है, भोजन स्रोत और सलाह कब लें। सप्लीमेंट की सिफ़ारिश नहीं।" },
    "ls-minerals": { name: "खनिज", description: "कैल्शियम, आयरन, आयोडीन और अन्य खनिज: शरीर को इनकी ज़रूरत क्यों है और भोजन स्रोत।" },
    "ls-fibre-digestion": { name: "फाइबर और पाचन स्वास्थ्य", description: "फाइबर, आंत का स्वास्थ्य, मल त्याग की आदतें और किण्वित खाद्य पदार्थ।" },
    "ls-hydration": { name: "पानी और हाइड्रेशन", description: "शरीर को पानी की ज़रूरत क्यों है और गर्मी व व्यायाम में पानी की कमी से बचाव।" },
    "ls-food-library": { name: "खाद्य पुस्तकालय", description: "रोज़मर्रा के खाद्य पदार्थ: फल, सब्ज़ियाँ, अनाज, दालें और बहुत कुछ।" },
    "ls-diet-types": { name: "स्वस्थ खान-पान के तरीके", description: "संतुलित, शाकाहारी, वीगन, भूमध्यसागरीय, पारंपरिक भारतीय और अन्य तरीके।" },
    "ls-meal-planning": { name: "भोजन योजना", description: "सामान्य भोजन विचार और योजना के सुझाव। व्यक्तिगत भोजन योजना नहीं।" },
    "ls-weight": { name: "स्वस्थ वज़न", description: "शरीर का वज़न, BMI और उसकी सीमाएँ, और बिना कलंक के टिकाऊ आदतें।" },
    "ls-exercise": { name: "व्यायाम और शारीरिक गतिविधि", description: "सुरक्षित शुरुआत, पैदल चलना, ताकत, लचीलापन और हर उम्र में सक्रिय रहना।" },
    "ls-sleep": { name: "नींद", description: "नींद क्यों ज़रूरी है, कितनी चाहिए और स्वस्थ नींद की दिनचर्या।" },
    "ls-mental-wellness": { name: "मानसिक कल्याण", description: "तनाव, माइंडफुलनेस, सामाजिक जुड़ाव और सहायता कब लें।" },
    "ls-daily-habits": { name: "दैनिक आदतें", description: "सुबह, भोजन, स्क्रीन, कम बैठने और कार्यस्थल की दिनचर्या।" },
    "ls-hygiene": { name: "स्वच्छता", description: "हाथ धोना, मुँह की स्वच्छता और रोज़ की त्वचा देखभाल।" },
    "ls-age-groups": { name: "जीवन भर स्वस्थ रहना", description: "बच्चों, किशोरों, वयस्कों, महिलाओं, पुरुषों और बुज़ुर्गों के लिए जीवनशैली मार्गदर्शन।" },
    "ls-special-topics": { name: "विशेष विषय", description: "खाना पकाना, खाद्य सुरक्षा, नमक और चीनी, यात्रा, शिफ़्ट में काम, गर्मी, तंबाकू और शराब।" },
  },
};

export const LIFESTYLE_CATEGORIES_PA: Pick<SeedTranslation<LifestyleCategorySlug>, "categories"> = {
  categories: {
    "ls-understanding-health": { name: "ਸਿਹਤ ਨੂੰ ਸਮਝਣਾ", description: "ਚੰਗੀ ਸਿਹਤ ਦਾ ਅਰਥ, ਸਿਹਤਮੰਦ ਜੀਵਨਸ਼ੈਲੀ, ਤੰਦਰੁਸਤੀ ਅਤੇ ਰੋਕਥਾਮ ਵਾਲੀ ਦੇਖਭਾਲ।" },
    "ls-nutrition-basics": { name: "ਪੋਸ਼ਣ ਦੀਆਂ ਮੁੱਢਲੀਆਂ ਗੱਲਾਂ", description: "ਭੋਜਨ ਸਮੂਹ, ਊਰਜਾ, ਮਾਤਰਾ ਅਤੇ ਫ਼ੂਡ ਲੇਬਲ ਪੜ੍ਹਨਾ।" },
    "ls-macronutrients": { name: "ਕਾਰਬੋਹਾਈਡ੍ਰੇਟ, ਪ੍ਰੋਟੀਨ ਅਤੇ ਚਰਬੀ", description: "ਮੁੱਖ ਪੋਸ਼ਕ ਤੱਤ ਕੀ ਕਰਦੇ ਹਨ ਅਤੇ ਕਿੱਥੋਂ ਮਿਲਦੇ ਹਨ।" },
    "ls-vitamins": { name: "ਵਿਟਾਮਿਨ", description: "ਹਰ ਵਿਟਾਮਿਨ ਕੀ ਕਰਦਾ ਹੈ, ਭੋਜਨ ਸਰੋਤ ਅਤੇ ਸਲਾਹ ਕਦੋਂ ਲੈਣੀ ਹੈ। ਸਪਲੀਮੈਂਟ ਦੀ ਸਿਫ਼ਾਰਸ਼ ਨਹੀਂ।" },
    "ls-minerals": { name: "ਖਣਿਜ", description: "ਕੈਲਸ਼ੀਅਮ, ਆਇਰਨ, ਆਇਓਡੀਨ ਅਤੇ ਹੋਰ ਖਣਿਜ: ਸਰੀਰ ਨੂੰ ਇਹਨਾਂ ਦੀ ਲੋੜ ਕਿਉਂ ਹੈ ਅਤੇ ਭੋਜਨ ਸਰੋਤ।" },
    "ls-fibre-digestion": { name: "ਫਾਈਬਰ ਅਤੇ ਪਾਚਨ ਸਿਹਤ", description: "ਫਾਈਬਰ, ਅੰਤੜੀਆਂ ਦੀ ਸਿਹਤ, ਟੱਟੀ ਦੀਆਂ ਆਦਤਾਂ ਅਤੇ ਖਮੀਰ ਵਾਲੇ ਭੋਜਨ।" },
    "ls-hydration": { name: "ਪਾਣੀ ਅਤੇ ਹਾਈਡ੍ਰੇਸ਼ਨ", description: "ਸਰੀਰ ਨੂੰ ਪਾਣੀ ਦੀ ਲੋੜ ਕਿਉਂ ਹੈ ਅਤੇ ਗਰਮੀ ਤੇ ਕਸਰਤ ਵਿੱਚ ਪਾਣੀ ਦੀ ਕਮੀ ਤੋਂ ਬਚਾਅ।" },
    "ls-food-library": { name: "ਭੋਜਨ ਲਾਇਬ੍ਰੇਰੀ", description: "ਰੋਜ਼ਾਨਾ ਦੇ ਭੋਜਨ: ਫਲ, ਸਬਜ਼ੀਆਂ, ਅਨਾਜ, ਦਾਲਾਂ ਅਤੇ ਹੋਰ।" },
    "ls-diet-types": { name: "ਸਿਹਤਮੰਦ ਖਾਣ-ਪੀਣ ਦੇ ਤਰੀਕੇ", description: "ਸੰਤੁਲਿਤ, ਸ਼ਾਕਾਹਾਰੀ, ਵੀਗਨ, ਮੈਡੀਟੇਰੇਨੀਅਨ, ਰਵਾਇਤੀ ਭਾਰਤੀ ਅਤੇ ਹੋਰ ਤਰੀਕੇ।" },
    "ls-meal-planning": { name: "ਭੋਜਨ ਯੋਜਨਾ", description: "ਆਮ ਭੋਜਨ ਵਿਚਾਰ ਅਤੇ ਯੋਜਨਾ ਦੇ ਸੁਝਾਅ। ਨਿੱਜੀ ਭੋਜਨ ਯੋਜਨਾ ਨਹੀਂ।" },
    "ls-weight": { name: "ਸਿਹਤਮੰਦ ਭਾਰ", description: "ਸਰੀਰ ਦਾ ਭਾਰ, BMI ਅਤੇ ਇਸ ਦੀਆਂ ਸੀਮਾਵਾਂ, ਅਤੇ ਬਿਨਾਂ ਕਲੰਕ ਦੇ ਟਿਕਾਊ ਆਦਤਾਂ।" },
    "ls-exercise": { name: "ਕਸਰਤ ਅਤੇ ਸਰੀਰਕ ਗਤੀਵਿਧੀ", description: "ਸੁਰੱਖਿਅਤ ਸ਼ੁਰੂਆਤ, ਤੁਰਨਾ, ਤਾਕਤ, ਲਚਕ ਅਤੇ ਹਰ ਉਮਰ ਵਿੱਚ ਸਰਗਰਮ ਰਹਿਣਾ।" },
    "ls-sleep": { name: "ਨੀਂਦ", description: "ਨੀਂਦ ਕਿਉਂ ਜ਼ਰੂਰੀ ਹੈ, ਕਿੰਨੀ ਚਾਹੀਦੀ ਹੈ ਅਤੇ ਸਿਹਤਮੰਦ ਨੀਂਦ ਦੀ ਰੁਟੀਨ।" },
    "ls-mental-wellness": { name: "ਮਾਨਸਿਕ ਤੰਦਰੁਸਤੀ", description: "ਤਣਾਅ, ਮਾਈਂਡਫੁਲਨੈੱਸ, ਸਮਾਜਿਕ ਸਾਂਝ ਅਤੇ ਸਹਾਇਤਾ ਕਦੋਂ ਲੈਣੀ ਹੈ।" },
    "ls-daily-habits": { name: "ਰੋਜ਼ਾਨਾ ਆਦਤਾਂ", description: "ਸਵੇਰ, ਭੋਜਨ, ਸਕ੍ਰੀਨ, ਘੱਟ ਬੈਠਣ ਅਤੇ ਕੰਮ ਵਾਲੀ ਥਾਂ ਦੀ ਰੁਟੀਨ।" },
    "ls-hygiene": { name: "ਸਫ਼ਾਈ", description: "ਹੱਥ ਧੋਣਾ, ਮੂੰਹ ਦੀ ਸਫ਼ਾਈ ਅਤੇ ਰੋਜ਼ਾਨਾ ਚਮੜੀ ਦੀ ਦੇਖਭਾਲ।" },
    "ls-age-groups": { name: "ਜੀਵਨ ਭਰ ਸਿਹਤਮੰਦ ਰਹਿਣਾ", description: "ਬੱਚਿਆਂ, ਕਿਸ਼ੋਰਾਂ, ਬਾਲਗਾਂ, ਔਰਤਾਂ, ਮਰਦਾਂ ਅਤੇ ਬਜ਼ੁਰਗਾਂ ਲਈ ਜੀਵਨਸ਼ੈਲੀ ਮਾਰਗਦਰਸ਼ਨ।" },
    "ls-special-topics": { name: "ਖ਼ਾਸ ਵਿਸ਼ੇ", description: "ਖਾਣਾ ਪਕਾਉਣਾ, ਭੋਜਨ ਸੁਰੱਖਿਆ, ਲੂਣ ਅਤੇ ਖੰਡ, ਯਾਤਰਾ, ਸ਼ਿਫ਼ਟ ਦਾ ਕੰਮ, ਗਰਮੀ, ਤੰਬਾਕੂ ਅਤੇ ਸ਼ਰਾਬ।" },
  },
};
