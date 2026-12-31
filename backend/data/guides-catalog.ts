import type { SupportedLocale } from "@frontend/lib/config/brand";

export interface GuideStage {
  id: string;
  title: Record<SupportedLocale, string>;
  summary: Record<SupportedLocale, string>;
  checklist: Record<SupportedLocale, string[]>;
}

export interface CropGuide {
  slug: string;
  name: Record<SupportedLocale, string>;
  season: Record<SupportedLocale, string>;
  overview: Record<SupportedLocale, string>;
  sourceName: string;
  sourceUrl: string;
  lastReviewed: string;
  stages: GuideStage[];
}

export const CROP_GUIDES: CropGuide[] = [
  {
    slug: "onion",
    name: { en: "Onion", hi: "प्याज़", mr: "कांदा" },
    season: {
      en: "Kharif / Late Kharif / Rabi",
      hi: "खरीफ / देर खरीफ / रबी",
      mr: "खरीप / रांगडा / रब्बी",
    },
    overview: {
      en: "Practical field stages for healthy bulb growth, drainage management, and safe post-harvest curing.",
      hi: "स्वस्थ कंद विकास, जल निकासी और कटाई के बाद सुरक्षित सुखाने के व्यावहारिक चरण।",
      mr: "निरोगी कांदा वाढ, पाण्याचा निचरा आणि काढणीनंतर सुरक्षित साठवणुकीचे टप्पे.",
    },
    sourceName: "ICAR — Directorate of Onion & Garlic Research",
    sourceUrl: "https://dogr.icar.gov.in/",
    lastReviewed: "2026-12-29",
    stages: [
      {
        id: "soil",
        title: { en: "Soil & bed preparation", hi: "मिट्टी और क्यारी तैयारी", mr: "जमीन व गादीवाफा तयारी" },
        summary: {
          en: "Well-drained loamy soil helps prevent bulb rot. Prepare raised beds before transplanting.",
          hi: "अच्छी जल निकासी वाली दोमट मिट्टी कंद सड़न रोकने में मदद करती है।",
          mr: "चांगला निचरा होणारी जमीन कांदा सड टाळण्यास मदत करते.",
        },
        checklist: {
          en: ["Test soil pH and organic matter", "Level field and clear drainage channels"],
          hi: ["मिट्टी की जाँच कराएँ", "खेत समतल करें और जल निकासी नालियाँ बनाएँ"],
          mr: ["माती परीक्षण करा", "शेत सपाट करून निचऱ्याची व्यवस्था करा"],
        },
      },
      {
        id: "water",
        title: { en: "Irrigation & regular inspection", hi: "सिंचाई और नियमित निरीक्षण", mr: "पाणी व्यवस्थापन व पाहणी" },
        summary: {
          en: "Give light, regular irrigation and avoid standing water. Check leaf tips weekly for early stress signs.",
          hi: "हल्की व नियमित सिंचाई करें और पानी जमा न होने दें।",
          mr: "हलके व नियमित पाणी द्या; पाणी साचू देऊ नका.",
        },
        checklist: {
          en: ["Prefer drip or shallow furrow irrigation", "Pause watering as necks begin to fall"],
          hi: ["ड्रिप या हल्की सिंचाई अपनाएँ", "पत्ते झुकने पर सिंचाई रोकें"],
          mr: ["ठिबक सिंचनाला प्राधान्य द्या", "मान पडायला लागल्यावर पाणी बंद करा"],
        },
      },
      {
        id: "harvest",
        title: { en: "Harvest & curing", hi: "कटाई और सुखाई (क्योरिंग)", mr: "काढणी व सुकवणे" },
        summary: {
          en: "Harvest when tops fall naturally, then cure bulbs in shade with good airflow before bagging.",
          hi: "पत्ते प्राकृतिक रूप से गिरने पर कटाई करें और छायादार हवादार स्थान पर सुखाएँ।",
          mr: "पाते नैसर्गिकरित्या पडल्यावर काढणी करा आणि सावलीत हवाशीर जागी सुकवा.",
        },
        checklist: {
          en: ["Sort damaged bulbs separately", "Store in dry ventilated chawl or mesh bags"],
          hi: ["खराब कंद अलग करें", "सूखे व हवादार स्थान पर रखें"],
          mr: ["खराब कांदे वेगळे करा", "कोरड्या व हवाशीर चाळीत साठवा"],
        },
      },
    ],
  },
  {
    slug: "wheat",
    name: { en: "Wheat", hi: "गेहूँ", mr: "गहू" },
    season: { en: "Rabi (Winter)", hi: "रबी (सर्दियों की फसल)", mr: "रब्बी (हिवाळी पीक)" },
    overview: {
      en: "Key stages for timely sowing, moisture care during crown root and grain filling, and clean storage.",
      hi: "समय पर बुवाई, दाना भराव के दौरान नमी प्रबंधन और सुरक्षित भंडारण के मुख्य चरण।",
      mr: "वेळेवर पेरणी, दाणे भरताना ओलावा व्यवस्थापन आणि सुरक्षित साठवणुकीचे टप्पे.",
    },
    sourceName: "ICAR — Indian Institute of Wheat and Barley Research",
    sourceUrl: "https://iiwbr.icar.gov.in/",
    lastReviewed: "2026-12-29",
    stages: [
      {
        id: "sow",
        title: { en: "Seed & timely sowing", hi: "बीज और समय पर बुवाई", mr: "बियाणे व वेळेवर पेरणी" },
        summary: {
          en: "Use certified region-suited varieties and sow in cool soil moisture for even germination.",
          hi: "प्रमाणित क्षेत्रीय किस्म का चयन करें और उपयुक्त नमी में बुवाई करें।",
          mr: "प्रमाणित व स्थानिक हवामानास योग्य वाण निवडा.",
        },
        checklist: {
          en: ["Select certified seed suited to your district", "Maintain uniform row spacing"],
          hi: ["जिले के लिए उपयुक्त प्रमाणित बीज लें", "कतार की दूरी समान रखें"],
          mr: ["जिल्ह्यासाठी योग्य प्रमाणित बियाणे घ्या", "ओळींमधील अंतर एकसमान ठेवा"],
        },
      },
      {
        id: "care",
        title: { en: "Moisture & weed monitoring", hi: "सिंचाई और खरपतवार देखभाल", mr: "पाणी व तण व्यवस्थापन" },
        summary: {
          en: "Watch critical irrigation stages (crown root, tillering, flowering) and control weeds early.",
          hi: "मुख्य सिंचाई अवस्थाओं पर ध्यान दें और खरपतवार समय पर हटाएँ।",
          mr: "महत्त्वाच्या वाढीच्या टप्प्यांवर पाणी द्या व तण वेळेवर काढा.",
        },
        checklist: {
          en: ["Check soil moisture before irrigation", "Consult KVK if unusual yellowing appears"],
          hi: ["सिंचाई से पहले नमी जाँचें", "असामान्य पीलापन दिखे तो KVK से सलाह लें"],
          mr: ["पाण्यापूर्वी जमिनीतील ओलावा तपासा", "पिवळेपणा दिसल्यास कृषी विज्ञान केंद्राशी संपर्क साधा"],
        },
      },
      {
        id: "harvest",
        title: { en: "Harvest & dry storage", hi: "कटाई और सूखा भंडारण", mr: "कापणी व कोरडी साठवणूक" },
        summary: {
          en: "Harvest when grains are firm and golden. Dry properly before sealing in clean bags.",
          hi: "दाने सख्त और सुनहरे होने पर कटाई करें और अच्छी तरह सुखाकर भरें।",
          mr: "दाणे घट्ट व सोनेरी झाल्यावर कापणी करून चांगले वाळवून साठवा.",
        },
        checklist: {
          en: ["Avoid harvesting during wet weather", "Keep bags off damp floors"],
          hi: ["गीले मौसम में कटाई से बचें", "बोरियों को नमी वाले फर्श से ऊपर रखें"],
          mr: ["पावसाळी हवामानात कापणी टाळा", "पोती ओल्या जमिनीपासून दूर ठेवा"],
        },
      },
    ],
  },
  {
    slug: "soybean",
    name: { en: "Soybean", hi: "सोयाबीन", mr: "सोयाबीन" },
    season: { en: "Kharif (Monsoon)", hi: "खरीफ (मानसून)", mr: "खरीप (पावसाळी)" },
    overview: {
      en: "Monsoon drainage, pod-stage care, and moisture-safe harvesting practices.",
      hi: "वर्षा में जल निकासी, फली बनने की देखभाल और नमी-सुरक्षित कटाई के तरीके।",
      mr: "पावसाळ्यातील निचरा, शेंगा वाढीची काळजी आणि सुरक्षित काढणी पद्धती.",
    },
    sourceName: "ICAR — National Soybean Research Institute",
    sourceUrl: "https://iisrindore.icar.gov.in/",
    lastReviewed: "2026-12-29",
    stages: [
      {
        id: "prep",
        title: { en: "Seedbed & drainage", hi: "खेत तैयारी और जल निकासी", mr: "शेत तयारी व निचरा" },
        summary: {
          en: "Broad-bed furrow methods protect soybean roots from both waterlogging and dry spells.",
          hi: "बीबीएफ विधि अधिक बारिश और सूखे दोनों में जड़ों की रक्षा करती है।",
          mr: "रुंद वरंबा सरी पद्धतीमुळे पाणी साचत नाही व ओलावा टिकून राहतो.",
        },
        checklist: {
          en: ["Verify seed germination before sowing", "Keep rainwater outlets clear"],
          hi: ["बुवाई से पहले अंकुरण परीक्षण करें", "पानी निकासी रास्ते साफ रखें"],
          mr: ["पेरणीपूर्वी उगवण क्षमता तपासा", "पाणी निचऱ्याचे मार्ग मोकळे ठेवा"],
        },
      },
      {
        id: "pod",
        title: { en: "Flowering & pod monitoring", hi: "फूल और फली निगरानी", mr: "फुलोरा व शेंगा पाहणी" },
        summary: {
          en: "Inspect leaves weekly during flowering and pod filling. Report unusual pest damage to local experts.",
          hi: "फूल और फली के समय साप्ताहिक निरीक्षण करें।",
          mr: "फुलोरा व शेंगा भरताना आठवड्यातून एकदा पाहणी करा.",
        },
        checklist: {
          en: ["Keep field edges weed-free", "Avoid moisture stress during pod filling"],
          hi: ["खेत की मेड़ें साफ रखें", "फली भरते समय नमी बनाए रखें"],
          mr: ["बांधावरील तण स्वच्छ ठेवा", "शेंगा भरताना पाण्याचा ताण येऊ देऊ नका"],
        },
      },
    ],
  },
  {
    slug: "tomato",
    name: { en: "Tomato", hi: "टमाटर", mr: "टोमॅटो" },
    season: { en: "All major seasons (region-dependent)", hi: "सभी मुख्य मौसम (क्षेत्रानुसार)", mr: "प्रमुख हंगाम (प्रदेशानुसार)" },
    overview: {
      en: "Staking, balanced watering, and crate-based post-harvest handling to reduce bruising.",
      hi: "सहारा (स्टेकिंग), संतुलित सिंचाई और क्रेट पैकिंग से नुकसान कम करने की जानकारी।",
      mr: "आधार (स्टेकिंग), संतुलित पाणी आणि क्रेटमध्ये हाताळणी करून नुकसान टाळा.",
    },
    sourceName: "ICAR — Indian Institute of Horticultural Research",
    sourceUrl: "https://www.iihr.res.in/",
    lastReviewed: "2026-12-29",
    stages: [
      {
        id: "nursery",
        title: { en: "Healthy seedlings & staking", hi: "स्वस्थ पौध और सहारा", mr: "निरोगी रोपे व आधार" },
        summary: {
          en: "Transplant sturdy seedlings in cool evening hours and provide staking for airflow.",
          hi: "शाम के समय स्वस्थ पौध लगाएँ और हवा के लिए सहारा दें।",
          mr: "संध्याकाळी निरोगी रोपांची लागवड करा व आधार द्या.",
        },
        checklist: {
          en: ["Maintain spacing for sunlight & airflow", "Remove weak lower leaves touching wet soil"],
          hi: ["धूप और हवा के लिए दूरी बनाए रखें", "मिट्टी छूने वाली निचली पत्तियाँ हटाएँ"],
          mr: ["हवा व प्रकाशासाठी अंतर ठेवा", "जमिनीला लागणारी खालची पाने काढा"],
        },
      },
      {
        id: "crate",
        title: { en: "Picking & crate grading", hi: "तुड़ाई और क्रेट ग्रेडिंग", mr: "तोडणी व क्रेट प्रतवारी" },
        summary: {
          en: "Pick firm tomatoes in morning hours and sort by size/color into ventilated crates.",
          hi: "सुबह के समय ताज़े टमाटर तोड़ें और हवादार क्रेट में आकार अनुसार रखें।",
          mr: "सकाळी तोडणी करून हवाशीर क्रेटमध्ये प्रतवारी करा.",
        },
        checklist: {
          en: ["Keep harvested crates in shade", "Separate bruised fruit before transport"],
          hi: ["क्रेट को छाया में रखें", "परिवहन से पहले खराब फल अलग करें"],
          mr: ["क्रेट सावलीत ठेवा", "खराब झालेली फळे वेगळी करा"],
        },
      },
    ],
  },
  {
    slug: "cotton",
    name: { en: "Cotton", hi: "कपास", mr: "कापूस" },
    season: { en: "Kharif", hi: "खरीफ", mr: "खरीप" },
    overview: {
      en: "Careful boll monitoring, dry-day picking, and clean indoor storage for better fibre grade.",
      hi: "साफ कपास तुड़ाई और सूखे भंडारण से बेहतर ग्रेड पाने के चरण।",
      mr: "स्वच्छ वेचणी आणि कोरड्या साठवणुकीतून चांगला दर्जा मिळवा.",
    },
    sourceName: "ICAR — Central Institute for Cotton Research",
    sourceUrl: "https://www.cicr.org.in/",
    lastReviewed: "2026-12-29",
    stages: [
      {
        id: "pick",
        title: { en: "Clean picking & storage", hi: "साफ तुड़ाई और भंडारण", mr: "स्वच्छ वेचणी व साठवणूक" },
        summary: {
          en: "Pick fully opened dry bolls after morning dew dries to keep moisture and trash low.",
          hi: "ओस सूखने के बाद सूखे खुले टिंडे चुनें ताकि नमी और कचरा कम रहे।",
          mr: "दव सुकल्यावर कोरडा कापूस वेचा म्हणजे दर्जा चांगला राहतो.",
        },
        checklist: {
          en: ["Store cotton indoors away from rain", "Avoid mixing stained and clean lots"],
          hi: ["कपास को बारिश से दूर अंदर रखें", "साफ व दागी कपास अलग रखें"],
          mr: ["कापूस पावसापासून सुरक्षित ठेवा", "स्वच्छ व डागाळलेला कापूस वेगळा ठेवा"],
        },
      },
    ],
  },
  {
    slug: "rice",
    name: { en: "Rice", hi: "धान / चावल", mr: "भात / तांदूळ" },
    season: { en: "Kharif / Rabi (region-dependent)", hi: "खरीफ / रबी (क्षेत्रानुसार)", mr: "खरीप / रब्बी (प्रदेशानुसार)" },
    overview: {
      en: "Balanced water level care, clean bunds, and proper drying before milling or storage.",
      hi: "संतुलित जल प्रबंधन और कटाई के बाद उचित सुखाई के चरण।",
      mr: "योग्य पाणी व्यवस्थापन आणि काढणीनंतर व्यवस्थित वाळवणूक.",
    },
    sourceName: "ICAR — National Rice Research Institute",
    sourceUrl: "https://icar-nrri.in/",
    lastReviewed: "2026-12-29",
    stages: [
      {
        id: "care",
        title: { en: "Water level & harvest timing", hi: "जल स्तर और कटाई समय", mr: "पाणी पातळी व कापणी वेळ" },
        summary: {
          en: "Maintain shallow water during active growth and drain gently ahead of harvest.",
          hi: "विकास के समय हल्का पानी बनाए रखें और कटाई से पहले धीरे-धीरे निकाल दें।",
          mr: "वाढीच्या काळात योग्य पाणी ठेवा आणि कापणीपूर्वी काढून टाका.",
        },
        checklist: {
          en: ["Keep bunds intact and weed-free", "Sun-dry harvested paddy evenly before storage"],
          hi: ["मेड़ें मजबूत और साफ रखें", "भंडारण से पहले धान को समान रूप से सुखाएँ"],
          mr: ["बांध मजबूत व स्वच्छ ठेवा", "साठवणुकीपूर्वी भात चांगला वाळवा"],
        },
      },
    ],
  },
  {
    slug: "potato",
    name: { en: "Potato", hi: "आलू", mr: "बटाटा" },
    season: {
      en: "Rabi (Winter) / Kharif (Hills & Maharashtra)",
      hi: "रबी (सर्दियाँ) / खरीफ (महाराष्ट्र व पहाड़ी क्षेत्र)",
      mr: "रब्बी / खरीप (जिल्ह्यानुसार)",
    },
    overview: {
      en: "Healthy seed tubers, earthing up, balanced moisture, and shade curing for longer storage.",
      hi: "स्वस्थ बीज कंद, मिट्टी चढ़ाना, संतुलित सिंचाई और सुरक्षित भंडारण की जानकारी।",
      mr: "निरोगी बियाणे, मातीची भर, योग्य ओलावा आणि सुरक्षित साठवणूक पद्धती.",
    },
    sourceName: "ICAR — Central Potato Research Institute",
    sourceUrl: "https://cpri.icar.gov.in/",
    lastReviewed: "2026-12-31",
    stages: [
      {
        id: "planting",
        title: { en: "Seed tubers & ridge planting", hi: "बीज कंद और मेड़ बुवाई", mr: "बियाणे व सरी लागवड" },
        summary: {
          en: "Use disease-free sprouted tubers on well-drained ridges and avoid standing water.",
          hi: "रोगमुक्त अंकुरित कंदों की अच्छी जल निकासी वाली मेड़ों पर बुवाई करें।",
          mr: "रोगमुक्त अंकुरलेले बटाटे चांगल्या निचऱ्याच्या सरीवर लावा.",
        },
        checklist: {
          en: ["Earth up ridges to prevent green tubers", "Maintain uniform ridge spacing"],
          hi: ["कंद हरा होने से बचाने के लिए मिट्टी चढ़ाएँ", "मेड़ों के बीच उचित दूरी रखें"],
          mr: ["बटाटे हिरवे होऊ नयेत म्हणून मातीची भर द्या", "सरीतील योग्य अंतर राखा"],
        },
      },
      {
        id: "harvest",
        title: { en: "Skin curing & cool storage", hi: "छिलका सुखाई और भंडारण", mr: "साठवणूक व प्रतवारी" },
        summary: {
          en: "Stop irrigation 10–15 days before harvest so skins harden; cure tubers in shade.",
          hi: "कटाई से 10–15 दिन पहले सिंचाई बंद करें और छाया में सुखाएँ।",
          mr: "काढणीपूर्वी 10–15 दिवस पाणी बंद करा आणि सावलीत सुकवा.",
        },
        checklist: {
          en: ["Sort cut or damaged tubers immediately", "Store in dry, ventilated dark space"],
          hi: ["कटे व खराब आलू अलग करें", "सूखे व हवादार अंधेरे स्थान पर रखें"],
          mr: ["खराब बटाटे वेगळे करा", "कोरड्या व हवाशीर जागी साठवा"],
        },
      },
    ],
  },
  {
    slug: "chilli",
    name: { en: "Green Chilli", hi: "हरी मिर्च", mr: "हिरवी मिरची" },
    season: {
      en: "Kharif / Rabi / Summer",
      hi: "खरीफ / रबी / गर्मी",
      mr: "खरीप / रब्बी / उन्हाळी",
    },
    overview: {
      en: "Raised-bed care, early pest scouting for thrips/mites, and clean morning picking.",
      hi: "क्यारी प्रबंधन, थ्रिप्स व मकड़ी की निगरानी और सुबह की साफ तुड़ाई।",
      mr: "गादीवाफा व्यवस्थापन, फुलकिडे व कोळी पाहणी आणि सकाळची तोडणी.",
    },
    sourceName: "ICAR — Indian Institute of Vegetable Research",
    sourceUrl: "https://iivr.icar.gov.in/",
    lastReviewed: "2026-12-31",
    stages: [
      {
        id: "growth",
        title: { en: "Airflow & pest monitoring", hi: "हवादार दूरी और कीट निगरानी", mr: "हवाशीर अंतर व कीड पाहणी" },
        summary: {
          en: "Watch leaf undersides weekly for curling and place sticky traps early.",
          hi: "पत्तियों के मुड़ने के लिए साप्ताहिक जाँच करें और समय पर चिपचिपे ट्रैप लगाएँ।",
          mr: "पाने वाकडी होण्याकडे आठवड्याला लक्ष ठेवा आणि चिकट सापळे लावा.",
        },
        checklist: {
          en: ["Remove curled virus-affected shoots early", "Avoid overwatering around roots"],
          hi: ["मुड़े हुए रोगग्रस्त हिस्से तुरंत हटाएँ", "जड़ों के पास पानी जमा न होने दें"],
          mr: ["रोगट शेंडे वेळेत काढून नष्ट करा", "मुळांजवळ पाणी साचू देऊ नका"],
        },
      },
    ],
  },
  {
    slug: "brinjal",
    name: { en: "Brinjal", hi: "बैंगन", mr: "वांगी" },
    season: {
      en: "All major seasons (region-dependent)",
      hi: "सभी मुख्य मौसम",
      mr: "सर्व प्रमुख हंगाम",
    },
    overview: {
      en: "Sturdy transplanting, shoot-and-fruit borer hygiene, and timely tender harvest.",
      hi: "स्वस्थ रोपाई, फल छेदक से बचाव और कोमल अवस्था में तुड़ाई।",
      mr: "निरोगी लागवड, शेंडा व फळ पोखरणाऱ्या अळीचे नियंत्रण आणि वेळेवर तोडणी.",
    },
    sourceName: "ICAR — Indian Institute of Vegetable Research",
    sourceUrl: "https://iivr.icar.gov.in/",
    lastReviewed: "2026-12-31",
    stages: [
      {
        id: "hygiene",
        title: { en: "Field hygiene & pruning", hi: "खेत स्वच्छता और देखभाल", mr: "शेत स्वच्छता व काळजी" },
        summary: {
          en: "Collect and destroy wilted shoots and bored fruits promptly to break pest cycles.",
          hi: "मुरझाए तनों और छेद वाले फलों को तुरंत नष्ट करें।",
          mr: "कोमेजलेले शेंडे व किडकी फळे त्वरित गोळा करून नष्ट करा.",
        },
        checklist: {
          en: ["Keep row spacing open for sunlight", "Harvest glossy firm fruits in morning hours"],
          hi: ["धूप व हवा के लिए उचित दूरी रखें", "सुबह के समय ताज़े फल तोड़ें"],
          mr: ["सूर्यप्रकाशासाठी योग्य अंतर ठेवा", "सकाळच्या वेळी ताजी फळे तोडा"],
        },
      },
    ],
  },
  {
    slug: "banana",
    name: { en: "Banana", hi: "केला", mr: "केळी" },
    season: {
      en: "Year-round (region-dependent)",
      hi: "साल भर (क्षेत्रानुसार)",
      mr: "वर्षभर (जिल्ह्यानुसार)",
    },
    overview: {
      en: "Tissue-culture planting, drainage protection, propping, and bunch care.",
      hi: "टिश्यू कल्चर रोपण, जल निकासी, सहारा और घौद देखभाल।",
      mr: "टिश्यू कल्चर लागवड, पाण्याचा निचरा, आधार आणि घड काळजी.",
    },
    sourceName: "ICAR — National Research Centre for Banana",
    sourceUrl: "https://nrcb.icar.gov.in/",
    lastReviewed: "2026-12-31",
    stages: [
      {
        id: "bunch",
        title: { en: "Drainage & bunch support", hi: "जल निकासी और सहारा", mr: "निचरा व घडाला आधार" },
        summary: {
          en: "Remove dried lower leaves cleanly and support heavy bunches against wind.",
          hi: "सूखी निचली पत्तियाँ हटाएँ और भारी घौद को हवा से बचाने हेतु सहारा दें।",
          mr: "वाळलेली खालची पाने काढा आणि जड घडांना वाऱ्यापासून बचावासाठी आधार द्या.",
        },
        checklist: {
          en: ["Maintain drip moisture without waterlogging", "Use organic mulch to conserve moisture"],
          hi: ["ड्रिप से संतुलित नमी बनाए रखें", "नमी बचाने के लिए मल्चिंग करें"],
          mr: ["ठिबक सिंचनाने योग्य ओलावा राखा", "आच्छादनाचा वापर करा"],
        },
      },
    ],
  },
  {
    slug: "grapes",
    name: { en: "Grapes", hi: "अंगूर", mr: "द्राक्षे" },
    season: {
      en: "Rabi / Post-monsoon pruning",
      hi: "रबी / मानसून के बाद छँटाई",
      mr: "ऑक्टोबर व एप्रिल छाटणी",
    },
    overview: {
      en: "Canopy airflow, powdery/downy mildew vigilance, and careful bunch thinning.",
      hi: "छँटाई के बाद हवादार कैनोपी, फफूंद निगरानी और गुच्छा देखभाल।",
      mr: "योग्य छाटणी, डाऊनी व भुरी रोगाची पाहणी आणि घड व्यवस्थापन.",
    },
    sourceName: "ICAR — National Research Centre for Grapes",
    sourceUrl: "https://nrcgrapes.icar.gov.in/",
    lastReviewed: "2026-12-31",
    stages: [
      {
        id: "canopy",
        title: { en: "Canopy airflow & humidity watch", hi: "कैनोपी हवा और नमी निगरानी", mr: "हवाशीर छत व आर्द्रता पाहणी" },
        summary: {
          en: "Manage leaf density so morning dew dries quickly and clusters stay clean.",
          hi: "पत्तियों की सघनता नियंत्रित रखें ताकि ओस जल्दी सूखे।",
          mr: "पानांची गर्दी कमी ठेवा जेणेकरून दव लवकर सुकेल आणि घड निरोगी राहतील.",
        },
        checklist: {
          en: ["Inspect clusters closely after humid mornings", "Pick ripe bunches in cool morning hours"],
          hi: ["नमी वाली सुबह के बाद गुच्छों की जाँच करें", "सुबह ठंडे समय में तुड़ाई करें"],
          mr: ["आर्द्र सकाळनंतर घडांची बारकाईने पाहणी करा", "सकाळी थंड वेळी काढणी करा"],
        },
      },
    ],
  },
  {
    slug: "sugarcane",
    name: { en: "Sugarcane", hi: "गन्ना", mr: "ऊस" },
    season: {
      en: "Adsali / Pre-seasonal / Suru",
      hi: "अडसाली / पूर्व-मौसमी / सुरू",
      mr: "आडसाली / पूर्वहंगामी / सुरू",
    },
    overview: {
      en: "Healthy setts, trash mulching, drip irrigation, and timely earthing up.",
      hi: "स्वस्थ गन्ना टुकड़े, सूखी पत्ती मल्चिंग, ड्रिप सिंचाई और मिट्टी चढ़ाना।",
      mr: "निरोगी बेणे, पाचट आच्छादन, ठिबक सिंचन आणि योग्य वेळी बांधणी.",
    },
    sourceName: "ICAR — Sugarcane Breeding Institute",
    sourceUrl: "https://sugarcane.icar.gov.in/",
    lastReviewed: "2026-12-31",
    stages: [
      {
        id: "mulch",
        title: { en: "Trash mulching & moisture", hi: "पत्ती मल्चिंग और सिंचाई", mr: "पाचट आच्छादन व पाणी" },
        summary: {
          en: "Use cane trash as mulch between rows to save water and improve soil carbon.",
          hi: "कतारों के बीच गन्ने की सूखी पत्तियाँ बिछाकर पानी बचाएँ।",
          mr: "सरींमध्ये पाचट आच्छादन करून पाण्याची बचत करा व जमिनीचा पोत सुधारवा.",
        },
        checklist: {
          en: ["Earth up clumps to prevent lodging", "Avoid burning dry cane trash"],
          hi: ["गन्ना गिरने से रोकने हेतु मिट्टी चढ़ाएँ", "सूखी पत्तियाँ न जलाएँ"],
          mr: ["ऊस लोळू नये म्हणून मातीची भर द्या", "पाचट जाळणे टाळा"],
        },
      },
    ],
  },
];

export function getCropGuideBySlug(slug: string): CropGuide | undefined {
  return CROP_GUIDES.find((g) => g.slug === slug);
}
