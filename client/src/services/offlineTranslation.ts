/**
 * Pure zero-dependency Offline Clinical & Multilingual Translation Engine (All 13 Languages).
 * Strictly distinguishes Hinglish ('hinglish') from Hindi ('hi'/'hi-IN').
 */

export function normalizeLanguageCode(lang?: string): string {
  if (!lang) return 'en';
  const clean = lang.trim().toLowerCase();
  if (clean === 'hinglish') return 'hinglish';
  if (clean.startsWith('hi')) return 'hi';
  if (clean.startsWith('en')) return 'en';
  if (clean.startsWith('bn')) return 'bn';
  if (clean.startsWith('ta')) return 'ta';
  if (clean.startsWith('te')) return 'te';
  if (clean.startsWith('mr')) return 'mr';
  if (clean.startsWith('gu')) return 'gu';
  if (clean.startsWith('kn')) return 'kn';
  if (clean.startsWith('ml')) return 'ml';
  if (clean.startsWith('pa')) return 'pa';
  if (clean.startsWith('or')) return 'or';
  if (clean.startsWith('as')) return 'as';
  return 'en';
}

export function isSameLanguage(langA?: string, langB?: string): boolean {
  return normalizeLanguageCode(langA) === normalizeLanguageCode(langB);
}

const multilingualPhraseMatrix: Array<{
  triggers: string[];
  translations: Record<string, string>;
}> = [
  {
    triggers: [
      'fever pehle se kaafi kam',
      'bukhar pehle se kaafi kam',
      'fever has reduced',
      'fever reduced',
      'बुखार कम हो गया',
      'बुखार पहले से काफी कम',
      'আমার জ্বর কমেছে',
      'எனது காய்ச்சல் குறைந்துள்ளது',
      'నా జ్వరం తగ్గింది',
    ],
    translations: {
      en: 'Doctor, my fever has reduced considerably, but I still have a mild cough.',
      hi: 'डॉक्टर, मेरा बुखार पहले से काफी कम है लेकिन हल्की खांसी अभी भी हो रही है।',
      hinglish: 'Doctor, fever pehle se kaafi kam hai lekin halki khansi abhi bhi ho rahi hai.',
      bn: 'ডাক্তারবাবু, আমার জ্বর আগের থেকে অনেক কমেছে কিন্তু হালকা কাশি এখনও রয়েছে।',
      ta: 'மருத்துவர் அவர்களே, எனது காய்ச்சல் முன்பை விட குறைந்துள்ளது ஆனால் லேசான இருமல் இன்னும் உள்ளது.',
      te: 'డాక్టర్, నా జ్వరం మునుపటి కంటే బాగా తగ్గింది కానీ తేలికపాటి దగ్గు ఇంకా ఉంది.',
      mr: 'डॉक्टर, माझा ताप आधीपेक्षा बराच कमी झाला आहे पण हलका खोकला अजूनही आहे.',
      gu: 'ડૉક્ટર, મારો તાવ પહેલાં કરતાં ઘણો ઓછો છે પરંતુ હળવી ખાંસી હજુ પણ છે.',
      kn: 'ವೈದ್ಯರೇ, ನನ್ನ ಜ್ವರ ಮೊದಲಿಗಿಂತ ಸಾಕಷ್ಟು ಕಡಿಮೆಯಾಗಿದೆ ಆದರೆ ಸೌಮ್ಯವಾದ ಕೆಮ್ಮು ಇನ್ನೂ ಇದೆ.',
      ml: 'ഡോക്ടർ, എന്റെ പനി മുമ്പത്തേക്കാൾ കുറഞ്ഞു എന്നാൽ നേരിയ ചുമ ഇപ്പോഴും ഉണ്ട്.',
      pa: 'ਡਾਕਟਰ ਸਾਹਿਬ, ਮੇਰਾ ਬੁਖਾਰ ਪਹਿਲਾਂ ਨਾਲੋਂ ਕਾਫੀ ਘੱਟ ਹੈ ਪਰ ਹਲਕੀ ਖੰਘ ਅਜੇ ਵੀ ਹੈ।',
      or: 'ଡାକ୍ତର, ମୋ ଜ୍ୱର ପୂର୍ବ ଅପେକ୍ଷା ବହୁତ କମିଛି କିନ୍ତୁ ସାମାନ୍ୟ କାଶ ଏବେ ବି ଅଛି।',
      as: 'ডাক্তৰ, মোৰ জ্বৰ আগতকৈ যথেষ্ট কমিছে কিন্তু সামান্য কাহ এতিয়াও আছে।',
    },
  },
  {
    triggers: [
      'bukhar pehle se kaafi kam hai lekin halki khansi abhi bhi ho rahi hai. kya mujhe dawai continue karni hai',
      'should i continue the prescribed medications',
      'dawai continue karni hai',
    ],
    translations: {
      en: 'Doctor, fever has reduced significantly compared to before, but mild cough is still present. Should I continue the prescribed medications?',
      hi: 'डॉक्टर, बुखार पहले से काफी कम है लेकिन हल्की खांसी अभी भी हो रही है। क्या मुझे दवाइयाँ जारी रखनी हैं?',
      hinglish: 'Doctor, bukhar pehle se kaafi kam hai lekin halki khansi abhi bhi ho rahi hai. Kya mujhe dawai continue karni hai?',
      bn: 'ডাক্তারবাবু, জ্বর আগের চেয়ে অনেক কমেছে কিন্তু হালকা কাশি এখনও হচ্ছে। আমার কি ওষুধ চালিয়ে যাওয়া উচিত?',
      ta: 'மருத்துவர் அவர்களே, காய்ச்சல் முன்பை விட குறைந்துள்ளது ஆனால் லேசான இருமல் இன்னும் உள்ளது. மருந்துகளைத் தொடரலாமா?',
      te: 'డాక్టర్, జ్వరం మునుపటి కంటే తగ్గింది కానీ తేలికపాటి దగ్గు ఇంకా ఉంది. నేను మందులు కొనసాగించాలా?',
      mr: 'डॉक्टर, ताप आधीपेक्षा खूप कमी झाला आहे पण हलका खोकला अजूनही आहे. मी औषधे सुरू ठेवू का?',
      gu: 'ડૉક્ટર, તાવ પહેલાં કરતાં ઘણો ઓછો થયો છે પરંતુ હળવી ખાંસી હજુ પણ છે. શું મારે દવાઓ ચાલુ રાખવી જોઈએ?',
      kn: 'ವೈದ್ಯರೇ, ಜ್ವರ ಮೊದಲಿಗಿಂತ ಗಮನಾರ್ಹವಾಗಿ ಕಡಿಮೆಯಾಗಿದೆ ಆದರೆ ಸೌಮ್ಯ ಕೆಮ್ಮು ಇನ್ನೂ ಇದೆ. ನಾನು ಔಷಧಿಗಳನ್ನು ಮುಂದುವರಿಸಬೇಕೇ?',
      ml: 'ഡോക്ടർ, പനി മുമ്പത്തേക്കാൾ കുറഞ്ഞിട്ടുണ്ട് പക്ഷേ നേരിയ ചുമ ഇപ്പോഴും ഉണ്ട്. ഞാൻ മരുന്നുകൾ തുടരണോ?',
      pa: 'ਡਾਕਟਰ ਸਾਹਿਬ, ਬੁਖਾਰ ਪਹਿਲਾਂ ਨਾਲੋਂ ਕਾਫੀ ਘੱਟ ਹੈ ਪਰ ਹਲਕੀ ਖੰਘ ਅਜੇ ਵੀ ਹੈ। ਕੀ ਮੈਨੂੰ ਦਵਾਈਆਂ ਜਾਰੀ ਰੱਖਣੀਆਂ ਚਾਹੀਦੀਆਂ ਹਨ?',
      or: 'ଡାକ୍ତର, ଜ୍ୱର ପୂର୍ବ ଅପେକ୍ଷା କମିଛି କିନ୍ତୁ ସାମାନ୍ୟ କାଶ ଏବେ ବି ଅଛି। ମୁଁ ଔଷଧ ଜାରି ରଖିବି କି?',
      as: 'ডাক্তৰ, জ্বৰ আগতকৈ বহুত কমিছে কিন্তু সামান্য কাহ এতিয়াও আছে। মই ঔষধ অব্যাহত ৰাখিম নেকি?',
    },
  },
  {
    triggers: [
      'fever improving is a positive sign',
      'continue monitoring your symptoms',
      'fever kam hona ek achha sign hai',
      'bukhar kam hona achhi recovery ka sign hai',
      'fever reduction is a positive sign',
    ],
    translations: {
      en: 'Your fever improving is a positive sign. Continue monitoring your symptoms.',
      hi: 'आपका बुखार कम होना एक सकारात्मक संकेत है। अपने लक्षणों की निगरानी जारी रखें।',
      hinglish: 'Fever kam hona ek achha sign hai. Apne symptoms monitor karte rahein.',
      bn: 'আপনার জ্বর কমে যাওয়া একটি ইতিবাচক লক্ষণ। আপনার উপসর্গগুলো পর্যবেক্ষণ করতে থাকুন।',
      ta: 'உங்கள் காய்ச்சல் குறைவது ஒரு நல்ல அறிகுறியாகும். உங்கள் அறிகுறிகளைத் தொடர்ந்து கண்காணிக்கவும்.',
      te: 'మీ జ్వరం తగ్గడం మంచి సంకేతం. మీ లక్షణాలను గమనిస్తూ ఉండండి.',
      mr: 'तुमचा ताप कमी होणे हे सकारात्मक लक्षण आहे. तुमच्या लक्षणांचे निरीक्षण सुरू ठेवा.',
      gu: 'તમારો તાવ ઓછો થવો એ સકારાત્મક સંકેત છે. તમારા લક્ષણો પર નજર રાખવાનું ચાલુ રાખો.',
      kn: 'ನಿಮ್ಮ ಜ್ವರ ಕಡಿಮೆಯಾಗುತ್ತಿರುವುದು ಒಳ್ಳೆಯ ಸಂಕೇತವಾಗಿದೆ. ನಿಮ್ಮ ರೋಗಲಕ್ಷಣಗಳನ್ನು ಗಮನಿಸುವುದನ್ನು ಮುಂದುವರಿಸಿ.',
      ml: 'നിങ്ങളുടെ പനി കുറയുന്നത് നല്ല ലക്ഷണമാണ്. രോഗലക്ഷണങ്ങൾ ശ്രദ്ധിക്കുന്നത് തുടരുക.',
      pa: 'ਤੁਹਾਡਾ ਬੁਖਾਰ ਘਟਣਾ ਇੱਕ ਚੰਗਾ ਸੰਕੇਤ ਹੈ। ਆਪਣੇ ਲੱਛਣਾਂ ਦੀ ਨਿਗਰਾਨੀ ਜਾਰੀ ਰੱਖੋ।',
      or: 'ଆପଣଙ୍କ ଜ୍ୱର କମିବା ଏକ ସକାରାତ୍ମକ ସଙ୍କେତ। ଆପଣଙ୍କ ଲକ୍ଷଣ ଉପରେ ନଜର ରଖନ୍ତୁ।',
      as: 'আপোনাৰ জ্বৰ কমাটো এটা ইতিবাচক লক্ষণ। আপোনাৰ লক্ষণসমূহ নিৰীক্ষণ কৰি থাকক।',
    },
  },
  {
    triggers: [
      'take warm water steam twice daily and continue levocetirizine',
      'bukhar kam hona achhi recovery ka sign hai. khansi ke liye garam paani ka steam',
    ],
    translations: {
      en: 'Fever reduction is a positive sign of recovery. For cough, take warm water steam twice daily and continue Levocetirizine at night. If you experience breathing difficulty, contact immediately.',
      hi: 'बुखार कम होना सुधार का एक अच्छा संकेत है। खांसी के लिए दिन में दो बार गर्म पानी की भाप लें और रात में Levocetirizine जारी रखें। यदि सांस लेने में कठिनाई हो, तो तुरंत संपर्क करें।',
      hinglish: 'Bukhar kam hona achhi recovery ka sign hai. Khansi ke liye garam paani ka steam din mein 2 baar lijiye aur Levocetirizine raat ko jari rakhein. Agar saans lene mein takleef ho toh turant contact karein.',
      bn: 'জ্বর কমা সুস্থতার একটি ভালো লক্ষণ। কাশির জন্য দিনে দুবার গরম জলের ভাপ নিন এবং রাতে Levocetirizine চালিয়ে যান। শ্বাসকষ্ট হলে অবিলম্বে যোগাযোগ করুন।',
      ta: 'காய்ச்சல் குறைவது குணமடைவதற்கான நல்ல அறிகுறி. இருமலுக்கு தினமும் இருமுறை வெந்நீர் ஆவி பிடித்து இரவில் Levocetirizine தொடரவும். மூச்சுத் திணறல் ஏற்பட்டால் உடனே தொடர்பு கொள்ளவும்.',
      te: 'జ్వరం తగ్గడం కోలుకోవడానికి మంచి సంకేతం. దగ్గు కోసం రోజుకు రెండుసార్లు వేడి నీటి ఆవిరి పట్టి రాత్రి Levocetirizine కొనసాగించండి. శ్వాస ఇబ్బంది ఉంటే వెంటనే సంప్రదించండి.',
      mr: 'ताप कमी होणे हे बरे होण्याचे चांगले लक्षण आहे. खोकल्यासाठी दिवसातून दोनदा गरम पाण्याची वाफ घ्या आणि रात्री Levocetirizine सुरू ठेवा. श्वास घेण्यास त्रास झाल्यास त्वरित संपर्क साधा.',
      gu: 'તાવ ઘટવો એ સુધારાની સારી નિશાની છે. ઉધરસ માટે દિવસમાં બે વાર ગરમ પાણીનો નાસ લો અને રાત્રે Levocetirizine ચાલુ રાખો. શ્વાસ લેવામાં તકલીફ પડે તો તરત જ સંપર્ક કરો.',
      kn: 'ಜ್ವರ ಕಡಿಮೆಯಾಗುವುದು ಚೇತರಿಕೆಯ ಉತ್ತಮ ಸಂಕೇತವಾಗಿದೆ. ಕೆಮ್ಮಿಗೆ ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ ಬಿಸಿ ನೀರಿನ ಹಬೆ ತೆಗೆದುಕೊಳ್ಳಿ ಮತ್ತು ರಾತ್ರಿ Levocetirizine ಮುಂದುವರಿಸಿ. ಉಸಿರಾಟದ ತೊಂದರೆಯಾದರೆ ತಕ್ಷಣ ಸಂಪರ್ಕಿಸಿ.',
      ml: 'പനി കുറയുന്നത് രോഗമുക്തിയുടെ നല്ല ലക്ഷണമാണ്. ചുമയ്ക്ക് ദിവസവും രണ്ടുതവണ ചൂടുവെള്ളത്തിൽ ആവി പിടിക്കുകയും രാത്രി Levocetirizine തുടരുകയും ചെയ്യുക. ശ്വാസതടസ്സമുണ്ടായാൽ ഉടൻ ബന്ധപ്പെടുക.',
      pa: 'ਬੁਖਾਰ ਘਟਣਾ ਸਿਹਤ ਸੁਧਾਰ ਦਾ ਚੰਗਾ ਸੰਕੇਤ ਹੈ। ਖੰਘ ਲਈ ਦਿਨ ਵਿੱਚ ਦੋ ਵਾਰ ਗਰਮ ਪਾਣੀ ਦੀ ਭਾਫ਼ ਲਓ ਅਤੇ ਰਾਤ ਨੂੰ Levocetirizine ਜਾਰੀ ਰੱਖੋ। ਸਾਹ ਲੈਣ ਵਿੱਚ ਤਕਲੀਫ਼ ਹੋਵੇ ਤਾਂ ਤੁਰੰਤ ਸੰਪਰਕ ਕਰੋ।',
      or: 'ଜ୍ୱର କମିବା ସୁସ୍ଥ ହେବାର ଭଲ ସଙ୍କେତ। କାଶ ପାଇଁ ଦିନକୁ ଦୁଇଥର ଗରମ ପାଣିର ବାଷ୍ପ ନିଅନ୍ତୁ ଏବଂ ରାତିରେ Levocetirizine ଜାରି ରଖନ୍ତୁ। ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ ହେଲେ ତୁରନ୍ତ ଯୋଗାଯୋଗ କରନ୍ତୁ।',
      as: 'জ্বৰ কমাটো সুস্থ হোৱাৰ ভাল লক্ষণ। কাহৰ বাবে দিনত দুবাৰ গৰম পানীৰ ভাপ লওক আৰু ৰাতি Levocetirizine অব্যাহত ৰাখক। উশাহত কষ্ট পালে তৎক্ষণাত যোগাযোগ কৰক।',
    },
  },
  {
    triggers: [
      'continue warm fluids and prescribed rest',
      'garam paani aur rest jari rakhein',
      'गुनगुना पानी और आराम जारी रखें',
    ],
    translations: {
      en: 'Fever reduction is a positive sign. Continue warm fluids and prescribed rest.',
      hi: 'बुखार कम होना एक अच्छा संकेत है। गुनगुना पानी और आराम जारी रखें।',
      hinglish: 'Bukhar kam hona recovery ka achha sign hai. Garam paani aur rest jari rakhein.',
      bn: 'জ্বর কমে যাওয়া ভালো লক্ষণ। উষ্ণ তরল এবং বিশ্রাম চালিয়ে যান।',
      ta: 'காய்ச்சல் குறைவது நல்ல அறிகுறி. வெதுவெதுப்பான திரவங்கள் மற்றும் ஓய்வைத் தொடரவும்.',
      te: 'జ్వరం తగ్గడం మంచి సంకేతం. గోరువెచ్చని ద్రవాలు మరియు విశ్రాంతి కొనసాగించండి.',
      mr: 'ताप कमी होणे हे चांगले लक्षण आहे. कोमट पाणी आणि विश्रांती सुरू ठेवा.',
      gu: 'તાવ ઘટવો એ સારું ચિહ્ન છે. હૂંફાળું પાણી અને આરામ ચાલુ રાખો.',
      kn: 'ಜ್ವರ ಕಡಿಮೆಯಾಗುವುದು ಉತ್ತಮ ಸಂಕೇತ. ಬೆಚ್ಚಗಿನ ದ್ರವ ಮತ್ತು ವಿಶ್ರಾಂತಿ ಮುಂದುವರಿಸಿ.',
      ml: 'പനി കുറയുന്നത് നല്ല ലക്ഷണമാണ്. ചൂടുവെള്ളവും വിശ്രമവും തുടരുക.',
      pa: 'ਬੁਖਾਰ ਘਟਣਾ ਚੰਗਾ ਸੰਕੇਤ ਹੈ। ਕੋਸਾ ਪਾਣੀ ਅਤੇ ਆਰਾਮ ਜਾਰੀ ਰੱਖੋ।',
      or: 'ଜ୍ୱର କମିବା ଭଲ ସଙ୍କେତ। ଉଷୁମ ପାଣି ଏବଂ ବିଶ୍ରାମ ଜାରି ରଖନ୍ତୁ।',
      as: 'জ্বৰ কমাটো ভাল লক্ষণ। কুহুমীয়া পানী আৰু জিৰণি অব্যাহত ৰাখক।',
    },
  },
  {
    triggers: [
      'taking all prescribed medications on time',
      'samay par dawa',
      'medicines time par le raha',
    ],
    translations: {
      en: 'I am taking all prescribed medications on time as advised.',
      hi: 'मैं सलाह के अनुसार सभी निर्धारित दवाएं समय पर ले रहा/रही हूँ।',
      hinglish: 'Main advice ke mutabik sabhi prescribed medicines time par le raha/rahi hoon.',
      bn: 'আমি পরামর্শ অনুযায়ী সমস্ত নির্ধারিত ওষুধ সময়মতো নিচ্ছি।',
      ta: 'அறிவுறுத்தலின்படி நான் அனைத்து மருந்துகளையும் சரியான நேரத்தில் எடுத்துக்கொள்கிறேன்.',
      te: 'సలహా ప్రకారం నేను అన్ని మందులను సమయానికి తీసుకుంటున్నాను.',
      mr: 'सल्ल्यानुसार मी सर्व लिहून दिलेली औषधे वेळेवर घेत आहे.',
      gu: 'સલાહ મુજબ હું બધી સૂચવેલી દવાઓ સમયસર લઈ રહ્યો છું.',
      kn: 'ಸಲಹೆಯಂತೆ ನಾನು ಎಲ್ಲಾ ಔಷಧಿಗಳನ್ನು ಸಮಯಕ್ಕೆ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ.',
      ml: 'നിർദ്ദേശിച്ച പ്രകാരം ഞാൻ എല്ലാ മരുന്നുകളും കൃത്യസമയത്ത് കഴിക്കുന്നുണ്ട്.',
      pa: 'ਮੈਂ ਸਲਾਹ ਅਨੁਸਾਰ ਸਾਰੀਆਂ ਦਵਾਈਆਂ ਸਮੇਂ ਸਿਰ ਲੈ ਰਿਹਾ ਹਾਂ।',
      or: 'ପରାମର୍ଶ ଅନୁଯାୟୀ ମୁଁ ସମସ୍ତ ଔଷଧ ଠିକ୍ ସମୟରେ ନେଉଛି।',
      as: 'পৰামৰ্শ অনুসৰি মই সকলো ঔষধ সঠিক সময়ত খাই আছোঁ।',
    },
  },
  {
    triggers: [
      'feeling much better today compared to yesterday',
      'aaj kafi better feel',
      'काफी बेहतर महसूस हो रहा है',
    ],
    translations: {
      en: 'I am feeling much better today compared to yesterday, thank you.',
      hi: 'कल की तुलना में आज काफी बेहतर महसूस हो रहा है, धन्यवाद।',
      hinglish: 'Kal ke comparison mein aaj mujhe kafi better feel ho raha hai, thank you.',
      bn: 'গতকালের তুলনায় আজ আমি অনেক ভালো বোধ করছি, ধন্যবাদ।',
      ta: 'நேற்றை விட இன்று நான் மிகவும் நன்றாக உணர்கிறேன், நன்றி.',
      te: 'నిన్నటితో పోలిస్తే ఈ రోజు నాకు చాలా బాగుంది, ధన్యవాదాలు.',
      mr: 'कालच्या तुलनेत आज मला खूप बरे वाटत आहे, धन्यवाद.',
      gu: 'ગઈકાલ કરતાં આજે મને ઘણું સારું લાગે છે, આભાર.',
      kn: 'ನಿನ್ನೆಗಿಂತ ಇಂದು ನನಗೆ ತುಂಬಾ ಉತ್ತಮವಾಗಿದೆ, ಧನ್ಯవాದಗಳು.',
      ml: 'ഇന്നലെയേക്കാൾ ഇന്ന് വളരെ ഭേദമായി തോന്നുന്നു, നന്ദി.',
      pa: 'ਕੱਲ੍ਹ ਨਾਲੋਂ ਅੱਜ ਮੈਂ ਬਹੁਤ ਵਧੀਆ ਮਹਿਸੂਸ ਕਰ ਰਿਹਾ ਹਾਂ, ਧੰਨਵਾਦ।',
      or: 'ଗତକାଲି ତୁଳନାରେ ଆଜି ମୋତେ ବହୁତ ଭଲ ଲାଗୁଛି, ଧନ୍ୟବାଦ।',
      as: 'কালিতকৈ আজি মই বহুত ভাল অনুভৱ কৰিছোঁ, ধন্যবাদ।',
    },
  },
  {
    triggers: [
      'please take your medication after meals as prescribed',
      'khane ke baad apni medicine lein',
    ],
    translations: {
      en: 'Please take your medication after meals as prescribed.',
      hi: 'कृपया निर्धारित अनुसार भोजन के बाद अपनी दवा लें।',
      hinglish: 'Kripya advised schedule ke mutabik khane ke baad apni medicine lein.',
      bn: 'দয়া করে প্রেসক্রিপশন অনুযায়ী খাবারের পর ওষুধ খান।',
      ta: 'தயவுசெய்து பரிந்துரைக்கப்பட்டபடி உணவுக்குப் பிறகு மருந்தை உட்கொள்ளவும்.',
      te: 'దయచేసి సూచించిన విధంగా భోజనం తర్వాత మీ మందులను తీసుకోండి.',
      mr: 'कृपया सांगितल्याप्रमाणे जेवणानंतर तुमची औषधे घ्या.',
      gu: 'કૃપા કરીને સલાહ મુજબ જમ્યા પછી તમારી દવા લો.',
      kn: 'ದಯವಿಟ್ಟು ಸೂಚಿಸಿದಂತೆ ಊಟದ ನಂತರ ನಿಮ್ಮ ಔಷಧಿಯನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ.',
      ml: 'ദയവായി നിർദ്ദേശിച്ചതുപോലെ ഭക്ഷണത്തിന് ശേഷം മരുന്ന് കഴിക്കുക.',
      pa: 'ਕਿਰਪਾ ਕਰਕੇ ਦੱਸੇ ਅਨੁਸਾਰ ਖਾਣੇ ਤੋਂ ਬਾਅਦ ਆਪਣੀ ਦਵਾਈ ਲਓ।',
      or: 'ଦୟାକରି ପରାମର୍ଶ ଅନୁଯାୟୀ ଖାଇବା ପରେ ଆପଣଙ୍କ ଔଷଧ ନିଅନ୍ତୁ।',
      as: 'অনুগ্ৰহ কৰি নিৰ্দেশনা অনুসৰি খোৱাৰ পিছত আপোনাৰ ঔষধ খাওক।',
    },
  },
  {
    triggers: [
      'drink warm water and get plenty of rest',
      'garam paani piyein aur acchi tarah aaram karein',
      'गर्म पानी पिएं और पर्याप्त आराम करें',
    ],
    translations: {
      en: 'Drink warm water and get plenty of rest.',
      hi: 'गर्म पानी पिएं और पर्याप्त आराम करें।',
      hinglish: 'Garam paani piyein aur acchi tarah aaram karein.',
      bn: 'উষ্ণ জল পান করুন এবং পর্যাপ্ত বিশ্রাম নিন।',
      ta: 'வெதுவெதுப்பான தண்ணீர் குடித்து நன்றாக ஓய்வெடுக்கவும்.',
      te: 'గోరువెచ్చని నీరు తాగి తగినంత విశ్రాంతి తీసుకోండి.',
      mr: 'कोमट पाणी प्या आणि पुरेशी विश्रांती घ्या.',
      gu: 'હૂંફાળું પાણી પીવો અને પૂરતો આરામ કરો.',
      kn: 'ಬಿಸಿ ನೀರು ಕುಡಿಯಿರಿ ಮತ್ತು ಸಾಕಷ್ಟು ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ.',
      ml: 'ചൂടുവെള്ളം കുടിക്കുകയും ആവശ്യത്തിന് വിശ്രമിക്കുകയും ചെയ്യുക.',
      pa: 'ਕੋਸਾ ਪਾਣੀ ਪੀਓ ਅਤੇ ਪੂਰਾ ਆਰਾਮ ਕਰੋ।',
      or: 'ଗରମ ପାଣି ପିଅନ୍ତୁ ଏବଂ ପର୍ଯ୍ୟାପ୍ତ ବିଶ୍ରାମ ନିଅନ୍ତୁ।',
      as: 'কুহুমীয়া পানী খাওক আৰু পৰ্যাপ্ত বিশ্ৰাম লওক।',
    },
  },
];

