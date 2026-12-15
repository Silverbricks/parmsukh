import type { MensHealthCategorySlug, SeedCategory, SeedTranslation } from "./types";

/**
 * Men's Health & Sexual Wellness – starter categories (Men's Health SRS §2, §3 section 2). Each is an ordinary
 * KnowledgeCategory with system MENS_HEALTH (pages at /mens-health/<slug>, category pages at /mens-health/categories/<slug>).
 * Admins add, edit, reorder or switch them off in Admin → Knowledge Centre → Categories.
 * Owner decision 15 Dec 2026: Men's Health covers sexual and related problems only; the four general groups are switched
 * off and their pages archived (see mens-scope.ts).
 */
export const MENS_CATEGORIES: SeedCategory<MensHealthCategorySlug>[] = [
  { slug: "mh-sexual", sort: 1, name: "Sexual health", description: "Erection problems, ejaculation concerns, low desire, performance anxiety and sexual confidence." },
  { slug: "mh-reproductive", sort: 2, name: "Reproductive health", description: "Male fertility, sperm health, varicocele, testicular pain and lumps, and related concerns." },
  { slug: "mh-genital", sort: 3, name: "Penis & genital health", description: "Foreskin and skin problems, discharge, itching, sores and sexually transmitted infections." },
  { slug: "mh-hormones", sort: 4, name: "Testosterone & hormones", description: "Low testosterone, hormonal changes with age, energy, muscle and breast enlargement." },
  { slug: "mh-prostate-urinary", sort: 5, active: false, name: "Prostate & urinary health", description: "Prostatitis, enlarged prostate, urinary symptoms, blood in urine and kidney health." },
  { slug: "mh-general", sort: 6, active: false, name: "General men's health", description: "Hair, weight, blood pressure, cholesterol, heart, sleep, energy, back, joints and digestion." },
  { slug: "mh-mental", sort: 7, active: false, name: "Mental wellness", description: "Stress, anxiety, low mood and depression in men, and where to find support." },
  { slug: "mh-lifestyle", sort: 8, active: false, name: "Lifestyle & fitness", description: "Eating well, weight, exercise, sleep, healthy ageing, relationships and quitting smoking." },
];

/** Hindi and Punjabi category names: translation DRAFTS for a language reviewer to approve. */
export const MENS_CATEGORIES_HI: Pick<SeedTranslation<MensHealthCategorySlug>, "categories"> = {
  categories: {
    "mh-sexual": { name: "यौन स्वास्थ्य", description: "इरेक्शन की समस्याएँ, स्खलन से जुड़ी चिंताएँ, कम इच्छा, प्रदर्शन की चिंता और यौन आत्मविश्वास।" },
    "mh-reproductive": { name: "प्रजनन स्वास्थ्य", description: "पुरुष प्रजनन क्षमता, शुक्राणु स्वास्थ्य, वैरिकोसील, अंडकोष में दर्द और गांठ, और संबंधित चिंताएँ।" },
    "mh-genital": { name: "लिंग और जननांग स्वास्थ्य", description: "चमड़ी और त्वचा की समस्याएँ, स्राव, खुजली, घाव और यौन संचारित संक्रमण।" },
    "mh-hormones": { name: "टेस्टोस्टेरोन और हार्मोन", description: "कम टेस्टोस्टेरोन, उम्र के साथ हार्मोनल बदलाव, ऊर्जा, मांसपेशियाँ और स्तन का बढ़ना।" },
    "mh-prostate-urinary": { name: "प्रोस्टेट और मूत्र स्वास्थ्य", description: "प्रोस्टेटाइटिस, बढ़ा हुआ प्रोस्टेट, पेशाब के लक्षण, पेशाब में खून और गुर्दे का स्वास्थ्य।" },
    "mh-general": { name: "पुरुषों का सामान्य स्वास्थ्य", description: "बाल, वज़न, रक्तचाप, कोलेस्ट्रॉल, हृदय, नींद, ऊर्जा, पीठ, जोड़ और पाचन।" },
    "mh-mental": { name: "मानसिक कल्याण", description: "पुरुषों में तनाव, चिंता, उदासी और अवसाद, और सहायता कहाँ मिले।" },
    "mh-lifestyle": { name: "जीवनशैली और फिटनेस", description: "अच्छा भोजन, वज़न, व्यायाम, नींद, स्वस्थ बुढ़ापा, रिश्ते और धूम्रपान छोड़ना।" },
  },
};

