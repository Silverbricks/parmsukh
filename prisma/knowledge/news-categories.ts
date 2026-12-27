import type { NewsCategorySlug, SeedCategory, SeedTranslation } from "./types";

/**
 * Health News (Growth Centre phase 7, owner decision 25 Dec 2026): topic categories only. No news items are seeded.
 * Items are written in Admin → Knowledge Centre (system Health news), cite WHO, NHS, TGA, CDC, NIH or a peer-reviewed
 * journal, and pass the clinical review before an administrator publishes them. The module starts switched off.
 */
export const NEWS_CATEGORIES: SeedCategory<NewsCategorySlug>[] = [
  { slug: "news-public-health", sort: 1, name: "Public health updates", description: "Announcements and guidance from public health authorities such as the WHO, the NHS and the CDC." },
  { slug: "news-research", sort: 2, name: "Research explained", description: "New peer-reviewed studies explained: what was found, what was not, and how much it matters." },
  { slug: "news-medicine-safety", sort: 3, name: "Medicine and product safety", description: "Safety alerts and recalls from regulators such as the TGA, and what they mean for you." },
  { slug: "news-prevention", sort: 4, name: "Prevention and screening", description: "Vaccination, screening and prevention news from official health services." },
];

/** Hindi and Punjabi names: translation DRAFTS (machine-drafted) for a language reviewer to approve. */
export const NEWS_CATEGORIES_HI: Pick<SeedTranslation<NewsCategorySlug>, "categories"> = {
  categories: {
    "news-public-health": { name: "सार्वजनिक स्वास्थ्य अपडेट", description: "WHO, NHS और CDC जैसे सार्वजनिक स्वास्थ्य प्राधिकरणों की घोषणाएँ और मार्गदर्शन।" },
    "news-research": { name: "शोध की व्याख्या", description: "नए सहकर्मी-समीक्षित अध्ययनों की व्याख्या: क्या पाया गया, क्या नहीं, और यह कितना महत्वपूर्ण है।" },
    "news-medicine-safety": { name: "दवा और उत्पाद सुरक्षा", description: "TGA जैसे नियामकों की सुरक्षा चेतावनियाँ और वापसी, और आपके लिए उनका अर्थ।" },
    "news-prevention": { name: "रोकथाम और जाँच", description: "आधिकारिक स्वास्थ्य सेवाओं से टीकाकरण, जाँच और रोकथाम के समाचार।" },
  },
};
export const NEWS_CATEGORIES_PA: Pick<SeedTranslation<NewsCategorySlug>, "categories"> = {
  categories: {
    "news-public-health": { name: "ਜਨਤਕ ਸਿਹਤ ਅੱਪਡੇਟ", description: "WHO, NHS ਅਤੇ CDC ਵਰਗੇ ਜਨਤਕ ਸਿਹਤ ਅਧਿਕਾਰੀਆਂ ਦੇ ਐਲਾਨ ਅਤੇ ਮਾਰਗਦਰਸ਼ਨ।" },
    "news-research": { name: "ਖੋਜ ਦੀ ਵਿਆਖਿਆ", description: "ਨਵੇਂ ਸਮੀਖਿਆ-ਕੀਤੇ ਅਧਿਐਨਾਂ ਦੀ ਵਿਆਖਿਆ: ਕੀ ਲੱਭਿਆ ਗਿਆ, ਕੀ ਨਹੀਂ, ਅਤੇ ਇਹ ਕਿੰਨਾ ਮਹੱਤਵਪੂਰਨ ਹੈ।" },
    "news-medicine-safety": { name: "ਦਵਾਈ ਅਤੇ ਉਤਪਾਦ ਸੁਰੱਖਿਆ", description: "TGA ਵਰਗੇ ਨਿਯਾਮਕਾਂ ਦੀਆਂ ਸੁਰੱਖਿਆ ਚੇਤਾਵਨੀਆਂ ਅਤੇ ਵਾਪਸੀਆਂ, ਅਤੇ ਤੁਹਾਡੇ ਲਈ ਉਹਨਾਂ ਦਾ ਅਰਥ।" },
    "news-prevention": { name: "ਰੋਕਥਾਮ ਅਤੇ ਜਾਂਚ", description: "ਸਰਕਾਰੀ ਸਿਹਤ ਸੇਵਾਵਾਂ ਤੋਂ ਟੀਕਾਕਰਨ, ਜਾਂਚ ਅਤੇ ਰੋਕਥਾਮ ਦੀਆਂ ਖ਼ਬਰਾਂ।" },
  },
};