export const clinicalMedicalDictionary: Record<string, Record<string, string>> = {
  'Tab Paracetamol 650mg TDS as needed for fever. Tab Levocetirizine 5mg OD at bedtime x 5 days. Steam inhalation twice daily.': {
    hi: 'बुखार के लिए आवश्यकतानुसार Tab Paracetamol 650mg TDS (दिन में 3 बार)। 5 दिनों के लिए रात को सोते समय Tab Levocetirizine 5mg OD (दिन में 1 बार)। दिन में दो बार भाप (भाप लेना) लें।',
    hinglish: 'Fever ke liye jarurat padne par Tab Paracetamol 650mg TDS (din mein 3 baar). 5 din tak sone se pehle Tab Levocetirizine 5mg OD. Din mein do baar steam lein.',
  },
  'Record daily voice updates. Follow up in clinic if fever persists beyond 3 days or shortness of breath develops.': {
    hi: 'दैनिक वॉइस अपडेट रिकॉर्ड करें। यदि बुखार 3 दिनों से अधिक बना रहता है या सांस लेने में कठिनाई होती है, तो क्लिनिक में परामर्श लें।',
    hinglish: 'Daily voice update record karein. Agar fever 3 din se zyada rahe ya saans lene mein takleef ho, toh clinic mein follow-up karein.',
  },
  'Acute Viral Upper Respiratory Infection': {
    hi: 'तीव्र वायरल ऊपरी श्वसन संक्रमण (Acute Viral Upper Respiratory Infection)',
    hinglish: 'Acute Viral Upper Respiratory Infection (Viral gala aur naak ka infection)',
  },
  'Acute Viral Bronchitis': {
    hi: 'एक्यूट वायरल ब्रोंकाइटिस (तीव्र श्वासनली की सूजन)',
    hinglish: 'Acute Viral Bronchitis',
  },
  'Viral Fever with Cough': {
    hi: 'खांसी के साथ वायरल बुखार',
    hinglish: 'Cough ke saath Viral Fever',
  },
  'Upper Respiratory Tract Infection': {
    hi: 'ऊपरी श्वसन पथ संक्रमण (URTI)',
    hinglish: 'Upper Respiratory Tract Infection (URTI)',
  },
  'High fever for 2 days': {
    hi: '2 दिनों से तेज बुखार',
    hinglish: '2 din se high fever',
  },
  'Dry cough': {
    hi: 'सूखी खांसी',
    hinglish: 'Dry cough (sukhi khansi)',
  },
  'Mild throat discomfort': {
    hi: 'गले में हल्की तकलीफ',
    hinglish: 'Gale mein halki takleef',
  },
  'Temperature spikes up to 101.4F in evenings': {
    hi: 'शाम को तापमान 101.4°F तक बढ़ जाता है',
    hinglish: 'Evening mein temperature 101.4F tak badh jaata hai',
  },
  'Dry, irritating cough worse at night': {
    hi: 'रात में सूखी और कष्टप्रद खांसी बढ़ जाती है',
    hinglish: 'Raat mein sukhi khansi zyada hoti hai',
  },
  'Drink warm water and get plenty of rest.': {
    hi: 'गर्म पानी पिएं और पर्याप्त आराम करें।',
    hinglish: 'Garam paani piyein aur acchi tarah aaram karein.',
  },
  'Please take your medication after meals as prescribed.': {
    hi: 'कृपया निर्धारित अनुसार भोजन के बाद अपनी दवा लें।',
    hinglish: 'Kripya doctor ki salah ke mutabik khane ke baad apni medicine lein.',
  },
  'Steam inhalation twice daily will relieve your cough.': {
    hi: 'दिन में दो बार भाप लेने से आपकी खांसी में आराम मिलेगा।',
    hinglish: 'Din mein do baar steam lene se khansi mein relief milega.',
  },
  'If you develop breathing difficulty or worsening symptoms, contact immediately.': {
    hi: 'यदि सांस लेने में कठिनाई हो या लक्षण बढ़ जाएं, तो तुरंत संपर्क करें।',
    hinglish: 'Agar saans lene mein dikkat ho ya symptoms badhein, toh turant contact karein.',
  },
  'As advised during consultation.': {
    hi: 'परामर्श के दौरान दी गई सलाह के अनुसार।',
    hinglish: 'Consultation ke dauraan di gayi advice ke mutabik.',
  },
  'Diagnosis recorded': {
    hi: 'निदान दर्ज किया गया',
    hinglish: 'Diagnosis recorded',
  },
  'Clinical Diagnosis Recorded': {
    hi: 'क्लिनिकल निदान दर्ज',
    hinglish: 'Clinical Diagnosis Recorded',
  },
};

