import assert from 'assert';
import { messagingTranslations } from './client/src/i18n/messagingTranslations.ts';
import { translations, languageOptions, appLanguageToLocale } from './client/src/i18n/translations.ts';
import {
  normalizeLanguageCode,
  isSameLanguage,
  translateOfflineClinicalText,
} from './client/src/services/offlineTranslation.ts';
import { speechService } from './client/src/services/speech.ts';
import { getLanguageDescription, translateText } from './server/src/services/gemini.ts';
import { getSpokenFeedbackForIntent } from './client/src/services/voiceNavigation.ts';

console.log('===============================================================');
console.log('VOICEFLOW COMPLETE BILINGUAL/MULTILINGUAL MESSAGING TEST SUITE');
console.log('===============================================================\n');

let passed = 0;
function check(cond, label) {
  assert.ok(cond, `FAILED: ${label}`);
  console.log(`✅ [PASS] ${label}`);
  passed++;
}

async function runTests() {
  const allLangs = ['en', 'hi', 'hinglish', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml', 'pa', 'or', 'as'];

  // -------------------------------------------------------------------------
  // TEST 1: Hinglish vs Hindi Strict Isolation (Root Cause Regression Test)
  // -------------------------------------------------------------------------
  console.log('--- TEST 1: Hinglish vs Hindi Isolation ---');
  check(normalizeLanguageCode('hinglish') === 'hinglish', 'normalizeLanguageCode("hinglish") === "hinglish"');
  check(normalizeLanguageCode('hi-IN') === 'hi', 'normalizeLanguageCode("hi-IN") === "hi"');
  check(!isSameLanguage('hinglish', 'hi-IN'), 'Hinglish and Hindi (hi-IN) are NEVER treated as same language');
  check(!isSameLanguage('hinglish', 'hi'), 'Hinglish and Hindi (hi) are NEVER treated as same language');
  check(isSameLanguage('hi-IN', 'hi'), 'hi-IN and hi normalize to the same language');
  check(isSameLanguage('en-IN', 'en'), 'en-IN and en normalize to the same language');

  const descHinglish = getLanguageDescription('hinglish');
  const descHindi = getLanguageDescription('hi-IN');
  check(descHinglish.toLowerCase().includes('hinglish'), `Backend getLanguageDescription("hinglish") -> "${descHinglish}" (must NOT be Hindi)`);
  check(descHindi.includes('Hindi'), `Backend getLanguageDescription("hi-IN") -> "${descHindi}"`);

  check(messagingTranslations.en.languageNames.hinglish === 'Hinglish', 'English UI labels Hinglish as "Hinglish"');
  check(messagingTranslations.hi.languageNames.hinglish === 'हिंग्लिश', 'Hindi UI labels Hinglish as "हिंग्लिश"');
  check(messagingTranslations.hinglish.languageNames.hinglish === 'Hinglish', 'Hinglish UI labels Hinglish as "Hinglish"');

  // -------------------------------------------------------------------------
  // TEST 2: Scenario 1 — Patient: Hinglish, Doctor: English
  // -------------------------------------------------------------------------
  console.log('\n--- TEST 2: Scenario 1 (Patient: Hinglish | Doctor: English) ---');
  const patientMsg1 = 'Doctor, fever pehle se kaafi kam hai lekin halki khansi abhi bhi ho rahi hai.';
  const s1DocTranslation = await translateText({
    text: patientMsg1,
    sourceLanguage: 'hinglish',
    targetLanguage: 'en-IN',
    roleContext: 'patient_to_doctor',
  });
  check(s1DocTranslation.translatedText.toLowerCase().includes('fever') && s1DocTranslation.translatedText.toLowerCase().includes('cough'), `Hinglish -> English for Doctor: "${s1DocTranslation.translatedText}"`);

  const docReply1 = 'Your fever improving is a positive sign. Continue monitoring your symptoms.';
  const s1PatTranslation = await translateText({
    text: docReply1,
    sourceLanguage: 'en-IN',
    targetLanguage: 'hinglish',
    roleContext: 'doctor_to_patient',
  });
  check(s1PatTranslation.translatedText.toLowerCase().includes('fever') && /[\u0900-\u097F]/.test(s1PatTranslation.translatedText) === false, `English -> Roman-script Hinglish for Patient (no Devanagari): "${s1PatTranslation.translatedText}"`);

  // Also test client offline translator parity
  const clientOfflineS1Doc = translateOfflineClinicalText(patientMsg1, 'en-IN', 'hinglish', 'patient_to_doctor');
  check(clientOfflineS1Doc.toLowerCase().includes('cough'), `Client offline Hinglish -> English: "${clientOfflineS1Doc}"`);
  const clientOfflineS1Pat = translateOfflineClinicalText(docReply1, 'hinglish', 'en-IN', 'doctor_to_patient');
  check(!/[\u0900-\u097F]/.test(clientOfflineS1Pat) && clientOfflineS1Pat.toLowerCase().includes('monitor'), `Client offline English -> Hinglish: "${clientOfflineS1Pat}"`);

  // -------------------------------------------------------------------------
  // TEST 3: Scenario 2 — Patient: Hindi, Doctor: Hinglish
  // -------------------------------------------------------------------------
  console.log('\n--- TEST 3: Scenario 2 (Patient: Hindi | Doctor: Hinglish) ---');
  const patientMsg2 = 'डॉक्टर, मेरा बुखार पहले से काफी कम है लेकिन हल्की खांसी अभी भी हो रही है।';
  const s2DocTranslation = translateOfflineClinicalText(patientMsg2, 'hinglish', 'hi-IN', 'patient_to_doctor');
  check(!/[\u0900-\u097F]/.test(s2DocTranslation) && s2DocTranslation.toLowerCase().includes('khansi'), `Hindi -> Hinglish for Doctor: "${s2DocTranslation}"`);

  const docReply2 = 'Fever kam hona ek achha sign hai. Apne symptoms monitor karte rahein.';
  const s2PatTranslation = translateOfflineClinicalText(docReply2, 'hi-IN', 'hinglish', 'doctor_to_patient');
  check(/[\u0900-\u097F]/.test(s2PatTranslation) && s2PatTranslation.includes('बुखार'), `Hinglish -> Hindi Devanagari for Patient: "${s2PatTranslation}"`);

  // -------------------------------------------------------------------------
  // TEST 4: Scenario 3 — Patient: English, Doctor: Hindi
  // -------------------------------------------------------------------------
  console.log('\n--- TEST 4: Scenario 3 (Patient: English | Doctor: Hindi) ---');
  const patientMsg3 = 'Doctor, my fever has reduced considerably, but I still have a mild cough.';
  const s3DocTranslation = await translateText({
    text: patientMsg3,
    sourceLanguage: 'en-IN',
    targetLanguage: 'hi-IN',
    roleContext: 'patient_to_doctor',
  });
  check(/[\u0900-\u097F]/.test(s3DocTranslation.translatedText) && s3DocTranslation.translatedText.includes('बुखार'), `English -> Hindi for Doctor: "${s3DocTranslation.translatedText}"`);

  const docReply3 = 'आपका बुखार कम होना एक सकारात्मक संकेत है। अपने लक्षणों की निगरानी जारी रखें।';
  const s3PatTranslation = translateOfflineClinicalText(docReply3, 'en-IN', 'hi-IN', 'doctor_to_patient');
  check(s3PatTranslation.toLowerCase().includes('fever') && s3PatTranslation.toLowerCase().includes('positive sign'), `Hindi -> English for Patient: "${s3PatTranslation}"`);

  // -------------------------------------------------------------------------
  // TEST 5: Scenario 4 — Same Language (Zero Redundant Translation)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST 5: Scenario 4 (Same Language Detection) ---');
  for (const lang of allLangs) {
    const loc = appLanguageToLocale(lang);
    check(isSameLanguage(loc, lang), `isSameLanguage("${loc}", "${lang}") is true`);
    const unchanged = translateOfflineClinicalText('Sample clinical text', loc, lang, 'doctor_to_patient');
    check(unchanged === 'Sample clinical text', `Same language "${lang}" preserves exact original text`);
  }

  // -------------------------------------------------------------------------
  // TEST 6: Scenario 5 — All 13 Languages Complete UI & Translation Coverage
  // -------------------------------------------------------------------------
  console.log('\n--- TEST 6: All 13 Languages Full UI & Translation Coverage ---');
  const requiredMtKeys = Object.keys(messagingTranslations.en);
  for (const lang of allLangs) {
    check(Boolean(translations[lang]?.tabMessages && translations[lang].tabMessages.trim().length > 0), `locales/${lang}.ts has non-empty tabMessages ("${translations[lang]?.tabMessages}")`);

    const mt = messagingTranslations[lang];
    check(Boolean(mt), `messagingTranslations["${lang}"] exists`);
    for (const key of requiredMtKeys) {
      const val = mt[key];
      if (key === 'languageNames') {
        for (const innerLang of allLangs) {
          assert.ok(val[innerLang] && val[innerLang].trim().length > 0, `Missing languageNames.${innerLang} in ${lang}`);
        }
      } else if (Array.isArray(val)) {
        assert.ok(val.length === 4 && val.every((x) => x.trim().length > 0), `Missing doctorQuickChips in ${lang}`);
      } else {
        assert.ok(typeof val === 'string' && val.trim().length > 0, `Missing ${key} in ${lang}`);
      }
    }
    passed++;

    const spoken = getSpokenFeedbackForIntent('OPEN_MESSAGES', lang);
    check(Boolean(spoken && spoken.trim().length > 0), `Voice Nav OPEN_MESSAGES spoken feedback present for ${lang}`);

    const translatedSample = translateOfflineClinicalText('Your fever improving is a positive sign. Continue monitoring your symptoms.', appLanguageToLocale(lang), 'en-IN', 'doctor_to_patient');
    check(Boolean(translatedSample && translatedSample.trim().length > 0), `Doctor->Patient translation works for ${lang}: "${translatedSample.slice(0, 45)}..."`);
  }

  // -------------------------------------------------------------------------
  // TEST 7: Speech & TTS Locale Mapping (Especially Hinglish)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST 7: Speech & TTS Language Mapping ---');
  check(speechService.getRecognitionLocale('hinglish') === 'en-IN', 'Hinglish STT uses en-IN (Roman script, NEVER converts Hinglish to Hindi Devanagari)');
  check(speechService.getSynthesisLocale('hinglish', 'Fever kam hona ek achha sign hai.') === 'en-IN', 'Hinglish Roman TTS uses en-IN (NOT Hindi Devanagari)');
  check(speechService.getSynthesisLocale('hi-IN', 'आपका बुखार कम होना') === 'hi-IN', 'Hindi TTS uses hi-IN');
  for (const opt of languageOptions) {
    const recLoc = speechService.getRecognitionLocale(opt.locale);
    const synLoc = speechService.getSynthesisLocale(opt.locale, 'sample');
    assert.ok(recLoc && synLoc, `Valid speech locales for ${opt.code}`);
  }
  console.log(`✅ [PASS] Valid STT & TTS locales verified across all ${languageOptions.length} supported languages`);
  passed++;

  console.log('\n===============================================================');
  console.log(`TEST SUITE COMPLETE: ${passed} ASSERTIONS PASSED (0 FAILED)`);
  console.log('===============================================================');
}

runTests().catch((err) => {
  console.error('❌ TEST FAILED:', err);
  process.exit(1);
});
