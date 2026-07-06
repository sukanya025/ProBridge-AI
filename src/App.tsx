import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { 
  DomainType, 
  Message, 
  ChatAttachment, 
  RoadmapStep, 
  CaseStatus, 
  DocumentLedger, 
  ProfessionalDossier 
} from "./types";
import { 
  Scale, 
  Landmark, 
  Building2, 
  LandmarkIcon, 
  Stethoscope, 
  Sparkles,
  Send, 
  Clock, 
  Bot, 
  User, 
  ChevronRight,
  ChevronDown,
  Shield, 
  RefreshCw,
  Sliders,
  AlertCircle,
  Paperclip,
  FileText,
  Image,
  X
} from "lucide-react";
import CaseDashboard from "./components/CaseDashboard";

const BridgeIcon = ({ size = 24, className = "" }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M3 18C3 13 7 9 12 9C17 9 21 13 21 18" />
    <path d="M8 12V18" />
    <path d="M12 9V18" />
    <path d="M16 12V18" />
    <path d="M3 18H21" />
  </svg>
);

const isGreetingMessage = (text: string): boolean => {
  const cleaned = text.trim().toLowerCase().replace(/[!.?,;:()\-]+$/, "").trim();
  const greetings = [
    "hi",
    "hello",
    "hey",
    "good morning",
    "good afternoon",
    "good evening",
    "greetings",
    "hi there",
    "hello probridge",
    "hello probridge ai",
    "yo"
  ];
  return greetings.includes(cleaned);
};

