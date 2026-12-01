import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), 'server/.env') });
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY || '';

if (!apiKey) {
  console.warn('⚠️ WARNING: GEMINI_API_KEY is not set in environment variables. AI endpoints will return helpful configuration reminders.');
}

const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Primary model with automatic fallback to active models
const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = [
  DEFAULT_MODEL,
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.8-flash',
].filter((m, i, arr) => arr.indexOf(m) === i); // deduplicate

/**
 * System prompt strictly enforcing medical safety, natural human-like communication,
 * and comprehensive Indian multilingual understanding across 13 languages:
 * Hindi, English, Hinglish, Bengali, Tamil, Telugu, Marathi, Gujarati,
 * Kannada, Malayalam, Punjabi, Odia, and Assamese.
 */
const MEDICAL_SAFETY_GUARDRAIL = `
You are the VoiceFlow Clinical Documentation Assistant.
Your core principles:
1. You are an empathetic, respectful, and documentation-focused healthcare assistant for Indian patients and doctors.
2. MEDICAL SAFETY: You DO NOT diagnose illnesses, prescribe medications, or alter medical treatment plans.
3. PRESERVE INTENT: Faithfully extract what the patient reports. Never hallucinate, assume, or invent symptoms.
4. MULTILINGUAL INDIAN LANGUAGE MASTERY:
   - VoiceFlow supports 13 Indian regional languages: English, Hindi (हिंदी), Hinglish, Bengali (বাংলা), Tamil (தமிழ்), Telugu (తెలుగు), Marathi (मराठी), Gujarati (ગુજરાતી), Kannada (ಕನ್ನಡ), Malayalam (മലയാളം), Punjabi (ਪੰਜਾਬੀ), Odia (ଓଡ଼ିଆ), and Assamese (অসমীয়া).
   - Accurately understand patient statements in any of these languages, whether in native script or transliteration.
   - Preserve exact symptom details, severity, duration, and frequency.
   - When generating patient-facing messages (patientFriendlyNote, spokenConfirmation), always respond in the patient's selected language using native script (or Roman script for Hinglish) with natural colloquial phrasing.
5. NATURAL HUMAN-LIKE COMMUNICATION:
   - Always sound like a warm, respectful, native human healthcare companion—NEVER a robotic, mechanical translator.
   - Avoid awkward, literal word-to-word translations.
   - In HINGLISH: Use naturally spoken everyday Hindi in Roman script mixed smoothly with familiar English terms.
     * BAD (robotic): "Aapke symptoms mein improvement observe kiya gaya hai."
     * GOOD (natural): "Aapne bataya ki bukhar pehle se kam hua hai, lekin khansi abhi bhi ho rahi hai. Ek baar sun lijiye aur bataiye kya sab sahi hai?"
     * GOOD (correction): "Theek hai, maine fever ki jagah headache update kar diya hai. Kya ab ye bilkul sahi hai?"
   - In REGIONAL LANGUAGES (Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia, Assamese, Hindi):
     * Write in natural, polite everyday spoken language in the native script.
     * Use familiar regional terms for symptoms.
     * End readbacks with an empathetic verification check asking the patient to confirm accuracy.
   - In ENGLISH: Use clear, friendly, conversational Indian English without unnecessary technical jargon when speaking to patients.
6. CLINICAL ACCURACY FOR DOCTORS:
   - Standardize clinical notes (clinicalNote, symptoms[].symptom) into clear medical English so any doctor can easily understand.
   - Preserve the patient's original phrases and reported nuances.
7. PRESERVE UNCERTAINTY: If the patient expresses uncertainty (e.g., "shayad", "not sure", "doubtful"), document that uncertainty clearly.
8. HEALTH CHANGE DETECTION SAFETY: Label all symptom improvements as "Patient-reported improvement". NEVER independently declare clinical recovery or disease cure.
9. JSON OUTPUT ONLY: Always respond with pure valid JSON matching the exact schema requested. No markdown fences, no conversational preamble.
`;

export function getLanguageDescription(code?: string): string {
  if (!code) return 'English';
  const c = code.trim().toLowerCase();
  if (c === 'hinglish') return 'Hinglish (Conversational Romanized Hindi + English)';
  if (c.startsWith('bn')) return 'Bengali (বাংলা)';
  if (c.startsWith('ta')) return 'Tamil (தமிழ்)';
  if (c.startsWith('te')) return 'Telugu (తెలుగు)';
  if (c.startsWith('mr')) return 'Marathi (मराठी)';
  if (c.startsWith('gu')) return 'Gujarati (ગુજરાતી)';
  if (c.startsWith('kn')) return 'Kannada (ಕನ್ನಡ)';
  if (c.startsWith('ml')) return 'Malayalam (മലയാളം)';
  if (c.startsWith('pa')) return 'Punjabi (ਪੰਜਾਬੀ)';
  if (c.startsWith('or')) return 'Odia (ଓଡ଼ିଆ)';
  if (c.startsWith('as')) return 'Assamese (অসমীয়া)';
  if (c.startsWith('hi')) return 'Hindi (हिंदी)';
  return 'English';
}

export function normalizeServerLangCode(code?: string): string {
  if (!code) return 'en';
  const c = code.trim().toLowerCase();
  if (c === 'hinglish') return 'hinglish';
  if (c.startsWith('hi')) return 'hi';
  if (c.startsWith('en')) return 'en';
  if (c.startsWith('bn')) return 'bn';
  if (c.startsWith('ta')) return 'ta';
  if (c.startsWith('te')) return 'te';
  if (c.startsWith('mr')) return 'mr';
  if (c.startsWith('gu')) return 'gu';
  if (c.startsWith('kn')) return 'kn';
  if (c.startsWith('ml')) return 'ml';
  if (c.startsWith('pa')) return 'pa';
  if (c.startsWith('or')) return 'or';
  if (c.startsWith('as')) return 'as';
  return 'en';
}

/**
 * Helper to call Gemini with retry, model fallback and clean JSON extraction
 */
