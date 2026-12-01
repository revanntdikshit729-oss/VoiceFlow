import {
  StructuredSummary,
  Consultation,
  HealthUpdate,
  DoctorMemoryBrief,
  HealthChangeBrief,
  SymptomStatus,
} from '../types';
import { auth } from './firebase';
import { translateOfflineClinicalText, isSameLanguage } from './offlineTranslation';

// Support deployed backend URL via environment variable (e.g. VITE_API_URL=https://your-backend.onrender.com)
// Falls back to '/api' for local development via Vite proxy
const rawBackendUrl = (
  (typeof import.meta !== 'undefined' && (import.meta.env?.VITE_API_URL || import.meta.env?.VITE_BACKEND_URL)) ||
  ''
).trim();

const API_BASE = rawBackendUrl
  ? rawBackendUrl.endsWith('/api')
    ? rawBackendUrl.replace(/\/$/, '')
    : `${rawBackendUrl.replace(/\/$/, '')}/api`
  : '/api';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  try {
    if (auth?.currentUser) {
      const token = await auth.currentUser.getIdToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
  } catch (err) {
    console.warn('Could not retrieve current user Firebase ID token:', err);
  }

  return headers;
}

async function safeParseApiResponse<T>(res: Response, defaultErrorMsg: string): Promise<T> {
  let text = '';
  try {
    text = await res.text();
  } catch (err: any) {
    throw new Error(`Failed to read response from server: ${err.message || 'Connection lost'}`);
  }

  let data: any = null;
  if (text && text.trim().length > 0) {
    try {
      data = JSON.parse(text);
    } catch {
      // Non-JSON response (e.g. gateway HTML or plain text error)
      if (res.status === 429) {
        throw new Error('Gemini AI API quota limit exceeded (429). Please wait a moment before trying again.');
      }
      if (res.status === 504 || res.status === 502) {
        throw new Error('AI backend server timed out or is restarting. Please retry in a few moments.');
      }
      throw new Error(`Server returned HTTP ${res.status}: ${text.slice(0, 150)}`);
    }
  }

  if (!res.ok) {
    if (res.status === 429) {
      throw new Error(data?.error || 'Gemini AI API quota limit exceeded. Please wait a moment before retrying.');
    }
    if (res.status === 504 || res.status === 502) {
      throw new Error('AI backend gateway timeout. The service is temporarily busy. Please retry.');
    }
    throw new Error(data?.error || data?.message || `${defaultErrorMsg} (HTTP ${res.status})`);
  }

  if (!data) {
    throw new Error(`Server returned an empty response (HTTP ${res.status}). Please try again.`);
  }

  return data as T;
}

// ============================================================================
// DETERMINISTIC LOCAL DEMO GENERATORS (Used when external AI is unconfigured)
// ============================================================================
export function generateLocalDemoStructuredSummary(params: {
  transcript: string;
  language?: string;
  preferredLanguage?: string;
  baselineConsultation?: Consultation | null;
  previousUpdates?: HealthUpdate[];
}): StructuredSummary {
  const text = params.transcript.toLowerCase();
  const symptoms: SymptomStatus[] = [];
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
      const status: 'improved' | 'persistent' = isImproved && isFever ? 'improved' : (isImproved && text.includes('कमी') ? 'improved' : 'persistent');
      symptoms.push({
        symptom: item.name,
        status: status,
        severity: 'moderate',
        notes: `Patient reported: ${params.transcript}`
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
      notes: params.transcript
    });
  }

  const pref = (params.preferredLanguage || params.language || 'en').toLowerCase();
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
    clinicalNote: `[Demo Mode - Deterministic Rule Fallback] Patient update: Reported ${symptoms.map(s => `${s.symptom} (${s.status})`).join(', ')}. Raw: "${params.transcript}"`,
    durationOrOnset: 'Ongoing',
    medicationAdherenceReported: 'None specifically reported',
    comparisonWithBaseline: {
      improvedSymptoms,
      persistentSymptoms,
      newSymptoms,
      patientReportedNotes: 'Patient-reported health changes compared to baseline'
    }
  };
}

export function generateLocalDemoCorrection(params: {
  originalSummary: StructuredSummary;
  correctionTranscript: string;
  language?: string;
  preferredLanguage?: string;
}): StructuredSummary {
  const corrected = { ...params.originalSummary };
  const text = params.correctionTranscript.toLowerCase();

  if (/headache|डोकेदुखी|सिरदर्द/i.test(text)) {
    corrected.symptoms = [
      ...(corrected.symptoms || []).filter((s) => !/fever|ताप|बुखार/i.test(s.symptom)),
      { symptom: 'Headache', status: 'new', severity: 'moderate', notes: 'Updated via voice correction' }
    ];
  }

  const pref = (params.preferredLanguage || params.language || 'en').toLowerCase();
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
  corrected.clinicalNote = `${corrected.clinicalNote} [Corrected via voice in Demo Mode: "${params.correctionTranscript}"]`;

  return corrected;
}

