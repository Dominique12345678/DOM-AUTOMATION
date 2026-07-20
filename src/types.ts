export interface ChatMessage {
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export interface AutomationStep {
  id: string;
  title: string;
  description: string;
  status: "idle" | "running" | "success" | "error";
  icon: string;
}

export interface SolutionCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  badge: string;
  techStack: string[];
  features: string[];
  colorClass: string;
}

export interface ProjectAuditForm {
  company: string;
  email: string;
  phone: string;
  manualHours: number;
  hourlyRate: number;
  focusedTopic: "chatbot" | "automation" | "both";
  additionalDetails: string;
}

export interface ProcessSimulation {
  title: string;
  trigger: string;
  steps: AutomationStep[];
}
