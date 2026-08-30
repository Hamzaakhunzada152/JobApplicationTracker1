import React, { useState, useRef, useEffect } from 'react';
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
  X,
  Copy,
  Check,
  RefreshCw,
  Maximize2,
  ChevronDown,
  Building2,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  targetApp?: JobApplication | null;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
  targetApp,
}) => {
  const { applications, updateApplication } = useApplications();
  const { success, error: toastError } = useToast();

  const [role, setRole] = useState<ChatRole>('advisor');
  const [model, setModel] = useState<GeminiModelId>('gemini-3.5-flash');
  const [selectedAppId, setSelectedAppId] = useState<string>(targetApp?.id || '');
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-drawer',
      role: 'model',
      content:
        "**Gemini Career Assistant ready.**\n\nHow can I help you today? Ask about interview questions, resume bullets, or outreach notes.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (targetApp?.id) {
      setSelectedAppId(targetApp.id);
    }
  }, [targetApp]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  const currentApp = applications.find((a) => a.id === selectedAppId) || targetApp;

  const handleSend = async (customText?: string) => {
    const text = (customText || inputMessage).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `drawer-user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await sendChatMessage({
        messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
        model,
        role,
        applicationContext: currentApp
          ? {
              company: currentApp.company,
              role: currentApp.role,
              status: currentApp.status,
              notes: currentApp.notes,
              location: currentApp.location,
              salary: currentApp.salary,
            }
          : null,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `drawer-ai-${Date.now()}`,
          role: 'model',
          content: response.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          modelUsed: response.model,
          roleUsed: response.role,
        },
      ]);
    } catch (err: any) {
      toastError(err.message || 'Gemini response failed');
      setMessages((prev) => [
        ...prev,
        {
          id: `drawer-err-${Date.now()}`,
          role: 'model',
          content: `*Error:* ${err.message || 'Unable to connect to Gemini.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    success('Copied');
    setTimeout(() => setCopiedId(null), 1500);
  };

  if (!isOpen) return null;

  return (
    <div
      id="ai-assistant-drawer"
      className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col transition-all duration-200"
    >
      {/* Header */}
      <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/src/assets/images/ai_coach_avatar_1788110475936.jpg"
            alt="Gemini"
            className="w-7 h-7 rounded-lg object-cover shadow-xs border border-slate-200 dark:border-slate-700"
            referrerPolicy="no-referrer"
          />
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white leading-none">
              AI Career Coach
            </h3>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">Gemini Powered</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Link
            to="/coach"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            title="Open Fullscreen Coach Page"
          >
            <Maximize2 className="w-4 h-4" />
          </Link>
          <button
            onClick={() => {
              setMessages([
                {
                  id: 'reset',
                  role: 'model',
                  content: 'Chat reset. How can I assist you?',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ]);
            }}
            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            title="Clear Chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            title="Close Drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mini Controls: Persona & Context */}
      <div className="p-2.5 bg-slate-100/70 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs">
        <div>
          <label className="block text-[9px] uppercase font-bold text-slate-500 mb-0.5">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as ChatRole)}
            className="w-full text-xs font-semibold py-1 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md"
          >
            <option value="advisor">Strategist</option>
            <option value="interviewer">Mock Interview</option>
            <option value="resume">Resume / ATS</option>
            <option value="outreach">Outreach</option>
          </select>
        </div>

        <div>
          <label className="block text-[9px] uppercase font-bold text-slate-500 mb-0.5">
            Model
          </label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value as GeminiModelId)}
            className="w-full text-xs font-semibold py-1 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md"
          >
            <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
            <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro</option>
            <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite</option>
          </select>
        </div>
      </div>

      {/* Target Application banner if active */}
      {currentApp && (
        <div className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/40 border-b border-blue-100 dark:border-blue-900/40 text-[11px] text-blue-700 dark:text-blue-300 flex items-center justify-between">
          <span className="truncate font-medium">
            Context: <strong>{currentApp.company}</strong> ({currentApp.role})
          </span>
          <button
            onClick={() => setSelectedAppId('')}
            className="text-[10px] text-blue-500 hover:underline uppercase font-bold ml-2"
          >
            Clear
          </button>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-slate-50/50 dark:bg-slate-950/50">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-2 text-xs ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              <div
                className={`w-6 h-6 rounded-full overflow-hidden flex items-center justify-center shrink-0 text-[10px] ${
                  isUser
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 border border-slate-700'
                }`}
              >
                {isUser ? (
                  <User className="w-3 h-3" />
                ) : (
                  <img
                    src="/src/assets/images/ai_coach_avatar_1788110475936.jpg"
                    alt="AI"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>

              <div className="max-w-[85%] space-y-1">
                <div
                  className={`p-3 rounded-xl border text-xs leading-relaxed ${
                    isUser
                      ? 'bg-blue-600 text-white border-blue-600 rounded-tr-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-200 dark:border-slate-800 rounded-tl-xs shadow-2xs'
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="markdown-body prose dark:prose-invert prose-xs max-w-none text-xs">
                        <Markdown>{msg.content}</Markdown>
                      </div>
                      <div className="flex items-center justify-end pt-1 border-t border-slate-100 dark:border-slate-800">
                        <button
                          onClick={() => handleCopy(msg.content, msg.id)}
                          className="text-[10px] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 inline-flex items-center gap-1"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
            <span>Thinking with {model}...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-1.5"
        >
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask AI Career Coach..."
            disabled={isLoading}
            className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-40"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