export default function App() {
  const [activeDomain, setActiveDomain] = useState<DomainType>(DomainType.GENERAL);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [startInput, setStartInput] = useState(
    "My father passed away. I need to transfer our agricultural land to my mother's name and update the property records."
  );
  const [sampleIndex, setSampleIndex] = useState(0);
  const [apiError, setApiError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showDomainDropdown, setShowDomainDropdown] = useState(false);

  const [inputMessage, setInputMessage] = useState("");
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  
  // Active Case File State synced with current domain's latest response
  const [caseStatus, setCaseStatus] = useState<Record<DomainType, CaseStatus | undefined>>({
    [DomainType.LEGAL]: undefined,
    [DomainType.FINANCIAL]: undefined,
    [DomainType.CORPORATE]: undefined,
    [DomainType.GOVERNMENT]: undefined,
    [DomainType.MEDICAL]: undefined,
    [DomainType.GENERAL]: undefined
  });

  const [caseDocs, setCaseDocs] = useState<Record<DomainType, DocumentLedger | undefined>>({
    [DomainType.LEGAL]: undefined,
    [DomainType.FINANCIAL]: undefined,
    [DomainType.CORPORATE]: undefined,
    [DomainType.GOVERNMENT]: undefined,
    [DomainType.MEDICAL]: undefined,
    [DomainType.GENERAL]: undefined
  });

  const [caseRoadmaps, setCaseRoadmaps] = useState<Record<DomainType, RoadmapStep[]>>({
    [DomainType.LEGAL]: [],
    [DomainType.FINANCIAL]: [],
    [DomainType.CORPORATE]: [],
    [DomainType.GOVERNMENT]: [],
    [DomainType.MEDICAL]: [],
    [DomainType.GENERAL]: []
  });

  const [caseDossiers, setCaseDossiers] = useState<Record<DomainType, ProfessionalDossier | undefined>>({
    [DomainType.LEGAL]: undefined,
    [DomainType.FINANCIAL]: undefined,
    [DomainType.CORPORATE]: undefined,
    [DomainType.GOVERNMENT]: undefined,
    [DomainType.MEDICAL]: undefined,
    [DomainType.GENERAL]: undefined
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Mobile View Switch: 'chat' or 'dashboard'
  const [mobileView, setMobileView] = useState<"chat" | "dashboard">("chat");

  // Load Initial Contextual Greetings
  const getInitialGreeting = (domain: DomainType): string => {
    switch (domain) {
      case DomainType.LEGAL:
        return `⚖️ **Welcome to ProBridge Legal Coordination.**\n\nI will guide you step-by-step through property transfers, tenancy agreements, or contract prep, so you are fully prepared to consult with a Property Lawyer or Estate Attorney.\n\nWhat legal matter is on your mind today? Let's discuss it.`;
      case DomainType.FINANCIAL:
        return `🪙 **Welcome to ProBridge Financial Coordination.**\n\nI am here to help you organize your taxes, statements, or business quarterly records so they are prepared beautifully for a Chartered Accountant or Tax Advisor.\n\nDescribe your tax filing or financial strategy request below to start.`;
      case DomainType.CORPORATE:
        return `🏢 **Welcome to ProBridge Corporate Coordination.**\n\nI will assist you with organizing founder agreements, incorporation rules, and business details, so that you are fully organized for a Company Secretary or Corporate Counsel.\n\nWhat business registration plans are you working on today?`;
      case DomainType.GOVERNMENT:
        return `🏛️ **Welcome to ProBridge Government Registry Coordination.**\n\nI will help you draft and organize duplicate deed applications, certificate submissions, or visa paperwork so they are in perfect shape before you meet agency officers.\n\nWhat application or paper process can we prepare today?`;
      case DomainType.MEDICAL:
        return `🩺 **Welcome to ProBridge Medical Coordination.**\n\nI am here to help you structure your history, symptoms list, or lab panel results so you can have an extremely clear conversation with your physician.\n\n*⚠️ Note: I cannot diagnose or prescribe. I am here to help you coordinate information.* What health files or queries are we organizing today?`;
      default:
        return `👋 **Hello! I'm ProBridge, your friendly professional service coordinator.**\n\nI will guide you step-by-step through complex tasks like property transfers, company registration, taxes, government filings, or medical histories. Describe your request, and I will organize a personalized case file with a live roadmap and dossier.`;
    }
  };

  // Prepopulate unified greeting if there are no messages
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMsg: Message = {
        id: `welcome-${Date.now()}`,
        role: "assistant",
        content: getInitialGreeting(DomainType.GENERAL),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        detectedDomain: DomainType.GENERAL
      };
      setMessages([welcomeMsg]);
    }
  }, []);

  // Scroll to chat bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Send message to full-stack Gemini API
  const handleSendMessage = async (textToSend?: string) => {
    const finalQuery = textToSend || inputMessage;
    if (!finalQuery.trim() && attachments.length === 0) return;

    setApiError(null);

    // Create the user message
    const userMsgId = `msg-user-${Date.now()}`;
    const newUserMsg: Message = {
      id: userMsgId,
      role: "user",
      content: finalQuery,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachment: attachments[0] // support single attachment display for beauty
    };

    // Append to unified thread
    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);

    const isGreeting = attachments.length === 0 && isGreetingMessage(finalQuery);

    // Reset composer input & active files
    setInputMessage("");
    setAttachments([]);

    if (isGreeting) {
      setTimeout(() => {
        const greetingReplies = [
          "Hello! Welcome to ProBridge AI.\n\nI'm here to help you with legal, banking, healthcare, government, property, insurance, and other professional services.\n\nHow can I help you today?",
          "Hi! I'm ProBridge AI.\n\nTell me what you need help with, and I'll guide you step by step."
        ];
        const replyContent = greetingReplies[Math.floor(Math.random() * greetingReplies.length)];
        const assistantMsg: Message = {
          id: `msg-assistant-${Date.now()}`,
          role: "assistant",
          content: replyContent,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          detectedDomain: DomainType.GENERAL
        };
        setMessages(prev => [...prev, assistantMsg]);
      }, 150);
      return;
    }

    setIsLoading(true);

    try {
      // Proxy request to Express server `/api/chat`
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({
            role: m.role,
            content: m.content,
            attachment: m.attachment ? {
              name: m.attachment.name,
              mimeType: m.attachment.mimeType,
              data: m.attachment.data
            } : undefined
          })),
          attachments: [] // already attached inside the last message object
        })
      });

      if (!response.ok) {
        throw new Error("Intake server failed to reply");
      }

      const data = await response.json();

      // Extract details returned by multi-agent JSON schema
      const assistantMsg: Message = {
        id: `msg-assistant-${Date.now()}`,
        role: "assistant",
        content: data.chatResponse,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        agentLogs: data.agentLogs,
        caseStatus: data.caseStatus,
        documents: data.documents,
        roadmap: data.roadmap,
        dossier: data.dossier,
        detectedDomain: data.detectedDomain as DomainType || activeDomain
      };

      // If Gemini automatically detects a domain shift, we log it
      const finalDomain = data.detectedDomain && Object.values(DomainType).includes(data.detectedDomain as DomainType)
        ? (data.detectedDomain as DomainType)
        : activeDomain;

      // Update state for active case file
      setCaseStatus(prev => ({ ...prev, [finalDomain]: data.caseStatus }));
      setCaseDocs(prev => ({ ...prev, [finalDomain]: data.documents }));
      setCaseRoadmaps(prev => ({ ...prev, [finalDomain]: data.roadmap }));
      setCaseDossiers(prev => ({ ...prev, [finalDomain]: data.dossier }));

      // Append assistant message to unified thread
      setMessages(prev => [...prev, assistantMsg]);

      // Switch domain tab if Gemini auto-detected a transition
      if (finalDomain !== activeDomain) {
        setActiveDomain(finalDomain);
      }

    } catch (err: any) {
      console.error("ProBridge connection error:", err);
      setApiError(err?.message || "Something went wrong reaching the AI service. Please check the backend is running and try again.");
      // Append a friendly error message as assistant response
      const errMsg: Message = {
        id: `msg-error-${Date.now()}`,
        role: "assistant",
        content: `⚠️ **ProBridge Orchestrator Alert**\n\nI was unable to establish a secure link with our 5-agent intake engine. Please check your network credentials or Secrets panel inside the AI Studio UI.\n\n*Error details: ${err?.message || err}*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Clear Case history
  const handleClearCase = () => {
    const welcomeMsg: Message = {
      id: `welcome-${Date.now()}`,
      role: "assistant",
      content: getInitialGreeting(DomainType.GENERAL),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      detectedDomain: DomainType.GENERAL
    };

    setMessages([welcomeMsg]);
    setActiveDomain(DomainType.GENERAL);
    setCaseStatus({
      [DomainType.LEGAL]: undefined,
      [DomainType.FINANCIAL]: undefined,
      [DomainType.CORPORATE]: undefined,
      [DomainType.GOVERNMENT]: undefined,
      [DomainType.MEDICAL]: undefined,
      [DomainType.GENERAL]: undefined
    });
    setCaseDocs({
      [DomainType.LEGAL]: undefined,
      [DomainType.FINANCIAL]: undefined,
      [DomainType.CORPORATE]: undefined,
      [DomainType.GOVERNMENT]: undefined,
      [DomainType.MEDICAL]: undefined,
      [DomainType.GENERAL]: undefined
    });
    setCaseRoadmaps({
      [DomainType.LEGAL]: [],
      [DomainType.FINANCIAL]: [],
      [DomainType.CORPORATE]: [],
      [DomainType.GOVERNMENT]: [],
      [DomainType.MEDICAL]: [],
      [DomainType.GENERAL]: []
    });
    setCaseDossiers({
      [DomainType.LEGAL]: undefined,
      [DomainType.FINANCIAL]: undefined,
      [DomainType.CORPORATE]: undefined,
      [DomainType.GOVERNMENT]: undefined,
      [DomainType.MEDICAL]: undefined,
      [DomainType.GENERAL]: undefined
    });
  };

  // Add attachment to queue
  const handleAddAttachment = (file: ChatAttachment) => {
    setAttachments([file]); // Single file upload limit for pristine UI
  };

  // Remove attachment
  const handleRemoveAttachment = (name: string) => {
    setAttachments([]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        let base64Result = "";
        if (typeof reader.result === "string") {
          base64Result = reader.result.split(",")[1] || reader.result;
        }
        handleAddAttachment({
          name: file.name,
          size: file.size,
          mimeType: file.type || "application/octet-stream",
          data: base64Result,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Active items for the currently displayed domain
  const activeMessages = messages;
  const activeStatus = caseStatus[activeDomain];
  const activeDocs = caseDocs[activeDomain];
  const activeRoadmap = caseRoadmaps[activeDomain];
  const activeDossier = caseDossiers[activeDomain];

  const hasActiveCase = Object.values(caseDossiers).some(d => d !== undefined);

  const SAMPLE_CASES = [
    "My father passed away. I need to transfer our agricultural land to my mother's name and update the property records.",
    "I am starting freelance consulting and need to prepare my tax documents and structure my quarterly income reporting.",
    "I want to co-found a small software development agency with two partners and need a standard founder agreement and company registration roadmap.",
    "I lost my original land deed certificate and need to apply for a duplicate copy from the state registry office.",
    "I am preparing for a major medical consultation next month and need to organize my symptom history, health logs, and doctor questions."
  ];

  return (
    <div id="probridge-app-root" className="h-screen max-h-screen bg-[#FAF8F3] flex flex-col font-sans text-[#1D1B16] antialiased selection:bg-[#E7F5F1] overflow-hidden">
      {/* Premium Unified Header */}
      <header className="bg-white border-b border-[#1D1B16]/10 py-3.5 px-6 flex items-center justify-between shadow-xs z-15 shrink-0">
        <div className="flex items-center gap-3">
          <BridgeIcon size={24} className="text-[#0F6E56]" />
          <h1 id="app-brand" className="font-semibold text-lg tracking-tight font-serif text-[#1D1B16] leading-none">
            ProBridge
          </h1>
        </div>
        {messages.length > 1 && (
          <button
            id="btn-new-chat"
            type="button"
            onClick={handleClearCase}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-red-200 rounded-lg text-xs font-semibold text-slate-600 hover:text-red-650 hover:bg-red-50/20 cursor-pointer transition-all active:scale-95"
            title="Reset conversation and start fresh"
          >
            <RefreshCw size={13} className="text-slate-500 hover:text-red-500" />
            <span>Reset Chat</span>
          </button>
        )}
      </header>

      {/* Main Split Layout */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0 w-full max-w-[1800px] mx-auto p-1.5 sm:p-2 md:p-3 gap-2.5 md:gap-3.5 justify-center">
        
        {/* ChatGPT/Gemini Style Centered Chat Portal */}
        <section className={`flex flex-col min-h-0 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs h-full max-h-full transition-all duration-500 ease-in-out flex-1 ${
          hasActiveCase 
            ? "md:w-[42%]" 
            : "md:w-[100%] max-w-[1000px] mx-auto w-full"
        } ${
          mobileView === "chat" ? "flex" : "hidden md:flex"
        }`}>
          {/* Active Case Domain Breadcrumb Header */}
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-150/80 flex items-center justify-between shrink-0 flex-wrap gap-2">
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 font-medium">
              <span className="text-slate-400">ProBridge</span>
              <ChevronRight size={11} className="text-slate-300" />
              <span className="text-slate-400">Services</span>
              <ChevronRight size={11} className="text-slate-300" />
              <span className="text-[#0F6E56] font-semibold px-2 py-0.5 bg-[#E7F5F1] rounded-full flex items-center gap-1 text-[11px]">
                {activeDomain === DomainType.LEGAL && <Scale size={11} />}
                {activeDomain === DomainType.FINANCIAL && <Landmark size={11} />}
                {activeDomain === DomainType.CORPORATE && <Building2 size={11} />}
                {activeDomain === DomainType.GOVERNMENT && <LandmarkIcon size={11} />}
                {activeDomain === DomainType.MEDICAL && <Stethoscope size={11} />}
                {activeDomain === DomainType.GENERAL && <Sparkles size={11} />}
                <span>{activeDomain}</span>
              </span>
            </div>
            
            {caseStatus[activeDomain] && (
              <div className="flex items-center gap-2 text-[10px] sm:text-xs">
                <span className="text-slate-400 font-normal">Active Case:</span>
                <span className="font-medium text-slate-700 max-w-[150px] sm:max-w-[280px] truncate">{caseStatus[activeDomain]?.goal}</span>
                <span className="h-3 w-[1px] bg-slate-200" />
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase ${
                  caseStatus[activeDomain]?.urgency?.toLowerCase() === "critical" || caseStatus[activeDomain]?.urgency?.toLowerCase() === "high"
                    ? "bg-red-50 text-red-700 border border-red-150"
                    : "bg-blue-50 text-blue-700 border border-blue-150"
                }`}>
                  {caseStatus[activeDomain]?.urgency}
                </span>
              </div>
            )}
          </div>

          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-5 bg-[#FAF8F3]/45">
            <div className="space-y-4 sm:space-y-5 mx-auto w-full max-w-[850px]">
              <AnimatePresence initial={false}>
                {activeMessages.map((msg, idx) => {
                  const isAssistant = msg.role === "assistant";
                  const isWelcomeMessage = msg.id.startsWith("welcome") && messages.length === 1;

                  if (isWelcomeMessage) {
                    return (
                      <motion.div
                        id={`message-bubble-${msg.id}`}
                        key={msg.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="max-w-xl mx-auto w-full py-4 sm:py-6 px-2 text-center space-y-4"
                      >
                        <div className="inline-flex items-center justify-center p-2.5 bg-[#E7F5F1] text-[#0F6E56] rounded-full relative">
                          <Sparkles size={22} className="text-[#0F6E56]" />
                        </div>
                        <div className="bg-white border border-slate-150 rounded-xl p-4 sm:p-5 shadow-3xs text-left space-y-3">
                          <h2 className="text-lg sm:text-xl font-semibold font-serif text-[#1D1B16] leading-snug text-center">
                            Welcome to <span className="text-[#0F6E56] font-sans font-bold">ProBridge AI</span>
                          </h2>
                          <p className="text-center text-slate-500 text-xs sm:text-sm max-w-md mx-auto leading-normal">
                            Your professional service coordinator. I guide you step-by-step through property, legal, corporate, government, and medical tasks.
                          </p>
                          <div className="border-t border-slate-100 pt-3.5 markdown-body font-sans text-slate-700 text-[14px] sm:text-[15px] leading-relaxed space-y-2.5 font-normal">
                            <ReactMarkdown
                              components={{
                                p: ({ node, ...props }) => <p className="leading-relaxed" {...props} />,
                                strong: ({ node, ...props }) => <strong className="font-semibold text-[#1D1B16]" {...props} />,
                              }}
                            >
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        </div>
                      </motion.div>
                    );
                  }

                  return (
                    <motion.div
                      id={`message-bubble-${msg.id}`}
                      key={msg.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className={`flex items-start gap-3 w-full ${
                        isAssistant 
                          ? "max-w-[90%] sm:max-w-[85%] mr-auto text-left" 
                          : "max-w-[85%] sm:max-w-[80%] ml-auto flex-row-reverse text-left"
                      }`}
                    >
                      {/* Icon badge */}
                      <div className={`p-1.5 sm:p-2 rounded-full shrink-0 flex items-center justify-center border shadow-3xs ${
                        isAssistant 
                          ? "bg-[#0F6E56] text-[#FAF8F3] border-[#0F6E56]" 
                          : "bg-slate-100 text-[#1D1B16] border-slate-200"
                      }`}>
                        {isAssistant ? <Bot size={16} className="sm:size-[18px]" /> : <User size={16} className="sm:size-[18px]" />}
                      </div>

                      {/* Text wrapper */}
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className={`p-3.5 sm:p-4.5 px-4.5 sm:px-5.5 rounded-2xl text-[14px] sm:text-[15px] leading-relaxed border shadow-3xs ${
                          isAssistant
                            ? "bg-white text-[#1D1B16] border-slate-200/90 rounded-tl-none text-left"
                            : "bg-[#0F6E56] text-white border-[#0F6E56] rounded-tr-none text-left"
                        }`}>
                          {isAssistant ? (
                            <div className="markdown-body font-sans text-[#1D1B16] space-y-2.5 leading-relaxed font-normal">
                              <ReactMarkdown
                                components={{
                                  h1: ({ node, ...props }) => <h1 className="text-lg font-semibold font-serif text-[#1D1B16] mt-4 mb-2 border-b border-slate-200/60 pb-1" {...props} />,
                                  h2: ({ node, ...props }) => <h2 className="text-base font-semibold font-serif text-[#1D1B16] mt-3.5 mb-1.5 border-b border-slate-200/60 pb-0.5" {...props} />,
                                  h3: ({ node, ...props }) => <h3 className="text-sm font-semibold font-serif text-[#1D1B16] mt-3 mb-1" {...props} />,
                                  p: ({ node, ...props }) => <p className="mb-2.5 last:mb-0 leading-relaxed text-[#1D1B16]/90 text-[14px] sm:text-[15px]" {...props} />,
                                  ul: ({ node, ...props }) => <ul className="list-disc pl-4 mb-2.5 space-y-1 text-[#1D1B16]/90 text-[14px] sm:text-[15px]" {...props} />,
                                  ol: ({ node, ...props }) => <ol className="list-decimal pl-4 mb-2.5 space-y-1 text-[#1D1B16]/90 text-[14px] sm:text-[15px]" {...props} />,
                                  li: ({ node, ...props }) => <li className="text-[14px] sm:text-[15px] leading-relaxed" {...props} />,
                                  strong: ({ node, ...props }) => <strong className="font-semibold text-[#1D1B16]" {...props} />,
                                  em: ({ node, ...props }) => <em className="italic" {...props} />,
                                  code: ({ node, ...props }) => <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded text-red-600" {...props} />,
                                }}
                              >
                                {msg.content}
                              </ReactMarkdown>
                            </div>
                          ) : (
                            <div className="whitespace-pre-wrap font-sans text-white text-[14px] sm:text-[15px] leading-relaxed font-normal">
                              {msg.content}
                            </div>
                          )}

                          {/* Message attachments indicator */}
                          {msg.attachment && (
                            <div className="mt-3.5 border-t border-slate-100/50 pt-2.5 text-xs font-mono flex items-center gap-1.5 text-slate-500">
                              <span className="font-bold uppercase text-[10px] tracking-wider">Ingested Attachment:</span>
                              <span className="bg-slate-100 px-2 py-0.5 rounded border text-slate-600 truncate max-w-[200px]">{msg.attachment.name}</span>
                            </div>
                          )}
                        </div>

                        {/* Display metadata timestamp */}
                        <p className={`text-[10px] text-slate-400 font-mono ${isAssistant ? "text-left pl-2" : "text-right pr-2"}`}>
                          {msg.timestamp}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* In-chat Loading Screen */}
              {isLoading && (
                <div id="typing-indicator" className="flex items-start gap-3 w-full max-w-[95%] mr-auto">
                  <div className="p-2 rounded-full shrink-0 flex items-center justify-center border shadow-xs bg-[#0F6E56] text-[#FAF8F3] border-[#0F6E56]">
                    <Bot size={18} />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <div className="p-5 sm:p-6 rounded-2xl border border-slate-200/90 bg-white shadow-sm rounded-tl-none inline-block">
                      <div className="flex gap-2 items-center py-1 px-1.5">
                        <span className="w-3 h-3 rounded-full bg-[#0F6E56]/75 animate-bounce"></span>
                        <span className="w-3 h-3 rounded-full bg-[#0F6E56]/75 animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-3 h-3 rounded-full bg-[#0F6E56]/75 animate-bounce [animation-delay:0.4s]"></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          </div>

          {/* Composer Box */}
          <div className="p-3 sm:p-3.5 border-t border-slate-150 bg-white shrink-0">
            <div className="mx-auto w-full max-w-[850px]">
              
              {/* Active attachment preview floating cleanly above */}
              {attachments.length > 0 && (
                <div id="composer-attachment-preview" className="flex items-center gap-2 pb-2.5 flex-wrap">
                  {attachments.map((att) => (
                    <div
                      id={`composer-att-badge-${att.name}`}
                      key={att.name}
                      className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-100/70 text-indigo-900 px-2.5 py-1 rounded-full text-[11px] font-medium"
                    >
                      {att.mimeType.startsWith("image/") ? <Image size={12} /> : <FileText size={12} />}
                      <span className="max-w-[130px] truncate font-mono">{att.name}</span>
                      <span className="text-[9px] text-indigo-400 font-normal">({Math.round(att.size / 1024)} KB)</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment(att.name)}
                        className="text-indigo-400 hover:text-indigo-700 ml-1 cursor-pointer transition-colors"
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                  <div className="text-[10px] text-emerald-600 flex items-center gap-1 ml-auto font-mono bg-[#E7F5F1] px-2 py-0.5 rounded-full border border-emerald-150">
                    <Shield size={10} className="shrink-0" />
                    <span>Redaction Active</span>
                  </div>
                </div>
              )}

              {/* Modern Compact Single-Line Input Container */}
              <form
                id="chat-composer-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="relative border border-slate-200 focus-within:border-[#0F6E56]/75 focus-within:ring-2 focus-within:ring-[#0F6E56]/10 rounded-full bg-slate-50/40 focus-within:bg-white shadow-xs py-1.5 pl-3 pr-2 flex items-center gap-1.5 sm:gap-2 transition-all"
              >
                {/* Hidden Native File Input */}
                <input
                  id="composer-file-input"
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".png,.jpg,.jpeg,.txt,.pdf,.doc,.docx"
                />

                {/* Paperclip Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-1.5 text-slate-400 hover:text-[#0F6E56] hover:bg-[#E7F5F1]/50 rounded-full transition-all cursor-pointer shrink-0 flex items-center justify-center"
                  title="Attach documents"
                >
                  <Paperclip size={16} />
                </button>


                {/* Single-Line Textarea */}
                <textarea
                  id="text-composer-input"
                  rows={1}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask ProBridge anything..."
                  className="flex-1 bg-transparent border-0 focus:ring-0 py-1.5 px-1 text-[14px] sm:text-[15px] focus:outline-none resize-none min-h-[28px] max-h-[80px] leading-relaxed text-[#1D1B16] placeholder-slate-400 overflow-y-auto"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />

                {/* Compact Circular Send Button inside form */}
                <button
                  id="btn-submit-message"
                  type="submit"
                  disabled={isLoading || (!inputMessage.trim() && attachments.length === 0)}
                  className="bg-[#0F6E56] hover:bg-[#0B5542] disabled:bg-slate-100 disabled:text-slate-400 text-white p-1.5 sm:p-2 rounded-full flex items-center justify-center transition-all disabled:opacity-50 cursor-pointer active:scale-95 shrink-0 w-8 h-8"
                  aria-label="Send message"
                >
                  <Send size={13} />
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* Right Hand Coordinator Dashboard & Case Ledger (Width: 58% on desktops) */}
        {hasActiveCase && (
          <section className={`flex-1 md:w-[58%] flex flex-col min-h-0 h-full max-h-full overflow-hidden ${
            mobileView === "dashboard" ? "flex" : "hidden md:flex"
          }`}>
            <CaseDashboard
              domain={activeDomain}
              status={activeStatus}
              documents={activeDocs}
              roadmap={activeRoadmap}
              dossier={activeDossier}
              onUpdateRoadmap={(updated) => {
                setCaseRoadmaps(prev => ({
                  ...prev,
                  [activeDomain]: updated
                }));
              }}
              allDossiers={caseDossiers}
              allStatuses={caseStatus}
              allDocuments={caseDocs}
            />
          </section>
        )}
      </main>

      {/* Mobile Sticky Navigation Bar (Hidden on desktop) */}
      {hasActiveCase && (
        <div id="mobile-sticky-nav" className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0F6E56] text-white border-t border-[#0B5542] p-2.5 flex items-center justify-around z-20 shadow-lg">
          <button
            id="btn-mobile-chat-view"
            onClick={() => setMobileView("chat")}
            className={`flex-1 flex flex-col items-center justify-center gap-1 text-[11px] py-1 rounded-lg font-medium cursor-pointer transition-all ${
              mobileView === "chat" ? "text-white bg-[#0B5542]" : "text-[#FAF8F3]/60 hover:text-white"
            }`}
          >
            <Bot size={16} />
            <span>💬 Chat Ingestion</span>
          </button>
          <button
            id="btn-mobile-dashboard-view"
            onClick={() => setMobileView("dashboard")}
            className={`flex-1 flex flex-col items-center justify-center gap-1 text-[11px] py-1 rounded-lg font-medium cursor-pointer transition-all ${
              mobileView === "dashboard" ? "text-white bg-[#0B5542]" : "text-[#FAF8F3]/60 hover:text-white"
            }`}
          >
            <Sliders size={16} />
            <span>📊 Live Case Ledger</span>
          </button>
        </div>
      )}

      {/* Adjust viewport bottom margin on mobile to account for sticky bar */}
      {hasActiveCase && <div className="h-[52px] md:hidden shrink-0" />}

    </div>
  );
}
