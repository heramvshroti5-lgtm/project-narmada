import { Language } from '../i18n/translations';
import { ConservationAnswer } from '../types/narmada';

export const CONSERVATION_QA_ITEMS_EN: ConservationAnswer[] = [
  {
    id: 'untreated-sewage',
    question: 'What happens when untreated sewage enters Narmada?',
    category: 'Water Science',
    summary:
      'Untreated domestic sewage introduces high loads of biodegradable organic matter, pathogens, ammonia, and phosphates directly into slow-moving ghat pools, rapidly stripping Dissolved Oxygen (DO) from the water.',
    keyPoints: [
      'Aerobic bacteria multiply rapidly to break down organic waste, consuming oxygen faster than river turbulence can replenish it.',
      'Dissolved Oxygen drops below the 5.0 mg/L CPCB bathing threshold, stressing fish and benthic macroinvertebrates.',
      'Elevated nutrients (nitrates & phosphates) trigger algal blooms, murky turbidity, foul hydrogen-sulfide odors, and higher fecal coliform counts near bathing steps.',
    ],
    actionStep:
      'Closing household sewer gaps and diverting dry-weather nallah flows to Sewage Treatment Plants (like Lalpur & Kathonda) prevents organic loading before it reaches the main channel.',
    relatedTab: 'drains',
    relatedActionLabel: 'Inspect Jabalpur Drain Sources',
  },
  {
    id: 'report-drain-discharge',
    question: 'How to report drain discharge?',
    category: 'Citizen Protocol',
    summary:
      'Document the exact ghat or feeder nallah location, observe the outflow characteristics safely from the bank, and log an incident immediately so municipal interception teams and river volunteers can verify and escalate.',
    keyPoints: [
      'Identify the nearest landmark (e.g., Khandari Nallah gate, Polipathar culvert, Tilwara bridge pier, or Saraswati feeder channel).',
      'Note visual and sensory indicators: dark grey/black flow, detergent foam, oil sheen, solid waste blockage, or overflowing manhole.',
      'Upload a field photo and submit the observation in the Report Pollution section to update the live Jabalpur stretch feed, and escalate persistent overflows to Jabalpur Municipal Corporation (JMC) / MPPCB.',
    ],
    actionStep:
      'Avoid direct skin contact with suspected raw sewage or chemical plumes; log observations from above the waterline with timestamp and severity.',
    relatedTab: 'report',
    relatedActionLabel: 'Jump to Photo & Report Form',
  },
  {
    id: 'do-and-bod',
    question: 'Explain DO and BOD in simple terms',
    category: 'Water Science',
    summary:
      'Dissolved Oxygen (DO) is the breathable oxygen available for aquatic life, while Biochemical Oxygen Demand (BOD) measures how much oxygen microbes will consume to digest organic pollution in the water.',
    keyPoints: [
      'DO (Higher is better): Healthy river water typically holds 6.5–8.5 mg/L of oxygen. Below 5.0 mg/L, aquatic ecosystems face chronic stress.',
      'BOD (Lower is better): Clean river stretches show BOD under 2.0–3.0 mg/L. High BOD (6+ mg/L) signals heavy sewage or organic waste entering the river.',
      'Think of DO as the river’s oxygen bank balance, and BOD as the withdrawal demand created by untreated waste.',
    ],
    actionStep:
      'Compare Gwarighat (lower DO, higher BOD due to drain confluence) against Lamheta or Bhedaghat on the River Health Dashboard to see this inverse relationship live.',
    relatedTab: 'dashboard',
    relatedActionLabel: 'View River Health Chart',
  },
  {
    id: 'gwarighat-vs-bhedaghat',
    question: 'Why is Gwarighat showing higher BOD than Bhedaghat?',
    category: 'Jabalpur Basin',
    summary:
      'Gwarighat sits immediately below high-density urban catchments and the Khandari / Polipathar nallah confluence, whereas Bhedaghat benefits from 13 km of downstream dilution and intense turbulent re-aeration at Dhuandhar Falls.',
    keyPoints: [
      'Urban drain pressure: Partial interceptor gates and unconnected sewer pockets near Polipathar push high-BOD greywater toward Gwarighat.',
      'Natural re-aeration: Cascading over the basalt and marble gorge at Dhuandhar physically mixes atmospheric oxygen back into the Narmada, boosting DO above 7.0 mg/L.',
      'However, natural self-purification has strict limits—non-biodegradable plastics and persistent pathogens still travel downstream unless stopped at source.',
    ],
    actionStep:
      'Prioritize 100% sewer lateral connections in Gwarighat and Saraswati feeder wards rather than relying solely on downstream dilution.',
    relatedTab: 'drains',
    relatedActionLabel: 'Inspect Gwarighat Drains',
  },
  {
    id: 'sewer-gap-meaning',
    question: 'What is a sewer-gap or missing household connection?',
    category: 'Sewer & Drains',
    summary:
      'A sewer-gap occurs when trunk sewer pipelines and Sewage Treatment Plants (STPs) exist in a city, but individual homes, apartments, or commercial clusters remain physically unconnected—routing wastewater into open stormwater drains instead.',
    keyPoints: [
      'Stormwater drains (nallahs) are designed only for rainwater and flow directly into rivers without treatment.',
      'Even if a major nallah has an interceptor weir, peak morning flows or silt blockages cause raw sewage to spill straight into the Narmada.',
      'Closing last-mile house-to-sewer connections ensures treatment plants receive design load instead of clean groundwater infiltration.',
    ],
    actionStep:
      'Use the Drain & Pollution Sources table to filter Unconnected and Partial Interceptor points across Jabalpur wards.',
    relatedTab: 'drains',
    relatedActionLabel: 'Filter Unconnected Drains',
  },
  {
    id: 'stp-protection',
    question: 'How do STPs and reed-bed biofilters protect the river?',
    category: 'Sewer & Drains',
    summary:
      'Sewage Treatment Plants (such as Lalpur and Kathonda) and decentralized reed-bed biofilters remove suspended solids, lower BOD/COD by 85–95%, and disinfect pathogens before treated water is safely reused or returned.',
    keyPoints: [
      'Primary stage: Mechanical bar screens and grit chambers trap plastics, cloth, and coarse debris.',
      'Secondary biological stage: Controlled aeration tanks break down dissolved organic matter so it does not steal oxygen from the Narmada.',
      'Nature-based buffers: Constructed wetlands and vegetated reed beds polish residual nutrients on smaller rural culverts like Lamheta.',
    ],
    actionStep:
      'Keep non-biodegradable plastics and floral polythene bags out of drains and ghats so screen chambers do not clog and trigger bypass overflows.',
    relatedTab: 'dashboard',
    relatedActionLabel: 'View River Dashboard',
  },
];