export const MENS_CATEGORIES_PA: Pick<SeedTranslation<MensHealthCategorySlug>, "categories"> = {
  categories: {
    "mh-sexual": { name: "ਜਿਨਸੀ ਸਿਹਤ", description: "ਇਰੈਕਸ਼ਨ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ, ਵੀਰਜ-ਪਾਤ ਨਾਲ ਜੁੜੀਆਂ ਚਿੰਤਾਵਾਂ, ਘੱਟ ਇੱਛਾ, ਪ੍ਰਦਰਸ਼ਨ ਦੀ ਚਿੰਤਾ ਅਤੇ ਜਿਨਸੀ ਆਤਮ-ਵਿਸ਼ਵਾਸ।" },
    "mh-reproductive": { name: "ਪ੍ਰਜਨਨ ਸਿਹਤ", description: "ਮਰਦਾਂ ਦੀ ਪ੍ਰਜਨਨ ਸਮਰੱਥਾ, ਸ਼ੁਕਰਾਣੂ ਸਿਹਤ, ਵੈਰੀਕੋਸੀਲ, ਅੰਡਕੋਸ਼ ਵਿੱਚ ਦਰਦ ਅਤੇ ਗੰਢਾਂ, ਅਤੇ ਸੰਬੰਧਿਤ ਚਿੰਤਾਵਾਂ।" },
    "mh-genital": { name: "ਲਿੰਗ ਅਤੇ ਜਣਨ ਅੰਗਾਂ ਦੀ ਸਿਹਤ", description: "ਚਮੜੀ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ, ਰਿਸਾਵ, ਖੁਜਲੀ, ਜ਼ਖ਼ਮ ਅਤੇ ਜਿਨਸੀ ਤੌਰ 'ਤੇ ਫੈਲਣ ਵਾਲੀਆਂ ਲਾਗਾਂ।" },
    "mh-hormones": { name: "ਟੈਸਟੋਸਟੀਰੋਨ ਅਤੇ ਹਾਰਮੋਨ", description: "ਘੱਟ ਟੈਸਟੋਸਟੀਰੋਨ, ਉਮਰ ਨਾਲ ਹਾਰਮੋਨਲ ਬਦਲਾਅ, ਊਰਜਾ, ਮਾਸਪੇਸ਼ੀਆਂ ਅਤੇ ਛਾਤੀ ਦਾ ਵਧਣਾ।" },
    "mh-prostate-urinary": { name: "ਪ੍ਰੋਸਟੇਟ ਅਤੇ ਪਿਸ਼ਾਬ ਦੀ ਸਿਹਤ", description: "ਪ੍ਰੋਸਟੇਟਾਈਟਿਸ, ਵਧਿਆ ਹੋਇਆ ਪ੍ਰੋਸਟੇਟ, ਪਿਸ਼ਾਬ ਦੇ ਲੱਛਣ, ਪਿਸ਼ਾਬ ਵਿੱਚ ਖ਼ੂਨ ਅਤੇ ਗੁਰਦਿਆਂ ਦੀ ਸਿਹਤ।" },
    "mh-general": { name: "ਮਰਦਾਂ ਦੀ ਆਮ ਸਿਹਤ", description: "ਵਾਲ, ਭਾਰ, ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ, ਕੋਲੈਸਟ੍ਰੋਲ, ਦਿਲ, ਨੀਂਦ, ਊਰਜਾ, ਪਿੱਠ, ਜੋੜ ਅਤੇ ਪਾਚਨ।" },
    "mh-mental": { name: "ਮਾਨਸਿਕ ਤੰਦਰੁਸਤੀ", description: "ਮਰਦਾਂ ਵਿੱਚ ਤਣਾਅ, ਚਿੰਤਾ, ਉਦਾਸੀ ਅਤੇ ਡਿਪਰੈਸ਼ਨ, ਅਤੇ ਸਹਾਇਤਾ ਕਿੱਥੋਂ ਮਿਲੇ।" },
    "mh-lifestyle": { name: "ਜੀਵਨਸ਼ੈਲੀ ਅਤੇ ਫਿਟਨੈੱਸ", description: "ਚੰਗਾ ਭੋਜਨ, ਭਾਰ, ਕਸਰਤ, ਨੀਂਦ, ਸਿਹਤਮੰਦ ਬੁਢਾਪਾ, ਰਿਸ਼ਤੇ ਅਤੇ ਤੰਬਾਕੂਨੋਸ਼ੀ ਛੱਡਣਾ।" },
  },
};
