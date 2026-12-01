import { AppLanguage } from './types';

export interface MessagingTranslations {
  // Patient Dashboard Messages Tab
  patientMessagesTitle: string;
  patientMessagesBadge: string;
  patientMessagesSubtitle: string;
  doctorSelectorLabel: string;
  noConnectedDoctorTitle: string;
  noConnectedDoctorDesc: string;
  browseDoctorsBtn: string;
  newBadge: string;

  // Doctor Dashboard Messages Section
  doctorMessagesTitle: string;
  doctorMessagesBadge: string;
  doctorMessagesSubtitle: string; // Supports {name}
  replyToPatientBtn: string;

  // Chat Header & Channel
  connectedPatientBadge: string;
  physicianBadgeFallback: string;
  twoWayClinicalChannel: string;
  hospitalConsultationFallback: string;
  activeChannel: string;
  messagesCountLabel: string; // Supports {count}
  doctorPrefix: string;

  // Linked Update Banner (Doctor only)
  replyingRefBanner: string;
  clearLink: string;

  // States
  loadingConversation: string;
  noMessagesTitle: string;
  noMessagesDescPatient: string;
  noMessagesDescDoctor: string;

  // Message Bubbles & Role Labels
  youLabel: string;
  doctorRoleLabel: string;
  patientRoleLabel: string;
  reHealthUpdatePrefix: string;
  originalStatementLabel: string;
  originalPatientStatementLabel: string;
  translationLabel: string;
  originalReplyLabel: string;
  audioRecordedBadge: string;

  // Audio Controls & Tooltips
  playAudioBtn: string;
  playingAudioBtn: string;
  playOriginalAudio: string;
  playingOriginal: string;
  playTranslatedAudio: string;
  playingTranslation: string;
  listenTooltip: string;
  listenOriginalTooltip: string;
  listenTranslatedTooltip: string;

  // Optional Expandable & Status
  viewOriginalToggle: string;
  hideOriginalToggle: string;
  translatingLabel: string;
  translateBtn: string;
  readStatusTooltip: string;
  deliveredStatusTooltip: string;
  dismissBtn: string;

  // Doctor Composer Extras
  attachToUpdateLabel: string;
  generalMessageOption: string;
  updateOptionPrefix: string;
  suggestionsLabel: string;
  doctorQuickChips: string[];

  // Voice Recording & Composer
  listeningStatus: string; // Supports {lang}, {sec}
  stopRecording: string;
  transcribingPlaceholder: string;
  doctorComposerPlaceholder: string;
  patientComposerPlaceholder: string;
  charsSuffix: string;
  recordVoiceTooltip: string;
  stopRecordingTooltip: string;
  sendTooltip: string;
  voiceHint: string;
  failedToSendError: string;

  // Localized Language Names (so language tags respect the viewer's language without confusing Hinglish with Hindi)
  languageNames: Record<AppLanguage, string>;
}

const enLangNames: Record<AppLanguage, string> = {
  en: 'English',
  hi: 'Hindi',
  hinglish: 'Hinglish',
  bn: 'Bengali',
  ta: 'Tamil',
  te: 'Telugu',
  mr: 'Marathi',
  gu: 'Gujarati',
  kn: 'Kannada',
  ml: 'Malayalam',
  pa: 'Punjabi',
  or: 'Odia',
  as: 'Assamese',
};

