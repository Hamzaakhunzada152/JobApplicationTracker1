import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Markdown from 'react-markdown';
import { useApplications } from '../context/ApplicationsContext';
import { useToast } from '../context/ToastContext';
import { sendChatMessage } from '../lib/gemini';
import { ChatMessage, ChatRole, GeminiModelId, JobApplication } from '../types';
import {
  Sparkles,
  Send,
  Bot,
  User,
  Trash2,
  Copy,
  Check,
  Briefcase,
  Zap,
  Brain,
  MessageSquare,
  Building2,
  RefreshCw,
  Download,
  Lightbulb,
} from 'lucide-react';

const ROLE_CONFIGS: Record<
  ChatRole,
  {
    title: string;
    description: string;
    icon: React.ReactNode;
    color: string;
    samplePrompts: string[];
  }
> = {
  advisor: {
    title: 'Career Strategist',
    description: 'High-impact job search planning, pipeline advice, and weekly targets',
    icon: <Briefcase className="w-4 h-4" />,
    color: 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50',
    samplePrompts: [
      'How should I prioritize my applications between startups and big tech?',
      'What are the most effective ways to break through recruiters on LinkedIn?',
      'How many applications should I aim to send each week for a senior role?',
      'Help me diagnose why my response rate dropped this month',
    ],
  },
  interviewer: {
    title: 'Mock Interviewer',
    description: 'Behavioral & technical roleplay with STAR method critique',
    icon: <Brain className="w-4 h-4" />,
    color: 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50',
    samplePrompts: [
      'Ask me 3 difficult behavioral questions for a Senior Frontend role',
      'Evaluate my STAR story: "At my last job, I reduced latency by 40%..."',
      'What questions should I ask the Engineering VP at the end of an interview?',
      'Give me a mock scenario on resolving disagreement with a product manager',
    ],
  },
  resume: {
    title: 'Resume & Cover Letter',
    description: 'Bullet point transformation, metric optimization & targeted letters',
    icon: <Lightbulb className="w-4 h-4" />,
    color: 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50',
    samplePrompts: [
      'Rewrite this bullet with stronger action verbs and quantified impact: "Worked on UI components"',
      'Draft a concise, tailored 3-paragraph cover letter for this role',
      'How can I highlight system architecture experience on a 1-page resume?',
      'What keywords will ATS scanners look for in this position?',
    ],
  },
  outreach: {
    title: 'Outreach & Follow-Up',
    description: 'High-converting recruiter messages, follow-up emails & negotiation',
    icon: <Zap className="w-4 h-4" />,
    color: 'border-purple-500 text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50',
    samplePrompts: [
      'Write a 7-day polite follow-up email after my second interview round',
      'Draft a cold LinkedIn note to a design engineering manager at Stripe',
      'Help me write a professional counter-offer email requesting $15k higher base',
      'How do I politely decline an offer while keeping the relationship warm?',
    ],
  },
};

const MODEL_OPTIONS: { id: GeminiModelId; label: string; tag: string; icon: React.ReactNode }[] = [
  {
    id: 'gemini-3.5-flash',
    label: 'Gemini 3.5 Flash',
    tag: 'General / Recommended',
    icon: <Sparkles className="w-3.5 h-3.5 text-blue-500" />,
  },
  {
    id: 'gemini-3.1-pro-preview',
    label: 'Gemini 3.1 Pro',
    tag: 'Complex / Deep Reasoning',
    icon: <Brain className="w-3.5 h-3.5 text-purple-500" />,
  },
  {
    id: 'gemini-3.1-flash-lite',
    label: 'Gemini 3.1 Flash Lite',
    tag: 'Fast / Quick Edits',
    icon: <Zap className="w-3.5 h-3.5 text-amber-500" />,
  },
];

