export enum DomainType {
  LEGAL = "Legal",
  FINANCIAL = "Financial",
  CORPORATE = "Corporate",
  GOVERNMENT = "Government",
  MEDICAL = "Medical",
  GENERAL = "General"
}

export interface AgentLogs {
  intentAgent: string;
  documentAgent: string;
  eligibilityAgent: string;
  planningAgent: string;
  communicationAgent: string;
}

export interface CaseStatus {
  goal: string;
  advisorType: string;
  urgency: string;
}

export interface DocumentLedger {
  analyzed: string[];
  notes: string[];
  actionNeeded: string[];
}

export interface RoadmapStep {
  step: number;
  action: string;
  timeline: string;
  status: "Completed" | "In Progress" | "Pending";
  nextImmediate: string;
}

export interface ProfessionalDossier {
  clientSummary: string;
  documentVerification: string;
  questions: string[];
}

export interface ChatAttachment {
  name: string;
  size: number;
  mimeType: string;
  data: string; // Base64 string representation
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  attachment?: ChatAttachment;
  agentLogs?: AgentLogs;
  caseStatus?: CaseStatus;
  documents?: DocumentLedger;
  roadmap?: RoadmapStep[];
  dossier?: ProfessionalDossier;
  detectedDomain?: DomainType;
}

export interface CaseFile {
  domain: DomainType;
  title: string;
  lastUpdated: string;
  status: CaseStatus;
  documents: DocumentLedger;
  roadmap: RoadmapStep[];
  dossier: ProfessionalDossier;
}
