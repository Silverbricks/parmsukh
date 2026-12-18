import type { BlogCategorySlug, SeedCategory, SeedTranslation } from "./types";

/**
 * PARMSUKH blog: the twelve categories approved by the owner on 18 December 2026 (P5). Categories only: no posts are
 * seeded. Posts are written in Admin → Knowledge Centre (system Blog) and pass the editorial and clinical reviews before
 * an administrator publishes them. Admins rename, reorder, switch off or delete categories in Admin → Categories.
 */
export const BLOG_CATEGORIES: SeedCategory<BlogCategorySlug>[] = [
  { slug: "blog-homoeopathy", sort: 1, name: "Homoeopathy", description: "Posts about Homoeopathy: what it is, how it is practised and what the evidence says." },
  { slug: "blog-ayurveda", sort: 2, name: "Ayurveda", description: "Posts about Ayurveda's traditional ideas and practices, with their safety and evidence." },
  { slug: "blog-herbal-wellness", sort: 3, name: "Herbal Wellness", description: "Posts about herbs and plant-based products: traditional use, research and safety." },
  { slug: "blog-skin-hair", sort: 4, name: "Skin & Hair Care", description: "Everyday care for skin and hair, and when to see a professional." },
  { slug: "blog-digestive-health", sort: 5, name: "Digestive Health", description: "Digestion, gut comfort and the signs that need medical attention." },
  { slug: "blog-womens-wellness", sort: 6, name: "Women's Wellness", description: "Wellbeing topics for women at different stages of life." },
  { slug: "blog-childrens-wellness", sort: 7, name: "Children's Wellness", description: "Healthy habits for children and guidance for parents and carers." },
  { slug: "blog-mens-wellness", sort: 8, name: "Men's Wellness", description: "Wellbeing topics for men." },
  { slug: "blog-lifestyle-wellness", sort: 9, name: "Lifestyle & Wellness", description: "Sleep, activity, stress and the daily routines that support health." },
  { slug: "blog-nutrition", sort: 10, name: "Nutrition", description: "Food, balanced eating and nutrients explained." },
  { slug: "blog-health-research", sort: 11, name: "Health Research", description: "New research explained: what a study found, what it did not, and how to read health claims." },
  { slug: "blog-natural-health-awareness", sort: 12, name: "Natural Health Awareness", description: "Using natural healthcare safely and alongside conventional medical care." },
];

/** Hindi and Punjabi names: translation DRAFTS (machine-drafted) for a language reviewer to approve. */
export const BLOG_CATEGORIES_HI: Pick<SeedTranslation<BlogCategorySlug>, "categories"> = {
  categories: {
    "blog-homoeopathy": { name: "होम्योपैथी", description: "होम्योपैथी के बारे में लेख: यह क्या है, इसका अभ्यास कैसे होता है और प्रमाण क्या कहते हैं।" },
    "blog-ayurveda": { name: "आयुर्वेद", description: "आयुर्वेद के पारंपरिक विचारों और पद्धतियों के बारे में लेख, उनकी सुरक्षा और प्रमाण के साथ।" },
    "blog-herbal-wellness": { name: "हर्बल कल्याण", description: "जड़ी-बूटियों और वनस्पति उत्पादों के बारे में लेख: पारंपरिक उपयोग, शोध और सुरक्षा।" },
    "blog-skin-hair": { name: "त्वचा और बालों की देखभाल", description: "त्वचा और बालों की रोज़ की देखभाल, और कब किसी पेशेवर से मिलें।" },
    "blog-digestive-health": { name: "पाचन स्वास्थ्य", description: "पाचन, पेट का आराम और वे संकेत जिन पर चिकित्सा ध्यान चाहिए।" },
    "blog-womens-wellness": { name: "महिलाओं का कल्याण", description: "जीवन के अलग-अलग चरणों में महिलाओं के लिए कल्याण विषय।" },
    "blog-childrens-wellness": { name: "बच्चों का कल्याण", description: "बच्चों के लिए स्वस्थ आदतें और माता-पिता व देखभाल करने वालों के लिए मार्गदर्शन।" },
    "blog-mens-wellness": { name: "पुरुषों का कल्याण", description: "पुरुषों के लिए कल्याण विषय।" },
    "blog-lifestyle-wellness": { name: "जीवनशैली और कल्याण", description: "नींद, गतिविधि, तनाव और वे दैनिक आदतें जो स्वास्थ्य में सहायक हैं।" },
    "blog-nutrition": { name: "पोषण", description: "भोजन, संतुलित आहार और पोषक तत्वों की व्याख्या।" },
    "blog-health-research": { name: "स्वास्थ्य शोध", description: "नए शोध की व्याख्या: अध्ययन ने क्या पाया, क्या नहीं, और स्वास्थ्य दावों को कैसे पढ़ें।" },
    "blog-natural-health-awareness": { name: "प्राकृतिक स्वास्थ्य जागरूकता", description: "प्राकृतिक स्वास्थ्य देखभाल का सुरक्षित उपयोग, पारंपरिक चिकित्सा देखभाल के साथ।" },
  },
};

