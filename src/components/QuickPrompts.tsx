import React, { useState } from "react";
import { DomainType } from "../types";
import { Scale, Landmark, Building2, LandmarkIcon, Stethoscope, Sparkles, X, Send, Edit3, Clipboard, Check, Lightbulb } from "lucide-react";

interface QuickPromptsProps {
  domain: DomainType;
  onSelectPrompt: (prompt: string) => void;
  onInsertPrompt: (prompt: string) => void;
}

export default function QuickPrompts({ domain, onSelectPrompt, onInsertPrompt }: QuickPromptsProps) {
  const [verifyingPrompt, setVerifyingPrompt] = useState<{ label: string; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Domain specific realistic quick start queries
  const promptsByDomain: Record<DomainType, { label: string; text: string }[]> = {
    [DomainType.LEGAL]: [
      {
        label: "Property Mutation Intake",
        text: "My family property has land tax records under a deceased relative. We want to clear the title deed. How do we mutate the land record to our names, and what baseline proofs are required?"
      },
      {
        label: "Tenancy Notice Dispute",
        text: "My landlord gave me a sudden 30-day eviction notice citing immediate renovation, even though we have a valid 11-month lease agreement. Is this tenancy clause valid, and how do we prepare a response file?"
      },
      {
        label: "Software Patent Prep",
        text: "I want to file a patent for our novel deep learning image-processing software. What initial documentation and structural disclosures do we need to draft before speaking to a patent attorney?"
      }
    ],
    [DomainType.FINANCIAL]: [
      {
        label: "Capital Gains Tax Strategy",
        text: "We sold our ancestral property last month and want to re-invest the proceeds to claim section exemption or capital gains tax relief. What timelines and specific deposit accounts are required?"
      },
      {
        label: "Cryptocurrency Audit File",
        text: "I need to prepare my cryptocurrency trading statement sheets for tax filing. Let's list the required forms, verified proofs, and organize an intake file for a Chartered Accountant audit."
      },
      {
        label: "Tax Demand Penalty Appeal",
        text: "We received a formal tax demand penalty notice due to a misspelled tax card number. Let's organize our baseline identification records and outline a step-by-step appeal."
      }
    ],
    [DomainType.CORPORATE]: [
      {
        label: "Co-founder Vesting Agreement",
        text: "We want to onboard our third co-founder. We need to draft an executive non-disclosure agreement (NDA) and a shares vesting schedule with a 1-year cliff. What structural details must we prepare?"
      },
      {
        label: "Brand Trademark Filing",
        text: "I want to register our logo and brand name trademark. Help us assess if we meet the eligibility rules, verify what documentation is necessary, and plan a timeline for our Company Secretary."
      },
      {
        label: "Remote-First SaaS Setup",
        text: "We are incorporating a remote-first B2B software company with founders across three countries. Let's evaluate Delaware vs. Singapore incorporation rules, tax cards, and compliance steps."
      }
    ],
    [DomainType.GOVERNMENT]: [
      {
        label: "Family Visa Verification",
        text: "I am preparing a foreign residence visa application for my spouse and children. What absolute proofs of citizenship and verified documents are mandatory to prevent visa rejection?"
      },
      {
        label: "Senior Pension Allowance",
        text: "We need to apply for my grandmother's senior citizen pension allowance. She has a national identity card but missing bank connection proofs. How do we arrange baseline files?"
      },
      {
        label: "Identity Spelling Correction",
        text: "My name is misspelled on our land tax deed compared to my national identity card. How do we request a formal mutation correction, and what affidavit files must we prepare?"
      }
    ],
    [DomainType.MEDICAL]: [
      {
        label: "Cardiology Appointment Briefing",
        text: "I want to prepare a pre-consultation medical summary for my upcoming heart specialist visit. I have history logs of mild chest tightness during exercises, previous reports, and high blood pressure."
      },
      {
        label: "HbA1c Lab Report Intake",
        text: "Our family lab reports show an elevated HbA1c level of 6.9%. Help us extract critical warnings, list immediate next medical tasks, and structure a health diary before we consult our doctor."
      },
      {
        label: "Chronic Asthma Intake File",
        text: "I am building a comprehensive symptom log for my daughter's chronic asthma to present to a pediatric lung specialist. What baseline environmental and medical factors should we document?"
      }
    ],
    [DomainType.GENERAL]: [
      {
        label: "General Service Onboarding",
        text: "Explain how ProBridge AI coordinates legal, financial, or medical intake dossiers, and what security measures ensure my personal identity numbers remain fully redacted."
      }
    ]
  };

  const domainIcons: Record<DomainType, any> = {
    [DomainType.LEGAL]: Scale,
    [DomainType.FINANCIAL]: Landmark,
    [DomainType.CORPORATE]: Building2,
    [DomainType.GOVERNMENT]: LandmarkIcon,
    [DomainType.MEDICAL]: Stethoscope,
    [DomainType.GENERAL]: Sparkles
  };

  const Icon = domainIcons[domain] || Sparkles;
  const prompts = promptsByDomain[domain] || promptsByDomain[DomainType.GENERAL];

  const handleCopy = () => {
    if (!verifyingPrompt) return;
    navigator.clipboard.writeText(verifyingPrompt.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="quick-prompts-container" className="mb-3">
      {/* Hide scrollbar styling */}
      <style dangerouslySetInnerHTML={{__html: `
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />

      {/* Highly compact horizontal container */}
      <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/70 rounded-full px-2 py-0.5 w-full shadow-xs">
        {/* Compact Label & Icon */}
        <div className="flex items-center gap-1 text-slate-400 shrink-0 select-none border-r border-slate-200 pr-1.5">
          <Lightbulb size={11} className="text-amber-500 fill-amber-100 animate-pulse-subtle" />
          <span className="text-[9px] font-bold tracking-wider uppercase text-slate-500 hidden sm:inline">Briefs</span>
        </div>

        {/* Horizontally scrolling list of prompts */}
        <div id="quick-prompts-chips" className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 flex-1 scroll-smooth">
          {prompts.map((prompt, idx) => (
            <button
              id={`btn-prompt-chip-${domain}-${idx}`}
              key={idx}
              type="button"
              onClick={() => setVerifyingPrompt(prompt)}
              className="text-[10px] bg-white text-slate-700 hover:bg-slate-150 border border-slate-200 px-2 py-0.5 rounded-full whitespace-nowrap transition-all cursor-pointer active:scale-95 shrink-0 hover:shadow-xs font-medium"
              title="Click to verify exact prompt text before running"
            >
              <span className="text-[9px] text-indigo-500 mr-0.5 font-sans">✦</span>
              {prompt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Exact Prompt Verification Overlay Modal */}
      {verifyingPrompt && (
        <div id="prompt-verify-modal" className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full shadow-xl overflow-hidden flex flex-col max-h-[90vh] animate-fade-in">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] bg-indigo-600 font-mono font-semibold px-2 py-0.5 rounded uppercase tracking-wider">
                  VERIFY INTAKE BRIEF ({domain})
                </span>
                <h3 className="font-bold text-sm mt-1.5 text-slate-100">
                  {verifyingPrompt.label}
                </h3>
              </div>
              <button
                id="btn-close-verify-modal"
                onClick={() => setVerifyingPrompt(null)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 overflow-y-auto space-y-3.5">
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                Review the exact prompt text before launching your orchestrator session. You can send it directly, or import it to make personalized changes first.
              </p>

              {/* Readonly preview card */}
              <div className="relative bg-slate-50 border border-slate-200 rounded-lg p-3">
                <p className="text-xs text-slate-800 font-mono leading-relaxed whitespace-pre-wrap select-all">
                  {verifyingPrompt.text}
                </p>
                <button
                  id="btn-copy-modal-prompt"
                  onClick={handleCopy}
                  className="absolute bottom-2 right-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 p-1.5 rounded-md transition-all cursor-pointer"
                  title="Copy text to clipboard"
                >
                  {copied ? <Check size={14} className="text-emerald-500" /> : <Clipboard size={14} />}
                </button>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-slate-50 p-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
              <button
                id="btn-verify-modal-cancel"
                onClick={() => setVerifyingPrompt(null)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-transparent rounded-lg transition-all cursor-pointer"
              >
                Cancel
              </button>

              <button
                id="btn-verify-modal-insert"
                onClick={() => {
                  onInsertPrompt(verifyingPrompt.text);
                  setVerifyingPrompt(null);
                }}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-lg shadow-xs hover:shadow-sm transition-all cursor-pointer"
              >
                <Edit3 size={13} />
                <span>Insert & Edit</span>
              </button>

              <button
                id="btn-verify-modal-send"
                onClick={() => {
                  onSelectPrompt(verifyingPrompt.text);
                  setVerifyingPrompt(null);
                }}
                className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm hover:shadow transition-all cursor-pointer"
              >
                <Send size={13} />
                <span>Run Intake Session</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

