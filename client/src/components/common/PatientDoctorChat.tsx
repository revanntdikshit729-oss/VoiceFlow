import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Square,
  Play,
  Pause,
  Check,
  CheckCheck,
  Stethoscope,
  User,
  Sparkles,
  RefreshCw,
  FileText,
  MessageSquare,
  AlertCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Message, HealthUpdate, LanguageCode } from '../../types';
import { dbService } from '../../services/db';
import { speechService } from '../../services/speech';
import { apiService } from '../../services/api';
import { UserAvatar } from './UserAvatar';
import { languageCodeToAppLanguage } from '../../i18n/translations';
import { messagingTranslations, MessagingTranslations } from '../../i18n/messagingTranslations';
import {
  normalizeLanguageCode,
  isSameLanguage,
  translateOfflineClinicalText,
} from '../../services/offlineTranslation';

export interface PatientDoctorChatProps {
  currentRole: 'patient' | 'doctor';
  currentUserId: string;
  currentUserName: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization?: string;
  doctorClinic?: string;
  userLanguage?: LanguageCode;
  targetLanguage?: LanguageCode;
  initialRelatedHealthUpdateId?: string;
  healthUpdates?: HealthUpdate[];
  onClose?: () => void;
  className?: string;
}

function getLocalizedLanguageName(code: string | undefined, mt: MessagingTranslations): string {
  const norm = normalizeLanguageCode(code);
  const appLang = languageCodeToAppLanguage(norm);
  return mt.languageNames[appLang] || mt.languageNames.en;
}