export const messagingTranslations: Record<AppLanguage, MessagingTranslations> = {
  en: {
    patientMessagesTitle: 'Doctor Messages & Clinical Replies',
    patientMessagesBadge: 'Two-Way Channel',
    patientMessagesSubtitle: 'Receive replies from your doctor, listen to spoken audio advice, and ask follow-up questions using voice or text.',
    doctorSelectorLabel: 'Doctor:',
    noConnectedDoctorTitle: 'No Connected Doctor',
    noConnectedDoctorDesc: 'Connect with a specialist physician in the Doctors Directory to enable direct two-way messaging and voice replies.',
    browseDoctorsBtn: 'Browse Doctors Directory',
    newBadge: 'new',

    doctorMessagesTitle: 'Patient Communication & Two-Way Replies',
    doctorMessagesBadge: 'Live Two-Way Channel',
    doctorMessagesSubtitle: 'Reply to {name} using text or transcribed voice with audio playback and multilingual translation',
    replyToPatientBtn: 'Reply to Patient',

    connectedPatientBadge: 'Connected Patient',
    physicianBadgeFallback: 'Physician',
    twoWayClinicalChannel: 'Two-way clinical channel',
    hospitalConsultationFallback: 'Hospital Consultation',
    activeChannel: 'Active Channel',
    messagesCountLabel: '{count} messages',
    doctorPrefix: 'Dr.',

    replyingRefBanner: 'Replying in reference to Health Update:',
    clearLink: 'Clear Link',

    loadingConversation: 'Loading conversation...',
    noMessagesTitle: 'No messages yet',
    noMessagesDescPatient: 'Start the conversation with your doctor by typing a message or tapping the microphone below.',
    noMessagesDescDoctor: 'Start the two-way conversation by typing a clinical reply or using the voice microphone below.',

    youLabel: 'You',
    doctorRoleLabel: 'Doctor',
    patientRoleLabel: 'Patient',
    reHealthUpdatePrefix: 'Re: Health Update',
    originalStatementLabel: 'Original Statement',
    originalPatientStatementLabel: 'Original Patient Statement',
    translationLabel: 'Translation',
    originalReplyLabel: 'Original Doctor Reply',
    audioRecordedBadge: 'Audio Recorded',

    playAudioBtn: 'Listen',
    playingAudioBtn: 'Playing...',
    playOriginalAudio: 'Play Original Audio',
    playingOriginal: 'Playing Original...',
    playTranslatedAudio: 'Play Translated Audio',
    playingTranslation: 'Playing Translation...',
    listenTooltip: 'Listen to message audio',
    listenOriginalTooltip: 'Listen to original statement',
    listenTranslatedTooltip: 'Listen to translated message',

    viewOriginalToggle: 'View original reply',
    hideOriginalToggle: 'Hide original',
    translatingLabel: 'Translating...',
    translateBtn: 'Translate',
    readStatusTooltip: 'Read',
    deliveredStatusTooltip: 'Delivered',
    dismissBtn: 'Dismiss',

    attachToUpdateLabel: 'Attach to update:',
    generalMessageOption: '-- General Message --',
    updateOptionPrefix: 'Update',
    suggestionsLabel: 'Suggestions:',
    doctorQuickChips: [
      'Fever reduction is a positive sign. Continue warm fluids and prescribed rest.',
      'Please continue your current medication dosage and record an update tomorrow.',
      'Steam inhalation twice daily will help relieve the persistent cough.',
      'If you develop any difficulty breathing or high fever, contact immediately.',
    ],

    listeningStatus: 'Listening in {lang} ({sec}s)... Speak clearly into microphone',
    stopRecording: 'Stop Recording',
    transcribingPlaceholder: 'Transcribing your voice in real time...',
    doctorComposerPlaceholder: 'Type clinical reply or press microphone to record voice...',
    patientComposerPlaceholder: 'Type your message to your doctor or tap the microphone to speak...',
    charsSuffix: 'chars',
    recordVoiceTooltip: 'Record voice message',
    stopRecordingTooltip: 'Stop Recording',
    sendTooltip: 'Send message',
    voiceHint: 'Voice messages are automatically transcribed. You can edit the text before sending.',
    failedToSendError: 'Failed to send message. Please try again.',

    languageNames: enLangNames,
  },

  hinglish: {
    patientMessagesTitle: 'Doctor Messages & Replies',
    patientMessagesBadge: 'Two-Way Channel',
    patientMessagesSubtitle: 'Doctor ke replies receive karein, unki audio advice sunein aur voice ya text se follow-up questions poochhein.',
    doctorSelectorLabel: 'Doctor:',
    noConnectedDoctorTitle: 'Koi Doctor Connected Nahi Hai',
    noConnectedDoctorDesc: 'Direct two-way messaging aur voice replies ke liye Doctors Directory me jakar kisi doctor se connect karein.',
    browseDoctorsBtn: 'Doctors Directory Dekhein',
    newBadge: 'new',

    doctorMessagesTitle: 'Patient Communication & Two-Way Replies',
    doctorMessagesBadge: 'Live Two-Way Channel',
    doctorMessagesSubtitle: '{name} ko text ya voice se reply karein audio playback aur multilingual translation ke sath.',
    replyToPatientBtn: 'Patient ko Reply Karein',

    connectedPatientBadge: 'Connected Patient',
    physicianBadgeFallback: 'Doctor',
    twoWayClinicalChannel: 'Two-way clinical channel',
    hospitalConsultationFallback: 'Hospital Consultation',
    activeChannel: 'Active Channel',
    messagesCountLabel: '{count} messages',
    doctorPrefix: 'Dr.',

    replyingRefBanner: 'Health Update ke reference me reply:',
    clearLink: 'Link Hatayein',

    loadingConversation: 'Conversation load ho rahi hai...',
    noMessagesTitle: 'Abhi koi messages nahi hain',
    noMessagesDescPatient: 'Neeche message type karke ya mic dabakar apne doctor se baat shuru karein.',
    noMessagesDescDoctor: 'Neeche clinical reply type karke ya mic use karke conversation shuru karein.',

    youLabel: 'Aap',
    doctorRoleLabel: 'Doctor',
    patientRoleLabel: 'Patient',
    reHealthUpdatePrefix: 'Re: Health Update',
    originalStatementLabel: 'Original Statement',
    originalPatientStatementLabel: 'Original Patient Statement',
    translationLabel: 'Translation',
    originalReplyLabel: 'Original Doctor Reply',
    audioRecordedBadge: 'Audio Recorded',

    playAudioBtn: 'Audio Sunein',
    playingAudioBtn: 'Audio chal raha hai...',
    playOriginalAudio: 'Original Audio Sunein',
    playingOriginal: 'Original Audio chal raha hai...',
    playTranslatedAudio: 'Translated Audio Sunein',
    playingTranslation: 'Translation chal raha hai...',
    listenTooltip: 'Message ka audio sunein',
    listenOriginalTooltip: 'Original statement ka audio sunein',
    listenTranslatedTooltip: 'Translated message ka audio sunein',

    viewOriginalToggle: 'Original reply dekhein',
    hideOriginalToggle: 'Original chhupayein',
    translatingLabel: 'Translate ho raha hai...',
    translateBtn: 'Translate Karein',
    readStatusTooltip: 'Padha gaya',
    deliveredStatusTooltip: 'Bhej diya gaya',
    dismissBtn: 'Hatayein',

    attachToUpdateLabel: 'Update se link karein:',
    generalMessageOption: '-- General Message --',
    updateOptionPrefix: 'Update',
    suggestionsLabel: 'Suggestions:',
    doctorQuickChips: [
      'Bukhar kam hona recovery ka achha sign hai. Garam paani aur rest jari rakhein.',
      'Kripya apni current dawai ka dosage jari rakhein aur kal naya update record karein.',
      'Din me do baar steam inhalation lene se khansi me aaram milega.',
      'Agar saans lene me dikkat ya tez bukhar ho toh turant contact karein.',
    ],

    listeningStatus: '{lang} me sun raha hoon ({sec}s)... Mic me clearly bolein',
    stopRecording: 'Recording Rokein',
    transcribingPlaceholder: 'Aapki aawaz real-time transcribe ho rahi hai...',
    doctorComposerPlaceholder: 'Clinical reply type karein ya bolne ke liye mic dabayein...',
    patientComposerPlaceholder: 'Doctor ko apna message type karein ya bolne ke liye mic dabayein...',
    charsSuffix: 'chars',
    recordVoiceTooltip: 'Voice message record karein',
    stopRecordingTooltip: 'Recording Rokein',
    sendTooltip: 'Message bhejein',
    voiceHint: 'Voice messages automatically transcribe hote hain. Bhejne se pehle aap text edit kar sakte hain.',
    failedToSendError: 'Message send nahi ho paya. Kripya dobara try karein.',

    languageNames: enLangNames,
  },

  hi: {
    patientMessagesTitle: 'डॉक्टर के संदेश एवं उत्तर',
    patientMessagesBadge: 'द्वि-पक्षीय चैनल',
    patientMessagesSubtitle: 'अपने डॉक्टर से उत्तर प्राप्त करें, ऑडियो सलाह सुनें और आवाज़ या टेक्स्ट से सवाल पूछें।',
    doctorSelectorLabel: 'डॉक्टर:',
    noConnectedDoctorTitle: 'कोई डॉक्टर जुड़ा नहीं है',
    noConnectedDoctorDesc: 'सीधे संदेश और वॉइस उत्तर के लिए डॉक्टर डायरेक्टरी में किसी विशेषज्ञ डॉक्टर से जुड़ें।',
    browseDoctorsBtn: 'डॉक्टर डायरेक्टरी देखें',
    newBadge: 'नया',

    doctorMessagesTitle: 'मरीज़ संवाद एवं द्वि-पक्षीय उत्तर',
    doctorMessagesBadge: 'लाइव द्वि-पक्षीय चैनल',
    doctorMessagesSubtitle: '{name} को टेक्स्ट या ट्रांसक्राइब्ड आवाज़ में ऑडियो प्लेबैक और बहुभाषी अनुवाद के साथ उत्तर दें',
    replyToPatientBtn: 'मरीज़ को उत्तर दें',

    connectedPatientBadge: 'जुड़े हुए मरीज़',
    physicianBadgeFallback: 'चिकित्सक',
    twoWayClinicalChannel: 'द्वि-पक्षीय क्लिनिकल चैनल',
    hospitalConsultationFallback: 'अस्पताल परामर्श',
    activeChannel: 'सक्रिय चैनल',
    messagesCountLabel: '{count} संदेश',
    doctorPrefix: 'डॉ.',

    replyingRefBanner: 'स्वास्थ्य अपडेट के संदर्भ में उत्तर:',
    clearLink: 'लिंक हटाएँ',

    loadingConversation: 'बातचीत लोड हो रही है...',
    noMessagesTitle: 'अभी कोई संदेश नहीं है',
    noMessagesDescPatient: 'नीचे संदेश लिखकर या माइक दबाकर अपने डॉक्टर से बातचीत शुरू करें।',
    noMessagesDescDoctor: 'नीचे क्लिनिकल उत्तर लिखकर या माइक का उपयोग करके बातचीत शुरू करें।',

    youLabel: 'आप',
    doctorRoleLabel: 'डॉक्टर',
    patientRoleLabel: 'मरीज़',
    reHealthUpdatePrefix: 'संदर्भ: स्वास्थ्य अपडेट',
    originalStatementLabel: 'मूल कथन',
    originalPatientStatementLabel: 'मरीज़ का मूल कथन',
    translationLabel: 'अनुवाद',
    originalReplyLabel: 'डॉक्टर का मूल उत्तर',
    audioRecordedBadge: 'ऑडियो रिकॉर्डेड',

    playAudioBtn: 'ऑडियो सुनें',
    playingAudioBtn: 'चल रहा है...',
    playOriginalAudio: 'मूल ऑडियो सुनें',
    playingOriginal: 'मूल ऑडियो चल रहा है...',
    playTranslatedAudio: 'अनुवादित ऑडियो सुनें',
    playingTranslation: 'अनुवाद चल रहा है...',
    listenTooltip: 'संदेश का ऑडियो सुनें',
    listenOriginalTooltip: 'मूल कथन का ऑडियो सुनें',
    listenTranslatedTooltip: 'अनुवादित संदेश का ऑडियो सुनें',

    viewOriginalToggle: 'मूल उत्तर देखें',
    hideOriginalToggle: 'मूल छिपाएँ',
    translatingLabel: 'अनुवाद हो रहा है...',
    translateBtn: 'अनुवाद करें',
    readStatusTooltip: 'पढ़ा गया',
    deliveredStatusTooltip: 'भेजा गया',
    dismissBtn: 'हटाएँ',

    attachToUpdateLabel: 'अपडेट से जोड़ें:',
    generalMessageOption: '-- सामान्य संदेश --',
    updateOptionPrefix: 'अपडेट',
    suggestionsLabel: 'सुझाव:',
    doctorQuickChips: [
      'बुखार कम होना एक अच्छा संकेत है। गुनगुना पानी और आराम जारी रखें।',
      'कृपया अपनी वर्तमान दवा जारी रखें और कल एक नया अपडेट रिकॉर्ड करें।',
      'दिन में दो बार भाप लेने से लगातार खांसी में राहत मिलेगी।',
      'यदि सांस लेने में कठिनाई या तेज़ बुखार हो, तो तुरंत संपर्क करें।',
    ],

    listeningStatus: '{lang} में सुन रहा हूँ ({sec}s)... माइक में स्पष्ट बोलें',
    stopRecording: 'रिकॉर्डिंग रोकें',
    transcribingPlaceholder: 'आपकी आवाज़ रीयल-टाइम में लिखी जा रही है...',
    doctorComposerPlaceholder: 'क्लिनिकल उत्तर लिखें या आवाज़ रिकॉर्ड करने के लिए माइक दबाएँ...',
    patientComposerPlaceholder: 'डॉक्टर को अपना संदेश लिखें या बोलने के लिए माइक दबाएँ...',
    charsSuffix: 'अक्षर',
    recordVoiceTooltip: 'वॉइस संदेश रिकॉर्ड करें',
    stopRecordingTooltip: 'रिकॉर्डिंग रोकें',
    sendTooltip: 'संदेश भेजें',
    voiceHint: 'वॉइस संदेश स्वतः लिखे जाते हैं। भेजने से पहले आप टेक्स्ट संपादित कर सकते हैं।',
    failedToSendError: 'संदेश भेजा नहीं जा सका। कृपया पुनः प्रयास करें।',

    languageNames: {
      en: 'अंग्रेज़ी',
      hi: 'हिंदी',
      hinglish: 'हिंग्लिश',
      bn: 'बंगाली',
      ta: 'तमिल',
      te: 'तेलुगु',
      mr: 'मराठी',
      gu: 'गुजराती',
      kn: 'कन्नड़',
      ml: 'मलयालम',
      pa: 'पंजाबी',
      or: 'उड़िया',
      as: 'असमिया',
    },
  },

  bn: {
    patientMessagesTitle: 'ডাক্তারের বার্তা ও উত্তর',
    patientMessagesBadge: 'দ্বিমুখী চ্যানেল',
    patientMessagesSubtitle: 'আপনার ডাক্তারের উত্তর পান, অডিও পরামর্শ শুনুন এবং ভয়েস বা টেক্সটে প্রশ্ন করুন।',
    doctorSelectorLabel: 'ডাক্তার:',
    noConnectedDoctorTitle: 'কোনো ডাক্তার সংযুক্ত নেই',
    noConnectedDoctorDesc: 'সরাসরি বার্তা ও ভয়েস উত্তরের জন্য ডাক্তার ডিরেক্টরি থেকে একজন বিশেষজ্ঞের সাথে যুক্ত হোন।',
    browseDoctorsBtn: 'ডাক্তার ডিরেক্টরি দেখুন',
    newBadge: 'নতুন',

    doctorMessagesTitle: 'রোগীর যোগাযোগ ও দ্বিমুখী উত্তর',
    doctorMessagesBadge: 'লাইভ দ্বিমুখী চ্যানেল',
    doctorMessagesSubtitle: 'অডিও প্লেব্যাক এবং বহুভাষিক অনুবাদ সহ {name}-কে টেক্সট বা ভয়েসে উত্তর দিন',
    replyToPatientBtn: 'রোগীকে উত্তর দিন',

    connectedPatientBadge: 'সংযুক্ত রোগী',
    physicianBadgeFallback: 'চিকিৎসক',
    twoWayClinicalChannel: 'দ্বিমুখী ক্লিনিক্যাল চ্যানেল',
    hospitalConsultationFallback: 'হাসপাতাল পরামর্শ',
    activeChannel: 'সক্রিয় চ্যানেল',
    messagesCountLabel: '{count}টি বার্তা',
    doctorPrefix: 'ডাঃ',

    replyingRefBanner: 'স্বাস্থ্য আপডেটের সাপেক্ষে উত্তর:',
    clearLink: 'লিঙ্ক সরান',

    loadingConversation: 'কথোপকথন লোড হচ্ছে...',
    noMessagesTitle: 'এখনো কোনো বার্তা নেই',
    noMessagesDescPatient: 'নিচে বার্তা লিখে বা মাইক্রোফোন ট্যাপ করে আপনার ডাক্তারের সাথে কথা শুরু করুন।',
    noMessagesDescDoctor: 'নিচে ক্লিনিক্যাল উত্তর লিখে বা মাইক্রোফোন ব্যবহার করে কথোপকথন শুরু করুন।',

    youLabel: 'আপনি',
    doctorRoleLabel: 'ডাক্তার',
    patientRoleLabel: 'রোগী',
    reHealthUpdatePrefix: 'প্রসঙ্গ: স্বাস্থ্য আপডেট',
    originalStatementLabel: 'মূল বক্তব্য',
    originalPatientStatementLabel: 'রোগীর মূল বক্তব্য',
    translationLabel: 'অনুবাদ',
    originalReplyLabel: 'ডাক্তারের মূল উত্তর',
    audioRecordedBadge: 'অডিও রেকর্ড করা হয়েছে',

    playAudioBtn: 'শুনুন',
    playingAudioBtn: 'চলছে...',
    playOriginalAudio: 'মূল অডিও শুনুন',
    playingOriginal: 'মূল অডিও চলছে...',
    playTranslatedAudio: 'অনূদিত অডিও শুনুন',
    playingTranslation: 'অনুবাদ চলছে...',
    listenTooltip: 'বার্তার অডিও শুনুন',
    listenOriginalTooltip: 'মূল বক্তব্যের অডিও শুনুন',
    listenTranslatedTooltip: 'অনূদিত বার্তার অডিও শুনুন',

    viewOriginalToggle: 'মূল উত্তর দেখুন',
    hideOriginalToggle: 'মূল লুকান',
    translatingLabel: 'অনুবাদ হচ্ছে...',
    translateBtn: 'অনুবাদ করুন',
    readStatusTooltip: 'পঠিত',
    deliveredStatusTooltip: 'প্রেরিত',
    dismissBtn: 'বাতিল',

    attachToUpdateLabel: 'আপডেটের সাথে যুক্ত করুন:',
    generalMessageOption: '-- সাধারণ বার্তা --',
    updateOptionPrefix: 'আপডেট',
    suggestionsLabel: 'পরামর্শ:',
    doctorQuickChips: [
      'জ্বর কমে যাওয়া একটি ভালো লক্ষণ। উষ্ণ তরল ও বিশ্রাম চালিয়ে যান।',
      'দয়া করে বর্তমান ওষুধ চালিয়ে যান এবং আগামীকাল একটি আপডেট রেকর্ড করুন।',
      'দিনে দুবার ভাপ নিলে কাশিতে আরাম পাবেন।',
      'শ্বাসকষ্ট বা উচ্চ জ্বর হলে অবিলম্বে যোগাযোগ করুন।',
    ],

    listeningStatus: '{lang} ভাষায় শোনা হচ্ছে ({sec}s)... মাইক্রোফোনে স্পষ্ট বলুন',
    stopRecording: 'রেকর্ডিং বন্ধ করুন',
    transcribingPlaceholder: 'আপনার কথা রিয়েল-টাইমে লেখা হচ্ছে...',
    doctorComposerPlaceholder: 'ক্লিনিক্যাল উত্তর লিখুন বা ভয়েস রেকর্ড করতে মাইক চাপুন...',
    patientComposerPlaceholder: 'আপনার ডাক্তারকে বার্তা লিখুন বা কথা বলতে মাইক্রোফোন চাপুন...',
    charsSuffix: 'অক্ষর',
    recordVoiceTooltip: 'ভয়েস বার্তা রেকর্ড করুন',
    stopRecordingTooltip: 'রেকর্ডিং বন্ধ করুন',
    sendTooltip: 'বার্তা পাঠান',
    voiceHint: 'ভয়েস বার্তা স্বয়ংক্রিয়ভাবে লিখিত হয়। পাঠানোর আগে আপনি টেক্সট সম্পাদনা করতে পারেন।',
    failedToSendError: 'বার্তা পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',

    languageNames: {
      en: 'ইংরেজি',
      hi: 'হিন্দি',
      hinglish: 'হিংলিশ',
      bn: 'বাংলা',
      ta: 'তামিল',
      te: 'তেলুগু',
      mr: 'মারাঠি',
      gu: 'গুজরাটি',
      kn: 'কন্নড়',
      ml: 'মালায়ালাম',
      pa: 'পাঞ্জাবি',
      or: 'ওড়িয়া',
      as: 'অসমীয়া',
    },
  },

  ta: {
    patientMessagesTitle: 'மருத்துவர் செய்திகள் & பதில்கள்',
    patientMessagesBadge: 'இருவழித் தொடர்பு',
    patientMessagesSubtitle: 'மருத்துவரின் பதில்களைப் பெறுங்கள், ஆடியோ ஆலோசனையைக் கேளுங்கள், குரல் அல்லது உரை மூலம் கேள்விகள் கேளுங்கள்.',
    doctorSelectorLabel: 'மருத்துவர்:',
    noConnectedDoctorTitle: 'மருத்துவர் இணைக்கப்படவில்லை',
    noConnectedDoctorDesc: 'நேரடி செய்திகள் மற்றும் குரல் பதில்களுக்கு மருத்துவர் அடைவில் ஒரு மருத்துவருடன் இணையுங்கள்.',
    browseDoctorsBtn: 'மருத்துவர் அடைவைப் பார்க்கவும்',
    newBadge: 'புதியது',

    doctorMessagesTitle: 'நோயாளி தொடர்பு & இருவழிப் பதில்கள்',
    doctorMessagesBadge: 'நேரடி இருவழித் தொடர்பு',
    doctorMessagesSubtitle: 'ஆடியோ மற்றும் பன்மொழி மொழிபெயர்ப்புடன் {name}-க்கு உரை அல்லது குரல் மூலம் பதிலளிக்கவும்',
    replyToPatientBtn: 'நோயாளிக்குப் பதிலளி',

    connectedPatientBadge: 'இணைக்கப்பட்ட நோயாளி',
    physicianBadgeFallback: 'மருத்துவர்',
    twoWayClinicalChannel: 'இருவழி மருத்துவத் தொடர்பு',
    hospitalConsultationFallback: 'மருத்துவமனை ஆலோசனை',
    activeChannel: 'செயலில் உள்ளது',
    messagesCountLabel: '{count} செய்திகள்',
    doctorPrefix: 'டாக்டர்',

    replyingRefBanner: 'சுகாதாரத் தகவலுக்கான பதில்:',
    clearLink: 'இணைப்பை நீக்கு',

    loadingConversation: 'உரையாடல் ஏற்றப்படுகிறது...',
    noMessagesTitle: 'செய்திகள் எதுவும் இல்லை',
    noMessagesDescPatient: 'கீழே செய்தியைத் தட்டச்சு செய்து அல்லது மைக்ரோஃபோனைத் தட்டி மருத்துவருடன் பேசத் தொடங்குங்கள்.',
    noMessagesDescDoctor: 'கீழே மருத்துவப் பதிலைத் தட்டச்சு செய்து அல்லது மைக்ரோஃபோனைப் பயன்படுத்தித் தொடங்குங்கள்.',

    youLabel: 'நீங்கள்',
    doctorRoleLabel: 'மருத்துவர்',
    patientRoleLabel: 'நோயாளி',
    reHealthUpdatePrefix: 'பதில்: சுகாதார தகவல்',
    originalStatementLabel: 'அசல் வாக்குமூலம்',
    originalPatientStatementLabel: 'நோயாளியின் அசல் தகவல்',
    translationLabel: 'மொழிபெயர்ப்பு',
    originalReplyLabel: 'மருத்துவரின் அசல் பதில்',
    audioRecordedBadge: 'ஆடியோ பதிவு செய்யப்பட்டது',

    playAudioBtn: 'கேளுங்கள்',
    playingAudioBtn: 'ஒலிக்கிறது...',
    playOriginalAudio: 'அசல் ஆடியோவைக் கேளுங்கள்',
    playingOriginal: 'அசல் ஒலிக்கிறது...',
    playTranslatedAudio: 'மொழிபெயர்ப்பு ஆடியோவைக் கேளுங்கள்',
    playingTranslation: 'மொழிபெயர்ப்பு ஒலிக்கிறது...',
    listenTooltip: 'செய்தி ஆடியோவைக் கேளுங்கள்',
    listenOriginalTooltip: 'அசல் தகவலைக் கேளுங்கள்',
    listenTranslatedTooltip: 'மொழிபெயர்க்கப்பட்ட செய்தியைக் கேளுங்கள்',

    viewOriginalToggle: 'அசல் பதிலைக் காண்க',
    hideOriginalToggle: 'அசலை மறை',
    translatingLabel: 'மொழிபெயர்க்கிறது...',
    translateBtn: 'மொழிபெயர்',
    readStatusTooltip: 'படிக்கப்பட்டது',
    deliveredStatusTooltip: 'அனுப்பப்பட்டது',
    dismissBtn: 'மூடு',

    attachToUpdateLabel: 'தகவலுடன் இணை:',
    generalMessageOption: '-- பொதுவான செய்தி --',
    updateOptionPrefix: 'தகவல்',
    suggestionsLabel: 'பரிந்துரைகள்:',
    doctorQuickChips: [
      'காய்ச்சல் குறைவது நல்ல அறிகுறி. வெதுவெதுப்பான நீர் மற்றும் ஓய்வைத் தொடரவும்.',
      'தற்போதைய மருந்துகளைத் தொடர்ந்து எடுத்து, நாளை புதிய தகவலைப் பதிவு செய்யவும்.',
      'தினமும் இருமுறை ஆவி பிடிப்பது இருமலைக் குறைக்கும்.',
      'மூச்சுத் திணறல் அல்லது அதிக காய்ச்சல் ஏற்பட்டால் உடனடியாகத் தொடர்பு கொள்ளவும்.',
    ],

    listeningStatus: '{lang} மொழியில் கேட்கிறது ({sec}s)... மைக்ரோஃபோனில் தெளிவாகப் பேசவும்',
    stopRecording: 'பதிவை நிறுத்து',
    transcribingPlaceholder: 'உங்கள் குரல் உடனுக்குடன் எழுத்தாகிறது...',
    doctorComposerPlaceholder: 'மருத்துவப் பதிலை எழுதுங்கள் அல்லது பேச மைக்ரோஃபோனை அழுத்துங்கள்...',
    patientComposerPlaceholder: 'மருத்துவருக்குச் செய்தியை எழுதுங்கள் அல்லது பேச மைக்ரோஃபோனைத் தட்டுங்கள்...',
    charsSuffix: 'எழுத்துக்கள்',
    recordVoiceTooltip: 'குரல் செய்தியைப் பதிவு செய்',
    stopRecordingTooltip: 'பதிவை நிறுத்து',
    sendTooltip: 'செய்தியை அனுப்பு',
    voiceHint: 'குரல் செய்திகள் தானாக எழுத்தாக மாற்றப்படும். அனுப்பும் முன் நீங்கள் திருத்தலாம்.',
    failedToSendError: 'செய்தி அனுப்ப முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',

    languageNames: {
      en: 'ஆங்கிலம்',
      hi: 'இந்தி',
      hinglish: 'ஹிங்கிலிஷ்',
      bn: 'வங்காளம்',
      ta: 'தமிழ்',
      te: 'தெலுங்கு',
      mr: 'மராத்தி',
      gu: 'குஜராத்தி',
      kn: 'கன்னடம்',
      ml: 'மலையாளம்',
      pa: 'பஞ்சாபி',
      or: 'ஒடியா',
      as: 'அசாமிஸ்',
    },
  },

  te: {
    patientMessagesTitle: 'డాక్టర్ సందేశాలు & సమాధానాలు',
    patientMessagesBadge: 'ద్విముఖ ఛానల్',
    patientMessagesSubtitle: 'మీ డాక్టర్ నుండి సమాధానాలు పొందండి, ఆడియో సలహా వినండి మరియు వాయిస్ లేదా టెక్స్ట్ ద్వారా ప్రశ్నలు అడగండి.',
    doctorSelectorLabel: 'డాక్టర్:',
    noConnectedDoctorTitle: 'కనెక్ట్ అయిన డాక్టర్ లేరు',
    noConnectedDoctorDesc: 'నేరుగా సందేశాలు మరియు వాయిస్ సమాధానాల కోసం డాక్టర్ డైరెక్టరీలో నిపుణుడితో కనెక్ట్ అవ్వండి.',
    browseDoctorsBtn: 'డాక్టర్ డైరెక్టరీ చూడండి',
    newBadge: 'కొత్తది',

    doctorMessagesTitle: 'రోగి కమ్యూనికేషన్ & ద్విముఖ సమాధానాలు',
    doctorMessagesBadge: 'లైవ్ ద్విముఖ ఛానల్',
    doctorMessagesSubtitle: 'ఆడియో ప్లేబ్యాక్ మరియు బహుభాషా అనువాదంతో {name} కు టెక్స్ట్ లేదా వాయిస్ ద్వారా సమాధానం ఇవ్వండి',
    replyToPatientBtn: 'రోగికి సమాధానం ఇవ్వండి',

    connectedPatientBadge: 'కనెక్ట్ అయిన రోగి',
    physicianBadgeFallback: 'వైద్యుడు',
    twoWayClinicalChannel: 'ద్విముఖ క్లినికల్ ఛానల్',
    hospitalConsultationFallback: 'హాస్పిటల్ సంప్రదింపు',
    activeChannel: 'యాక్టివ్ ఛానల్',
    messagesCountLabel: '{count} సందేశాలు',
    doctorPrefix: 'డా.',

    replyingRefBanner: 'ఆరోగ్య అప్‌డేట్‌కు సంబంధించిన సమాధానం:',
    clearLink: 'లింక్ తొలగించు',

    loadingConversation: 'సంభాషణ లోడ్ అవుతోంది...',
    noMessagesTitle: 'ఇంకా సందేశాలు లేవు',
    noMessagesDescPatient: 'క్రింద సందేశం టైప్ చేసి లేదా మైక్రోఫోన్ నొక్కి మీ డాక్టర్‌తో మాట్లాడటం ప్రారంభించండి.',
    noMessagesDescDoctor: 'క్రింద క్లినికల్ సమాధానం టైప్ చేసి లేదా మైక్రోఫోన్ ఉపయోగించి ప్రారంభించండి.',

    youLabel: 'మీరు',
    doctorRoleLabel: 'డాక్టర్',
    patientRoleLabel: 'రోగి',
    reHealthUpdatePrefix: 'విషయం: ఆరోగ్య అప్‌డేట్',
    originalStatementLabel: 'అసలు ప్రకటన',
    originalPatientStatementLabel: 'రోగి అసలు ప్రకటన',
    translationLabel: 'అనువాదం',
    originalReplyLabel: 'డాక్టర్ అసలు సమాధానం',
    audioRecordedBadge: 'ఆడియో రికార్డ్ చేయబడింది',

    playAudioBtn: 'వినండి',
    playingAudioBtn: 'ప్లే అవుతోంది...',
    playOriginalAudio: 'అసలు ఆడియో వినండి',
    playingOriginal: 'అసలు ఆడియో నడుస్తోంది...',
    playTranslatedAudio: 'అనువాద ఆడియో వినండి',
    playingTranslation: 'అనువాదం నడుస్తోంది...',
    listenTooltip: 'సందేశం ఆడియో వినండి',
    listenOriginalTooltip: 'అసలు ప్రకటన ఆడియో వినండి',
    listenTranslatedTooltip: 'అనువదించిన సందేశం వినండి',

    viewOriginalToggle: 'అసలు సమాధానం చూడండి',
    hideOriginalToggle: 'అసలు దాచు',
    translatingLabel: 'అనువదిస్తోంది...',
    translateBtn: 'అనువదించు',
    readStatusTooltip: 'చదివారు',
    deliveredStatusTooltip: 'పంపబడింది',
    dismissBtn: 'తొలగించు',

    attachToUpdateLabel: 'అప్‌డేట్‌కు జతచేయి:',
    generalMessageOption: '-- సాధారణ సందేశం --',
    updateOptionPrefix: 'అప్‌డేట్',
    suggestionsLabel: 'సూచనలు:',
    doctorQuickChips: [
      'జ్వరం తగ్గడం మంచి సంకేతం. గోరువెచ్చని నీరు మరియు విశ్రాంతిని కొనసాగించండి.',
      'దయచేసి ప్రస్తుత మందులను కొనసాగించి రేపు మళ్లీ అప్‌డేట్ రికార్డ్ చేయండి.',
      'రోజుకు రెండుసార్లు ఆవిరి పట్టడం వల్ల దగ్గు తగ్గుతుంది.',
      'శ్వాస తీసుకోవడంలో ఇబ్బంది లేదా అధిక జ్వరం ఉంటే వెంటనే సంప్రదించండి.',
    ],

    listeningStatus: '{lang} లో వింటోంది ({sec}s)... మైక్రోఫోన్‌లో స్పష్టంగా మాట్లాడండి',
    stopRecording: 'రికార్డింగ్ ఆపండి',
    transcribingPlaceholder: 'మీ వాయిస్ రియల్ టైమ్‌లో టెక్స్ట్‌గా మారుతోంది...',
    doctorComposerPlaceholder: 'సమాధానం టైప్ చేయండి లేదా మాట్లాడటానికి మైక్ నొక్కండి...',
    patientComposerPlaceholder: 'మీ డాక్టర్‌కు సందేశం టైప్ చేయండి లేదా మాట్లాడటానికి మైక్రోఫోన్ నొక్కండి...',
    charsSuffix: 'అక్షరాలు',
    recordVoiceTooltip: 'వాయిస్ సందేశం రికార్డ్ చేయండి',
    stopRecordingTooltip: 'రికార్డింగ్ ఆపండి',
    sendTooltip: 'సందేశం పంపండి',
    voiceHint: 'వాయిస్ సందేశాలు స్వయంచాలకంగా టెక్స్ట్‌గా మారుతాయి. పంపే ముందు మీరు సవరించవచ్చు.',
    failedToSendError: 'సందేశం పంపడం విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',

    languageNames: {
      en: 'ఇంగ్లీష్',
      hi: 'హిందీ',
      hinglish: 'హింగ్లిష్',
      bn: 'బెంగాలీ',
      ta: 'తమిళం',
      te: 'తెలుగు',
      mr: 'మరాఠీ',
      gu: 'గుజరాతీ',
      kn: 'కన్నడ',
      ml: 'మలయాళం',
      pa: 'పంజాబీ',
      or: 'ఒడియా',
      as: 'అస్సామీ',
    },
  },

  mr: {
    patientMessagesTitle: 'डॉक्टरांचे संदेश व उत्तरे',
    patientMessagesBadge: 'द्वि-मार्गी संवाद',
    patientMessagesSubtitle: 'तुमच्या डॉक्टरांची उत्तरे पहा, ऑडिओ सल्ला ऐका आणि आवाज किंवा मजकुराद्वारे प्रश्न विचारा.',
    doctorSelectorLabel: 'डॉक्टर:',
    noConnectedDoctorTitle: 'कोणतेही डॉक्टर जोडलेले नाहीत',
    noConnectedDoctorDesc: 'थेट संदेश व व्हॉइस उत्तरांसाठी डॉक्टर डिरेक्टरीमधून तज्ञ डॉक्टरांशी जोडा.',
    browseDoctorsBtn: 'डॉक्टर डिरेक्टरी पहा',
    newBadge: 'नवीन',

    doctorMessagesTitle: 'रुग्ण संवाद व द्वि-मार्गी उत्तरे',
    doctorMessagesBadge: 'लाइव्ह द्वि-मार्गी चॅनेल',
    doctorMessagesSubtitle: '{name} यांना ऑडिओ प्लेबॅक आणि बहुभाषिक भाषांतरासह मजकूर किंवा आवाजातून उत्तर द्या',
    replyToPatientBtn: 'रुग्णाला उत्तर द्या',

    connectedPatientBadge: 'जोडलेला रुग्ण',
    physicianBadgeFallback: 'वैद्यकीय अधिकारी',
    twoWayClinicalChannel: 'द्वि-मार्गी क्लिनिकल चॅनेल',
    hospitalConsultationFallback: 'रुग्णालय सल्लामसलत',
    activeChannel: 'सक्रिय चॅनेल',
    messagesCountLabel: '{count} संदेश',
    doctorPrefix: 'डॉ.',

    replyingRefBanner: 'आरोग्य अपडेटच्या संदर्भात उत्तर:',
    clearLink: 'लिंक काढा',

    loadingConversation: 'संभाषण लोड होत आहे...',
    noMessagesTitle: 'अद्याप कोणतेही संदेश नाहीत',
    noMessagesDescPatient: 'खाली संदेश टाइप करून किंवा माइक दाबून तुमच्या डॉक्टरांशी संवाद सुरू करा.',
    noMessagesDescDoctor: 'खाली वैद्यकीय उत्तर टाइप करून किंवा माइक वापरून संवाद सुरू करा.',

    youLabel: 'तुम्ही',
    doctorRoleLabel: 'डॉक्टर',
    patientRoleLabel: 'रुग्ण',
    reHealthUpdatePrefix: 'संदर्भ: आरोग्य अपडेट',
    originalStatementLabel: 'मूळ विधान',
    originalPatientStatementLabel: 'रुग्णाचे मूळ विधान',
    translationLabel: 'भाषांतर',
    originalReplyLabel: 'डॉक्टरांचे मूळ उत्तर',
    audioRecordedBadge: 'ऑडिओ रेकॉर्ड केला',

    playAudioBtn: 'ऐका',
    playingAudioBtn: 'सुरू आहे...',
    playOriginalAudio: 'मूळ ऑडिओ ऐका',
    playingOriginal: 'मूळ ऑडिओ सुरू आहे...',
    playTranslatedAudio: 'भाषांतरित ऑडिओ ऐका',
    playingTranslation: 'भाषांतर सुरू आहे...',
    listenTooltip: 'संदेशाचा ऑडिओ ऐका',
    listenOriginalTooltip: 'मूळ विधानाचा ऑडिओ ऐका',
    listenTranslatedTooltip: 'भाषांतरित संदेशाचा ऑडिओ ऐका',

    viewOriginalToggle: 'मूळ उत्तर पहा',
    hideOriginalToggle: 'मूळ लपवा',
    translatingLabel: 'भाषांतर होत आहे...',
    translateBtn: 'भाषांतर करा',
    readStatusTooltip: 'वाचले',
    deliveredStatusTooltip: 'पाठवले',
    dismissBtn: 'बंद करा',

    attachToUpdateLabel: 'अपडेटशी जोडा:',
    generalMessageOption: '-- सामान्य संदेश --',
    updateOptionPrefix: 'अपडेट',
    suggestionsLabel: 'सूचना:',
    doctorQuickChips: [
      'ताप कमी होणे हे चांगले लक्षण आहे. कोमट पाणी आणि विश्रांती सुरू ठेवा.',
      'कृपया सध्याची औषधे सुरू ठेवा आणि उद्या नवीन अपडेट रेकॉर्ड करा.',
      'दिवसातून दोनदा वाफ घेतल्याने खोकल्यात आराम मिळेल.',
      'श्वास घेण्यास त्रास झाल्यास किंवा जास्त ताप आल्यास त्वरित संपर्क साधा.',
    ],

    listeningStatus: '{lang} मध्ये ऐकत आहे ({sec}s)... माइकमध्ये स्पष्ट बोला',
    stopRecording: 'रेकॉर्डिंग थांबवा',
    transcribingPlaceholder: 'तुमचा आवाज रिअल-टाइममध्ये लिहिला जात आहे...',
    doctorComposerPlaceholder: 'वैद्यकीय उत्तर लिहा किंवा बोलण्यासाठी माइक दाबा...',
    patientComposerPlaceholder: 'डॉक्टरांना तुमचा संदेश लिहा किंवा बोलण्यासाठी माइक दाबा...',
    charsSuffix: 'अक्षरे',
    recordVoiceTooltip: 'व्हॉइस संदेश रेकॉर्ड करा',
    stopRecordingTooltip: 'रेकॉर्डिंग थांबवा',
    sendTooltip: 'संदेश पाठवा',
    voiceHint: 'व्हॉइस संदेश आपोआप लिहिले जातात. पाठवण्यापूर्वी तुम्ही मजकूर बदलू शकता.',
    failedToSendError: 'संदेश पाठवता आला नाही. कृपया पुन्हा प्रयत्न करा.',

    languageNames: {
      en: 'इंग्रजी',
      hi: 'हिंदी',
      hinglish: 'हिंग्लिश',
      bn: 'बंगाली',
      ta: 'तमिळ',
      te: 'तेलगू',
      mr: 'मराठी',
      gu: 'गुजराती',
      kn: 'कन्नड',
      ml: 'मल्याळम',
      pa: 'पंजाबी',
      or: 'ओडिया',
      as: 'आसामी',
    },
  },

  gu: {
    patientMessagesTitle: 'ડૉક્ટરના સંદેશા અને જવાબો',
    patientMessagesBadge: 'દ્વિ-માર્ગી ચેનલ',
    patientMessagesSubtitle: 'તમારા ડૉક્ટરના જવાબો મેળવો, ઓડિયો સલાહ સાંભળો અને અવાજ અથવા ટેક્સ્ટ દ્વારા પ્રશ્નો પૂછો.',
    doctorSelectorLabel: 'ડૉક્ટર:',
    noConnectedDoctorTitle: 'કોઈ ડૉક્ટર જોડાયેલા નથી',
    noConnectedDoctorDesc: 'સીધા સંદેશા અને વોઇસ જવાબો માટે ડૉક્ટર ડિરેક્ટરીમાં નિષ્ણાત ડૉક્ટર સાથે જોડાઓ.',
    browseDoctorsBtn: 'ડૉક્ટર ડિરેક્ટરી જુઓ',
    newBadge: 'નવું',

    doctorMessagesTitle: 'દર્દી સંવાદ અને દ્વિ-માર્ગી જવાબો',
    doctorMessagesBadge: 'લાઇવ દ્વિ-માર્ગી ચેનલ',
    doctorMessagesSubtitle: 'ઓડિયો પ્લેબેક અને બહુભાષી અનુવાદ સાથે {name} ને ટેક્સ્ટ અથવા અવાજ દ્વારા જવાબ આપો',
    replyToPatientBtn: 'દર્દીને જવાબ આપો',

    connectedPatientBadge: 'જોડાયેલા દર્દી',
    physicianBadgeFallback: 'તબીબ',
    twoWayClinicalChannel: 'દ્વિ-માર્ગી ક્લિનિકલ ચેનલ',
    hospitalConsultationFallback: 'હોસ્પિટલ પરામર્શ',
    activeChannel: 'સક્રિય ચેનલ',
    messagesCountLabel: '{count} સંદેશા',
    doctorPrefix: 'ડૉ.',

    replyingRefBanner: 'આરોગ્ય અપડેટના સંદર્ભમાં જવાબ:',
    clearLink: 'લિંક દૂર કરો',

    loadingConversation: 'વાતચીત લોડ થઈ રહી છે...',
    noMessagesTitle: 'હજી સુધી કોઈ સંદેશા નથી',
    noMessagesDescPatient: 'નીચે સંદેશ લખીને અથવા માઇક્રોફોન દબાવીને તમારા ડૉક્ટર સાથે વાતચીત શરૂ કરો.',
    noMessagesDescDoctor: 'નીચે ક્લિનિકલ જવાબ લખીને અથવા માઇકનો ઉપયોગ કરીને વાતચીત શરૂ કરો.',

    youLabel: 'તમે',
    doctorRoleLabel: 'ડૉક્ટર',
    patientRoleLabel: 'દર્દી',
    reHealthUpdatePrefix: 'સંદર્ભ: આરોગ્ય અપડેટ',
    originalStatementLabel: 'મૂળ નિવેદન',
    originalPatientStatementLabel: 'દર્દીનું મૂળ નિવેદન',
    translationLabel: 'અનુવાદ',
    originalReplyLabel: 'ડૉક્ટરનો મૂળ જવાબ',
    audioRecordedBadge: 'ઓડિયો રેકોર્ડ થયેલ',

    playAudioBtn: 'સાંભળો',
    playingAudioBtn: 'ચાલી રહ્યું છે...',
    playOriginalAudio: 'મૂળ ઓડિયો સાંભળો',
    playingOriginal: 'મૂળ ઓડિયો ચાલી રહ્યો છે...',
    playTranslatedAudio: 'અનુવાદિત ઓડિયો સાંભળો',
    playingTranslation: 'અનુવાદ ચાલી રહ્યો છે...',
    listenTooltip: 'સંદેશનો ઓડિયો સાંભળો',
    listenOriginalTooltip: 'મૂળ નિવેદનનો ઓડિયો સાંભળો',
    listenTranslatedTooltip: 'અનુવાદિત સંદેશનો ઓડિયો સાંભળો',

    viewOriginalToggle: 'મૂળ જવાબ જુઓ',
    hideOriginalToggle: 'મૂળ છુપાવો',
    translatingLabel: 'અનુવાદ થઈ રહ્યો છે...',
    translateBtn: 'અનુવાદ કરો',
    readStatusTooltip: 'વાંચેલ',
    deliveredStatusTooltip: 'મોકલેલ',
    dismissBtn: 'બંધ કરો',

    attachToUpdateLabel: 'અપડેટ સાથે જોડો:',
    generalMessageOption: '-- સામાન્ય સંદેશ --',
    updateOptionPrefix: 'અપડેટ',
    suggestionsLabel: 'સૂચનો:',
    doctorQuickChips: [
      'તાવ ઘટવો એ સારું ચિહ્ન છે. હૂંફાળું પાણી અને આરામ ચાલુ રાખો.',
      'કૃપા કરીને તમારી વર્તમાન દવાઓ ચાલુ રાખો અને કાલે અપડેટ રેકોર્ડ કરો.',
      'દિવસમાં બે વાર નાસ લેવાથી ઉધરસમાં રાહત મળશે.',
      'જો શ્વાસ લેવામાં તકલીફ કે વધુ તાવ આવે તો તરત જ સંપર્ક કરો.',
    ],

    listeningStatus: '{lang} માં સાંભળી રહ્યું છે ({sec}s)... માઇકમાં સ્પષ્ટ બોલો',
    stopRecording: 'રેકોર્ડિંગ રોકો',
    transcribingPlaceholder: 'તમારો અવાજ રીઅલ-ટાઇમમાં લખાઈ રહ્યો છે...',
    doctorComposerPlaceholder: 'ક્લિનિકલ જવાબ લખો અથવા બોલવા માટે માઇક દબાવો...',
    patientComposerPlaceholder: 'તમારા ડૉક્ટરને સંદેશ લખો અથવા બોલવા માટે માઇક્રોફોન દબાવો...',
    charsSuffix: 'અક્ષરો',
    recordVoiceTooltip: 'વોઇસ સંદેશ રેકોર્ડ કરો',
    stopRecordingTooltip: 'રેકોર્ડિંગ રોકો',
    sendTooltip: 'સંદેશ મોકલો',
    voiceHint: 'વોઇસ સંદેશા આપમેળે લખાય છે. મોકલતા પહેલા તમે લખાણ સુધારી શકો છો.',
    failedToSendError: 'સંદેશ મોકલી શકાયો નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',

    languageNames: {
      en: 'અંગ્રેજી',
      hi: 'હિન્દી',
      hinglish: 'હિંગ્લિશ',
      bn: 'બંગાળી',
      ta: 'તમિલ',
      te: 'તેલુગુ',
      mr: 'મરાઠી',
      gu: 'ગુજરાતી',
      kn: 'કન્નડ',
      ml: 'મલયાલમ',
      pa: 'પંજાબી',
      or: 'ઓડિયા',
      as: 'આસામી',
    },
  },

  kn: {
    patientMessagesTitle: 'ವೈದ್ಯರ ಸಂದೇಶಗಳು ಮತ್ತು ಉತ್ತರಗಳು',
    patientMessagesBadge: 'ದ್ವಿಮುಖ ಚಾನಲ್',
    patientMessagesSubtitle: 'ನಿಮ್ಮ ವೈದ್ಯರಿಂದ ಉತ್ತರಗಳನ್ನು ಪಡೆಯಿರಿ, ಆಡಿಯೋ ಸಲಹೆ ಕೇಳಿ ಮತ್ತು ಧ್ವನಿ ಅಥವಾ ಪಠ್ಯದ ಮೂಲಕ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ.',
    doctorSelectorLabel: 'ವೈದ್ಯರು:',
    noConnectedDoctorTitle: 'ಯಾವುದೇ ವೈದ್ಯರು ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ',
    noConnectedDoctorDesc: 'ನೇರ ಸಂದೇಶಗಳು ಮತ್ತು ಧ್ವನಿ ಉತ್ತರಗಳಿಗಾಗಿ ವೈದ್ಯರ ಡೈರೆಕ್ಟರಿಯಲ್ಲಿ ತಜ್ಞರೊಂದಿಗೆ ಸಂಪರ್ಕ ಸಾಧಿಸಿ.',
    browseDoctorsBtn: 'ವೈದ್ಯರ ಡೈರೆಕ್ಟರಿ ನೋಡಿ',
    newBadge: 'ಹೊಸದು',

    doctorMessagesTitle: 'ರೋಗಿಯ ಸಂವಹನ ಮತ್ತು ದ್ವಿಮುಖ ಉತ್ತರಗಳು',
    doctorMessagesBadge: 'ಲೈವ್ ದ್ವಿಮುಖ ಚಾನಲ್',
    doctorMessagesSubtitle: 'ಆಡಿಯೋ ಪ್ಲೇಬ್ಯಾಕ್ ಮತ್ತು ಬಹುಭಾಷಾ ಅನುವಾದದೊಂದಿಗೆ {name} ಗೆ ಪಠ್ಯ ಅಥವಾ ಧ್ವನಿಯಲ್ಲಿ ಉತ್ತರಿಸಿ',
    replyToPatientBtn: 'ರೋಗಿಗೆ ಉತ್ತರಿಸಿ',

    connectedPatientBadge: 'ಸಂಪರ್ಕಿತ ರೋಗಿ',
    physicianBadgeFallback: 'ವೈದ್ಯರು',
    twoWayClinicalChannel: 'ದ್ವಿಮುಖ ಕ್ಲಿನಿಕಲ್ ಚಾನಲ್',
    hospitalConsultationFallback: 'ಆಸ್ಪತ್ರೆ ಸಮಾಲೋಚನೆ',
    activeChannel: 'ಸಕ್ರಿಯ ಚಾನಲ್',
    messagesCountLabel: '{count} ಸಂದೇಶಗಳು',
    doctorPrefix: 'ಡಾ.',

    replyingRefBanner: 'ಆರೋಗ್ಯ ಅಪ್ಡೇಟ್‌ಗೆ ಸಂಬಂಧಿಸಿದ ಉತ್ತರ:',
    clearLink: 'ಲಿಂಕ್ ತೆರವುಗೊಳಿಸಿ',

    loadingConversation: 'ಸಂಭಾಷಣೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    noMessagesTitle: 'ಇನ್ನೂ ಯಾವುದೇ ಸಂದೇಶಗಳಿಲ್ಲ',
    noMessagesDescPatient: 'ಕೆಳಗೆ ಸಂದೇಶ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮೈಕ್ರೊಫೋನ್ ಒತ್ತಿ ನಿಮ್ಮ ವೈದ್ಯರೊಂದಿಗೆ ಮಾತನಾಡಲು ಪ್ರಾರಂಭಿಸಿ.',
    noMessagesDescDoctor: 'ಕೆಳಗೆ ಕ್ಲಿನಿಕಲ್ ಉತ್ತರ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮೈಕ್ರೊಫೋನ್ ಬಳಸಿ ಸಂಭಾಷಣೆ ಪ್ರಾರಂಭಿಸಿ.',

    youLabel: 'ನೀವು',
    doctorRoleLabel: 'ವೈದ್ಯರು',
    patientRoleLabel: 'ರೋಗಿ',
    reHealthUpdatePrefix: 'ವಿಷಯ: ಆರೋಗ್ಯ ಅಪ್ಡೇಟ್',
    originalStatementLabel: 'ಮೂಲ ಹೇಳಿಕೆ',
    originalPatientStatementLabel: 'ರೋಗಿಯ ಮೂಲ ಹೇಳಿಕೆ',
    translationLabel: 'ಅನುವಾದ',
    originalReplyLabel: 'ವೈದ್ಯರ ಮೂಲ ಉತ್ತರ',
    audioRecordedBadge: 'ಆಡಿಯೋ ರೆಕಾರ್ಡ್ ಆಗಿದೆ',

    playAudioBtn: 'ಕೇಳಿ',
    playingAudioBtn: 'ಪ್ಲೇ ಆಗುತ್ತಿದೆ...',
    playOriginalAudio: 'ಮೂಲ ಆಡಿಯೋ ಕೇಳಿ',
    playingOriginal: 'ಮೂಲ ಆಡಿಯೋ ಪ್ಲೇ ಆಗುತ್ತಿದೆ...',
    playTranslatedAudio: 'ಅನುವಾದಿತ ಆಡಿಯೋ ಕೇಳಿ',
    playingTranslation: 'ಅನುವಾದ ಪ್ಲೇ ಆಗುತ್ತಿದೆ...',
    listenTooltip: 'ಸಂದೇಶದ ಆಡಿಯೋ ಕೇಳಿ',
    listenOriginalTooltip: 'ಮೂಲ ಹೇಳಿಕೆಯ ಆಡಿಯೋ ಕೇಳಿ',
    listenTranslatedTooltip: 'ಅನುವಾದಿತ ಸಂದೇಶದ ಆಡಿಯೋ ಕೇಳಿ',

    viewOriginalToggle: 'ಮೂಲ ಉತ್ತರ ನೋಡಿ',
    hideOriginalToggle: 'ಮೂಲ ಮರೆಮಾಡಿ',
    translatingLabel: 'ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ...',
    translateBtn: 'ಅನುವಾದಿಸಿ',
    readStatusTooltip: 'ಓದಲಾಗಿದೆ',
    deliveredStatusTooltip: 'ತಲುಪಿದೆ',
    dismissBtn: 'ಮುಚ್ಚಿ',

    attachToUpdateLabel: 'ಅಪ್ಡೇಟ್‌ಗೆ ಲಗತ್ತಿಸಿ:',
    generalMessageOption: '-- ಸಾಮಾನ್ಯ ಸಂದೇಶ --',
    updateOptionPrefix: 'ಅಪ್ಡೇಟ್',
    suggestionsLabel: 'ಸಲಹೆಗಳು:',
    doctorQuickChips: [
      'ಜ್ವರ ಕಡಿಮೆಯಾಗುವುದು ಉತ್ತಮ ಸಂಕೇತ. ಬೆಚ್ಚಗಿನ ನೀರು ಮತ್ತು ವಿಶ್ರಾಂತಿ ಮುಂದುವರಿಸಿ.',
      'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಔಷಧಿಯನ್ನು ಮುಂದುವರಿಸಿ ಮತ್ತು ನಾಳೆ ಅಪ್ಡೇಟ್ ರೆಕಾರ್ಡ್ ಮಾಡಿ.',
      'ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ ಹಬೆ ತೆಗೆದುಕೊಳ್ಳುವುದರಿಂದ ಕೆಮ್ಮು ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
      'ಉಸಿರಾಟದ ತೊಂದರೆ ಅಥವಾ ಹೆಚ್ಚಿನ ಜ್ವರ ಕಂಡುಬಂದರೆ ತಕ್ಷಣ ಸಂಪರ್ಕಿಸಿ.',
    ],

    listeningStatus: '{lang} ನಲ್ಲಿ ಕೇಳುತ್ತಿದೆ ({sec}s)... ಮೈಕ್ರೊಫೋನ್‌ನಲ್ಲಿ ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ',
    stopRecording: 'ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ',
    transcribingPlaceholder: 'ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ನೇರವಾಗಿ ಪಠ್ಯಕ್ಕೆ ಪರಿವರ್ತಿಸಲಾಗುತ್ತಿದೆ...',
    doctorComposerPlaceholder: 'ಕ್ಲಿನಿಕಲ್ ಉತ್ತರ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿ...',
    patientComposerPlaceholder: 'ನಿಮ್ಮ ವೈದ್ಯರಿಗೆ ಸಂದೇಶ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಲು ಮೈಕ್ರೊಫೋನ್ ಒತ್ತಿ...',
    charsSuffix: 'ಅಕ್ಷರಗಳು',
    recordVoiceTooltip: 'ಧ್ವನಿ ಸಂದೇಶ ರೆಕಾರ್ಡ್ ಮಾಡಿ',
    stopRecordingTooltip: 'ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ',
    sendTooltip: 'ಸಂದೇಶ ಕಳುಹಿಸಿ',
    voiceHint: 'ಧ್ವನಿ ಸಂದೇಶಗಳು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಲಿಖಿತವಾಗುತ್ತವೆ. ಕಳುಹಿಸುವ ಮೊದಲು ನೀವು ಸಂಪಾದಿಸಬಹುದು.',
    failedToSendError: 'ಸಂದೇಶ ಕಳುಹಿಸಲು ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',

    languageNames: {
      en: 'ಇಂಗ್ಲಿಷ್',
      hi: 'ಹಿಂದಿ',
      hinglish: 'ಹಿಂಗ್ಲಿಷ್',
      bn: 'ಬಂಗಾಳಿ',
      ta: 'ತಮಿಳು',
      te: 'ತೆಲುಗು',
      mr: 'ಮರಾಠಿ',
      gu: 'ಗುಜರಾತಿ',
      kn: 'ಕನ್ನಡ',
      ml: 'ಮಲಯಾಳಂ',
      pa: 'ಪಂಜಾಬಿ',
      or: 'ಒಡಿಯಾ',
      as: 'ಅಸ್ಸಾಮಿ',
    },
  },

  ml: {
    patientMessagesTitle: 'ഡോക്ടറുടെ സന്ദേശങ്ങളും മറുപടികളും',
    patientMessagesBadge: 'ദ്വിമുഖ ചാനൽ',
    patientMessagesSubtitle: 'നിങ്ങളുടെ ഡോക്ടറുടെ മറുപടികൾ സ്വീകരിക്കുക, ഓഡിയോ ഉപദേശം കേൾക്കുക, ശബ്ദത്തിലൂടെയോ ടെക്സ്റ്റിലൂടെയോ ചോദ്യങ്ങൾ ചോദിക്കുക.',
    doctorSelectorLabel: 'ഡോക്ടർ:',
    noConnectedDoctorTitle: 'ഡോക്ടർ ബന്ധിപ്പിച്ചിട്ടില്ല',
    noConnectedDoctorDesc: 'നേരിട്ടുള്ള സന്ദേശങ്ങൾക്കും വോയിസ് മറുപടികൾക്കുമായി ഡോക്ടർ ഡയറക്ടറിയിൽ ഒരു വിദഗ്ദ്ധ ഡോക്ടറുമായി ബന്ധിപ്പിക്കുക.',
    browseDoctorsBtn: 'ഡോക്ടർ ഡയറക്ടറി കാണുക',
    newBadge: 'പുതിയത്',

    doctorMessagesTitle: 'രോഗി ആശയവിനിമയവും മറുപടികളും',
    doctorMessagesBadge: 'ലൈവ് ദ്വിമുഖ ചാനൽ',
    doctorMessagesSubtitle: 'ഓഡിയോ പ്ലേബാക്കും ബഹുഭാഷാ വിവർത്തനവും സഹിതം {name}-ന് ടെക്സ്റ്റായോ ശബ്ദമായോ മറുപടി നൽകുക',
    replyToPatientBtn: 'രോഗിക്ക് മറുപടി നൽകുക',

    connectedPatientBadge: 'ബന്ധിപ്പിച്ച രോഗി',
    physicianBadgeFallback: 'ഡോക്ടർ',
    twoWayClinicalChannel: 'ദ്വിമുഖ ക്ലിനിക്കൽ ചാനൽ',
    hospitalConsultationFallback: 'ആശുപത്രി കൺസൾട്ടേഷൻ',
    activeChannel: 'സജീവ ചാനൽ',
    messagesCountLabel: '{count} സന്ദേശങ്ങൾ',
    doctorPrefix: 'ഡോ.',

    replyingRefBanner: 'ആരോഗ്യ അപ്‌ഡേറ്റുമായി ബന്ധപ്പെട്ട മറുപടി:',
    clearLink: 'ലിങ്ക് നീക്കുക',

    loadingConversation: 'സംഭാഷണം ലോഡ് ചെയ്യുന്നു...',
    noMessagesTitle: 'ഇതുവരെ സന്ദേശങ്ങളൊന്നുമില്ല',
    noMessagesDescPatient: 'താഴെ സന്ദേശം ടൈപ്പ് ചെയ്ത് അല്ലെങ്കിൽ മൈക്രോഫോൺ അമർത്തി ഡോക്ടറുമായി സംസാരിക്കുക.',
    noMessagesDescDoctor: 'താഴെ മറുപടി ടൈപ്പ് ചെയ്ത് അല്ലെങ്കിൽ മൈക്രോഫോൺ ഉപയോഗിച്ച് സംഭാഷണം തുടങ്ങുക.',

    youLabel: 'നിങ്ങൾ',
    doctorRoleLabel: 'ഡോക്ടർ',
    patientRoleLabel: 'രോഗി',
    reHealthUpdatePrefix: 'വിഷയം: ആരോഗ്യ അപ്‌ഡേറ്റ്',
    originalStatementLabel: 'യഥാർത്ഥ പ്രസ്താവന',
    originalPatientStatementLabel: 'രോഗിയുടെ യഥാർത്ഥ പ്രസ്താവന',
    translationLabel: 'വിവർത്തനം',
    originalReplyLabel: 'ഡോക്ടറുടെ യഥാർത്ഥ മറുപടി',
    audioRecordedBadge: 'ഓഡിയോ റെക്കോർഡ് ചെയ്തു',

    playAudioBtn: 'കേൾക്കുക',
    playingAudioBtn: 'കേൾപ്പിക്കുന്നു...',
    playOriginalAudio: 'യഥാർത്ഥ ഓഡിയോ കേൾക്കുക',
    playingOriginal: 'യഥാർത്ഥ ഓഡിയോ കേൾപ്പിക്കുന്നു...',
    playTranslatedAudio: 'വിവർത്തന ഓഡിയോ കേൾക്കുക',
    playingTranslation: 'വിവർത്തനം കേൾപ്പിക്കുന്നു...',
    listenTooltip: 'സന്ദേശത്തിന്റെ ഓഡിയോ കേൾക്കുക',
    listenOriginalTooltip: 'യഥാർത്ഥ പ്രസ്താവന കേൾക്കുക',
    listenTranslatedTooltip: 'വിവർത്തനം ചെയ്ത സന്ദേശം കേൾക്കുക',

    viewOriginalToggle: 'യഥാർത്ഥ മറുപടി കാണുക',
    hideOriginalToggle: 'യഥാർത്ഥം മറയ്ക്കുക',
    translatingLabel: 'വിവർത്തനം ചെയ്യുന്നു...',
    translateBtn: 'വിവർത്തനം ചെയ്യുക',
    readStatusTooltip: 'വായിച്ചു',
    deliveredStatusTooltip: 'അയച്ചു',
    dismissBtn: 'കളയുക',

    attachToUpdateLabel: 'അപ്‌ഡേറ്റുമായി ബന്ധിപ്പിക്കുക:',
    generalMessageOption: '-- പൊതുവായ സന്ദേശം --',
    updateOptionPrefix: 'അപ്‌ഡേറ്റ്',
    suggestionsLabel: 'നിർദ്ദേശങ്ങൾ:',
    doctorQuickChips: [
      'പനി കുറയുന്നത് നല്ല ലക്ഷണമാണ്. ചൂടുവെള്ളവും വിശ്രമവും തുടരുക.',
      'ദയവായി നിലവിലെ മരുന്നുകൾ തുടരുകയും നാളെ പുതിയ അപ്‌ഡേറ്റ് നൽകുകയും ചെയ്യുക.',
      'ദിവസവും രണ്ടുതവണ ആവി പിടിക്കുന്നത് ചുമ കുറയ്ക്കാൻ സഹായിക്കും.',
      'ശ്വാസതടസ്സമോ ഉയർന്ന പനിയോ ഉണ്ടായാൽ ഉടൻ ബന്ധപ്പെടുക.',
    ],

    listeningStatus: '{lang} ഭാഷയിൽ കേൾക്കുന്നു ({sec}s)... വ്യക്തമായി സംസാരിക്കുക',
    stopRecording: 'റെക്കോർഡിംഗ് നിർത്തുക',
    transcribingPlaceholder: 'നിങ്ങളുടെ ശബ്ദം തത്സമയം എഴുതപ്പെടുന്നു...',
    doctorComposerPlaceholder: 'മറുപടി ടൈപ്പ് ചെയ്യുക അല്ലെങ്കിൽ സംസാരിക്കാൻ മൈക്ക് അമർത്തുക...',
    patientComposerPlaceholder: 'ഡോക്ടർക്ക് സന്ദേശം ടൈപ്പ് ചെയ്യുക അല്ലെങ്കിൽ സംസാരിക്കാൻ മൈക്ക് അമർത്തുക...',
    charsSuffix: 'അക്ഷരങ്ങൾ',
    recordVoiceTooltip: 'വോയിസ് സന്ദേശം റെക്കോർഡ് ചെയ്യുക',
    stopRecordingTooltip: 'റെക്കോർഡിംഗ് നിർത്തുക',
    sendTooltip: 'സന്ദേശം അയയ്ക്കുക',
    voiceHint: 'വോയിസ് സന്ദേശങ്ങൾ സ്വയമേവ എഴുതപ്പെടും. അയയ്ക്കുന്നതിന് മുമ്പ് നിങ്ങൾക്ക് തിരുത്താം.',
    failedToSendError: 'സന്ദേശം അയയ്ക്കാനായില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.',

    languageNames: {
      en: 'ഇംഗ്ലീഷ്',
      hi: 'ഹിന്ദി',
      hinglish: 'ഹിംഗ്ലിഷ്',
      bn: 'ബംഗാളി',
      ta: 'തമിഴ്',
      te: 'തെലുങ്ക്',
      mr: 'മറാത്തി',
      gu: 'ഗുജറാത്തി',
      kn: 'കന്നഡ',
      ml: 'മലയാളം',
      pa: 'പഞ്ചാബി',
      or: 'ഒഡിയ',
      as: 'ആസാമീസ്',
    },
  },

  pa: {
    patientMessagesTitle: 'ਡਾਕਟਰ ਦੇ ਸੁਨੇਹੇ ਅਤੇ ਜਵਾਬ',
    patientMessagesBadge: 'ਦੋ-ਪੱਖੀ ਚੈਨਲ',
    patientMessagesSubtitle: 'ਆਪਣੇ ਡਾਕਟਰ ਤੋਂ ਜਵਾਬ ਪ੍ਰਾਪਤ ਕਰੋ, ਆਡੀਓ ਸਲਾਹ ਸੁਣੋ, ਅਤੇ ਆਵਾਜ਼ ਜਾਂ ਟੈਕਸਟ ਰਾਹੀਂ ਸਵਾਲ ਪੁੱਛੋ।',
    doctorSelectorLabel: 'ਡਾਕਟਰ:',
    noConnectedDoctorTitle: 'ਕੋਈ ਡਾਕਟਰ ਜੁੜਿਆ ਨਹੀਂ ਹੈ',
    noConnectedDoctorDesc: 'ਸਿੱਧੇ ਸੁਨੇਹਿਆਂ ਅਤੇ ਵੌਇਸ ਜਵਾਬਾਂ ਲਈ ਡਾਕਟਰ ਡਾਇਰੈਕਟਰੀ ਵਿੱਚ ਕਿਸੇ ਮਾਹਰ ਡਾਕਟਰ ਨਾਲ ਜੁੜੋ।',
    browseDoctorsBtn: 'ਡਾਕਟਰ ਡਾਇਰੈਕਟਰੀ ਵੇਖੋ',
    newBadge: 'ਨਵਾਂ',

    doctorMessagesTitle: 'ਮਰੀਜ਼ ਗੱਲਬਾਤ ਅਤੇ ਦੋ-ਪੱਖੀ ਜਵਾਬ',
    doctorMessagesBadge: 'ਲਾਈਵ ਦੋ-ਪੱਖੀ ਚੈਨਲ',
    doctorMessagesSubtitle: 'ਆਡੀਓ ਪਲੇਬੈਕ ਅਤੇ ਬਹੁ-ਭਾਸ਼ਾਈ ਅਨੁਵਾਦ ਦੇ ਨਾਲ {name} ਨੂੰ ਟੈਕਸਟ ਜਾਂ ਆਵਾਜ਼ ਵਿੱਚ ਜਵਾਬ ਦਿਓ',
    replyToPatientBtn: 'ਮਰੀਜ਼ ਨੂੰ ਜਵਾਬ ਦਿਓ',

    connectedPatientBadge: 'ਜੁੜਿਆ ਮਰੀਜ਼',
    physicianBadgeFallback: 'ਡਾਕਟਰ',
    twoWayClinicalChannel: 'ਦੋ-ਪੱਖੀ ਕਲੀਨਿਕਲ ਚੈਨਲ',
    hospitalConsultationFallback: 'ਹਸਪਤਾਲ ਸਲਾਹ-ਮਸ਼ਵਰਾ',
    activeChannel: 'ਸਰਗਰਮ ਚੈਨਲ',
    messagesCountLabel: '{count} ਸੁਨੇਹੇ',
    doctorPrefix: 'ਡਾ.',

    replyingRefBanner: 'ਸਿਹਤ ਅੱਪਡੇਟ ਦੇ ਹਵਾਲੇ ਵਿੱਚ ਜਵਾਬ:',
    clearLink: 'ਲਿੰਕ ਹਟਾਓ',

    loadingConversation: 'ਗੱਲਬਾਤ ਲੋਡ ਹੋ ਰਹੀ ਹੈ...',
    noMessagesTitle: 'ਅਜੇ ਕੋਈ ਸੁਨੇਹਾ ਨਹੀਂ ਹੈ',
    noMessagesDescPatient: 'ਹੇਠਾਂ ਸੁਨੇਹਾ ਲਿਖ ਕੇ ਜਾਂ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦਬਾ ਕੇ ਆਪਣੇ ਡਾਕਟਰ ਨਾਲ ਗੱਲ ਸ਼ੁਰੂ ਕਰੋ।',
    noMessagesDescDoctor: 'ਹੇਠਾਂ ਜਵਾਬ ਲਿਖ ਕੇ ਜਾਂ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਵਰਤ ਕੇ ਗੱਲਬਾਤ ਸ਼ੁਰੂ ਕਰੋ।',

    youLabel: 'ਤੁਸੀਂ',
    doctorRoleLabel: 'ਡਾਕਟਰ',
    patientRoleLabel: 'ਮਰੀਜ਼',
    reHealthUpdatePrefix: 'ਹਵਾਲਾ: ਸਿਹਤ ਅੱਪਡੇਟ',
    originalStatementLabel: 'ਮੂਲ ਬਿਆਨ',
    originalPatientStatementLabel: 'ਮਰੀਜ਼ ਦਾ ਮੂਲ ਬਿਆਨ',
    translationLabel: 'ਅਨੁਵਾਦ',
    originalReplyLabel: 'ਡਾਕਟਰ ਦਾ ਮੂਲ ਜਵਾਬ',
    audioRecordedBadge: 'ਆਡੀਓ ਰਿਕਾਰਡ ਕੀਤਾ',

    playAudioBtn: 'ਸੁਣੋ',
    playingAudioBtn: 'ਚੱਲ ਰਿਹਾ ਹੈ...',
    playOriginalAudio: 'ਮੂਲ ਆਡੀਓ ਸੁਣੋ',
    playingOriginal: 'ਮੂਲ ਆਡੀਓ ਚੱਲ ਰਿਹਾ ਹੈ...',
    playTranslatedAudio: 'ਅਨੁਵਾਦਿਤ ਆਡੀਓ ਸੁਣੋ',
    playingTranslation: 'ਅਨੁਵਾਦ ਚੱਲ ਰਿਹਾ ਹੈ...',
    listenTooltip: 'ਸੁਨੇਹੇ ਦਾ ਆਡੀਓ ਸੁਣੋ',
    listenOriginalTooltip: 'ਮੂਲ ਬਿਆਨ ਦਾ ਆਡੀਓ ਸੁਣੋ',
    listenTranslatedTooltip: 'ਅਨੁਵਾਦਿਤ ਸੁਨੇਹਾ ਸੁਣੋ',

    viewOriginalToggle: 'ਮੂਲ ਜਵਾਬ ਵੇਖੋ',
    hideOriginalToggle: 'ਮੂਲ ਲੁਕਾਓ',
    translatingLabel: 'ਅਨੁਵਾਦ ਹੋ ਰਿਹਾ ਹੈ...',
    translateBtn: 'ਅਨੁਵਾਦ ਕਰੋ',
    readStatusTooltip: 'ਪੜ੍ਹਿਆ ਗਿਆ',
    deliveredStatusTooltip: 'ਭੇਜਿਆ ਗਿਆ',
    dismissBtn: 'ਹਟਾਓ',

    attachToUpdateLabel: 'ਅੱਪਡੇਟ ਨਾਲ ਜੋੜੋ:',
    generalMessageOption: '-- ਆਮ ਸੁਨੇਹਾ --',
    updateOptionPrefix: 'ਅੱਪਡੇਟ',
    suggestionsLabel: 'ਸੁਝਾਅ:',
    doctorQuickChips: [
      'ਬੁਖਾਰ ਘਟਣਾ ਚੰਗਾ ਸੰਕੇਤ ਹੈ। ਕੋਸਾ ਪਾਣੀ ਅਤੇ ਆਰਾਮ ਜਾਰੀ ਰੱਖੋ।',
      'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੀਆਂ ਮੌਜੂਦਾ ਦਵਾਈਆਂ ਜਾਰੀ ਰੱਖੋ ਅਤੇ ਕੱਲ੍ਹ ਨਵਾਂ ਅੱਪਡੇਟ ਰਿਕਾਰਡ ਕਰੋ।',
      'ਦਿਨ ਵਿੱਚ ਦੋ ਵਾਰ ਭਾਫ਼ ਲੈਣ ਨਾਲ ਖੰਘ ਵਿੱਚ ਰਾਹਤ ਮਿਲੇਗੀ।',
      'ਜੇ ਸਾਹ ਲੈਣ ਵਿੱਚ ਤਕਲੀਫ਼ ਜਾਂ ਤੇਜ਼ ਬੁਖਾਰ ਹੋਵੇ ਤਾਂ ਤੁਰੰਤ ਸੰਪਰਕ ਕਰੋ।',
    ],

    listeningStatus: '{lang} ਵਿੱਚ ਸੁਣ ਰਿਹਾ ਹੈ ({sec}s)... ਮਾਈਕ ਵਿੱਚ ਸਾਫ਼ ਬੋਲੋ',
    stopRecording: 'ਰਿਕਾਰਡਿੰਗ ਰੋਕੋ',
    transcribingPlaceholder: 'ਤੁਹਾਡੀ ਆਵਾਜ਼ ਤੁਰੰਤ ਲਿਖੀ ਜਾ ਰਹੀ ਹੈ...',
    doctorComposerPlaceholder: 'ਕਲੀਨਿਕਲ ਜਵਾਬ ਲਿਖੋ ਜਾਂ ਬੋਲਣ ਲਈ ਮਾਈਕ ਦਬਾਓ...',
    patientComposerPlaceholder: 'ਆਪਣੇ ਡਾਕਟਰ ਨੂੰ ਸੁਨੇਹਾ ਲਿਖੋ ਜਾਂ ਬੋਲਣ ਲਈ ਮਾਈਕ ਦਬਾਓ...',
    charsSuffix: 'ਅੱਖਰ',
    recordVoiceTooltip: 'ਵੌਇਸ ਸੁਨੇਹਾ ਰਿਕਾਰਡ ਕਰੋ',
    stopRecordingTooltip: 'ਰਿਕਾਰਡਿੰਗ ਰੋਕੋ',
    sendTooltip: 'ਸੁਨੇਹਾ ਭੇਜੋ',
    voiceHint: 'ਵੌਇਸ ਸੁਨੇਹੇ ਆਪਣੇ ਆਪ ਲਿਖੇ ਜਾਂਦੇ ਹਨ। ਭੇਜਣ ਤੋਂ ਪਹਿਲਾਂ ਤੁਸੀਂ ਸੋਧ ਸਕਦੇ ਹੋ।',
    failedToSendError: 'ਸੁਨੇਹਾ ਭੇਜਣ ਵਿੱਚ ਅਸਫਲ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',

    languageNames: {
      en: 'ਅੰਗਰੇਜ਼ੀ',
      hi: 'ਹਿੰਦੀ',
      hinglish: 'ਹਿੰਗਲਿਸ਼',
      bn: 'ਬੰਗਾਲੀ',
      ta: 'ਤਮਿਲ',
      te: 'ਤੇਲਗੂ',
      mr: 'ਮਰਾਠੀ',
      gu: 'ਗੁਜਰਾਤੀ',
      kn: 'ਕੰਨੜ',
      ml: 'ਮਲਿਆਲਮ',
      pa: 'ਪੰਜਾਬੀ',
      or: 'ਓਡੀਆ',
      as: 'ਅਸਾਮੀ',
    },
  },

  or: {
    patientMessagesTitle: 'ଡାକ୍ତରଙ୍କ ବାର୍ତ୍ତା ଏବଂ ଉତ୍ତର',
    patientMessagesBadge: 'ଦ୍ୱି-ପାକ୍ଷିକ ଚ୍ୟାନେଲ୍',
    patientMessagesSubtitle: 'ଆପଣଙ୍କ ଡାକ୍ତରଙ୍କଠାରୁ ଉତ୍ତର ପାଆନ୍ତୁ, ଅଡିଓ ପରାମର୍ଶ ଶୁଣନ୍ତୁ ଏବଂ ଭଏସ୍ କିମ୍ବା ଟେକ୍ସଟ୍ ମାଧ୍ୟମରେ ପ୍ରଶ୍ନ ପଚାରନ୍ତୁ।',
    doctorSelectorLabel: 'ଡାକ୍ତର:',
    noConnectedDoctorTitle: 'କୌଣସି ଡାକ୍ତର ସଂଯୁକ୍ତ ନାହାଁନ୍ତି',
    noConnectedDoctorDesc: 'ସିଧାସଳଖ ବାର୍ତ୍ତା ଏବଂ ଭଏସ୍ ଉତ୍ତର ପାଇଁ ଡାକ୍ତର ଡାଇରେକ୍ଟୋରୀରେ ଜଣେ ବିଶେଷଜ୍ଞଙ୍କ ସହ ଯୋଡ଼ି ହୁଅନ୍ତୁ।',
    browseDoctorsBtn: 'ଡାକ୍ତର ଡାଇରେକ୍ଟୋରୀ ଦେଖନ୍ତୁ',
    newBadge: 'ନୂଆ',

    doctorMessagesTitle: 'ରୋଗୀ ଯୋଗାଯୋଗ ଏବଂ ଦ୍ୱି-ପାକ୍ଷିକ ଉତ୍ତର',
    doctorMessagesBadge: 'ଲାଇଭ୍ ଦ୍ୱି-ପାକ୍ଷିକ ଚ୍ୟାନେଲ୍',
    doctorMessagesSubtitle: 'ଅଡିଓ ପ୍ଲେବ୍ୟାକ୍ ଏବଂ ବହୁଭାଷୀ ଅନୁବାଦ ସହିତ {name}-ଙ୍କୁ ଟେକ୍ସଟ୍ କିମ୍ବା ଭଏସରେ ଉତ୍ତର ଦିଅନ୍ତୁ',
    replyToPatientBtn: 'ରୋଗୀଙ୍କୁ ଉତ୍ତର ଦିଅନ୍ତୁ',

    connectedPatientBadge: 'ସଂଯୁକ୍ତ ରୋଗୀ',
    physicianBadgeFallback: 'ଚିକିତ୍ସକ',
    twoWayClinicalChannel: 'ଦ୍ୱି-ପାକ୍ଷିକ କ୍ଲିନିକାଲ୍ ଚ୍ୟାନେଲ୍',
    hospitalConsultationFallback: 'ଡାକ୍ତରଖାନା ପରାମର୍ଶ',
    activeChannel: 'ସକ୍ରିୟ ଚ୍ୟାନେଲ୍',
    messagesCountLabel: '{count}ଟି ବାର୍ତ୍ତା',
    doctorPrefix: 'ଡା.',

    replyingRefBanner: 'ସ୍ୱାସ୍ଥ୍ୟ ଅପଡେଟ୍ ସନ୍ଦର୍ଭରେ ଉତ୍ତର:',
    clearLink: 'ଲିଙ୍କ୍ ହଟାନ୍ତୁ',

    loadingConversation: 'କଥୋପକଥନ ଲୋଡ୍ ହେଉଛି...',
    noMessagesTitle: 'ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ବାର୍ତ୍ତା ନାହିଁ',
    noMessagesDescPatient: 'ତଳେ ବାର୍ତ୍ତା ଟାଇପ୍ କରି କିମ୍ବା ମାଇକ୍ରୋଫୋନ୍ ଦବାଇ ଡାକ୍ତରଙ୍କ ସହ କଥା ଆରମ୍ଭ କରନ୍ତୁ।',
    noMessagesDescDoctor: 'ତଳେ ଉତ୍ତର ଟାଇପ୍ କରି କିମ୍ବା ମାଇକ୍ରୋଫୋନ୍ ବ୍ୟବହାର କରି କଥୋପକଥନ ଆରମ୍ଭ କରନ୍ତୁ।',

    youLabel: 'ଆପଣ',
    doctorRoleLabel: 'ଡାକ୍ତର',
    patientRoleLabel: 'ରୋଗୀ',
    reHealthUpdatePrefix: 'ସନ୍ଦର୍ଭ: ସ୍ୱାସ୍ଥ୍ୟ ଅପଡେଟ୍',
    originalStatementLabel: 'ମୂଳ ବକ୍ତବ୍ୟ',
    originalPatientStatementLabel: 'ରୋଗୀଙ୍କ ମୂଳ ବକ୍ତବ୍ୟ',
    translationLabel: 'ଅନୁବାଦ',
    originalReplyLabel: 'ଡାକ୍ତରଙ୍କ ମୂଳ ଉତ୍ତର',
    audioRecordedBadge: 'ଅଡିଓ ରେକର୍ଡ ହୋଇଛି',

    playAudioBtn: 'ଶୁଣନ୍ତୁ',
    playingAudioBtn: 'ବାଜୁଛି...',
    playOriginalAudio: 'ମୂଳ ଅଡିଓ ଶୁଣନ୍ତୁ',
    playingOriginal: 'ମୂଳ ଅଡିଓ ବାଜୁଛି...',
    playTranslatedAudio: 'ଅନୁବାଦିତ ଅଡିଓ ଶୁଣନ୍ତୁ',
    playingTranslation: 'ଅନୁବାଦ ବାଜୁଛି...',
    listenTooltip: 'ବାର୍ତ୍ତାର ଅଡିଓ ଶୁଣନ୍ତୁ',
    listenOriginalTooltip: 'ମୂଳ ବକ୍ତବ୍ୟର ଅଡିଓ ଶୁଣନ୍ତୁ',
    listenTranslatedTooltip: 'ଅନୁବାଦିତ ବାର୍ତ୍ତା ଶୁଣନ୍ତୁ',

    viewOriginalToggle: 'ମୂଳ ଉତ୍ତର ଦେଖନ୍ତୁ',
    hideOriginalToggle: 'ମୂଳ ଲୁଚାନ୍ତୁ',
    translatingLabel: 'ଅନୁବାଦ ହେଉଛି...',
    translateBtn: 'ଅନୁବାଦ କରନ୍ତୁ',
    readStatusTooltip: 'ପଢ଼ାଯାଇଛି',
    deliveredStatusTooltip: 'ପଠାଯାଇଛି',
    dismissBtn: 'ବନ୍ଦ କରନ୍ତୁ',

    attachToUpdateLabel: 'ଅପଡେଟ୍ ସହିତ ଯୋଡ଼ନ୍ତୁ:',
    generalMessageOption: '-- ସାଧାରଣ ବାର୍ତ୍ତା --',
    updateOptionPrefix: 'ଅପଡେଟ୍',
    suggestionsLabel: 'ପରାମର୍ଶ:',
    doctorQuickChips: [
      'ଜ୍ୱର କମିବା ଏକ ଭଲ ସଙ୍କେତ। ଉଷୁମ ପାଣି ଏବଂ ବିଶ୍ରାମ ଜାରି ରଖନ୍ତୁ।',
      'ଦୟାକରି ବର୍ତ୍ତମାନର ଔଷଧ ଜାରି ରଖନ୍ତୁ ଏବଂ କାଲି ନୂଆ ଅପଡେଟ୍ ରେକର୍ଡ କରନ୍ତୁ।',
      'ଦିନକୁ ଦୁଇଥର ବାଷ୍ପ ନେଲେ କାଶରୁ ଉପଶମ ମିଳିବ।',
      'ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ ବା ଅଧିକ ଜ୍ୱର ହେଲେ ତୁରନ୍ତ ଯୋଗାଯୋଗ କରନ୍ତୁ।',
    ],

    listeningStatus: '{lang} ରେ ଶୁଣୁଛି ({sec}s)... ମାଇକରେ ସ୍ପଷ୍ଟ କୁହନ୍ତୁ',
    stopRecording: 'ରେକର୍ଡିଂ ବନ୍ଦ କରନ୍ତୁ',
    transcribingPlaceholder: 'ଆପଣଙ୍କ ସ୍ୱର ସିଧାସଳଖ ଲେଖାଯାଉଛି...',
    doctorComposerPlaceholder: 'କ୍ଲିନିକାଲ୍ ଉତ୍ତର ଲେଖନ୍ତୁ କିମ୍ବା କହିବା ପାଇଁ ମାଇକ୍ ଦବାନ୍ତୁ...',
    patientComposerPlaceholder: 'ଆପଣଙ୍କ ଡାକ୍ତରଙ୍କୁ ବାର୍ତ୍ତା ଲେଖନ୍ତୁ କିମ୍ବା କହିବା ପାଇଁ ମାଇକ୍ ଦବାନ୍ତୁ...',
    charsSuffix: 'ଅକ୍ଷର',
    recordVoiceTooltip: 'ଭଏସ୍ ବାର୍ତ୍ତା ରେକର୍ଡ କରନ୍ତୁ',
    stopRecordingTooltip: 'ରେକର୍ଡିଂ ବନ୍ଦ କରନ୍ତୁ',
    sendTooltip: 'ବାର୍ତ୍ତା ପଠାନ୍ତୁ',
    voiceHint: 'ଭଏସ୍ ବାର୍ତ୍ତା ଆପେଆପେ ଲେଖାଯାଏ। ପଠାଇବା ପୂର୍ବରୁ ଆପଣ ସମ୍ପାଦନା କରିପାରିବେ।',
    failedToSendError: 'ବାର୍ତ୍ତା ପଠାଯାଇପାରିଲା ନାହିଁ। ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।',

    languageNames: {
      en: 'ଇଂରାଜୀ',
      hi: 'ହିନ୍ଦୀ',
      hinglish: 'ହିଙ୍ଗ୍ଲିଶ୍',
      bn: 'ବଙ୍ଗାଳୀ',
      ta: 'ତାମିଲ',
      te: 'ତେଲୁଗୁ',
      mr: 'ମରାଠୀ',
      gu: 'ଗୁଜରାଟୀ',
      kn: 'କନ୍ନଡ଼',
      ml: 'ମାଲାୟାଲମ୍',
      pa: 'ପଞ୍ଜାବୀ',
      or: 'ଓଡ଼ିଆ',
      as: 'ଆସାମୀୟ',
    },
  },

  as: {
    patientMessagesTitle: 'চিকিৎসকৰ বাৰ্তা আৰু উত্তৰ',
    patientMessagesBadge: 'দ্বিমুখী চেনেল',
    patientMessagesSubtitle: 'আপোনাৰ চিকিৎসকৰ পৰা উত্তৰ পাওক, অডিঅ\' পৰামৰ্শ শুনক আৰু কণ্ঠ বা টেক্সটৰ জৰিয়তে প্ৰশ্ন সোধক।',
    doctorSelectorLabel: 'চিকিৎসক:',
    noConnectedDoctorTitle: 'কোনো চিকিৎসক সংযুক্ত নহয়',
    noConnectedDoctorDesc: 'পোনপটীয়া বাৰ্তা আৰু ভইচ উত্তৰৰ বাবে চিকিৎসক ডাইৰেক্টৰীত এজন বিশেষজ্ঞৰ সৈতে সংযোগ স্থাপন কৰক।',
    browseDoctorsBtn: 'চিকিৎসক ডাইৰেক্টৰী চাওক',
    newBadge: 'নতুন',

    doctorMessagesTitle: 'ৰোগীৰ যোগাযোগ আৰু দ্বিমুখী উত্তৰ',
    doctorMessagesBadge: 'লাইভ দ্বিমুখী চেনেল',
    doctorMessagesSubtitle: 'অডিঅ\' প্লেবেক আৰু বহুভাষিক অনুবাদৰ সৈতে {name}-লৈ টেক্সট বা কণ্ঠস্বৰেৰে উত্তৰ দিয়ক',
    replyToPatientBtn: 'ৰোগীক উত্তৰ দিয়ক',

    connectedPatientBadge: 'সংযুক্ত ৰোগী',
    physicianBadgeFallback: 'চিকিৎসক',
    twoWayClinicalChannel: 'দ্বিমুখী ক্লিনিকেল চেনেল',
    hospitalConsultationFallback: 'চিকিৎসালয় পৰামৰ্শ',
    activeChannel: 'সক্ৰিয় চেনেল',
    messagesCountLabel: '{count}টা বাৰ্তা',
    doctorPrefix: 'ডাঃ',

    replyingRefBanner: 'স্বাস্থ্য আপডেটৰ প্ৰসংগত উত্তৰ:',
    clearLink: 'লিংক আঁতৰাওক',

    loadingConversation: 'বাৰ্তালাপ লোড হৈ আছে...',
    noMessagesTitle: 'এতিয়ালৈকে কোনো বাৰ্তা নাই',
    noMessagesDescPatient: 'তলত বাৰ্তা টাইপ কৰি বা মাইক্ৰ\'ফোন টিপি আপোনাৰ চিকিৎসকৰ সৈতে কথা আৰম্ভ কৰক।',
    noMessagesDescDoctor: 'তলত ক্লিনিকেল উত্তৰ টাইপ কৰি বা মাইক্ৰ\'ফোন ব্যৱহাৰ কৰি কথা আৰম্ভ কৰক।',

    youLabel: 'আপুনি',
    doctorRoleLabel: 'চিকিৎসক',
    patientRoleLabel: 'ৰোগী',
    reHealthUpdatePrefix: 'প্ৰসংগ: স্বাস্থ্য আপডেট',
    originalStatementLabel: 'মূল বক্তব্য',
    originalPatientStatementLabel: 'ৰোগীৰ মূল বক্তব্য',
    translationLabel: 'অনুবাদ',
    originalReplyLabel: 'চিকিৎসকৰ মূল উত্তৰ',
    audioRecordedBadge: 'অডিঅ\' ৰেকৰ্ড কৰা হৈছে',

    playAudioBtn: 'শুনক',
    playingAudioBtn: 'বাজি আছে...',
    playOriginalAudio: 'মূল অডিঅ\' শুনক',
    playingOriginal: 'মূল অডিঅ\' বাজি আছে...',
    playTranslatedAudio: 'অনুবাদিত অডিঅ\' শুনক',
    playingTranslation: 'অনুবাদ বাজি আছে...',
    listenTooltip: 'বাৰ্তাৰ অডিঅ\' শুনক',
    listenOriginalTooltip: 'মূল বক্তব্যৰ অডিঅ\' শুনক',
    listenTranslatedTooltip: 'অনুবাদিত বাৰ্তা শুনক',

    viewOriginalToggle: 'মূল উত্তৰ চাওক',
    hideOriginalToggle: 'মূল লুকুৱাওক',
    translatingLabel: 'অনুবাদ হৈ আছে...',
    translateBtn: 'অনুবাদ কৰক',
    readStatusTooltip: 'পঢ়া হ\'ল',
    deliveredStatusTooltip: 'প্ৰেৰণ কৰা হ\'ল',
    dismissBtn: 'বন্ধ কৰক',

    attachToUpdateLabel: 'আপডেটৰ সৈতে সংলগ্ন কৰক:',
    generalMessageOption: '-- সাধাৰণ বাৰ্তা --',
    updateOptionPrefix: 'আপডেট',
    suggestionsLabel: 'পৰামৰ্শ:',
    doctorQuickChips: [
      'জ্বৰ কমাটো এটা ভাল লক্ষণ। কুহুমীয়া পানী আৰু জিৰণি অব্যাহত ৰাখক।',
      'অনুগ্ৰহ কৰি বৰ্তমানৰ ঔষধ অব্যাহত ৰাখক আৰু কাইলৈ নতুন আপডেট ৰেকৰ্ড কৰক।',
      'দিনত দুবাৰ ভাপ ল\'লে কাহত আৰাম পাব।',
      'উশাহ লোৱাত কষ্ট বা অধিক জ্বৰ হ\'লে তৎকালীনভাৱে যোগাযোগ কৰক।',
    ],

    listeningStatus: '{lang} ভাষাত শুনি আছে ({sec}s)... মাইক্ৰ\'ফোনত স্পষ্টকৈ কওক',
    stopRecording: 'ৰেকৰ্ডিং বন্ধ কৰক',
    transcribingPlaceholder: 'আপোনাৰ কণ্ঠ ৰিয়েল-টাইমত লিখা হৈ আছে...',
    doctorComposerPlaceholder: 'ক্লিনিকেল উত্তৰ লিখক বা ক\'বলৈ মাইক টিপক...',
    patientComposerPlaceholder: 'আপোনাৰ চিকিৎসকলৈ বাৰ্তা লিখক বা ক\'বলৈ মাইক টিপক...',
    charsSuffix: 'আখৰ',
    recordVoiceTooltip: 'ভইচ বাৰ্তা ৰেকৰ্ড কৰক',
    stopRecordingTooltip: 'ৰেকৰ্ডিং বন্ধ কৰক',
    sendTooltip: 'বাৰ্তা পঠিয়াওক',
    voiceHint: 'ভইচ বাৰ্তা স্বয়ংক্ৰিয়ভাৱে লিখা হয়। পঠোৱাৰ আগতে আপুনি টেক্সট সম্পাদনা কৰিব পাৰে।',
    failedToSendError: 'বাৰ্তা পঠিয়াব পৰা নগ\'ল। অনুগ্ৰহ কৰি পুনৰ চেষ্টা কৰক।',

    languageNames: {
      en: 'ইংৰাজী',
      hi: 'হিন্দী',
      hinglish: 'হিংলিছ',
      bn: 'বঙালী',
      ta: 'তামিল',
      te: 'তেলেগু',
      mr: 'মাৰাঠী',
      gu: 'গুজৰাটী',
      kn: 'কানাড়া',
      ml: 'মালায়ালম',
      pa: 'পঞ্জাবী',
      or: 'ওড়িয়া',
      as: 'অসমীয়া',
    },
  },
};
