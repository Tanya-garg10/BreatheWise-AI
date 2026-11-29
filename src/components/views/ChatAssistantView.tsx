import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Trash2, AlertCircle, MessageSquare } from 'lucide-react';
import type { ChatMessage, EnvironmentSnapshot, FamilyProfile } from '../../types/breathewise';
import { sendAiChat } from '../../services/api';
import { formatDisplayTimestamp } from '../../utils/aqi';
import { FormattedMessage } from '../FormattedMessage';

interface ChatAssistantViewProps {
  snapshot: EnvironmentSnapshot | null;
  profile: FamilyProfile;
  messages: ChatMessage[];
  onMessagesChange: (messages: ChatMessage[]) => void;
}

const STARTER_QUESTIONS = [
  'Is it safe for children to play outside right now?',
  'When is the lowest-pollution window to air out our bedroom today?',
  'How do wind speed and temperature affect smog in my city today?',
  'What are low-cost ways to cut indoor cooking particles tonight?',
];

export function ChatAssistantView({
  snapshot,
  profile,
  messages,
  onMessagesChange,
}: ChatAssistantViewProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const submitPrompt = async (promptText: string, appendUser = true) => {
    const clean = promptText.trim();
    if (!clean || loading) return;

    setError(null);
    setLastFailedPrompt(null);

    const nextMessages = appendUser
      ? [
          ...messages,
          {
            id: `u_${Date.now()}`,
            role: 'user' as const,
            content: clean,
            timestamp: new Date().toISOString(),
          },
        ]
      : messages;

    if (appendUser) {
      onMessagesChange(nextMessages);
      setInput('');
    }

    setLoading(true);
    try {
      const res = await sendAiChat({
        message: clean,
        history: nextMessages.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
        snapshot,
        profile,
      });

      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: res.timestamp,
        contextSnapshot: snapshot
          ? `${snapshot.location.name} · US AQI ${snapshot.airQuality.usAqi ?? 'N/A'}`
          : 'No live city selected',
      };
      onMessagesChange([...nextMessages, assistantMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach BreatheWise AI.');
      setLastFailedPrompt(clean);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white flex flex-col h-[calc(100vh-11rem)] min-h-[520px] overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
        <div className="space-y-0.5">
          <h2 className="font-display text-lg font-bold text-slate-900">BreatheWise AI Chat Assistant</h2>
          <p className="text-xs text-slate-500">
            {snapshot
              ? `Grounded in ${snapshot.location.name} live telemetry (US AQI ${
                  snapshot.airQuality.usAqi ?? 'Unavailable'
                }) · Household size ${profile.householdSize}`
              : 'No location telemetry loaded yet — general air quality guidance only'}
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onMessagesChange([]);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Chat</span>
          </button>
        )}
      </div>

      {/* Messages Viewport */}
      <div
        className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAFBF9]/60"
        role="log"
        aria-live="polite"
        aria-label="Conversation messages"
      >
        {messages.length === 0 ? (
          <div className="max-w-xl mx-auto py-8 text-center space-y-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              <MessageSquare className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Ask About Today’s Air &amp; Household Routines
              </h3>
              <p className="text-sm text-slate-600">
                Answers use your real Open-Meteo metrics and family profile. BreatheWise AI provides informational
                guidance—not medical diagnoses.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
              {STARTER_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => submitPrompt(q)}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs font-medium text-slate-700 hover:border-teal-400 hover:bg-teal-50/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-teal-700 text-white whitespace-pre-wrap'
                    : 'border border-slate-200 bg-white text-slate-800'
                }`}
              >
                {msg.role === 'user' ? (
                  msg.content
                ) : (
                  <FormattedMessage content={msg.content} />
                )}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 font-mono tabular-nums px-1">
                {msg.role === 'user' ? 'You' : 'BreatheWise AI'} · {formatDisplayTimestamp(msg.timestamp)}
                {msg.contextSnapshot ? ` · ${msg.contextSnapshot}` : ''}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 text-xs text-slate-500"
          >
            <Loader2 className="h-4 w-4 animate-spin text-teal-700" aria-hidden="true" />
            <span>Thinking with live Open-Meteo context...</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
            {lastFailedPrompt && (
              <button
                type="button"
                onClick={() => submitPrompt(lastFailedPrompt, false)}
                className="font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded"
              >
                Retry
              </button>
            )}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitPrompt(input);
        }}
        className="border-t border-slate-200 bg-white p-4 flex items-center gap-3"
      >
        <label htmlFor="chat-user-input" className="sr-only">
          Ask about outdoor exercise, window timing, masks, or PM2.5
        </label>
        <input
          id="chat-user-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about outdoor exercise, window timing, masks, or PM2.5..."
          maxLength={1000}
          aria-label="Ask about outdoor exercise, window timing, masks, or PM2.5"
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message to AI assistant"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