export const CONSERVATION_QA_ITEMS_HI: ConservationAnswer[] = [
  {
    id: 'untreated-sewage',
    question: 'नर्मदा में बिना उपचारित सीवेज मिलने से क्या होता है?',
    category: 'Water Science',
    summary:
      'बिना उपचारित घरेलू सीवेज नदी के शांत घाट कुंडों में जैविक कचरा, रोगाणु, अमोनिया और फॉस्फेट मिलाता है, जिससे पानी की घुलित ऑक्सीजन (DO) तेजी से कम होने लगती है।',
    keyPoints: [
      'जैविक कचरे को विघटित करने के लिए बैक्टीरिया तेजी से बढ़ते हैं और नदी के प्राकृतिक प्रवाह से अधिक ऑक्सीजन खपत करते हैं।',
      'घुलित ऑक्सीजन CPCB के 5.0 mg/L स्नान मानक से नीचे गिर सकती है, जिससे मछलियों और जलीय जीवों को नुकसान होता है।',
      'नाइट्रेट व फॉस्फेट बढ़ने से शैवाल (कायी), गंदलापन, दुर्गंध और स्नान घाटों के पास बैक्टीरिया संक्रमण का खतरा बढ़ता है।',
    ],
    actionStep:
      'घरेलू सीवर कनेक्शन जोड़कर और नालों के प्रवाह को लालपुर व कठोंदा STP तक मोड़कर जैविक भार को नदी में जाने से रोका जा सकता है।',
    relatedTab: 'drains',
    relatedActionLabel: 'जबलपुर के नाले देखें',
  },
  {
    id: 'report-drain-discharge',
    question: 'नाले के प्रवाह की रिपोर्ट कैसे दर्ज करें?',
    category: 'Citizen Protocol',
    summary:
      'सटीक घाट या नाले के स्थान की पहचान करें, तट से सुरक्षित दूरी रखते हुए स्थिति का अवलोकन करें और फोटो साक्ष्य सहित तुरंत रिपोर्ट दर्ज करें।',
    keyPoints: [
      'निकटतम पहचान बिंदु नोट करें (जैसे खंडारी नाला गेट, पोलीपाथर पुलिया, तिलवारा घाट या सरस्वती फीडर नाला)।',
      'प्रवाह के लक्षण दर्ज करें: काला/मटमैला पानी, डिटर्जेंट झाग, तेल की परत, ठोस कचरा या ओवरफ्लो होता मैनहोल।',
      'रिपोर्ट सेक्शन में फोटो अपलोड कर एआई स्कैन चलाएं और लाइव फीड में सेव करें ताकि नगर निगम (JMC) / MPPCB को सूचित किया जा सके।',
    ],
    actionStep:
      'संदिग्ध गंदे पानी के सीधे संपर्क से बचें और समय व गंभीरता के साथ तट के ऊपर से फोटो अपलोड करें।',
    relatedTab: 'report',
    relatedActionLabel: 'फोटो व रिपोर्ट फॉर्म खोलें',
  },
  {
    id: 'do-and-bod',
    question: 'DO और BOD को आसान भाषा में समझाइए',
    category: 'Water Science',
    summary:
      'घुलित ऑक्सीजन (DO) पानी में मौजूद वह ऑक्सीजन है जो जलीय जीवन के लिए जरूरी है, जबकि BOD यह बताता है कि गंदगी को साफ करने में सूक्ष्मजीव कितनी ऑक्सीजन खर्च करेंगे।',
    keyPoints: [
      'DO (अधिक होना अच्छा है): स्वच्छ नदी में 6.5–8.5 mg/L ऑक्सीजन होती है। 5.0 mg/L से कम स्तर नदी के लिए तनावपूर्ण है।',
      'BOD (कम होना अच्छा है): साफ पानी का BOD 2.0–3.0 mg/L से कम रहता है। 6+ mg/L का BOD भारी सीवेज प्रदूषण दर्शाता है।',
      'DO को नदी का ऑक्सीजन बैंक बैलेंस मानें और BOD को कचरे द्वारा किया जाने वाला ऑक्सीजन खर्च समझें।',
    ],
    actionStep:
      'ऊपर नदी स्वास्थ्य डैशबोर्ड में ग्वारीघाट और भेड़ाघाट के DO/BOD स्तरों की तुलना करके इस अंतर को लाइव देखें।',
    relatedTab: 'dashboard',
    relatedActionLabel: 'नदी स्वास्थ्य चार्ट देखें',
  },
  {
    id: 'gwarighat-vs-bhedaghat',
    question: 'ग्वारीघाट में भेड़ाघाट से अधिक BOD क्यों दिखता है?',
    category: 'Jabalpur Basin',
    summary:
      'ग्वारीघाट घने शहरी क्षेत्र और खंडारी/पोलीपाथर नालों के ठीक नीचे स्थित है, जबकि भेड़ाघाट को 13 किमी अनुप्रवाह फैलाव और धुआंधार जलप्रपात के प्राकृतिक वातन (Aeration) का लाभ मिलता है।',
    keyPoints: [
      'शहरी नाला दबाव: पोलीपाथर व ग्वारीघाट के आंशिक इंटरसेप्टर और छूटे सीवर कनेक्शन से अधिक BOD वाला पानी सीधे पहुंचता है।',
      'प्राकृतिक वातन: धुआंधार प्रपात पर चट्टानों से टकराकर गिरता पानी हवा की ऑक्सीजन को वापस नदी में घोलता है, जिससे DO 7.0 mg/L से ऊपर जाता है।',
      'फिर भी प्लास्टिक और सूक्ष्म रोगाणु आगे बहते हैं—इसलिए स्रोत पर ही नालों को रोकना सबसे जरूरी है।',
    ],
    actionStep:
      'केवल प्राकृतिक बहाव पर निर्भर रहने के बजाय ग्वारीघाट व सरस्वती वार्डों में 100% सीवर जुड़ाव सुनिश्चित करना जरूरी है।',
    relatedTab: 'drains',
    relatedActionLabel: 'ग्वारीघाट नाले देखें',
  },
  {
    id: 'sewer-gap-meaning',
    question: 'सीवर-गैप या छूटे हुए घरेलू कनेक्शन का क्या अर्थ है?',
    category: 'Sewer & Drains',
    summary:
      'सीवर-गैप तब होता है जब शहर में मुख्य सीवर लाइन और STP प्लांट मौजूद हों, लेकिन कई घर या कॉलोनियां उनसे जुड़ी न हों और उनका गंदा पानी बरसाती नालों में बहता रहे।',
    keyPoints: [
      'बरसाती नाले (Stormwater Drains) केवल बारिश के पानी के लिए होते हैं और बिना किसी शोधन के सीधे नदी में मिलते हैं।',
      'इंटरसेप्टर गेट होने के बाद भी सुबह के अधिक दबाव या गाद जमने से कच्चा सीवेज नदी में ओवरफ्लो हो जाता है।',
      'अंतिम छोर के हर मकान को सीवर नेटवर्क से जोड़ने पर ही STP प्लांट अपनी पूरी क्षमता से नदी की रक्षा कर पाते हैं।',
    ],
    actionStep:
      'नाले व स्रोत तालिका में जाकर जबलपुर के अनकनेक्टेड और आंशिक इंटरसेप्टर बिंदुओं की जांच करें।',
    relatedTab: 'drains',
    relatedActionLabel: 'अनकनेक्टेड नाले फ़िल्टर करें',
  },
  {
    id: 'stp-protection',
    question: 'STP और रीड-बेड बायोफ़िल्टर नदी की रक्षा कैसे करते हैं?',
    category: 'Sewer & Drains',
    summary:
      'सीवेज ट्रीटमेंट प्लांट (जैसे लालपुर व कठोंदा STP) और प्राकृतिक रीड-बेड बायोफ़िल्टर ठोस कचरे को अलग कर BOD/COD को 85–95% तक कम करते हैं।',
    keyPoints: [
      'प्राथमिक चरण: मैकेनिकल स्क्रीन प्लास्टिक, कपड़े और मोटे कचरे को छानकर अलग करती हैं।',
      'जैविक चरण: नियंत्रित वातन टैंकों में कार्बनिक प्रदूषण को तोड़ा जाता है ताकि नदी की ऑक्सीजन खर्च न हो।',
      'प्राकृतिक बफ़र: लम्हेटा जैसे छोटे नालों पर वेटलैंड पौधे बचे हुए पोषक तत्वों को सोखकर पानी साफ करते हैं।',
    ],
    actionStep:
      'नालों और घाटों में पॉलिथीन व प्लास्टिक न डालें ताकि STP की स्क्रीन जाम न हों और गंदा पानी ओवरफ्लो न करे।',
    relatedTab: 'dashboard',
    relatedActionLabel: 'डैशबोर्ड पर जाएं',
  },
];

