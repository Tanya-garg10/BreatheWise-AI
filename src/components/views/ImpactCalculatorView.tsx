import React, { useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Calculator, Info, RotateCcw } from 'lucide-react';
import { TRANSPARENT_IMPACT_ACTIONS } from '../../utils/aqi';

interface ImpactCalculatorViewProps {
  quantities: Record<string, number>;
  onUpdateQuantity: (id: string, qty: number) => void;
  onResetDefaults: () => void;
}

export function ImpactCalculatorView({
  quantities,
  onUpdateQuantity,
  onResetDefaults,
}: ImpactCalculatorViewProps) {
  const breakdown = useMemo(() => {
    return TRANSPARENT_IMPACT_ACTIONS.map((action) => {
      const qty = quantities[action.id] ?? 0;
      const weeklyKg = Number((qty * action.kgCo2ePerUnit).toFixed(2));
      const annualKg = Number((weeklyKg * 52).toFixed(1));
      return {
        ...action,
        qty,
        weeklyKg,
        annualKg,
        shortName: action.label.split(' ').slice(0, 3).join(' '),
      };
    });
  }, [quantities]);

  const totalWeeklyKg = breakdown.reduce((sum, item) => sum + item.weeklyKg, 0);
  const totalAnnualKg = totalWeeklyKg * 52;

  return (
    <div className="space-y-6">
      {/* Summary Header & Honest Scientific Framing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-teal-800">
                <Calculator className="h-4 w-4" />
                <span>Transparent Household Impact Calculator</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Avoided Transport &amp; Home Emissions
              </h2>
            </div>
            <button
              type="button"
              onClick={onResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
            <div>
              <div className="text-xs text-slate-500">Estimated Weekly Savings</div>
              <div className="font-mono text-3xl font-semibold text-teal-800 tabular-nums mt-1">
                {totalWeeklyKg.toFixed(1)} <span className="text-base font-normal text-slate-600">kg CO₂e</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Projected Annual Savings</div>
              <div className="font-mono text-3xl font-semibold text-slate-900 tabular-nums mt-1">
                {totalAnnualKg.toFixed(0)} <span className="text-base font-normal text-slate-600">kg CO₂e/yr</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
            <Info className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
            <span>
              <strong>Scientific Honesty:</strong> Individual household choices avoid measurable kg CO₂e and local
              tailpipe precursors, but cannot measurably lower a whole city’s real-time AQI on their own. We display
              avoided CO₂e transparently and never invent fake city AQI reductions.
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">Weekly Savings by Action</h3>
            <p className="text-xs text-slate-500">kg CO₂e avoided per week</p>
          </div>
          <div className="h-56 w-full mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breakdown} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  width={110}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip
                  formatter={(value) => [`${value ?? 0} kg CO₂e/wk`, 'Avoided']}
                  contentStyle={{ borderRadius: '12px', borderColor: '#E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="weeklyKg" fill="#0D9488" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Action Sliders & Assumptions */}
      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
        {breakdown.map((item) => (
          <div key={item.id} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-6 space-y-1">
              <div className="text-sm font-semibold text-slate-900">{item.label}</div>
              <p className="text-xs text-slate-600">{item.description}</p>
              <p className="text-[11px] text-slate-500">{item.assumptionText}</p>
            </div>

            <div className="lg:col-span-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">{item.unitLabel}</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">{item.qty}</span>
              </div>
              <input
                type="range"
                min={0}
                max={item.maxQuantity}
                step={1}
                value={item.qty}
                onChange={(e) => onUpdateQuantity(item.id, Number(e.target.value))}
                aria-label={item.label}
                aria-valuemin={0}
                aria-valuemax={item.maxQuantity}
                aria-valuenow={item.qty}
                aria-valuetext={`${item.qty} ${item.unitLabel}`}
                className="w-full accent-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
              />
            </div>

            <div className="lg:col-span-2 text-left lg:text-right">
              <div className="font-mono text-base font-semibold text-teal-800 tabular-nums">
                {item.weeklyKg.toFixed(2)} kg
              </div>
              <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                {item.annualKg.toFixed(0)} kg / yr
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