export function getInstantMedicalTranslation(text: string, targetLanguage: string): string {
  if (!text || !text.trim()) return '';
  const langCode = normalizeLanguageCode(targetLanguage);
  if (langCode === 'en') return text;

  const trimmed = text.trim();

  if (clinicalMedicalDictionary[trimmed]?.[langCode]) {
    return clinicalMedicalDictionary[trimmed][langCode];
  }

  if (langCode === 'hi') {
    return trimmed
      .replace(/Tab\s+/gi, 'Tab ')
      .replace(/Cap\s+/gi, 'Cap ')
      .replace(/Syp\s+|Syrup\s+/gi, 'Syrup ')
      .replace(/\bas needed for fever\b/gi, 'बुखार के लिए आवश्यकतानुसार')
      .replace(/\bas needed\b/gi, 'आवश्यकतानुसार')
      .replace(/\bat bedtime\b/gi, 'रात को सोते समय')
      .replace(/\bafter meals|after food\b/gi, 'भोजन के बाद')
      .replace(/\bbefore meals|before food\b/gi, 'भोजन से पहले')
      .replace(/\btwice daily\b/gi, 'दिन में दो बार')
      .replace(/\bthrice daily\b/gi, 'दिन में तीन बार')
      .replace(/\bonce daily\b/gi, 'दिन में एक बार')
      .replace(/\bSteam inhalation\b/gi, 'भाप (Steam inhalation)')
      .replace(/\bRecord daily voice updates\b/gi, 'दैनिक वॉइस अपडेट रिकॉर्ड करें')
      .replace(/\bFollow up in clinic\b/gi, 'क्लिनिक में परामर्श लें')
      .replace(/\bif fever persists beyond (\d+) days\b/gi, 'यदि बुखार $1 दिनों से अधिक बना रहता है')
      .replace(/\bor shortness of breath develops\b/gi, 'या सांस लेने में कठिनाई होती है')
      .replace(/\bor breathing difficulty develops\b/gi, 'या सांस लेने में तकलीफ होती है')
      .replace(/\bx\s*(\d+)\s*days\b/gi, '$1 दिनों के लिए')
      .replace(/\bfor\s*(\d+)\s*days\b/gi, '$1 दिनों के लिए')
      .replace(/\bTDS\b/g, 'TDS (दिन में 3 बार)')
      .replace(/\bBD\b/g, 'BD (दिन में 2 बार)')
      .replace(/\bOD\b/g, 'OD (दिन में 1 बार)')
      .replace(/\bSOS\b/g, 'SOS (ज़रूरत पड़ने पर)');
  }

  return text;
}

