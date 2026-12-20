/**
 * Hindi landing pages for coaching notes (/hi/print/<slug>/), paired with the
 * English /print/<slug>/ pages via hreflang. Copy is written natively per
 * coaching (not a template swap) and stays general: we describe the kind of
 * PDF students print, never internal details of a platform. Every page says
 * Padhle Beta is independent of that coaching.
 */
export type HiPlatform = {
  slug: string;
  /** Brand name as students type it. */
  name: string;
  exams: string;
  intro: string;
  /** One practical tip specific to this coaching's material. */
  tip: string;
  perSheet: '1' | '2' | '4';
  grayscale: boolean;
  faq: [string, string][];
};

const ind = (name: string) => `Padhle Beta, ${name} से जुड़ा नहीं है; यह एक स्वतंत्र मुफ़्त टूल है।`;

export const hiPlatforms: readonly HiPlatform[] = [
  {
    slug: 'physics-wallah-notes', name: 'PW (Physics Wallah)', exams: 'JEE, NEET, बोर्ड',
    intro: 'PW की लेक्चर PDF अक्सर काले बैकग्राउंड पर होती हैं। ऐसे ही प्रिंट करने पर पूरा कार्ट्रिज कुछ चैप्टर में खत्म हो जाता है। यहाँ एक क्लिक में वही नोट्स सफ़ेद A4 पर बदल जाते हैं।',
    tip: 'पूरे चैप्टर को 2 पेज प्रति शीट पर प्रिंट करें, एक पतली बुकलेट बन जाती है।',
    perSheet: '2', grayscale: false,
    faq: [['PW के काले नोट्स सफ़ेद कैसे करें?', 'ऊपर कन्वर्टर में PDF चुनें और Download PDF दबाएँ। फ़ाइल आपके फ़ोन से बाहर नहीं जाती। ' + ind('PW')]],
  },
  {
    slug: 'unacademy-notes', name: 'Unacademy', exams: 'JEE, NEET, UPSC, SSC',
    intro: 'Unacademy क्लास की स्लाइड और नोट्स ज़्यादातर डार्क थीम में आते हैं। प्रिंट से पहले इन्हें सफ़ेद कर लें तो इंक कम लगती है और पढ़ना भी आसान होता है।',
    tip: 'हर क्लास की PDF को पहले मर्ज करें, फिर एक बार में कन्वर्ट करें।',
    perSheet: '2', grayscale: false,
    faq: [['क्या Unacademy नोट्स मुफ़्त में सफ़ेद हो सकते हैं?', 'हाँ, पहली PDF मुफ़्त है। ' + ind('Unacademy')]],
  },
  {
    slug: 'vedantu-notes', name: 'Vedantu', exams: 'JEE, NEET, कक्षा 6-12',
    intro: 'Vedantu की लाइव क्लास के नोट्स और स्लाइड स्क्रीन के लिए बने होते हैं, कागज़ के लिए नहीं। कन्वर्ट करने पर रंगीन डायग्राम बने रहते हैं और काला बैकग्राउंड हट जाता है।',
    tip: 'छोटी कक्षाओं के नोट्स 1 पेज प्रति शीट पर प्रिंट करें ताकि अक्षर बड़े रहें।',
    perSheet: '2', grayscale: false,
    faq: [['Vedantu स्लाइड A4 पर कैसे प्रिंट करें?', 'PDF चुनें, लेआउट चुनें और डाउनलोड करें। ' + ind('Vedantu')]],
  },
  {
    slug: 'allen-notes', name: 'ALLEN', exams: 'JEE, NEET',
    intro: 'ALLEN के प्रिंटेड मॉड्यूल सफ़ेद होते हैं, पर ऑनलाइन क्लास के नोट्स और बोर्ड के स्क्रीनशॉट अक्सर काले होते हैं। उन्हें कन्वर्ट करके मॉड्यूल जैसा साफ़ प्रिंट पाएँ।',
    tip: 'बोर्ड स्क्रीनशॉट को ब्लैक एंड व्हाइट में प्रिंट करें, लिखावट ज़्यादा साफ़ आती है।',
    perSheet: '2', grayscale: true,
    faq: [['ALLEN ऑनलाइन नोट्स सफ़ेद पेज पर कैसे प्रिंट करें?', 'ऊपर PDF चुनें, 2 प्रति शीट और ब्लैक एंड व्हाइट रखें। ' + ind('ALLEN')]],
  },
  {
    slug: 'aakash-notes', name: 'Aakash', exams: 'NEET, JEE',
    intro: 'NEET की तैयारी में बायोलॉजी के रंगीन डायग्राम ज़रूरी हैं। यहाँ कन्वर्ट करने पर काला बैकग्राउंड हटता है पर डायग्राम के रंग बने रहते हैं।',
    tip: 'बायोलॉजी के लिए रंग चालू रखें, फ़िज़िक्स-केमिस्ट्री के लिए ब्लैक एंड व्हाइट।',
    perSheet: '2', grayscale: false,
    faq: [['क्या Aakash नोट्स के डायग्राम का रंग बचा रहेगा?', 'हाँ, "Keep colour" विकल्प से डायग्राम रंगीन रहते हैं। ' + ind('Aakash')]],
  },
  {
    slug: 'byjus-notes', name: 'BYJU’S', exams: 'कक्षा 6-12, JEE, NEET',
    intro: 'BYJU’S के नोट्स और वर्कशीट अक्सर रंगीन बैकग्राउंड वाले होते हैं। स्कूल के छात्र इन्हें सफ़ेद A4 पर प्रिंट करके घर के प्रिंटर की इंक बचा सकते हैं।',
    tip: 'वर्कशीट 1 प्रति शीट प्रिंट करें ताकि हल लिखने की जगह रहे।',
    perSheet: '1', grayscale: false,
    faq: [['BYJU’S वर्कशीट कैसे प्रिंट करें?', 'PDF चुनें और 1 प्रति शीट पर डाउनलोड करें। ' + ind('BYJU’S')]],
  },
  {
    slug: 'motion-notes', name: 'Motion', exams: 'JEE, NEET',
    intro: 'Motion के ऑनलाइन लेक्चर की PDF लंबी होती हैं, एक चैप्टर सौ पेज तक। कन्वर्ट करके 2 प्रति शीट प्रिंट करें तो पूरा चैप्टर एक पतली बुकलेट बन जाता है।',
    tip: 'लंबे चैप्टर में पेज नंबर जोड़ें ताकि क्रम न बिगड़े।',
    perSheet: '2', grayscale: false,
    faq: [['Motion लेक्चर नोट्स कैसे प्रिंट करें?', '2 प्रति शीट पहले से चुना है, बस PDF डालें। ' + ind('Motion')]],
  },
  {
    slug: 'competishun-notes', name: 'Competishun', exams: 'JEE Main, JEE Advanced',
    intro: 'Competishun की क्लास में ज़्यादातर हाथ से लिखे सवाल काले बोर्ड पर हल होते हैं। सफ़ेद करने पर ये एक साफ़ कॉपी जैसे दिखते हैं।',
    tip: 'सिर्फ़ ज़रूरी हल वाले पेज चुनकर प्रिंट करें।',
    perSheet: '2', grayscale: true,
    faq: [['Competishun नोट्स सफ़ेद बैकग्राउंड पर?', 'हाँ, PDF चुनें और डाउनलोड करें। ' + ind('Competishun')]],
  },
  {
    slug: 'esaral-notes', name: 'eSaral', exams: 'JEE, NEET',
    intro: 'eSaral के छोटे नोट्स और रिवीज़न शीट रिवीज़न के समय बहुत काम आती हैं। डार्क PDF को सफ़ेद करके इन्हें 4 प्रति शीट पर जेब में रखने लायक बनाएँ।',
    tip: 'फ़ॉर्मूला शीट 4 प्रति शीट पर प्रिंट करें।',
    perSheet: '4', grayscale: true,
    faq: [['eSaral रिवीज़न नोट्स कैसे प्रिंट करें?', '4 प्रति शीट और ब्लैक एंड व्हाइट चुनें। ' + ind('eSaral')]],
  },
  {
    slug: 'apni-kaksha-notes', name: 'Apni Kaksha', exams: 'JEE, बोर्ड',
    intro: 'Apni Kaksha के मुफ़्त लेक्चर के नोट्स बहुत छात्र प्रिंट करते हैं। काले पेज सफ़ेद करके कम खर्च में पूरी नोटबुक बनाएँ।',
    tip: 'कई लेक्चर एक साथ मर्ज करके एक ही बार कन्वर्ट करें।',
    perSheet: '2', grayscale: true,
    faq: [['Apni Kaksha नोट्स मुफ़्त में सफ़ेद कैसे करें?', 'ऊपर PDF चुनें, पहली PDF मुफ़्त है। ' + ind('Apni Kaksha')]],
  },
  {
    slug: 'next-toppers-notes', name: 'Next Toppers', exams: 'कक्षा 9-12, बोर्ड',
    intro: 'Next Toppers के बोर्ड-क्लास नोट्स ज़्यादातर डार्क स्लाइड में होते हैं। बोर्ड परीक्षा से पहले इन्हें सफ़ेद करके प्रिंट करना सस्ता और आसान है।',
    tip: 'बोर्ड रिवीज़न के लिए 2 प्रति शीट सबसे अच्छा है।',
    perSheet: '2', grayscale: false,
    faq: [['Next Toppers नोट्स कैसे प्रिंट करें?', 'PDF डालें और डाउनलोड करें। ' + ind('Next Toppers')]],
  },
  {
    slug: 'mathongo-notes', name: 'MathonGo', exams: 'JEE',
    intro: 'MathonGo की फ़ॉर्मूला शीट और PYQ PDF अक्सर डार्क मोड में आती हैं। गणित के लिए ब्लैक एंड व्हाइट प्रिंट सबसे साफ़ और सस्ता है।',
    tip: 'PYQ प्रिंट करते समय 1 प्रति शीट रखें ताकि हल करने की जगह मिले।',
    perSheet: '2', grayscale: true,
    faq: [['MathonGo शीट सफ़ेद कैसे करें?', 'PDF चुनें, ब्लैक एंड व्हाइट चालू रखें। ' + ind('MathonGo')]],
  },
  {
    slug: 'resonance-notes', name: 'Resonance', exams: 'JEE, NEET',
    intro: 'Resonance के DLP मॉड्यूल, ऑनलाइन लेक्चर और स्कैन पेज, सब एक साथ आते हैं। स्कैन में आई ग्रे छाया भी ब्लैक एंड व्हाइट कन्वर्ज़न से साफ़ हो जाती है।',
    tip: 'उत्तर-कुंजी 4 प्रति शीट पर प्रिंट करें।',
    perSheet: '2', grayscale: true,
    faq: [['Resonance DLP सफ़ेद पेज पर कैसे प्रिंट करें?', '2 प्रति शीट और ब्लैक एंड व्हाइट चुनें। ' + ind('Resonance')]],
  },
  {
    slug: 'fiitjee-notes', name: 'FIITJEE', exams: 'JEE, ओलंपियाड',
    intro: 'FIITJEE के छात्र पैकेज छपे हुए पाते हैं, पर ऑनलाइन क्लास की स्लाइड और डाउट-सेशन के बोर्ड काले होते हैं। उन्हें सफ़ेद करके पैकेज के साथ रखें।',
    tip: 'Crop से वीडियो प्लेयर की पट्टियाँ हटाकर प्रिंट करें।',
    perSheet: '2', grayscale: true,
    faq: [['FIITJEE ऑनलाइन नोट्स सफ़ेद कैसे करें?', 'PDF चुनें और डाउनलोड करें, कुछ अपलोड नहीं होता। ' + ind('FIITJEE')]],
  },
  {
    slug: 'sri-chaitanya-notes', name: 'Sri Chaitanya', exams: 'JEE, NEET, EAMCET',
    intro: 'हर हफ़्ते टेस्ट के बीच रिवीज़न PDF और फ़ोन से खींची फ़ोटो आती रहती हैं। उन्हें सफ़ेद करके हॉस्टल डेस्क पर पढ़ने लायक प्रिंट बनाएँ।',
    tip: 'वीकली टेस्ट से पहले 4 प्रति शीट की फ़ॉर्मूला बुकलेट बनाएँ।',
    perSheet: '2', grayscale: true,
    faq: [['Sri Chaitanya नोट्स बिना काले बैकग्राउंड के?', 'ऊपर कन्वर्टर में PDF डालें। ' + ind('Sri Chaitanya')]],
  },
  {
    slug: 'narayana-notes', name: 'Narayana', exams: 'JEE, NEET',
    intro: 'Narayana के छपे मटीरियल के साथ ऑनलाइन सेशन के डिजिटल नोट्स भी आते हैं। डिजिटल वाले हिस्से को सफ़ेद करें तो पूरा चैप्टर एक जैसा छपता है।',
    tip: 'सिर्फ़ गणित वाले चैप्टर में ब्लैक एंड व्हाइट चालू करें।',
    perSheet: '2', grayscale: false,
    faq: [['Narayana PDF नोट्स सफ़ेद पेज पर?', 'हाँ, PDF चुनें और A4 पर डाउनलोड करें। ' + ind('Narayana')]],
  },
  {
    slug: 'adda247-notes', name: 'Adda247', exams: 'SSC, बैंक, रेलवे, राज्य PSC',
    intro: 'सरकारी परीक्षा की तैयारी में करंट अफ़ेयर्स कैप्सूल और क्लास स्लाइड का ढेर लग जाता है। इन्हें 4 प्रति शीट ब्लैक एंड व्हाइट में प्रिंट करें तो कागज़ चौथाई लगता है।',
    tip: 'पूरे महीने के कैप्सूल मर्ज करके एक बार में कन्वर्ट करें।',
    perSheet: '4', grayscale: true,
    faq: [['Adda247 PDF सस्ते में कैसे प्रिंट करें?', '4 प्रति शीट और ब्लैक एंड व्हाइट चुनें। ' + ind('Adda247')]],
  },
  {
    slug: 'testbook-notes', name: 'Testbook', exams: 'SSC, बैंक, रेलवे, टीचिंग',
    intro: 'Testbook पर प्रैक्टिस ऑनलाइन होती है, पर रिवीज़न के लिए नोट्स और हल कागज़ पर चाहिए। डार्क PDF सफ़ेद करके रिवीज़न का ढेर सस्ता बनाएँ।',
    tip: 'सिर्फ़ गलत हुए सवालों वाले पेज निकालकर प्रिंट करें।',
    perSheet: '2', grayscale: true,
    faq: [['Testbook नोट्स सफ़ेद बैकग्राउंड पर?', 'PDF चुनें और डाउनलोड करें। ' + ind('Testbook')]],
  },
  {
    slug: 'studyiq-notes', name: 'StudyIQ', exams: 'UPSC, राज्य PSC, SSC',
    intro: 'StudyIQ वीडियो के हैंडआउट और स्लाइड वीडियो के लिए बने होते हैं, अक्सर गहरे रंग में। सफ़ेद करने पर इन पर अपने नोट्स लिखना आसान हो जाता है।',
    tip: 'हाथ से नोट्स लिखते हैं तो लेआउट में मार्जिन बढ़ाएँ।',
    perSheet: '2', grayscale: true,
    faq: [['StudyIQ स्लाइड सफ़ेद कागज़ पर कैसे?', 'PDF चुनें, डार्क स्लाइड सफ़ेद A4 बन जाती हैं। ' + ind('StudyIQ')]],
  },
  {
    slug: 'drishti-ias-notes', name: 'Drishti IAS (दृष्टि आईएएस)', exams: 'UPSC, राज्य PSC',
    intro: 'दृष्टि का मटीरियल हिंदी और अंग्रेज़ी दोनों में खूब पढ़ा जाता है। करंट अफ़ेयर्स संकलन को ब्लैक एंड व्हाइट में प्रिंट करें तो साल भर की इंक का खर्च काफ़ी घट जाता है।',
    tip: 'हिंदी टेक्स्ट भी उतना ही साफ़ आता है, कुछ दोबारा टाइप नहीं होता।',
    perSheet: '2', grayscale: true,
    faq: [['क्या दृष्टि IAS की हिंदी PDF ठीक से बदलेगी?', 'हाँ, पेज का सिर्फ़ रंग बदलता है, हिंदी अक्षर वैसे ही रहते हैं। ' + ind('Drishti IAS')]],
  },
  {
    slug: 'vision-ias-notes', name: 'Vision IAS', exams: 'UPSC',
    intro: 'UPSC के छात्र मासिक करंट अफ़ेयर्स मैगज़ीन और टेस्ट सीरीज़ बड़ी मात्रा में प्रिंट करते हैं। रंगीन बॉक्स सबसे ज़्यादा इंक खाते हैं; ब्लैक एंड व्हाइट में ये सस्ते पड़ते हैं।',
    tip: 'उत्तर-लेखन अभ्यास के लिए 1 प्रति शीट प्रिंट करें।',
    perSheet: '2', grayscale: true,
    faq: [['Vision IAS मैगज़ीन सस्ते में कैसे प्रिंट करें?', 'ब्लैक एंड व्हाइट, 2 प्रति शीट चुनें। ' + ind('Vision IAS')]],
  },
  {
    slug: 'careerwill-notes', name: 'Careerwill', exams: 'SSC, रेलवे, पुलिस, डिफ़ेंस',
    intro: 'Careerwill की लंबी क्लास के PDF और बोर्ड स्क्रीनशॉट तेज़ी से जमा होते हैं। सफ़ेद करके ये लाइब्रेरी ले जाने लायक साफ़ कॉपी बन जाते हैं।',
    tip: 'स्क्रीनशॉट से प्लेयर की पट्टी Crop से हटाएँ।',
    perSheet: '2', grayscale: true,
    faq: [['Careerwill नोट्स सफ़ेद कागज़ पर?', 'PDF चुनें और डाउनलोड करें। ' + ind('Careerwill')]],
  },
  {
    slug: 'utkarsh-notes', name: 'Utkarsh', exams: 'राजस्थान परीक्षाएँ, SSC, टीचिंग',
    intro: 'Utkarsh के छात्रों के पास हिंदी माध्यम की बहुत सी PDF होती हैं: GK, करंट अफ़ेयर्स, क्लास स्लाइड। गहरे या रंगीन पेज सफ़ेद करें, हिंदी टेक्स्ट वैसा ही रहेगा।',
    tip: 'वन-लाइनर GK सूची के लिए 4 प्रति शीट चुनें।',
    perSheet: '2', grayscale: true,
    faq: [['क्या हिंदी PDF के लिए काम करता है?', 'हाँ, हिंदी अक्षर जैसे हैं वैसे छपते हैं। ' + ind('Utkarsh Classes')]],
  },
  {
    slug: 'rankers-gurukul-notes', name: 'Rankers Gurukul', exams: 'SSC, बैंक, रेलवे',
    intro: 'गणित और रीज़निंग की क्लास में हर स्टेप ज़रूरी होता है। डार्क PDF को सफ़ेद करके ऐसे प्रैक्टिस नोट्स बनाएँ जिनमें हर स्टेप साफ़ दिखे।',
    tip: 'प्रैक्टिस सेट 1 प्रति शीट प्रिंट करें ताकि रफ़ काम की जगह रहे।',
    perSheet: '2', grayscale: true,
    faq: [['Rankers Gurukul नोट्स सफ़ेद बैकग्राउंड पर?', 'PDF चुनें और A4 पर डाउनलोड करें। ' + ind('Rankers Gurukul')]],
  },
];

export const hiPrintSlugs = new Set(hiPlatforms.map((p) => p.slug));
