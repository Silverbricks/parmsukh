import type { SeedCategory } from "./types";
import type { ShCategory } from "./sexual-catalogue";

// Sexual Health & Reproductive Wellness categories (owner SRS v1.0 §2.1, 20 Dec 2026). Address /sexual-health/<slug without "sh-">.
export const SH_CATEGORY_LIST: SeedCategory<ShCategory>[] = [
  { slug: "sh-mens-health", sort: 1, name: "Men's sexual health", description: "Erection and ejaculation problems, penile and testicular conditions, male fertility and hormones." },
  { slug: "sh-womens-health", sort: 2, name: "Women's sexual health", description: "Desire, arousal and orgasm, pain during sex, vaginal and vulvar conditions, menopause and life stages." },
  { slug: "sh-sexual-performance", sort: 3, name: "Sexual performance", description: "Erection, ejaculation and orgasm concerns, performance anxiety, and how health conditions and medicines affect sexual function." },
  { slug: "sh-sexual-desire-libido", sort: 4, name: "Sexual desire and libido", description: "Low or changing desire, sexual aversion and compulsive sexual behaviour, in men and women." },
  { slug: "sh-sexual-pain-disorders", sort: 5, name: "Sexual pain", description: "Pain during or after sex, genital and pelvic pain, and the conditions behind them." },
  { slug: "sh-reproductive-health", sort: 6, name: "Reproductive health", description: "Conditions of the reproductive organs, from the prostate and testicles to the uterus, ovaries and vulva." },
  { slug: "sh-fertility-infertility", sort: 7, name: "Fertility and infertility", description: "Male and female fertility, common causes of infertility, investigations and the emotional side of trying to conceive." },
  { slug: "sh-hormonal-health", sort: 8, name: "Hormonal health", description: "Testosterone, oestrogen, thyroid and other hormones, and how they affect sexual and reproductive health." },
  { slug: "sh-sti-genital-infections", sort: 9, name: "STIs and genital infections", description: "Sexually transmitted and other genital infections: symptoms, testing, medical treatment, partner testing and prevention." },
  { slug: "sh-intimacy-wellness", sort: 10, name: "Intimacy and wellbeing", description: "Sexual wellbeing, confidence, relationships, stress, mood and long-term illness." },
];

