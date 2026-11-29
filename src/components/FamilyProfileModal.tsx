import React, { useState } from 'react';
import { X, Users, ShieldCheck } from 'lucide-react';
import type { AgeGroup, FamilyProfile, IndoorFeature, LifestylePreference } from '../types/breathewise';
import { useEscapeKey, useFocusTrap } from '../utils/a11y';

interface FamilyProfileModalProps {
  isOpen: boolean;
  profile: FamilyProfile;
  onSave: (updated: FamilyProfile) => void;
  onClose: () => void;
}

const AGE_OPTIONS: Array<{ id: AgeGroup; label: string; detail: string }> = [
  { id: 'infants_toddlers', label: 'Infants & Toddlers', detail: 'Ages 0–4' },
  { id: 'children', label: 'School-Age Children', detail: 'Ages 5–17' },
  { id: 'adults', label: 'Adults', detail: 'Ages 18–64' },
  { id: 'older_adults', label: 'Older Adults', detail: 'Ages 65+' },
];

const LIFESTYLE_OPTIONS: Array<{ id: LifestylePreference; label: string }> = [
  { id: 'public_transit', label: 'Public Transit Commuter' },
  { id: 'walking_school', label: 'Walking / School Drop-Off' },
  { id: 'outdoor_exercise', label: 'Outdoor Exercise / Running' },
  { id: 'cycling', label: 'Urban Cycling' },
  { id: 'work_from_home', label: 'Mostly Work / Study at Home' },
];

const INDOOR_OPTIONS: Array<{ id: IndoorFeature; label: string }> = [
  { id: 'hepa_purifier', label: 'Portable HEPA Air Purifier' },
  { id: 'kitchen_exhaust', label: 'Vented Kitchen Exhaust Hood' },
  { id: 'cross_ventilation', label: 'Windows Open for Cross-Ventilation' },
  { id: 'gas_cooking', label: 'Gas Stove Cooking' },
  { id: 'solid_fuel_heating', label: 'Wood / Fireplace / Solid Fuel' },
];

export function FamilyProfileModal({ isOpen, profile, onSave, onClose }: FamilyProfileModalProps) {
  const [draft, setDraft] = useState<FamilyProfile>(profile);
  useEscapeKey(onClose, isOpen);
  const modalRef = useFocusTrap<HTMLDivElement>(isOpen);

  if (!isOpen) return null;

  const toggleItem = <T extends string>(list: T[], item: T): T[] =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...draft,
      householdName: draft.householdName.trim() || 'My Household',
      householdSize: Math.max(1, Math.min(15, Number(draft.householdSize) || 1)),
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden focus:outline-none"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-teal-700" aria-hidden="true" />
            <div>
              <h2 id="profile-modal-title" className="text-lg font-semibold text-slate-900">
                Household Air Profile
              </h2>
              <p className="text-xs text-slate-500">
                Personalizes your daily routines and protection guidance without collecting sensitive medical records.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            aria-label="Close profile dialog"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="household-name">
                Household Label
              </label>
              <input
                id="household-name"
                type="text"
                maxLength={40}
                value={draft.householdName}
                onChange={(e) => setDraft({ ...draft, householdName: e.target.value })}
                placeholder="e.g., Chen Family Home"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="household-size">
                Household Size
              </label>
              <input
                id="household-size"
                type="number"
                min={1}
                max={15}
                value={draft.householdSize}
                onChange={(e) => setDraft({ ...draft, householdSize: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              />
            </div>
          </div>

          <div>
            <span id="age-groups-label" className="block text-xs font-semibold text-slate-700 mb-2">
              Age Groups in Household
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="group" aria-labelledby="age-groups-label">
              {AGE_OPTIONS.map((opt) => {
                const active = draft.ageGroups.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraft({ ...draft, ageGroups: toggleItem(draft.ageGroups, opt.id) })}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      active
                        ? 'border-teal-600 bg-teal-50/70 text-teal-950 font-medium'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-sm font-medium">{opt.label}</span>
                    <span className="text-xs text-slate-500">{opt.detail}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span id="lifestyle-label" className="block text-xs font-semibold text-slate-700 mb-2">
              Daily Routines & Mobility
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-labelledby="lifestyle-label">
              {LIFESTYLE_OPTIONS.map((opt) => {
                const active = draft.lifestylePreferences.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        lifestylePreferences: toggleItem(draft.lifestylePreferences, opt.id),
                      })
                    }
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      active
                        ? 'border-teal-600 bg-teal-700 text-white font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span id="indoor-features-label" className="block text-xs font-semibold text-slate-700 mb-2">
              Home Ventilation & Appliances
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-labelledby="indoor-features-label">
              {INDOOR_OPTIONS.map((opt) => {
                const active = draft.indoorFeatures.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        indoorFeatures: toggleItem(draft.indoorFeatures, opt.id),
                      })
                    }
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      active
                        ? 'border-sky-600 bg-sky-700 text-white font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span id="caution-pref-label" className="block text-xs font-semibold text-slate-700 mb-2">
              General Precaution Preference
            </span>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
              role="radiogroup"
              aria-labelledby="caution-pref-label"
            >
              <button
                type="button"
                role="radio"
                aria-checked={draft.cautionPreference === 'standard'}
                onClick={() => setDraft({ ...draft, cautionPreference: 'standard' })}
                className={`rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  draft.cautionPreference === 'standard'
                    ? 'border-teal-600 bg-teal-50/70 font-medium'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="text-sm font-medium text-slate-900">Standard Guidance</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Follow standard EPA/WHO AQI activity thresholds for your age groups.
                </div>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={draft.cautionPreference === 'extra_precaution'}
                onClick={() => setDraft({ ...draft, cautionPreference: 'extra_precaution' })}
                className={`rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  draft.cautionPreference === 'extra_precaution'
                    ? 'border-teal-600 bg-teal-50/70 font-medium'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="text-sm font-medium text-slate-900">Extra Precaution</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Lower sensitivity trigger thresholds (flags moderate air earlier at AQI &gt; 80).
                </div>
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-xs text-emerald-900">
            <ShieldCheck className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
            <span>
              Privacy first: BreatheWise AI stores your household preferences locally in your browser and never asks for
              diagnoses, prescriptions, or personal health records.
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              Save Household Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
