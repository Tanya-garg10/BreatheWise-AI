import React, { useState } from 'react';
import { Bike, Bus, Car, Footprints, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { CompletedAction, EnvironmentSnapshot } from '../../types/breathewise';
import { getUsAqiCategory } from '../../utils/aqi';

interface SustainableAlternativesViewProps {
  snapshot: EnvironmentSnapshot | null;
  completedActions: CompletedAction[];
  onLogAction: (title: string, category: CompletedAction['category'], estimatedCo2eKg?: number) => void;
}

export function SustainableAlternativesView({
  snapshot,
  completedActions,
  onLogAction,
}: SustainableAlternativesViewProps) {
  const [distanceKm, setDistanceKm] = useState(5);
  const [tripPurpose, setTripPurpose] = useState<'Commute' | 'School Run' | 'Groceries'>('Commute');

  const usAqi = snapshot?.airQuality.usAqi ?? null;
  const pm25 = snapshot?.airQuality.pm25 ?? null;
  const category = getUsAqiCategory(usAqi);
  const severeSmog = (usAqi !== null && usAqi > 150) || (pm25 !== null && pm25 > 55);
  const moderateCaution = (usAqi !== null && usAqi > 100 && usAqi <= 150);

  const carEmissions = distanceKm * 0.192;
  const busEmissions = distanceKm * 0.089;
  const railEmissions = distanceKm * 0.041;

  const modes = [
    {
      id: 'walk',
      name: 'Walking',
      icon: Footprints,
      timeMin: Math.round((distanceKm / 4.5) * 60),
      co2eKg: 0,
      savedVsCar: carEmissions,
      safetyStatus: severeSmog
        ? 'Not Recommended Today'
        : moderateCaution
          ? 'Keep Brief / Quiet Streets'
          : 'Safe & Recommended (< 3 km)',
      unsafe: severeSmog,
      tradeOff: severeSmog
        ? `At US AQI ${usAqi ?? 'high'}, prolonged outdoor walking increases fine particle inhalation—defer or switch to enclosed transit.`
        : distanceKm > 4
          ? `Longer travel time (~${Math.round((distanceKm / 4.5) * 60)} min) for ${distanceKm} km; best combined with bus/metro.`
          : 'Zero tailpipe emissions and low breathing-rate exposure when routed along park/side streets.',
    },
    {
      id: 'cycle',
      name: 'Cycling / E-Bike',
      icon: Bike,
      timeMin: Math.round((distanceKm / 15) * 60),
      co2eKg: 0,
      savedVsCar: carEmissions,
      safetyStatus: severeSmog
        ? 'Unsafe During Severe Smog'
        : moderateCaution
          ? 'Low-Effort E-Bike / Mask Only'
          : 'Recommended',
      unsafe: severeSmog,
      tradeOff: severeSmog
        ? 'Heavy exertion cycling raises ventilation rate 2–4x, pulling high PM2.5 deep into airways. Avoid today.'
        : moderateCaution
          ? 'Elevated breathing rate next to traffic raises exposure dose; choose separated greenways or gentle e-bike assist.'
          : 'Fast door-to-door urban speed with zero direct exhaust emissions.',
    },
    {
      id: 'transit',
      name: 'Public Transit (Rail / Bus)',
      icon: Bus,
      timeMin: Math.round((distanceKm / 22) * 60 + 8),
      co2eKg: railEmissions,
      savedVsCar: Math.max(0, carEmissions - railEmissions),
      safetyStatus: severeSmog ? 'Best Low-Exposure Choice' : 'Recommended Low-Emission Option',
      unsafe: false,
      tradeOff: `Enclosed cabins buffer street-level spikes while cutting trip emissions by ~${Math.round(
        ((carEmissions - railEmissions) / Math.max(0.01, carEmissions)) * 100
      )}% vs solo driving (rail estimate; bus saves ~54%).`,
    },
    {
      id: 'car',
      name: 'Private Gasoline Vehicle',
      icon: Car,
      timeMin: Math.round((distanceKm / 26) * 60 + 4),
      co2eKg: carEmissions,
      savedVsCar: 0,
      safetyStatus: severeSmog ? 'Use Recirculation Only if Essential' : 'Highest Per-Trip Emissions',
      unsafe: false,
      tradeOff:
        'Convenient in severe winter weather (set cabin HVAC to recirculate with clean cabin filter), but cold starts generate peak local NO₂ and PM near schools and curbs.',
    },
  ];

  const logLabel = `Chose low-emission ${tripPurpose.toLowerCase()} option (${distanceKm} km)`;
  const alreadyLogged = completedActions.some((a) => a.title === logLabel);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Pollution-Safe Sustainable Mobility
            </h2>
            <p className="text-sm text-slate-600">
              Compare emissions, travel time, and inhalation trade-offs against current{' '}
              {snapshot ? `${snapshot.location.name} air quality (${category.label})` : 'air quality'}.
            </p>
          </div>
          {snapshot && (
            <div className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${category.bgClass} ${category.textClass} ${category.borderClass}`}>
              Live AQI: {snapshot.airQuality.usAqi ?? 'Unavailable'} · {category.label}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 border-t border-slate-100 pt-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <label htmlFor="trip-distance">One-Way Trip Distance</label>
              <span className="font-mono tabular-nums text-teal-800">{distanceKm} km</span>
            </div>
            <input
              id="trip-distance"
              type="range"
              min={1}
              max={25}
              step={1}
              value={distanceKm}
              aria-valuemin={1}
              aria-valuemax={25}
              aria-valuenow={distanceKm}
              aria-valuetext={`${distanceKm} kilometers`}
              aria-label="One-Way Trip Distance"
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              className="w-full accent-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>1 km</span>
              <span>12 km</span>
              <span>25 km</span>
            </div>
          </div>

          <div className="space-y-2">
            <span id="trip-purpose-label" className="block text-xs font-semibold text-slate-700">
              Trip Purpose
            </span>
            <div
              className="flex flex-wrap gap-2"
              role="radiogroup"
              aria-labelledby="trip-purpose-label"
            >
              {(['Commute', 'School Run', 'Groceries'] as const).map((purpose) => (
                <button
                  key={purpose}
                  type="button"
                  role="radio"
                  aria-checked={tripPurpose === purpose}
                  onClick={() => setTripPurpose(purpose)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    tripPurpose === purpose
                      ? 'border-teal-600 bg-teal-700 text-white font-semibold'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {purpose}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {severeSmog && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-rose-700 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-rose-950">
              High-Pollution Safety Guardrail Active
            </h3>
            <p className="text-xs text-rose-900 leading-relaxed">
              BreatheWise AI automatically disables vigorous cycling and long outdoor walking recommendations during
              unhealthy smog (US AQI &gt; 150 or PM2.5 &gt; 55 µg/m³). Use enclosed public transit, combine errands,
              or work remotely when possible.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {modes.map((mode) => {
          const Icon = mode.icon;
          return (
            <div
              key={mode.id}
              className={`rounded-2xl border bg-white p-6 flex flex-col justify-between space-y-4 ${
                mode.unsafe ? 'border-rose-200 bg-rose-50/20' : 'border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                        mode.unsafe ? 'bg-rose-100 text-rose-700' : 'bg-teal-50 text-teal-700'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900">{mode.name}</h3>
                      <div className={`text-xs font-medium ${mode.unsafe ? 'text-rose-700' : 'text-teal-800'}`}>
                        {mode.safetyStatus}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 border-y border-slate-100 py-3">
                  <div>
                    <div className="text-[11px] text-slate-500">Est. Time</div>
                    <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      ~{mode.timeMin} min
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Trip CO₂e</div>
                    <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {mode.co2eKg.toFixed(2)} kg
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Avoided vs Car</div>
                    <div className="font-mono text-sm font-semibold text-emerald-700 tabular-nums">
                      {mode.savedVsCar > 0 ? `-${mode.savedVsCar.toFixed(2)} kg` : '0.00 kg'}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{mode.tradeOff}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-2.5 text-xs text-slate-600">
          <Info className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
          <span>
            Estimates use standard factors: passenger car 0.192 kg CO₂e/km, urban bus {busEmissions.toFixed(2)} kg for{' '}
            {distanceKm} km (0.089 kg/km), urban rail {railEmissions.toFixed(2)} kg (0.041 kg/km).
          </span>
        </div>

        <button
          type="button"
          onClick={() =>
            !alreadyLogged && onLogAction(logLabel, 'mobility', Number((carEmissions - railEmissions).toFixed(2)))
          }
          disabled={alreadyLogged}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            alreadyLogged
              ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'bg-teal-700 text-white hover:bg-teal-800'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{alreadyLogged ? 'Trip Choice Logged' : 'Log Low-Emission Trip'}</span>
        </button>
      </div>
    </div>
  );
}
