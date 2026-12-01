import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  writeBatch,
  query,
  where,
  orderBy,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  AppUser,
  PatientProfile,
  DoctorProfile,
  PublicDoctorProfile,
  Consultation,
  HealthUpdate,
  ConnectionRequest,
  TimelineEntry,
  HealthChangeBrief,
  UserRole,
  LanguageCode,
  Message,
  Conversation,
} from '../types';

/**
 * Recursively removes all keys with `undefined` values from an object or array.
 * Firestore strictly rejects documents containing `undefined` properties.
 * Preserves Date, null, primitives, and Firestore FieldValues (like serverTimestamp, arrayUnion).
 */
export function sanitizeForFirestore<T>(data: T): T {
  if (data === null || data === undefined) {
    return data;
  }

  // Handle arrays
  if (Array.isArray(data)) {
    return data
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForFirestore(item)) as unknown as T;
  }

  // Handle objects
  if (typeof data === 'object') {
    // If it is a special object (Date, RegExp, or Firestore Sentinel / FieldValue), preserve as-is
    if (
      data instanceof Date ||
      data instanceof RegExp ||
      (data as any)._methodName !== undefined ||
      (data.constructor && data.constructor.name !== 'Object')
    ) {
      return data;
    }

    const clean: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        clean[key] = sanitizeForFirestore(value);
      }
    }
    return clean as T;
  }

  return data;
}

/**
 * Safely converts any timestamp representation (ISO string, Firestore Timestamp, Date, ms number)
 * into a valid ISO string. Never throws RangeError.
 */
export function toSafeISOString(val: any): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') {
    const d = new Date(val);
    return isNaN(d.getTime()) ? new Date().toISOString() : val;
  }
  if (typeof val === 'number') {
    const d = new Date(val);
    return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  }
  if (typeof val.toDate === 'function') {
    try {
      return val.toDate().toISOString();
    } catch {
      return new Date().toISOString();
    }
  }
  if (typeof val.seconds === 'number') {
    return new Date(val.seconds * 1000).toISOString();
  }
  if (val._seconds !== undefined && typeof val._seconds === 'number') {
    return new Date(val._seconds * 1000).toISOString();
  }
  return new Date().toISOString();
}

/**
 * Safely extracts epoch milliseconds from any timestamp representation for stable sorting.
 * Guaranteed to never return NaN.
 */
export function toSafeTimeMs(val: any): number {
  if (!val) return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (typeof val === 'string') {
    const t = new Date(val).getTime();
    return isNaN(t) ? 0 : t;
  }
  if (typeof val.toMillis === 'function') {
    try {
      return val.toMillis();
    } catch {
      return 0;
    }
  }
  if (typeof val.toDate === 'function') {
    try {
      return val.toDate().getTime();
    } catch {
      return 0;
    }
  }
  if (typeof val.seconds === 'number') {
    return val.seconds * 1000;
  }
  if (val._seconds !== undefined && typeof val._seconds === 'number') {
    return val._seconds * 1000;
  }
  return 0;
}

// ============================================================================
// IN-MEMORY DEMO DATA STORE (Zero-Key / Offline Hackathon Evaluation Fallback)
// ============================================================================
const demoPatientUser: AppUser = {
  uid: 'demo-patient-001',
  email: 'demo.patient@voiceflow.ai',
  displayName: 'Demo Patient',
  role: 'patient',
  preferredLanguage: 'hinglish',
  createdAt: new Date().toISOString(),
};

const demoDoctorUser: AppUser = {
  uid: 'demo-doctor-001',
  email: 'dr.sharma@apollo.demo',
  displayName: 'Dr. Priya Sharma',
  role: 'doctor',
  preferredLanguage: 'en-IN',
  createdAt: new Date().toISOString(),
};

const demoPatientProfile: PatientProfile = {
  patientId: 'demo-patient-001',
  uniquePatientId: 'VF-DEMO-001',
  fullName: 'Demo Patient',
  age: 32,
  gender: 'Female',
  preferredLanguage: 'hinglish',
  phoneNumber: '+91 9876543210',
  authorizedDoctorIds: ['demo-doctor-001'],
  createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
};

const demoDoctorProfile: DoctorProfile = {
  doctorId: 'demo-doctor-001',
  fullName: 'Dr. Priya Sharma',
  specialization: 'General Medicine',
  registrationNumber: 'MCI-9999',
  clinicOrHospital: 'Apollo Hospitals',
  qualifications: 'MBBS, MD (General Medicine)',
  description: 'Senior Consultant Physician at Apollo Hospitals with 12+ years experience in clinical internal medicine.',
  isVerified: true,
  preferredLanguage: 'en-IN',
  createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
};

const demoPublicDoctors: PublicDoctorProfile[] = [
  {
    doctorId: 'demo-doctor-001',
    fullName: 'Dr. Priya Sharma',
    specialization: 'General Medicine',
    registrationNumber: 'MCI-9999',
    clinicOrHospital: 'Apollo Hospitals',
    qualifications: 'MBBS, MD (General Medicine)',
    description: 'Senior Consultant Physician with 12+ years of experience in internal medicine.',
    isVerified: true,
  },
  {
    doctorId: 'demo-doctor-002',
    fullName: 'Dr. Prag',
    specialization: 'General Medicine',
    registrationNumber: 'MCI-8888',
    clinicOrHospital: 'Apollo Hospitals',
    qualifications: 'MBBS, DNB',
    description: 'Consultant General Medicine practicing at Apollo Hospitals.',
    isVerified: true,
  },
];