// Hindi and Punjabi: machine-drafted DRAFT translations, shown only after a reviewer who reads the language approves them.
export const SH_CATEGORIES_HI: Record<ShCategory, { name: string; description: string }> = {
  "sh-mens-health": { name: "पुरुषों का यौन स्वास्थ्य", description: "इरेक्शन और स्खलन की समस्याएँ, लिंग और अंडकोष की स्थितियाँ, पुरुष प्रजनन क्षमता और हार्मोन।" },
  "sh-womens-health": { name: "महिलाओं का यौन स्वास्थ्य", description: "इच्छा, उत्तेजना और चरम सुख, यौन संबंध के दौरान दर्द, योनि और वल्वा की स्थितियाँ, रजोनिवृत्ति और जीवन के चरण।" },
  "sh-sexual-performance": { name: "यौन क्षमता", description: "इरेक्शन, स्खलन और चरम सुख से जुड़ी चिंताएँ, प्रदर्शन की चिंता, और बीमारियाँ व दवाएँ यौन क्रिया को कैसे प्रभावित करती हैं।" },
  "sh-sexual-desire-libido": { name: "यौन इच्छा और कामेच्छा", description: "पुरुषों और महिलाओं में कम या बदलती इच्छा, यौन अरुचि और बाध्यकारी यौन व्यवहार।" },
  "sh-sexual-pain-disorders": { name: "यौन दर्द", description: "यौन संबंध के दौरान या बाद में दर्द, जननांग और श्रोणि का दर्द, और उनके कारण।" },
  "sh-reproductive-health": { name: "प्रजनन स्वास्थ्य", description: "प्रोस्टेट और अंडकोष से लेकर गर्भाशय, अंडाशय और वल्वा तक प्रजनन अंगों की स्थितियाँ।" },
  "sh-fertility-infertility": { name: "प्रजनन क्षमता और बांझपन", description: "पुरुष और महिला प्रजनन क्षमता, बांझपन के सामान्य कारण, जाँच और गर्भधारण की कोशिश का भावनात्मक पक्ष।" },
  "sh-hormonal-health": { name: "हार्मोनल स्वास्थ्य", description: "टेस्टोस्टेरोन, एस्ट्रोजन, थायरॉयड और अन्य हार्मोन, और वे यौन व प्रजनन स्वास्थ्य को कैसे प्रभावित करते हैं।" },
  "sh-sti-genital-infections": { name: "यौन संचारित और जननांग संक्रमण", description: "यौन संचारित और अन्य जननांग संक्रमण: लक्षण, जाँच, चिकित्सा उपचार, साथी की जाँच और बचाव।" },
  "sh-intimacy-wellness": { name: "अंतरंगता और कल्याण", description: "यौन कल्याण, आत्मविश्वास, रिश्ते, तनाव, मनोदशा और लंबी बीमारी।" },
};
export const SH_CATEGORIES_PA: Record<ShCategory, { name: string; description: string }> = {
  "sh-mens-health": { name: "ਮਰਦਾਂ ਦੀ ਜਿਨਸੀ ਸਿਹਤ", description: "ਇਰੈਕਸ਼ਨ ਅਤੇ ਵੀਰਜ ਸਖਲਨ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ, ਲਿੰਗ ਅਤੇ ਪਤਾਲੂ ਦੀਆਂ ਹਾਲਤਾਂ, ਮਰਦ ਜਣਨ ਸਮਰੱਥਾ ਅਤੇ ਹਾਰਮੋਨ।" },
  "sh-womens-health": { name: "ਔਰਤਾਂ ਦੀ ਜਿਨਸੀ ਸਿਹਤ", description: "ਇੱਛਾ, ਉਤੇਜਨਾ ਅਤੇ ਚਰਮ ਸੁੱਖ, ਸੰਭੋਗ ਦੌਰਾਨ ਦਰਦ, ਯੋਨੀ ਅਤੇ ਵਲਵਾ ਦੀਆਂ ਹਾਲਤਾਂ, ਮਾਹਵਾਰੀ ਬੰਦ ਹੋਣਾ ਅਤੇ ਜੀਵਨ ਦੇ ਪੜਾਅ।" },
  "sh-sexual-performance": { name: "ਜਿਨਸੀ ਸਮਰੱਥਾ", description: "ਇਰੈਕਸ਼ਨ, ਸਖਲਨ ਅਤੇ ਚਰਮ ਸੁੱਖ ਨਾਲ ਜੁੜੀਆਂ ਚਿੰਤਾਵਾਂ, ਪ੍ਰਦਰਸ਼ਨ ਦੀ ਚਿੰਤਾ, ਅਤੇ ਬਿਮਾਰੀਆਂ ਤੇ ਦਵਾਈਆਂ ਦਾ ਅਸਰ।" },
  "sh-sexual-desire-libido": { name: "ਜਿਨਸੀ ਇੱਛਾ ਅਤੇ ਕਾਮ ਇੱਛਾ", description: "ਮਰਦਾਂ ਅਤੇ ਔਰਤਾਂ ਵਿੱਚ ਘੱਟ ਜਾਂ ਬਦਲਦੀ ਇੱਛਾ, ਜਿਨਸੀ ਅਰੁਚੀ ਅਤੇ ਮਜਬੂਰੀ ਵਾਲਾ ਜਿਨਸੀ ਵਿਵਹਾਰ।" },
  "sh-sexual-pain-disorders": { name: "ਜਿਨਸੀ ਦਰਦ", description: "ਸੰਭੋਗ ਦੌਰਾਨ ਜਾਂ ਬਾਅਦ ਦਰਦ, ਜਣਨ ਅੰਗਾਂ ਅਤੇ ਪੇਡੂ ਦਾ ਦਰਦ, ਅਤੇ ਇਸਦੇ ਕਾਰਨ।" },
  "sh-reproductive-health": { name: "ਜਣਨ ਸਿਹਤ", description: "ਪ੍ਰੋਸਟੇਟ ਅਤੇ ਪਤਾਲੂਆਂ ਤੋਂ ਲੈ ਕੇ ਬੱਚੇਦਾਨੀ, ਅੰਡਕੋਸ਼ ਅਤੇ ਵਲਵਾ ਤੱਕ ਜਣਨ ਅੰਗਾਂ ਦੀਆਂ ਹਾਲਤਾਂ।" },
  "sh-fertility-infertility": { name: "ਜਣਨ ਸਮਰੱਥਾ ਅਤੇ ਬਾਂਝਪਨ", description: "ਮਰਦ ਅਤੇ ਔਰਤ ਦੀ ਜਣਨ ਸਮਰੱਥਾ, ਬਾਂਝਪਨ ਦੇ ਆਮ ਕਾਰਨ, ਜਾਂਚ ਅਤੇ ਗਰਭ ਧਾਰਨ ਦੀ ਕੋਸ਼ਿਸ਼ ਦਾ ਭਾਵਨਾਤਮਕ ਪੱਖ।" },
  "sh-hormonal-health": { name: "ਹਾਰਮੋਨਲ ਸਿਹਤ", description: "ਟੈਸਟੋਸਟੀਰੋਨ, ਐਸਟ੍ਰੋਜਨ, ਥਾਇਰਾਇਡ ਅਤੇ ਹੋਰ ਹਾਰਮੋਨ, ਅਤੇ ਇਹ ਜਿਨਸੀ ਤੇ ਜਣਨ ਸਿਹਤ ਨੂੰ ਕਿਵੇਂ ਪ੍ਰਭਾਵਿਤ ਕਰਦੇ ਹਨ।" },
  "sh-sti-genital-infections": { name: "ਜਿਨਸੀ ਰੋਗ ਅਤੇ ਜਣਨ ਅੰਗਾਂ ਦੀ ਲਾਗ", description: "ਜਿਨਸੀ ਤੌਰ 'ਤੇ ਫੈਲਣ ਵਾਲੀਆਂ ਅਤੇ ਹੋਰ ਜਣਨ ਲਾਗਾਂ: ਲੱਛਣ, ਜਾਂਚ, ਡਾਕਟਰੀ ਇਲਾਜ, ਸਾਥੀ ਦੀ ਜਾਂਚ ਅਤੇ ਬਚਾਅ।" },
  "sh-intimacy-wellness": { name: "ਨੇੜਤਾ ਅਤੇ ਤੰਦਰੁਸਤੀ", description: "ਜਿਨਸੀ ਤੰਦਰੁਸਤੀ, ਆਤਮਵਿਸ਼ਵਾਸ, ਰਿਸ਼ਤੇ, ਤਣਾਅ, ਮਨੋਦਸ਼ਾ ਅਤੇ ਲੰਮੀ ਬਿਮਾਰੀ।" },
};