export const BLOG_CATEGORIES_PA: Pick<SeedTranslation<BlogCategorySlug>, "categories"> = {
  categories: {
    "blog-homoeopathy": { name: "ਹੋਮਿਓਪੈਥੀ", description: "ਹੋਮਿਓਪੈਥੀ ਬਾਰੇ ਲੇਖ: ਇਹ ਕੀ ਹੈ, ਇਸਦਾ ਅਭਿਆਸ ਕਿਵੇਂ ਹੁੰਦਾ ਹੈ ਅਤੇ ਸਬੂਤ ਕੀ ਕਹਿੰਦੇ ਹਨ।" },
    "blog-ayurveda": { name: "ਆਯੁਰਵੇਦ", description: "ਆਯੁਰਵੇਦ ਦੇ ਰਵਾਇਤੀ ਵਿਚਾਰਾਂ ਅਤੇ ਅਭਿਆਸਾਂ ਬਾਰੇ ਲੇਖ, ਉਹਨਾਂ ਦੀ ਸੁਰੱਖਿਆ ਅਤੇ ਸਬੂਤਾਂ ਨਾਲ।" },
    "blog-herbal-wellness": { name: "ਜੜ੍ਹੀ-ਬੂਟੀ ਤੰਦਰੁਸਤੀ", description: "ਜੜ੍ਹੀ-ਬੂਟੀਆਂ ਅਤੇ ਪੌਦਿਆਂ ਤੋਂ ਬਣੇ ਉਤਪਾਦਾਂ ਬਾਰੇ ਲੇਖ: ਰਵਾਇਤੀ ਵਰਤੋਂ, ਖੋਜ ਅਤੇ ਸੁਰੱਖਿਆ।" },
    "blog-skin-hair": { name: "ਚਮੜੀ ਅਤੇ ਵਾਲਾਂ ਦੀ ਦੇਖਭਾਲ", description: "ਚਮੜੀ ਅਤੇ ਵਾਲਾਂ ਦੀ ਰੋਜ਼ਾਨਾ ਦੇਖਭਾਲ, ਅਤੇ ਕਦੋਂ ਕਿਸੇ ਪੇਸ਼ੇਵਰ ਨੂੰ ਮਿਲਣਾ ਹੈ।" },
    "blog-digestive-health": { name: "ਪਾਚਨ ਸਿਹਤ", description: "ਪਾਚਨ, ਪੇਟ ਦਾ ਆਰਾਮ ਅਤੇ ਉਹ ਸੰਕੇਤ ਜਿਨ੍ਹਾਂ ਨੂੰ ਡਾਕਟਰੀ ਧਿਆਨ ਚਾਹੀਦਾ ਹੈ।" },
    "blog-womens-wellness": { name: "ਔਰਤਾਂ ਦੀ ਤੰਦਰੁਸਤੀ", description: "ਜੀਵਨ ਦੇ ਵੱਖ-ਵੱਖ ਪੜਾਵਾਂ ਵਿੱਚ ਔਰਤਾਂ ਲਈ ਤੰਦਰੁਸਤੀ ਦੇ ਵਿਸ਼ੇ।" },
    "blog-childrens-wellness": { name: "ਬੱਚਿਆਂ ਦੀ ਤੰਦਰੁਸਤੀ", description: "ਬੱਚਿਆਂ ਲਈ ਸਿਹਤਮੰਦ ਆਦਤਾਂ ਅਤੇ ਮਾਪਿਆਂ ਤੇ ਦੇਖਭਾਲ ਕਰਨ ਵਾਲਿਆਂ ਲਈ ਮਾਰਗਦਰਸ਼ਨ।" },
    "blog-mens-wellness": { name: "ਮਰਦਾਂ ਦੀ ਤੰਦਰੁਸਤੀ", description: "ਮਰਦਾਂ ਲਈ ਤੰਦਰੁਸਤੀ ਦੇ ਵਿਸ਼ੇ।" },
    "blog-lifestyle-wellness": { name: "ਜੀਵਨਸ਼ੈਲੀ ਅਤੇ ਤੰਦਰੁਸਤੀ", description: "ਨੀਂਦ, ਸਰਗਰਮੀ, ਤਣਾਅ ਅਤੇ ਉਹ ਰੋਜ਼ਾਨਾ ਆਦਤਾਂ ਜੋ ਸਿਹਤ ਵਿੱਚ ਸਹਾਇਕ ਹਨ।" },
    "blog-nutrition": { name: "ਪੋਸ਼ਣ", description: "ਭੋਜਨ, ਸੰਤੁਲਿਤ ਖੁਰਾਕ ਅਤੇ ਪੋਸ਼ਕ ਤੱਤਾਂ ਦੀ ਵਿਆਖਿਆ।" },
    "blog-health-research": { name: "ਸਿਹਤ ਖੋਜ", description: "ਨਵੀਂ ਖੋਜ ਦੀ ਵਿਆਖਿਆ: ਅਧਿਐਨ ਨੇ ਕੀ ਲੱਭਿਆ, ਕੀ ਨਹੀਂ, ਅਤੇ ਸਿਹਤ ਦਾਅਵਿਆਂ ਨੂੰ ਕਿਵੇਂ ਪੜ੍ਹਨਾ ਹੈ।" },
    "blog-natural-health-awareness": { name: "ਕੁਦਰਤੀ ਸਿਹਤ ਜਾਗਰੂਕਤਾ", description: "ਕੁਦਰਤੀ ਸਿਹਤ ਸੰਭਾਲ ਦੀ ਸੁਰੱਖਿਅਤ ਵਰਤੋਂ, ਰਵਾਇਤੀ ਡਾਕਟਰੀ ਦੇਖਭਾਲ ਦੇ ਨਾਲ।" },
  },
};
