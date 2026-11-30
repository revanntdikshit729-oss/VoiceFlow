import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../services/firebase';
import { dbService } from '../services/db';
import { AppUser, PatientProfile, DoctorProfile, UserRole, LanguageCode } from '../types';
import { AppLanguage, languageCodeToAppLanguage, appLanguageToLocale } from '../i18n/translations';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  appUser: AppUser | null;
  patientProfile: PatientProfile | null;
  doctorProfile: DoctorProfile | null;
  loading: boolean;
  isConfigured: boolean;
  isDemoMode: boolean;
  appLanguage: AppLanguage;
  setAppLanguage: (lang: AppLanguage) => void;
  login: (email: string, pass: string, expectedRole?: UserRole) => Promise<AppUser>;
  loginDemoUser: (role: 'patient' | 'doctor') => void;
  signup: (params: {
    email: string;
    pass: string;
    fullName: string;
    role: UserRole;
    preferredLanguage?: LanguageCode;
    specialization?: string;
    registrationNumber?: string;
    clinicOrHospital?: string;
    consentGiven?: boolean;
  }) => Promise<AppUser>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const defaultDemoPatientUser: AppUser = {
  uid: 'demo-patient-001',
  email: 'demo.patient@voiceflow.ai',
  displayName: 'Demo Patient',
  role: 'patient',
  preferredLanguage: 'hinglish',
  createdAt: new Date().toISOString(),
};