export function translateOfflineClinicalText(
  text: string,
  targetLanguage: string,
  sourceLanguage?: string,
  roleContext?: 'patient_to_doctor' | 'doctor_to_patient' | 'medical_summary' | 'general'
): string {
  if (!text || !text.trim()) return '';
  const targetCode = normalizeLanguageCode(targetLanguage);
  if (sourceLanguage && normalizeLanguageCode(sourceLanguage) === targetCode) {
    return text;
  }

  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();

  // 1. Exact consultation dictionary
  if (clinicalMedicalDictionary[trimmed]?.[targetCode]) {
    return clinicalMedicalDictionary[trimmed][targetCode];
  }

  // 2. Multilingual phrase matrix
  for (const entry of multilingualPhraseMatrix) {
    const matchedTrigger = entry.triggers.some((t) => lower.includes(t.toLowerCase()));
    const matchedVariant = Object.values(entry.translations).some((v) => {
      const vl = v.toLowerCase();
      return (
        lower === vl ||
        lower.includes(vl.slice(0, Math.min(28, vl.length))) ||
        vl.includes(lower.slice(0, Math.min(28, lower.length)))
      );
    });
    if (matchedTrigger || matchedVariant) {
      return entry.translations[targetCode] || entry.translations.en;
    }
  }

  // 3. Semantic phrase synthesis preserving medical content
  if (targetCode === 'en') {
    const enText = trimmed
      .replace(/\bDoctor sahab\b|\bडॉक्टर साहब\b/gi, 'Doctor')
      .replace(/\bmera bukhar\b|\bbukhar\b|\bबुखार\b/gi, 'fever')
      .replace(/\bpehle se kaafi kam hai\b|\bpehle se kam hai\b|\bkam ho gaya hai\b|\bकम हो गया है\b|\bकम हुआ है\b/gi, 'has reduced significantly')
      .replace(/\blekin\b|\bपर\b|\bलेकिन\b/gi, 'but')
      .replace(/\bhalki khansi\b|\bहल्की खांसी\b/gi, 'mild cough')
      .replace(/\bkhansi\b|\bखांसी\b/gi, 'cough')
      .replace(/\babhi bhi ho rahi hai\b|\babhi bhi hai\b|\bअभी भी है\b|\bअभी भी हो रही है\b/gi, 'is still present')
      .replace(/\bsirdard\b|\bsir dard\b|\bसिरदर्द\b/gi, 'headache')
      .replace(/\bgaram paani\b|\bगर्म पानी\b/gi, 'warm water')
      .replace(/\baaram\b|\bआराम\b/gi, 'rest')
      .replace(/\bdawai\b|\bदवा\b|\bदवाई\b/gi, 'medication')
      .replace(/\bjari rakhein\b|\bजारी रखें\b/gi, 'continue')
      .replace(/\bkya mujhe\b|\bक्या मुझे\b/gi, 'should I')
      .replace(/\bcontinue karni hai\b/gi, 'continue it');
    if (enText !== trimmed) {
      return enText.charAt(0).toUpperCase() + enText.slice(1);
    }
  }

  if (targetCode === 'hinglish') {
    const hlText = trimmed
      .replace(/\bYour fever improving is a positive sign\.?/gi, 'Fever kam hona ek achha sign hai.')
      .replace(/\bFever reduction is a positive sign\.?/gi, 'Fever kam hona achha sign hai.')
      .replace(/\bContinue monitoring your symptoms\.?/gi, 'Apne symptoms monitor karte rahein.')
      .replace(/\bContinue your current medication\.?/gi, 'Apni current dawai jari rakhein.')
      .replace(/\bTake warm water and rest\.?/gi, 'Garam paani piyein aur aaram karein.')
      .replace(/\bDoctor, my fever has reduced/gi, 'Doctor, mera fever kam ho gaya hai')
      .replace(/\bmild cough is still present/gi, 'halki khansi abhi bhi hai')
      .replace(/\bfever\b/gi, 'bukhar')
      .replace(/\bcough\b/gi, 'khansi')
      .replace(/\bheadache\b/gi, 'sirdard')
      .replace(/\bwarm water\b/gi, 'garam paani')
      .replace(/\brest\b/gi, 'aaram')
      .replace(/\bmedication\b|\bmedicines\b/gi, 'dawai')
      .replace(/\bआपका बुखार कम होना/gi, 'Aapka bukhar kam hona')
      .replace(/\bमेरा बुखार कम हो गया है/gi, 'Mera bukhar kam ho gaya hai')
      .replace(/\bबुखार\b/g, 'bukhar')
      .replace(/\bखांसी\b/g, 'khansi')
      .replace(/\bआराम करें\b/g, 'aaram karein')
      .replace(/\bदवा\b/g, 'dawai');
    if (hlText !== trimmed) {
      return hlText;
    }
  }

  if (targetCode === 'hi') {
    const hiTranslated = getInstantMedicalTranslation(trimmed, 'hi')
      .replace(/\bfever\b/gi, 'बुखार')
      .replace(/\bcough\b/gi, 'खांसी')
      .replace(/\bheadache\b/gi, 'सिरदर्द')
      .replace(/\bwarm water\b/gi, 'गर्म पानी')
      .replace(/\brest\b/gi, 'आराम')
      .replace(/\bContinue monitoring your symptoms/gi, 'अपने लक्षणों की निगरानी जारी रखें')
      .replace(/\bis a positive sign/gi, 'एक सकारात्मक संकेत है');
    if (hiTranslated !== trimmed) {
      return hiTranslated;
    }
  }

  // 4. Contextual prefix across all 13 languages
  if (roleContext === 'doctor_to_patient') {
    const prefixMap: Record<string, string> = {
      en: `Doctor's Advice: ${trimmed}`,
      hi: `डॉक्टर की सलाह: ${trimmed}`,
      hinglish: `Doctor ki advice: ${trimmed}`,
      bn: `ডাক্তারের পরামর্শ: ${trimmed}`,
      ta: `மருத்துவரின் அறிவுரை: ${trimmed}`,
      te: `వైద్యుల సలహా: ${trimmed}`,
      mr: `डॉक्टरांचा सल्ला: ${trimmed}`,
      gu: `ડૉક્ટરની સલાહ: ${trimmed}`,
      kn: `ವೈದ್ಯರ ಸಲಹೆ: ${trimmed}`,
      ml: `ഡോക്ടറുടെ ഉപദേശം: ${trimmed}`,
      pa: `ਡਾਕਟਰ ਦੀ ਸਲਾਹ: ${trimmed}`,
      or: `ଡାକ୍ତରଙ୍କ ପରାମର୍ଶ: ${trimmed}`,
      as: `চিকিৎসকৰ পৰামৰ্শ: ${trimmed}`,
    };
    return prefixMap[targetCode] || trimmed;
  }

  if (roleContext === 'patient_to_doctor') {
    const prefixMap: Record<string, string> = {
      en: `Patient Message: ${trimmed}`,
      hi: `मरीज़ का संदेश: ${trimmed}`,
      hinglish: `Patient ka message: ${trimmed}`,
      bn: `রোগীর বার্তা: ${trimmed}`,
      ta: `நோயாளியின் செய்தி: ${trimmed}`,
      te: `రోగి సందేశం: ${trimmed}`,
      mr: `रुग्णाचा संदेश: ${trimmed}`,
      gu: `દર્દીનો સંદેશ: ${trimmed}`,
      kn: `ರೋಗಿಯ ಸಂದೇಶ: ${trimmed}`,
      ml: `രോഗിയുടെ സന്ദേശം: ${trimmed}`,
      pa: `ਮਰੀਜ਼ ਦਾ ਸੁਨੇਹਾ: ${trimmed}`,
      or: `ରୋଗୀଙ୍କ ବାର୍ତ୍ତା: ${trimmed}`,
      as: `ৰোগীৰ বাৰ্তা: ${trimmed}`,
    };
    return prefixMap[targetCode] || trimmed;
  }

  return trimmed;
}