export function getConservationQaItems(lang: Language): ConservationAnswer[] {
  return lang === 'hi' ? CONSERVATION_QA_ITEMS_HI : CONSERVATION_QA_ITEMS_EN;
}

export function findBestConservationAnswer(
  query: string,
  lang: Language = 'en',
): ConservationAnswer {
  const items = getConservationQaItems(lang);
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return items[0];
  }

  const keywordWeights: Array<{ id: string; terms: string[] }> = [
    {
      id: 'untreated-sewage',
      terms: [
        'untreated', 'sewage', 'happens', 'enters', 'pathogen', 'algal', 'oxygen', 'bacteria', 'kill', 'fish',
        'सीवेज', 'बिना उपचारित', 'क्या होता', 'ऑक्सीजन', 'शैवाल',
      ],
    },
    {
      id: 'report-drain-discharge',
      terms: [
        'report', 'how to', 'complain', 'escalate', 'jmc', 'mppcb', 'notify', 'document', 'discharge', 'overflow',
        'रिपोर्ट', 'शिकायत', 'फोटो', 'कैसे दर्ज', 'नाले के प्रवाह',
      ],
    },
    {
      id: 'do-and-bod',
      terms: [
        'do', 'bod', 'dissolved', 'biochemical', 'simple', 'explain', 'ph', 'turbidity', 'ntu', 'standard', 'cpcb',
        'घुलित', 'आसान भाषा', 'समझाइए', 'गंदलापन',
      ],
    },
    {
      id: 'gwarighat-vs-bhedaghat',
      terms: [
        'gwarighat', 'bhedaghat', 'dhuandhar', 'tilwara', 'saraswati', 'lamheta', 'why', 'compare', 'khandari',
        'ग्वारीघाट', 'भेड़ाघाट', 'धुआंधार', 'अधिक',
      ],
    },
    {
      id: 'sewer-gap-meaning',
      terms: [
        'gap', 'sewer-gap', 'connection', 'household', 'interceptor', 'nallah', 'storm', 'unconnected', 'polipathar',
        'सीवर-गैप', 'कनेक्शन', 'मकान', 'बरसाती',
      ],
    },
    {
      id: 'stp-protection',
      terms: [
        'stp', 'lalpur', 'kathonda', 'treatment', 'plant', 'biofilter', 'reed', 'protect', 'solution', 'fix',
        'रीड-बेड', 'बायोफ़िल्टर', 'लालपुर', 'कठोंदा', 'रक्षा',
      ],
    },
  ];

  let bestId = items[0].id;
  let bestScore = -1;

  for (const item of items) {
    let score = 0;
    const targetTerms = keywordWeights.find((k) => k.id === item.id)?.terms ?? [];
    for (const term of targetTerms) {
      if (normalized.includes(term)) {
        score += term.length > 4 ? 3 : 2;
      }
    }
    const searchableText = `${item.question} ${item.summary} ${item.keyPoints.join(' ')}`.toLowerCase();
    const words = normalized.split(/\s+/).filter((w) => w.length > 2);
    for (const word of words) {
      if (searchableText.includes(word)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = item.id;
    }
  }

  return items.find((i) => i.id === bestId) ?? items[0];
}
