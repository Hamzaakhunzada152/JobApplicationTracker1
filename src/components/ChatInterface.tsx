import React, { useState, useRef, useEffect } from 'react';
import Markdown from 'react-markdown';
import { useApplications } from '../context/ApplicationsContext';
import { ChatMessage, ChatRoleType, ChatRoleConfig, JobApplication } from '../types';
import {
  Sparkles,
  Send,
  Trash2,
  Copy,
  Check,
  Bot,
  User,
  Settings2,
  RefreshCw,
  AlertCircle,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Zap,
  BrainCircuit,
  MessageSquare,
} from 'lucide-react';

export const CHAT_ROLES_CONFIG: Record<ChatRoleType, ChatRoleConfig> = {
  strategist: {
    id: 'strategist',
    name: 'Career Strategist & Negotiation Coach',
    badge: 'gemini-3.1-pro-preview',
    model: 'gemini-3.1-pro-preview',
    category: 'complex',
    description: 'Specialized in deep reasoning, behavioral interview debriefs, and high-stakes salary/equity negotiations.',
    defaultSystemInstruction:
      'You are an elite Senior Executive Career Strategist and Compensation Negotiation Coach. You provide deep, analytical, highly strategic guidance for high-stakes interviews, compensation packages (base, equity, bonus), and multi-offer decision matrices. Give detailed, methodical, structured breakdowns with actionable scripts.',
    suggestedPrompts: [
      'How do I counter-offer when given a $150k base + 0.1% equity package?',
      'Simulate a tough behavioral interview question using the STAR method with metrics.',
      'Analyze two competing offers: High cash vs. Early-stage equity upside.',
    ],
  },
  advisor: {
    id: 'advisor',
    name: 'Job Search Advisor & Pipeline Copilot',
    badge: 'gemini-3.5-flash',
    model: 'gemini-3.5-flash',
    category: 'general',
    description: 'Balanced assistant for application strategy, interview Q&A prep, and resume alignment.',
    defaultSystemInstruction:
      'You are a supportive, knowledgeable, and pragmatic Career Advisor and Application Copilot. You assist job seekers in staying organized, preparing for interviews, analyzing job fit, refining candidate positioning, and following up on pending pipeline statuses.',
    suggestedPrompts: [
      'What are the top 5 questions I should prepare for an upcoming screening interview?',
      'How should I position my transition between two different tech stacks?',
      'Review my application notes and suggest 3 high-impact action items for this week.',
    ],
  },
  drafter: {
    id: 'drafter',
    name: 'Fast Outreach & Follow-up Drafter',
    badge: 'gemini-3.1-flash-lite',
    model: 'gemini-3.1-flash-lite',
    category: 'fast',
    description: 'High-speed drafter for crisp cold emails, LinkedIn connection requests, and post-interview thank you notes.',
    defaultSystemInstruction:
      'You are a high-speed, high-impact Career Communications Drafter. You craft crisp, polite, persuasive outreach emails, LinkedIn InMails, connection notes, and post-interview thank-you messages without unnecessary filler. Provide ready-to-send copy with clear placeholder markers like [Name].',
    suggestedPrompts: [
      'Write a 3-sentence LinkedIn connection request to a recruiter.',
      'Draft an enthusiastic post-interview thank you email referencing key topics discussed.',
      'Draft a polite follow-up inquiry for an application submitted 2 weeks ago.',
    ],
  },
};