export const apiService = {
  async checkHealth(): Promise<{
    status: string;
    geminiConfigured: boolean;
    firebaseProjectId?: string;
    firebaseAdminInitialized?: boolean;
  }> {
    try {
      const res = await fetch(`${API_BASE}/health`);
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      return await safeParseApiResponse(res, 'Health check failed');
    } catch {
      return { status: 'unreachable', geminiConfigured: false };
    }
  },

  async verifyBackendToken(): Promise<{ success: boolean; user?: any; error?: string }> {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/auth/me`, { headers });
      return await safeParseApiResponse(res, 'Token verification failed');
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  },

  async processHealthUpdate(params: {
    transcript: string;
    language: string;
    preferredLanguage?: string;
    baselineConsultation?: Consultation | null;
    previousUpdates?: HealthUpdate[];
  }): Promise<{ success: boolean; structured: StructuredSummary }> {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/ai/process-health-update`, {
        method: 'POST',
        headers,
        body: JSON.stringify(params),
      });

      return await safeParseApiResponse<{ success: boolean; structured: StructuredSummary }>(
        res,
        'Failed to process voice update with AI.'
      );
    } catch (err: any) {
      console.warn('[apiService] Backend AI unavailable. Using local deterministic demo generator:', err.message);
      return {
        success: true,
        structured: generateLocalDemoStructuredSummary(params),
      };
    }
  },

  async correctHealthUpdate(params: {
    originalSummary: StructuredSummary;
    correctionTranscript: string;
    language: string;
    preferredLanguage?: string;
  }): Promise<{ success: boolean; corrected: StructuredSummary }> {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/ai/correct-health-update`, {
        method: 'POST',
        headers,
        body: JSON.stringify(params),
      });

      return await safeParseApiResponse<{ success: boolean; corrected: StructuredSummary }>(
        res,
        'Failed to apply voice correction.'
      );
    } catch (err: any) {
      console.warn('[apiService] Backend correction endpoint unavailable. Using local demo fallback:', err.message);
      return {
        success: true,
        corrected: generateLocalDemoCorrection(params),
      };
    }
  },

  async getDoctorMemoryBrief(params: {
    patientId: string;
    baselineConsultation?: Consultation | null;
    confirmedUpdates: HealthUpdate[];
  }): Promise<{ success: boolean; brief: DoctorMemoryBrief }> {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/ai/doctor-memory-brief`, {
        method: 'POST',
        headers,
        body: JSON.stringify(params),
      });

      return await safeParseApiResponse<{ success: boolean; brief: DoctorMemoryBrief }>(
        res,
        'Failed to generate Doctor Memory Brief.'
      );
    } catch (err: any) {
      console.warn('[apiService] Backend memory brief unavailable. Using local demo brief:', err.message);
      return {
        success: true,
        brief: {
          patientId: params.patientId,
          lastUpdated: new Date().toISOString(),
          quickSummary: 'Patient reports ongoing symptoms with updates recorded on timeline (Demo Mode).',
          improvedSymptoms: ['Fever reduced - patient-reported'],
          persistentSymptoms: ['Cough still continuing'],
          newSymptoms: [],
          medicationFeedback: 'None specifically reported',
          clinicalAlertsOrFollowUpRecommendations: ['Review latest patient-reported timeline updates.'],
        },
      };
    }
  },

  async getHealthChangeBrief(params: {
    patientId: string;
    doctorLanguage?: string;
    previousRecord: any;
    latestUpdate: any;
  }): Promise<{ success: boolean; brief: HealthChangeBrief }> {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/ai/health-change-brief`, {
        method: 'POST',
        headers,
        body: JSON.stringify(params),
      });

      return await safeParseApiResponse<{ success: boolean; brief: HealthChangeBrief }>(
        res,
        'Failed to generate Intelligent Health Change Brief.'
      );
    } catch (err: any) {
      console.warn('[apiService] Backend change brief unavailable. Using local demo brief:', err.message);
      return {
        success: true,
        brief: {
          id: `demo-brief-${Date.now()}`,
          patientId: params.patientId,
          generatedAt: new Date().toISOString(),
          doctorLanguage: params.doctorLanguage || 'en',
          previousRecord: params.previousRecord
            ? {
                id: params.previousRecord.id || 'prev-record',
                type: params.previousRecord.type || 'consultation',
                date: params.previousRecord.date || new Date().toISOString(),
                summary: params.previousRecord.summary || params.previousRecord.summaryText || 'Previous medical record',
              }
            : null,
          latestRecord: {
            id: params.latestUpdate?.id || 'curr-update',
            date: params.latestUpdate?.date || new Date().toISOString(),
            rawTranscript: params.latestUpdate?.rawTranscript || '',
            clinicalNote: params.latestUpdate?.clinicalNote || 'Patient update',
            generalWellbeing: params.latestUpdate?.generalWellbeing,
            medicationAdherenceReported: params.latestUpdate?.medicationAdherenceReported,
          },
          hasReliableComparison: true,
          quickSummary: 'Health comparison between latest update and previous record (Demo Mode).',
          categories: {
            improved: [],
            persistent: (params.latestUpdate?.symptoms || []).map((s: any) => ({
              symptom: s.symptom,
              latestDetails: `${s.status} (${s.severity || 'moderate'})`,
              patientReportedStatement: params.latestUpdate?.rawTranscript,
              explanation: 'Ongoing symptom reported by patient',
            })),
            newlyReported: [],
            notMentioned: [],
          },
          patientReportedContext: {
            generalWellbeing: params.latestUpdate?.generalWellbeing || 'Reported',
            medicationAdherence: params.latestUpdate?.medicationAdherenceReported || 'Noted',
            treatmentPlanContext: 'Under doctor review',
          },
          isReviewedByDoctor: false,
        },
      };
    }
  },

  async translateText(params: {
    text: string;
    targetLanguage: string;
    sourceLanguage?: string;
    roleContext?: 'patient_to_doctor' | 'doctor_to_patient' | 'medical_summary' | 'general';
    patientName?: string;
    context?: string;
  }): Promise<{ success: boolean; translatedText: string; sourceLanguage?: string; targetLanguage: string; targetLanguageLabel: string; isDemoMode?: boolean }> {
    if (params.sourceLanguage && isSameLanguage(params.sourceLanguage, params.targetLanguage)) {
      return {
        success: true,
        translatedText: params.text,
        sourceLanguage: params.sourceLanguage,
        targetLanguage: params.targetLanguage,
        targetLanguageLabel: params.targetLanguage,
      };
    }

    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/ai/translate`, {
        method: 'POST',
        headers,
        body: JSON.stringify(params),
      });

      const parsed = await safeParseApiResponse<{
        success: boolean;
        translatedText: string;
        sourceLanguage?: string;
        targetLanguage: string;
        targetLanguageLabel: string;
        isDemoMode?: boolean;
      }>(res, 'Failed to translate text.');

      // Ensure offline/demo fallback actually translates if server returned verbatim source across differing languages
      if (
        parsed.isDemoMode &&
        parsed.translatedText.trim() === params.text.trim() &&
        !isSameLanguage(params.sourceLanguage || 'auto', params.targetLanguage)
      ) {
        return {
          ...parsed,
          translatedText: translateOfflineClinicalText(
            params.text,
            params.targetLanguage,
            params.sourceLanguage,
            params.roleContext
          ),
        };
      }
      return parsed;
    } catch (err: any) {
      console.warn('[apiService] Backend translation unavailable. Using local offline fallback:', err.message);
      return {
        success: true,
        translatedText: translateOfflineClinicalText(
          params.text,
          params.targetLanguage,
          params.sourceLanguage,
          params.roleContext
        ),
        sourceLanguage: params.sourceLanguage || 'en',
        targetLanguage: params.targetLanguage,
        targetLanguageLabel: params.targetLanguage,
        isDemoMode: true,
      };
    }
  },

  async translateMedicalSummary(params: {
    text: string;
    targetLanguage: string;
    sourceLanguage?: string;
    patientName?: string;
    context?: string;
  }): Promise<{ success: boolean; translatedText: string; targetLanguage: string; targetLanguageLabel: string }> {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/ai/translate-medical-summary`, {
        method: 'POST',
        headers,
        body: JSON.stringify(params),
      });

      return await safeParseApiResponse<{ success: boolean; translatedText: string; targetLanguage: string; targetLanguageLabel: string }>(
        res,
        'Failed to translate medical summary.'
      );
    } catch (err: any) {
      console.warn('[apiService] Backend translation unavailable. Using local text:', err.message);
      return {
        success: true,
        translatedText: params.text,
        targetLanguage: params.targetLanguage,
        targetLanguageLabel: params.targetLanguage,
      };
    }
  },
};
