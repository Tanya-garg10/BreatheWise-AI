import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from 'recharts';
import {
  Wind,
  Thermometer,
  Droplets,
  Gauge,
  RefreshCw,
  AlertTriangle,
  MapPin,
  Info,
  ArrowUpRight,
} from 'lucide-react';
import type { EnvironmentSnapshot, FamilyProfile } from '../../types/breathewise';
import {
  describeWeatherCode,
  formatDisplayTimestamp,
  formatMetric,
  getUsAqiCategory,
} from '../../utils/aqi';
import type { WorkspaceTab } from '../LandingPage';

interface DashboardViewProps {
  snapshot: EnvironmentSnapshot | null;
  profile: FamilyProfile;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onOpenLocationModal: () => void;
  onNavigate: (tab: WorkspaceTab) => void;
}

export function DashboardView({
  snapshot,
  profile,
  loading,
  error,
  onRefresh,
  onOpenLocationModal,
  onNavigate,
}: DashboardViewProps) {
  const [chartTab, setChartTab] = useState<'particulates' | 'aqi' | 'dispersion'>('particulates');

  if (loading && !snapshot) {
    return (
      <div className="space-y-6" role="status" aria-busy="true" aria-label="Loading air quality telemetry">
        <span className="sr-only">Loading air quality telemetry...</span>
        <div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error && !snapshot) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-1 max-w-md mx-auto">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Unable to Load Live Air Quality Data
          </h2>
          <p className="text-sm text-slate-600">{error}</p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Retry Fetch</span>
          </button>
          <button
            type="button"
            onClick={onOpenLocationModal}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <MapPin className="h-4 w-4" />
            <span>Choose Another City</span>
          </button>
        </div>
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
        <MapPin className="mx-auto h-10 w-10 text-teal-700" />
        <div className="space-y-1 max-w-md mx-auto">
          <h2 className="font-display text-xl font-semibold text-slate-900">Choose Your City to Begin</h2>
          <p className="text-sm text-slate-600">
            Select a city or share browser location to fetch real-time Open-Meteo AQI, PM2.5, PM10, and weather
            conditions.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenLocationModal}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors"
        >
          <MapPin className="h-4 w-4" />
          <span>Select Location</span>
        </button>
      </div>
    );
  }

  const { airQuality, weather, location, hourly, unavailableFields } = snapshot;
  const category = getUsAqiCategory(airQuality.usAqi);
  const extraCaution = profile.cautionPreference === 'extra_precaution';
  const hasVulnerableGroup =
    profile.ageGroups.includes('infants_toddlers') ||
    profile.ageGroups.includes('children') ||
    profile.ageGroups.includes('older_adults');

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span>Refresh warning: {error} Showing last fetched snapshot.</span>
          <button
            type="button"
            onClick={onRefresh}
            className="text-xs font-semibold underline hover:no-underline"
          >
            Retry now
          </button>
        </div>
      )}

      {/* Primary AQI & Weather Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500">
                {location.name}
                {location.admin1 ? `, ${location.admin1}` : ''} · {location.country}
              </div>
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-5xl font-semibold tracking-tight text-slate-900 tabular-nums">
                  {airQuality.usAqi !== null ? airQuality.usAqi : '—'}
                </span>
                <div className="space-y-0.5">
                  <div className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${category.bgClass} ${category.textClass} ${category.borderClass}`}>
                    <span>US AQI: {category.label}</span>
                  </div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    Range {category.range} · EU AQI {formatMetric(airQuality.europeanAqi, '', 0)}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">{category.summary}</p>

          <div className="border-t border-slate-100 pt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Measurement time: <span className="font-mono tabular-nums text-slate-700">{formatDisplayTimestamp(airQuality.timestamp)}</span>
              {' · '}
              Fetched: <span className="font-mono tabular-nums text-slate-700">{formatDisplayTimestamp(snapshot.fetchedAt)}</span>
            </div>
            <div>Source: {snapshot.sources.airQuality}</div>
          </div>
        </div>

        {/* Weather & Dispersion Card */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-slate-500">Current Atmospheric Conditions</div>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
                  {weather.temperatureC !== null ? `${weather.temperatureC.toFixed(1)}°C` : 'Unavailable'}
                </span>
                <span className="text-sm text-slate-600">{describeWeatherCode(weather.weatherCode)}</span>
              </div>
            </div>
            <div className="rounded-xl bg-sky-50 p-2.5 text-sky-700">
              <Thermometer className="h-5 w-5" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Wind className="h-3.5 w-3.5 text-teal-700" />
                <span>Wind</span>
              </div>
              <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatMetric(weather.windSpeedKmh, 'km/h')}
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Droplets className="h-3.5 w-3.5 text-sky-700" />
                <span>Humidity</span>
              </div>
              <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatMetric(weather.humidityPercent, '%', 0)}
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Gauge className="h-3.5 w-3.5 text-slate-600" />
                <span>Pressure</span>
              </div>
              <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatMetric(weather.pressureHpa, 'hPa', 0)}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs text-slate-500">
            <span>
              {weather.windSpeedKmh !== null && weather.windSpeedKmh < 8
                ? 'Low wind speeds can trap winter pollutants near ground level.'
                : 'Moderate airflow helps disperse surface particulates.'}
            </span>
          </div>
        </div>
      </div>

      {/* Pollutant Telemetry Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {[
          { label: 'PM2.5', value: airQuality.pm25, unit: 'µg/m³', note: 'WHO 24h: 15 µg/m³' },
          { label: 'PM10', value: airQuality.pm10, unit: 'µg/m³', note: 'WHO 24h: 45 µg/m³' },
          { label: 'NO₂', value: airQuality.no2, unit: 'µg/m³', note: 'Traffic combustion' },
          { label: 'Ozone (O₃)', value: airQuality.ozone, unit: 'µg/m³', note: 'Ground-level oxidant' },
          { label: 'SO₂', value: airQuality.so2, unit: 'µg/m³', note: 'Heating & industry' },
          { label: 'CO', value: airQuality.co, unit: 'µg/m³', note: 'Carbon monoxide' },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1">
            <div className="text-xs font-medium text-slate-500">{item.label}</div>
            <div className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {item.value !== null ? item.value.toFixed(1) : 'Unavailable'}
            </div>
            <div className="text-[11px] text-slate-500">
              {item.value !== null ? `${item.unit} · ${item.note}` : 'Not reported by station/model'}
            </div>
          </div>
        ))}
      </div>

      {unavailableFields.length > 0 && (
        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          <Info className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
          <span>
            Unavailable metrics for this timestamp ({unavailableFields.join(', ')}) are shown explicitly rather than
            interpolated or estimated.
          </span>
        </div>
      )}

      {/* Household Guidance Banner */}
      <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-r from-emerald-50/70 via-white to-sky-50/70 p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-semibold text-teal-800">
            Household Guidance · {profile.householdName} ({profile.householdSize} people)
          </div>
          <h3 className="font-display text-lg font-semibold text-slate-900">
            {airQuality.usAqi !== null && (airQuality.usAqi > 150 || (extraCaution && airQuality.usAqi > 80))
              ? 'Prioritize indoor activities and keep windows sealed during peak hours.'
              : airQuality.usAqi !== null && airQuality.usAqi > 100
                ? 'Time brief outdoor errands for lower-AQI afternoon windows.'
                : 'Conditions are favorable for normal outdoor routines and brief cross-ventilation.'}
          </h3>
          <p className="text-sm text-slate-600">
            {hasVulnerableGroup
              ? 'Your household includes children or older adults—use the AI Daily Planner for hourly outdoor/indoor transitions.'
              : 'Generate a personalized morning-to-night plan or inspect room-by-room indoor strategies.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('planner')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open AI Daily Planner</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Ask AI Assistant</span>
          </button>
        </div>
      </div>

      {/* Pollutant & Dispersion Charts */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              36-Hour Observed &amp; Forecast Trends
            </h3>
            <p className="text-xs text-slate-500">
              Recent 12 hours + 24-hour Open-Meteo model outlook · Local city time ({location.timezone || 'auto'})
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1 self-start"
            role="tablist"
            aria-label="Air telemetry trend charts"
          >
            <button
              type="button"
              role="tab"
              aria-selected={chartTab === 'particulates'}
              onClick={() => setChartTab('particulates')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                chartTab === 'particulates' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              PM2.5 &amp; PM10 (µg/m³)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={chartTab === 'aqi'}
              onClick={() => setChartTab('aqi')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                chartTab === 'aqi' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              US AQI Index
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={chartTab === 'dispersion'}
              onClick={() => setChartTab('dispersion')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                chartTab === 'dispersion' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Wind &amp; Temp
            </button>
          </div>
        </div>

        <div className="h-72 w-full">
          {hourly.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              Hourly chart series is unavailable for this location.
            </div>
          ) : chartTab === 'particulates' ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourly} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="pm25Fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="pm10Fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284C7" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#0284C7" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} minTickGap={24} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} unit=" µg" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pm10"
                  name="PM10 (µg/m³)"
                  stroke="#0284C7"
                  strokeWidth={2}
                  fill="url(#pm10Fill)"
                  connectNulls
                />
                <Area
                  type="monotone"
                  dataKey="pm25"
                  name="PM2.5 (µg/m³)"
                  stroke="#0D9488"
                  strokeWidth={2.5}
                  fill="url(#pm25Fill)"
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : chartTab === 'aqi' ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourly} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="aqiFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F766E" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0F766E" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} minTickGap={24} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="usAqi"
                  name="US AQI"
                  stroke="#0F766E"
                  strokeWidth={2.5}
                  fill="url(#aqiFill)"
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hourly} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} minTickGap={24} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="windSpeedKmh"
                  name="Wind (km/h)"
                  stroke="#0284C7"
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="temperatureC"
                  name="Temp (°C)"
                  stroke="#D97706"
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