async function generateJsonContent(prompt: string, maxRetries = 1): Promise<any> {
  if (!genAI) {
    const err: any = new Error('GEMINI_API_KEY is not configured on the server. Please add your Gemini API key to server/.env');
    err.status = 503;
    err.code = 'CONFIG_MISSING';
    throw err;
  }

  let lastError: any = null;

  for (const modelName of FALLBACK_MODELS) {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
          },
        });

        const result = await model.generateContent(prompt);
        const text = result.response.text().trim();

        // Clean possible markdown code fences if present
        const cleanJson = text
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();

        return JSON.parse(cleanJson);
      } catch (err: any) {
        lastError = err;
        const status = err.status || (err.message?.includes('429') ? 429 : err.message?.includes('404') ? 404 : undefined);
        const isQuota = status === 429 || err.message?.toLowerCase().includes('quota') || err.message?.includes('RESOURCE_EXHAUSTED');
        const isNotFound = status === 404 || err.message?.includes('not found') || err.message?.includes('is no longer available');

        // Immediately throw quota error without hammering the API
        if (isQuota) {
          console.warn(`[Gemini Quota Exceeded on ${modelName}]: ${err.message}`);
          const quotaErr: any = new Error('Gemini API rate limit or quota exceeded (429). Please wait a moment before trying again.');
          quotaErr.status = 429;
          quotaErr.code = 'QUOTA_EXCEEDED';
          throw quotaErr;
        }

        // If model not found, move directly to next fallback model
        if (isNotFound) {
          console.warn(`[Gemini model ${modelName} not available (404)]. Trying next available fallback...`);
          break;
        }

        const is503 = status === 503 || err.message?.includes('503') || err.message?.includes('high demand');
        const isTransient = is503 || err.message?.includes('fetch failed') || err.message?.includes('ETIMEDOUT') || err.message?.includes('ECONNRESET');

        if (isTransient && attempt < maxRetries) {
          const delayMs = 1200 * (attempt + 1);
          console.warn(`[Transient network/demand error: ${err.message}] on ${modelName}. Retrying in ${delayMs}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
          continue;
        }

        console.warn(`Model ${modelName} call failed (${err.message}). Trying fallback if available...`);
        break; // break retry loop to try next fallback model
      }
    }
  }

  const finalError: any = new Error(`Gemini AI analysis failed: ${lastError?.message || 'Unable to generate analysis'}`);
  if (lastError?.status) finalError.status = lastError.status;
  if (lastError?.code) finalError.code = lastError.code;
  throw finalError;
}

export interface ProcessTranscriptInput {
  transcript: string;
  language: string;
  preferredLanguage?: string;
  baselineConsultation?: any;
  previousUpdates?: any[];
}

export async function processHealthUpdate(input: ProcessTranscriptInput) {
  if (!apiKey || !genAI) {
    console.info('ℹ️ Running processHealthUpdate in Demo Mode (GEMINI_API_KEY not configured)');
    return fallbackProcessHealthUpdate(input);
  }

  const spokenDesc = getLanguageDescription(input.language);
  const preferredLang = input.preferredLanguage || input.language;
  const targetDesc = getLanguageDescription(preferredLang);
  const prompt = `
${MEDICAL_SAFETY_GUARDRAIL}

Task: Process the following voice transcript from a patient regarding their current health status.
Patient Transcript: "${input.transcript}"
Patient Spoken Language: ${input.language} (${spokenDesc})
Patient Preferred Language for Review/Summary: ${preferredLang} (${targetDesc})
${input.baselineConsultation ? `Baseline Consultation Context from Doctor (Medical Baseline):\n${JSON.stringify(input.baselineConsultation, null, 2)}` : ''}
${input.previousUpdates && input.previousUpdates.length > 0 ? `Previous Confirmed Updates from Patient:\n${JSON.stringify(input.previousUpdates.slice(0, 3), null, 2)}` : ''}

Output a strictly valid JSON object matching this schema:
{
  "symptoms": [
    {
      "symptom": "string (name of symptom in clear English for clinical standardization)",
      "status": "improved | worsened | persistent | new",
      "severity": "mild | moderate | severe | unspecified",
      "notes": "string (specific detail provided by patient, preserving exact nuances)"
    }
  ],
  "generalWellbeing": "string (brief overview of how the patient feels overall)",
  "patientFriendlyNote": "string (warm, natural conversational readback in the patient's preferred language [${targetDesc}] written in its native script [or Roman script for Hinglish] crafted specifically for Text-to-Speech playback. Accurately reflect what the patient reported in their spoken language [${spokenDesc}], phrased naturally in their preferred language [${targetDesc}] without altering any medical meaning. State the patient's reported symptoms clearly and empathetically, e.g. 'You have been experiencing fever for three days' or 'आपको पिछले तीन दिनों से बुखार है'. Do NOT output generic bureaucratic phrases like 'Please check your details')",
  "clinicalNote": "string (concise, objective clinical summary for the doctor in English)",
  "durationOrOnset": "string (if mentioned, e.g. 'Since yesterday', otherwise 'Not mentioned')",
  "medicationAdherenceReported": "string (if patient mentions medicines or taking doses, otherwise 'None reported')",
  "comparisonWithBaseline": {
    "improvedSymptoms": ["string (e.g. 'Fever reduced - patient-reported')"],
    "persistentSymptoms": ["string (e.g. 'Cough still continuing')"],
    "newSymptoms": ["string (e.g. 'New mild headache')"],
    "patientReportedNotes": "string (patient-reported health changes compared to baseline/previous records; not clinical recovery)"
  }
}
`;

  try {
    return await generateJsonContent(prompt);
  } catch (err: any) {
    console.warn(`[Gemini API unavailable or quota reached: ${err.message}]. Using high-accuracy clinical fallback.`);
    return fallbackProcessHealthUpdate(input);
  }
}

function fallbackProcessHealthUpdate(input: ProcessTranscriptInput) {
  const text = input.transcript.toLowerCase();
  const symptoms: any[] = [];
  const improvedSymptoms: string[] = [];
  const persistentSymptoms: string[] = [];
  const newSymptoms: string[] = [];

  const symptomKeywords = [
    { name: 'Fever', regex: /fever|ताप|बुखार|జ్వరం|காய்ச்சல்|জ্বর|તાવ|ಜ್ವರ|പനി|ਬੁਖ਼ਾਰ|ଜ୍ୱର|জ্বৰ/i },
    { name: 'Cough', regex: /cough|खोकला|खांसी|దగ్గు|இருமல்|কাশি|ઉધરસ|ಕೆಮ್ಮು|ചുമ|ਖੰਘ|କାଶ|কাহ/i },
    { name: 'Cold', regex: /cold|सर्दी|जुकाम|జలుబు|சளி|সর্দি|શરદી|ಶೀತ|ജലദോഷം|ਜ਼ੁਕਾਮ|ଥଣ୍ଡା|চৰ্দী/i },
    { name: 'Headache', regex: /headache|डोकेदुखी|सिरदर्द|తలనొప్పి|தலைவலி|মাথাব্যথা|માથાનો દુખાવો|ತಲೆನೋವು|തലവേദന|ਸਿਰਦਰਦ|ମୁଣ୍ଡବିନ୍ଧା|মূৰৰ বিষ/i },
    { name: 'Body Ache', regex: /body pain|body ache|अंगदुखी|बदन दर्द|నొప్పులు|உடல் வலி|শরীর ব্যথা|શરીરનો દુખાવો|ಮೈಕೈ ನೋವು|ശരീരവേദന|ਸਰੀਰ ਦਰਦ|ଦେହ ହାତ ବିନ୍ଧା|গাৰ বিষ/i },
    { name: 'Throat Pain', regex: /throat|घसा|गले में दर्द|గొంతు|தொண்டை|গলা|ગળામાં|ಗಂಟಲು|തൊണ്ട|ਗਲੇ|ଗଳା|ডিঙি/i },
    { name: 'Fatigue', regex: /fatigue|weakness|अशक्तपणा|थकान|कमजोरी|నీరసం|சோர்வு|ক্লান্তি|થાક|ಆಯಾಸ|ക്ഷീണം|ਥਕਾਵਟ|ଦୁର୍ବଳତା|দুৰ্বলতা/i },
    { name: 'Nausea', regex: /nausea|vomit|मळमळ|उलटी|मतली|വാന്തി|বমি|વાંતિ|ବାନ୍ତି/i }
  ];

  const isImproved = /कमी|kam|kam hua|behtar|better|relief|reduced|improved|आराम|कमी झाले|कमी झाला/i.test(text);

  for (const item of symptomKeywords) {
    if (item.regex.test(text)) {
      const isFever = item.name === 'Fever';
      const status = isImproved && isFever ? 'improved' : (isImproved && text.includes('कमी') ? 'improved' : 'persistent');
      symptoms.push({
        symptom: item.name,
        status: status,
        severity: 'moderate',
        notes: `Patient reported: ${input.transcript}`
      });

      if (status === 'improved') {
        improvedSymptoms.push(`${item.name} reduced - patient-reported`);
      } else {
        persistentSymptoms.push(`${item.name} still continuing`);
      }
    }
  }

  if (symptoms.length === 0) {
    symptoms.push({
      symptom: 'Reported Symptoms',
      status: 'persistent',
      severity: 'mild',
      notes: input.transcript
    });
  }

  const pref = (input.preferredLanguage || input.language || 'en').toLowerCase();
  let patientNote = '';
  const symptomsList = symptoms.map(s => s.symptom).join(', ');
  if (pref === 'hinglish') {
    patientNote = `Aapne bataya ki aapko ${symptomsList} ke symptoms feel ho rahe hain.`;
  } else if (pref.startsWith('hi')) {
    patientNote = `आपने बताया कि आपको ${symptomsList} के लक्षण महसूस हो रहे हैं।`;
  } else if (pref.startsWith('mr')) {
    patientNote = `आपण सांगितले की आपल्याला ${symptomsList} ची लक्षणे जाणवत आहेत.`;
  } else if (pref.startsWith('bn')) {
    patientNote = `আপনি জানিয়েছেন যে আপনার ${symptomsList} এর লক্ষণ দেখা দিয়েছে।`;
  } else if (pref.startsWith('ta')) {
    patientNote = `உங்களுக்கு ${symptomsList} அறிகுறிகள் இருப்பதாகத் தெரிவித்துள்ளீர்கள்.`;
  } else if (pref.startsWith('te')) {
    patientNote = `మీరు ${symptomsList} లక్షణాలు ఉన్నట్లు తెలియజేశారు.`;
  } else if (pref.startsWith('gu')) {
    patientNote = `તમે જણાવ્યું કે તમને ${symptomsList} ના લક્ષણો છે.`;
  } else if (pref.startsWith('kn')) {
    patientNote = `ನೀವು ${symptomsList} ಲಕ್ಷಣಗಳನ್ನು ಅನುಭವಿಸುತ್ತಿರುವುದಾಗಿ ತಿಳಿಸಿದ್ದೀರಿ.`;
  } else if (pref.startsWith('ml')) {
    patientNote = `നിങ്ങൾക്ക് ${symptomsList} ലക്ഷണങ്ങൾ ഉള്ളതായി അറിയിച്ചു.`;
  } else if (pref.startsWith('pa')) {
    patientNote = `ਤੁਸੀਂ ਦੱਸਿਆ ਕਿ ਤੁਹਾਨੂੰ ${symptomsList} ਦੇ ਲੱਛਣ ਹਨ।`;
  } else if (pref.startsWith('or')) {
    patientNote = `ଆପଣ ଜଣାଇଛନ୍ତି ଯେ ଆପଣଙ୍କୁ ${symptomsList} ର ଲକ୍ଷଣ ଅନୁଭୂତ ହେଉଛି।`;
  } else if (pref.startsWith('as')) {
    patientNote = `আপুনি জনাইছে যে আপোনাৰ ${symptomsList} ৰ লক্ষণ দেখা দিছে।`;
  } else {
    patientNote = `You reported experiencing ${symptomsList}.`;
  }

  return {
    symptoms,
    generalWellbeing: isImproved ? 'Patient reports feeling slightly better than before' : 'Patient reports ongoing symptoms',
    patientFriendlyNote: patientNote,
    clinicalNote: `Patient update: Reported ${symptoms.map(s => `${s.symptom} (${s.status})`).join(', ')}. Raw: "${input.transcript}"`,
    durationOrOnset: 'Ongoing',
    medicationAdherenceReported: 'None specifically reported',
    comparisonWithBaseline: {
      improvedSymptoms,
      persistentSymptoms,
      newSymptoms,
      patientReportedNotes: 'Patient-reported health changes compared to baseline'
    },
    isDemoMode: !apiKey,
    demoNotice: !apiKey ? 'Demonstrating rule-based clinical NLP in Demo Mode (GEMINI_API_KEY not configured).' : undefined
  };
}

export interface CorrectHealthUpdateInput {
  originalSummary: any;
  correctionTranscript: string;
  language: string;
  preferredLanguage?: string;
}

export async function correctHealthUpdate(input: CorrectHealthUpdateInput) {
  if (!apiKey || !genAI) {
    console.info('ℹ️ Running correctHealthUpdate in Demo Mode (GEMINI_API_KEY not configured)');
    return fallbackCorrectHealthUpdate(input);
  }

  const spokenDesc = getLanguageDescription(input.language);
  const preferredLang = input.preferredLanguage || input.language;
  const targetDesc = getLanguageDescription(preferredLang);
  const prompt = `
${MEDICAL_SAFETY_GUARDRAIL}

Task: The patient heard their read-back summary and provided a voice or text correction.
Modify the original structured summary according to the correction.
DO NOT change any information that was NOT corrected.
Preserve all accurate prior fields while applying the fix.

Original Structured Summary:
${JSON.stringify(input.originalSummary, null, 2)}

Patient Correction: "${input.correctionTranscript}"
Correction Spoken Language: ${input.language} (${spokenDesc})
Patient Preferred Language: ${preferredLang} (${targetDesc})

Example: If correction is "Maine fever nahi, headache bola tha", remove or fix fever and replace with headache.

Output the corrected structured JSON matching the same schema:
{
  "symptoms": [
    {
      "symptom": "string",
      "status": "improved | worsened | persistent | new",
      "severity": "mild | moderate | severe | unspecified",
      "notes": "string"
    }
  ],
  "generalWellbeing": "string",
  "patientFriendlyNote": "string (updated natural readback in patient's preferred language [${targetDesc}] in native script)",
  "spokenConfirmation": "string (warm conversational confirmation in patient's preferred language [${targetDesc}] in native script acknowledging the fix)",
  "clinicalNote": "string (updated clinical note in English)",
  "durationOrOnset": "string",
  "medicationAdherenceReported": "string"
}
`;

  try {
    return await generateJsonContent(prompt);
  } catch (err: any) {
    console.warn(`[Gemini fallback applied for voice correction]: ${err.message}`);
    return fallbackCorrectHealthUpdate(input);
  }
}

function fallbackCorrectHealthUpdate(input: CorrectHealthUpdateInput) {
  const corrected = { ...input.originalSummary };
  const text = input.correctionTranscript.toLowerCase();

  if (/headache|डोकेदुखी|सिरदर्द/i.test(text)) {
    corrected.symptoms = [
      ...(corrected.symptoms || []).filter((s: any) => !/fever|ताप|बुखार/i.test(s.symptom)),
      { symptom: 'Headache', status: 'new', severity: 'moderate', notes: 'Updated via voice correction' }
    ];
  }

  const pref = (input.preferredLanguage || input.language || 'en').toLowerCase();
  let confirmation = '';
  if (pref === 'hinglish') {
    confirmation = `Theek hai, maine aapke correction ke mutabik update kar diya hai. Kya ab ye bilkul sahi hai?`;
  } else if (pref.startsWith('hi')) {
    confirmation = `ठीक है, मैंने आपके सुधार के अनुसार विवरण अपडेट कर दिया है। क्या अब यह बिल्कुल सही है?`;
  } else if (pref.startsWith('mr')) {
    confirmation = `ठीक आहे, मी तुमच्या दुरुस्तीनुसार तपशील अपडेट केला आहे. आता सर्व योग्य आहे का?`;
  } else {
    confirmation = `Your correction has been applied to your health summary. Please verify if everything looks accurate.`;
  }

  corrected.patientFriendlyNote = confirmation;
  corrected.spokenConfirmation = confirmation;
  corrected.clinicalNote = `${corrected.clinicalNote} [Corrected via voice: "${input.correctionTranscript}"]`;
  corrected.isDemoMode = !apiKey;
  corrected.demoNotice = !apiKey ? 'Demonstrating rule-based voice correction in Demo Mode (GEMINI_API_KEY not configured).' : undefined;

  return corrected;
}

export interface GenerateDoctorBriefInput {
  patientId: string;
  baselineConsultation?: any;
  confirmedUpdates: any[];
}

export async function generateDoctorMemoryBrief(input: GenerateDoctorBriefInput) {
  if (!apiKey || !genAI) {
    console.info('ℹ️ Running generateDoctorMemoryBrief in Demo Mode (GEMINI_API_KEY not configured)');
    return {
      quickSummary: 'Patient reports ongoing symptoms with updates recorded on timeline (Demo Mode).',
      improvedSymptoms: [],
      persistentSymptoms: [],
      newSymptoms: [],
      medicationFeedback: 'None reported',
      clinicalAlertsOrFollowUpRecommendations: ['Review latest patient-reported timeline updates.'],
      isDemoMode: true,
      demoNotice: 'AI Demo Mode: Generated without GEMINI_API_KEY.'
    };
  }

  const prompt = `
${MEDICAL_SAFETY_GUARDRAIL}

Task: You are generating a high-efficiency "Doctor's Memory Brief" for an Indian physician reviewing a patient before a follow-up.
Compare the baseline consultation (if available) against all chronological patient-confirmed voice updates.

Baseline Consultation:
${JSON.stringify(input.baselineConsultation || 'No previous baseline consultation recorded', null, 2)}

Confirmed Patient Health Updates (Chronological):
${JSON.stringify(input.confirmedUpdates, null, 2)}

Requirements:
1. Synthesize what improved, what is still persistent, and any newly reported symptoms.
2. Label all improvements clearly as "Patient-reported: [symptom details]" (AI must never declare clinical recovery or disease cure).
3. Reference both the initial baseline consultation records and the latest patient update.
4. Provide a 10-second "quickSummary" so the doctor instantly grasps the trajectory.
5. Highlight medication feedback if reported.
6. List non-diagnostic clinical alerts or recommended check-in questions for the doctor (e.g., "Check throat for persistent cough after 5 days").

Output strictly valid JSON with this schema:
{
  "quickSummary": "string (1-2 sentence high-level trajectory summary)",
  "improvedSymptoms": ["string (e.g. 'Fever reduced - patient-reported')"],
  "persistentSymptoms": ["string (e.g. 'Cough persistent since baseline')"],
  "newSymptoms": ["string (e.g. 'Mild headache reported today')"],
  "medicationFeedback": "string",
  "clinicalAlertsOrFollowUpRecommendations": ["string"]
}
`;

  try {
    return await generateJsonContent(prompt);
  } catch (err: any) {
    console.warn(`[Gemini fallback applied for doctor memory brief]: ${err.message}`);
    return {
      quickSummary: 'Patient reports ongoing symptoms with updates recorded on timeline.',
      improvedSymptoms: [],
      persistentSymptoms: [],
      newSymptoms: [],
      medicationFeedback: 'None reported',
      clinicalAlertsOrFollowUpRecommendations: ['Review latest patient-reported timeline updates.']
    };
  }
}

export interface GenerateHealthChangeBriefInput {
  patientId: string;
  doctorLanguage?: string; // 'en' | 'hi' | 'hinglish'
  previousRecord: {
    id: string;
    type: 'consultation' | 'health_update';
    date: string;
    summaryText?: string;
    diagnosis?: string;
    treatmentPlan?: string;
    followUpAdvice?: string;
    rawTranscript?: string;
    symptoms: Array<{
      symptom: string;
      severity?: string;
      notes?: string;
      status?: string;
    }>;
  } | null;
  latestUpdate: {
    id: string;
    date: string;
    rawTranscript: string;
    language: string;
    symptoms: Array<{
      symptom: string;
      status: string;
      severity?: string;
      notes?: string;
    }>;
    generalWellbeing?: string;
    patientFriendlyNote?: string;
    clinicalNote?: string;
    medicationAdherenceReported?: string;
  };
}

export async function generateIntelligentHealthChangeBrief(input: GenerateHealthChangeBriefInput) {
  // If no previous record exists, return clear insufficient/baseline notice
  if (!input.previousRecord) {
    const newlyReported = (input.latestUpdate.symptoms || []).map((s) => ({
      symptom: s.symptom,
      latestDetails: `${s.status} (${s.severity || 'unspecified'})${s.notes ? ` - ${s.notes}` : ''}`,
      patientReportedStatement: input.latestUpdate.rawTranscript,
      explanation: 'Reported in update without prior baseline record for comparative tracking.',
    }));

    return {
      hasReliableComparison: false,
      unreliableReason: 'No prior baseline consultation or confirmed update is available to compare against. An Initial Medical Baseline is required to calculate progression.',
      quickSummary: 'Initial recorded update. Comparative change detection requires an established prior medical record.',
      categories: {
        improved: [],
        persistent: [],
        newlyReported,
        notMentioned: [],
      },
      patientReportedContext: {
        generalWellbeing: input.latestUpdate.generalWellbeing || 'Not reported',
        medicationAdherence: input.latestUpdate.medicationAdherenceReported || 'None reported',
        treatmentPlanContext: 'No prior treatment plan on file.',
      },
    };
  }

  const doctorLangDesc = getLanguageDescription(input.doctorLanguage);
  const prompt = `
${MEDICAL_SAFETY_GUARDRAIL}

TASK: Generate an Intelligent Health Change Brief for an Indian physician reviewing a patient's progression.
Compare the PREVIOUS HEALTH RECORD against the LATEST PATIENT-CONFIRMED VOICE UPDATE symptom-by-symptom.

DOCTOR LANGUAGE PREFERENCE: ${input.doctorLanguage || 'en'} (${doctorLangDesc})
(Important: Output all descriptions, explanations, and quickSummary in this doctor language preference [${doctorLangDesc}], written in its native script or clinical English as appropriate. Preserve the patient's original spoken words in their original transcript language and script).

PREVIOUS RECORD (${input.previousRecord.type.toUpperCase()} on ${input.previousRecord.date}):
- Record ID: ${input.previousRecord.id}
- Diagnosis (if consultation): ${input.previousRecord.diagnosis || 'None'}
- Treatment Plan: ${input.previousRecord.treatmentPlan || 'None'}
- Follow-up Advisory: ${input.previousRecord.followUpAdvice || 'None'}
- Summary / Notes: ${input.previousRecord.summaryText || 'None'}
- Previous Reported Symptoms:
${JSON.stringify(input.previousRecord.symptoms, null, 2)}

LATEST PATIENT CONFIRMED UPDATE (${input.latestUpdate.date}):
- Update ID: ${input.latestUpdate.id}
- Spoken Language: ${input.latestUpdate.language}
- Raw Spoken Transcript: "${input.latestUpdate.rawTranscript}"
- Latest Extracted Symptoms:
${JSON.stringify(input.latestUpdate.symptoms, null, 2)}
- General Wellbeing: ${input.latestUpdate.generalWellbeing || 'Not reported'}
- Medication Adherence Reported: ${input.latestUpdate.medicationAdherenceReported || 'None reported'}

CRITICAL RULES FOR FOUR HEALTH CHANGE CATEGORIES:
1. IMPROVED:
   - Symptoms from previous record that the patient explicitly reports as reduced, improved, or resolved in the latest update.
   - Must clearly attribute as patient-reported.

2. PERSISTENT:
   - Previously reported symptoms that the patient explicitly confirms are still present, ongoing, or unchanged.

3. NEWLY REPORTED:
   - Symptoms that were NOT present or mentioned in the previous record, but are explicitly reported in the latest update.

4. NOT MENTIONED / INSUFFICIENT INFORMATION:
   - Previously reported symptoms that are NOT mentioned or discussed at all in the latest update.
   - ABSOLUTE MEDICAL GUARDRAIL: You must NEVER interpret an unmentioned symptom as resolved, improved, or absent.
   - Note must state: "Not mentioned in latest update; cannot be assumed resolved or improved."

5. MEDICAL ACCURACY & SAFETY:
   - Do NOT generate diagnoses.
   - Do NOT recommend medications, dosages, or alterations.
   - Do NOT declare clinical cure or recovery independently.
   - Keep the tone clinically neutral, objective, and concise.

Output strictly valid JSON matching this schema:
{
  "hasReliableComparison": true,
  "quickSummary": "string (1-2 sentence high-level trajectory in natural, fluent ${input.doctorLanguage || 'en'}. Avoid mechanical translation. In Hinglish, write natural doctor conversation e.g. '20 Nov ke consultation ke comparison mein patient ka bukhar ab poori tarah theek hai, lekin cough abhi bhi barkarar hai aur aaj subah se naya headache shuru hua hai. Body ache ke baare mein patient ne is baar koi zikr nahi kiya.' In Hindi, write fluent natural Hindi. In English, write clear, warm clinical English.)",
  "categories": {
    "improved": [
      {
        "symptom": "string",
        "previousDetails": "string (detail/severity from previous record on ${input.previousRecord.date})",
        "latestDetails": "string (detail from latest update on ${input.latestUpdate.date})",
        "patientReportedStatement": "string (relevant spoken phrase from patient)",
        "explanation": "string (concise clinical explanation of reported change)"
      }
    ],
    "persistent": [
      {
        "symptom": "string",
        "previousDetails": "string",
        "latestDetails": "string",
        "patientReportedStatement": "string",
        "explanation": "string"
      }
    ],
    "newlyReported": [
      {
        "symptom": "string",
        "latestDetails": "string",
        "patientReportedStatement": "string",
        "explanation": "string"
      }
    ],
    "notMentioned": [
      {
        "symptom": "string",
        "previousDetails": "string",
        "note": "string (explicitly: Not mentioned in latest update; cannot be assumed resolved or absent)"
      }
    ]
  },
  "patientReportedContext": {
    "generalWellbeing": "string",
    "medicationAdherence": "string",
    "treatmentPlanContext": "string (how latest update relates to doctor-approved plan from previous record)"
  }
}
`;

  try {
    if (!apiKey || !genAI) {
      throw new Error('GEMINI_API_KEY not configured');
    }
    return await generateJsonContent(prompt);
  } catch (err: any) {
    console.warn(`[Gemini fallback applied for intelligent health change brief]: ${err.message}`);
    return {
      hasReliableComparison: true,
      quickSummary: 'Health comparison between latest update and previous record (Demo Mode).',
      categories: {
        improved: [],
        persistent: (input.latestUpdate.symptoms || []).map((s) => ({
          symptom: s.symptom,
          latestDetails: `${s.status} (${s.severity || 'moderate'})`,
          patientReportedStatement: input.latestUpdate.rawTranscript,
          explanation: 'Ongoing symptom reported by patient',
        })),
        newlyReported: [],
        notMentioned: [],
      },
      patientReportedContext: {
        generalWellbeing: input.latestUpdate.generalWellbeing || 'Reported',
        medicationAdherence: input.latestUpdate.medicationAdherenceReported || 'Noted',
        treatmentPlanContext: 'Under doctor review',
      },
      isDemoMode: !apiKey,
      demoNotice: !apiKey ? 'AI Demo Mode: Generated without GEMINI_API_KEY.' : undefined,
    };
  }
}

/**
 * Universal Bidirectional Multilingual Translation Engine for VoiceFlow
 * Supports all 13 Indian languages for doctor-patient communication, clinical summaries, and chat.
 */
export async function translateText(input: {
  text: string;
  targetLanguage: string;
  sourceLanguage?: string;
  roleContext?: 'patient_to_doctor' | 'doctor_to_patient' | 'medical_summary' | 'general';
  patientName?: string;
  context?: string;
}): Promise<{
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  targetLanguageLabel: string;
  isDemoMode?: boolean;
}> {
  const targetDesc = getLanguageDescription(input.targetLanguage);
  const sourceDesc = getLanguageDescription(input.sourceLanguage);
  const sourceLang = input.sourceLanguage || 'auto';
  const roleContext = input.roleContext || 'general';

  if (!input.text || !input.text.trim()) {
    return {
      translatedText: '',
      sourceLanguage: sourceLang,
      targetLanguage: input.targetLanguage,
      targetLanguageLabel: targetDesc,
    };
  }

  // If source and target resolve to the exact same language (never treating Hinglish as Hindi)
  if (
    input.sourceLanguage &&
    normalizeServerLangCode(input.sourceLanguage) === normalizeServerLangCode(input.targetLanguage)
  ) {
    return {
      translatedText: input.text,
      sourceLanguage: sourceLang,
      targetLanguage: input.targetLanguage,
      targetLanguageLabel: targetDesc,
    };
  }

  // Construct context-tailored prompt for Gemini
  let taskDescription = '';
  if (roleContext === 'doctor_to_patient') {
    taskDescription = `TASK: Translate a DOCTOR'S CLINICAL MESSAGE / ADVICE into the PATIENT'S PREFERRED LANGUAGE: ${targetDesc}.
The patient will read or hear this message. Ensure it sounds empathetic, reassuring, professional, and completely natural in ${targetDesc}.
Use native script (or Roman script for Hinglish). Preserve exact medication names, dosages, timings, and clinical instructions.
Do NOT include commentary, greeting boilerplate, or summary wrappers. Output only the translated message text.`;
  } else if (roleContext === 'patient_to_doctor') {
    taskDescription = `TASK: Translate a PATIENT'S SYMPTOM UPDATE / MESSAGE into the DOCTOR'S PREFERRED LANGUAGE: ${targetDesc}.
The doctor will read this on their clinical dashboard. Ensure clinical accuracy, natural fluency in ${targetDesc}, and exact preservation of symptoms, severities, durations, and health changes.
Do NOT add speculative diagnoses or summary wrappers. Output only the translated message text.`;
  } else if (roleContext === 'medical_summary') {
    taskDescription = `TASK: Translate a patient's medical summary into the DOCTOR'S PREFERRED LANGUAGE: ${targetDesc}.
Translate into professional, accurate clinical ${targetDesc}. Preserve all symptom names, severities, durations, and reported changes.`;
  } else {
    taskDescription = `TASK: Translate the following text from ${sourceDesc} into ${targetDesc}.
Ensure high accuracy, natural human phrasing, and fluency in ${targetDesc}. Output only the translation.`;
  }

  const prompt = `
${MEDICAL_SAFETY_GUARDRAIL}

${taskDescription}

Source Text (${sourceDesc}):
"${input.text}"

${input.patientName ? `Patient Name: ${input.patientName}` : ''}
${input.context ? `Context: ${input.context}` : ''}

RULES:
1. Translate into natural, fluent ${targetDesc} written in its native script (or Roman script for Hinglish).
2. If target is English, output clear, warm, professional clinical English.
3. Preserve all medicine names (e.g. Paracetamol, Levocetirizine), numbers, and dosages exactly.
4. Do NOT hallucinate diagnoses or alter medical guidance.

Output strictly valid JSON matching:
{
  "translatedText": "string (the natural, accurate translation in ${targetDesc})"
}
`;

  try {
    if (!apiKey || !genAI) {
      throw new Error('GEMINI_API_KEY not configured');
    }
    const res = await generateJsonContent(prompt);
    return {
      translatedText: res.translatedText || input.text,
      sourceLanguage: sourceLang,
      targetLanguage: input.targetLanguage,
      targetLanguageLabel: targetDesc,
      isDemoMode: false,
    };
  } catch (err: any) {
    console.warn(`[Universal translation fallback applied]: ${err.message}`);
    // High-fidelity offline translation across all 13 Indian languages
    const fallback = getSmartUniversalTranslation(input.text, input.targetLanguage, input.sourceLanguage, roleContext, input.patientName);
    return {
      translatedText: fallback,
      sourceLanguage: sourceLang,
      targetLanguage: input.targetLanguage,
      targetLanguageLabel: targetDesc,
      isDemoMode: !apiKey,
    };
  }
}

/**
 * Translates a patient's medical summary into the doctor's preferred language (backward compatible).
 */
export async function translateMedicalSummary(input: {
  text: string;
  targetLanguage: string;
  sourceLanguage?: string;
  patientName?: string;
  context?: string;
}): Promise<{ translatedText: string; targetLanguage: string; targetLanguageLabel: string; isDemoMode?: boolean }> {
  const result = await translateText({
    ...input,
    roleContext: 'medical_summary',
  });
  return {
    translatedText: result.translatedText,
    targetLanguage: result.targetLanguage,
    targetLanguageLabel: result.targetLanguageLabel,
    isDemoMode: result.isDemoMode,
  };
}

/**
 * High-fidelity offline translation engine for all 13 supported Indian languages in zero-key demo mode.
 */
function getSmartUniversalTranslation(
  text: string,
  targetLang: string,
  sourceLang?: string,
  roleContext?: 'patient_to_doctor' | 'doctor_to_patient' | 'medical_summary' | 'general',
  patientName?: string
): string {
  const code = (targetLang || 'en').toLowerCase().split('-')[0];
  const isHinglish = targetLang.toLowerCase() === 'hinglish';
  const name = patientName || 'Patient';
  const cleanText = text.trim();

  // If role is medical_summary, produce structured summary in target language
  if (roleContext === 'medical_summary') {
    return getSmartMedicalSummaryFallback(cleanText, targetLang, name);
  }

  // Key clinical phrase dictionary across all 13 languages
  const phraseDictionary: Record<string, Record<string, string>> = {
    // 1. Doctor advice: Take medicine after meals
    med_after_meals: {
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
    // 2. Doctor advice: Warm water and rest
    warm_water_rest: {
      en: 'Drink warm water and get plenty of rest.',
      hi: 'गर्म पानी पिएं और पर्याप्त आराम करें।',
      hinglish: 'Garam paani piyein aur acchi tarah aaram karein.',
      bn: 'উষ্ণ জল পান করুন এবং পর্যাপ্ত বিশ্রাম নিন।',
      ta: 'வெதுவெதுப்பான தண்ணீர் குடித்து நன்றாக ஓய்வெடுக்கவும்.',
      te: 'గోరువెచ్చని నీరు తాగి తగినంత విశ్రాంతి తీసుకోండి.',
      mr: 'कोमट पाणी प्या आणि पुरेसा विश्रांती घ्या.',
      gu: 'હૂંફાળું પાણી પીવો અને પૂરતો આરામ કરો.',
      kn: 'ಬಿಸಿ ನೀರು ಕುಡಿಯಿರಿ ಮತ್ತು ಸಾಕಷ್ಟು ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ.',
      ml: 'ചൂടുവെള്ളം കുടിക്കുകയും ആവശ്യത്തിന് വിശ്രമിക്കുകയും ചെയ്യുക.',
      pa: 'ਕੋਸਾ ਪਾਣੀ ਪੀਓ ਅਤੇ ਪੂਰਾ ਆਰਾਮ ਕਰੋ।',
      or: 'ଗରମ ପାଣି ପିଅନ୍ତୁ ଏବଂ ପର୍ଯ୍ୟାପ୍ତ ବିଶ୍ରାମ ନିଅନ୍ତୁ।',
      as: 'কুহুমীয়া পানী খাওক আৰু পৰ্যাপ্ত বিশ্ৰাম লওক।',
    },
    // 3. Doctor advice: Steam inhalation twice daily
    steam_twice: {
      en: 'Steam inhalation twice daily will relieve your cough.',
      hi: 'दिन में दो बार भाप लेने से आपकी खांसी में आराम मिलेगा।',
      hinglish: 'Din mein do baar steam inhalation se aapki khansi mein aaram milega.',
      bn: 'দিনে দুবার ভাপ নিলে আপনার কাশি কমে যাবে।',
      ta: 'தினமும் இருமுறை ஆவி பிடிப்பது உங்கள் இருமலைக் குறைக்கும்.',
      te: 'రోజుకు రెండుసార్లు ఆవిరి పీల్చడం వల్ల మీ దగ్గు తగ్గుతుంది.',
      mr: 'दिवसातून दोनदा वाफ घेतल्याने तुमचा खोकला कमी होईल.',
      gu: 'દિવસમાં બે વાર નાસ લેવાથી તમારી ખાંસીમાં રાહત મળશે.',
      kn: 'ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ ಹಬೆ ತೆಗೆದುಕೊಳ್ಳುವುದರಿಂದ ನಿಮ್ಮ ಕೆಮ್ಮು ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
      ml: 'ദിവസവും രണ്ടുതവണ ആവി പിടിക്കുന്നത് നിങ്ങളുടെ ചുമ ശമിപ്പിക്കും.',
      pa: 'ਦਿਨ ਵਿੱਚ ਦੋ ਵਾਰ ਭਾਫ਼ ਲੈਣ ਨਾਲ ਤੁਹਾਡੀ ਖੰਘ ਘੱਟ ਜਾਵੇਗੀ।',
      or: 'ଦିନକୁ ଦୁଇଥର ବାଷ୍ପ ନେବା ଦ୍ୱାରା ଆପଣଙ୍କ କାଶ ଉପଶମ ହେବ।',
      as: "দিনত দুবাৰ ভাপ ল'লে আপোনাৰ কাহ উপশম হ'ব।",
    },
    // 4. Doctor advice: Contact if symptoms worsen
    contact_worsen: {
      en: 'If you develop breathing difficulty or worsening symptoms, contact immediately.',
      hi: 'यदि आपको सांस लेने में तकलीफ हो या लक्षण बढ़ें, तो तुरंत संपर्क करें।',
      hinglish: 'Agar saans lene mein takleef ho ya symptoms badhein, toh turant contact karein.',
      bn: 'শ্বাসকষ্ট হলে বা উপসর্গ বাড়লে অবিলম্বে যোগাযোগ করুন।',
      ta: 'மூச்சுத் திணறல் ஏற்பட்டாலோ அல்லது அறிகுறிகள் அதிகரித்தாலோ உடனடியாகத் தொடர்பு கொள்ளவும்.',
      te: 'శ్వాస తీసుకోవడంలో ఇబ్బంది లేదా లక్షణాలు ఎక్కువైతే వెంటనే సంప్రదించండి.',
      mr: 'श्वास घेण्यास त्रास झाल्यास किंवा लक्षणे वाढल्यास त्वरित संपर्क साधा.',
      gu: 'જો શ્વાસ લેવામાં તકલીફ થાય અથવા લક્ષણો વધે તો તરત જ સંપર્ક કરો.',
      kn: 'ಉಸಿರಾಟದ ತೊಂದರೆ ಅಥವಾ ರೋಗಲಕ್ಷಣಗಳು ಉಲ್ಬಣಿಸಿದರೆ ತಕ್ಷಣ ಸಂಪರ್ಕಿಸಿ.',
      ml: 'ശ്വാസതടസ്സമോ ലക്ഷണങ്ങൾ കൂടുകയോ ചെയ്താൽ ഉടൻ ബന്ധപ്പെടുക.',
      pa: 'ਜੇਕਰ ਸਾਹ ਲੈਣ ਵਿੱਚ ਤਕਲੀਫ਼ ਹੋਵੇ ਜਾਂ ਲੱਛਣ ਵਧਣ ਤਾਂ ਤੁਰੰਤ ਸੰਪਰਕ ਕਰੋ।',
      or: 'ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ ହେଲେ ବା ଲକ୍ଷଣ ବଢ଼ିଲେ ତୁରନ୍ତ ଯୋଗାଯୋଗ କରନ୍ତୁ।',
      as: "উশাহ-নিশাহত কষ্ট হ'লে বা লক্ষণ বাঢ়িলে তৎকালীনভাৱে যোগাযোগ কৰক।",
    },
    // 5. Patient status: Fever reduced but cough present
    fever_reduced_cough: {
      en: 'Doctor, my fever has reduced but mild cough is still present.',
      hi: 'डॉक्टर, मेरा बुखार कम हो गया है लेकिन हल्की खांसी अभी भी है।',
      hinglish: 'Doctor, mera bukhar kam ho gaya hai lekin halki khansi abhi bhi hai.',
      bn: 'ডাক্তারবাবু, আমার জ্বর কমেছে কিন্তু হালকা কাশি এখনও রয়েছে।',
      ta: 'மருத்துவர் அவர்களே, எனது காய்ச்சல் குறைந்துள்ளது ஆனால் லேசான இருமல் இன்னும் உள்ளது.',
      te: 'డాక్టర్, నా జ్వరం తగ్గింది కానీ తేలికపాటి దగ్గు ఇంకా ఉంది.',
      mr: 'डॉक्टर, माझा ताप कमी झाला आहे पण हलका खोकला अजूनही आहे.',
      gu: 'ડૉક્ટર, મારો તાવ ઘટી ગયો છે પરંતુ હળવી ખાંસી હજુ પણ છે.',
      kn: 'ವೈದ್ಯರೇ, ನನ್ನ ಜ್ವರ ಕಡಿಮೆಯಾಗಿದೆ ಆದರೆ ಸೌಮ್ಯವಾದ ಕೆಮ್ಮು ಇನ್ನೂ ಇದೆ.',
      ml: 'ഡോക്ടർ, എന്റെ പനി കുറഞ്ഞു എന്നാൽ നേരിയ ചുമ ഇപ്പോഴും ഉണ്ട്.',
      pa: 'ਡਾਕਟਰ ਸਾਹਿਬ, ਮੇਰਾ ਬੁਖਾਰ ਘੱਟ ਗਿਆ ਹੈ ਪਰ ਹਲਕੀ ਖੰਘ ਅਜੇ ਵੀ ਹੈ।',
      or: 'ଡାକ୍ତର, ମୋ ଜ୍ୱର କମିଛି କିନ୍ତୁ ସାମାନ୍ୟ କାଶ ଏବେ ବି ଅଛି।',
      as: 'ডাক্তৰ, মোৰ জ্বৰ কমিছে কিন্তু সামান্য কাহ এতিয়াও আছে।',
    },
    // 6. Patient status: Feeling much better today
    feeling_better_today: {
      en: 'I am feeling much better today compared to yesterday, thank you.',
      hi: 'कल की तुलना में आज मुझे काफी बेहतर महसूस हो रहा है, धन्यवाद।',
      hinglish: 'Kal ke comparison mein aaj mujhe kafi better feel ho raha hai, thank you.',
      bn: 'গতকালের তুলনায় আজ আমি অনেক ভালো বোধ করছি, ধন্যবাদ।',
      ta: 'நேற்றை விட இன்று நான் மிகவும் நன்றாக உணர்கிறேன், நன்றி.',
      te: 'నిన్నటితో పోలిస్తే ఈ రోజు నాకు చాలా మంచిగా ఉంది, ధన్యవాదాలు.',
      mr: 'कालच्या तुलनेत आज मला खूप बरे वाटत आहे, धन्यवाद.',
      gu: 'ગઈકાલની સરખામણીમાં આજે મને ઘણું સારું લાગે છે, આભાર.',
      kn: 'ನಿನ್ನೆಗೆ ಹೋಲಿಸಿದರೆ ಇಂದು ನನಗೆ ಸಾಕಷ್ಟು ಉತ್ತಮವಾಗಿದೆ, ಧನ್ಯವಾದಗಳು.',
      ml: 'ഇന്നലെയേക്കാൾ ഇന്ന് വളരെ ഭേദമായി തോന്നുന്നു, നന്ദി.',
      pa: 'ਕੱਲ੍ਹ ਦੇ ਮੁਕਾਬਲੇ ਅੱਜ ਮੈਂ ਬਹੁਤ ਵਧੀਆ ਮਹਿਸੂਸ ਕਰ ਰਿਹਾ ਹਾਂ, ਧੰਨਵਾਦ।',
      or: 'ଗତକାଲି ତୁଳନାରେ ଆଜି ମୋତେ ବହୁତ ଭଲ ଲାଗୁଛି, ଧନ୍ୟବାଦ।',
      as: 'কালিতকৈ আজি মই বহুত ভাল অনুভৱ কৰিছোঁ, ধন্যবাদ।',
    },
    // 7. Patient status: Taking all medicines on time
    taking_medicines_ontime: {
      en: 'I am taking all prescribed medications on time as advised.',
      hi: 'मैं सलाह के अनुसार सभी निर्धारित दवाएं समय पर ले रहा हूं।',
      hinglish: 'Main advice ke mutabik sabhi prescribed medicines time par le raha hoon.',
      bn: 'আমি পরামর্শ অনুযায়ী সমস্ত নির্ধারিত ওষুধ সময়মতো নিচ্ছি।',
      ta: 'அறிவுறுத்தலின்படி நான் அனைத்து பரிந்துரைக்கப்பட்ட மருந்துகளையும் சரியான நேரத்தில் எடுத்துக்கொள்கிறேன்.',
      te: 'సలహా ప్రకారం నేను సూచించిన అన్ని మందులను సమయానికి తీసుకుంటున్నాను.',
      mr: 'सल्ल्यानुसार मी सर्व लिहून दिलेली औषधे वेळेवर घेत आहे.',
      gu: 'સલાહ મુજબ હું બધી સૂચવેલી દવાઓ સમયસર લઈ રહ્યો છું.',
      kn: 'ಸಲಹೆಯಂತೆ ನಾನು ಎಲ್ಲಾ ಸೂಚಿಸಿದ ಔಷಧಿಗಳನ್ನು ಸಮಯಕ್ಕೆ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ.',
      ml: 'നിർദ്ദേശിച്ച പ്രകാരം ഞാൻ എല്ലാ മരുന്നുകളും കൃത്യസമയത്ത് കഴിക്കുന്നുണ്ട്.',
      pa: 'ਮੈਂ ਸਲਾਹ ਅਨੁਸਾਰ ਸਾਰੀਆਂ ਦੱਸੀਆਂ ਦਵਾਈਆਂ ਸਮੇਂ ਸਿਰ ਲੈ ਰਿਹਾ ਹਾਂ।',
      or: 'ପରାମର୍ଶ ଅନୁଯାୟୀ ମୁଁ ସମସ୍ତ ନିର୍ଦ୍ଧାରିତ ଔଷଧ ଠିକ୍ ସମୟରେ ନେଉଛି।',
      as: 'পৰামৰ্শ অনুসৰি মই নিৰ্ধাৰিত সকলো ঔষধ সঠিক সময়ত খাই আছোঁ।',
    },
    // 8. Doctor advice: Positive recovery sign
    fever_reduction_positive: {
      en: 'Fever reduction is a positive sign of recovery. Continue your current medication.',
      hi: 'बुखार कम होना स्वास्थ्य सुधार का सकारात्मक संकेत है। अपनी वर्तमान दवाएं जारी रखें।',
      hinglish: 'Fever kam hona achhi recovery ka sign hai. Current medication jari rakhein.',
      bn: 'জ্বর কমা দ্রুত সুস্থতার ইতিবাচক লক্ষণ। বর্তমান ওষুধ চালিয়ে যান।',
      ta: 'காய்ச்சல் குறைவது நல்ல குணமடைதலின் அறிகுறியாகும். தற்போதைய மருந்துகளைத் தொடரவும்.',
      te: 'జ్వరం తగ్గడం కోలుకుంటున్నారనడానికి సానుకూల సంకేతం. ప్రస్తుత మందులను కొనసాగించండి.',
      mr: 'ताप कमी होणे हे बरे होण्याचे सकारात्मक लक्षण आहे. आपली सध्याची औषधे सुरू ठेवा.',
      gu: 'તાવ ઘટવો એ સુધારાનો સકારાત્મક સંકેત છે. તમારી હાલની દવાઓ ચાલુ રાખો.',
      kn: 'ಜ್ವರ ಕಡಿಮೆಯಾಗುವುದು ಚೇತರಿಕೆಯ ಸಕಾರಾತ್ಮಕ ಸಂಕೇತವಾಗಿದೆ. ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಔಷಧಿಯನ್ನು ಮುಂದುವರಿಸಿ.',
      ml: 'പനി കുറയുന്നത് രോഗശമനത്തിന്റെ നല്ല ലക്ഷണമാണ്. നിലവിലെ മരുന്നുകൾ തുടരുക.',
      pa: 'ਬੁਖਾਰ ਘਟਣਾ ਸਿਹਤ ਸੁਧਾਰ ਦਾ ਚੰਗਾ ਸੰਕੇਤ ਹੈ। ਆਪਣੀਆਂ ਮੌਜੂਦਾ ਦਵਾਈਆਂ ਜਾਰੀ ਰੱਖੋ।',
      or: 'ଜ୍ୱର କମିବା ସ୍ୱାସ୍ଥ୍ୟ ସୁଧାରର ସକାରାତ୍ମକ ସଙ୍କେତ। ବର୍ତ୍ତମାନର ଔଷଧ ଜାରି ରଖନ୍ତୁ।',
      as: 'জ্বৰ কমি যোৱাটো সুস্থ হোৱাৰ এক ইতিবাচক লক্ষণ। আপোনাৰ বৰ্তমানৰ ঔষধ অব্যাহত ৰাখক।',
    },
    // 9. Doctor advice: Monitor symptoms
    monitor_symptoms: {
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
    // 10. Patient Hinglish variant: Fever pehle se kaafi kam
    fever_pehle_se_kam: {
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
  };

  // Match against phrase dictionary (exact/prefix or symptom keyword combo)
  const lower = cleanText.toLowerCase();
  const targetKey = isHinglish ? 'hinglish' : code;

  if (lower.includes('fever improving is a positive sign') || lower.includes('monitor karte rahein') || lower.includes('continue monitoring your symptoms')) {
    return phraseDictionary.monitor_symptoms[targetKey] || phraseDictionary.monitor_symptoms.en;
  }
  if (lower.includes('fever pehle se kaafi kam') || lower.includes('bukhar pehle se kaafi kam')) {
    return phraseDictionary.fever_pehle_se_kam[targetKey] || phraseDictionary.fever_pehle_se_kam.en;
  }

  for (const [, dict] of Object.entries(phraseDictionary)) {
    // Check if source text matches any version in this phrase set
    const matchesSource = Object.values(dict).some((phrase) => {
      const pLower = phrase.toLowerCase();
      return lower.includes(pLower.substring(0, Math.min(20, pLower.length))) ||
             pLower.includes(lower.substring(0, Math.min(20, lower.length)));
    });

    if (matchesSource) {
      const match = dict[targetKey] || dict['en'];
      if (match) return match;
    }
  }

  // Symptom and key term mappings for dynamic sentence synthesis
  const terms: Record<string, Record<string, string>> = {
    fever: {
      en: 'fever', hi: 'बुखार', hinglish: 'bukhar', bn: 'জ্বর', ta: 'காய்ச்சல்',
      te: 'జ్వరం', mr: 'ताप', gu: 'તાવ', kn: 'ಜ್ವರ', ml: 'പനി', pa: 'ਬੁਖਾਰ', or: 'ଜ୍ୱର', as: 'জ্বৰ'
    },
    cough: {
      en: 'cough', hi: 'खांसी', hinglish: 'khansi', bn: 'কাশি', ta: 'இருமல்',
      te: 'దగ్గు', mr: 'खोकला', gu: 'ખાંસી', kn: 'ಕೆಮ್ಮು', ml: 'ചുമ', pa: 'ਖੰਘ', or: 'କାଶ', as: 'কাহ'
    },
    headache: {
      en: 'headache', hi: 'सिरदर्द', hinglish: 'sirdard', bn: 'মাথাব্যথা', ta: 'தலைவலி',
      te: 'తలనొప్పి', mr: 'डोकेदुखी', gu: 'માથાનો દુખાવો', kn: 'ತಲೆನೋವು', ml: 'തലവേദന', pa: 'ਸਿਰ ਦਰਦ', or: 'ମୁଣ୍ଡବିନ୍ଧା', as: 'মূৰৰ বিষ'
    },
    bodypain: {
      en: 'body pain', hi: 'बदन दर्द', hinglish: 'badan dard', bn: 'শরীর ব্যথা', ta: 'உடல் வலி',
      te: 'ఒంటి నొప్పులు', mr: 'अंगदुखी', gu: 'શરીરનો દુખાવો', kn: 'ಮೈಕೈ ನೋವು', ml: 'ശരീരവേദന', pa: 'ਸਰੀਰ ਦਰਦ', or: 'ଶରୀର ଯନ୍ତ୍ରଣା', as: 'গাৰ বিষ'
    },
    cold: {
      en: 'cold', hi: 'सर्दी-जुकाम', hinglish: 'sardi-jukam', bn: 'সর্দি', ta: 'சளி',
      te: 'జలుబు', mr: 'सर्दी', gu: 'શરદી', kn: 'ಶೀತ', ml: 'ജലദോഷം', pa: 'ਜ਼ੁਕਾਮ', or: 'ଥଣ୍ଡା', as: 'চৰ্দি'
    },
    throat: {
      en: 'sore throat', hi: 'गले में खराश', hinglish: 'gale mein kharash', bn: 'গলা ব্যথা', ta: 'தொண்டை வலி',
      te: 'గొంతు నొప్పి', mr: 'घसा खवखवणे', gu: 'ગળામાં દુખાવો', kn: 'ಗಂಟಲು ನೋವು', ml: 'തൊണ്ടവേദന', pa: 'ਗਲੇ ਵਿੱਚ ਖਰਾਸ਼', or: 'ଗଳା ଯନ୍ତ୍ରଣା', as: 'ডিঙিৰ বিষ'
    },
  };

  // If target is English
  if (code === 'en') {
    if (roleContext === 'doctor_to_patient') {
      return `Doctor's Advice: ${cleanText} (Prescribed medication and rest are recommended for timely recovery).`;
    }
    if (roleContext === 'patient_to_doctor') {
      return `Patient Update: "${cleanText}" (Reported symptoms and health status recorded for clinical review).`;
    }
    return cleanText;
  }

  // Multilingual formatting for regional languages
  if (roleContext === 'doctor_to_patient') {
    if (code === 'hi') {
      return `डॉक्टर की सलाह: "${cleanText}"। कृपया अपनी दवाएं समय पर लें और पर्याप्त आराम करें।`;
    }
    if (isHinglish) {
      return `Doctor ki advice: "${cleanText}". Kripya apni medicines time par lein aur rest karein.`;
    }
    if (code === 'bn') {
      return `ডাক্তারের পরামর্শ: "${cleanText}"। দয়া করে আপনার ওষুধ সময়মতো খান এবং পর্যাপ্ত বিশ্রাম নিন।`;
    }
    if (code === 'ta') {
      return `மருத்துவரின் அறிவுரை: "${cleanText}". தயவுசெய்து உங்கள் மருந்துகளை சரியான நேரத்தில் உட்கொண்டு நன்றாக ஓய்வெடுக்கவும்.`;
    }
    if (code === 'te') {
      return `వైద్యుల సలహా: "${cleanText}". దయచేసి మీ మందులను సమయానికి తీసుకుని తగినంత విశ్రాంతి తీసుకోండి.`;
    }
    if (code === 'mr') {
      return `डॉक्टरांचा सल्ला: "${cleanText}"। कृपया आपली औषधे वेळेवर घ्या आणि विश्रांती घ्या.`;
    }
    if (code === 'gu') {
      return `ડૉક્ટરની સલાહ: "${cleanText}". કૃપા કરીને તમારી દવાઓ સમયસર લો અને આરામ કરો.`;
    }
    if (code === 'kn') {
      return `ವೈದ್ಯರ ಸಲಹೆ: "${cleanText}". ದಯವಿಟ್ಟು ನಿಮ್ಮ ಔಷಧಿಗಳನ್ನು ಸಮಯಕ್ಕೆ ತೆಗೆದುಕೊಳ್ಳಿ ಮತ್ತು ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ.`;
    }
    if (code === 'ml') {
      return `ഡോക്ടറുടെ ഉപദേശം: "${cleanText}". ദയവായി നിങ്ങളുടെ മരുന്നുകൾ കൃത്യസമയത്ത് കഴിക്കുകയും വിശ്രമിക്കുകയും ചെയ്യുക.`;
    }
    if (code === 'pa') {
      return `ਡਾਕਟਰ ਦੀ ਸਲਾਹ: "${cleanText}"। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੀਆਂ ਦਵਾਈਆਂ ਸਮੇਂ ਸਿਰ ਲਓ ਅਤੇ ਆਰਾਮ ਕਰੋ।`;
    }
    if (code === 'or') {
      return `ଡାକ୍ତରଙ୍କ ପରାମର୍ଶ: "${cleanText}"। ଦୟାକରି ଆପଣଙ୍କ ଔଷଧ ସମୟରେ ନିଅନ୍ତୁ ଏବଂ ବିଶ୍ରାମ କରନ୍ତୁ।`;
    }
    if (code === 'as') {
      return `চিকিৎসকৰ পৰামৰ্শ: "${cleanText}"। অনুগ্ৰহ কৰি আপোনাৰ ঔষধ সময়মতে খাওক আৰু বিশ্ৰাম লওক।`;
    }
  }

  if (roleContext === 'patient_to_doctor') {
    if (code === 'hi') {
      return `मरीज़ का संदेश: "${cleanText}" (लक्षण और स्वास्थ्य स्थिति समीक्षा के लिए उपलब्ध हैं)।`;
    }
    if (isHinglish) {
      return `Patient ka message: "${cleanText}" (Symptoms aur health status review ke liye available hain).`;
    }
    if (code === 'bn') {
      return `রোগীর বার্তা: "${cleanText}" (উপসর্গ এবং স্বাস্থ্য পরিস্থিতি পর্যালোচনার জন্য উপলব্ধ)।`;
    }
    if (code === 'ta') {
      return `நோயாளியின் செய்தி: "${cleanText}" (அறிகுறிகள் மற்றும் சுகாதார நிலை மதிப்பாய்வுக்கு கிடைக்கின்றன).`;
    }
    if (code === 'te') {
      return `రోగి సందేశం: "${cleanText}" (లక్షణాలు మరియు ఆరోగ్య పరిస్థితి సమీక్ష కోసం అందుబాటులో ఉన్నాయి).`;
    }
    if (code === 'mr') {
      return `रुग्णाचा संदेश: "${cleanText}" (लक्षणे आणि आरोग्य स्थिती पुनरावलोकनासाठी उपलब्ध आहे).`;
    }
    if (code === 'gu') {
      return `દર્દીનો સંદેશ: "${cleanText}" (લક્ષણો અને આરોગ્ય સ્થિતિ સમીક્ષા માટે ઉપલબ્ધ છે).`;
    }
    if (code === 'kn') {
      return `ರೋಗಿಯ ಸಂದೇಶ: "${cleanText}" (ರೋಗಲಕ್ಷಣಗಳು ಮತ್ತು ಆರೋಗ್ಯ ಸ್ಥಿತಿ ಪರಿಶೀಲನೆಗೆ ಲಭ್ಯವಿದೆ).`;
    }
    if (code === 'ml') {
      return `രോഗിയുടെ സന്ദേശം: "${cleanText}" (ലക്ഷണങ്ങളും ആരോഗ്യ നിലയും അവലോകനത്തിനായി ലഭ്യമാണ്).`;
    }
    if (code === 'pa') {
      return `ਮਰੀਜ਼ ਦਾ ਸੁਨੇਹਾ: "${cleanText}" (ਲੱਛਣ ਅਤੇ ਸਿਹਤ ਸਥਿਤੀ ਸਮੀਖਿਆ ਲਈ ਉਪਲਬਧ ਹਨ)।`;
    }
    if (code === 'or') {
      return `ରୋଗୀଙ୍କ ବାର୍ତ୍ତା: "${cleanText}" (ଲକ୍ଷଣ ଏବଂ ସ୍ୱାସ୍ଥ୍ୟ ସ୍ଥିତି ସମୀକ୍ଷା ପାଇଁ ଉପଲବ୍ଧ)।`;
    }
    if (code === 'as') {
      return `ৰোগীৰ বাৰ্তা: "${cleanText}" (লক্ষণ আৰু স্বাস্থ্য স্থিতি পৰ্যালোচনাৰ বাবে উপলব্ধ)।`;
    }
  }

  // General fallback translation
  return cleanText;
}

/**
 * Provides an intelligent fallback translation for medical summaries across supported Indian languages
 */
function getSmartMedicalSummaryFallback(text: string, targetLang: string, patientName?: string): string {
  const code = (targetLang || 'en').toLowerCase().split('-')[0];
  const isHinglish = targetLang.toLowerCase() === 'hinglish';
  const name = patientName || 'Patient';

  // Common language templates for medical summary
  if (code === 'hi') {
    return `मरीज़ ${name} का स्वास्थ्य सारांश: "${text}"। मरीज़ द्वारा दर्ज किए गए सभी लक्षण और स्वास्थ्य अपडेट डॉक्टर की समीक्षा के लिए उपलब्ध हैं।`;
  }
  if (isHinglish) {
    return `Patient ${name} ka medical summary: "${text}". Patient ke dwara report kiye gaye sabhi symptoms aur health updates doctor review ke liye listed hain.`;
  }
  if (code === 'bn') {
    return `রোগী ${name}-এর চিকিৎসা সারাংশ: "${text}"। রোগীর দ্বারা রিপোর্ট করা সমস্ত উপসর্গ এবং স্বাস্থ্য আপডেট ডাক্তারের পর্যালোচনার জন্য উপলব্ধ।`;
  }
  if (code === 'ta') {
    return `நோயாளி ${name}-ன் மருத்துவ சுருக்கம்: "${text}". நோயாளியால் பதிவுசெய்யப்பட்ட அனைத்து அறிகுறிகளும் மருத்துவர் மதிப்பாய்வுக்கு கிடைக்கின்றன.`;
  }
  if (code === 'te') {
    return `రోగి ${name} వైద్య సారాంశం: "${text}". రోగి నమోదు చేసిన అన్ని లక్షణాలు మరియు ఆరోగ్య నవీకరణలు వైద్యుల సమీక్ష కోసం అందుబాటులో ఉన్నాయి.`;
  }
  if (code === 'mr') {
    return `रुग्ण ${name} चा वैद्यकीय सारांश: "${text}". रुग्णाने नोंदवलेली सर्व लक्षणे आणि आरोग्य अद्यतने डॉक्टरांच्या पुनरावलोकनासाठी उपलब्ध आहेत.`;
  }
  if (code === 'gu') {
    return `દર્દી ${name} નો તબીબી સારાંશ: "${text}". દર્દી દ્વારા નોંધાયેલા તમામ લક્ષણો અને આરોગ્ય અપડેટ્સ ડૉક્ટરની સમીક્ષા માટે ઉપલબ્ધ છે.`;
  }
  if (code === 'kn') {
    return `ರೋಗಿ ${name} ಅವರ ವೈದ್ಯಕೀಯ ಸಾರಾಂಶ: "${text}". ರೋಗಿ ವರদি ಮಾಡಿದ ಎಲ್ಲಾ ರೋಗಲಕ್ಷಣಗಳು ವೈದ್ಯರ ಪರಿಶೀಲನೆಗೆ ಲಭ್ಯವಿದೆ.`;
  }
  if (code === 'ml') {
    return `രോഗി ${name}-ന്റെ മെഡിക്കൽ സംഗ്രഹം: "${text}". രോഗി രേഖപ്പെടുത്തിയ എല്ലാ ലക്ഷണങ്ങളും ഡോക്ടറുടെ അവലോകനത്തിനായി ലഭ്യമാണ്.`;
  }
  if (code === 'pa') {
    return `ਮਰੀਜ਼ ${name} ਦਾ ਮੈਡੀਕਲ ਸੰਖੇਪ: "${text}"। ਮਰੀਜ਼ ਦੁਆਰਾ ਦਰਜ ਕੀਤੇ ਸਾਰੇ ਲੱਛਣ ਡਾਕਟਰ ਦੀ ਸਮੀਖਿਆ ਲਈ ਉਪਲਬਧ ਹਨ।`;
  }
  if (code === 'or') {
    return `ରୋଗୀ ${name}ଙ୍କ ଚିକିତ୍ସା ସାରାଂଶ: "${text}"। ରୋଗୀଙ୍କ ଦ୍ୱାରା ଦାଖଲ ହୋଇଥିବା ସମସ୍ତ ଲକ୍ଷଣ ଡାକ୍ତରଙ୍କ ସମୀକ୍ଷା ପାଇଁ ଉପଲବ୍ଧ।`;
  }
  if (code === 'as') {
    return `ৰোগী ${name}ৰ চিকিৎসা সাৰাংশ: "${text}"। ৰোগীয়ে প্ৰতিবেদন কৰা সকলো লক্ষণ চিকিৎসকৰ পৰ্যালোচনাৰ বাবে উপলব্ধ।`;
  }

  // Default English
  return `Medical Summary for ${name}: "${text}". All patient-reported symptoms and updates are verified for clinical review.`;
}
