import type { SupportedLanguage } from '@/types/civic';

export interface TranslationDictionary {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    report: string;
    assistant: string;
    myReports: string;
    dashboard: string;
    admin: string;
    transparency: string;
  };
  hero: {
    headline: string;
    subheadline: string;
    ctaReport: string;
    ctaImpact: string;
    ctaAssistant: string;
    dubaiBadge: string;
  };
  capabilities: {
    title: string;
    multilingualTitle: string;
    multilingualDesc: string;
    visionTitle: string;
    visionDesc: string;
    priorityTitle: string;
    priorityDesc: string;
    routingTitle: string;
    routingDesc: string;
    impactTitle: string;
    impactDesc: string;
  };
  reportFlow: {
    step1Title: string;
    step2Title: string;
    step3Title: string;
    uploadPhoto: string;
    photoHint: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    voiceStart: string;
    voiceStop: string;
    voiceUnavailable: string;
    analyzeBtn: string;
    analyzing: string;
    confidenceLabel: string;
    severityLabel: string;
    categoryLabel: string;
    manualCorrection: string;
    duplicateWarning: string;
    supportExisting: string;
    selectLocation: string;
    useMyLocation: string;
    areaLabel: string;
    anonymousToggle: string;
    submitBtn: string;
    submitting: string;
    successTitle: string;
    copySummary: string;
    copied: string;
    openOfficialChannel: string;
    referralDisclaimer: string;
  };
  accessibility: {
    largeText: string;
    highContrast: string;
  };
  common: {
    demoBadge: string;
    verifiedBadge: string;
    estimatedBadge: string;
    reviewRequired: string;
    loading: string;
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  en: {
    appName: 'CivicCare AI',
    tagline:
      'An AI agent that transforms ordinary citizens from passive observers into active contributors to smarter, safer and cleaner communities.',
    nav: {
      home: 'Home',
      report: 'Report Issue',
      assistant: 'AI Assistant',
      myReports: 'My Reports',
      dashboard: 'Impact Dashboard',
      admin: 'Admin',
      transparency: 'Transparency',
    },
    hero: {
      headline: 'Your City. Your Voice. Your Impact.',
      subheadline:
        'Report civic problems in your language. Let AI identify, prioritize and guide your report to the right service.',
      ctaReport: 'Report an Issue',
      ctaImpact: 'Explore Community Impact',
      ctaAssistant: 'Talk to CivicCare AI',
      dubaiBadge: 'Configured for Dubai, UAE · Open-Source Civic Intelligence',
    },
    capabilities: {
      title: 'Five Differentiating Capabilities',
      multilingualTitle: 'Multilingual AI & Voice',
      multilingualDesc: 'Native support for English, Arabic, Hindi, Urdu, Malayalam, and Filipino with RTL and voice input.',
      visionTitle: 'Explainable Computer Vision',
      visionDesc: 'Detects 10 civic categories with visible evidence, confidence scores, and honest AI limitations.',
      priorityTitle: 'Transparent Prioritization',
      visionDesc2: '',
      priorityDesc: 'Configurable 35/25/20/10/10 scoring with duplicate detection and human review for critical cases.',
      routingTitle: 'Smart Authority Routing',
      routingDesc: 'Verified Dubai Municipality (800900), RTA (8009090), DEWA (991), and Dubai Police referral guidance.',
      impactTitle: 'Community Impact Analytics',
      impactDesc: 'Live OpenStreetMap heatmaps and clear separation between verified outcomes, estimates, and demo data.',
    } as TranslationDictionary['capabilities'],
    reportFlow: {
      step1Title: 'Step 1: Identify the Problem',
      step2Title: 'Step 2: AI Analysis & Review',
      step3Title: 'Step 3: Location & Submission',
      uploadPhoto: 'Upload Photograph (JPG, PNG, WEBP · Max 8 MB)',
      photoHint: 'Optional but recommended. Never upload faces, IDs, or private license plates.',
      descriptionLabel: 'Describe the civic issue',
      descriptionPlaceholder: 'Describe what you see, where it is, and any immediate safety concern...',
      voiceStart: 'Speak Description',
      voiceStop: 'Stop Recording',
      voiceUnavailable: 'Voice recognition is unavailable in this browser. Please type your description.',
      analyzeBtn: 'Analyze with CivicCare AI',
      analyzing: 'Running AI Vision & Classification...',
      confidenceLabel: 'AI Confidence',
      severityLabel: 'Estimated Severity',
      categoryLabel: 'Detected Category',
      manualCorrection: 'Correct Category or Severity Manually',
      duplicateWarning: 'Possible Similar Reports Nearby',
      supportExisting: 'Support Existing Report (+1)',
      selectLocation: 'Select Location on Dubai Map',
      useMyLocation: 'Use My Current Location (Permission Required)',
      areaLabel: 'Dubai Area / District',
      anonymousToggle: 'Submit anonymously (do not store personal identity)',
      submitBtn: 'Submit CivicCare Report',
      submitting: 'Creating CivicCare Record...',
      successTitle: 'CivicCare Report Created',
      copySummary: 'Copy Report Summary',
      copied: 'Copied!',
      openOfficialChannel: 'Open Official Authority Channel',
      referralDisclaimer:
        'Important: This is a CivicCare AI tracking record and referral recommendation, NOT an automatic government submission.',
    },
    accessibility: {
      largeText: 'Large Text',
      highContrast: 'High Contrast',
    },
    common: {
      demoBadge: 'DEMO DATA',
      verifiedBadge: 'Verified Outcome',
      estimatedBadge: 'Estimated Benefit',
      reviewRequired: 'Human Review Recommended',
      loading: 'Loading...',
    },
  },
  ar: {
    appName: 'CivicCare AI',
    tagline:
      'وكيل ذكاء اصطناعي يحوّل المواطنين من مراقبين إلى مساهمين فاعلين في بناء مجتمعات أكثر ذكاءً وأماناً ونظافة.',
    nav: {
      home: 'الرئيسية',
      report: 'إبلاغ عن مشكلة',
      assistant: 'المساعد الذكي',
      myReports: 'بلاغاتي',
      dashboard: 'لوحة الأثر',
      admin: 'الإدارة',
      transparency: 'الشفافية',
    },
    hero: {
      headline: 'مدينتك. صوتك. أثرك.',
      subheadline:
        'أبلغ عن المشكلات المدنية بلغتك. دع الذكاء الاصطناعي يحددها ويرتب أولوياتها ويوجهك للجهة المختصة.',
      ctaReport: 'أبلغ عن مشكلة',
      ctaImpact: 'استكشف الأثر المجتمعي',
      ctaAssistant: 'تحدث مع CivicCare AI',
      dubaiBadge: 'مهيأ لمدينة دبي، الإمارات · ذكاء مدني مفتوح المصدر',
    },
    capabilities: {
      title: 'خمس قدرات متميزة',
      multilingualTitle: 'ذكاء اصطناعي متعدد اللغات والصوت',
      multilingualDesc: 'دعم كامل للعربية والإنجليزية والهندية والأردية والمالايالامية والفلبينية مع الإدخال الصوتي.',
      visionTitle: 'رؤية حاسوبية قابلة للتفسير',
      visionDesc: 'تصنيف 10 فئات مدنية مع الأدلة المرئية ونسبة الثقة وحدود الذكاء الاصطناعي بوضوح.',
      priorityTitle: 'ترتيب أولويات شفاف',
      priorityDesc: 'معادلة قابلة للتخصيص مع كشف التكرار ومراجعة بشرية للحالات الحرجة.',
      routingTitle: 'توجيه ذكي للجهات الرسمية',
      routingDesc: 'إرشادات موثقة لبلدية دبي (800900) وهيئة الطرق (8009090) وديوا (991) وشرطة دبي.',
      impactTitle: 'لوحة الأثر المجتمعي',
      impactDesc: 'خرائط تفاعلية وفصل واضح بين النتائج الموثقة والتقديرات وبيانات العرض.',
    },
    reportFlow: {
      step1Title: 'الخطوة 1: تحديد المشكلة',
      step2Title: 'الخطوة 2: تحليل الذكاء الاصطناعي والمراجعة',
      step3Title: 'الخطوة 3: الموقع والإرسال',
      uploadPhoto: 'رفع صورة (JPG, PNG, WEBP · بحد أقصى 8 ميجابايت)',
      photoHint: 'اختياري لكنه موصى به. يرجى عدم تصوير الوجوه أو لوحات المركبات الخاصة.',
      descriptionLabel: 'صف المشكلة المدنية',
      descriptionPlaceholder: 'صف ما تراه، وموقعه، وأي خطر مباشر على السلامة...',
      voiceStart: 'تسجيل الوصف صوتياً',
      voiceStop: 'إيقاف التسجيل',
      voiceUnavailable: 'التعرف الصوتي غير متاح في هذا المتصفح. يرجى كتابة الوصف.',
      analyzeBtn: 'تحليل عبر CivicCare AI',
      analyzing: 'جارٍ تشغيل الرؤية الحاسوبية والتصنيف...',
      confidenceLabel: 'ثقة الذكاء الاصطناعي',
      severityLabel: 'الخطورة المقدرة',
      categoryLabel: 'الفئة المكتشفة',
      manualCorrection: 'تعديل الفئة أو الخطورة يدوياً',
      duplicateWarning: 'بلاغات مشابهة محتملة قريبة',
      supportExisting: 'دعم البلاغ الحالي (+1)',
      selectLocation: 'حدد الموقع على خريطة دبي',
      useMyLocation: 'استخدام موقعي الحالي (يتطلب إذناً)',
      areaLabel: 'المنطقة / الحي في دبي',
      anonymousToggle: 'إرسال بشكل مجهول (دون حفظ الهوية الشخصية)',
      submitBtn: 'إرسال بلاغ CivicCare',
      submitting: 'جارٍ إنشاء سجل CivicCare...',
      successTitle: 'تم إنشاء بلاغ CivicCare',
      copySummary: 'نسخ ملخص البلاغ',
      copied: 'تم النسخ!',
      openOfficialChannel: 'فتح القناة الرسمية للجهة',
      referralDisclaimer:
        'مهم: هذا سجل متابعة وتوصية توجيه من CivicCare AI وليس تقديماً حكومياً تلقائياً.',
    },
    accessibility: {
      largeText: 'نص كبير',
      highContrast: 'تباين عالٍ',
    },
    common: {
      demoBadge: 'بيانات عرض',
      verifiedBadge: 'نتيجة موثقة',
      estimatedBadge: 'أثر مقدر',
      reviewRequired: 'مراجعة بشرية موصى بها',
      loading: 'جارٍ التحميل...',
    },
  },
  hi: {
    appName: 'CivicCare AI',
    tagline:
      'एक AI एजेंट जो आम नागरिकों को निष्क्रिय दर्शक से स्मार्ट, सुरक्षित और स्वच्छ समुदायों के सक्रिय योगदानकर्ता में बदलता है।',
    nav: {
      home: 'होम',
      report: 'समस्या दर्ज करें',
      assistant: 'AI सहायक',
      myReports: 'मेरी रिपोर्ट',
      dashboard: 'प्रभाव डैशबोर्ड',
      admin: 'एडमिन',
      transparency: 'पारदर्शिता',
    },
    hero: {
      headline: 'आपका शहर. आपकी आवाज़. आपका प्रभाव.',
      subheadline:
        'अपनी भाषा में नागरिक समस्याओं की रिपोर्ट करें। AI को समस्या पहचानने, प्राथमिकता तय करने और सही सेवा तक मार्गदर्शन करने दें।',
      ctaReport: 'समस्या की रिपोर्ट करें',
      ctaImpact: 'सामुदायिक प्रभाव देखें',
      ctaAssistant: 'CivicCare AI से बात करें',
      dubaiBadge: 'दुबई, UAE के लिए कॉन्फ़िगर · ओपन-सोर्स सिविक इंटेलिजेंस',
    },
    capabilities: {
      title: 'पाँच विशिष्ट क्षमताएँ',
      multilingualTitle: 'बहुभाषी AI और वॉइस',
      multilingualDesc: 'अंग्रेज़ी, अरबी, हिंदी, उर्दू, मलयालम और फ़िलिपिनो के लिए वॉइस इनपुट और RTL समर्थन।',
      visionTitle: 'व्याख्यात्मक कंप्यूटर विज़न',
      visionDesc: 'दृश्य साक्ष्य, कॉन्फिडेंस स्कोर और स्पष्ट AI सीमाओं के साथ 10 श्रेणियों की पहचान।',
      priorityTitle: 'पारदर्शी प्राथमिकता निर्धारण',
      priorityDesc: 'डुप्लिकेट पहचान और गंभीर मामलों के लिए मानव समीक्षा के साथ 35/25/20/10/10 स्कोरिंग।',
      routingTitle: 'स्मार्ट सेवा रूटिंग',
      routingDesc: 'दुबई नगर पालिका (800900), RTA (8009090), DEWA (991) और दुबई पुलिस के सत्यापित संपर्क।',
      impactTitle: 'सामुदायिक प्रभाव डैशबोर्ड',
      impactDesc: 'इंटरैक्टिव मानचित्र और सत्यापित परिणामों व डेमो डेटा का स्पष्ट अंतर।',
    },
    reportFlow: {
      step1Title: 'चरण 1: समस्या की पहचान करें',
      step2Title: 'चरण 2: AI विश्लेषण और समीक्षा',
      step3Title: 'चरण 3: स्थान और सबमिशन',
      uploadPhoto: 'फ़ोटो अपलोड करें (JPG, PNG, WEBP · अधिकतम 8 MB)',
      photoHint: 'वैकल्पिक लेकिन अनुशंसित। कृपया चेहरे या निजी नंबर प्लेट अपलोड न करें।',
      descriptionLabel: 'नागरिक समस्या का वर्णन करें',
      descriptionPlaceholder: 'बताएं कि आप क्या देख रहे हैं, यह कहाँ है और क्या सुरक्षा जोखिम है...',
      voiceStart: 'बोलकर लिखें',
      voiceStop: 'रिकॉर्डिंग रोकें',
      voiceUnavailable: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया टाइप करें।',
      analyzeBtn: 'CivicCare AI से विश्लेषण करें',
      analyzing: 'AI विज़न और वर्गीकरण चल रहा है...',
      confidenceLabel: 'AI विश्वास स्तर',
      severityLabel: 'अनुमानित गंभीरता',
      categoryLabel: 'पहचानी गई श्रेणी',
      manualCorrection: 'श्रेणी या गंभीरता मैन्युअल रूप से सुधारें',
      duplicateWarning: 'आस-पास संभावित समान रिपोर्ट',
      supportExisting: 'मौजूदा रिपोर्ट का समर्थन करें (+1)',
      selectLocation: 'दुबई मानचित्र पर स्थान चुनें',
      useMyLocation: 'मेरा वर्तमान स्थान उपयोग करें',
      areaLabel: 'दुबई क्षेत्र / इलाका',
      anonymousToggle: 'गुमनाम रूप से सबमिट करें',
      submitBtn: 'CivicCare रिपोर्ट सबमिट करें',
      submitting: 'रिपोर्ट बनाई जा रही है...',
      successTitle: 'CivicCare रिपोर्ट बन गई',
      copySummary: 'रिपोर्ट सारांश कॉपी करें',
      copied: 'कॉपी हो गया!',
      openOfficialChannel: 'आधिकारिक चैनल खोलें',
      referralDisclaimer:
        'महत्वपूर्ण: यह केवल CivicCare AI ट्रैकिंग और मार्गदर्शन रिकॉर्ड है, स्वचालित सरकारी सबमिशन नहीं।',
    },
    accessibility: {
      largeText: 'बड़ा टेक्स्ट',
      highContrast: 'उच्च कंट्रास्ट',
    },
    common: {
      demoBadge: 'डेमो डेटा',
      verifiedBadge: 'सत्यापित परिणाम',
      estimatedBadge: 'अनुमानित लाभ',
      reviewRequired: 'मानव समीक्षा अनुशंसित',
      loading: 'लोड हो रहा है...',
    },
  },
  ur: {
    appName: 'CivicCare AI',
    tagline:
      'ایک AI ایجنٹ جو عام شہریوں کو خاموش مبصر سے زیادہ اسمارٹ، محفوظ اور صاف کمیونٹیز کے فعال شراکت دار میں بدلتا ہے۔',
    nav: {
      home: 'ہوم',
      report: 'مسئلہ رپورٹ کریں',
      assistant: 'AI اسسٹنٹ',
      myReports: 'میری رپورٹس',
      dashboard: 'اثرات ڈیش بورڈ',
      admin: 'ایڈمن',
      transparency: 'شفافیت',
    },
    hero: {
      headline: 'آپ کا شہر۔ آپ کی آواز۔ آپ کا اثر۔',
      subheadline:
        'اپنی زبان میں شہری مسائل رپورٹ کریں۔ AI کو مسئلے کی شناخت، ترجیح اور درست ادارے تک رہنمائی کرنے دیں۔',
      ctaReport: 'مسئلہ رپورٹ کریں',
      ctaImpact: 'کمیونٹی اثر دیکھیں',
      ctaAssistant: 'CivicCare AI سے بات کریں',
      dubaiBadge: 'دبئی، متحدہ عرب امارات کے لیے تیار · اوپن سورس شہری ذہانت',
    },
    capabilities: {
      title: 'پانچ نمایاں خصوصیات',
      multilingualTitle: 'کثیر لسانی AI اور آواز',
      multilingualDesc: 'انگریزی، عربی، ہندی، اردو، ملیالم اور فلپائنی زبانوں میں RTL اور وائس سپورٹ۔',
      visionTitle: 'قابلِ وضاحت کمپیوٹر وژن',
      visionDesc: 'واضح شواہد، اعتماد کے اسکور اور AI حدود کے ساتھ 10 شہری زمروں کی شناخت۔',
      priorityTitle: 'شفاف ترجیحی اسکورنگ',
      priorityDesc: 'ڈپلیکیٹ شناخت اور نازک کیسز کے لیے انسانی جائزے کے ساتھ 35/25/20/10/10 نظام۔',
      routingTitle: 'اسمارٹ سروس روٹنگ',
      routingDesc: 'دبئی میونسپلٹی (800900)، RTA (8009090)، DEWA (991) اور دبئی پولیس کے مصدقہ روابط۔',
      impactTitle: 'کمیونٹی امپیکٹ ڈیش بورڈ',
      impactDesc: 'انٹرایکٹو نقشہ اور تصدیق شدہ نتائج بمقابلہ ڈیمو ڈیٹا کی واضح تفریق۔',
    },
    reportFlow: {
      step1Title: 'مرحلہ 1: مسئلے کی شناخت کریں',
      step2Title: 'مرحلہ 2: AI تجزیہ اور جائزہ',
      step3Title: 'مرحلہ 3: مقام اور جمع کرانا',
      uploadPhoto: 'تصویر اپ لوڈ کریں (JPG, PNG, WEBP · زیادہ سے زیادہ 8 MB)',
      photoHint: 'اختیاری مگر مفید۔ براہِ کرم چہروں یا نجی نمبر پلیٹس کی تصویر نہ بھیجیں۔',
      descriptionLabel: 'شہری مسئلہ بیان کریں',
      descriptionPlaceholder: 'بیان کریں کہ آپ کیا دیکھ رہے ہیں، یہ کہاں ہے اور کیا حفاظتی خطرہ ہے...',
      voiceStart: 'بول کر بیان کریں',
      voiceStop: 'ریکارڈنگ بند کریں',
      voiceUnavailable: 'اس براؤزر میں وائس ان پٹ دستیاب نہیں ہے۔ براہِ کرم ٹائپ کریں۔',
      analyzeBtn: 'CivicCare AI سے تجزیہ کریں',
      analyzing: 'AI وژن اور درجہ بندی جاری ہے...',
      confidenceLabel: 'AI اعتماد',
      severityLabel: 'اندازہ شدہ شدت',
      categoryLabel: 'شناخت شدہ زمرہ',
      manualCorrection: 'زمرہ یا شدت دستی طور پر درست کریں',
      duplicateWarning: 'قریب ممکنہ ملتی جلتی رپورٹس',
      supportExisting: 'موجودہ رپورٹ کی تائید کریں (+1)',
      selectLocation: 'دبئی کے نقشے پر مقام منتخب کریں',
      useMyLocation: 'میرا موجودہ مقام استعمال کریں',
      areaLabel: 'دبئی علاقہ',
      anonymousToggle: 'گمنام طور پر جمع کرائیں',
      submitBtn: 'CivicCare رپورٹ جمع کرائیں',
      submitting: 'رپورٹ تیار ہو رہی ہے...',
      successTitle: 'CivicCare رپورٹ بن گئی',
      copySummary: 'رپورٹ کا خلاصہ کاپی کریں',
      copied: 'کاپی ہو گیا!',
      openOfficialChannel: 'سرکاری چینل کھولیں',
      referralDisclaimer:
        'اہم: یہ CivicCare AI ٹریکنگ اور رہنمائی کا ریکارڈ ہے، خودکار سرکاری درخواست نہیں۔',
    },
    accessibility: {
      largeText: 'بڑا متن',
      highContrast: 'ہائی کنٹراسٹ',
    },
    common: {
      demoBadge: 'ڈیمو ڈیٹا',
      verifiedBadge: 'تصدیق شدہ نتیجہ',
      estimatedBadge: 'تخمینی فائدہ',
      reviewRequired: 'انسانی جائزہ تجویز کردہ',
      loading: 'لوڈ ہو رہا ہے...',
    },
  },
  ml: {
    appName: 'CivicCare AI',
    tagline:
      'സാധാരണ പൗരന്മാരെ നിഷ്ക്രിയ നിരീക്ഷകരിൽ നിന്ന് മികച്ചതും സുരക്ഷിതവും വൃത്തിയുള്ളതുമായ സമൂഹങ്ങളുടെ സജീവ പങ്കാളികളാക്കുന്ന ഒരു AI ഏജന്റ്.',
    nav: {
      home: 'ഹോം',
      report: 'പരാതി നൽകുക',
      assistant: 'AI സഹായി',
      myReports: 'എന്റെ റിപ്പോർട്ടുകൾ',
      dashboard: 'ഇംപാക്ട് ഡാഷ്ബോർഡ്',
      admin: 'അഡ്മിൻ',
      transparency: 'സുതാര്യത',
    },
    hero: {
      headline: 'നിങ്ങളുടെ നഗരം. നിങ്ങളുടെ ശബ്ദം. നിങ്ങളുടെ സ്വാധീനം.',
      subheadline:
        'നിങ്ങളുടെ ഭാഷയിൽ പൗരപ്രശ്നങ്ങൾ റിപ്പോർട്ട് ചെയ്യുക. AI അവ തിരിച്ചറിഞ്ഞ് മുൻഗണന നൽകി ശരിയായ സേവനത്തിലേക്ക് നയിക്കട്ടെ.',
      ctaReport: 'പ്രശ്നം റിപ്പോർട്ട് ചെയ്യുക',
      ctaImpact: 'കമ്മ്യൂണിറ്റി ഇംപാക്ട് കാണുക',
      ctaAssistant: 'CivicCare AI-യുമായി സംസാരിക്കുക',
      dubaiBadge: 'ദുബായ്, UAE-യ്‌ക്കായി സജ്ജീകരിച്ചത് · ഓപ്പൺ സോഴ്‌സ് സിവിക് ഇന്റലിജൻസ്',
    },
    capabilities: {
      title: 'അഞ്ച് സവിശേഷതകൾ',
      multilingualTitle: 'ബഹുഭാഷാ AI & വോയിസ്',
      multilingualDesc: 'ഇംഗ്ലീഷ്, അറബിക്, ഹിന്ദി, ഉറുദു, മലയാളം, ഫിലിപ്പിനോ പിന്തുണയും വോയിസ് ഇൻപുട്ടും.',
      visionTitle: 'വ്യക്തമായ കമ്പ്യൂട്ടർ വിഷൻ',
      visionDesc: 'തെളിവുകളും കോൺഫിഡൻസ് സ്‌കോറും AI പരിമിതികളും സഹിതം 10 വിഭാഗങ്ങൾ തിരിച്ചറിയുന്നു.',
      priorityTitle: 'സുതാര്യമായ മുൻഗണന',
      priorityDesc: 'ഡ്യൂപ്ലിക്കേറ്റ് പരിശോധനയും ഗുരുതര കേസുകളിൽ മനുഷ്യ അവലോകനവും.',
      routingTitle: 'സ്മാർട്ട് അതോറിറ്റി റൂട്ടിംഗ്',
      routingDesc: 'ദുബായ് മുനിസിപ്പാലിറ്റി (800900), RTA (8009090), DEWA (991), ദുബായ് പോലീസ് മാർഗ്ഗനിർദ്ദേശം.',
      impactTitle: 'കമ്മ്യൂണിറ്റി ഇംപാക്ട് ഡാഷ്ബോർഡ്',
      impactDesc: 'തത്സമയ മാപ്പുകളും പരിശോധിച്ച ഫലങ്ങളും ഡെമോ ഡാറ്റയും തമ്മിലുള്ള വ്യക്തമായ വേർതിരിവ്.',
    },
    reportFlow: {
      step1Title: 'ഘട്ടം 1: പ്രശ്നം തിരിച്ചറിയുക',
      step2Title: 'ഘട്ടം 2: AI വിശകലനവും അവലോകനവും',
      step3Title: 'ഘട്ടം 3: സ്ഥലവും സമർപ്പണവും',
      uploadPhoto: 'ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക (JPG, PNG, WEBP · പരമാവധി 8 MB)',
      photoHint: 'ഐച്ഛികം. ദയവായി മുഖങ്ങളോ സ്വകാര്യ നമ്പർ പ്ലേറ്റുകളോ അപ്‌ലോഡ് ചെയ്യരുത്.',
      descriptionLabel: 'പ്രശ്നം വിവരിക്കുക',
      descriptionPlaceholder: 'നിങ്ങൾ കാണുന്നതും സ്ഥലവും സുരക്ഷാ ആശങ്കകളും വിവരിക്കുക...',
      voiceStart: 'ശബ്ദത്തിലൂടെ വിവരിക്കുക',
      voiceStop: 'റെക്കോർഡിംഗ് നിർത്തുക',
      voiceUnavailable: 'ഈ ബ്രൗസറിൽ വോയിസ് ലഭ്യമല്ല. ദയവായി ടൈപ്പ് ചെയ്യുക.',
      analyzeBtn: 'CivicCare AI ഉപയോഗിച്ച് വിശകലനം ചെയ്യുക',
      analyzing: 'AI വിശകലനം നടക്കുന്നു...',
      confidenceLabel: 'AI വിശ്വാസ്യത',
      severityLabel: 'തീവ്രത',
      categoryLabel: 'കണ്ടെത്തിയ വിഭാഗം',
      manualCorrection: 'വിഭാഗം അല്ലെങ്കിൽ തീവ്രത തിരുത്തുക',
      duplicateWarning: 'സമീപത്ത് സമാന റിപ്പോർട്ടുകൾ',
      supportExisting: 'നിലവിലുള്ള റിപ്പോർട്ടിനെ പിന്തുണയ്ക്കുക (+1)',
      selectLocation: 'മാപ്പിൽ സ്ഥലം തിരഞ്ഞെടുക്കുക',
      useMyLocation: 'എന്റെ നിലവിലെ സ്ഥലം ഉപയോഗിക്കുക',
      areaLabel: 'ദുബായ് പ്രദേശം',
      anonymousToggle: 'അജ്ഞാതമായി സമർപ്പിക്കുക',
      submitBtn: 'CivicCare റിപ്പോർട്ട് സമർപ്പിക്കുക',
      submitting: 'റിപ്പോർട്ട് തയ്യാറാക്കുന്നു...',
      successTitle: 'CivicCare റിപ്പോർട്ട് സൃഷ്ടിച്ചു',
      copySummary: 'സംഗ്രഹം പകർത്തുക',
      copied: 'പകർത്തി!',
      openOfficialChannel: 'ഔദ്യോഗിക ചാനൽ തുറക്കുക',
      referralDisclaimer:
        'പ്രധാനം: ഇത് CivicCare AI ട്രാക്കിംഗ് രേഖയാണ്, സ്വയമേവയുള്ള സർക്കാർ സമർപ്പണമല്ല.',
    },
    accessibility: {
      largeText: 'വലിയ അക്ഷരങ്ങൾ',
      highContrast: 'ഹൈ കോൺട്രാസ്റ്റ്',
    },
    common: {
      demoBadge: 'ഡെമോ ഡാറ്റ',
      verifiedBadge: 'സ്ഥിരീകരിച്ച ഫലം',
      estimatedBadge: 'കണക്കാക്കിയ നേട്ടം',
      reviewRequired: 'മനുഷ്യ അവലോകനം ശുപാർശ ചെയ്യുന്നു',
      loading: 'ലോഡ് ചെയ്യുന്നു...',
    },
  },
  fil: {
    appName: 'CivicCare AI',
    tagline:
      'Isang AI agent na ginagawang aktibong katuwang ang mga mamamayan tungo sa mas matalino, mas ligtas, at mas malinis na komunidad.',
    nav: {
      home: 'Home',
      report: 'Mag-ulat',
      assistant: 'AI Assistant',
      myReports: 'Mga Ulat Ko',
      dashboard: 'Impact Dashboard',
      admin: 'Admin',
      transparency: 'Transparency',
    },
    hero: {
      headline: 'Iyong Lungsod. Iyong Boses. Iyong Epekto.',
      subheadline:
        'Mag-ulat ng mga problemang sibiko sa iyong wika. Hayaan ang AI na tukuyin, unahin, at gabayan ang ulat mo sa tamang ahensya.',
      ctaReport: 'Mag-ulat ng Isyu',
      ctaImpact: 'Tuklasin ang Epekto',
      ctaAssistant: 'Kausapin ang CivicCare AI',
      dubaiBadge: 'Naka-configure para sa Dubai, UAE · Open-Source Civic Intelligence',
    },
    capabilities: {
      title: 'Limang Natatanging Kakayahan',
      multilingualTitle: 'Multilingual AI at Boses',
      multilingualDesc: 'Suporta para sa English, Arabic, Hindi, Urdu, Malayalam, at Filipino na may voice input.',
      visionTitle: 'Naipapaliwanag na Computer Vision',
      visionDesc: 'Nakikilala ang 10 kategorya na may ebidensya, confidence score, at malinaw na limitasyon.',
      priorityTitle: 'Malinaw na Prioritization',
      priorityDesc: '35/25/20/10/10 scoring na may duplicate detection at human review para sa kritikal na kaso.',
      routingTitle: 'Smart Authority Routing',
      routingDesc: 'Beripikadong gabay sa Dubai Municipality (800900), RTA (8009090), DEWA (991), at Dubai Police.',
      impactTitle: 'Community Impact Dashboard',
      impactDesc: 'Interactive map at malinaw na pagkakaiba ng verified outcomes, estimates, at demo data.',
    },
    reportFlow: {
      step1Title: 'Hakbang 1: Tukuyin ang Problema',
      step2Title: 'Hakbang 2: Pagsusuri ng AI',
      step3Title: 'Hakbang 3: Lokasyon at Pagsusumite',
      uploadPhoto: 'Mag-upload ng Larawan (JPG, PNG, WEBP · Max 8 MB)',
      photoHint: 'Opsyonal ngunit inirerekomenda. Huwag mag-upload ng mukha o pribadong plaka.',
      descriptionLabel: 'Ilarawan ang problema',
      descriptionPlaceholder: 'Ilarawan ang nakikita mo, saan ito, at anumang panganib sa kaligtasan...',
      voiceStart: 'Magsalita',
      voiceStop: 'Ihinto ang Pag-record',
      voiceUnavailable: 'Hindi available ang voice recognition sa browser na ito. Mangyaring mag-type.',
      analyzeBtn: 'Suriin gamit ang CivicCare AI',
      analyzing: 'Sinusuri ng AI Vision...',
      confidenceLabel: 'Kumpiyansa ng AI',
      severityLabel: 'Tinatayang Lala',
      categoryLabel: 'Natukoy na Kategorya',
      manualCorrection: 'Itama ang Kategorya o Lala',
      duplicateWarning: 'Mga Katulad na Ulat sa Malapit',
      supportExisting: 'Suportahan ang Ulat (+1)',
      selectLocation: 'Piliin ang Lokasyon sa Mapa ng Dubai',
      useMyLocation: 'Gamitin ang Aking Lokasyon',
      areaLabel: 'Lugar sa Dubai',
      anonymousToggle: 'Isumite nang anonymous',
      submitBtn: 'Isumite ang CivicCare Ulat',
      submitting: 'Ginagawa ang Ulat...',
      successTitle: 'Nagawa na ang CivicCare Ulat',
      copySummary: 'Kopyahin ang Buod',
      copied: 'Nakopya!',
      openOfficialChannel: 'Buksan ang Opisyal na Channel',
      referralDisclaimer:
        'Mahalaga: Ito ay CivicCare AI tracking record at gabay lamang, HINDI awtomatikong government submission.',
    },
    accessibility: {
      largeText: 'Malaking Teksto',
      highContrast: 'High Contrast',
    },
    common: {
      demoBadge: 'DEMO DATA',
      verifiedBadge: 'Beripikadong Resulta',
      estimatedBadge: 'Tinatayang Benepisyo',
      reviewRequired: 'Inirerekomenda ang Human Review',
      loading: 'Naglo-load...',
    },
  },
};