export const CoachPage: React.FC = () => {
  const location = useLocation();
  const { applications, updateApplication } = useApplications();
  const { success, error: toastError } = useToast();

  const [role, setRole] = useState<ChatRole>('advisor');
  const [model, setModel] = useState<GeminiModelId>('gemini-3.5-flash');
  const [selectedAppId, setSelectedAppId] = useState<string>('');
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Initialize conversation with welcome message
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      content:
        "**Hello! I'm your Gemini Career & Interview Coach.**\n\nI can help you prepare for upcoming interview rounds, polish your resume bullet points, draft high-converting recruiter follow-ups, or strategize your application pipeline.\n\n*Select a role persona above or choose an active application to inject real job context.*",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      modelUsed: 'gemini-3.5-flash',
      roleUsed: 'advisor',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Check if routed with preselected application context from detail page or state
  useEffect(() => {
    if (location.state?.preselectedAppId) {
      setSelectedAppId(location.state.preselectedAppId);
    }
    if (location.state?.initialRole) {
      setRole(location.state.initialRole);
    }
  }, [location.state]);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const selectedApp: JobApplication | undefined = applications.find((a) => a.id === selectedAppId);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMessageId = `msg-${Date.now()}`;
    const newUserMessage: ChatMessage = {
      id: userMessageId,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedHistory = [...messages, newUserMessage];
    setMessages(updatedHistory);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Format messages for backend API
      const apiMessages = updatedHistory.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const applicationContext = selectedApp
        ? {
            company: selectedApp.company,
            role: selectedApp.role,
            status: selectedApp.status,
            location: selectedApp.location,
            salary: selectedApp.salary,
            notes: selectedApp.notes,
            jobUrl: selectedApp.jobUrl,
          }
        : null;

      const response = await sendChatMessage({
        messages: apiMessages,
        model,
        role,
        applicationContext,
      });

      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'model',
        content: response.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: response.model,
        roleUsed: response.role,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error('Chat error:', err);
      toastError(err.message || 'Failed to get response from Gemini.');
      const errorMessage: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        role: 'model',
        content: `*Error generating response:* ${err.message || 'Please check your connection and try again.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: model,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 50);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    success('Copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    if (window.confirm('Clear conversation history?')) {
      setMessages([
        {
          id: `welcome-${Date.now()}`,
          role: 'model',
          content: `**Conversation reset.** I'm ready for new questions as your **${ROLE_CONFIGS[role].title}**. How can I help you today?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          modelUsed: model,
          roleUsed: role,
        },
      ]);
      success('Chat history cleared');
    }
  };

  const handleExportTranscript = () => {
    const transcript = messages
      .map(
        (m) =>
          `[${m.timestamp}] ${m.role === 'user' ? 'YOU' : `GEMINI (${m.modelUsed || model})`}:\n${m.content}\n\n`
      )
      .join('---\n\n');

    const blob = new Blob([transcript], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `career-coach-transcript-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    success('Transcript downloaded');
  };

  const handleAppendToNotes = async (content: string) => {
    if (!selectedApp) {
      toastError('Please select an application first to save notes to it.');
      return;
    }
    try {
      const updatedNotes = selectedApp.notes
        ? `${selectedApp.notes}\n\n--- [AI Career Advice (${new Date().toLocaleDateString()})] ---\n${content}`
        : `--- [AI Career Advice (${new Date().toLocaleDateString()})] ---\n${content}`;

      await updateApplication(selectedApp.id, { notes: updatedNotes });
      success(`Saved advice to ${selectedApp.company} notes`);
    } catch (err: any) {
      toastError('Failed to save to application notes');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Header & Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <img
              src="/src/assets/images/ai_coach_avatar_1788110475936.jpg"
              alt="Gemini AI Coach"
              className="w-9 h-9 rounded-xl object-cover shadow-sm border border-slate-200 dark:border-slate-700"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                Gemini Career & Interview Coach
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Multi-turn AI career advisor, mock interview simulator, and application strategist.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="chat-export-btn"
            onClick={handleExportTranscript}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
            title="Download Transcript"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Chat</span>
          </button>
          <button
            id="chat-clear-btn"
            onClick={handleClearChat}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors shadow-2xs"
            title="Reset Conversation"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Control Strip: Role Personas, Models, and Application Context */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Role Persona Selector */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Role Persona & System Instruction
            </span>
            <span className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
              {ROLE_CONFIGS[role].title}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(Object.keys(ROLE_CONFIGS) as ChatRole[]).map((r) => {
              const conf = ROLE_CONFIGS[r];
              const isSelected = role === r;
              return (
                <button
                  key={r}
                  id={`role-btn-${r}`}
                  onClick={() => setRole(r)}
                  className={`flex flex-col items-start p-2.5 rounded-lg border text-left transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/40 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center mb-1.5 ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {conf.icon}
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                    {conf.title}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {ROLE_CONFIGS[role].description}
          </p>
        </div>

        {/* Model & Job Context Selector */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5">
          {/* Model selection */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1.5">
              Gemini Model Engine
            </label>
            <div className="relative">
              <select
                id="gemini-model-select"
                value={model}
                onChange={(e) => setModel(e.target.value as GeminiModelId)}
                className="w-full pl-3 pr-8 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {MODEL_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} ({m.tag})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Connected Application Context */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1.5">
              Active Job Context (Optional)
            </label>
            <div className="relative">
              <select
                id="application-context-select"
                value={selectedAppId}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="w-full pl-3 pr-8 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="">-- General Search (No Job Linked) --</option>
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.company} — {app.role} ({app.status})
                  </option>
                ))}
              </select>
            </div>
            {selectedApp && (
              <div className="mt-2 p-2 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/40 text-[11px] flex items-center justify-between text-blue-800 dark:text-blue-300">
                <span className="truncate">
                  Linked to <strong>{selectedApp.company}</strong> ({selectedApp.status})
                </span>
                <button
                  onClick={() => setSelectedAppId('')}
                  className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Unlink
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Suggested Prompt Chips */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Suggested Prompts for {ROLE_CONFIGS[role].title}:
        </span>
        <div className="flex flex-wrap gap-2">
          {ROLE_CONFIGS[role].samplePrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              className="text-left text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 px-3 py-1.5 rounded-full transition-all text-slate-700 dark:text-slate-300 shadow-2xs"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Thread Container */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col h-[560px] overflow-hidden">
        {/* Messages List Area */}
        <div
          id="chat-messages-thread"
          className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-slate-50/40 dark:bg-slate-950/40"
        >
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar */}
                <div
                  className={`w-7 h-7 rounded-full overflow-hidden flex items-center justify-center shrink-0 shadow-xs text-xs font-bold ${
                    isUser
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-900 border border-slate-700'
                  }`}
                >
                  {isUser ? (
                    <User className="w-4 h-4" />
                  ) : (
                    <img
                      src="/src/assets/images/ai_coach_avatar_1788110475936.jpg"
                      alt="Gemini"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>

                {/* Message Body */}
                <div className="space-y-1.5 max-w-[85%] sm:max-w-[90%]">
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <span className="font-semibold">
                      {isUser ? 'You' : `Gemini Coach`}
                    </span>
                    {msg.modelUsed && (
                      <span className="px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono text-[9px]">
                        {msg.modelUsed}
                      </span>
                    )}
                    <span>{msg.timestamp}</span>
                  </div>

                  <div
                    className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed border ${
                      isUser
                        ? 'bg-blue-600 text-white border-blue-600 rounded-tr-xs shadow-xs'
                        : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800 rounded-tl-xs shadow-xs'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <div className="space-y-2">
                        <div className="markdown-body prose dark:prose-invert prose-xs max-w-none">
                          <Markdown>{msg.content}</Markdown>
                        </div>

                        {/* Action buttons on AI messages */}
                        <div className="flex items-center gap-2 pt-2 mt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                          <button
                            onClick={() => handleCopy(msg.content, msg.id)}
                            className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                            title="Copy text"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                                <span className="text-emerald-500">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          {selectedApp && (
                            <button
                              onClick={() => handleAppendToNotes(msg.content)}
                              className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              <Building2 className="w-3.5 h-3.5" />
                              <span>Save to {selectedApp.company} notes</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Loading bubble */}
          {isLoading && (
            <div className="flex gap-3 max-w-3xl mr-auto">
              <div className="w-7 h-7 rounded-full overflow-hidden bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                <img
                  src="/src/assets/images/ai_coach_avatar_1788110475936.jpg"
                  alt="Thinking"
                  className="w-full h-full object-cover animate-pulse"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-tl-xs p-4 shadow-xs">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                  <span>Thinking with {model}...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-end gap-2"
          >
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                id="chat-input-textarea"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Ask ${ROLE_CONFIGS[role].title} anything... (Shift+Enter for newline)`}
                rows={2}
                disabled={isLoading}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none transition-all"
              />
            </div>

            <button
              type="submit"
              id="chat-send-btn"
              disabled={!inputMessage.trim() || isLoading}
              className="p-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
              title="Send Message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400">
            <span>Powered by Google Gemini 3.5 & 3.1 Pro/Lite models</span>
            <span>Press Enter to send</span>
          </div>
        </div>
      </div>
    </div>
  );
};