const defaultDemoPatientProfile: PatientProfile = {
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

const defaultDemoDoctorUser: AppUser = {
  uid: 'demo-doctor-001',
  email: 'dr.sharma@apollo.demo',
  displayName: 'Dr. Priya Sharma',
  role: 'doctor',
  preferredLanguage: 'en-IN',
  createdAt: new Date().toISOString(),
};

const defaultDemoDoctorProfile: DoctorProfile = {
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

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isConfigured = isFirebaseConfigured();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    return !isConfigured || localStorage.getItem('voiceflow_demo_mode') === 'true';
  });
  const [appUser, setAppUser] = useState<AppUser | null>(() => {
    if (!isConfigured) {
      const savedRole = (localStorage.getItem('voiceflow_demo_role') as 'patient' | 'doctor') || 'patient';
      return savedRole === 'doctor' ? defaultDemoDoctorUser : defaultDemoPatientUser;
    }
    return null;
  });
  const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(() => {
    if (!isConfigured) {
      const savedRole = (localStorage.getItem('voiceflow_demo_role') as 'patient' | 'doctor') || 'patient';
      return savedRole === 'patient' ? defaultDemoPatientProfile : null;
    }
    return null;
  });
  const [doctorProfile, setDoctorProfile] = useState<DoctorProfile | null>(() => {
    if (!isConfigured) {
      const savedRole = (localStorage.getItem('voiceflow_demo_role') as 'patient' | 'doctor') || 'patient';
      return savedRole === 'doctor' ? defaultDemoDoctorProfile : null;
    }
    return null;
  });
  const [loading, setLoading] = useState<boolean>(() => {
    return isConfigured && Boolean(auth);
  });

  const loginDemoUser = (role: 'patient' | 'doctor') => {
    setIsDemoMode(true);
    localStorage.setItem('voiceflow_demo_mode', 'true');
    localStorage.setItem('voiceflow_demo_role', role);
    const chosenLocale = appLanguageToLocale(appLanguage);
    if (role === 'patient') {
      setAppUser({ ...defaultDemoPatientUser, preferredLanguage: chosenLocale });
      setPatientProfile({ ...defaultDemoPatientProfile, preferredLanguage: chosenLocale });
      setDoctorProfile(null);
    } else {
      setAppUser({ ...defaultDemoDoctorUser, preferredLanguage: chosenLocale });
      setDoctorProfile({ ...defaultDemoDoctorProfile, preferredLanguage: chosenLocale });
      setPatientProfile(null);
    }
  };

  // Language state persisted in localStorage and Firebase User Profile
  const [appLanguage, setAppLanguageState] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem('voiceflow_language');
    if (saved) {
      return languageCodeToAppLanguage(saved);
    }
    return 'en';
  });

  const setAppLanguage = (lang: AppLanguage) => {
    setAppLanguageState(lang);
    localStorage.setItem('voiceflow_language', lang);
    const locale = appLanguageToLocale(lang);
    setAppUser((prev) => (prev ? { ...prev, preferredLanguage: locale } : null));
    setPatientProfile((prev) => (prev ? { ...prev, preferredLanguage: locale } : null));
    setDoctorProfile((prev) => (prev ? { ...prev, preferredLanguage: locale } : null));
    if (currentUser?.uid && appUser?.role) {
      dbService.updateUserPreferredLanguage(currentUser.uid, appUser.role, locale);
    } else if (appUser?.role) {
      dbService.updateUserPreferredLanguage('demo-user', appUser.role, locale);
    }
  };

  const loadUserProfile = async (uid: string): Promise<AppUser | null> => {
    try {
      const u = await dbService.getUserProfile(uid);
      setAppUser(u);

      const savedLang = localStorage.getItem('voiceflow_language');
      const currentChosenLang = savedLang ? languageCodeToAppLanguage(savedLang) : appLanguage;

      if (u?.role === 'patient') {
        const p = await dbService.getPatientProfile(uid);
        if (p && !p.uniquePatientId) {
          p.uniquePatientId = 'VF-P-' + uid.substring(0, 6).toUpperCase();
        }
        setPatientProfile(p);
        setDoctorProfile(null);
        if (currentChosenLang) {
          const chosenLocale = appLanguageToLocale(currentChosenLang);
          setAppLanguageState(currentChosenLang);
          localStorage.setItem('voiceflow_language', currentChosenLang);
          if (p && p.preferredLanguage !== chosenLocale) {
            dbService.updateUserPreferredLanguage(uid, 'patient', chosenLocale);
            p.preferredLanguage = chosenLocale;
          }
        }
      } else if (u?.role === 'doctor') {
        const d = await dbService.getDoctorProfile(uid);
        setDoctorProfile(d);
        setPatientProfile(null);
        if (currentChosenLang) {
          const chosenLocale = appLanguageToLocale(currentChosenLang);
          setAppLanguageState(currentChosenLang);
          localStorage.setItem('voiceflow_language', currentChosenLang);
          if (d && d.preferredLanguage !== chosenLocale) {
            dbService.updateUserPreferredLanguage(uid, 'doctor', chosenLocale);
            d.preferredLanguage = chosenLocale;
          }
        }
      }
      return u;
    } catch (err) {
      console.error('Error loading user profile:', err);
      return null;
    }
  };

  const refreshProfile = async () => {
    if (currentUser) {
      await loadUserProfile(currentUser.uid);
    }
  };

  useEffect(() => {
    const savedDemo = localStorage.getItem('voiceflow_demo_mode') === 'true';
    const savedRole = (localStorage.getItem('voiceflow_demo_role') as 'patient' | 'doctor') || 'patient';

    // If Firebase is not configured or uninitialized, activate Demo Mode immediately
    if (!isConfigured || !auth) {
      loginDemoUser(savedRole);
      setLoading(false);
      return;
    }

    if (savedDemo) {
      loginDemoUser(savedRole);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        await loadUserProfile(user.uid);
      } else {
        setAppUser(null);
        setPatientProfile(null);
        setDoctorProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string, expectedRole?: UserRole): Promise<AppUser> => {
    if (!auth || !isConfigured) {
      const role = expectedRole || (email.toLowerCase().includes('doc') ? 'doctor' : 'patient');
      loginDemoUser(role);
      return {
        uid: role === 'doctor' ? 'demo-doctor-001' : 'demo-patient-001',
        email: email || (role === 'doctor' ? 'dr.sharma@apollo.demo' : 'demo.patient@voiceflow.ai'),
        displayName: role === 'doctor' ? 'Dr. Priya Sharma' : 'Demo Patient',
        role,
        preferredLanguage: 'hinglish',
        createdAt: new Date().toISOString(),
      };
    }

    const cred = await signInWithEmailAndPassword(auth, email, pass);
    const profile = await loadUserProfile(cred.user.uid);

    if (!profile) {
      throw new Error('User profile record not found in database. Please contact support.');
    }

    // Role-authorization verification
    if (expectedRole && profile.role !== expectedRole) {
      // Sign out immediately to prevent unauthorized session retention
      await firebaseSignOut(auth);
      setAppUser(null);
      setPatientProfile(null);
      setDoctorProfile(null);

      const err: any = new Error(
        profile.role === 'patient'
          ? 'This account is registered as a Patient. Please use the Patient portal.'
          : 'This account is registered as a Doctor. Please use the Doctor portal.'
      );
      err.code = 'auth/role-mismatch';
      err.userRole = profile.role;
      throw err;
    }

    return profile;
  };

  const signup = async ({
    email,
    pass,
    fullName,
    role,
    preferredLanguage = 'hinglish',
    specialization = 'General Medicine',
    registrationNumber = '',
    clinicOrHospital = 'Clinic / Hospital',
    consentGiven = true,
  }: {
    email: string;
    pass: string;
    fullName: string;
    role: UserRole;
    preferredLanguage?: LanguageCode;
    specialization?: string;
    registrationNumber?: string;
    clinicOrHospital?: string;
    consentGiven?: boolean;
  }): Promise<AppUser> => {
    if (!auth || !isConfigured) {
      loginDemoUser(role);
      return {
        uid: role === 'doctor' ? 'demo-doctor-001' : 'demo-patient-001',
        email: email || (role === 'doctor' ? 'dr.sharma@apollo.demo' : 'demo.patient@voiceflow.ai'),
        displayName: fullName || (role === 'doctor' ? 'Dr. Priya Sharma' : 'Demo Patient'),
        role,
        preferredLanguage,
        createdAt: new Date().toISOString(),
      };
    }

    if (role === 'patient' && !consentGiven) {
      const err: any = new Error('Patient consent is required to register.');
      err.code = 'auth/consent-required';
      throw err;
    }

    if (role === 'doctor' && !registrationNumber.trim()) {
      const err: any = new Error('Medical registration number is mandatory for doctors.');
      err.code = 'auth/missing-registration-number';
      throw err;
    }

    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    const user = cred.user;

    await updateProfile(user, { displayName: fullName });

    const chosenLang: LanguageCode = preferredLanguage || 'en-IN';
    const baseUser: AppUser = {
      uid: user.uid,
      email: user.email || email,
      displayName: fullName,
      role,
      preferredLanguage: chosenLang,
      createdAt: new Date().toISOString(),
    };

    await dbService.createUserProfile(baseUser);
    setAppUser(baseUser);
    setAppLanguage(languageCodeToAppLanguage(chosenLang));

    if (role === 'patient') {
      const pProfile: PatientProfile = {
        patientId: user.uid,
        uniquePatientId: 'VF-P-' + user.uid.substring(0, 6).toUpperCase(),
        fullName,
        preferredLanguage: chosenLang,
        authorizedDoctorIds: [],
        createdAt: new Date().toISOString(),
      };
      await dbService.createPatientProfile(pProfile);
      setPatientProfile(pProfile);
    } else {
      // Requirement: Do not automatically mark doctors as verified!
      const dProfile: DoctorProfile = {
        doctorId: user.uid,
        fullName,
        specialization: specialization.trim() || 'General Practitioner',
        registrationNumber: registrationNumber.trim(),
        clinicOrHospital: clinicOrHospital.trim() || 'Clinic / Hospital',
        isVerified: false, // Default is unverified pending review
        preferredLanguage: chosenLang,
        createdAt: new Date().toISOString(),
      };
      await dbService.createDoctorProfile(dProfile);
      setDoctorProfile(dProfile);
    }

    return baseUser;
  };

  const logout = async () => {
    localStorage.removeItem('voiceflow_demo_mode');
    localStorage.removeItem('voiceflow_demo_role');
    setIsDemoMode(false);
    if (auth) {
      try {
        await firebaseSignOut(auth);
      } catch (err) {
        console.warn('Sign out warning:', err);
      }
    }
    setAppUser(null);
    setPatientProfile(null);
    setDoctorProfile(null);
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        appUser,
        patientProfile,
        doctorProfile,
        loading,
        isConfigured,
        isDemoMode,
        appLanguage,
        setAppLanguage,
        login,
        loginDemoUser,
        signup,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
