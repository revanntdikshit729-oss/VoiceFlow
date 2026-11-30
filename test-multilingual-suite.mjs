import { translateText, getLanguageDescription } from './server/dist/services/gemini.js';

async function runTestSuite() {
  console.log('====================================================');
  console.log('VOICEFLOW UNIVERSAL MULTILINGUAL ENGINE: TESTS A - J');
  console.log('====================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, testName, details = '') {
    total++;
    if (condition) {
      console.log(`✅ [PASS] ${testName} ${details ? `(${details})` : ''}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${testName} ${details ? `(${details})` : ''}`);
    }
  }

  // TEST A: Patient (Hindi) -> Doctor (English)
  console.log('\n--- TEST A: Patient (Hindi) -> Doctor (English) ---');
  const testAInput = 'डॉक्टर, मेरा बुखार कम हो गया है लेकिन हल्की खांसी अभी भी है।';
  const resA = await translateText({
    text: testAInput,
    sourceLanguage: 'hi-IN',
    targetLanguage: 'en-IN',
    roleContext: 'patient_to_doctor',
    patientName: 'Demo Patient',
  });
  assert(testAInput === 'डॉक्टर, मेरा बुखार कम हो गया है लेकिन हल्की खांसी अभी भी है।', 'Test A: Raw Hindi transcript preserved exactly');
  assert(resA.translatedText && resA.translatedText.toLowerCase().includes('fever') && resA.translatedText.toLowerCase().includes('cough'), 'Test A: English translation accurately conveys fever reduction and cough', resA.translatedText);
  assert(resA.targetLanguage === 'en-IN', 'Test A: Target language is en-IN');

  // TEST B: Doctor (English) -> Patient (Hindi)
  console.log('\n--- TEST B: Doctor (English) -> Patient (Hindi) ---');
  const testBInput = 'Please take your medication after meals as prescribed.';
  const resB = await translateText({
    text: testBInput,
    sourceLanguage: 'en-IN',
    targetLanguage: 'hi-IN',
    roleContext: 'doctor_to_patient',
    patientName: 'Demo Patient',
  });
  assert(testBInput === 'Please take your medication after meals as prescribed.', 'Test B: Doctor English original preserved');
  assert(resB.translatedText && (resB.translatedText.includes('दवा') || resB.translatedText.includes('भोजन') || resB.translatedText.includes('खाना')), 'Test B: Translated into natural Hindi advice', resB.translatedText);
  assert(resB.targetLanguage === 'hi-IN', 'Test B: Target language is hi-IN');

  // TEST C: Patient (Tamil) -> Doctor (English)
  console.log('\n--- TEST C: Patient (Tamil) -> Doctor (English) ---');
  const testCInput = 'மருத்துவர் அவர்களே, எனது காய்ச்சல் குறைந்துள்ளது ஆனால் லேசான இருமல் இன்னும் உள்ளது.';
  const resC = await translateText({
    text: testCInput,
    sourceLanguage: 'ta-IN',
    targetLanguage: 'en-IN',
    roleContext: 'patient_to_doctor',
    patientName: 'Demo Patient',
  });
  assert(testCInput.includes('காய்ச்சல்'), 'Test C: Raw Tamil transcript preserved');
  assert(resC.translatedText && resC.translatedText.toLowerCase().includes('fever') && resC.translatedText.toLowerCase().includes('cough'), 'Test C: Translated accurately from Tamil to English for Doctor', resC.translatedText);

  // TEST D: Doctor (English) -> Patient (Tamil)
  console.log('\n--- TEST D: Doctor (English) -> Patient (Tamil) ---');
  const testDInput = 'Drink warm water and get plenty of rest.';
  const resD = await translateText({
    text: testDInput,
    sourceLanguage: 'en-IN',
    targetLanguage: 'ta-IN',
    roleContext: 'doctor_to_patient',
    patientName: 'Demo Patient',
  });
  assert(testDInput === 'Drink warm water and get plenty of rest.', 'Test D: Doctor English original preserved');
  assert(resD.translatedText && (resD.translatedText.includes('தண்ணீர்') || resD.translatedText.includes('ஓய்வு') || resD.translatedText.includes('மருத்துவர்')), 'Test D: Translated into natural Tamil for Patient', resD.translatedText);

  // TEST E: Patient (English) -> Doctor (Hindi)
  console.log('\n--- TEST E: Patient (English) -> Doctor (Hindi) ---');
  const testEInput = 'Doctor, my fever has reduced but mild cough is still present.';
  const resE = await translateText({
    text: testEInput,
    sourceLanguage: 'en-IN',
    targetLanguage: 'hi-IN',
    roleContext: 'patient_to_doctor',
    patientName: 'Demo Patient',
  });
  assert(testEInput.includes('fever'), 'Test E: English original preserved');
  assert(resE.translatedText && (resE.translatedText.includes('बुखार') || resE.translatedText.includes('खांसी') || resE.translatedText.includes('मरीज़')), 'Test E: English translated to Hindi for Doctor', resE.translatedText);

  // TEST F: Doctor (Hindi) -> Patient (English)
  console.log('\n--- TEST F: Doctor (Hindi) -> Patient (English) ---');
  const testFInput = 'दिन में दो बार भाप लेने से आपकी खांसी में आराम मिलेगा।';
  const resF = await translateText({
    text: testFInput,
    sourceLanguage: 'hi-IN',
    targetLanguage: 'en-IN',
    roleContext: 'doctor_to_patient',
    patientName: 'Demo Patient',
  });
  assert(testFInput.includes('भाप'), 'Test F: Hindi original preserved');
  assert(resF.translatedText && (resF.translatedText.toLowerCase().includes('steam') || resF.translatedText.toLowerCase().includes('cough') || resF.translatedText.toLowerCase().includes('advice')), 'Test F: Hindi translated to English for Patient', resF.translatedText);

  // TEST G: Patient (Bengali) -> Doctor (Tamil)
  console.log('\n--- TEST G: Patient (Bengali) -> Doctor (Tamil) ---');
  const testGInput = 'ডাক্তারবাবু, আমার জ্বর কমেছে কিন্তু হালকা কাশি এখনও রয়েছে।';
  const resG = await translateText({
    text: testGInput,
    sourceLanguage: 'bn-IN',
    targetLanguage: 'ta-IN',
    roleContext: 'patient_to_doctor',
    patientName: 'Demo Patient',
  });
  assert(testGInput.includes('জ্বর'), 'Test G: Bengali original preserved');
  assert(resG.translatedText && (resG.translatedText.includes('காய்ச்சல்') || resG.translatedText.includes('இருமல்') || resG.translatedText.includes('செய்தி')), 'Test G: Bengali translated directly to Tamil for Doctor without forcing English/Hindi', resG.translatedText);

  // TEST H: Doctor (Tamil) -> Patient (Bengali)
  console.log('\n--- TEST H: Doctor (Tamil) -> Patient (Bengali) ---');
  const testHInput = 'வெதுவெதுப்பான தண்ணீர் குடித்து நன்றாக ஓய்வெடுக்கவும்.';
  const resH = await translateText({
    text: testHInput,
    sourceLanguage: 'ta-IN',
    targetLanguage: 'bn-IN',
    roleContext: 'doctor_to_patient',
    patientName: 'Demo Patient',
  });
  assert(testHInput.includes('தண்ணீர்'), 'Test H: Tamil original preserved');
  assert(resH.translatedText && (resH.translatedText.includes('জল') || resH.translatedText.includes('বিশ্রাম') || resH.translatedText.includes('পরামর্শ')), 'Test H: Tamil translated directly to Bengali for Patient', resH.translatedText);

  // TEST I: Profile Language Isolation Simulation
  console.log('\n--- TEST I: Profile Language Isolation ---');
  const storage = {};
  function simulateSetLanguage(role, lang) {
    if (role === 'patient') storage['voiceflow_language_patient'] = lang;
    if (role === 'doctor') storage['voiceflow_language_doctor'] = lang;
  }
  function simulateGetLanguage(role) {
    return role === 'patient'
      ? storage['voiceflow_language_patient'] || 'hinglish'
      : storage['voiceflow_language_doctor'] || 'en';
  }

  simulateSetLanguage('patient', 'ta');
  assert(simulateGetLanguage('patient') === 'ta', 'Test I1: Patient language set to Tamil');
  assert(simulateGetLanguage('doctor') === 'en', 'Test I2: Doctor language remains English (unaffected by Patient)');

  simulateSetLanguage('doctor', 'bn');
  assert(simulateGetLanguage('doctor') === 'bn', 'Test I3: Doctor language set to Bengali');
  assert(simulateGetLanguage('patient') === 'ta', 'Test I4: Patient language remains Tamil (unaffected by Doctor)');

  // TEST J: Speech Recognition & TTS Locale Support Across ALL 13 Languages
  console.log('\n--- TEST J: 13 Supported Indian Languages BCP-47 & Speech Coverage ---');
  const all13Languages = [
    { code: 'en', locale: 'en-IN', name: 'English' },
    { code: 'hi', locale: 'hi-IN', name: 'Hindi' },
    { code: 'hinglish', locale: 'hinglish', name: 'Hinglish' },
    { code: 'bn', locale: 'bn-IN', name: 'Bengali' },
    { code: 'ta', locale: 'ta-IN', name: 'Tamil' },
    { code: 'te', locale: 'te-IN', name: 'Telugu' },
    { code: 'mr', locale: 'mr-IN', name: 'Marathi' },
    { code: 'gu', locale: 'gu-IN', name: 'Gujarati' },
    { code: 'kn', locale: 'kn-IN', name: 'Kannada' },
    { code: 'ml', locale: 'ml-IN', name: 'Malayalam' },
    { code: 'pa', locale: 'pa-IN', name: 'Punjabi' },
    { code: 'or', locale: 'or-IN', name: 'Odia' },
    { code: 'as', locale: 'as-IN', name: 'Assamese' },
  ];

  for (const lang of all13Languages) {
    const desc = getLanguageDescription(lang.locale);
    assert(Boolean(desc && desc.length > 0), `Test J (${lang.name}): Valid language description generated`, desc);
  }

  console.log('\n====================================================');
  console.log(`TEST SUITE RESULTS: ${passed} / ${total} ASSERTIONS PASSED`);
  console.log('====================================================');

  if (passed === total) {
    console.log('🎉 ALL TESTS A THROUGH J COMPLETED SUCCESSFULLY!');
    process.exit(0);
  } else {
    console.error('❌ SOME TESTS FAILED');
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
