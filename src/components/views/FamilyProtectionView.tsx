import React from 'react';
import { Shield, Users, AlertTriangle, CheckCircle2, Settings2 } from 'lucide-react';
import type { CompletedAction, EnvironmentSnapshot, FamilyProfile } from '../../types/breathewise';
import { formatMetric, getUsAqiCategory } from '../../utils/aqi';

interface FamilyProtectionViewProps {
  snapshot: EnvironmentSnapshot | null;
  profile: FamilyProfile;
  onEditProfile: () => void;
  completedActions: CompletedAction[];
  onLogAction: (title: string, category: CompletedAction['category']) => void;
}

export function FamilyProtectionView({
  snapshot,
  profile,
  onEditProfile,
  completedActions,
  onLogAction,
}: FamilyProtectionViewProps) {
  const usAqi = snapshot?.airQuality.usAqi ?? null;
  const pm25 = snapshot?.airQuality.pm25 ?? null;
  const category = getUsAqiCategory(usAqi);
  const highRisk = usAqi !== null && usAqi > 100;
  const severeRisk = usAqi !== null && usAqi > 150;

  const groups = [
    {
      id: 'children',
      active: profile.ageGroups.includes('children') || profile.ageGroups.includes('infants_toddlers'),
      title: 'Infants, Toddlers & School-Age Children',
      why: 'Children breathe faster per kilogram of body weight and spend active time at street-level exhaust height.',
      currentGuidance: severeRisk
        ? 'Move recess, sports, and stroller walks indoors today. Keep classroom/playroom windows closed and use damp-cleaned play surfaces.'
        : highRisk
          ? 'Shorten vigorous outdoor play; choose shaded park zones away from busy intersections and prioritize calm afternoon windows.'
          : 'Outdoor play is broadly safe under current levels. Prefer greenways away from idling pickup lanes.',
      actionLabel: 'Check child outdoor play window before afternoon pickup',
    },
    {
      id: 'adults',
      active: profile.ageGroups.includes('adults'),
      title: 'Working Adults & Commuters',
      why: 'Morning rush-hour commutes often coincide with winter temperature inversions when surface PM2.5 peaks.',
      currentGuidance: severeRisk
        ? 'Shift outdoor runs or cycling to indoor exercise. When commuting outdoors, a well-fitted N95/KF94/FFP2 respirator substantially reduces PM2.5 inhalation.'
        : highRisk
          ? 'Keep outdoor cardio moderate rather than maximal; avoid main arterial roads during peak commute hours.'
          : 'Normal outdoor activity is fine. Stay aware of hourly afternoon forecasts if exercising late.',
      actionLabel: 'Swap high-intensity outdoor workout for indoor session on AQI > 100 days',
    },
    {
      id: 'older_adults',
      active: profile.ageGroups.includes('older_adults'),
      title: 'Older Adults (65+) & Vulnerable Groups',
      why: 'Fine particles (PM2.5) and winter cold air together increase cardiovascular and respiratory strain.',
      currentGuidance: severeRisk
        ? 'Avoid prolonged outdoor errands; keep indoor spaces warm without unvented combustion, stay hydrated, and consult a clinician promptly if unusual shortness of breath or chest discomfort appears.'
        : highRisk
          ? 'Combine errands into midday hours when temperatures rise slightly and dispersion improves. Keep prescribed reliever plans accessible if applicable.'
          : 'Gentle outdoor walks are appropriate; dress warmly in cold air to reduce airway irritation.',
      actionLabel: 'Schedule older-adult errands during midday cleaner window',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-teal-800">
            <Users className="h-4 w-4" />
            <span>
              {profile.householdName} · {profile.householdSize} household members
            </span>
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900">Family Protection Center</h2>
          <p className="text-sm text-slate-600">
            General age-aware safeguards calibrated to{' '}
            {snapshot ? (
              <>
                {snapshot.location.name} (US AQI{' '}
                <span className="font-mono tabular-nums font-semibold">{usAqi ?? 'Unavailable'}</span> · PM2.5{' '}
                <span className="font-mono tabular-nums font-semibold">{formatMetric(pm25, 'µg/m³')}</span>)
              </>
            ) : (
              'your selected city'
            )}
            .
          </p>
        </div>

        <button
          type="button"
          onClick={onEditProfile}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Settings2 className="h-4 w-4 text-teal-700" />
          <span>Edit Family Profile</span>
        </button>
      </div>

      {highRisk && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-5 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-orange-700 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <div className="text-sm font-semibold text-orange-950">
              Elevated Exposure Advisory ({category.label})
            </div>
            <p className="text-xs text-orange-900 leading-relaxed">
              Current levels warrant extra care for children, older adults, pregnant individuals, and anyone with
              heart or lung sensitivities. BreatheWise AI provides informational guidance only—contact a healthcare
              professional for medical advice or symptoms.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {groups.map((group) => {
          const isLogged = completedActions.some((a) => a.title === group.actionLabel);
          return (
            <div
              key={group.id}
              className={`rounded-2xl border bg-white p-6 flex flex-col justify-between space-y-5 ${
                group.active ? 'border-teal-300' : 'border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Shield className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {group.active ? 'In your household' : 'General reference'}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900">{group.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{group.why}</p>
                <div className="border-t border-slate-100 pt-3">
                  <div className="text-xs font-semibold text-slate-700 mb-1">Today’s Practical Guidance</div>
                  <p className="text-sm text-slate-700 leading-relaxed">{group.currentGuidance}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => !isLogged && onLogAction(group.actionLabel, 'protection')}
                disabled={isLogged}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                  isLogged
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-teal-500 hover:text-teal-800'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{isLogged ? 'Precaution Logged' : 'Log Precaution Taken'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