interface ChatInterfaceProps {
  initialApplicationId?: string;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ initialApplicationId }) => {
  const { applications } = useApplications();
  const [selectedRole, setSelectedRole] = useState<ChatRoleType>('advisor');
  const [selectedAppId, setSelectedAppId] = useState<string>(initialApplicationId || '');
  const [systemInstruction, setSystemInstruction] = useState<string>(
    CHAT_ROLES_CONFIG.advisor.defaultSystemInstruction
  );
  const [isSystemInstructionOpen, setIsSystemInstructionOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return [
      {
        id: 'welcome-msg',
        role: 'model',
        content: `👋 Hello! I am your **Gemini AI Career Copilot**.

I can help you prepare for technical and behavioral interviews, formulate aggressive salary negotiation counter-offers, analyze job descriptions, and draft high-impact outreach messages.

Choose a specialized role or select an application from your pipeline to get started!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        roleId: 'advisor',
        modelUsed: 'gemini-3.5-flash',
      },
    ];
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom of conversation
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Update system instruction when role changes
  const handleRoleChange = (role: ChatRoleType) => {
    setSelectedRole(role);
    setSystemInstruction(CHAT_ROLES_CONFIG[role].defaultSystemInstruction);
  };

  // Get selected application object for context
  const activeApplication: JobApplication | undefined = applications.find(
    (app) => app.id === selectedAppId
  );

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    setError(null);
    setInputMessage('');

    const userMessage: ChatMessage = {
      id: 'usr-' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setIsLoading(true);

    try {
      // Filter out greeting/welcome system message if needed, or send all turns
      const apiMessages = newHistory
        .filter((m) => m.id !== 'welcome-msg' || m.role === 'user')
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      // If empty (e.g. only user's message), pass the current message
      const payloadMessages = apiMessages.length > 0 ? apiMessages : [{ role: 'user', content: text }];

      const currentRoleConfig = CHAT_ROLES_CONFIG[selectedRole];

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
          roleId: selectedRole,
          modelOverride: currentRoleConfig.model,
          customSystemInstruction: systemInstruction,
          applicationContext: activeApplication
            ? {
                company: activeApplication.company,
                role: activeApplication.role,
                status: activeApplication.status,
                dateApplied: activeApplication.dateApplied,
                salary: activeApplication.salary,
                location: activeApplication.location,
                notes: activeApplication.notes,
              }
            : undefined,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with status ${res.status}`);
      }

      const data = await res.json();

      const modelMessage: ChatMessage = {
        id: 'mod-' + Date.now(),
        role: 'model',
        content: data.text || 'No response content returned.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data.model || currentRoleConfig.model,
        roleId: selectedRole,
      };

      setMessages((prev) => [...prev, modelMessage]);
    } catch (err: any) {
      console.error('Chat error:', err);
      setError(err?.message || 'Failed to generate response. Please verify connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: 'welcome-msg-' + Date.now(),
        role: 'model',
        content: `Conversation reset. Ready to assist with **${CHAT_ROLES_CONFIG[selectedRole].name}** using \`${CHAT_ROLES_CONFIG[selectedRole].model}\`.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        roleId: selectedRole,
        modelUsed: CHAT_ROLES_CONFIG[selectedRole].model,
      },
    ]);
    setError(null);
  };

  const currentRole = CHAT_ROLES_CONFIG[selectedRole];

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] min-h-[550px] bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
      {/* Top Header / Role Selector Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-3 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Gemini Career Copilot
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                  <Bot className="w-3 h-3" />
                  {currentRole.badge}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Multi-turn career coaching & application intelligence
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              id="chat-toggle-instructions-btn"
              type="button"
              onClick={() => setIsSystemInstructionOpen(!isSystemInstructionOpen)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors"
              title="View or modify system instruction"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>Role Prompt</span>
              {isSystemInstructionOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            <button
              id="chat-clear-history-btn"
              type="button"
              onClick={handleClearHistory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-semibold hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              title="Clear conversation history"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          </div>
        </div>

        {/* Role Selection Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          {(Object.keys(CHAT_ROLES_CONFIG) as ChatRoleType[]).map((rKey) => {
            const role = CHAT_ROLES_CONFIG[rKey];
            const isSelected = selectedRole === rKey;
            return (
              <button
                key={rKey}
                id={`role-btn-${rKey}`}
                type="button"
                onClick={() => handleRoleChange(rKey)}
                className={`p-2.5 rounded-lg border text-left transition-all flex items-start gap-2.5 ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100/60 dark:hover:bg-slate-800'
                }`}
              >
                <div className={`p-1.5 rounded-md mt-0.5 ${isSelected ? 'bg-blue-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                  {rKey === 'strategist' ? (
                    <BrainCircuit className="w-3.5 h-3.5" />
                  ) : rKey === 'advisor' ? (
                    <MessageSquare className="w-3.5 h-3.5" />
                  ) : (
                    <Zap className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                      {role.name}
                    </p>
                  </div>
                  <p className={`text-[10px] truncate ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                    Model: {role.model}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Application Context Attachment Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
          <label htmlFor="context-app-select" className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1 shrink-0">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Target Application Context:</span>
          </label>
          <select
            id="context-app-select"
            value={selectedAppId}
            onChange={(e) => setSelectedAppId(e.target.value)}
            className="w-full sm:w-auto flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">No specific application (General Career Advice)</option>
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.company} — {app.role} ({app.status})
              </option>
            ))}
          </select>
          {activeApplication && (
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/50 px-2 py-1 rounded-md border border-emerald-200 dark:border-emerald-900/60 self-start sm:self-auto">
              Attached: {activeApplication.company}
            </span>
          )}
        </div>

        {/* Expandable System Instruction Panel */}
        {isSystemInstructionOpen && (
          <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2 text-xs animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                Active Role System Instruction ({currentRole.model})
              </span>
              <button
                type="button"
                onClick={() => setSystemInstruction(currentRole.defaultSystemInstruction)}
                className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                Reset to default
              </button>
            </div>
            <textarea
              id="custom-system-instruction-input"
              rows={2}
              value={systemInstruction}
              onChange={(e) => setSystemInstruction(e.target.value)}
              className="w-full p-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
            />
          </div>
        )}
      </div>

      {/* Message Thread Scroll Area */}
      <div
        id="chat-messages-thread"
        className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/40 dark:bg-slate-950/30"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              {/* Avatar Icon */}
              <div
                className={`w-7 h-7 rounded-full overflow-hidden flex items-center justify-center shrink-0 text-xs ${
                  isUser
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {isUser ? (
                  <User className="w-3.5 h-3.5" />
                ) : (
                  <img
                    src="/src/assets/images/ai_coach_avatar_1788110475936.jpg"
                    alt="AI Coach"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>

              {/* Message Content Bubble */}
              <div className="flex flex-col space-y-1 max-w-[85%] sm:max-w-[88%]">
                <div className="flex items-center gap-2 px-1 text-[10px] text-slate-400">
                  <span className="font-semibold">{isUser ? 'You' : currentRole.name}</span>
                  <span>•</span>
                  <span>{msg.timestamp}</span>
                  {msg.modelUsed && !isUser && (
                    <span className="text-[9px] font-mono px-1.5 py-0.2 bg-slate-200 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-300">
                      {msg.modelUsed}
                    </span>
                  )}
                </div>

                <div
                  className={`p-4 rounded-2xl text-xs leading-relaxed group relative transition-all ${
                    isUser
                      ? 'bg-blue-600 text-white rounded-tr-xs shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-tl-xs border border-slate-200 dark:border-slate-800 shadow-xs'
                  }`}
                >
                  <div className="prose prose-xs dark:prose-invert max-w-none break-words">
                    <Markdown>{msg.content}</Markdown>
                  </div>

                  {/* Copy Button */}
                  {!isUser && (
                    <button
                      onClick={() => handleCopyMessage(msg.id, msg.content)}
                      className="absolute top-2 right-2 p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white bg-white/80 dark:bg-slate-800/80 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Copy message"
                      aria-label="Copy message"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex gap-3 max-w-2xl mr-auto">
            <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-tl-xs p-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                <span className="font-semibold">
                  {currentRole.name} is thinking ({currentRole.model})...
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <p className="font-bold">Chat generation error</p>
              <p>{error}</p>
            </div>
            <button
              onClick={() => handleSendMessage()}
              className="px-2.5 py-1 bg-rose-600 text-white rounded-md font-semibold text-[11px] hover:bg-rose-700 shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      {messages.length <= 2 && !isLoading && (
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 overflow-x-auto shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-500" />
              Suggested:
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto py-1">
              {currentRole.suggestedPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  id={`suggested-prompt-${idx}`}
                  type="button"
                  onClick={() => handleSendMessage(prompt)}
                  className="px-3 py-1 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 rounded-full text-[11px] text-slate-700 dark:text-slate-300 whitespace-nowrap transition-colors text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Input Form */}
      <div className="p-3 sm:p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
        <form
          id="chat-input-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-end gap-2"
        >
          <div className="relative flex-1">
            <textarea
              ref={textareaRef}
              id="chat-message-textarea"
              rows={1}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask ${currentRole.name}... (Press Enter to send, Shift+Enter for new line)`}
              className="w-full pl-3.5 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none max-h-32 min-h-[42px]"
            />
          </div>

          <button
            id="chat-send-btn"
            type="submit"
            disabled={isLoading || !inputMessage.trim()}
            className="p-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl shadow-xs transition-all disabled:opacity-40 shrink-0"
            aria-label="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
