import React, { useState } from 'react';
import { CalendarClock, CheckCircle2, Loader2, RefreshCw, AlertCircle, Wind, ShieldAlert } from 'lucide-react';
import type {
  CompletedAction,
  DailyPlanResponse,
  EnvironmentSnapshot,
  FamilyProfile,
} from '../../types/breathewise';
import { generateDailyPlan } from '../../services/api';
import { formatDisplayTimestamp } from '../../utils/aqi';

interface DailyPlannerViewProps {
  snapshot: EnvironmentSnapshot | null;
  profile: FamilyProfile;
  plan: DailyPlanResponse | null;
  onPlanGenerated: (plan: DailyPlanResponse) => void;
  completedActions: CompletedAction[];
  onLogAction: (title: string, category: CompletedAction['category']) => void;
}

const FOCUS_MODES = [
  'Standard Family Routine',
  'School & Commute Focus',
  'High-Smog Stay-In Plan',
  'Active Outdoor Window Finder',
];

export function DailyPlannerView({
  snapshot,
  profile,
  plan,
  onPlanGenerated,
  completedActions,
  onLogAction,
}: DailyPlannerViewProps) {
  const [focusMode, setFocusMode] = useState(FOCUS_MODES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!snapshot) return;
    setLoading(true);
    setError(null);
    try {
      const result = await generateDailyPlan(snapshot, profile, focusMode);
      onPlanGenerated(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate AI daily plan.');
    } finally {
      setLoading(false);
    }
  };

  if (!snapshot) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Please select a city on the Dashboard first so Gemini can plan around your live air quality and weather.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-slate-900">AI Daily Air-Smart Planner</h2>
            <p className="text-sm text-slate-600">
              Morning-to-night schedule tailored to {snapshot.location.name} (US AQI{' '}
              <span className="font-mono tabular-nums">{snapshot.airQuality.usAqi ?? 'Unavailable'}</span>) and{' '}
              {profile.householdName}.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            <span>{loading ? 'Generating Routine...' : plan ? 'Regenerate Daily Plan' : 'Generate Daily Plan'}</span>
          </button>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="radiogroup"
          aria-label="Planning routine focus mode"
        >
          <span className="text-xs font-medium text-slate-500 mr-1">Focus:</span>
          {FOCUS_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={focusMode === mode}
              onClick={() => setFocusMode(mode)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                focusMode === mode
                  ? 'border-teal-600 bg-teal-50 text-teal-900 font-semibold'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={handleGenerate}
              className="text-xs font-semibold underline hover:no-underline"
            >
              Retry
            </button>
          </div>
        )}
      </div>

      {loading && (
        <div className="space-y-4" aria-busy="true">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ))}
        </div>
      )}

      {!loading && !plan && !error && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
          <CalendarClock className="mx-auto h-9 w-9 text-teal-700" />
          <h3 className="font-display text-lg font-semibold text-slate-900">Ready to Build Today’s Routine</h3>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Click <strong>Generate Daily Plan</strong> above to have Gemini analyze your 36-hour Open-Meteo AQI
            curve, wind speed, and household ages into five practical day blocks.
          </p>
        </div>
      )}

      {!loading && plan && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-teal-200/80 bg-emerald-50/40 p-6 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-teal-800">
              <span className="font-semibold">{plan.focusMode}</span>
              <span className="font-mono tabular-nums">Generated {formatDisplayTimestamp(plan.generatedAt)}</span>
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900">{plan.headline}</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{plan.dailySummary}</p>
          </div>

          <div className="space-y-4">
            {plan.blocks.map((block, index) => {
              const actionTitle = `${block.period}: ${block.title}`;
              const isDone = completedActions.some((a) => a.title === actionTitle);

              return (
                <div
                  key={`${block.period}_${index}`}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-teal-800 font-mono tabular-nums">
                        {block.period} · {block.timeWindow}
                      </div>
                      <h4 className="font-display text-lg font-semibold text-slate-900 mt-0.5">{block.title}</h4>
                    </div>

                    <button
                      type="button"
                      onClick={() => !isDone && onLogAction(actionTitle, 'planner')}
                      disabled={isDone}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isDone
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-teal-500 hover:text-teal-800'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isDone ? 'Completed' : 'Mark Completed'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-slate-100">
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-slate-500">Recommended Activity</div>
                      <p className="text-sm text-slate-800 leading-relaxed">{block.recommendedActivity}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-slate-500">Safer / Low-Exposure Alternative</div>
                      <p className="text-sm text-slate-800 leading-relaxed">{block.saferAlternative}</p>
                    </div>
                    <div className="space-y-1 flex items-start gap-2">
                      <ShieldAlert className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs font-semibold text-slate-500">Exposure Precaution</div>
                        <p className="text-xs text-slate-600 leading-relaxed">{block.exposureGuidance}</p>
                      </div>
                    </div>
                    <div className="space-y-1 flex items-start gap-2">
                      <Wind className="h-4 w-4 text-sky-600 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs font-semibold text-slate-500">Ventilation Note</div>
                        <p className="text-xs text-slate-600 leading-relaxed">{block.ventilationTip}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {plan.dataCaveats.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 space-y-1">
              <div className="font-semibold text-slate-700">Data &amp; Safety Notes</div>
              <ul className="list-disc pl-4 space-y-0.5">
                {plan.dataCaveats.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