const demoConsultations: Consultation[] = [
  {
    id: 'demo-consult-001',
    patientId: 'demo-patient-001',
    doctorId: 'demo-doctor-001',
    doctorName: 'Dr. Priya Sharma',
    doctorSpecialization: 'General Medicine',
    doctorRegNumber: 'MCI-9999',
    isInitialBaseline: true,
    consultationDate: new Date(Date.now() - 3 * 86400000).toISOString(),
    chiefComplaints: ['High fever for 2 days', 'Dry cough', 'Mild throat discomfort'],
    diagnosis: 'Acute Viral Upper Respiratory Infection',
    baselineSymptoms: [
      { symptom: 'Fever', severity: 'moderate', notes: 'Temperature spikes up to 101.4F in evenings' },
      { symptom: 'Cough', severity: 'mild', notes: 'Dry, irritating cough worse at night' },
    ],
    treatmentPlan: 'Tab Paracetamol 650mg TDS as needed for fever. Tab Levocetirizine 5mg OD at bedtime x 5 days. Steam inhalation twice daily.',
    followUpAdvice: 'Record daily voice updates. Follow up in clinic if fever persists beyond 3 days or shortness of breath develops.',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
];

const getInitialDemoHealthUpdates = (): HealthUpdate[] => {
  try {
    const saved = localStorage.getItem('voiceflow_demo_health_updates');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage parse error
  }
  return [
    {
      id: 'demo-update-001',
      patientId: 'demo-patient-001',
      consultationId: 'demo-consult-001',
      baselineConsultationId: 'demo-consult-001',
      rawTranscript: 'Bukhar pehle se kaafi kam hai, lekin cough abhi bhi halka sa ho raha hai.',
      language: 'hinglish',
      preferredLanguage: 'hinglish',
      isConfirmed: true,
      status: 'confirmed',
      finalConfirmedSummary: 'Aapne bataya ki bukhar pehle se kam hua hai, lekin khansi abhi bhi ho rahi hai.',
      structuredSummary: {
        symptoms: [
          { symptom: 'Fever', status: 'improved', severity: 'mild', notes: 'Bukhar pehle se kaafi kam hai' },
          { symptom: 'Cough', status: 'persistent', severity: 'mild', notes: 'Halka sa cough ho raha hai' },
        ],
        generalWellbeing: 'Feeling slightly better compared to yesterday',
        patientFriendlyNote: 'Aapne bataya ki bukhar pehle se kam hua hai, lekin khansi abhi bhi ho rahi hai.',
        clinicalNote: 'Patient reports improvement in fever (mild/subsiding); mild persistent cough continuing.',
        durationOrOnset: 'Day 2 of treatment',
        medicationAdherenceReported: 'Taking Paracetamol and steam inhalation as advised',
        comparisonWithBaseline: {
          improvedSymptoms: ['Fever reduced - patient-reported'],
          persistentSymptoms: ['Cough still continuing'],
          newSymptoms: [],
          patientReportedNotes: 'Patient-reported health changes compared to baseline',
        },
      },
      correctionHistory: [],
      confirmedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
  ];
};

const demoHealthUpdates: HealthUpdate[] = getInitialDemoHealthUpdates();

function persistDemoHealthUpdates() {
  try {
    localStorage.setItem('voiceflow_demo_health_updates', JSON.stringify(demoHealthUpdates));
  } catch {
    // Ignore storage errors
  }
}

const demoConnectionRequests: ConnectionRequest[] = [
  {
    id: 'demo-patient-001_demo-doctor-001',
    patientId: 'demo-patient-001',
    uniquePatientId: 'VF-DEMO-001',
    patientName: 'Demo Patient',
    patientEmail: 'demo.patient@voiceflow.ai',
    doctorId: 'demo-doctor-001',
    doctorName: 'Dr. Priya Sharma',
    doctorSpecialization: 'General Medicine',
    doctorClinic: 'Apollo Hospitals',
    doctorRegNumber: 'MCI-9999',
    status: 'approved',
    initiatedBy: 'patient',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
];

const getInitialDemoMessages = (): Message[] => {
  try {
    const saved = localStorage.getItem('voiceflow_demo_messages');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage parse error
  }
  return [
    {
      id: 'demo-msg-001',
      conversationId: 'demo-patient-001_demo-doctor-001',
      patientId: 'demo-patient-001',
      doctorId: 'demo-doctor-001',
      senderId: 'demo-patient-001',
      senderRole: 'patient',
      senderName: 'Demo Patient',
      originalContent: 'Doctor, bukhar pehle se kaafi kam hai lekin halki khansi abhi bhi ho rahi hai. Kya mujhe dawai continue karni hai?',
      originalLanguage: 'hinglish',
      translatedContent: 'Doctor, fever has reduced significantly compared to before, but mild cough is still present. Should I continue the prescribed medications?',
      translationLanguage: 'en-IN',
      content: 'Doctor, bukhar pehle se kaafi kam hai lekin halki khansi abhi bhi ho rahi hai. Kya mujhe dawai continue karni hai?',
      language: 'hinglish',
      messageType: 'voice',
      relatedHealthUpdateId: 'demo-update-001',
      read: true,
      createdAt: new Date(Date.now() - 18 * 3600000).toISOString(),
    },
    {
      id: 'demo-msg-002',
      conversationId: 'demo-patient-001_demo-doctor-001',
      patientId: 'demo-patient-001',
      doctorId: 'demo-doctor-001',
      senderId: 'demo-doctor-001',
      senderRole: 'doctor',
      senderName: 'Dr. Priya Sharma',
      originalContent: 'Fever reduction is a positive sign of recovery. For cough, take warm water steam twice daily and continue Levocetirizine at night. If you experience breathing difficulty, contact immediately.',
      originalLanguage: 'en-IN',
      translatedContent: 'Bukhar kam hona achhi recovery ka sign hai. Khansi ke liye garam paani ka steam din mein 2 baar lijiye aur Levocetirizine raat ko jari rakhein. Agar saans lene mein takleef ho toh turant contact karein.',
      translationLanguage: 'hinglish',
      content: 'Fever reduction is a positive sign of recovery. For cough, take warm water steam twice daily and continue Levocetirizine at night. If you experience breathing difficulty, contact immediately.',
      language: 'en-IN',
      messageType: 'text',
      relatedHealthUpdateId: 'demo-update-001',
      read: false,
      createdAt: new Date(Date.now() - 10 * 3600000).toISOString(),
    },
  ];
};

let demoMessages: Message[] = getInitialDemoMessages();

function persistDemoMessages() {
  try {
    localStorage.setItem('voiceflow_demo_messages', JSON.stringify(demoMessages));
  } catch {
    // Ignore storage errors
  }
}

function getLiveRoleLocale(role: 'patient' | 'doctor', fallback: LanguageCode): LanguageCode {
  try {
    if (typeof localStorage !== 'undefined') {
      const key = role === 'doctor' ? 'voiceflow_language_doctor' : 'voiceflow_language_patient';
      const saved = localStorage.getItem(key);
      if (saved) {
        const s = saved.trim().toLowerCase();
        if (s === 'hinglish') return 'hinglish';
        if (s === 'hi' || s === 'hi-in') return 'hi-IN';
        if (s === 'en' || s === 'en-in') return 'en-IN';
        if (s === 'bn' || s === 'bn-in') return 'bn-IN';
        if (s === 'ta' || s === 'ta-in') return 'ta-IN';
        if (s === 'te' || s === 'te-in') return 'te-IN';
        if (s === 'mr' || s === 'mr-in') return 'mr-IN';
        if (s === 'gu' || s === 'gu-in') return 'gu-IN';
        if (s === 'kn' || s === 'kn-in') return 'kn-IN';
        if (s === 'ml' || s === 'ml-in') return 'ml-IN';
        if (s === 'pa' || s === 'pa-in') return 'pa-IN';
        if (s === 'or' || s === 'or-in') return 'or-IN';
        if (s === 'as' || s === 'as-in') return 'as-IN';
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return fallback;
}

export const dbService = {
  // --- User Profiles ---
  async createUserProfile(user: AppUser): Promise<void> {
    if (!db) throw new Error('Firestore is not configured.');
    await setDoc(doc(db, 'users', user.uid), sanitizeForFirestore({
      ...user,
      createdAt: serverTimestamp(),
    }));
  },

  async getUserProfile(uid: string): Promise<AppUser | null> {
    if (!db || uid.startsWith('demo-')) {
      return uid.includes('doctor') ? demoDoctorUser : demoPatientUser;
    }
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as AppUser;
  },

  async updateUserPreferredLanguage(uid: string, role: UserRole, preferredLanguage: LanguageCode): Promise<void> {
    if (!db || uid.startsWith('demo-') || uid === 'demo-user') {
      if (role === 'doctor') {
        demoDoctorUser.preferredLanguage = preferredLanguage;
        demoDoctorProfile.preferredLanguage = preferredLanguage;
      } else {
        demoPatientUser.preferredLanguage = preferredLanguage;
        demoPatientProfile.preferredLanguage = preferredLanguage;
      }
      return;
    }
    try {
      await updateDoc(doc(db, 'users', uid), { preferredLanguage });
      const targetCol = role === 'doctor' ? 'doctors' : 'patients';
      await updateDoc(doc(db, targetCol, uid), { preferredLanguage, updatedAt: serverTimestamp() });
    } catch (err) {
      console.warn('Failed to persist preferred language to Firestore:', err);
    }
  },

  // --- Patient Profiles ---
  async createPatientProfile(profile: PatientProfile): Promise<void> {
    if (!db) throw new Error('Firestore is not configured.');
    const uniquePatientId = profile.uniquePatientId || `VF-P-${profile.patientId.slice(0, 6).toUpperCase()}`;
    await setDoc(doc(db, 'patients', profile.patientId), sanitizeForFirestore({
      ...profile,
      uniquePatientId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }));
  },

  async getPatientProfile(patientId: string): Promise<PatientProfile | null> {
    if (!db || patientId.startsWith('demo-')) {
      return {
        ...demoPatientProfile,
        preferredLanguage: getLiveRoleLocale('patient', demoPatientProfile.preferredLanguage),
      };
    }
    const snap = await getDoc(doc(db, 'patients', patientId));
    if (!snap.exists()) return null;
    const data = snap.data() as PatientProfile;
    if (!data.uniquePatientId) {
      data.uniquePatientId = `VF-P-${patientId.slice(0, 6).toUpperCase()}`;
      // Persist in background
      updateDoc(doc(db, 'patients', patientId), { uniquePatientId: data.uniquePatientId }).catch(() => { });
    }
    return data;
  },

  /**
   * Real-time listener for patient profile document.
   * Emits updates immediately when authorizedDoctorIds or patient profile details change.
   */
  subscribePatientProfile(
    patientId: string,
    callback: (profile: PatientProfile | null) => void
  ): () => void {
    if (!db || patientId.startsWith('demo-')) {
      callback(demoPatientProfile);
      return () => {};
    }
    const docRef = doc(db, 'patients', patientId);
    return onSnapshot(
      docRef,
      (snap) => {
        if (!snap.exists()) {
          callback(null);
          return;
        }
        const data = snap.data() as PatientProfile;
        const pid = data.patientId || snap.id;
        if (!data.patientId) data.patientId = pid;
        if (!data.uniquePatientId) {
          data.uniquePatientId = `VF-P-${pid.slice(0, 6).toUpperCase()}`;
        }
        callback(data);
      },
      (err) => {
        console.error('Error in subscribePatientProfile:', err);
      }
    );
  },

  async updatePatientPhoto(patientId: string, photoURL: string): Promise<void> {
    if (!db) throw new Error('Firestore is not configured.');
    await Promise.all([
      updateDoc(doc(db, 'patients', patientId), {
        photoURL,
        updatedAt: serverTimestamp(),
      }),
      updateDoc(doc(db, 'users', patientId), {
        photoURL,
      }),
    ]);
  },

  async searchPatientById(queryId: string): Promise<PatientProfile | null> {
    if (!db) throw new Error('Firestore is not configured.');
    const trimmed = queryId.trim();
    if (!trimmed) return null;

    // 1. Direct UID match
    try {
      const directSnap = await getDoc(doc(db, 'patients', trimmed));
      if (directSnap.exists()) {
        const data = directSnap.data() as PatientProfile;
        if (!data.uniquePatientId) {
          data.uniquePatientId = `VF-P-${trimmed.slice(0, 6).toUpperCase()}`;
        }
        return data;
      }
    } catch {
      // Continue to query
    }

    // 2. Query by uniquePatientId (exact match uppercase)
    const upper = trimmed.toUpperCase();
    const formattedWithPrefix = upper.startsWith('VF-P-') ? upper : `VF-P-${upper}`;

    try {
      const q1 = query(collection(db, 'patients'), where('uniquePatientId', '==', formattedWithPrefix));
      const snap1 = await getDocs(q1);
      if (!snap1.empty) {
        return snap1.docs[0].data() as PatientProfile;
      }
    } catch {
      // Continue
    }

    try {
      const q2 = query(collection(db, 'patients'), where('uniquePatientId', '==', upper));
      const snap2 = await getDocs(q2);
      if (!snap2.empty) {
        return snap2.docs[0].data() as PatientProfile;
      }
    } catch {
      // Continue
    }

    // 3. Fallback: Scan patients list for prefix match
    try {
      const allSnap = await getDocs(collection(db, 'patients'));
      for (const d of allSnap.docs) {
        const p = d.data() as PatientProfile;
        const computedUnique = p.uniquePatientId || `VF-P-${d.id.slice(0, 6).toUpperCase()}`;
        if (
          computedUnique.toUpperCase() === formattedWithPrefix ||
          computedUnique.toUpperCase() === upper ||
          d.id.toLowerCase().startsWith(trimmed.toLowerCase())
        ) {
          return {
            ...p,
            uniquePatientId: computedUnique,
          };
        }
      }
    } catch (err) {
      console.warn('Error during patient fallback search:', err);
    }

    return null;
  },

  // --- Doctor Profiles ---
  async createDoctorProfile(profile: DoctorProfile): Promise<void> {
    if (!db) throw new Error('Firestore is not configured.');
    await setDoc(doc(db, 'doctors', profile.doctorId), sanitizeForFirestore({
      ...profile,
      createdAt: serverTimestamp(),
    }));
  },

  async getDoctorProfile(doctorId: string): Promise<DoctorProfile | null> {
    if (!db || doctorId.startsWith('demo-')) {
      return {
        ...demoDoctorProfile,
        preferredLanguage: getLiveRoleLocale('doctor', demoDoctorProfile.preferredLanguage || 'en-IN'),
      };
    }
    const snap = await getDoc(doc(db, 'doctors', doctorId));
    if (!snap.exists()) return null;
    return snap.data() as DoctorProfile;
  },

  async updateDoctorPhoto(doctorId: string, photoURL: string): Promise<void> {
    if (!db) throw new Error('Firestore is not configured.');
    await Promise.all([
      updateDoc(doc(db, 'doctors', doctorId), {
        photoURL,
      }),
      updateDoc(doc(db, 'users', doctorId), {
        photoURL,
      }),
    ]);
  },

  async getAllDoctors(): Promise<DoctorProfile[]> {
    if (!db) return [demoDoctorProfile];
    const q = query(collection(db, 'doctors'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as DoctorProfile));
  },

  /**
   * Returns public doctor directory without sensitive fields (email, phone, private patient records).
   * Strictly filters to return ONLY doctors whose isVerified status is true (approved by admin).
   * Uses where('isVerified', '==', true) to comply with Firestore security rules.
   */
  async getPublicDoctorsDirectory(): Promise<PublicDoctorProfile[]> {
    if (!db) {
      return demoPublicDoctors.map((docItem) =>
        docItem.doctorId === 'demo-doctor-001'
          ? { ...docItem, preferredLanguage: getLiveRoleLocale('doctor', demoDoctorProfile.preferredLanguage || 'en-IN') }
          : docItem
      );
    }
    const q = query(collection(db, 'doctors'), where('isVerified', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        doctorId: d.id,
        fullName: data.fullName || 'Doctor',
        photoURL: data.photoURL || undefined,
        specialization: data.specialization || 'General Practice',
        registrationNumber: data.registrationNumber || undefined,
        clinicOrHospital: data.clinicOrHospital || 'Clinic / Hospital',
        qualifications: data.qualifications || (data.registrationNumber ? `Reg: ${data.registrationNumber}` : 'Certified Medical Practitioner'),
        description: data.description || `Consultant ${data.specialization || 'Practitioner'} practicing at ${data.clinicOrHospital || 'Clinic / Hospital'}.`,
        isVerified: true,
        preferredLanguage: data.preferredLanguage || undefined,
      };
    });
  },

  /**
   * Real-time listener for verified public doctor directory.
   * Emits updates immediately when a doctor is newly verified or profile details change.
   */
  subscribePublicDoctorsDirectory(callback: (doctors: PublicDoctorProfile[]) => void): () => void {
    if (!db) {
      callback(demoPublicDoctors.map((docItem) =>
        docItem.doctorId === 'demo-doctor-001'
          ? { ...docItem, preferredLanguage: getLiveRoleLocale('doctor', demoDoctorProfile.preferredLanguage || 'en-IN') }
          : docItem
      ));
      return () => {};
    }
    const q = query(collection(db, 'doctors'), where('isVerified', '==', true));
    return onSnapshot(
      q,
      (snap) => {
        const list: PublicDoctorProfile[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            doctorId: d.id,
            fullName: data.fullName || 'Doctor',
            photoURL: data.photoURL || undefined,
            specialization: data.specialization || 'General Practice',
            registrationNumber: data.registrationNumber || undefined,
            clinicOrHospital: data.clinicOrHospital || 'Clinic / Hospital',
            qualifications: data.qualifications || (data.registrationNumber ? `Reg: ${data.registrationNumber}` : 'Certified Medical Practitioner'),
            description: data.description || `Consultant ${data.specialization || 'Practitioner'} practicing at ${data.clinicOrHospital || 'Clinic / Hospital'}.`,
            isVerified: true,
            preferredLanguage: data.preferredLanguage || undefined,
          };
        });
        callback(list);
      },
      (err) => {
        console.error('Error in subscribePublicDoctorsDirectory:', err);
      }
    );
  },

  /**
   * Admin verification for doctors.
   */
  async verifyDoctor(doctorId: string, isVerified: boolean = true): Promise<void> {
    if (!db) throw new Error('Firestore is not configured.');
    await updateDoc(doc(db, 'doctors', doctorId), {
      isVerified,
      verifiedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  // --- Connection Requests (Patient-Doctor Connection Flow) ---
  async sendConnectionRequest(params: {
    patientId: string;
    uniquePatientId?: string;
    patientName: string;
    patientEmail?: string;
    doctorId: string;
    doctorName: string;
    doctorSpecialization: string;
    doctorClinic: string;
    doctorRegNumber: string;
    patientPhotoURL?: string;
    doctorPhotoURL?: string;
    requestNote?: string;
    initiatedBy?: 'patient' | 'doctor';
  }): Promise<ConnectionRequest> {
    const cleanPatientId = params.patientId?.trim();
    const cleanDoctorId = params.doctorId?.trim();

    if (!cleanPatientId || !cleanDoctorId) {
      throw new Error('Missing valid patient or doctor ID.');
    }
    if (cleanPatientId === cleanDoctorId) {
      throw new Error('Cannot send a connection request to your own profile.');
    }

    if (!db || cleanPatientId.startsWith('demo-')) {
      const mockReq: ConnectionRequest = {
        id: `${cleanPatientId}_${cleanDoctorId}`,
        patientId: cleanPatientId,
        uniquePatientId: params.uniquePatientId || 'VF-DEMO-001',
        patientName: params.patientName || 'Demo Patient',
        doctorId: cleanDoctorId,
        doctorName: params.doctorName || 'Dr. Priya Sharma',
        doctorSpecialization: params.doctorSpecialization || 'General Medicine',
        doctorClinic: params.doctorClinic || 'Apollo Hospitals',
        doctorRegNumber: params.doctorRegNumber || 'MCI-9999',
        status: 'pending',
        initiatedBy: 'patient',
        createdAt: new Date().toISOString(),
      };
      demoConnectionRequests.unshift(mockReq);
      return mockReq;
    }

    if (!db) throw new Error('Firestore is not configured.');

    // Deterministic canonical requestId: ${patientId}_${doctorId}
    const requestId = `${cleanPatientId}_${cleanDoctorId}`;
    const requestDocRef = doc(db, 'connection_requests', requestId);

    // Check if request already exists between this patient and doctor by direct ID lookup.
    // Wrap in try-catch because when the document does not exist, Firestore rule evaluation
    // of resource.data throws permission-denied (due to resource == null in CEL).
    try {
      const existingSnap = await getDoc(requestDocRef);
      if (existingSnap.exists()) {
        const active = existingSnap.data() as ConnectionRequest;
        if (active.status === 'approved' || active.status === 'accepted') {
          throw new Error(`You are already connected with Dr. ${params.doctorName || 'Doctor'}.`);
        } else if (active.status === 'pending') {
          throw new Error(`A connection request is already pending with Dr. ${params.doctorName || 'Doctor'}.`);
        }
      }
    } catch (checkErr: any) {
      if (checkErr.message?.includes('already connected') || checkErr.message?.includes('already pending')) {
        throw checkErr;
      }
      // Non-existent document or initial lookup permission restricted; proceed to create.
    }

    // Build strictly compliant payload conforming to deployed Firestore security rules:
    // 1. All mandatory fields present (id, patientId, doctorId, status, initiatedBy, createdAt, etc.)
    // 2. Exact key whitelist matching security rules
    // 3. String length constraints respected
    // 4. NO null values (optional fields only added if valid non-empty string <= max size)
    const payload: Record<string, any> = {
      id: requestId,
      patientId: cleanPatientId,
      doctorId: cleanDoctorId,
      status: 'pending',
      initiatedBy: 'patient',
      patientName: (params.patientName?.trim() || 'Patient').slice(0, 150),
      doctorName: (params.doctorName?.trim() || 'Doctor').slice(0, 150),
      doctorSpecialization: (params.doctorSpecialization?.trim() || 'General Practice').slice(0, 150),
      doctorClinic: (params.doctorClinic?.trim() || 'Clinic / Hospital').slice(0, 200),
      doctorRegNumber: (params.doctorRegNumber?.trim() || 'VERIFIED').slice(0, 100),
      createdAt: new Date().toISOString(),
      createdAtServer: serverTimestamp(),
      updatedAtServer: serverTimestamp(),
    };

    if (params.uniquePatientId && typeof params.uniquePatientId === 'string' && params.uniquePatientId.trim()) {
      payload.uniquePatientId = params.uniquePatientId.trim().slice(0, 50);
    }
    if (params.patientEmail && typeof params.patientEmail === 'string' && params.patientEmail.trim()) {
      payload.patientEmail = params.patientEmail.trim().slice(0, 150);
    }
    if (
      params.patientPhotoURL &&
      typeof params.patientPhotoURL === 'string' &&
      params.patientPhotoURL.trim() &&
      params.patientPhotoURL.length <= 2000
    ) {
      payload.patientPhotoURL = params.patientPhotoURL.trim();
    }
    if (
      params.doctorPhotoURL &&
      typeof params.doctorPhotoURL === 'string' &&
      params.doctorPhotoURL.trim() &&
      params.doctorPhotoURL.length <= 2000
    ) {
      payload.doctorPhotoURL = params.doctorPhotoURL.trim();
    }
    if (params.requestNote && typeof params.requestNote === 'string' && params.requestNote.trim()) {
      payload.requestNote = params.requestNote.trim().slice(0, 1000);
    } else {
      payload.requestNote = `Patient requested connection to consult Dr. ${payload.doctorName} and share medical timeline updates.`.slice(0, 1000);
    }

    await setDoc(requestDocRef, sanitizeForFirestore(payload));

    return {
      id: requestId,
      patientId: cleanPatientId,
      uniquePatientId: payload.uniquePatientId,
      patientName: payload.patientName,
      patientEmail: payload.patientEmail,
      patientPhotoURL: payload.patientPhotoURL,
      doctorId: cleanDoctorId,
      doctorName: payload.doctorName,
      doctorSpecialization: payload.doctorSpecialization,
      doctorClinic: payload.doctorClinic,
      doctorRegNumber: payload.doctorRegNumber,
      doctorPhotoURL: payload.doctorPhotoURL,
      status: 'pending',
      initiatedBy: 'patient',
      requestNote: payload.requestNote,
      createdAt: payload.createdAt,
    };
  },

  async getConnectionRequestsForPatient(patientId: string): Promise<ConnectionRequest[]> {
    if (!db || patientId.startsWith('demo-')) {
      return demoConnectionRequests.filter((r) => r.patientId === patientId);
    }
    const q = query(
      collection(db, 'connection_requests'),
      where('patientId', '==', patientId)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as ConnectionRequest));
    return list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  },

  async getConnectionRequestsForDoctor(doctorId: string): Promise<ConnectionRequest[]> {
    if (!db || doctorId.startsWith('demo-')) {
      return demoConnectionRequests.filter((r) => r.doctorId === doctorId);
    }
    const q = query(
      collection(db, 'connection_requests'),
      where('doctorId', '==', doctorId)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as ConnectionRequest));
    return list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  },

  /**
   * Real-time listener for connection requests for a patient.
   */
  subscribeConnectionRequestsForPatient(
    patientId: string,
    callback: (requests: ConnectionRequest[]) => void
  ): () => void {
    if (!db || patientId.startsWith('demo-')) {
      callback(demoConnectionRequests.filter((r) => r.patientId === patientId));
      return () => { };
    }
    const q = query(
      collection(db, 'connection_requests'),
      where('patientId', '==', patientId)
    );
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as ConnectionRequest));
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        callback(list);
      },
      (err) => {
        console.error('Error in subscribeConnectionRequestsForPatient:', err);
      }
    );
  },

  /**
   * Real-time listener for incoming connection requests for a doctor.
   */
  subscribeConnectionRequestsForDoctor(
    doctorId: string,
    callback: (requests: ConnectionRequest[]) => void
  ): () => void {
    if (!db || doctorId.startsWith('demo-')) {
      callback(demoConnectionRequests.filter((r) => r.doctorId === doctorId));
      return () => { };
    }
    const q = query(
      collection(db, 'connection_requests'),
      where('doctorId', '==', doctorId)
    );
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as ConnectionRequest));
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        callback(list);
      },
      (err) => {
        console.error('Error in subscribeConnectionRequestsForDoctor:', err);
      }
    );
  },

  async respondToConnectionRequest(
    requestId: string,
    status: 'approved' | 'accepted' | 'rejected',
    patientId: string,
    doctorId: string
  ): Promise<void> {
    if (!db || patientId.startsWith('demo-') || doctorId.startsWith('demo-')) {
      const idx = demoConnectionRequests.findIndex((r) => r.id === requestId);
      if (idx !== -1) {
        demoConnectionRequests[idx].status = status;
      }
      return;
    }
    if (!db) throw new Error('Firestore is not configured.');

    const isAccepting = status === 'approved' || status === 'accepted';
    const normalizedStatus: 'accepted' | 'rejected' = isAccepting ? 'accepted' : 'rejected';
    const batch = writeBatch(db);
    const nowIso = new Date().toISOString();

    // 1. Update connection request status
    const reqRef = doc(db, 'connection_requests', requestId);
    batch.update(reqRef, {
      status: normalizedStatus,
      updatedAt: nowIso,
      updatedAtServer: serverTimestamp(),
    });

    const consentDocId = `${patientId}_${doctorId}`;
    const consentRef = doc(db, 'consents', consentDocId);

    if (isAccepting) {
      // 2. Add doctor to patient's authorized list
      const patientRef = doc(db, 'patients', patientId);
      batch.update(patientRef, {
        authorizedDoctorIds: arrayUnion(doctorId),
        updatedAt: serverTimestamp(),
        updatedAtServer: serverTimestamp(),
      });

      // 3. Atomically update consent record to active
      batch.set(
        consentRef,
        {
          patientId,
          doctorId,
          status: 'active',
          grantedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } else {
      // 2. Atomically update consent record to rejected
      batch.set(
        consentRef,
        {
          patientId,
          doctorId,
          status: 'rejected',
          rejectedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }

    // Atomic commit: all documents succeed or none do
    await batch.commit();
  },

  // --- Doctor-Patient Authorization Consent & Revocation ---
  async grantDoctorAccess(patientId: string, doctorId: string): Promise<void> {
    if (!db || patientId.startsWith('demo-') || doctorId.startsWith('demo-')) {
      if (!demoPatientProfile.authorizedDoctorIds) demoPatientProfile.authorizedDoctorIds = [];
      if (!demoPatientProfile.authorizedDoctorIds.includes(doctorId)) {
        demoPatientProfile.authorizedDoctorIds.push(doctorId);
      }
      return;
    }
    if (!db) throw new Error('Firestore is not configured.');
    const batch = writeBatch(db);

    const patientRef = doc(db, 'patients', patientId);
    batch.update(patientRef, {
      authorizedDoctorIds: arrayUnion(doctorId),
      updatedAt: serverTimestamp(),
      updatedAtServer: serverTimestamp(),
    });

    const consentDocId = `${patientId}_${doctorId}`;
    batch.set(
      doc(db, 'consents', consentDocId),
      {
        patientId,
        doctorId,
        status: 'active',
        grantedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    await batch.commit();
  },

  async revokeDoctorAccess(patientId: string, doctorId: string, requestId?: string): Promise<void> {
    if (!db || patientId.startsWith('demo-') || doctorId.startsWith('demo-')) {
      if (demoPatientProfile.authorizedDoctorIds) {
        demoPatientProfile.authorizedDoctorIds = demoPatientProfile.authorizedDoctorIds.filter((id) => id !== doctorId);
      }
      const req = demoConnectionRequests.find((r) => r.patientId === patientId && r.doctorId === doctorId);
      if (req) {
        req.status = 'revoked';
      }
      return;
    }
    if (!db) throw new Error('Firestore is not configured.');
    const batch = writeBatch(db);

    // 1. Remove from patient document
    const patientRef = doc(db, 'patients', patientId);
    batch.update(patientRef, {
      authorizedDoctorIds: arrayRemove(doctorId),
      updatedAt: serverTimestamp(),
      updatedAtServer: serverTimestamp(),
    });

    // 2. Mark consent as revoked
    const consentDocId = `${patientId}_${doctorId}`;
    batch.set(
      doc(db, 'consents', consentDocId),
      {
        patientId,
        doctorId,
        status: 'revoked',
        revokedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    // 3. Update connection request status if provided or search matching
    if (requestId) {
      batch.update(doc(db, 'connection_requests', requestId), {
        status: 'revoked',
        updatedAt: new Date().toISOString(),
        updatedAtServer: serverTimestamp(),
      });
    } else {
      const q = query(
        collection(db, 'connection_requests'),
        where('patientId', '==', patientId),
        where('doctorId', '==', doctorId)
      );
      const snap = await getDocs(q);
      for (const d of snap.docs) {
        batch.update(d.ref, {
          status: 'revoked',
          updatedAt: new Date().toISOString(),
          updatedAtServer: serverTimestamp(),
        });
      }
    }

    await batch.commit();
  },

  async getAuthorizedPatientsForDoctor(doctorId: string): Promise<PatientProfile[]> {
    if (!db || doctorId.startsWith('demo-')) {
      return [{
        ...demoPatientProfile,
        preferredLanguage: getLiveRoleLocale('patient', demoPatientProfile.preferredLanguage),
      }];
    }
    const patientsMap = new Map<string, PatientProfile>();

    // 1. Direct query on patients collection where authorizedDoctorIds array-contains doctorId
    try {
      const q = query(
        collection(db, 'patients'),
        where('authorizedDoctorIds', 'array-contains', doctorId)
      );
      const snap = await getDocs(q);
      snap.docs.forEach((d) => {
        const data = d.data() as PatientProfile;
        const pid = data.patientId || d.id;
        if (!data.patientId) data.patientId = pid;
        if (!data.uniquePatientId) {
          data.uniquePatientId = `VF-P-${pid.slice(0, 6).toUpperCase()}`;
        }
        patientsMap.set(pid, data);
      });
    } catch (pErr) {
      // Expected if collection query is restricted by cross-document security rules
      console.warn('Note: Direct collection query on patients deferred to verified connection_requests:', pErr);
    }

    // 2. Verified connection_requests lookup: fetch patient profile for each accepted connection
    try {
      const connQ = query(
        collection(db, 'connection_requests'),
        where('doctorId', '==', doctorId)
      );
      const connSnap = await getDocs(connQ);
      for (const cd of connSnap.docs) {
        const cData = cd.data() as ConnectionRequest;
        // Strictly only accepted/approved connections
        if ((cData.status === 'approved' || cData.status === 'accepted') && cData.patientId) {
          if (!patientsMap.has(cData.patientId)) {
            try {
              const pDoc = await getDoc(doc(db, 'patients', cData.patientId));
              if (pDoc.exists()) {
                const pData = pDoc.data() as PatientProfile;
                const pid = pData.patientId || pDoc.id;
                if (!pData.patientId) pData.patientId = pid;
                if (!pData.uniquePatientId) pData.uniquePatientId = `VF-P-${pid.slice(0, 6).toUpperCase()}`;
                // Only include if doctor is actively in authorizedDoctorIds
                if (pData.authorizedDoctorIds?.includes(doctorId)) {
                  patientsMap.set(pid, pData);
                }
              }
            } catch {
              // Consent revoked or unauthorized: correctly exclude this patient
            }
          }
        } else if (cData.status === 'revoked' || cData.status === 'rejected') {
          // Explicitly ensure revoked/rejected patients are not present in the list
          patientsMap.delete(cData.patientId);
        }
      }
    } catch (cErr) {
      console.warn('Error fetching connection requests in getAuthorizedPatientsForDoctor:', cErr);
    }

    return Array.from(patientsMap.values());
  },

  /**
   * Real-time listener for authorized patients of a doctor.
   * Listens to connection_requests where doctorId == doctorId, and verifies active consent & profile.
   * Excludes revoked and rejected patients in real-time.
   */
  subscribeAuthorizedPatientsForDoctor(
    doctorId: string,
    callback: (patients: PatientProfile[]) => void
  ): () => void {
    if (!db || doctorId.startsWith('demo-')) {
      callback([{
        ...demoPatientProfile,
        preferredLanguage: getLiveRoleLocale('patient', demoPatientProfile.preferredLanguage),
      }]);
      return () => {};
    }

    const connQ = query(
      collection(db, 'connection_requests'),
      where('doctorId', '==', doctorId)
    );

    return onSnapshot(
      connQ,
      async (connSnap) => {
        if (!db) return;
        const patientsMap = new Map<string, PatientProfile>();

        for (const cd of connSnap.docs) {
          const cData = cd.data() as ConnectionRequest;
          if ((cData.status === 'approved' || cData.status === 'accepted') && cData.patientId) {
            try {
              const pDoc = await getDoc(doc(db, 'patients', cData.patientId));
              if (pDoc.exists()) {
                const pData = pDoc.data() as PatientProfile;
                const pid = pData.patientId || pDoc.id;
                if (!pData.patientId) pData.patientId = pid;
                if (!pData.uniquePatientId) pData.uniquePatientId = `VF-P-${pid.slice(0, 6).toUpperCase()}`;
                if (pData.authorizedDoctorIds?.includes(doctorId)) {
                  patientsMap.set(pid, pData);
                }
              }
            } catch {
              // Revoked or consent inactive: exclude
            }
          }
        }

        callback(Array.from(patientsMap.values()));
      },
      (err) => {
        console.error('Error in subscribeAuthorizedPatientsForDoctor:', err);
      }
    );
  },

  // --- Consultations (Doctor Baseline & Follow-ups) ---
  async createConsultation(consultation: Consultation): Promise<void> {
    if (!db) throw new Error('Firestore is not configured.');
    await setDoc(doc(db, 'consultations', consultation.id), sanitizeForFirestore({
      ...consultation,
      createdAt: serverTimestamp(),
    }));
  },

  async getConsultationsForPatient(patientId: string): Promise<Consultation[]> {
    if (!db || patientId.startsWith('demo-')) {
      return demoConsultations.filter((c) => c.patientId === patientId);
    }
    const q = query(
      collection(db, 'consultations'),
      where('patientId', '==', patientId),
      orderBy('createdAt', 'desc')
    );
    try {
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as Consultation));
    } catch {
      // Fallback query if composite index is pending
      const qFallback = query(
        collection(db, 'consultations'),
        where('patientId', '==', patientId)
      );
      const snap = await getDocs(qFallback);
      return (snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as Consultation))).sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }
  },

  async getInitialBaselineConsultation(patientId: string): Promise<Consultation | null> {
    if (!db && !patientId.startsWith('demo-')) return null;
    const all = await this.getConsultationsForPatient(patientId);
    // Find explicitly flagged initial baseline
    const baseline = all.find((c) => c.isInitialBaseline);
    if (baseline) return baseline;
    // Fallback: the earliest consultation is the baseline
    if (all.length > 0) return all[all.length - 1];
    return null;
  },

  // --- Health Updates (Patient Confirmed Voice Updates) ---
  async saveHealthUpdate(update: HealthUpdate): Promise<void> {
    if (!db || update.patientId.startsWith('demo-')) {
      const confirmedSummary = update.finalConfirmedSummary || update.structuredSummary?.patientFriendlyNote || update.rawTranscript;
      demoHealthUpdates.unshift({
        ...update,
        isConfirmed: true,
        status: 'confirmed',
        finalConfirmedSummary: confirmedSummary,
        confirmedAt: update.confirmedAt || new Date().toISOString(),
      });
      persistDemoHealthUpdates();
      return;
    }

    const docPath = `health_updates/${update.id}`;
    const confirmedSummary = update.finalConfirmedSummary || update.structuredSummary?.patientFriendlyNote;
    console.log(`[Diagnostics] Saving health update to "${docPath}" for patientId: "${update.patientId}"`);
    console.log(`[Diagnostics] Preferred Language: "${update.preferredLanguage}", Original Language: "${update.originalLanguage}"`);
    console.log(`[Diagnostics] Final Confirmed Summary length: ${confirmedSummary?.length || 0}`);

    if (!confirmedSummary) {
      console.warn(`[Diagnostics] Warning: Final confirmed summary is empty when saving update ${update.id}`);
    }

    try {
      const payload = sanitizeForFirestore({
        ...update,
        isConfirmed: update.isConfirmed !== undefined ? update.isConfirmed : true,
        finalConfirmedSummary: confirmedSummary || update.rawTranscript || '',
        createdAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'health_updates', update.id), payload);
      console.log(`[Diagnostics] SUCCESSFUL write confirmation: Document "${docPath}" successfully persisted to Firestore!`);
    } catch (err: any) {
      console.error(`[Diagnostics] FAILED to write document "${docPath}" to Firestore:`, err);
      throw err;
    }
  },

  async getPatientHealthUpdates(patientId: string, onlyConfirmed = false): Promise<HealthUpdate[]> {
    if (!db || patientId.startsWith('demo-')) {
      const filtered = onlyConfirmed
        ? demoHealthUpdates.filter((u) => u.patientId === patientId && (u.isConfirmed || u.status === 'confirmed'))
        : demoHealthUpdates.filter((u) => u.patientId === patientId);
      return filtered;
    }
    console.log(`[Diagnostics] Retrieving health updates for patientId: "${patientId}", onlyConfirmed: ${onlyConfirmed}`);

    try {
      // If onlyConfirmed is requested (e.g. by authorized doctors), explicitly query where isConfirmed == true
      // to ensure exact compatibility with Firestore security rules
      const q = onlyConfirmed
        ? query(
            collection(db, 'health_updates'),
            where('patientId', '==', patientId),
            where('isConfirmed', '==', true)
          )
        : query(
            collection(db, 'health_updates'),
            where('patientId', '==', patientId)
          );
      const snap = await getDocs(q);
      console.log(`[Diagnostics] Firestore returned ${snap.size} documents from collection 'health_updates' for patientId: "${patientId}"`);

      const rawUpdates: HealthUpdate[] = snap.docs.map((d) => {
        const data = d.data();
        const confirmedAtIso = toSafeISOString(data.confirmedAt || data.createdAt);
        const createdAtIso = toSafeISOString(data.createdAt);
        return {
          id: d.id,
          ...data,
          confirmedAt: confirmedAtIso,
          createdAt: createdAtIso,
        } as HealthUpdate;
      });

      // Filter confirmed updates if requested
      const filtered = onlyConfirmed
        ? rawUpdates.filter((u) => u.isConfirmed === true || u.status === 'confirmed' || !!u.finalConfirmedSummary)
        : rawUpdates;

      // Diagnostic logging of retrieved documents
      console.log(`[Diagnostics] Filtered confirmed updates: ${filtered.length}. Document IDs: [${filtered.map(u => u.id).join(', ')}]`);
      filtered.forEach((u) => {
        const summary = u.finalConfirmedSummary || u.structuredSummary?.patientFriendlyNote || u.rawTranscript;
        if (!summary) {
          console.warn(`[Diagnostics] Update ${u.id} has missing or empty summary field!`);
        } else {
          console.log(`[Diagnostics] Update ${u.id} summary present: "${summary.slice(0, 50)}..." (prefLang: ${u.preferredLanguage || 'unspecified'}, origLang: ${u.originalLanguage || 'unspecified'})`);
        }
      });

      // Safe descending sort by timestamp
      return filtered.sort((a, b) => {
        return toSafeTimeMs(b.confirmedAt || b.createdAt) - toSafeTimeMs(a.confirmedAt || a.createdAt);
      });
    } catch (err: any) {
      console.error(`[Diagnostics] Retrieval error querying 'health_updates' for patientId "${patientId}":`, err);
      throw err;
    }
  },

  /**
   * Real-time listener for patient health updates.
   * If onlyConfirmed is true, queries strictly for where isConfirmed == true,
   * satisfying Firestore security rules for authorized doctors.
   * Automatically fires whenever a new confirmed health update is recorded.
   */
  subscribePatientHealthUpdates(
    patientId: string,
    onlyConfirmed: boolean,
    callback: (updates: HealthUpdate[]) => void
  ): () => void {
    if (!db || patientId.startsWith('demo-')) {
      const filtered = onlyConfirmed
        ? demoHealthUpdates.filter((u) => u.patientId === patientId && (u.isConfirmed || u.status === 'confirmed'))
        : demoHealthUpdates.filter((u) => u.patientId === patientId);
      callback(filtered);
      return () => {};
    }

    const q = onlyConfirmed
      ? query(
          collection(db, 'health_updates'),
          where('patientId', '==', patientId),
          where('isConfirmed', '==', true)
        )
      : query(
          collection(db, 'health_updates'),
          where('patientId', '==', patientId)
        );

    return onSnapshot(
      q,
      (snap) => {
        const rawUpdates: HealthUpdate[] = snap.docs.map((d) => {
          const data = d.data();
          const confirmedAtIso = toSafeISOString(data.confirmedAt || data.createdAt);
          const createdAtIso = toSafeISOString(data.createdAt);
          return {
            id: d.id,
            ...data,
            confirmedAt: confirmedAtIso,
            createdAt: createdAtIso,
          } as HealthUpdate;
        });

        const filtered = onlyConfirmed
          ? rawUpdates.filter((u) => u.isConfirmed === true || u.status === 'confirmed' || !!u.finalConfirmedSummary)
          : rawUpdates;

        const sorted = filtered.sort((a, b) => {
          return toSafeTimeMs(b.confirmedAt || b.createdAt) - toSafeTimeMs(a.confirmedAt || a.createdAt);
        });

        callback(sorted);
      },
      (err) => {
        console.error(`Error in subscribePatientHealthUpdates for patient ${patientId}:`, err);
      }
    );
  },

  // --- Medical Memory Timeline (Chronological Baseline + Voice Updates + Consultations) ---
  async getPatientTimeline(patientId: string): Promise<TimelineEntry[]> {
    console.log(`[Diagnostics] Building timeline for patientId: "${patientId}"`);

    // Use Promise.allSettled so that if consultations or updates encounter an issue, the other is not lost
    const [consultResult, updateResult] = await Promise.allSettled([
      this.getConsultationsForPatient(patientId),
      this.getPatientHealthUpdates(patientId, true),
    ]);

    const consultations: Consultation[] = consultResult.status === 'fulfilled' ? consultResult.value : [];
    if (consultResult.status === 'rejected') {
      console.error(`[Diagnostics] Error retrieving consultations for timeline:`, consultResult.reason);
    }

    const updates: HealthUpdate[] = updateResult.status === 'fulfilled' ? updateResult.value : [];
    if (updateResult.status === 'rejected') {
      console.error(`[Diagnostics] Error retrieving health updates for timeline:`, updateResult.reason);
    }

    console.log(`[Diagnostics] Timeline components retrieved: ${consultations.length} consultations, ${updates.length} health updates`);

    const timeline: TimelineEntry[] = [];

    // Map consultations
    for (const c of consultations) {
      timeline.push({
        id: c.id,
        type: c.isInitialBaseline ? 'initial_baseline' : 'followup_consultation',
        timestamp: toSafeISOString(c.consultationDate || c.createdAt),
        title: c.isInitialBaseline
          ? 'Initial Consultation (Medical Baseline)'
          : 'Doctor Consultation & Treatment Advisory',
        authorName: c.doctorName || 'Doctor',
        authorRole: 'doctor',
        data: {
          ...c,
          createdAt: toSafeISOString(c.createdAt),
        },
      });
    }

    // Map patient-confirmed voice updates
    for (const u of updates) {
      timeline.push({
        id: u.id,
        type: 'patient_voice_update',
        timestamp: toSafeISOString(u.confirmedAt || u.createdAt),
        title: 'Patient Voice Health Update',
        authorName: 'Patient',
        authorRole: 'patient',
        data: u,
      });
    }

    // Sort descending by timestamp (newest first) safely
    const sorted = timeline.sort((a, b) => toSafeTimeMs(b.timestamp) - toSafeTimeMs(a.timestamp));
    console.log(`[Diagnostics] Total sorted timeline entries: ${sorted.length}. IDs: [${sorted.map(t => `${t.id}(${t.type})`).join(', ')}]`);
    return sorted;
  },

  // --- Intelligent Health Change Briefs (Firestore Persistence & Review) ---
  async saveHealthChangeBrief(brief: HealthChangeBrief): Promise<void> {
    if (!db || brief.patientId.startsWith('demo-')) return;
    await setDoc(doc(db, 'health_change_briefs', brief.id), sanitizeForFirestore({
      ...brief,
      createdAtServer: serverTimestamp(),
      updatedAtServer: serverTimestamp(),
    }));
  },

  async getHealthChangeBriefsForPatient(patientId: string): Promise<HealthChangeBrief[]> {
    if (!db || patientId.startsWith('demo-')) return [];
    const q = query(
      collection(db, 'health_change_briefs'),
      where('patientId', '==', patientId)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as HealthChangeBrief));
    return list.sort((a, b) => new Date(b.generatedAt || 0).getTime() - new Date(a.generatedAt || 0).getTime());
  },

  async getLatestHealthChangeBrief(patientId: string): Promise<HealthChangeBrief | null> {
    if (!db || patientId.startsWith('demo-')) return null;
    const all = await this.getHealthChangeBriefsForPatient(patientId);
    return all.length > 0 ? all[0] : null;
  },

  async reviewHealthChangeBrief(
    briefId: string,
    doctorId: string,
    doctorName: string,
    observations?: string
  ): Promise<void> {
    if (!db || briefId.startsWith('demo-')) return;
    await updateDoc(doc(db, 'health_change_briefs', briefId), {
      isReviewedByDoctor: true,
      clinicalObservations: observations?.trim() || '',
      reviewedBy: {
        doctorId,
        doctorName,
        reviewedAt: new Date().toISOString(),
      },
      updatedAtServer: serverTimestamp(),
    });
  },

  // --- Two-Way Patient-Doctor Communication & Messaging ---
  async sendMessage(msg: Omit<Message, 'id' | 'createdAt'>): Promise<Message> {
    const conversationId = msg.conversationId || `${msg.patientId}_${msg.doctorId}`;
    const createdAt = new Date().toISOString();
    const id = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const originalContent = msg.originalContent || msg.content;
    const originalLanguage = msg.originalLanguage || msg.language || 'en-IN';
    const content = msg.content || msg.translatedContent || originalContent;

    const newMsg: Message = {
      ...msg,
      originalContent,
      originalLanguage,
      content,
      id,
      conversationId,
      createdAt,
    };

    if (!db || msg.patientId.startsWith('demo-') || msg.doctorId.startsWith('demo-')) {
      demoMessages.push(newMsg);
      persistDemoMessages();
      try {
        window.dispatchEvent(new CustomEvent('voiceflow:message-sent', { detail: newMsg }));
      } catch {
        // Ignore non-browser contexts
      }
      return newMsg;
    }

    try {
      await setDoc(doc(db, 'messages', id), sanitizeForFirestore({
        ...newMsg,
        createdAtServer: serverTimestamp(),
      }));

      const convRef = doc(db, 'conversations', conversationId);
      await setDoc(convRef, sanitizeForFirestore({
        id: conversationId,
        patientId: msg.patientId,
        doctorId: msg.doctorId,
        lastMessage: msg.content.slice(0, 140),
        lastMessageTimestamp: createdAt,
        lastMessageSenderRole: msg.senderRole,
        updatedAt: createdAt,
        updatedAtServer: serverTimestamp(),
      }), { merge: true });

      try {
        window.dispatchEvent(new CustomEvent('voiceflow:message-sent', { detail: newMsg }));
      } catch {
        // Ignore
      }

      return newMsg;
    } catch (err) {
      console.warn('Firestore sendMessage failed, falling back to local demo store:', err);
      demoMessages.push(newMsg);
      persistDemoMessages();
      try {
        window.dispatchEvent(new CustomEvent('voiceflow:message-sent', { detail: newMsg }));
      } catch {
        // Ignore
      }
      return newMsg;
    }
  },

  async getMessages(patientId: string, doctorId: string): Promise<Message[]> {
    if (!db || patientId.startsWith('demo-') || doctorId.startsWith('demo-')) {
      demoMessages = getInitialDemoMessages();
      return demoMessages
        .filter((m) => m.patientId === patientId && m.doctorId === doctorId)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }

    try {
      const convId = `${patientId}_${doctorId}`;
      const q = query(
        collection(db, 'messages'),
        where('conversationId', '==', convId),
        orderBy('createdAt', 'asc')
      );
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as Message));
      return list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } catch (err) {
      console.warn('Firestore getMessages failed, falling back to local demo store:', err);
      demoMessages = getInitialDemoMessages();
      return demoMessages
        .filter((m) => m.patientId === patientId && m.doctorId === doctorId)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }
  },

  subscribeToMessages(
    patientId: string,
    doctorId: string,
    callback: (messages: Message[]) => void
  ): () => void {
    if (!db || patientId.startsWith('demo-') || doctorId.startsWith('demo-')) {
      const notify = () => {
        demoMessages = getInitialDemoMessages();
        const list = demoMessages
          .filter((m) => m.patientId === patientId && m.doctorId === doctorId)
          .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        callback(list);
      };

      notify();

      const handleCustomEvent = (e: any) => {
        const d = e.detail;
        if (!d || (d.patientId === patientId && d.doctorId === doctorId)) {
          notify();
        }
      };

      const handleStorage = (e: StorageEvent) => {
        if (e.key === 'voiceflow_demo_messages') {
          notify();
        }
      };

      window.addEventListener('voiceflow:message-sent', handleCustomEvent);
      window.addEventListener('storage', handleStorage);

      return () => {
        window.removeEventListener('voiceflow:message-sent', handleCustomEvent);
        window.removeEventListener('storage', handleStorage);
      };
    }

    try {
      const convId = `${patientId}_${doctorId}`;
      const q = query(
        collection(db, 'messages'),
        where('conversationId', '==', convId),
        orderBy('createdAt', 'asc')
      );

      const unsubscribe = onSnapshot(
        q,
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as Message));
          callback(list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()));
        },
        (err) => {
          console.warn('Firestore subscribeToMessages failed, falling back to local store:', err);
          const notify = () => {
            demoMessages = getInitialDemoMessages();
            const list = demoMessages
              .filter((m) => m.patientId === patientId && m.doctorId === doctorId)
              .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
            callback(list);
          };
          notify();
        }
      );

      return unsubscribe;
    } catch {
      return () => {};
    }
  },

  async markMessagesAsRead(patientId: string, doctorId: string, readerRole: 'patient' | 'doctor'): Promise<void> {
    let hasChanged = false;
    demoMessages = getInitialDemoMessages();
    demoMessages.forEach((m) => {
      if (m.patientId === patientId && m.doctorId === doctorId && m.senderRole !== readerRole && !m.read) {
        m.read = true;
        m.readAt = new Date().toISOString();
        hasChanged = true;
      }
    });

    if (hasChanged) {
      persistDemoMessages();
      try {
        window.dispatchEvent(new CustomEvent('voiceflow:message-sent', { detail: { patientId, doctorId, type: 'read' } }));
      } catch {
        // Ignore
      }
    }

    if (db && !patientId.startsWith('demo-') && !doctorId.startsWith('demo-')) {
      try {
        const convId = `${patientId}_${doctorId}`;
        const q = query(
          collection(db, 'messages'),
          where('conversationId', '==', convId),
          where('senderRole', '!=', readerRole),
          where('read', '==', false)
        );
        const snap = await getDocs(q);
        const batch = writeBatch(db);
        snap.docs.forEach((d) => {
          batch.update(d.ref, { read: true, readAt: new Date().toISOString(), readAtServer: serverTimestamp() });
        });
        await batch.commit();
      } catch (err) {
        console.warn('Error marking messages as read in Firestore:', err);
      }
    }
  },

  async getUnreadMessageCount(userId: string, role: 'patient' | 'doctor'): Promise<number> {
    demoMessages = getInitialDemoMessages();
    if (role === 'patient') {
      return demoMessages.filter((m) => m.patientId === userId && m.senderRole === 'doctor' && !m.read).length;
    } else {
      return demoMessages.filter((m) => m.doctorId === userId && m.senderRole === 'patient' && !m.read).length;
    }
  },

  subscribeToUnreadCount(userId: string, role: 'patient' | 'doctor', callback: (count: number) => void): () => void {
    const compute = () => {
      demoMessages = getInitialDemoMessages();
      let count = 0;
      if (role === 'patient') {
        count = demoMessages.filter((m) => m.patientId === userId && m.senderRole === 'doctor' && !m.read).length;
      } else {
        count = demoMessages.filter((m) => m.doctorId === userId && m.senderRole === 'patient' && !m.read).length;
      }
      callback(count);
    };

    compute();

    const handler = () => compute();
    window.addEventListener('voiceflow:message-sent', handler);
    window.addEventListener('storage', handler);

    return () => {
      window.removeEventListener('voiceflow:message-sent', handler);
      window.removeEventListener('storage', handler);
    };
  },

  async getConversationsForPatient(patientId: string): Promise<Conversation[]> {
    if (!db || patientId.startsWith('demo-')) {
      const msgs = getInitialDemoMessages();
      const map = new Map<string, Conversation>();
      msgs.forEach((m) => {
        if (m.patientId === patientId) {
          const existing = map.get(m.conversationId);
          if (!existing || new Date(m.createdAt).getTime() > new Date(existing.updatedAt).getTime()) {
            map.set(m.conversationId, {
              id: m.conversationId,
              patientId: m.patientId,
              patientName: m.senderRole === 'patient' ? m.senderName : 'Demo Patient',
              doctorId: m.doctorId,
              doctorName: m.senderRole === 'doctor' ? m.senderName : 'Dr. Priya Sharma',
              lastMessage: m.content,
              lastMessageTimestamp: m.createdAt,
              lastMessageSenderRole: m.senderRole,
              unreadCountPatient: m.senderRole === 'doctor' && !m.read ? 1 : 0,
              unreadCountDoctor: m.senderRole === 'patient' && !m.read ? 1 : 0,
              updatedAt: m.createdAt,
              createdAt: m.createdAt,
            });
          }
        }
      });
      return Array.from(map.values());
    }

    try {
      const q = query(collection(db, 'conversations'), where('patientId', '==', patientId));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as Conversation));
    } catch {
      return [];
    }
  },

  async getConversationsForDoctor(doctorId: string): Promise<Conversation[]> {
    if (!db || doctorId.startsWith('demo-')) {
      const msgs = getInitialDemoMessages();
      const map = new Map<string, Conversation>();
      msgs.forEach((m) => {
        if (m.doctorId === doctorId) {
          const existing = map.get(m.conversationId);
          if (!existing || new Date(m.createdAt).getTime() > new Date(existing.updatedAt).getTime()) {
            map.set(m.conversationId, {
              id: m.conversationId,
              patientId: m.patientId,
              patientName: m.senderRole === 'patient' ? m.senderName : 'Demo Patient',
              doctorId: m.doctorId,
              doctorName: m.senderRole === 'doctor' ? m.senderName : 'Dr. Priya Sharma',
              lastMessage: m.content,
              lastMessageTimestamp: m.createdAt,
              lastMessageSenderRole: m.senderRole,
              unreadCountPatient: m.senderRole === 'doctor' && !m.read ? 1 : 0,
              unreadCountDoctor: m.senderRole === 'patient' && !m.read ? 1 : 0,
              updatedAt: m.createdAt,
              createdAt: m.createdAt,
            });
          }
        }
      });
      return Array.from(map.values());
    }

    try {
      const q = query(collection(db, 'conversations'), where('doctorId', '==', doctorId));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as Conversation));
    } catch {
      return [];
    }
  },
};
