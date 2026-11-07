'use client';

import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';
import type { DragEvent, ChangeEvent } from 'react';

import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import {
  MoreVertical,
  Plus,
  History,
  Download,
  Headphones,
  X,
  Paperclip,
  Send,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Trash2,
  MessageSquarePlus,
  FileText,
  Bot,
} from 'lucide-react';

interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  text?: string;
  status: 'uploading' | 'ready' | 'error';
}

interface Message {
  id: string;
  role: 'user' | 'ai' | 'system';
  text: string;
  timestamp: Date;
  attachments?: Attachment[];
  error?: boolean;
  feedback?: 'up' | 'down';
}

interface FloatingAIChatProps {
  profile: any;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

const QUICK_ACTIONS = [
  {
    label: '📄 Analyze my CV',
    action: 'analyze_cv',
  },
  {
    label: '🎯 Find my skill gaps',
    action: 'skill_gaps',
  },
  {
    label: '🚀 Improve my profile',
    action: 'improve_profile',
  },
  {
    label: '💼 Help me find jobs',
    action: 'find_jobs',
  },
  {
    label: '🎤 Prepare for interview',
    action: 'interview_prep',
  },
  {
    label: '✍️ Write a cover letter',
    action: 'cover_letter',
  },
];

/* =========================================================
   ICONS
========================================================= */

function RobotIcon({
  className = 'w-7 h-7',
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Antenna */}
      <path
        d="M24 7V3"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      <circle
        cx="24"
        cy="3"
        r="2"
        fill="currentColor"
      />

      {/* Head */}
      <rect
        x="7"
        y="10"
        width="34"
        height="27"
        rx="9"
        fill="currentColor"
        opacity="0.2"
      />

      <rect
        x="9"
        y="12"
        width="30"
        height="23"
        rx="7"
        stroke="currentColor"
        strokeWidth="2.5"
      />

      {/* Eyes */}
      <circle
        cx="18"
        cy="23"
        r="3"
        fill="currentColor"
      />

      <circle
        cx="30"
        cy="23"
        r="3"
        fill="currentColor"
      />

      {/* Smile */}
      <path
        d="M19 29C20.5 31 22.2 32 24 32C25.8 32 27.5 31 29 29"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Side connectors */}
      <path
        d="M5 20V28"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      <path
        d="M43 20V28"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Body */}
      <path
        d="M14 37C14 35.8954 14.8954 35 16 35H32C33.1046 35 34 35.8954 34 37V42H14V37Z"
        fill="currentColor"
        opacity="0.25"
      />

      <path
        d="M17 42H31"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PaperclipIcon({
  className = 'w-7 h-7',
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M21.44 11.05L12.25 20.24C9.91 22.58 6.11 22.58 3.77 20.24C1.43 17.9 1.43 14.1 3.77 11.76L13.25 2.28C14.92.61 17.63.61 19.3 2.28C20.97 3.95 20.97 6.66 19.3 8.33L9.81 17.82C8.98 18.65 7.63 18.65 6.8 17.82C5.97 16.99 5.97 15.64 6.8 14.81L15.6 6.01"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HeadsetIcon({
  className = 'w-7 h-7',
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M4 14V12C4 7.58 7.58 4 12 4C16.42 4 20 7.58 20 12V14"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <path
        d="M4 13H6C7.1 13 8 13.9 8 15V18C8 19.1 7.1 20 6 20H4V13Z"
        strokeWidth="2"
      />

      <path
        d="M20 13H18C16.9 13 16 13.9 16 15V18C16 19.1 16.9 20 18 20H20V13Z"
        strokeWidth="2"
      />

      <path
        d="M20 19C20 20.1 19.1 21 18 21H15"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SendIcon({
  className = 'w-5 h-5',
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M22 2L11 13"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M22 2L15 22L11 13L2 9L22 2Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SparklesIcon({
  className = 'w-5 h-5',
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 3L13.5 8.5L19 10L13.5 11.5L12 17L10.5 11.5L5 10L10.5 8.5L12 3Z"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      <path
        d="M19 16L19.7 18.3L22 19L19.7 19.7L19 22L18.3 19.7L16 19L18.3 18.3L19 16Z"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function FloatingAIChat({
  profile,
}: FloatingAIChatProps) {
  const [isOpen, setIsOpen] =
    useState(false);

  const [messages, setMessages] =
    useState<Message[]>([]);

  const [input, setInput] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  const [uploading, setUploading] =
    useState(false);

  const [attachments, setAttachments] =
    useState<Attachment[]>([]);

  const [showMenu, setShowMenu] =
    useState(false);

  const [showSupport, setShowSupport] =
    useState(false);

  const [showHistory, setShowHistory] =
    useState(false);

  const [showClearConfirm, setShowClearConfirm] =
    useState(false);

  const [isDragging, setIsDragging] =
    useState(false);

  const [conversationId, setConversationId] =
    useState('');

  const [supportMessage, setSupportMessage] =
    useState('');

  const [supportSubmitted, setSupportSubmitted] =
    useState(false);

  const [feedbackAnimation, setFeedbackAnimation] =
    useState<{
      messageId: string;
      type: 'up' | 'down';
    } | null>(null);

  const messagesEndRef =
    useRef<HTMLDivElement>(null);

  const inputRef =
    useRef<HTMLInputElement>(null);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  /* =========================================================
     CONVERSATION ID
  ========================================================= */

  const createConversationId = useCallback(() => {
    return `chat_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 9)}`;
  }, []);

  /* =========================================================
     SESSION
  ========================================================= */

  const getStoredSession = () => {
    const storedSession =
      localStorage.getItem(
        'taaphire_session'
      );

    if (!storedSession) {
      throw new Error(
        'Your session has expired. Please log in again.'
      );
    }

    return storedSession;
  };

  /* =========================================================
     FEEDBACK SOUND
  ========================================================= */

  const playFeedbackSound = (
    feedback: 'up' | 'down'
  ) => {
    try {
      const AudioContextClass =
        window.AudioContext ??
        (
          window as unknown as {
            webkitAudioContext?: typeof AudioContext;
          }
        ).webkitAudioContext;

      if (!AudioContextClass) return;

      const context =
        new AudioContextClass();

      const oscillator =
        context.createOscillator();

      const gain =
        context.createGain();

      oscillator.type = 'sine';

      oscillator.frequency.value =
        feedback === 'up'
          ? 880
          : 220;

      gain.gain.setValueAtTime(
        0.0001,
        context.currentTime
      );

      gain.gain.exponentialRampToValueAtTime(
        0.04,
        context.currentTime + 0.01
      );

      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        context.currentTime + 0.12
      );

      oscillator.connect(gain);

      gain.connect(context.destination);

      oscillator.start();

      oscillator.stop(
        context.currentTime + 0.12
      );

      oscillator.onended = () => {
        void context.close();
      };
    } catch {
      // Audio is optional.
    }
  };

  /* =========================================================
     SCROLL
  ========================================================= */

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages, loading]);

  /* =========================================================
     LOAD SAVED CONVERSATION
  ========================================================= */

  useEffect(() => {
    try {
      const saved =
        localStorage.getItem(
          'taaphire_ai_conversation'
        );

      if (saved) {
        const parsed =
          JSON.parse(saved);

        if (
          parsed?.messages?.length
        ) {
          setConversationId(
            parsed.id ||
              createConversationId()
          );

          setMessages(
            parsed.messages.map(
              (message: any) => ({
                ...message,
                timestamp:
                  new Date(
                    message.timestamp
                  ),
              })
            )
          );

          return;
        }
      }
    } catch (error) {
      console.error(
        'Failed to restore AI conversation:',
        error
      );
    }

    setConversationId(
      createConversationId()
    );
  }, [createConversationId]);

  /* =========================================================
     PERSIST CONVERSATION
  ========================================================= */

  useEffect(() => {
    if (
      !conversationId ||
      messages.length === 0
    ) {
      return;
    }

    try {
      localStorage.setItem(
        'taaphire_ai_conversation',
        JSON.stringify({
          id: conversationId,
          messages,
          updatedAt: new Date(),
        })
      );
    } catch (error) {
      console.error(
        'Failed to save AI conversation:',
        error
      );
    }
  }, [conversationId, messages]);

  /* =========================================================
     AUTO FOCUS
  ========================================================= */

  useEffect(() => {
    if (!isOpen) return;

    const timer =
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 250);

    return () =>
      window.clearTimeout(timer);
  }, [isOpen]);

  /* =========================================================
     FIRST GREETING
  ========================================================= */

  useEffect(() => {
    if (
      !isOpen ||
      messages.length > 0
    ) {
      return;
    }

    const firstName =
      profile?.fullName?.split(
        ' '
      )[0] || 'there';

    setMessages([
      {
        id: `msg_${Date.now()}`,
        role: 'ai',
        text: `Hi ${firstName}! 👋

I'm your **TaapHire AI Career Assistant**.

I can help you:

• Improve your TaapHire profile
• Analyze your CV
• Identify skill gaps
• Find suitable remote opportunities
• Prepare for interviews
• Write cover letters
• Build a career plan
• Connect you with TaapHire Support

What would you like to work on today?`,
        timestamp: new Date(),
      },
    ]);
  }, [
    isOpen,
    messages.length,
    profile,
  ]);

  /* =========================================================
     ADD MESSAGE
  ========================================================= */

  const addMessage = useCallback(
    (
      role: Message['role'],
      text: string,
      extra: Partial<Message> = {}
    ) => {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_${Date.now()}_${Math.random()
            .toString(36)
            .substring(2, 7)}`,
          role,
          text,
          timestamp: new Date(),
          ...extra,
        },
      ]);
    },
    []
  );

  /* =========================================================
     RESTART CHAT
  ========================================================= */

  const restartChat = () => {
    const newId =
      createConversationId();

    setConversationId(newId);

    setMessages([]);

    setAttachments([]);

    setInput('');

    setShowMenu(false);

    setShowClearConfirm(false);

    setShowHistory(false);

    try {
      localStorage.removeItem(
        'taaphire_ai_conversation'
      );
    } catch {
      // Ignore localStorage errors.
    }

    window.setTimeout(() => {
      const firstName =
        profile?.fullName?.split(
          ' '
        )[0] || 'there';

      setMessages([
        {
          id: `msg_${Date.now()}`,
          role: 'ai',
          text: `New conversation started. ✨

Welcome back, ${firstName}.

I'm ready to help you move your career forward.

What would you like to work on?`,
          timestamp: new Date(),
        },
      ]);
    }, 100);
  };

  /* =========================================================
     FILE VALIDATION
  ========================================================= */

  const validateFile = (
    file: File
  ) => {
    if (
      file.size >
      MAX_FILE_SIZE
    ) {
      return 'File is too large. Maximum size is 10MB.';
    }

    const extension =
      file.name
        .split('.')
        .pop()
        ?.toLowerCase();

    const allowedExtensions = [
      'pdf',
      'doc',
      'docx',
      'txt',
    ];

    if (
      !ALLOWED_FILE_TYPES.includes(
        file.type
      ) &&
      !(
        extension &&
        allowedExtensions.includes(
          extension
        )
      )
    ) {
      return 'Please upload a PDF, DOC, DOCX, or TXT file.';
    }

    return null;
  };

  /* =========================================================
     UPLOAD FILE
  ========================================================= */

  const uploadFile = async (
    file: File
  ) => {
    const validationError =
      validateFile(file);

    if (validationError) {
      addMessage(
        'system',
        `⚠️ ${validationError}`
      );

      return;
    }

    const attachment: Attachment = {
      id: `file_${Date.now()}_${Math.random()
        .toString(36)
        .substring(2, 7)}`,
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'uploading',
    };

    setAttachments((prev) => [
      ...prev,
      attachment,
    ]);

    setUploading(true);

    try {
      const formData =
        new FormData();

      formData.append(
        'file',
        file
      );

      formData.append(
        'email',
        profile?.email || ''
      );

      formData.append(
        'conversationId',
        conversationId
      );

      const storedSession =
        getStoredSession();

      const response =
        await fetch(
          '/api/ai/chat/upload',
          {
            method: 'POST',

            headers: {
              Authorization: `Bearer ${storedSession}`,
            },

            body: formData,
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            'Upload failed'
        );
      }

      const extractedText =
        data?.text ||
        data?.extractedText ||
        undefined;

      setAttachments(
        (prev) =>
          prev.map((item) =>
            item.id ===
            attachment.id
              ? {
                  ...item,
                  status:
                    'ready',
                  url:
                    data?.url,
                  text:
                    extractedText,
                }
              : item
          )
      );

      addMessage(
        'system',
        `📎 **${file.name}** uploaded successfully.

You can now ask me to analyze it, extract your skills, improve your CV, identify gaps, or tailor it for a specific job.`
      );
    } catch (error) {
      console.error(
        'File upload error:',
        error
      );

      setAttachments(
        (prev) =>
          prev.map((item) =>
            item.id ===
            attachment.id
              ? {
                  ...item,
                  status:
                    'error',
                }
              : item
          )
      );

      addMessage(
        'system',
        `⚠️ I couldn't upload **${file.name}**. Please try again.`
      );
    } finally {
      setUploading(false);
    }
  };

  /* =========================================================
     FILE PICKER
  ========================================================= */

  const handleFileSelect = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(
      event.target.files || []
    );

    files.forEach(
      uploadFile
    );

    event.target.value = '';
  };

  /* =========================================================
     DRAG / DROP
  ========================================================= */

  const handleDragOver = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();

    setIsDragging(true);
  };

  const handleDragLeave = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();

    setIsDragging(false);
  };

  const handleDrop = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();

    setIsDragging(false);

    const files = Array.from(
      event.dataTransfer.files
    );

    files.forEach(
      uploadFile
    );
  };

  /* =========================================================
     REMOVE ATTACHMENT
  ========================================================= */

  const removeAttachment = (
    id: string
  ) => {
    setAttachments(
      (prev) =>
        prev.filter(
          (file) =>
            file.id !== id
        )
    );
  };

  /* =========================================================
     SEND MESSAGE
  ========================================================= */

  const handleSend = async (
    overrideMessage?: string,
    options: {
      addUserMessage?: boolean;
    } = {}
  ) => {
    const {
      addUserMessage = true,
    } = options;

    const userMessage =
      overrideMessage ||
      input.trim();

    if (
      !userMessage ||
      loading
    ) {
      return;
    }

    const readyAttachments =
      attachments.filter(
        (file) =>
          file.status ===
          'ready'
      );

    const conversationHistory =
      messages
        .filter(
          (message) =>
            message.role ===
              'user' ||
            message.role ===
              'ai'
        )
        .slice(-12)
        .map(
          (message) => ({
            role:
              message.role,
            content:
              message.text,
          })
        );

    if (addUserMessage) {
      addMessage(
        'user',
        userMessage,
        readyAttachments.length
          ? {
              attachments:
                readyAttachments,
            }
          : {}
      );
    }

    setInput('');

    setLoading(true);

    try {
      const storedSession =
        getStoredSession();

      const response =
        await fetch(
          '/api/ai/chat',
          {
            method: 'POST',

            headers: {
              'Content-Type':
                'application/json',

              Authorization: `Bearer ${storedSession}`,
            },

            body: JSON.stringify({
              message:
                userMessage,

              conversationId,

              context: {
                profile,

                conversationHistory,

                attachments:
                  readyAttachments,

                currentPage:
                  window.location
                    .pathname,
              },
            }),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            'AI request failed'
        );
      }

      addMessage(
        'ai',
        data.response ||
          'I was unable to generate a response. Please try again.'
      );
    } catch (error) {
      console.error(
        'AI chat error:',
        error
      );

      const errorMessage =
        error instanceof Error
          ? error.message
          : '';

      addMessage(
        'ai',
        errorMessage.includes(
          'session has expired'
        )
          ? `Your TaapHire session has expired.

Please log in again and then continue chatting with me.`
          : `I'm having trouble connecting right now.

You can:
• Try sending your message again
• Restart the conversation
• Contact TaapHire Support if the issue continues.`,
        {
          error: true,
        }
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     QUICK ACTIONS
  ========================================================= */

  const handleQuickAction = (
    action: string
  ) => {
    const actionMessages: Record<
      string,
      string
    > = {
      analyze_cv:
        'Analyze my CV and tell me what I should improve for remote jobs.',

      skill_gaps:
        'Analyze my current skills and identify the most important skill gaps I should close to become more competitive.',

      improve_profile:
        'Analyze my TaapHire profile and give me a prioritized plan to improve it.',

      find_jobs:
        'Help me identify the types of remote jobs I am most competitive for based on my profile.',

      interview_prep:
        'Help me prepare for a remote job interview based on my skills and experience.',

      cover_letter:
        'Help me create a strong, ATS-friendly cover letter for a remote job.',
    };

    const message =
      actionMessages[action];

    if (message) {
      handleSend(message);
    }
  };

  /* =========================================================
     COPY
  ========================================================= */

  const copyMessage = async (
    text: string
  ) => {
    try {
      await navigator.clipboard.writeText(
        text
      );
    } catch (error) {
      console.error(
        'Copy failed:',
        error
      );
    }
  };

  /* =========================================================
     REGENERATE
  ========================================================= */

  const regenerateResponse = async (
    messageIndex: number
  ) => {
    if (loading) return;

    const previousUserEntry =
      [...messages]
        .slice(0, messageIndex)
        .map(
          (message, index) => ({
            message,
            index,
          })
        )
        .reverse()
        .find(
          ({ message }) =>
            message.role ===
            'user'
        );

    if (!previousUserEntry) {
      return;
    }

    const previousUserMessage =
      previousUserEntry.message
        .text;

    setMessages((prev) =>
      prev.slice(
        0,
        messageIndex
      )
    );

    await handleSend(
      previousUserMessage,
      {
        addUserMessage:
          false,
      }
    );
  };

  /* =========================================================
     FEEDBACK
  ========================================================= */

  const giveFeedback = async (
    messageId: string,
    feedback: 'up' | 'down'
  ) => {
    setMessages((prev) =>
      prev.map(
        (message) =>
          message.id ===
          messageId
            ? {
                ...message,
                feedback,
              }
            : message
      )
    );

    playFeedbackSound(
      feedback
    );

    setFeedbackAnimation({
      messageId,
      type: feedback,
    });

    window.setTimeout(() => {
      setFeedbackAnimation(
        null
      );
    }, 1400);

    try {
      const storedSession =
        getStoredSession();

      const response =
        await fetch(
          '/api/ai/feedback',
          {
            method: 'POST',

            headers: {
              'Content-Type':
                'application/json',

              Authorization: `Bearer ${storedSession}`,
            },

            body: JSON.stringify({
              rating:
                feedback ===
                'up'
                  ? 'POSITIVE'
                  : 'NEGATIVE',

              messageId,

              conversationId,

              category:
                feedback ===
                'down'
                  ? 'NOT_HELPFUL'
                  : undefined,
            }),
          }
        );

      if (!response.ok) {
        console.warn(
          'AI feedback request failed'
        );
      }
    } catch (error) {
      console.error(
        'Failed to submit AI feedback:',
        error
      );
    }
  };

  /* =========================================================
     SUPPORT
  ========================================================= */

  const openSupport = () => {
    setShowMenu(false);

    setSupportSubmitted(
      false
    );

    setShowSupport(true);
  };

  const escalateToSupport =
    async () => {
      if (
        !supportMessage.trim()
      ) {
        return;
      }

      setLoading(true);

      try {
        const storedSession =
          getStoredSession();

        const response =
          await fetch(
            '/api/support/ticket',
            {
              method: 'POST',

              headers: {
                'Content-Type':
                  'application/json',

                Authorization: `Bearer ${storedSession}`,
              },

              body: JSON.stringify({
                message:
                  supportMessage,

                email:
                  profile?.email,

                conversationId,

                category:
                  'AI_ASSISTANT_ESCALATION',

                conversation:
                  messages.slice(
                    -20
                  ),
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data?.error ||
              'Support request failed'
          );
        }

        setSupportSubmitted(
          true
        );

        setSupportMessage('');
      } catch (error) {
        console.error(
          'Support escalation error:',
          error
        );

        addMessage(
          'system',
          '⚠️ I could not create the support request. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

  /* =========================================================
     EXPORT
  ========================================================= */

  const exportConversation =
    () => {
      const text =
        messages
          .map(
            (message) =>
              `${message.role.toUpperCase()} — ${message.timestamp.toLocaleString()}\n${message.text}`
          )
          .join(
            '\n\n----------------------\n\n'
          );

      const blob =
        new Blob([text], {
          type: 'text/plain',
        });

      const url =
        URL.createObjectURL(
          blob
        );

      const anchor =
        document.createElement(
          'a'
        );

      anchor.href = url;

      anchor.download = `taaphire-ai-chat-${new Date()
        .toISOString()
        .slice(
          0,
          10
        )}.txt`;

      document.body.appendChild(
        anchor
      );

      anchor.click();

      document.body.removeChild(
        anchor
      );

      URL.revokeObjectURL(
        url
      );

      setShowMenu(false);
    };

  /* =========================================================
     FILE SIZE
  ========================================================= */

  const formatFileSize = (
    size: number
  ) => {
    if (size < 1024) {
      return `${size} B`;
    }

    if (
      size <
      1024 * 1024
    ) {
      return `${(
        size / 1024
      ).toFixed(1)} KB`;
    }

    return `${(
      size /
      (1024 * 1024)
    ).toFixed(1)} MB`;
  };

  /* =========================================================
     UI
  ========================================================= */

  return (
    <>
      {/* =====================================================
          FLOATING AI AGENT
      ===================================================== */}

      <div className="fixed bottom-6 right-6 z-[100]">
        <AnimatePresence>
          {!isOpen && (
            <>
              {/* POPPING BRAND TEXT */}

              <motion.div
                initial={{
                  opacity: 0,
                  scale: 0.5,
                  x: 20,
                }}
                animate={{
                  opacity: 1,
                  scale: [0.9, 1.08, 1],
                  x: 0,
                }}
                transition={{
                  duration: 0.7,
                  ease: 'easeOut',
                }}
                className="absolute right-[68px] bottom-2 whitespace-nowrap pointer-events-none"
              >
                <motion.div
                  animate={{
                    y: [
                      0,
                      -3,
                      0,
                    ],
                  }}
                  transition={{
                    repeat:
                      Infinity,
                    duration: 2.4,
                    ease: 'easeInOut',
                  }}
                  className="relative"
                >
                  <div className="absolute inset-0 blur-lg bg-[#0D9488]/30 rounded-full" />

                  <div className="relative bg-white dark:bg-gray-900 border border-[#0D9488]/30 dark:border-[#0D9488]/50 rounded-full px-4 py-2 shadow-xl">
                    <div className="flex items-center gap-2">
                      <motion.span
                        animate={{
                          rotate: [
                            0,
                            -8,
                            8,
                            0,
                          ],
                          scale: [
                            1,
                            1.1,
                            1,
                          ],
                        }}
                        transition={{
                          repeat:
                            Infinity,
                          duration: 2.5,
                          ease: 'easeInOut',
                        }}
                        className="text-[#0D9488]"
                      >
                        <RobotIcon className="w-5 h-5" />
                      </motion.span>

                      <span className="font-extrabold text-sm tracking-tight bg-gradient-to-r from-[#0D9488] via-[#14B8A6] to-[#0F766E] bg-clip-text text-transparent">
                        TaapHire AI
                      </span>

                      <motion.span
                        animate={{
                          opacity: [
                            0.3,
                            1,
                            0.3,
                          ],
                          scale: [
                            0.8,
                            1.2,
                            0.8,
                          ],
                        }}
                        transition={{
                          repeat:
                            Infinity,
                          duration: 1.6,
                        }}
                        className="text-[#0D9488]"
                      >
                        <SparklesIcon className="w-4 h-4" />
                      </motion.span>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* GLOWING RINGS */}

        <motion.div
          animate={{
            scale: [
              1,
              1.18,
              1,
            ],
            opacity: [
              0.45,
              0,
              0.45,
            ],
          }}
          transition={{
            repeat: Infinity,
            duration: 2.4,
            ease: 'easeOut',
          }}
          className="absolute inset-[-7px] rounded-full border-2 border-[#14B8A6]/60 pointer-events-none"
        />

        <motion.div
          animate={{
            scale: [
              1,
              1.3,
              1,
            ],
            opacity: [
              0.2,
              0,
              0.2,
            ],
          }}
          transition={{
            repeat: Infinity,
            duration: 2.4,
            delay: 0.6,
            ease: 'easeOut',
          }}
          className="absolute inset-[-12px] rounded-full border border-[#0D9488]/40 pointer-events-none"
        />

        {/* MAIN BUTTON */}

        <motion.button
          onClick={() =>
            setIsOpen(
              (prev) => !prev
            )
          }
          whileHover={{
            scale: 1.08,
          }}
          whileTap={{
            scale: 0.94,
          }}
          animate={
            !isOpen
              ? {
                  y: [
                    0,
                    -3,
                    0,
                  ],
                }
              : undefined
          }
          transition={{
            y: {
              repeat:
                Infinity,
              duration: 2.2,
              ease: 'easeInOut',
            },
          }}
          className="relative w-[68px] h-[68px] rounded-full bg-gradient-to-br from-[#14B8A6] via-[#0D9488] to-[#0F766E] text-white shadow-[0_10px_35px_rgba(13,148,136,0.45)] flex items-center justify-center overflow-hidden group"
          aria-label={
            isOpen
              ? 'Close TaapHire AI'
              : 'Open TaapHire AI'
          }
        >
          {/* SCANNING LIGHT */}

          {!isOpen && (
            <motion.div
              animate={{
                y: [
                  -50,
                  80,
                ],
              }}
              transition={{
                repeat:
                  Infinity,
                duration: 2,
                ease: 'linear',
              }}
              className="absolute inset-x-0 h-8 bg-white/20 blur-md"
            />
          )}

          {/* ROBOT */}

          <motion.div
            animate={
              !isOpen
                ? {
                    rotate: [
                      0,
                      -4,
                      4,
                      0,
                    ],
                  }
                : {
                    rotate: 0,
                  }
            }
            transition={{
              repeat: isOpen
                ? 0
                : Infinity,
              duration: 2.8,
            }}
            className="relative z-10"
          >
            {isOpen ? (
              <svg
                className="w-7 h-7"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <RobotIcon className="w-9 h-9" />
            )}
          </motion.div>

          {/* ONLINE DOT */}

          {!isOpen && (
            <motion.span
              animate={{
                scale: [
                  1,
                  1.25,
                  1,
                ],
              }}
              transition={{
                repeat:
                  Infinity,
                duration: 1.4,
              }}
              className="absolute top-1 right-1 w-4 h-4 bg-green-400 border-[3px] border-[#0D9488] rounded-full shadow-[0_0_12px_rgba(74,222,128,0.9)] z-20"
            />
          )}
        </motion.button>
      </div>

      {/* =====================================================
          CHAT WINDOW
      ===================================================== */}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{
              opacity: 0,
              y: 25,
              scale: 0.94,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 25,
              scale: 0.94,
            }}
            transition={{
              duration: 0.25,
              ease: 'easeOut',
            }}
            className="fixed bottom-24 right-4 sm:right-6 z-[100] w-[calc(100vw-2rem)] sm:w-[440px] h-[min(730px,calc(100vh-7rem))] bg-white dark:bg-[#111827] rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col overflow-visible"
          >
            {/* =================================================
                HEADER
            ================================================= */}

            <div className="relative overflow-visible z-50 bg-gradient-to-r from-[#0D9488] via-[#0F766E] to-[#115E59] p-4 text-white">
              {/* Animated background */}
              <div className="absolute inset-0 overflow-hidden rounded-t-2xl pointer-events-none">
                <motion.div
                  animate={{
                    x: ['-100%', '200%'],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 5,
                    ease: 'linear',
                  }}
                  className="absolute top-0 bottom-0 w-24 bg-white/10 blur-xl -skew-x-12"
                />
              </div>
              {/* <motion.div
                animate={{
                  x: [
                    '-100%',
                    '200%',
                  ],
                }}
                transition={{
                  repeat:
                    Infinity,
                  duration: 5,
                  ease: 'linear',
                }}
                className="absolute top-0 bottom-0 w-24 bg-white/10 blur-xl -skew-x-12"
              /> */}

              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* Robot avatar */}

                  <motion.div
                    animate={{
                      boxShadow: [
                        '0 0 0px rgba(255,255,255,0.2)',
                        '0 0 18px rgba(255,255,255,0.45)',
                        '0 0 0px rgba(255,255,255,0.2)',
                      ],
                    }}
                    transition={{
                      repeat:
                        Infinity,
                      duration: 2,
                    }}
                    className="w-11 h-11 bg-white/15 border border-white/25 rounded-xl flex items-center justify-center backdrop-blur-sm"
                  >
                    <RobotIcon className="w-7 h-7" />
                  </motion.div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold tracking-tight">
                        TaapHire AI
                      </h3>

                      <motion.span
                        animate={{
                          rotate: [
                            0,
                            15,
                            -15,
                            0,
                          ],
                          scale: [
                            1,
                            1.15,
                            1,
                          ],
                        }}
                        transition={{
                          repeat:
                            Infinity,
                          duration: 2,
                        }}
                      >
                        <SparklesIcon className="w-4 h-4" />
                      </motion.span>
                    </div>

                    <p className="text-xs text-white/80 flex items-center gap-1.5">
                      <motion.span
                        animate={{
                          scale: [
                            1,
                            1.3,
                            1,
                          ],
                        }}
                        transition={{
                          repeat:
                            Infinity,
                          duration: 1.4,
                        }}
                        className="w-2 h-2 bg-green-400 rounded-full shadow-[0_0_8px_rgba(74,222,128,0.9)]"
                      />

                      Career Assistant
                      • Online
                    </p>
                  </div>
                </div>

                {/* MENU */}

                <div className="relative z-[150]">
  <button
    type="button"
    onClick={() => setShowMenu((prev) => !prev)}
    aria-label="Chat options"
    aria-expanded={showMenu}
    className="
      flex h-10 w-10 items-center justify-center
      rounded-xl
      text-white/90
      transition-all duration-200
      hover:bg-white/15
      hover:text-white
      active:scale-95
      focus:outline-none
      focus:ring-2
      focus:ring-white/40
    "
  >
    <MoreVertical className="h-6 w-6" strokeWidth={2.2} />
  </button>

  <AnimatePresence>
    {showMenu && (
      <motion.div
        initial={{
          opacity: 0,
          scale: 0.92,
          y: -6,
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        exit={{
          opacity: 0,
          scale: 0.92,
          y: -6,
        }}
        transition={{
          duration: 0.16,
          ease: 'easeOut',
        }}
        className="
          absolute
          right-0
          top-[calc(100%+8px)]
          z-[9999]
          w-64
          overflow-hidden
          rounded-2xl
          border
          border-gray-200
          bg-white
          shadow-2xl
          ring-1
          ring-black/5
          dark:border-gray-700
          dark:bg-gray-900
        "
      >
        {/* Menu header */}
        {/* <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D9488]/10">
              <Bot
                className="h-5 w-5 text-[#0D9488]"
                strokeWidth={2}
              />
            </div>

            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                TaapHire AI
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Career Assistant
              </p>
            </div>
          </div>
        </div> */}

        {/* New Chat */}
        <button
                type="button"
                onClick={() => {
                  restartChat();
                  setShowMenu(false);
                }}
                className="
                  group
                  flex w-full items-center gap-3
                  px-4 py-3
                  text-left
                  transition-colors
                  hover:bg-gray-50
                  dark:hover:bg-gray-800
                "
              >
                <span
                  className="
                    flex h-10 w-10 shrink-0 items-center justify-center
                    rounded-xl
                    bg-[#0D9488]/10
                    text-[#0D9488]
                    transition-colors
                    group-hover:bg-[#0D9488]/20
                  "
                >
                  <MessageSquarePlus
                    className="h-5 w-5"
                    strokeWidth={2}
                  />
                </span>

                <span className="flex-1">
                  <span className="block text-sm font-semibold text-gray-800 dark:text-gray-100">
                    New Chat
                  </span>
                  <span className="block text-[11px] text-gray-500 dark:text-gray-400">
                    Start a fresh conversation
                  </span>
                </span>
              </button>

              {/* Chat History */}
              <button
                type="button"
                onClick={() => {
                  setShowHistory(true);
                  setShowMenu(false);
                }}
                className="
                  group
                  flex w-full items-center gap-3
                  px-4 py-3
                  text-left
                  transition-colors
                  hover:bg-gray-50
                  dark:hover:bg-gray-800
                "
              >
                <span
                  className="
                    flex h-10 w-10 shrink-0 items-center justify-center
                    rounded-xl
                    bg-blue-50
                    text-blue-600
                    dark:bg-blue-900/20
                    dark:text-blue-400
                  "
                >
                  <History
                    className="h-5 w-5"
                    strokeWidth={2}
                  />
                </span>

                <span className="flex-1">
                  <span className="block text-sm font-semibold text-gray-800 dark:text-gray-100">
                    Chat History
                  </span>
                  <span className="block text-[11px] text-gray-500 dark:text-gray-400">
                    View previous conversations
                  </span>
                </span>
              </button>

              {/* Export */}
              <button
                type="button"
                onClick={() => {
                  exportConversation();
                  setShowMenu(false);
                }}
                className="
                  group
                  flex w-full items-center gap-3
                  px-4 py-3
                  text-left
                  transition-colors
                  hover:bg-gray-50
                  dark:hover:bg-gray-800
                "
              >
                <span
                  className="
                    flex h-10 w-10 shrink-0 items-center justify-center
                    rounded-xl
                    bg-purple-50
                    text-purple-600
                    dark:bg-purple-900/20
                    dark:text-purple-400
                  "
                >
                  <Download
                    className="h-5 w-5"
                    strokeWidth={2}
                  />
                </span>

                <span className="flex-1">
                  <span className="block text-sm font-semibold text-gray-800 dark:text-gray-100">
                    Export Conversation
                  </span>
                  <span className="block text-[11px] text-gray-500 dark:text-gray-400">
                    Save this chat as a text file
                  </span>
                </span>
              </button>

              {/* Divider */}
              <div className="mx-4 border-t border-gray-100 dark:border-gray-800" />

              {/* Support */}
              <button
                type="button"
                onClick={() => {
                  openSupport();
                  setShowMenu(false);
                }}
                className="
                  group
                  flex w-full items-center gap-3
                  px-4 py-3
                  text-left
                  transition-colors
                  hover:bg-teal-50
                  dark:hover:bg-teal-900/10
                "
              >
                <span
                  className="
                    flex h-10 w-10 shrink-0 items-center justify-center
                    rounded-xl
                    bg-[#0D9488]/10
                    text-[#0D9488]
                    transition-all
                    group-hover:bg-[#0D9488]/20
                    group-hover:scale-105
                  "
                >
                  <Headphones
                    className="h-5 w-5"
                    strokeWidth={2}
                  />
                </span>

                <span className="flex-1">
                  <span className="block text-sm font-semibold text-gray-800 dark:text-gray-100">
                    Contact Support
                  </span>
                  <span className="block text-[11px] text-gray-500 dark:text-gray-400">
                    Talk to TaapHire Support
                  </span>
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
              </div>
            </div>

            {/* =================================================
                MESSAGES
            ================================================= */}

            <div
              onDragOver={
                handleDragOver
              }
              onDragLeave={
                handleDragLeave
              }
              onDrop={
                handleDrop
              }
              className={`relative flex-1 overflow-y-auto p-4 space-y-4 min-h-0 ${
                isDragging
                  ? 'bg-[#0D9488]/5 ring-2 ring-inset ring-[#0D9488]'
                  : ''
              }`}
            >
              {/* DROP OVERLAY */}

              <AnimatePresence>
                {isDragging && (
                  <motion.div
                    initial={{
                      opacity: 0,
                    }}
                    animate={{
                      opacity: 1,
                    }}
                    exit={{
                      opacity: 0,
                    }}
                    className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center bg-[#0D9488]/5 backdrop-blur-[2px]"
                  >
                    <motion.div
                      animate={{
                        scale: [
                          0.95,
                          1.05,
                          0.95,
                        ],
                      }}
                      transition={{
                        repeat:
                          Infinity,
                        duration: 1.3,
                      }}
                      className="bg-[#0D9488] text-white px-6 py-5 rounded-2xl shadow-xl flex flex-col items-center gap-2"
                    >
                      <PaperclipIcon className="w-9 h-9" />

                      <span className="font-semibold">
                        Drop your CV
                        or document
                      </span>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {messages.map(
                (
                  message,
                  index
                ) => (
                  <motion.div
                    key={
                      message.id
                    }
                    initial={{
                      opacity: 0,
                      y: 8,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    className={`flex ${
                      message.role ===
                      'user'
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[90%] ${
                        message.role ===
                        'system'
                          ? 'w-full'
                          : ''
                      }`}
                    >
                      <div
                        className={`p-3 rounded-2xl text-sm ${
                          message.role ===
                          'user'
                            ? 'bg-[#0D9488] text-white rounded-br-none'
                            : message.role ===
                              'system'
                            ? 'bg-yellow-50 dark:bg-yellow-950/20 text-yellow-800 dark:text-yellow-200 border border-yellow-200 dark:border-yellow-900'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-none'
                        }`}
                      >
                        {message.role ===
                        'ai' ? (
                          <div className="ai-markdown">
                            <ReactMarkdown
                              remarkPlugins={[
                                remarkGfm,
                              ]}
                              components={{
                                h1: ({
                                  children,
                                }) => (
                                  <h1 className="text-base font-bold text-gray-900 dark:text-white mb-3 mt-1">
                                    {
                                      children
                                    }
                                  </h1>
                                ),

                                h2: ({
                                  children,
                                }) => (
                                  <h2 className="text-[15px] font-bold text-gray-900 dark:text-white mb-2 mt-4 first:mt-0">
                                    {
                                      children
                                    }
                                  </h2>
                                ),

                                h3: ({
                                  children,
                                }) => (
                                  <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2 mt-4 first:mt-0">
                                    {
                                      children
                                    }
                                  </h3>
                                ),

                                p: ({
                                  children,
                                }) => (
                                  <p className="text-sm leading-6 mb-3 last:mb-0">
                                    {
                                      children
                                    }
                                  </p>
                                ),

                                ul: ({
                                  children,
                                }) => (
                                  <ul className="list-disc pl-5 space-y-1.5 mb-3">
                                    {
                                      children
                                    }
                                  </ul>
                                ),

                                ol: ({
                                  children,
                                }) => (
                                  <ol className="list-decimal pl-5 space-y-2 mb-3">
                                    {
                                      children
                                    }
                                  </ol>
                                ),

                                li: ({
                                  children,
                                }) => (
                                  <li className="leading-5">
                                    {
                                      children
                                    }
                                  </li>
                                ),

                                strong: ({
                                  children,
                                }) => (
                                  <strong className="font-semibold text-gray-900 dark:text-white">
                                    {
                                      children
                                    }
                                  </strong>
                                ),

                                em: ({
                                  children,
                                }) => (
                                  <em className="italic">
                                    {
                                      children
                                    }
                                  </em>
                                ),

                                blockquote:
                                  ({
                                    children,
                                  }) => (
                                    <blockquote className="border-l-4 border-[#0D9488] pl-3 my-3 text-gray-600 dark:text-gray-300 italic">
                                      {
                                        children
                                      }
                                    </blockquote>
                                  ),

                                code: ({
                                  children,
                                }) => (
                                  <code className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-[12px] font-mono">
                                    {
                                      children
                                    }
                                  </code>
                                ),

                                hr: () => (
                                  <hr className="my-4 border-gray-200 dark:border-gray-700" />
                                ),
                              }}
                            >
                              {
                                message.text
                              }
                            </ReactMarkdown>
                          </div>
                        ) : (
                          <p className="whitespace-pre-line text-sm leading-6">
                            {
                              message.text
                            }
                          </p>
                        )}

                        {/* ATTACHMENTS INSIDE MESSAGE */}

                        {message.attachments?.map(
                          (
                            file
                          ) => (
                            <div
                              key={
                                file.id
                              }
                              className="mt-2 p-2.5 bg-black/5 dark:bg-white/5 rounded-lg flex items-center gap-2"
                            >
                              <PaperclipIcon className="w-4 h-4 shrink-0" />

                              <span className="truncate text-xs">
                                {
                                  file.name
                                }
                              </span>
                            </div>
                          )
                        )}

                        <span className="text-[10px] opacity-60 mt-1 block">
                          {message.timestamp.toLocaleTimeString(
                            [],
                            {
                              hour: '2-digit',
                              minute:
                                '2-digit',
                            }
                          )}
                        </span>
                      </div>

                      {/* AI ACTIONS */}

                      {message.role ===
                        'ai' &&
                        !message.error && (
                          <div className="relative flex items-center gap-1 mt-1 ml-2">
                            <button
                              onClick={() =>
                                copyMessage(
                                  message.text
                                )
                              }
                              className="text-[11px] text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 px-1.5 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
                              title="Copy response"
                            >
                              Copy
                            </button>

                            <button
                              onClick={() =>
                                giveFeedback(
                                  message.id,
                                  'up'
                                )
                              }
                              className={`text-[13px] px-1.5 py-1 rounded transition ${
                                message.feedback ===
                                'up'
                                  ? 'text-green-600 bg-green-50 dark:bg-green-950/30'
                                  : 'text-gray-400 hover:text-green-600 hover:bg-gray-100 dark:hover:bg-gray-800'
                              }`}
                              title="Helpful"
                            >
                              👍
                            </button>

                            <button
                              onClick={() =>
                                giveFeedback(
                                  message.id,
                                  'down'
                                )
                              }
                              className={`text-[13px] px-1.5 py-1 rounded transition ${
                                message.feedback ===
                                'down'
                                  ? 'text-red-600 bg-red-50 dark:bg-red-950/30'
                                  : 'text-gray-400 hover:text-red-600 hover:bg-gray-100 dark:hover:bg-gray-800'
                              }`}
                              title="Not helpful"
                            >
                              👎
                            </button>

                            {index ===
                              messages.length -
                                1 && (
                              <button
                                onClick={() =>
                                  regenerateResponse(
                                    index
                                  )
                                }
                                disabled={
                                  loading
                                }
                                className="text-[11px] text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 px-1.5 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40"
                              >
                                ↻ Regenerate
                              </button>
                            )}

                            {/* FEEDBACK POP */}

                            <AnimatePresence>
                              {feedbackAnimation?.messageId ===
                                message.id && (
                                <motion.span
                                  initial={{
                                    opacity: 0,
                                    scale: 0.5,
                                    y: 5,
                                  }}
                                  animate={{
                                    opacity: 1,
                                    scale: [
                                      0.8,
                                      1.15,
                                      1,
                                    ],
                                    y: 0,
                                  }}
                                  exit={{
                                    opacity: 0,
                                    scale: 0.8,
                                    y: -5,
                                  }}
                                  transition={{
                                    duration:
                                      0.35,
                                  }}
                                  className={`ml-1 text-[10px] font-semibold ${
                                    feedbackAnimation.type ===
                                    'up'
                                      ? 'text-green-600'
                                      : 'text-red-500'
                                  }`}
                                >
                                  {feedbackAnimation.type ===
                                  'up'
                                    ? '✓ Helpful'
                                    : '✓ We’ll improve'}
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </div>
                        )}

                      {message.error && (
                        <button
                          onClick={() =>
                            regenerateResponse(
                              index
                            )
                          }
                          className="text-xs text-[#0D9488] mt-1 ml-2"
                        >
                          ↻ Try again
                        </button>
                      )}
                    </div>
                  </motion.div>
                )
              )}

              {/* AI LOADING */}

              {loading && (
                <motion.div
                  initial={{
                    opacity: 0,
                    y: 5,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="flex justify-start"
                >
                  <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-2xl rounded-bl-none">
                    <div className="flex items-center gap-2">
                      <motion.div
                        animate={{
                          rotate: [
                            0,
                            360,
                          ],
                        }}
                        transition={{
                          repeat:
                            Infinity,
                          duration: 2,
                          ease: 'linear',
                        }}
                        className="text-[#0D9488]"
                      >
                        <SparklesIcon className="w-4 h-4" />
                      </motion.div>

                      <div className="flex gap-1">
                        <motion.span
                          animate={{
                            y: [
                              0,
                              -4,
                              0,
                            ],
                          }}
                          transition={{
                            repeat:
                              Infinity,
                            duration: 0.8,
                          }}
                          className="w-2 h-2 bg-gray-400 rounded-full"
                        />

                        <motion.span
                          animate={{
                            y: [
                              0,
                              -4,
                              0,
                            ],
                          }}
                          transition={{
                            repeat:
                              Infinity,
                            duration: 0.8,
                            delay: 0.15,
                          }}
                          className="w-2 h-2 bg-gray-400 rounded-full"
                        />

                        <motion.span
                          animate={{
                            y: [
                              0,
                              -4,
                              0,
                            ],
                          }}
                          transition={{
                            repeat:
                              Infinity,
                            duration: 0.8,
                            delay: 0.3,
                          }}
                          className="w-2 h-2 bg-gray-400 rounded-full"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              <div
                ref={
                  messagesEndRef
                }
              />
            </div>

            {/* =================================================
                ATTACHMENTS
            ================================================= */}

            {attachments.length >
              0 && (
              <div className="px-4 py-2.5 border-t border-gray-200 dark:border-gray-800">
                <div className="flex gap-2 overflow-x-auto">
                  {attachments.map(
                    (file) => (
                      <motion.div
                        key={
                          file.id
                        }
                        initial={{
                          opacity: 0,
                          scale: 0.9,
                        }}
                        animate={{
                          opacity: 1,
                          scale: 1,
                        }}
                        className="min-w-[180px] max-w-[210px] flex items-center gap-2 bg-gray-50 dark:bg-gray-900 rounded-xl p-2.5 border border-gray-200 dark:border-gray-700"
                      >
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            file.status ===
                            'ready'
                              ? 'bg-[#0D9488]/10 text-[#0D9488]'
                              : file.status ===
                                'error'
                              ? 'bg-red-50 text-red-500'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                          }`}
                        >
                          {file.status ===
                          'uploading' ? (
                            <motion.span
                              animate={{
                                rotate:
                                  360,
                              }}
                              transition={{
                                repeat:
                                  Infinity,
                                duration: 1,
                                ease: 'linear',
                              }}
                            >
                              ⟳
                            </motion.span>
                          ) : file.status ===
                            'error' ? (
                            '⚠️'
                          ) : (
                            <PaperclipIcon className="w-5 h-5" />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs truncate font-medium">
                            {
                              file.name
                            }
                          </p>

                          <p className="text-[10px] text-gray-400">
                            {formatFileSize(
                              file.size
                            )}

                            {file.status ===
                              'ready' &&
                              ' • Ready'}
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            removeAttachment(
                              file.id
                            )
                          }
                          className="w-6 h-6 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 hover:text-red-500"
                          aria-label={`Remove ${file.name}`}
                        >
                          ×
                        </button>
                      </motion.div>
                    )
                  )}
                </div>
              </div>
            )}

            {/* =================================================
                QUICK ACTIONS
            ================================================= */}

            {messages.length <=
              2 &&
              !loading && (
                <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800">
                  <p className="text-xs font-medium text-gray-500 mb-2">
                    ✨ What can I help
                    with?
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {QUICK_ACTIONS.map(
                      (item) => (
                        <button
                          key={
                            item.action
                          }
                          onClick={() =>
                            handleQuickAction(
                              item.action
                            )
                          }
                          className="text-xs bg-white dark:bg-gray-900 hover:bg-[#0D9488]/5 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 px-3 py-2 rounded-full border border-gray-200 dark:border-gray-700 hover:border-[#0D9488]/40 transition"
                        >
                          {
                            item.label
                          }
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

            {/* =================================================
                INPUT
            ================================================= */}

            <div className="p-3 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111827]">
              <div className="flex items-center gap-2">
                {/* LARGE ATTACHMENT BUTTON */}

                <motion.button
                  whileHover={{
                    scale: 1.06,
                  }}
                  whileTap={{
                    scale: 0.94,
                  }}
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                  disabled={
                    loading ||
                    uploading
                  }
                  className="relative shrink-0 w-11 h-11 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-[#0D9488]/10 text-gray-600 dark:text-gray-300 hover:text-[#0D9488] border border-gray-200 dark:border-gray-700 hover:border-[#0D9488]/40 flex items-center justify-center transition group"
                  title="Attach CV or document"
                  aria-label="Attach CV or document"
                >
                  <PaperclipIcon className="w-6 h-6" />

                  {/* little indicator */}

                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#0D9488] rounded-full opacity-0 group-hover:opacity-100 transition" />
                </motion.button>

                <input
                  ref={
                    fileInputRef
                  }
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  multiple
                  onChange={
                    handleFileSelect
                  }
                  className="hidden"
                />

                <input
                  ref={
                    inputRef
                  }
                  type="text"
                  value={input}
                  onChange={(
                    event
                  ) =>
                    setInput(
                      event.target
                        .value
                    )
                  }
                  onKeyDown={(
                    event
                  ) => {
                    if (
                      event.key ===
                        'Enter' &&
                      !event.shiftKey
                    ) {
                      event.preventDefault();

                      handleSend();
                    }
                  }}
                  placeholder="Ask your career assistant..."
                  className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#0B1121] text-sm outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-transparent"
                  disabled={loading}
                />

                {/* SEND */}

                <motion.button
                  whileHover={{
                    scale: 1.06,
                  }}
                  whileTap={{
                    scale: 0.94,
                  }}
                  onClick={() =>
                    handleSend()
                  }
                  disabled={
                    loading ||
                    !input.trim()
                  }
                  className="shrink-0 w-11 h-11 bg-gradient-to-br from-[#14B8A6] to-[#0D9488] hover:from-[#0D9488] hover:to-[#0F766E] disabled:opacity-40 text-white rounded-xl flex items-center justify-center shadow-md"
                  aria-label="Send message"
                >
                  <SendIcon className="w-5 h-5" />
                </motion.button>
              </div>

              {/* SUPPORT + DISCLAIMER */}

              <div className="flex items-center justify-between mt-2.5 px-1">
                {/* LARGE SUPPORT CTA */}

                <motion.button
                  whileHover={{
                    scale: 1.02,
                  }}
                  whileTap={{
                    scale: 0.98,
                  }}
                  onClick={
                    openSupport
                  }
                  className="group flex items-center gap-2 text-[11px] font-medium text-gray-500 hover:text-[#0D9488] transition"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#0D9488]/10 group-hover:bg-[#0D9488]/15 text-[#0D9488] flex items-center justify-center transition">
                    <HeadsetIcon className="w-4.5 h-4.5" />
                  </span>

                  <span>
                    Talk to
                    TaapHire
                    Support
                  </span>
                </motion.button>

                <span className="text-[10px] text-gray-400">
                  AI can make
                  mistakes
                </span>
              </div>
            </div>

            {/* =================================================
                CLEAR CONFIRMATION
            ================================================= */}

            <AnimatePresence>
              {showClearConfirm && (
                <motion.div
                  initial={{
                    opacity: 0,
                  }}
                  animate={{
                    opacity: 1,
                  }}
                  exit={{
                    opacity: 0,
                  }}
                  className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6 z-30"
                >
                  <motion.div
                    initial={{
                      scale: 0.9,
                      opacity: 0,
                    }}
                    animate={{
                      scale: 1,
                      opacity: 1,
                    }}
                    className="bg-white dark:bg-gray-900 rounded-2xl p-5 w-full shadow-xl"
                  >
                    <h3 className="font-bold text-gray-900 dark:text-white">
                      Clear this
                      conversation?
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                      Your current
                      chat will be
                      removed from
                      this browser.
                    </p>

                    <div className="flex gap-2 mt-5">
                      <button
                        onClick={() =>
                          setShowClearConfirm(
                            false
                          )
                        }
                        className="flex-1 py-2.5 rounded-lg bg-gray-100 dark:bg-gray-800"
                      >
                        Cancel
                      </button>

                      <button
                        onClick={
                          restartChat
                        }
                        className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white"
                      >
                        Clear
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* =================================================
                SUPPORT MODAL
            ================================================= */}

            <AnimatePresence>
              {showSupport && (
                <motion.div
                  initial={{
                    opacity: 0,
                  }}
                  animate={{
                    opacity: 1,
                  }}
                  exit={{
                    opacity: 0,
                  }}
                  className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-5 z-30"
                >
                  <motion.div
                    initial={{
                      opacity: 0,
                      scale: 0.94,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    className="bg-white dark:bg-gray-900 rounded-2xl p-5 w-full shadow-xl"
                  >
                    {!supportSubmitted ? (
                      <>
                        <div className="flex justify-between items-start">
                          <div className="flex gap-3">
                            <div className="w-11 h-11 rounded-xl bg-[#0D9488]/10 text-[#0D9488] flex items-center justify-center">
                              <HeadsetIcon className="w-7 h-7" />
                            </div>

                            <div>
                              <h3 className="font-bold text-gray-900 dark:text-white">
                                Talk to
                                TaapHire
                                Support
                              </h3>

                              <p className="text-xs text-gray-500 mt-1">
                                A support
                                agent can
                                take over
                                when AI
                                isn't
                                enough.
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() =>
                              setShowSupport(
                                false
                              )
                            }
                            className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                            aria-label="Close support"
                          >
                            ✕
                          </button>
                        </div>

                        <textarea
                          value={
                            supportMessage
                          }
                          onChange={(
                            event
                          ) =>
                            setSupportMessage(
                              event
                                .target
                                .value
                            )
                          }
                          placeholder="Describe the issue you need help with..."
                          className="w-full h-28 mt-4 p-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm resize-none outline-none focus:ring-2 focus:ring-[#0D9488]"
                        />

                        <motion.button
                          whileHover={{
                            scale: 1.01,
                          }}
                          whileTap={{
                            scale: 0.98,
                          }}
                          onClick={
                            escalateToSupport
                          }
                          disabled={
                            !supportMessage.trim() ||
                            loading
                          }
                          className="w-full mt-3 py-3 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] hover:from-[#0F766E] hover:to-[#115E59] disabled:opacity-50 text-white font-semibold flex items-center justify-center gap-2"
                        >
                          <HeadsetIcon className="w-5 h-5" />

                          {loading
                            ? 'Creating support request...'
                            : 'Escalate to Support'}
                        </motion.button>

                        <p className="text-[10px] text-gray-400 text-center mt-3">
                          Your recent
                          AI
                          conversation
                          can be
                          shared with
                          the support
                          team to
                          provide
                          context.
                        </p>
                      </>
                    ) : (
                      <div className="text-center py-6">
                        <motion.div
                          initial={{
                            scale: 0,
                          }}
                          animate={{
                            scale: 1,
                          }}
                          className="w-16 h-16 mx-auto rounded-full bg-green-50 dark:bg-green-950/30 text-green-600 flex items-center justify-center mb-4"
                        >
                          <span className="text-3xl">
                            ✓
                          </span>
                        </motion.div>

                        <h3 className="font-bold text-gray-900 dark:text-white">
                          Support request
                          created
                        </h3>

                        <p className="text-sm text-gray-500 mt-2">
                          A TaapHire
                          support agent
                          will review
                          your request.
                        </p>

                        <button
                          onClick={() =>
                            setShowSupport(
                              false
                            )
                          }
                          className="mt-5 px-6 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white font-medium"
                        >
                          Done
                        </button>
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* =================================================
                HISTORY
            ================================================= */}

            <AnimatePresence>
              {showHistory && (
                <motion.div
                  initial={{
                    x: '100%',
                  }}
                  animate={{
                    x: 0,
                  }}
                  exit={{
                    x: '100%',
                  }}
                  className="absolute inset-0 bg-white dark:bg-gray-900 z-30"
                >
                  <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">
                        🕘
                      </span>

                      <h3 className="font-bold text-gray-900 dark:text-white">
                        Chat History
                      </h3>
                    </div>

                    <button
                      onClick={() =>
                        setShowHistory(
                          false
                        )
                      }
                      className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="p-5">
                    <div className="rounded-xl border border-[#0D9488]/20 bg-[#0D9488]/5 p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#0D9488]/10 text-[#0D9488] flex items-center justify-center">
                          <RobotIcon className="w-6 h-6" />
                        </div>

                        <div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">
                            Current
                            conversation
                          </p>

                          <p className="text-xs text-gray-500">
                            {
                              messages.length
                            }{' '}
                            messages
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          setShowHistory(
                            false
                          )
                        }
                        className="w-full mt-4 py-2 rounded-lg bg-[#0D9488] text-white text-sm font-medium"
                      >
                        Continue
                        conversation
                      </button>
                    </div>

                    <p className="text-center text-xs text-gray-400 mt-6">
                      Server-side
                      conversation
                      history can be
                      connected here
                      later.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}