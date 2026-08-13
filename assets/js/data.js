/*
 * Lesson content.
 *
 * Every phrase carries three things, because the learner reads Hindi far more
 * comfortably than English:
 *   en    - the English sentence to learn
 *   hi    - what it means, in Hindi
 *   say   - how to pronounce it, written in Devanagari
 *   note  - optional usage tip, in Hindi
 */

var LESSON_DATA = [
  {
    id: 'greetings',
    icon: '🙏',
    titleHi: 'नमस्ते और परिचय',
    titleEn: 'Greetings & Introductions',
    blurb: 'किसी से पहली बार मिलने पर क्या कहें।',
    items: [
      { en: 'Hello.', hi: 'नमस्ते।', say: 'हॅलो' },
      { en: 'Good morning.', hi: 'सुप्रभात। (सुबह के समय)', say: 'गुड मॉर्निंग', note: 'दोपहर 12 बजे तक इस्तेमाल करें।' },
      { en: 'Good evening.', hi: 'शुभ संध्या। (शाम के समय)', say: 'गुड ईवनिंग' },
      { en: 'How are you?', hi: 'आप कैसे हैं?', say: 'हाउ आर यू?' },
      { en: 'I am fine, thank you.', hi: 'मैं ठीक हूँ, धन्यवाद।', say: 'आइ ऍम फ़ाइन, थैंक यू' },
      { en: 'What is your name?', hi: 'आपका नाम क्या है?', say: 'व्हॉट इज़ योर नेम?' },
      { en: 'My name is Ram.', hi: 'मेरा नाम राम है।', say: 'माइ नेम इज़ राम', note: '"Ram" की जगह अपना नाम बोलें।' },
      { en: 'Nice to meet you.', hi: 'आपसे मिलकर खुशी हुई।', say: 'नाइस टु मीट यू' },
      { en: 'Please.', hi: 'कृपया।', say: 'प्लीज़' },
      { en: 'Thank you very much.', hi: 'बहुत बहुत धन्यवाद।', say: 'थैंक यू वेरी मच' },
      { en: 'Sorry.', hi: 'माफ़ कीजिए।', say: 'सॉरी' },
      { en: 'See you later.', hi: 'फिर मिलेंगे।', say: 'सी यू लेटर' }
    ]
  },

  {
    id: 'family',
    /* Single-codepoint emoji only — ZWJ sequences fall back to tofu boxes on
       the older Android builds this audience tends to be using. */
    icon: '👪',
    titleHi: 'परिवार और घर',
    titleEn: 'Family & Home',
    blurb: 'अपने परिवार के बारे में बताना और मेहमानों का स्वागत करना।',
    items: [
      { en: 'This is my son.', hi: 'यह मेरा बेटा है।', say: 'दिस इज़ माइ सन' },
      { en: 'This is my daughter.', hi: 'यह मेरी बेटी है।', say: 'दिस इज़ माइ डॉटर' },
      { en: 'I have two grandchildren.', hi: 'मेरे दो पोते-पोतियाँ हैं।', say: 'आइ हैव टू ग्रैंड-चिल्ड्रन' },
      { en: 'This is my wife.', hi: 'यह मेरी पत्नी हैं।', say: 'दिस इज़ माइ वाइफ़' },
      { en: 'This is my husband.', hi: 'यह मेरे पति हैं।', say: 'दिस इज़ माइ हज़बंड' },
      { en: 'We live in Jaipur.', hi: 'हम जयपुर में रहते हैं।', say: 'वी लिव इन जयपुर', note: 'अपने शहर का नाम बोलें।' },
      { en: 'Please come inside.', hi: 'अंदर आइए।', say: 'प्लीज़ कम इनसाइड' },
      { en: 'Please sit down.', hi: 'कृपया बैठिए।', say: 'प्लीज़ सिट डाउन' },
      { en: 'Would you like some tea?', hi: 'क्या आप चाय लेंगे?', say: 'वुड यू लाइक सम टी?' },
      { en: 'The food is ready.', hi: 'खाना तैयार है।', say: 'द फ़ूड इज़ रेडी' },
      { en: 'My son lives abroad.', hi: 'मेरा बेटा विदेश में रहता है।', say: 'माइ सन लिव्ज़ अब्रॉड' }
    ]
  },

  {
    id: 'health',
    icon: '🩺',
    titleHi: 'डॉक्टर और दवाई',
    titleEn: 'Doctor & Medicine',
    blurb: 'अस्पताल में अपनी तकलीफ़ अंग्रेज़ी में बताना।',
    items: [
      { en: 'I am not feeling well.', hi: 'मेरी तबीयत ठीक नहीं है।', say: 'आइ ऍम नॉट फ़ीलिंग वेल' },
      { en: 'I have a fever.', hi: 'मुझे बुख़ार है।', say: 'आइ हैव अ फ़ीवर' },
      { en: 'I have a headache.', hi: 'मेरे सिर में दर्द है।', say: 'आइ हैव अ हेड-एक' },
      { en: 'My knees hurt.', hi: 'मेरे घुटनों में दर्द है।', say: 'माइ नीज़ हर्ट' },
      { en: 'I have diabetes.', hi: 'मुझे शुगर (मधुमेह) है।', say: 'आइ हैव डाइ-अ-बीटीज़', note: 'डॉक्टर "sugar" से ज़्यादा "diabetes" समझते हैं।' },
      { en: 'I have high blood pressure.', hi: 'मुझे हाई बी.पी. है।', say: 'आइ हैव हाइ ब्लड प्रेशर' },
      { en: 'I take this medicine every day.', hi: 'मैं यह दवा रोज़ लेता हूँ।', say: 'आइ टेक दिस मेडिसिन एवरी डे' },
      { en: 'When should I take this medicine?', hi: 'यह दवा कब लेनी है?', say: 'व्हेन शुड आइ टेक दिस मेडिसिन?' },
      { en: 'Before food or after food?', hi: 'खाने से पहले या खाने के बाद?', say: 'बिफ़ोर फ़ूड ऑर आफ़्टर फ़ूड?' },
      { en: 'I want to see the doctor.', hi: 'मुझे डॉक्टर को दिखाना है।', say: 'आइ वॉन्ट टु सी द डॉक्टर' },
      { en: 'Please call an ambulance.', hi: 'कृपया एम्बुलेंस बुलाइए।', say: 'प्लीज़ कॉल ऐन ऐम्ब्युलंस' },
      { en: 'It is paining here.', hi: 'यहाँ दर्द हो रहा है।', say: 'इट इज़ पेनिंग हिअर', note: 'इशारा करके बोलें कि कहाँ दर्द है।' }
    ]
  },

  {
    id: 'phone',
    icon: '📱',
    titleHi: 'फ़ोन और वीडियो कॉल',
    titleEn: 'Phone & Video Calls',
    blurb: 'बच्चों और पोते-पोतियों से बात करने के वाक्य।',
    items: [
      { en: 'Hello, can you hear me?', hi: 'हलो, क्या आप मुझे सुन सकते हैं?', say: 'हॅलो, कैन यू हिअर मी?' },
      { en: 'I cannot hear you.', hi: 'मुझे आपकी आवाज़ नहीं आ रही।', say: 'आइ कैनॉट हिअर यू' },
      { en: 'The network is weak.', hi: 'नेटवर्क कमज़ोर है।', say: 'द नेटवर्क इज़ वीक' },
      { en: 'Please speak slowly.', hi: 'कृपया धीरे बोलिए।', say: 'प्लीज़ स्पीक स्लोली', note: 'यह वाक्य सबसे ज़्यादा काम आता है।' },
      { en: 'Please say it again.', hi: 'कृपया फिर से कहिए।', say: 'प्लीज़ से इट अगेन' },
      { en: 'I will call you later.', hi: 'मैं आपको बाद में फ़ोन करूँगा।', say: 'आइ विल कॉल यू लेटर' },
      { en: 'Turn on the camera.', hi: 'कैमरा चालू कीजिए।', say: 'टर्न ऑन द कैमरा' },
      { en: 'I miss you.', hi: 'मुझे आपकी याद आती है।', say: 'आइ मिस यू' },
      { en: 'Give my love to the children.', hi: 'बच्चों को मेरा प्यार देना।', say: 'गिव माइ लव टु द चिल्ड्रन' },
      { en: 'Take care of yourself.', hi: 'अपना ख़याल रखना।', say: 'टेक केअर ऑफ़ योरसेल्फ़' }
    ]
  },

  {
    id: 'bank',
    icon: '🏦',
    titleHi: 'बैंक और पैसा',
    titleEn: 'Bank & Money',
    blurb: 'बैंक, पेंशन और पैसों से जुड़े ज़रूरी वाक्य।',
    items: [
      { en: 'I want to withdraw money.', hi: 'मुझे पैसे निकालने हैं।', say: 'आइ वॉन्ट टु विद-ड्रॉ मनी' },
      { en: 'I want to deposit money.', hi: 'मुझे पैसे जमा करने हैं।', say: 'आइ वॉन्ट टु डिपॉज़िट मनी' },
      { en: 'What is my account balance?', hi: 'मेरे खाते में कितने पैसे हैं?', say: 'व्हॉट इज़ माइ अकाउंट बैलंस?' },
      { en: 'I forgot my PIN.', hi: 'मैं अपना पिन भूल गया हूँ।', say: 'आइ फ़र्गॉट माइ पिन' },
      { en: 'Where do I sign?', hi: 'मुझे कहाँ हस्ताक्षर करने हैं?', say: 'व्हेअर डू आइ साइन?' },
      { en: 'Please help me fill this form.', hi: 'कृपया यह फ़ॉर्म भरने में मदद कीजिए।', say: 'प्लीज़ हेल्प मी फ़िल दिस फ़ॉर्म' },
      { en: 'My pension has not come.', hi: 'मेरी पेंशन नहीं आई है।', say: 'माइ पेंशन हैज़ नॉट कम' },
      { en: 'I need a new passbook.', hi: 'मुझे नई पासबुक चाहिए।', say: 'आइ नीड अ न्यू पास-बुक' },
      { en: 'Please give me a receipt.', hi: 'कृपया मुझे रसीद दीजिए।', say: 'प्लीज़ गिव मी अ रिसीट', note: '"receipt" में "p" नहीं बोला जाता।' }
    ]
  },

  {
    id: 'market',
    icon: '🛒',
    titleHi: 'बाज़ार और ख़रीदारी',
    titleEn: 'Market & Shopping',
    blurb: 'दुकान पर मोल-भाव और ख़रीदारी।',
    items: [
      { en: 'How much is this?', hi: 'यह कितने का है?', say: 'हाउ मच इज़ दिस?' },
      { en: 'It is too expensive.', hi: 'यह बहुत महँगा है।', say: 'इट इज़ टू एक्सपेंसिव' },
      { en: 'Please give me one kilo.', hi: 'मुझे एक किलो दीजिए।', say: 'प्लीज़ गिव मी वन किलो' },
      { en: 'Do you have change?', hi: 'क्या आपके पास छुट्टे हैं?', say: 'डू यू हैव चेंज?' },
      { en: 'I will pay by UPI.', hi: 'मैं यू.पी.आई. से पैसे दूँगा।', say: 'आइ विल पे बाइ यू-पी-आइ' },
      { en: 'Please give me a bag.', hi: 'कृपया एक थैला दीजिए।', say: 'प्लीज़ गिव मी अ बैग' },
      { en: 'This is not fresh.', hi: 'यह ताज़ा नहीं है।', say: 'दिस इज़ नॉट फ़्रेश' },
      { en: 'Keep the change.', hi: 'छुट्टे रख लीजिए।', say: 'कीप द चेंज' },
      { en: 'I am just looking.', hi: 'मैं बस देख रहा हूँ।', say: 'आइ ऍम जस्ट लुकिंग' }
    ]
  },

  {
    id: 'travel',
    icon: '🚉',
    titleHi: 'सफ़र और बाहर जाना',
    titleEn: 'Travel & Going Out',
    blurb: 'ऑटो, ट्रेन, स्टेशन और रास्ता पूछना।',
    items: [
      { en: 'Where is the toilet?', hi: 'शौचालय कहाँ है?', say: 'व्हेअर इज़ द टॉयलेट?' },
      { en: 'How do I go to the station?', hi: 'स्टेशन कैसे जाऊँ?', say: 'हाउ डू आइ गो टु द स्टेशन?' },
      { en: 'Please stop here.', hi: 'कृपया यहाँ रोकिए।', say: 'प्लीज़ स्टॉप हिअर' },
      { en: 'Is this seat free?', hi: 'क्या यह सीट खाली है?', say: 'इज़ दिस सीट फ़्री?' },
      { en: 'I am going to Delhi.', hi: 'मैं दिल्ली जा रहा हूँ।', say: 'आइ ऍम गोइंग टु देल्ही' },
      { en: 'What time is the train?', hi: 'ट्रेन कितने बजे है?', say: 'व्हॉट टाइम इज़ द ट्रेन?' },
      { en: 'Please help me with my bag.', hi: 'कृपया मेरा बैग उठाने में मदद कीजिए।', say: 'प्लीज़ हेल्प मी विद माइ बैग' },
      { en: 'I have lost my way.', hi: 'मैं रास्ता भटक गया हूँ।', say: 'आइ हैव लॉस्ट माइ वे' },
      { en: 'Is it far from here?', hi: 'क्या यह यहाँ से दूर है?', say: 'इज़ इट फ़ार फ़्रॉम हिअर?' }
    ]
  },

  {
    id: 'time',
    icon: '🕰️',
    titleHi: 'समय, दिन और तारीख़',
    titleEn: 'Time, Days & Dates',
    blurb: 'समय बताना और मिलने का वक़्त तय करना।',
    items: [
      { en: 'What time is it?', hi: 'कितने बजे हैं?', say: 'व्हॉट टाइम इज़ इट?' },
      { en: 'It is nine o’clock.', hi: 'नौ बजे हैं।', say: 'इट इज़ नाइन ओ-क्लॉक' },
      { en: 'Today, tomorrow, yesterday.', hi: 'आज, आने वाला कल, बीता हुआ कल।', say: 'टुडे, टुमॉरो, यॅस्टरडे', note: 'हिंदी में "कल" दो बार आता है, अंग्रेज़ी में दो अलग शब्द हैं।' },
      { en: 'Monday, Tuesday, Wednesday.', hi: 'सोमवार, मंगलवार, बुधवार।', say: 'मंडे, ट्यूज़-डे, वॅन्ज़-डे' },
      { en: 'In the morning.', hi: 'सुबह के समय।', say: 'इन द मॉर्निंग' },
      { en: 'In the evening.', hi: 'शाम के समय।', say: 'इन द ईवनिंग' },
      { en: 'Next week.', hi: 'अगले हफ़्ते।', say: 'नेक्स्ट वीक' },
      { en: 'I will come at five.', hi: 'मैं पाँच बजे आऊँगा।', say: 'आइ विल कम ऍट फ़ाइव' },
      { en: 'Please come on time.', hi: 'कृपया समय पर आइए।', say: 'प्लीज़ कम ऑन टाइम' }
    ]
  },

  {
    id: 'help',
    icon: '🆘',
    titleHi: 'मदद माँगना',
    titleEn: 'Asking for Help',
    blurb: 'जब कुछ समझ न आए तो क्या कहें।',
    items: [
      { en: 'Can you help me, please?', hi: 'क्या आप मेरी मदद कर सकते हैं?', say: 'कैन यू हेल्प मी, प्लीज़?' },
      { en: 'I do not understand.', hi: 'मुझे समझ नहीं आया।', say: 'आइ डू नॉट अंडरस्टैंड' },
      { en: 'I speak a little English.', hi: 'मैं थोड़ी अंग्रेज़ी बोलता हूँ।', say: 'आइ स्पीक अ लिटल इंग्लिश', note: 'यह बोलने पर लोग धीरे बोलने लगते हैं।' },
      { en: 'Do you speak Hindi?', hi: 'क्या आप हिंदी बोलते हैं?', say: 'डू यू स्पीक हिंदी?' },
      { en: 'Please write it down.', hi: 'कृपया इसे लिख दीजिए।', say: 'प्लीज़ राइट इट डाउन' },
      { en: 'Excuse me.', hi: 'सुनिए / माफ़ कीजिए।', say: 'एक्स्क्यूज़ मी', note: 'किसी अजनबी से बात शुरू करने के लिए।' },
      { en: 'No problem.', hi: 'कोई बात नहीं।', say: 'नो प्रॉब्लम' },
      { en: 'Yes, no, maybe.', hi: 'हाँ, नहीं, शायद।', say: 'यॅस, नो, मेबी' },
      { en: 'Just a minute, please.', hi: 'कृपया एक मिनट रुकिए।', say: 'जस्ट अ मिनिट, प्लीज़' }
    ]
  }
];

/*
 * Flatten the lessons into a lookup of individual phrases. Item ids are
 * derived from lesson id + position, so they stay stable across releases as
 * long as we only append to a lesson rather than reorder it.
 */
var Lessons = (function () {
  var byId = {};
  var allItems = [];

  LESSON_DATA.forEach(function (lesson) {
    lesson.items.forEach(function (item, index) {
      item.id = lesson.id + ':' + index;
      item.lessonId = lesson.id;
      allItems.push(item);
    });
    byId[lesson.id] = lesson;
  });

  return {
    all: LESSON_DATA,
    allItems: allItems,
    get: function (id) { return byId[id] || null; },
    itemCount: allItems.length
  };
})();
