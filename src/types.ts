export type ApplicationStatus = 'Applied' | 'Interview' | 'Offer' | 'Rejected';

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  dateApplied: string; // YYYY-MM-DD
  notes: string;
  location?: string;
  salary?: string;
  jobUrl?: string;
  followUpDate?: string; // YYYY-MM-DD
  createdAt?: any;
  updatedAt?: any;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  createdAt?: any;
}

export interface StatusCounts {
  Applied: number;
  Interview: number;
  Offer: number;
  Rejected: number;
  Total: number;
}

export type ChatRole = 'advisor' | 'interviewer' | 'resume' | 'outreach';
export type ChatRoleType = 'strategist' | 'advisor' | 'drafter';

export type GeminiModelId = 'gemini-3.5-flash' | 'gemini-3.1-pro-preview' | 'gemini-3.1-flash-lite';

export interface ChatRoleConfig {
  id: string;
  name: string;
  badge: string;
  model: GeminiModelId;
  category: string;
  description: string;
  defaultSystemInstruction: string;
  suggestedPrompts: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  modelUsed?: string;
  roleUsed?: string;
  roleId?: string;
}
