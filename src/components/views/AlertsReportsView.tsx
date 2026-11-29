import React, { useMemo, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Trash2,
  Sparkles,
  Loader2,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import type {
  CompletedAction,
  EnvironmentSnapshot,
  FamilyProfile,
  HabitCheckin,
  WeeklyReportResponse,
} from '../../types/breathewise';
import { generateWeeklyReport } from '../../services/api';
import { formatDisplayTimestamp } from '../../utils/aqi';
import { FormattedMessage } from '../FormattedMessage';

interface AlertsReportsViewProps {
  snapshot: EnvironmentSnapshot | null;
  profile: FamilyProfile;
  alertThreshold: number;
  onChangeThreshold: (threshold: number) => void;
  completedActions: CompletedAction[];
  onRemoveAction: (id: string) => void;
  onClearActions: () => void;
  habitCheckin: HabitCheckin;
  onSaveHabitCheckin: (updated: HabitCheckin) => void;
  weeklyCo2eKg: number;
}

export function AlertsReportsView({
  snapshot,
  profile,
  alertThreshold,
  onChangeThreshold,
  completedActions,
  onRemoveAction,
  onClearActions,
  habitCheckin,
  onSaveHabitCheckin,
  weeklyCo2eKg,
}: AlertsReportsViewProps) {
  const [draftHabit, setDraftHabit] = useState<HabitCheckin>(habitCheckin);
  const [savedNotice, setSavedNotice] = useState(false);
  const [report, setReport] = useState<WeeklyReportResponse | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const forecastAlerts = useMemo(() => {
    if (!snapshot) return [];
    const alerts: Array<{ title: string; detail: string; severity: 'high' | 'moderate' }> = [];

    if (snapshot.airQuality.usAqi !== null && snapshot.airQuality.usAqi >= alertThreshold) {
      alerts.push({
        title: `Current US AQI (${snapshot.airQuality.usAqi}) meets or exceeds your ${alertThreshold} alert threshold`,
        detail: `In ${snapshot.location.name}, consider shifting prolonged outdoor exertion indoors and keeping windows closed.`,
        severity: snapshot.airQuality.usAqi > 150 ? 'high' : 'moderate',
      });
    }

    const peakForecast = snapshot.hourly
      .filter((h) => h.isForecast && h.usAqi !== null && h.usAqi >= alertThreshold)
      .slice(0, 3);

    if (peakForecast.length > 0) {
      const maxPoint = peakForecast.reduce((a, b) => ((b.usAqi ?? 0) > (a.usAqi ?? 0) ? b : a));
      alerts.push({
        title: `Forecast AQI peak around ${maxPoint.label} (est. US AQI ${maxPoint.usAqi})`,
        detail: `Plan school runs or outdoor errands before or after this window if schedules allow.`,
        severity: (maxPoint.usAqi ?? 0) > 150 ? 'high' : 'moderate',
      });
    }

    if (snapshot.weather.windSpeedKmh !== null && snapshot.weather.windSpeedKmh < 6) {
      alerts.push({
        title: `Low Wind Stagnation Risk (${snapshot.weather.windSpeedKmh.toFixed(1)} km/h)`,
        detail: `Light winds slow winter particulate dispersion; avoid idling vehicles and run kitchen exhaust while cooking.`,
        severity: 'moderate',
      });
    }

    return alerts;
  }, [snapshot, alertThreshold]);

  const carTripReduction = draftHabit.baselineCarTripsPerWeek - draftHabit.currentCarTripsPerWeek;
  const ventilationGain = draftHabit.currentVentilationCheckedDays - draftHabit.baselineVentilationCheckedDays;
  const dustingGain = draftHabit.currentDampDustingPerWeek - draftHabit.baselineDampDustingPerWeek;

  const handleSaveHabits = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { ...draftHabit, updatedAt: new Date().toISOString() };
    onSaveHabitCheckin(updated);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleGenerateReflection = async () => {
    setReportLoading(true);
    setReportError(null);
    const habitSummary = `Weekly solo car trips changed from ${habitCheckin.baselineCarTripsPerWeek} to ${habitCheckin.currentCarTripsPerWeek}. Days checking AQI before ventilating changed from ${habitCheckin.baselineVentilationCheckedDays} to ${habitCheckin.currentVentilationCheckedDays}. Damp dusting sessions changed from ${habitCheckin.baselineDampDustingPerWeek} to ${habitCheckin.currentDampDustingPerWeek}.`;

    try {
      const res = await generateWeeklyReport({
        snapshot,
        profile,
        completedCount: completedActions.length,
        totalCo2eKg: weeklyCo2eKg,
        habitDeltaSummary: habitSummary,
      });
      setReport(res);
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Could not generate AI summary.');
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Threshold Alerts */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-800">
              <BellRing className="h-4 w-4" />
              <span>Real-Time &amp; Forecast Pollution Alerts</span>
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900">Alerts &amp; Weekly Reports</h2>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="alert-threshold" className="text-xs font-medium text-slate-600 whitespace-nowrap">
              Alert Threshold (US AQI):
            </label>
            <input
              id="alert-threshold"
              type="range"
              min={50}
              max={200}
              step={10}
              value={alertThreshold}
              aria-valuemin={50}
              aria-valuemax={200}
              aria-valuenow={alertThreshold}
              aria-valuetext={`${alertThreshold} US AQI`}
              aria-label="Alert Threshold (US AQI)"
              onChange={(e) => onChangeThreshold(Number(e.target.value))}
              className="w-32 accent-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
            />
            <span className="font-mono text-sm font-semibold text-teal-800 tabular-nums w-10">
              {alertThreshold}
            </span>
          </div>
        </div>

        {forecastAlerts.length === 0 ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm text-emerald-900">
            No active threshold alerts for {snapshot ? snapshot.location.name : 'your city'} at US AQI ≥{' '}
            {alertThreshold}.
          </div>
        ) : (
          <div className="space-y-2.5">
            {forecastAlerts.map((alert, i) => (
              <div
                key={i}
                className={`rounded-xl border px-4 py-3 ${
                  alert.severity === 'high'
                    ? 'border-rose-200 bg-rose-50 text-rose-950'
                    : 'border-amber-200 bg-amber-50 text-amber-950'
                }`}
              >
                <div className="text-sm font-semibold">{alert.title}</div>
                <p className="text-xs mt-0.5 opacity-90">{alert.detail}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Before / After Habit Tracking */}
      <form onSubmit={handleSaveHabits} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-800">
              <TrendingUp className="h-4 w-4" />
              <span>Before / After Habit Tracking</span>
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900">Household Routine Shift</h3>
          </div>
          <div className="flex items-center gap-3">
            {savedNotice && <span className="text-xs font-medium text-emerald-700">Saved locally</span>}
            <button
              type="submit"
              className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            >
              Save Habit Log
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-700">Solo Car Trips / Week</div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-[11px] text-slate-500">
                Before
                <input
                  type="number"
                  min={0}
                  max={40}
                  aria-label="Baseline solo car trips per week"
                  value={draftHabit.baselineCarTripsPerWeek}
                  onChange={(e) =>
                    setDraftHabit({ ...draftHabit, baselineCarTripsPerWeek: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                />
              </label>
              <label className="text-[11px] text-slate-500">
                Current
                <input
                  type="number"
                  min={0}
                  max={40}
                  aria-label="Current solo car trips per week"
                  value={draftHabit.currentCarTripsPerWeek}
                  onChange={(e) =>
                    setDraftHabit({ ...draftHabit, currentCarTripsPerWeek: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                />
              </label>
            </div>
            <div className="text-xs font-medium text-teal-800 font-mono tabular-nums">
              {carTripReduction >= 0
                ? `${carTripReduction} fewer solo car trips/wk`
                : `${Math.abs(carTripReduction)} more trips/wk`}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-700">AQI-Checked Ventilation Days / Wk</div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-[11px] text-slate-500">
                Before
                <input
                  type="number"
                  min={0}
                  max={7}
                  aria-label="Baseline ventilation checked days per week"
                  value={draftHabit.baselineVentilationCheckedDays}
                  onChange={(e) =>
                    setDraftHabit({ ...draftHabit, baselineVentilationCheckedDays: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                />
              </label>
              <label className="text-[11px] text-slate-500">
                Current
                <input
                  type="number"
                  min={0}
                  max={7}
                  aria-label="Current ventilation checked days per week"
                  value={draftHabit.currentVentilationCheckedDays}
                  onChange={(e) =>
                    setDraftHabit({ ...draftHabit, currentVentilationCheckedDays: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                />
              </label>
            </div>
            <div className="text-xs font-medium text-teal-800 font-mono tabular-nums">
              {ventilationGain >= 0 ? `+${ventilationGain} days/wk checking AQI first` : `${ventilationGain} days/wk`}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-700">Damp Dusting Sessions / Week</div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-[11px] text-slate-500">
                Before
                <input
                  type="number"
                  min={0}
                  max={14}
                  aria-label="Baseline damp dusting sessions per week"
                  value={draftHabit.baselineDampDustingPerWeek}
                  onChange={(e) =>
                    setDraftHabit({ ...draftHabit, baselineDampDustingPerWeek: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                />
              </label>
              <label className="text-[11px] text-slate-500">
                Current
                <input
                  type="number"
                  min={0}
                  max={14}
                  aria-label="Current damp dusting sessions per week"
                  value={draftHabit.currentDampDustingPerWeek}
                  onChange={(e) =>
                    setDraftHabit({ ...draftHabit, currentDampDustingPerWeek: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                />
              </label>
            </div>
            <div className="text-xs font-medium text-teal-800 font-mono tabular-nums">
              {dustingGain >= 0 ? `+${dustingGain} damp-clean sessions/wk` : `${dustingGain} sessions/wk`}
            </div>
          </div>
        </div>
      </form>

      {/* AI Weekly Summary + Saved Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">AI Weekly Summary</h3>
              <p className="text-xs text-slate-500">
                Synthesizes your logged actions, CO₂e calculator, and habit shifts.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerateReflection}
              disabled={reportLoading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {reportLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              <span>{reportLoading ? 'Summarizing...' : 'Generate Summary'}</span>
            </button>
          </div>

          {reportError && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{reportError}</span>
              </div>
              <button type="button" onClick={handleGenerateReflection} className="font-semibold underline">
                Retry
              </button>
            </div>
          )}

          {report ? (
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <div className="text-sm text-slate-800 leading-relaxed">
                <FormattedMessage content={report.summary} />
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600">
                {report.highlights.map((h, i) => (
                  <li key={i}>
                    <FormattedMessage content={h} />
                  </li>
                ))}
              </ul>
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 text-xs text-emerald-950">
                <strong>Next Week Focus:</strong> <FormattedMessage content={report.nextWeekFocus} />
              </div>
            </div>
          ) : (
            <div className="border-t border-slate-100 pt-4 text-xs text-slate-500">
              Click <strong>Generate Summary</strong> to create a Gemini reflection based on{' '}
              <span className="font-mono tabular-nums">{completedActions.length}</span> logged actions and{' '}
              <span className="font-mono tabular-nums">{weeklyCo2eKg.toFixed(1)} kg CO₂e/wk</span> calculated savings.
            </div>
          )}
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Saved &amp; Completed Actions ({completedActions.length})
              </h3>
              <p className="text-xs text-slate-500">Actions persisted in your browser</p>
            </div>
            {completedActions.length > 0 && (
              <button
                type="button"
                onClick={onClearActions}
                className="text-xs font-medium text-slate-500 hover:text-rose-700 transition-colors"
              >
                Clear All
              </button>
            )}
          </div>

          {completedActions.length === 0 ? (
            <p className="text-xs text-slate-500 border-t border-slate-100 pt-4">
              No actions logged yet. Mark items done in the AI Daily Planner, Indoor Assistant, Family Protection
              Center, or Sustainable Alternatives to track them here.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {completedActions.map((act) => (
                <div key={act.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-900">{act.title}</div>
                      <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                        {act.category} · {act.locationName} · {formatDisplayTimestamp(act.completedAt)}
                        {act.estimatedCo2eKg ? ` · -${act.estimatedCo2eKg} kg CO₂e` : ''}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveAction(act.id)}
                    aria-label="Remove logged action"
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
