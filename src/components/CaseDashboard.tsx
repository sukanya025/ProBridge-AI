import React, { useState } from "react";
import { CaseStatus, DocumentLedger, RoadmapStep, ProfessionalDossier, DomainType } from "../types";
import { 
  ShieldAlert, 
  CheckSquare, 
  Square, 
  Copy, 
  Check, 
  Download, 
  FileText, 
  Clock, 
  TrendingUp, 
  UserCheck, 
  Briefcase, 
  FileWarning, 
  Sparkles,
  MapPin,
  ClipboardCheck,
  Scale,
  Landmark,
  Building2,
  Stethoscope,
  HelpCircle
} from "lucide-react";

interface CaseDashboardProps {
  domain: DomainType;
  status?: CaseStatus;
  documents?: DocumentLedger;
  roadmap?: RoadmapStep[];
  dossier?: ProfessionalDossier;
  onUpdateRoadmap?: (updatedRoadmap: RoadmapStep[]) => void;
  allDossiers?: Record<DomainType, ProfessionalDossier | undefined>;
  allStatuses?: Record<DomainType, CaseStatus | undefined>;
  allDocuments?: Record<DomainType, DocumentLedger | undefined>;
}

const DOMAIN_DETAILS: Record<DomainType, { label: string; icon: React.ComponentType<{ size?: number; className?: string }>; color: string; bg: string; border: string }> = {
  [DomainType.LEGAL]: { label: "Legal Focus", icon: Scale, color: "text-emerald-700", bg: "bg-emerald-50/50", border: "border-emerald-250/30" },
  [DomainType.FINANCIAL]: { label: "Financial Focus", icon: Landmark, color: "text-amber-700", bg: "bg-amber-50/50", border: "border-amber-250/30" },
  [DomainType.CORPORATE]: { label: "Corporate Focus", icon: Building2, color: "text-cyan-700", bg: "bg-cyan-50/50", border: "border-cyan-250/30" },
  [DomainType.GOVERNMENT]: { label: "Government Focus", icon: Landmark, color: "text-indigo-700", bg: "bg-indigo-50/50", border: "border-indigo-250/30" },
  [DomainType.MEDICAL]: { label: "Medical Focus", icon: Stethoscope, color: "text-rose-700", bg: "bg-rose-50/50", border: "border-rose-250/30" },
  [DomainType.GENERAL]: { label: "General Focus", icon: HelpCircle, color: "text-slate-700", bg: "bg-slate-50/50", border: "border-slate-250/30" },
};

