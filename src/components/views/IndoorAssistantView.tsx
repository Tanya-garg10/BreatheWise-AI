import React, { useState } from 'react';
import {
  Home,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Info,
  Wind,
  Sparkles,
} from 'lucide-react';
import type {
  CompletedAction,
  EnvironmentSnapshot,
  FamilyProfile,
  IndoorAdviceResponse,
  IndoorRoom,
} from '../../types/breathewise';
import { generateIndoorAdvice } from '../../services/api';

interface IndoorAssistantViewProps {
  snapshot: EnvironmentSnapshot | null;
  profile: FamilyProfile;
  completedActions: CompletedAction[];
  onLogAction: (title: string, category: CompletedAction['category']) => void;
}

const ROOMS: IndoorRoom[] = ['Bedroom', 'Kitchen', 'Living Room', 'Study / Nursery'];

const PRACTICAL_CHECKLIST = [
  {
    id: 'damp_dusting',
    title: 'Damp-wipe windowsills and floors instead of dry sweeping',
    detail: 'Dry brooms and feather dusters re-suspend settled fine PM2.5 back into breathing height.',
  },
  {
    id: 'kitchen_hood',
    title: 'Run kitchen exhaust or crack a nearby window 10 min after gas/oil cooking',
    detail: 'Cooking ultrafine particles and NO2 often exceed outdoor winter smog briefly indoors.',
  },
  {
    id: 'door_draft',
    title: 'Place a rolled towel or weatherstrip under exterior door gaps during smog peaks',
    detail: 'Low-cost sealing slows outdoor particulate infiltration when AQI exceeds 150.',
  },
  {
    id: 'shoe_entry',
    title: 'Keep outdoor shoes and coats at the entryway',
    detail: 'Prevents tracking street dust and road-wear particles onto bedroom carpets.',
  },
];

export function IndoorAssistantView({
  snapshot,
  profile,
  completedActions,
  onLogAction,
}: IndoorAssistantViewProps) {
  const [selectedRoom, setSelectedRoom] = useState<IndoorRoom>('Bedroom');
  const [hasIndoorSensor, setHasIndoorSensor] = useState(false);
  const [indoorPm25Input, setIndoorPm25Input] = useState('');
  const [advice, setAdvice] = useState<IndoorAdviceResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    const parsedReading =
      hasIndoorSensor && indoorPm25Input.trim() !== '' ? Number(indoorPm25Input) : null;

    try {
      const result = await generateIndoorAdvice({
        snapshot,
        profile,
        room: selectedRoom,
        hasIndoorSensor,
        indoorPm25Reading: Number.isFinite(parsedReading) ? parsedReading : null,
      });
      setAdvice(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate indoor advice.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Honest Sensor Status Banner */}
      <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-sky-700 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900">
              Indoor Measurement Transparency
            </h2>
            <p className="text-xs text-slate-700 leading-relaxed">
              {hasIndoorSensor
                ? 'Using your manually entered indoor PM2.5 monitor reading alongside outdoor Open-Meteo data.'
                : 'No indoor air monitor is connected. BreatheWise AI does NOT claim to measure your indoor air quality—recommendations below combine outdoor conditions with room-specific physics.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={hasIndoorSensor}
              onChange={(e) => setHasIndoorSensor(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>I have an indoor PM2.5 monitor</span>
          </label>
          {hasIndoorSensor && (
            <input
              type="number"
              min={0}
              max={999}
              step="0.1"
              value={indoorPm25Input}
              onChange={(e) => setIndoorPm25Input(e.target.value)}
              placeholder="PM2.5 µg/m³"
              aria-label="Indoor PM2.5 reading in micrograms per cubic meter"
              className="w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-900 focus:border-teal-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            />
          )}
        </div>
      </div>

      {/* Room Selector & AI Action */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-xl font-bold text-slate-900">Room-by-Room Indoor Assistant</h3>
            <p className="text-sm text-slate-600">
              Select a room for tailored ventilation timing, damp dusting, filtration, and zero-cost upgrades.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
            <span>{loading ? 'Analyzing Room...' : `Get ${selectedRoom} Plan`}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select room for indoor guidance">
          {ROOMS.map((room) => (
            <button
              key={room}
              type="button"
              role="radio"
              aria-checked={selectedRoom === room}
              onClick={() => setSelectedRoom(room)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                selectedRoom === room
                  ? 'border-teal-600 bg-teal-700 text-white font-semibold'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>{room}</span>
            </button>
          ))}
        </div>

        {error && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button type="button" onClick={handleGenerate} className="text-xs font-semibold underline">
              Retry
            </button>
          </div>
        )}
      </div>

      {advice && !loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="space-y-1.5 border-b border-slate-100 pb-4">
            <div className="text-xs font-semibold text-teal-800">{advice.room} Guidance</div>
            <p className="text-sm text-slate-800 leading-relaxed">{advice.summary}</p>
            <p className="text-xs text-slate-500 italic">{advice.sensorHonestyNote}</p>
          </div>

          <div className="rounded-xl border border-sky-200/80 bg-sky-50/50 p-4 flex items-start gap-3">
            <Wind className="h-5 w-5 text-sky-700 mt-0.5 shrink-0" />
            <div>
              <div className="text-xs font-semibold text-slate-900">Ventilation Window Timing</div>
              <p className="text-sm text-slate-700 mt-0.5">{advice.ventilationWindow}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900">Damp Dusting &amp; Surfaces</h4>
              <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc pl-4">
                {advice.dampDustingTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900">Filtration &amp; Airflow</h4>
              <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc pl-4">
                {advice.filtrationPlan.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900">Low-Cost Improvements</h4>
              <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc pl-4">
                {advice.lowCostImprovements.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Practical Low-Cost Indoor Checklist */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Immediate Indoor Air Actions
          </h3>
          <p className="text-xs text-slate-500">
            Practical habits you can log today—persisted to your weekly report.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {PRACTICAL_CHECKLIST.map((item) => {
            const done = completedActions.some((a) => a.title === item.title);
            return (
              <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-sm font-medium text-slate-900">{item.title}</div>
                  <p className="text-xs text-slate-600">{item.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => !done && onLogAction(item.title, 'indoor')}
                  disabled={done}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    done
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-teal-500 hover:text-teal-800'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{done ? 'Logged' : 'Mark Done'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
