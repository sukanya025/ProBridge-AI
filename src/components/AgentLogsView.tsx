import React, { useState } from "react";
import { AgentLogs } from "../types";
import { Eye, EyeOff, Target, FileText, CheckCircle2, Map, MessageSquareCode } from "lucide-react";

interface AgentLogsViewProps {
  logs: AgentLogs;
}

export default function AgentLogsView({ logs }: AgentLogsViewProps) {
  const [isOpen, setIsOpen] = useState(false);

  const agents = [
    {
      id: "intent",
      name: "Intent Agent",
      role: "User Goal Decoder",
      icon: Target,
      color: "text-blue-500 bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-900/40",
      content: logs.intentAgent,
    },
    {
      id: "document",
      name: "Document Agent",
      role: "File Parser & ID Redactor",
      icon: FileText,
      color: "text-emerald-500 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-900/40",
      content: logs.documentAgent,
    },
    {
      id: "eligibility",
      name: "Eligibility Agent",
      role: "Criteria Assessment Engine",
      icon: CheckCircle2,
      color: "text-amber-500 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-900/40",
      content: logs.eligibilityAgent,
    },
    {
      id: "planning",
      name: "Planning Agent",
      role: "Dynamic Roadmap Architect",
      icon: Map,
      color: "text-purple-500 bg-purple-50 border-purple-200 dark:bg-purple-950/40 dark:border-purple-900/40",
      content: logs.planningAgent,
    },
    {
      id: "communication",
      name: "Communication Agent",
      role: "Tone & Briefing Synthesizer",
      icon: MessageSquareCode,
      color: "text-rose-500 bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-900/40",
      content: logs.communicationAgent,
    },
  ];

  return (
    <div id="agent-logs-container" className="mt-3 border border-slate-200 rounded-lg bg-slate-50/50 p-3 transition-all duration-200">
      <button
        id="btn-toggle-agent-logs"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
      >
        <span className="flex items-center gap-1.5 font-mono">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse-subtle"></span>
          [ORCHESTRATION LEDGER: 5 ACTIVE AGENTS]
        </span>
        <span className="flex items-center gap-1 text-[11px] bg-slate-200/60 px-2 py-0.5 rounded text-slate-600">
          {isOpen ? (
            <>
              <EyeOff size={12} />
              Hide Trace
            </>
          ) : (
            <>
              <Eye size={12} />
              View Process Trace
            </>
          )}
        </span>
      </button>

      {isOpen && (
        <div id="agent-logs-expanded" className="mt-3 space-y-3 pt-3 border-t border-slate-200/60">
          <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
            Every query undergoes dynamic coordination across ProBridge's specialized AI agents to extract dossiers, verify safety/redaction filters, and compile roadmaps.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
            {agents.map((agent) => {
              const Icon = agent.icon;
              return (
                <div
                  id={`agent-card-${agent.id}`}
                  key={agent.id}
                  className={`flex flex-col p-2.5 border rounded-lg bg-white shadow-sm transition-all hover:translate-y-[-1px] hover:shadow`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className={`p-1 rounded-md ${agent.color}`}>
                      <Icon size={14} />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-semibold text-slate-800 leading-tight">
                        {agent.name}
                      </h4>
                      <p className="text-[9px] text-slate-400 font-mono leading-none">
                        {agent.role}
                      </p>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-600 leading-relaxed font-sans bg-slate-50/80 p-1.5 rounded border border-slate-100 flex-1 overflow-y-auto max-h-[110px]">
                    {agent.content || "Idle."}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