export const PatientDoctorChat: React.FC<PatientDoctorChatProps> = ({
  currentRole,
  currentUserId,
  currentUserName,
  patientId,
  patientName,
  doctorId,
  doctorName,
  doctorSpecialization,
  doctorClinic,
  userLanguage = 'en-IN',
  targetLanguage,
  initialRelatedHealthUpdateId,
  healthUpdates = [],
  className = '',
}) => {
  const viewerAppLang = languageCodeToAppLanguage(normalizeLanguageCode(userLanguage));
  const mt = messagingTranslations[viewerAppLang] || messagingTranslations.en;
  const normViewerLang = normalizeLanguageCode(userLanguage);

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [selectedUpdateId, setSelectedUpdateId] = useState<string>(
    currentRole === 'doctor' ? initialRelatedHealthUpdateId || '' : ''
  );
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Live recipient preferred language resolution
  const [resolvedRecipientLang, setResolvedRecipientLang] = useState<LanguageCode>(
    targetLanguage || (currentRole === 'doctor' ? 'hinglish' : 'en-IN')
  );

  // Playback key: `${msg.id}_orig`, `${msg.id}_trans`, or `${msg.id}_single`
  const [playingKey, setPlayingKey] = useState<string | null>(null);

  // Dynamic translation cache keyed by `${msg.id}::${normViewerLang}` so changing language always re-translates cleanly
  const [translationsCache, setTranslationsCache] = useState<Record<string, string>>({});
  const [translatingKeys, setTranslatingKeys] = useState<Set<string>>(new Set());

  // Optional collapsed "View original reply" toggle state in Patient Portal
  const [expandedOriginals, setExpandedOriginals] = useState<Set<string>>(new Set());

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeRecognitionRef = useRef<any>(null);
  const recordingTimerRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordedAudioUrlRef = useRef<string | null>(null);

  // Resolve recipient's live preferred language dynamically from profiles
  useEffect(() => {
    let active = true;
    if (targetLanguage) {
      setResolvedRecipientLang(targetLanguage);
    }

    const fetchRecipientLang = async () => {
      try {
        if (currentRole === 'patient' && doctorId) {
          const docProfile = await dbService.getDoctorProfile(doctorId);
          if (active && docProfile?.preferredLanguage) {
            setResolvedRecipientLang(docProfile.preferredLanguage);
          }
        } else if (currentRole === 'doctor' && patientId) {
          const patProfile = await dbService.getPatientProfile(patientId);
          if (active && patProfile?.preferredLanguage) {
            setResolvedRecipientLang(patProfile.preferredLanguage);
          }
        }
      } catch {
        // Keep prop or fallback safely
      }
    };

    fetchRecipientLang();
    return () => {
      active = false;
    };
  }, [currentRole, doctorId, patientId, targetLanguage]);

  // Subscribe to real-time messages
  useEffect(() => {
    setLoading(true);
    const unsubscribe = dbService.subscribeToMessages(patientId, doctorId, (msgs) => {
      setMessages(msgs);
      setLoading(false);
      dbService.markMessagesAsRead(patientId, doctorId, currentRole);
    });

    return () => {
      unsubscribe();
      speechService.stopSpeaking();
      if (activeRecognitionRef.current) {
        try {
          activeRecognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
    };
  }, [patientId, doctorId, currentRole]);

  // Auto-translate messages when original language differs from viewer's current preferred language
  useEffect(() => {
    let isCancelled = false;

    messages.forEach((m) => {
      const origLang = m.originalLanguage || m.language || 'en-IN';
      if (isSameLanguage(origLang, userLanguage)) {
        return;
      }

      // If stored translation already matches viewer's preferred language, no API call needed
      if (m.translatedContent && m.translationLanguage && isSameLanguage(m.translationLanguage, userLanguage)) {
        return;
      }

      const cacheKey = `${m.id}::${normViewerLang}`;
      if (translationsCache[cacheKey] || translatingKeys.has(cacheKey)) {
        return;
      }

      const origText = m.originalContent || m.content;
      const roleCtx = m.senderRole === 'doctor' ? 'doctor_to_patient' : 'patient_to_doctor';

      setTranslatingKeys((prev) => new Set(prev).add(cacheKey));

      apiService
        .translateText({
          text: origText,
          sourceLanguage: origLang,
          targetLanguage: userLanguage,
          roleContext: roleCtx,
          patientName,
        })
        .then((res) => {
          if (isCancelled) return;
          const translated =
            res.success && res.translatedText
              ? res.translatedText
              : translateOfflineClinicalText(origText, userLanguage, origLang, roleCtx);
          setTranslationsCache((prev) => ({ ...prev, [cacheKey]: translated }));
        })
        .catch(() => {
          if (isCancelled) return;
          const fallback = translateOfflineClinicalText(origText, userLanguage, origLang, roleCtx);
          setTranslationsCache((prev) => ({ ...prev, [cacheKey]: fallback }));
        })
        .finally(() => {
          if (isCancelled) return;
          setTranslatingKeys((prev) => {
            const next = new Set(prev);
            next.delete(cacheKey);
            return next;
          });
        });
    });

    return () => {
      isCancelled = true;
    };
  }, [messages, userLanguage, normViewerLang, currentRole, patientName]);

  // Keep selectedUpdateId synced for Doctor Portal when clicking "Reply to Patient" on a health update
  useEffect(() => {
    if (currentRole === 'doctor' && initialRelatedHealthUpdateId) {
      setSelectedUpdateId(initialRelatedHealthUpdateId);
    }
  }, [currentRole, initialRelatedHealthUpdateId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isRecording]);

  // Recording timer
  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
    }
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, [isRecording]);

  // Start voice recording and speech recognition in current user's preferred language
  const handleStartVoiceRecording = async () => {
    setErrorMsg(null);
    recordedAudioUrlRef.current = null;
    audioChunksRef.current = [];

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };
        mediaRecorder.onstop = () => {
          if (audioChunksRef.current.length > 0) {
            const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.onloadend = () => {
              recordedAudioUrlRef.current = reader.result as string;
            };
            reader.readAsDataURL(blob);
          }
          stream.getTracks().forEach((track) => track.stop());
        };
        mediaRecorder.start(250);
      }
    } catch (micErr) {
      console.warn('MediaRecorder audio capture unavailable, using speech recognition only:', micErr);
    }

    const recognition = speechService.startListening(userLanguage, {
      onStart: () => {
        setIsRecording(true);
      },
      onResult: (transcript, isFinal) => {
        if (transcript) {
          setInputText((prev) => {
            const base = prev.trim();
            if (!base) return transcript;
            return isFinal ? `${base} ${transcript}`.trim() : `${base} (${transcript})`;
          });
        }
      },
      onError: (err) => {
        setErrorMsg(err);
        handleStopVoiceRecording();
      },
      onEnd: () => {
        setIsRecording(false);
      },
    });

    activeRecognitionRef.current = recognition;
  };

  const handleStopVoiceRecording = () => {
    setIsRecording(false);
    if (activeRecognitionRef.current) {
      try {
        activeRecognitionRef.current.stop();
      } catch {
        // Ignore
      }
      activeRecognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
  };

  // Send message: always preserve exact originalContent + originalLanguage; pre-generate translation for recipient if languages differ
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isRecording) {
      handleStopVoiceRecording();
    }

    const trimmed = inputText.trim();
    if (!trimmed) return;

    setSending(true);
    setErrorMsg(null);

    try {
      const isVoice = Boolean(recordedAudioUrlRef.current || recordingSeconds > 0);
      const senderLang: LanguageCode = userLanguage || 'en-IN';
      const recipientLang: LanguageCode =
        resolvedRecipientLang || targetLanguage || (currentRole === 'doctor' ? 'hinglish' : 'en-IN');

      let translated = trimmed;
      if (!isSameLanguage(senderLang, recipientLang)) {
        const roleCtx = currentRole === 'doctor' ? 'doctor_to_patient' : 'patient_to_doctor';
        try {
          const res = await apiService.translateText({
            text: trimmed,
            sourceLanguage: senderLang,
            targetLanguage: recipientLang,
            roleContext: roleCtx,
            patientName,
          });
          if (res.success && res.translatedText) {
            translated = res.translatedText;
          } else {
            translated = translateOfflineClinicalText(trimmed, recipientLang, senderLang, roleCtx);
          }
        } catch {
          translated = translateOfflineClinicalText(trimmed, recipientLang, senderLang, roleCtx);
        }
      }

      await dbService.sendMessage({
        conversationId: `${patientId}_${doctorId}`,
        patientId,
        doctorId,
        senderId: currentUserId,
        senderRole: currentRole,
        senderName: currentUserName,
        originalContent: trimmed,
        originalLanguage: senderLang,
        translatedContent: translated,
        translationLanguage: recipientLang,
        content: trimmed,
        language: senderLang,
        messageType: isVoice ? 'voice' : 'text',
        relatedHealthUpdateId: currentRole === 'doctor' ? selectedUpdateId || undefined : undefined,
        originalAudioUrl: recordedAudioUrlRef.current || undefined,
        audioUrl: recordedAudioUrlRef.current || undefined,
        audioDurationSeconds: recordingSeconds > 0 ? recordingSeconds : undefined,
        read: false,
      });

      setInputText('');
      recordedAudioUrlRef.current = null;
      setRecordingSeconds(0);
    } catch (err: any) {
      console.error('Failed to send message:', err);
      setErrorMsg(err?.message || mt.failedToSendError);
    } finally {
      setSending(false);
    }
  };

  // Resolve translated text in viewer's current language for any message
  const getTranslatedTextForViewer = (msg: Message): string => {
    const origLang = msg.originalLanguage || msg.language || 'en-IN';
    const origText = msg.originalContent || msg.content;
    if (isSameLanguage(origLang, userLanguage)) {
      return origText;
    }

    if (msg.translatedContent && msg.translationLanguage && isSameLanguage(msg.translationLanguage, userLanguage)) {
      return msg.translatedContent;
    }

    const cacheKey = `${msg.id}::${normViewerLang}`;
    if (translationsCache[cacheKey]) {
      return translationsCache[cacheKey];
    }

    const roleCtx = msg.senderRole === 'doctor' ? 'doctor_to_patient' : 'patient_to_doctor';
    return translateOfflineClinicalText(origText, userLanguage, origLang, roleCtx);
  };

  // Play Original Audio (Speaks or plays in sender's originalLanguage)
  const handlePlayOriginal = (msg: Message, keySuffix = 'orig') => {
    const key = `${msg.id}_${keySuffix}`;
    if (playingKey === key) {
      speechService.stopSpeaking();
      setPlayingKey(null);
      return;
    }

    speechService.stopSpeaking();
    setPlayingKey(key);

    const textToSpeak = msg.originalContent || msg.content;
    const lang = msg.originalLanguage || msg.language || 'en-IN';
    speechService.playOriginalAudio(
      textToSpeak,
      lang,
      msg.originalAudioUrl || msg.audioUrl,
      () => setPlayingKey(null),
      (err) => {
        setErrorMsg(err);
        setPlayingKey(null);
      }
    );
  };

  // Play Translated Audio (Always speaks in viewer's current preferred userLanguage)
  const handlePlayTranslated = async (msg: Message, keySuffix = 'trans') => {
    const key = `${msg.id}_${keySuffix}`;
    if (playingKey === key) {
      speechService.stopSpeaking();
      setPlayingKey(null);
      return;
    }

    speechService.stopSpeaking();
    setPlayingKey(key);

    const origLang = msg.originalLanguage || msg.language || 'en-IN';
    const origText = msg.originalContent || msg.content;

    if (isSameLanguage(origLang, userLanguage)) {
      speechService.playOriginalAudio(
        origText,
        userLanguage,
        msg.originalAudioUrl || msg.audioUrl,
        () => setPlayingKey(null),
        (err) => {
          setErrorMsg(err);
          setPlayingKey(null);
        }
      );
      return;
    }

    let textToSpeak = getTranslatedTextForViewer(msg);
    const cacheKey = `${msg.id}::${normViewerLang}`;

    if (
      !translationsCache[cacheKey] &&
      !(msg.translatedContent && msg.translationLanguage && isSameLanguage(msg.translationLanguage, userLanguage))
    ) {
      try {
        const roleCtx = msg.senderRole === 'doctor' ? 'doctor_to_patient' : 'patient_to_doctor';
        const res = await apiService.translateText({
          text: origText,
          sourceLanguage: origLang,
          targetLanguage: userLanguage,
          roleContext: roleCtx,
          patientName,
        });
        if (res.success && res.translatedText) {
          textToSpeak = res.translatedText;
          setTranslationsCache((prev) => ({ ...prev, [cacheKey]: res.translatedText }));
        }
      } catch (err) {
        console.warn('Translate for playback failed:', err);
      }
    }

    speechService.playTranslatedAudio(
      textToSpeak,
      userLanguage,
      () => setPlayingKey(null),
      (err) => {
        setErrorMsg(err);
        setPlayingKey(null);
      }
    );
  };

  const toggleOriginalExpand = (msgId: string) => {
    setExpandedOriginals((prev) => {
      const next = new Set(prev);
      if (next.has(msgId)) next.delete(msgId);
      else next.add(msgId);
      return next;
    });
  };

  const viewerDisplayLangName = getLocalizedLanguageName(userLanguage, mt);
  const currentComposerPlaceholder = isRecording
    ? mt.transcribingPlaceholder
    : currentRole === 'doctor'
    ? mt.doctorComposerPlaceholder
    : mt.patientComposerPlaceholder;

  return (
    <div
      className={`flex flex-col bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden ${className}`}
      style={{ minHeight: '520px', maxHeight: '720px' }}
    >
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            {currentRole === 'doctor' ? (
              <UserAvatar photoURL={undefined} name={patientName} role="patient" size="md" />
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-base shadow-sm ring-2 ring-blue-500/20">
                <Stethoscope className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
            )}
            <span className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 absolute -bottom-0.5 -right-0.5" />
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                {currentRole === 'doctor' ? patientName : `${mt.doctorPrefix} ${doctorName.replace(/^Dr\.?\s+/i, '')}`}
              </h3>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  currentRole === 'doctor'
                    ? 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                }`}
              >
                {currentRole === 'doctor' ? mt.connectedPatientBadge : doctorSpecialization || mt.physicianBadgeFallback}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
              <span>{currentRole === 'doctor' ? mt.twoWayClinicalChannel : doctorClinic || mt.hospitalConsultationFallback}</span>
              <span>&bull;</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> {mt.activeChannel}
              </span>
            </p>
          </div>
        </div>

        {/* Channel Message Count */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>{mt.messagesCountLabel.replace('{count}', String(messages.length))}</span>
          </span>
        </div>
      </div>

      {/* Linked Health Update Banner (Doctor Portal only) */}
      {currentRole === 'doctor' && selectedUpdateId && (
        <div className="px-4 py-2 bg-blue-50/70 dark:bg-blue-950/40 border-b border-blue-100 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-300 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 truncate">
            <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="font-semibold truncate">
              {mt.replyingRefBanner} <code>{selectedUpdateId}</code>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedUpdateId('')}
            className="text-[11px] text-blue-600 dark:text-blue-400 font-bold hover:underline shrink-0 ml-2 cursor-pointer"
          >
            {mt.clearLink}
          </button>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-slate-50/30 dark:bg-slate-950/20">
        {loading ? (
          <div className="py-16 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-teal-600" />
            <span>{mt.loadingConversation}</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400 max-w-sm mx-auto space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto shadow-sm">
              <MessageSquare className="w-6 h-6" />
            </div>
            <p className="font-bold text-slate-700 dark:text-slate-300 text-sm">{mt.noMessagesTitle}</p>
            <p className="leading-relaxed">
              {currentRole === 'patient' ? mt.noMessagesDescPatient : mt.noMessagesDescDoctor}
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderRole === currentRole;
            const isDoctorMsg = msg.senderRole === 'doctor';
            const origLang = msg.originalLanguage || msg.language || 'en-IN';
            const origLangLabel = getLocalizedLanguageName(origLang, mt);
            const origText = msg.originalContent || msg.content;
            const sameAsViewerLang = isSameLanguage(origLang, userLanguage);
            const viewerText = sameAsViewerLang ? origText : getTranslatedTextForViewer(msg);
            const cacheKey = `${msg.id}::${normViewerLang}`;
            const isTranslating = translatingKeys.has(cacheKey);
            const isOriginalExpanded = expandedOriginals.has(msg.id);

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1 animate-fade-in`}
              >
                {/* Sender Name & Role Label */}
                <div className="flex items-center gap-1.5 px-1 text-[11px] text-slate-500 font-medium">
                  {isDoctorMsg ? (
                    <Stethoscope className="w-3 h-3 text-blue-600" />
                  ) : (
                    <User className="w-3 h-3 text-teal-600" />
                  )}
                  <span>{isMe ? mt.youLabel : msg.senderName}</span>
                  <span>&bull;</span>
                  <span className="text-[10px] uppercase font-bold text-slate-400">
                    {isDoctorMsg ? mt.doctorRoleLabel : mt.patientRoleLabel}
                  </span>
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-[85%] sm:max-w-[78%] rounded-3xl p-4 shadow-sm relative space-y-2.5 ${
                    isDoctorMsg
                      ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-tl-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tr-sm'
                  }`}
                >
                  {/* Reference to Health Update (Doctor Portal only) */}
                  {currentRole === 'doctor' && msg.relatedHealthUpdateId && (
                    <div
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        isDoctorMsg
                          ? 'bg-blue-700/60 text-blue-100'
                          : 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                      }`}
                    >
                      <FileText className="w-3 h-3" />
                      <span>
                        {mt.reHealthUpdatePrefix} ({msg.relatedHealthUpdateId})
                      </span>
                    </div>
                  )}

                  {/* ========================================================== */}
                  {/* VIEW 1: PATIENT PORTAL — Clean Single-Representation Card  */}
                  {/* ========================================================== */}
                  {currentRole === 'patient' ? (
                    <div className="space-y-2">
                      <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap select-text font-medium">
                        {viewerText}
                      </p>

                      {isTranslating && !translationsCache[cacheKey] && (
                        <div className="flex items-center gap-1.5 text-[10px] opacity-75">
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          <span>{mt.translatingLabel}</span>
                        </div>
                      )}

                      <div className="pt-1 flex items-center justify-between gap-2 flex-wrap">
                        {/* ONE single audio button speaking in Patient's preferred language */}
                        <button
                          type="button"
                          onClick={() =>
                            sameAsViewerLang
                              ? handlePlayOriginal(msg, 'single')
                              : handlePlayTranslated(msg, 'single')
                          }
                          title={mt.listenTooltip}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                            playingKey === `${msg.id}_single`
                              ? 'bg-amber-400 text-slate-900 animate-pulse'
                              : isDoctorMsg
                              ? 'bg-blue-800/80 hover:bg-blue-800 text-white shadow-sm'
                              : 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm'
                          }`}
                        >
                          {playingKey === `${msg.id}_single` ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {playingKey === `${msg.id}_single` ? mt.playingAudioBtn : mt.playAudioBtn}
                          </span>
                        </button>

                        {/* Optional collapsed original view for doctor's reply when translated */}
                        {isDoctorMsg && !sameAsViewerLang && origText.trim() !== viewerText.trim() && (
                          <button
                            type="button"
                            onClick={() => toggleOriginalExpand(msg.id)}
                            className="inline-flex items-center gap-1 text-[10px] font-semibold opacity-80 hover:opacity-100 underline cursor-pointer"
                          >
                            <span>{isOriginalExpanded ? mt.hideOriginalToggle : mt.viewOriginalToggle}</span>
                            {isOriginalExpanded ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </div>

                      {isDoctorMsg && isOriginalExpanded && !sameAsViewerLang && (
                        <div className="mt-2 p-2.5 rounded-xl bg-blue-800/40 border border-blue-400/20 text-[11px] space-y-1">
                          <div className="font-bold uppercase tracking-wide opacity-80 text-[9px]">
                            {mt.originalReplyLabel} &middot; {origLangLabel}
                          </div>
                          <p className="italic opacity-95 whitespace-pre-wrap">&ldquo;{origText}&rdquo;</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* ========================================================== */
                    /* VIEW 2: DOCTOR PORTAL — Original + Translation if differing */
                    /* ========================================================== */
                    <>
                      {/* Card A: Original Statement (Always preserved for patient messages; single clean view for doctor's own same-language reply) */}
                      <div
                        className={`p-3 rounded-2xl space-y-1.5 ${
                          isDoctorMsg
                            ? 'bg-blue-700/40 border border-blue-400/20 text-white'
                            : 'bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold tracking-wide">
                          <span className="uppercase flex items-center gap-1 opacity-90">
                            <span>
                              {isDoctorMsg ? mt.originalReplyLabel : mt.originalPatientStatementLabel}
                            </span>
                            <span>&middot;</span>
                            <span>{origLangLabel}</span>
                          </span>
                          {msg.originalAudioUrl && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-semibold">
                              {mt.audioRecordedBadge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap select-text italic">
                          &ldquo;{origText}&rdquo;
                        </p>
                        <div className="pt-1 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handlePlayOriginal(msg, 'orig')}
                            title={mt.listenOriginalTooltip}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                              playingKey === `${msg.id}_orig`
                                ? 'bg-amber-400 text-slate-900 animate-pulse'
                                : isDoctorMsg
                                ? 'bg-blue-800/80 hover:bg-blue-800 text-white shadow-sm'
                                : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-900 dark:text-slate-100 shadow-sm'
                            }`}
                          >
                            {playingKey === `${msg.id}_orig` ? (
                              <Pause className="w-3 h-3" />
                            ) : (
                              <Play className="w-3 h-3" />
                            )}
                            <span>
                              {playingKey === `${msg.id}_orig`
                                ? mt.playingOriginal
                                : `${mt.playOriginalAudio} (${origLangLabel})`}
                            </span>
                          </button>
                        </div>
                      </div>

                      {/* Card B: Doctor-Readable Translation — ONLY shown when message language differs from doctor's preferred language */}
                      {!sameAsViewerLang && (
                        <div
                          className={`p-3 rounded-2xl space-y-1.5 ${
                            isDoctorMsg
                              ? 'bg-indigo-700/50 border border-indigo-400/30 text-white'
                              : 'bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/70 dark:border-teal-800/70 text-teal-950 dark:text-teal-100'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold tracking-wide">
                            <span className="uppercase flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-amber-300" />
                              <span>{mt.translationLabel}</span>
                              <span>&middot;</span>
                              <span>{viewerDisplayLangName}</span>
                            </span>
                            {isTranslating && (
                              <span className="flex items-center gap-1 text-[9px] opacity-80">
                                <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                                {mt.translatingLabel}
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap select-text font-medium">
                            {viewerText}
                          </p>
                          <div className="pt-1 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handlePlayTranslated(msg, 'trans')}
                              title={mt.listenTranslatedTooltip}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                                playingKey === `${msg.id}_trans`
                                  ? 'bg-amber-400 text-slate-900 animate-pulse'
                                  : isDoctorMsg
                                  ? 'bg-indigo-800/80 hover:bg-indigo-800 text-white shadow-sm'
                                  : 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm'
                              }`}
                            >
                              {playingKey === `${msg.id}_trans` ? (
                                <Pause className="w-3 h-3" />
                              ) : (
                                <Play className="w-3 h-3" />
                              )}
                              <span>
                                {playingKey === `${msg.id}_trans`
                                  ? mt.playingTranslation
                                  : `${mt.playTranslatedAudio} (${viewerDisplayLangName})`}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {/* Bubble Footer: Timestamp & Read Status */}
                  <div
                    className={`flex items-center justify-end gap-1.5 pt-1 text-[10px] font-medium ${
                      isDoctorMsg ? 'text-blue-100/80' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    <span>
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {isMe && (
                      <span>
                        {msg.read ? (
                          <span title={mt.readStatusTooltip}>
                            <CheckCheck className="w-3.5 h-3.5 text-blue-300 dark:text-emerald-400" />
                          </span>
                        ) : (
                          <span title={mt.deliveredStatusTooltip}>
                            <Check className="w-3.5 h-3.5 opacity-70" />
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestion Chips (Doctor Portal ONLY — Completely removed from Patient Portal) */}
      {currentRole === 'doctor' && (
        <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-[11px] no-scrollbar">
            <span className="text-slate-400 font-semibold shrink-0">{mt.suggestionsLabel}</span>
            {mt.doctorQuickChips.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setInputText((prev) => (prev ? `${prev} ${chip}` : chip))}
                className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap transition-colors shrink-0 cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Composer Area */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 space-y-3">
        {/* Error notification */}
        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMsg}</span>
            </span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="font-bold underline text-[11px] ml-2 cursor-pointer"
            >
              {mt.dismissBtn}
            </button>
          </div>
        )}

        {/* Health Update Link Selector (Doctor Portal ONLY — Completely removed from Patient Portal) */}
        {currentRole === 'doctor' && healthUpdates.length > 0 && (
          <div className="flex items-center gap-2 text-xs">
            <label className="text-slate-500 font-semibold shrink-0">{mt.attachToUpdateLabel}</label>
            <select
              value={selectedUpdateId}
              onChange={(e) => setSelectedUpdateId(e.target.value)}
              className="text-xs px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-medium cursor-pointer"
            >
              <option value="">{mt.generalMessageOption}</option>
              {healthUpdates.map((u) => (
                <option key={u.id} value={u.id}>
                  {mt.updateOptionPrefix} ({new Date(u.createdAt).toLocaleDateString()}) - {u.rawTranscript.slice(0, 30)}...
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Live Speech Recording Status Banner */}
        {isRecording && (
          <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between animate-pulse">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-600 animate-ping" />
              <span className="font-bold">
                {mt.listeningStatus
                  .replace('{lang}', viewerDisplayLangName)
                  .replace('{sec}', String(recordingSeconds))}
              </span>
            </div>
            <button
              type="button"
              onClick={handleStopVoiceRecording}
              className="px-3 py-1 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <Square className="w-3.5 h-3.5" />
              <span>{mt.stopRecording}</span>
            </button>
          </div>
        )}

        {/* Text Input & Action Buttons */}
        <form onSubmit={handleSendMessage} className="flex items-end gap-2.5">
          <div className="flex-1 relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={currentComposerPlaceholder}
              rows={2}
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-xs sm:text-sm resize-none focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all font-sans"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            {inputText.length > 0 && (
              <span className="text-[10px] text-slate-400 absolute right-3 bottom-2 select-none">
                {inputText.length} {mt.charsSuffix}
              </span>
            )}
          </div>

          {/* Voice Mic Record Button */}
          <button
            type="button"
            onClick={isRecording ? handleStopVoiceRecording : handleStartVoiceRecording}
            title={isRecording ? mt.stopRecordingTooltip : mt.recordVoiceTooltip}
            aria-label={isRecording ? mt.stopRecordingTooltip : mt.recordVoiceTooltip}
            className={`p-3.5 rounded-2xl text-white font-bold transition-all shadow-md cursor-pointer active:scale-95 shrink-0 flex items-center justify-center ${
              isRecording
                ? 'bg-red-600 hover:bg-red-700 ring-4 ring-red-500/20 animate-pulse'
                : 'bg-slate-700 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600'
            }`}
          >
            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={sending || !inputText.trim()}
            title={mt.sendTooltip}
            aria-label={mt.sendTooltip}
            className={`p-3.5 rounded-2xl text-white font-bold transition-all shadow-md shrink-0 flex items-center justify-center ${
              currentRole === 'doctor'
                ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'
                : 'bg-teal-600 hover:bg-teal-700 shadow-teal-500/20'
            } ${sending || !inputText.trim() ? 'opacity-50 cursor-not-allowed' : 'active:scale-95 cursor-pointer'}`}
          >
            {sending ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </form>

        {/* Multilingual review hint */}
        <p className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{mt.voiceHint}</span>
        </p>
      </div>
    </div>
  );
};