export default function CaseDashboard({
  domain,
  status,
  documents,
  roadmap = [],
  dossier,
  onUpdateRoadmap,
  allDossiers,
  allStatuses,
  allDocuments,
}: CaseDashboardProps) {
  const [activeTab, setActiveTab] = useState<"roadmap" | "dossier">("roadmap");
  const [copied, setCopied] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState<DomainType | null>(null);

  // Toggle checklist step completion status
  const handleToggleStep = (stepIndex: number) => {
    if (!roadmap || !onUpdateRoadmap) return;
    const newRoadmap = roadmap.map((item, idx) => {
      if (idx === stepIndex) {
        const nextStatus = item.status === "Completed" ? "Pending" : "Completed";
        return { ...item, status: nextStatus as "Completed" | "Pending" };
      }
      return item;
    });
    onUpdateRoadmap(newRoadmap);
  };

  // Copy dossier text to clipboard
  const handleCopyDossier = () => {
    if (!dossier) return;
    const textToCopy = `【PROBRIDGE CASE SUMMARY - ${domain.toUpperCase()}】
=========================================
【My Story / Summary 📝】: ${dossier.clientSummary}
【Safety & Document Check 🛡️】: ${dossier.documentVerification}
【Questions to Ask Your Helper / Advisor 💬】:
${dossier.questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}
=========================================
Generated via ProBridge AI`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Download dossier as file
  const handleDownloadDossier = () => {
    if (!dossier) return;
    const textContent = `PROBRIDGE CASE SUMMARY - ${domain.toUpperCase()}
=========================================
Date: ${new Date().toLocaleDateString()}
Section: ${domain}
Person who can help you 🧑‍💼: ${status?.advisorType || "N/A"}
How fast you need help? ⏱️: ${status?.urgency || "N/A"}
My Goal 🎯: ${status?.goal || "N/A"}

=========================================
【My Story / Summary 📝】
${dossier.clientSummary}

=========================================
【Safety & Document Check 🛡️】
${dossier.documentVerification}

=========================================
【Questions to Ask Your Helper / Advisor 💬】
${dossier.questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}

=========================================
【My Steps & Action Roadmap 🗺️】
${roadmap.map(r => `Step ${r.step} [${r.status}]: ${r.action} (${r.timeline}) -> Next immediate action: ${r.nextImmediate}`).join("\n")}

=========================================
Disclaimer: ProBridge AI is an automated intake preparation tool designed to reduce administrative friction. This file does not constitute binding professional advice. Present this file to your matched qualified advisor.`;

    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ProBridge_Summary_${domain}_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySpecificDossier = (d: DomainType, specDossier: ProfessionalDossier) => {
    const textToCopy = `【PROBRIDGE CASE SUMMARY - ${d.toUpperCase()}】
=========================================
【My Story / Summary 📝】: ${specDossier.clientSummary}
【Safety & Document Check 🛡️】: ${specDossier.documentVerification}
【Questions to Ask Your Helper / Advisor 💬】:
${specDossier.questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}
=========================================
Generated via ProBridge AI`;

    navigator.clipboard.writeText(textToCopy);
    setCopiedDomain(d);
    setTimeout(() => setCopiedDomain(null), 2000);
  };

  const handleExportSpecificDossier = (d: DomainType, specDossier: ProfessionalDossier, specStatus?: CaseStatus, specDocs?: DocumentLedger) => {
    const textContent = `PROBRIDGE CASE SUMMARY - ${d.toUpperCase()}
=========================================
Date: ${new Date().toLocaleDateString()}
Section: ${d}
Person who can help you 🧑‍💼: ${specStatus?.advisorType || "N/A"}
How fast you need help? ⏱️: ${specStatus?.urgency || "N/A"}
My Goal 🎯: ${specStatus?.goal || "N/A"}

=========================================
【My Story / Summary 📝】
${specDossier.clientSummary}

=========================================
【Safety & Document Check 🛡️】
${specDossier.documentVerification}

=========================================
【Questions to Ask Your Helper / Advisor 💬】
${specDossier.questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}

${specDocs ? `
=========================================
【Checked Files & Documents list 📁】
Documents Checked ✅: ${specDocs.analyzed.join(", ")}
Important Notes & Warnings ⚠️: ${specDocs.notes.join("\n")}
Things You Still Need ❌: ${specDocs.actionNeeded.join("\n")}
` : ""}
=========================================
Disclaimer: ProBridge AI is an automated intake preparation tool. This file does not constitute binding professional advice.`;

    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ProBridge_Summary_${d}_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportAllDossiers = () => {
    const dossiersToRender = allDossiers || { [domain]: dossier };
    const statusesToRender = allStatuses || { [domain]: status };
    const documentsToRender = allDocuments || { [domain]: documents };

    let textContent = `PROBRIDGE ALL SAVED CASE SUMMARIES
=========================================
Generated: ${new Date().toLocaleDateString()}
=========================================\n\n`;

    Object.values(DomainType).forEach(d => {
      const specDossier = dossiersToRender[d];
      if (!specDossier) return;
      const specStatus = statusesToRender[d];
      const specDocs = documentsToRender[d];

      textContent += `=========================================
【${d.toUpperCase()} SUMMARY】
=========================================
My Goal 🎯: ${specStatus?.goal || "N/A"}
Who can help me 🧑‍💼: ${specStatus?.advisorType || "N/A"}
How fast? (Urgency) ⏱️: ${specStatus?.urgency || "N/A"}

【My Story / Summary 📝】
${specDossier.clientSummary}

【Safety & Document Check 🛡️】
${specDossier.documentVerification}

【Questions to Ask Your Helper / Advisor 💬】
${specDossier.questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}

${specDocs ? `
【Checked Files & Documents list 📁】
- Documents Checked ✅: ${specDocs.analyzed.length > 0 ? specDocs.analyzed.join(", ") : "None"}
- Important Notes & Warnings ⚠️: ${specDocs.notes.length > 0 ? specDocs.notes.join(" | ") : "None"}
- Things You Still Need ❌: ${specDocs.actionNeeded.length > 0 ? specDocs.actionNeeded.join(" | ") : "None"}
` : ""}
\n\n`;
    });

    textContent += `=========================================
Disclaimer: ProBridge AI is an automated intake preparation tool. This file does not constitute binding professional advice.`;

    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ProBridge_Consolidated_Dossiers_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Helper to get urgency badge styles
  const getUrgencyStyles = (urgency?: string) => {
    const val = urgency?.toLowerCase() || "low";
    if (val.includes("high")) return "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:border-red-900/30";
    if (val.includes("medium")) return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/30";
    return "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900 dark:border-slate-800";
  };

  // If there's no active intake session yet
  if (!status && !documents && (!roadmap || roadmap.length === 0) && !dossier) {
    return (
      <div id="dashboard-empty-state" className="flex flex-col items-center justify-center h-full text-center p-8 bg-white border border-slate-250/60 rounded-xl shadow-xs">
        <div className="p-4 bg-[#FAF8F3] border border-[#0F6E56]/15 rounded-full text-[#0F6E56] mb-4 animate-pulse-subtle">
          <Sparkles size={36} className="text-[#0F6E56]" />
        </div>
        <h3 className="text-xl font-bold font-serif text-[#1D1B16] mb-2">Live Case Ledger & Dashboard</h3>
        <p className="text-xs text-[#1D1B16]/70 max-w-sm leading-relaxed mb-6">
          Start a consultation or select a multi-domain portal on the left to initialize ProBridge’s AI agent workflow.
        </p>
        <div className="grid grid-cols-2 gap-3 w-full max-w-md text-left">
          <div className="p-3 border border-slate-200 rounded-lg bg-[#FAF8F3] text-xs">
            <h4 className="font-semibold text-[#1D1B16] mb-1 font-serif">🔍 Intent Decoded</h4>
            <p className="text-[#1D1B16]/75 leading-normal text-[11px]">Goals are automatically translated into precise technical problem files.</p>
          </div>
          <div className="p-3 border border-slate-200 rounded-lg bg-[#FAF8F3] text-xs">
            <h4 className="font-semibold text-[#1D1B16] mb-1 font-serif">🗺️ Live Checklist</h4>
            <p className="text-[#1D1B16]/75 leading-normal text-[11px]">A customized workflow tracks your preparation roadmap interactively.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="dashboard-container" className="flex flex-col h-full bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
      {/* Dashboard Header */}
      <div className="bg-[#0F6E56] text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#0B5542]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-wider bg-white/20 font-semibold px-2 py-0.5 rounded text-[#FAF8F3]">
              Active Case file
            </span>
            <span className="text-[10px] text-[#FAF8F3]/80 font-mono">
              Domain: {domain}
            </span>
          </div>
          <h2 id="dashboard-title" className="text-lg font-semibold text-[#FAF8F3] mt-1 truncate font-serif">
            {status?.goal || "Analyzing Case Details..."}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {dossier && (
            <>
              <button
                id="btn-copy-dossier"
                onClick={handleCopyDossier}
                className="flex items-center gap-1.5 text-xs bg-[#0B5542] border border-white/20 hover:bg-[#094032] px-3 py-1.5 rounded-lg text-[#FAF8F3] hover:text-white transition-all cursor-pointer font-medium"
                title="Copy my case summary"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                <span>{copied ? "Copied" : "Copy Summary 📝"}</span>
              </button>
              <button
                id="btn-download-dossier"
                onClick={handleDownloadDossier}
                className="flex items-center gap-1.5 text-xs bg-[#FAF8F3] hover:bg-[#FAF8F3]/90 px-3 py-1.5 rounded-lg text-[#0F6E56] font-semibold transition-all cursor-pointer"
                title="Save summary as file"
              >
                <Download size={14} />
                <span>Save/Download 💾</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 bg-[#FAF8F3] overflow-x-auto">
        <button
          id="tab-roadmap"
          onClick={() => setActiveTab("roadmap")}
          className={`flex items-center gap-1.5 px-5 py-3 text-xs font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "roadmap"
              ? "border-[#0F6E56] text-[#0F6E56] bg-white font-serif"
              : "border-transparent text-[#1D1B16]/60 hover:text-[#0F6E56] hover:bg-slate-50"
          }`}
        >
          <CheckSquare size={14} />
          My Action Steps 🗺️
          {roadmap && (
            <span className="ml-1 text-[10px] bg-[#E7F5F1] text-[#0F6E56] px-1.5 py-0.2 rounded-full font-mono">
              {roadmap.filter(r => r.status === "Completed").length}/{roadmap.length}
            </span>
          )}
        </button>
        <button
          id="tab-dossier"
          onClick={() => setActiveTab("dossier")}
          className={`flex items-center gap-1.5 px-5 py-3 text-xs font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "dossier"
              ? "border-[#0F6E56] text-[#0F6E56] bg-white font-serif"
              : "border-transparent text-[#1D1B16]/60 hover:text-[#0F6E56] hover:bg-slate-50"
          }`}
        >
          <ClipboardCheck size={14} />
          My Story Summary 📝
        </button>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 overflow-y-auto p-4 bg-[#FAF8F3]/40">
        {activeTab === "roadmap" && (
          <div id="panel-roadmap" className="space-y-3">
            <div className="bg-[#FAF8F3] border border-[#0F6E56]/10 p-3 rounded-lg shadow-xs text-xs text-[#1D1B16]/70 leading-normal mb-1">
              Check the boxes below when you complete each step to help you get ready.
            </div>

            {roadmap && roadmap.length > 0 ? (
              <div className="relative pl-7 space-y-4">
                {/* Thin vertical "bridge line" directly embodying the name ProBridge */}
                <div className="absolute left-2 top-3 bottom-3 w-[1.5px] bg-slate-200"></div>

                {roadmap.map((item, idx) => {
                  const isCompleted = item.status === "Completed";
                  return (
                    <div
                      id={`roadmap-step-${idx}`}
                      key={idx}
                      className={`relative border rounded-lg p-3 bg-white transition-all shadow-xs flex items-start gap-3 ${
                        isCompleted ? "border-[#0F6E56]/30 bg-[#E7F5F1]/10" : "border-slate-200"
                      }`}
                    >
                      {/* Node on the bridge line that fills in teal as steps complete */}
                      <div className="absolute -left-7 top-[15px] flex items-center justify-center">
                        <div 
                          className={`w-[11px] h-[11px] rounded-full border transition-all duration-300 z-10 ${
                            isCompleted 
                              ? "bg-[#0F6E56] border-[#0F6E56] shadow-[0_0_6px_rgba(15,110,86,0.35)]" 
                              : "bg-white border-slate-300"
                          }`}
                        />
                      </div>

                      <button
                        id={`btn-check-step-${idx}`}
                        onClick={() => handleToggleStep(idx)}
                        className="mt-0.5 text-[#1D1B16]/40 hover:text-[#0F6E56] transition-colors shrink-0 cursor-pointer"
                      >
                        {isCompleted ? (
                          <CheckSquare className="text-[#0F6E56]" size={18} />
                        ) : (
                          <Square size={18} className="text-slate-300 hover:text-slate-400" />
                        )}
                      </button>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className={`text-[10px] font-mono uppercase px-1.5 py-0.2 rounded ${
                            isCompleted ? "bg-[#E7F5F1] text-[#0F6E56]" : "bg-slate-100 text-slate-600"
                          }`}>
                            Step {item.step} - {item.status}
                          </span>
                          {/* Muted amber used sparingly for cost/deadline numbers only */}
                          <span className="text-[10px] font-mono text-[#B9760F] font-semibold flex items-center gap-1">
                            <Clock size={10} />
                            {item.timeline}
                          </span>
                        </div>
                        
                        <h4 className={`text-xs font-semibold text-[#1D1B16] mt-1 leading-snug ${
                          isCompleted ? "line-through text-slate-400 font-normal" : "font-serif text-[13px]"
                        }`}>
                          {item.action}
                        </h4>
                        
                        {item.nextImmediate && !isCompleted && (
                          <div className="mt-2 text-[11px] bg-[#FAF8F3]/60 border border-slate-100 p-2 rounded text-[#1D1B16]/80 flex items-start gap-1">
                            <span className="font-semibold text-[#0F6E56] shrink-0 uppercase">Next Immediate:</span>
                            <span>{item.nextImmediate}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No roadmap active. Complete initial intake on the left to generate your milestone plan.</p>
            )}
          </div>
        )}

        {activeTab === "dossier" && (
          <div id="panel-dossier" className="space-y-4">
            {/* Consolidated Briefs Header */}
            {(() => {
              const dossiersToRender = allDossiers || { [domain]: dossier };
              const statusesToRender = allStatuses || { [domain]: status };
              const documentsToRender = allDocuments || { [domain]: documents };
              const compiledDomains = Object.values(DomainType).filter((d) => dossiersToRender[d] !== undefined);

              if (compiledDomains.length === 0) {
                return (
                  <div id="dossier-empty-state" className="flex flex-col items-center justify-center py-16 text-center px-6 bg-white border border-slate-200 rounded-xl shadow-2xs">
                    <div className="p-4 bg-[#FAF8F3] border border-[#0F6E56]/15 rounded-full text-[#0F6E56] mb-4 animate-pulse-subtle">
                      <ClipboardCheck size={32} className="text-[#0F6E56]" />
                    </div>
                    <h3 className="text-lg font-bold font-serif text-[#1D1B16] mb-1.5">No Case Information Saved Yet</h3>
                    <p className="text-xs text-[#1D1B16]/70 max-w-sm leading-relaxed">
                      Your story and document checklist will appear here as soon as you start chatting on the left.
                    </p>
                  </div>
                );
              }

              return (
                <div className="space-y-4">
                  <div className="bg-white border border-[#0F6E56]/20 p-4 rounded-xl shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-[#E7F5F1] text-[#0F6E56] rounded-lg">
                        <Sparkles size={20} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold font-serif text-[#1D1B16]">
                          My Saved Case Summaries
                        </h3>
                        <p className="text-[11px] text-[#1D1B16]/70">
                          Here is the easy-to-understand list of all your case information.
                        </p>
                      </div>
                    </div>
                    <button
                      id="btn-export-all-briefs"
                      type="button"
                      onClick={handleExportAllDossiers}
                      className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#0F6E56] text-[#FAF8F3] hover:bg-[#0B5542] hover:text-white rounded-lg text-xs font-semibold shadow-xs cursor-pointer active:scale-95 transition-all self-start sm:self-auto"
                    >
                      <Download size={13} />
                      <span>Save All Summaries (Download) 💾</span>
                    </button>
                  </div>

                  {compiledDomains.length > 1 && (
                    <div className="flex flex-wrap gap-1.5 items-center bg-[#FAF8F3]/60 p-2.5 border border-slate-200/40 rounded-xl">
                      <span className="text-[9px] font-mono uppercase text-slate-400 mr-1.5 ml-1 font-semibold">Go to section:</span>
                      {compiledDomains.map((d) => {
                        const details = DOMAIN_DETAILS[d] || DOMAIN_DETAILS[DomainType.GENERAL];
                        const Icon = details.icon;
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => {
                              const el = document.getElementById(`dossier-card-${d}`);
                              if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                            }}
                            className="flex items-center gap-1.5 px-3 py-1 text-[10px] font-semibold bg-white border border-slate-200 hover:border-[#0F6E56]/30 text-slate-700 hover:text-[#0F6E56] rounded-full transition-all cursor-pointer shadow-3xs"
                          >
                            <Icon size={10} className={details.color} />
                            <span>{details.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="space-y-6">
                    {compiledDomains.map((d) => {
                      const specDossier = dossiersToRender[d]!;
                      const specStatus = statusesToRender[d];
                      const specDocs = documentsToRender[d];
                      const details = DOMAIN_DETAILS[d] || DOMAIN_DETAILS[DomainType.GENERAL];
                      const Icon = details.icon;

                      return (
                        <div
                          id={`dossier-card-${d}`}
                          key={d}
                          className={`bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs transition-all border-l-4 ${d === domain ? 'border-l-[#0F6E56]' : 'border-l-slate-400'}`}
                        >
                          {/* Brief Card Header */}
                          <div className="bg-[#FAF8F3] border-b border-slate-100 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <div className={`p-1.5 rounded-lg ${details.bg} ${details.color} border ${details.border} shrink-0`}>
                                <Icon size={15} />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className={`text-[10px] font-mono uppercase tracking-wide font-bold ${details.color}`}>
                                    {details.label}
                                  </span>
                                  {specStatus?.urgency && (
                                    <span className={`text-[8px] font-mono px-1.5 py-0.2 rounded font-bold uppercase ${
                                      specStatus.urgency.toLowerCase().includes("high") 
                                        ? "bg-red-50 text-red-700 border border-red-200/40" 
                                        : specStatus.urgency.toLowerCase().includes("medium")
                                          ? "bg-amber-50 text-amber-700 border border-amber-200/40"
                                          : "bg-slate-50 text-slate-600 border border-slate-200/40"
                                    }`}>
                                      ⏱️ {specStatus.urgency} Speed (Urgency)
                                    </span>
                                  )}
                                </div>
                                <h4 className="text-xs font-bold text-slate-800 font-serif leading-tight mt-0.5">
                                  🎯 Goal: {specStatus?.goal || "My Story Summary"}
                                </h4>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                              <button
                                type="button"
                                onClick={() => handleCopySpecificDossier(d, specDossier)}
                                className="p-1.5 rounded-lg border border-slate-200 hover:border-[#0F6E56]/30 bg-white text-slate-600 hover:text-[#0F6E56] cursor-pointer transition-colors flex items-center justify-center"
                                title="Copy summary to clipboard"
                              >
                                {copiedDomain === d ? (
                                  <Check size={13} className="text-emerald-500 animate-scale-up" />
                                ) : (
                                  <Copy size={13} />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleExportSpecificDossier(d, specDossier, specStatus, specDocs)}
                                className="p-1.5 rounded-lg border border-slate-200 hover:border-[#0F6E56]/30 bg-white text-slate-600 hover:text-[#0F6E56] cursor-pointer transition-colors flex items-center justify-center"
                                title="Save summary to text file"
                              >
                                <Download size={13} />
                              </button>
                            </div>
                          </div>

                          {/* Brief Card Body */}
                          <div className="p-4 space-y-4">
                            {specStatus?.advisorType && (
                              <div className="flex items-center gap-1.5 text-[11px] text-[#0F6E56] font-medium bg-[#E7F5F1]/30 border border-[#0F6E56]/10 px-2.5 py-1.5 rounded-lg self-start">
                                <UserCheck size={12} />
                                <span>Person who can help you 🧑‍💼: <strong>{specStatus.advisorType}</strong></span>
                              </div>
                            )}

                            {/* Client Summary */}
                            <div className="space-y-1">
                              <h5 className="text-[10px] font-mono uppercase text-slate-500 font-bold flex items-center gap-1">
                                <span>📝 My Story Summary</span>
                                <span className="text-[9px] text-slate-450 font-normal normal-case">(What is happening)</span>
                              </h5>
                              <p className="text-xs text-slate-700 font-sans leading-relaxed whitespace-pre-wrap bg-[#FAF8F3] p-3 rounded-lg border border-slate-100">
                                {specDossier.clientSummary}
                              </p>
                            </div>

                            {/* Document Verification */}
                            <div className="space-y-1">
                              <h5 className="text-[10px] font-mono uppercase text-slate-500 font-bold flex items-center gap-1">
                                <span>🛡️ Safety & Document Check</span>
                                <span className="text-[9px] text-slate-450 font-normal normal-case">(Your files are safe)</span>
                              </h5>
                              <p className="text-xs font-mono text-[#0F6E56] bg-[#E7F5F1]/30 p-2.5 rounded-lg border border-[#0F6E56]/10 leading-relaxed">
                                {specDossier.documentVerification || "No verification tokens required."}
                              </p>
                            </div>

                            {/* Strategic Questions */}
                            <div className="space-y-1">
                              <h5 className="text-[10px] font-mono uppercase text-slate-500 font-bold flex items-center gap-1">
                                <span>💬 Questions to Ask Your Helper / Advisor</span>
                                <span className="text-[9px] text-slate-450 font-normal normal-case">(Ask these questions to get the best help)</span>
                              </h5>
                              <ul className="space-y-1.5 bg-[#FAF8F3] p-3 rounded-lg border border-slate-100">
                                {specDossier.questions.map((q, idx) => (
                                  <li key={idx} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                                    <span className="font-bold text-[#0F6E56] font-mono shrink-0">{idx + 1}.</span>
                                    <span>{q}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Embedded Document Intelligence Ledger */}
                            {specDocs && (specDocs.analyzed.length > 0 || specDocs.notes.length > 0 || specDocs.actionNeeded.length > 0) && (
                              <div className="border border-slate-100 rounded-lg p-3 space-y-3 bg-white">
                                <h5 className="text-[10px] font-mono uppercase text-slate-500 font-bold flex items-center gap-1">
                                  <span>📁 Checked Files & Documents list</span>
                                  <span className="text-[9px] text-slate-450 font-normal normal-case">(Your papers status)</span>
                                </h5>
                                
                                {specDocs.analyzed.length > 0 && (
                                  <div className="space-y-1">
                                    <span className="text-[9px] font-mono text-slate-400 uppercase font-bold">Documents Checked ✅</span>
                                    <div className="flex flex-wrap gap-1">
                                      {specDocs.analyzed.map((doc, idx) => (
                                        <span key={idx} className="text-[10px] text-slate-700 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded font-medium">
                                          📄 {doc}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {specDocs.notes.length > 0 && (
                                  <div className="space-y-1 pt-2 border-t border-slate-50">
                                    <span className="text-[9px] font-mono text-slate-400 uppercase font-bold">Important Notes & Warnings ⚠️</span>
                                    <ul className="space-y-1">
                                      {specDocs.notes.map((note, idx) => (
                                        <li key={idx} className="text-xs text-slate-600 flex items-start gap-1.5 leading-normal">
                                          <ShieldAlert size={11} className="text-[#B9760F] mt-0.5 shrink-0" />
                                          <span>{note}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {specDocs.actionNeeded.length > 0 && (
                                  <div className="space-y-1 pt-2 border-t border-slate-50">
                                    <span className="text-[9px] font-mono text-slate-400 uppercase font-bold">Things You Still Need ❌</span>
                                    <ul className="space-y-1">
                                      {specDocs.actionNeeded.map((gap, idx) => (
                                        <li key={idx} className="text-xs text-red-900 flex items-start gap-1.5 bg-red-50/50 border border-red-100 p-1.5 rounded-lg">
                                          <FileWarning size={11} className="text-red-500 mt-0.5 shrink-0" />
                                          <span>{gap}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Footer warning conforming to system rules */}
      <div className="bg-[#FAF8F3] p-3 border-t border-slate-200 text-[10px] text-[#1D1B16]/50 text-center font-sans">
        ⚠️ **Disclaimer**: ProBridge AI is a preparation orchestrator. We are not lawyers, medical staff, or licensed financial advisors.
      </div>
    </div>
  );
}
