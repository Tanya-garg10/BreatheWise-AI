import React from 'react';
import {
  ArrowRight,
  CalendarClock,
  Home,
  Shield,
  Bike,
  Calculator,
  MessageSquare,
  BellRing,
  MapPin,
} from 'lucide-react';
import type { CityLocation } from '../types/breathewise';

export type WorkspaceTab =
  | 'dashboard'
  | 'planner'
  | 'indoor'
  | 'family'
  | 'mobility'
  | 'impact'
  | 'chat'
  | 'reports';

interface LandingPageProps {
  currentLocation: CityLocation | null;
  onEnterWorkspace: (tab?: WorkspaceTab) => void;
  onOpenLocationModal: () => void;
}

export function LandingPage({
  currentLocation,
  onEnterWorkspace,
  onOpenLocationModal,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#FAFBF9] text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#FAFBF9]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            BreatheWise AI
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#reality" className="hover:text-teal-800 transition-colors whitespace-nowrap shrink-0">
              Winter Smog
            </a>
            <a href="#how-it-works" className="hover:text-teal-800 transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#features" className="hover:text-teal-800 transition-colors whitespace-nowrap shrink-0">
              Capabilities
            </a>
            <a href="#transparency" className="hover:text-teal-800 transition-colors whitespace-nowrap shrink-0">
              Methodology
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onEnterWorkspace('dashboard')}
              className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              Open Workspace
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="outline-none">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-6 pt-12 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8 py-2">
              <div className="space-y-5">
                <p className="text-sm font-medium text-teal-800">
                  Breathe Better. Live Smarter. · Urban Air Quality Assistant
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-slate-900 leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
                >
                  Navigate winter smog with live air data and family-first routines.
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  BreatheWise AI turns real-time Open-Meteo particulate and weather telemetry into calm,
                  personalized morning-to-night plans, room-by-room indoor guidance, and safe commute choices.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('dashboard')}
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{currentLocation ? `View ${currentLocation.name} Air Dashboard` : 'Launch Air Dashboard'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenLocationModal}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <MapPin className="h-4 w-4 text-teal-700" />
                    <span>{currentLocation ? 'Change City' : 'Choose Your City'}</span>
                  </button>
                </div>
                <p className="text-xs text-slate-500">
                  Live telemetry via Open-Meteo Air Quality &amp; Weather APIs · Personalized reasoning via Gemini
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-emerald-50 via-sky-50 to-slate-100">
                <img
                  src="/src/assets/images/hero_clean_urban_morning_1795890055588.jpg"
                  alt="Modern urban balcony with lush houseplants overlooking a misty winter city skyline in soft morning light"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Context Strip below hero split */}
          <div
            id="reality"
            className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200"
          >
            <div className="bg-white p-6 space-y-1.5">
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">5 µg/m³</div>
              <div className="text-sm font-medium text-slate-800">WHO Annual PM2.5 Guideline</div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Fine winter particulates stay suspended near ground level during cold temperature inversions.
              </p>
            </div>
            <div className="bg-white p-6 space-y-1.5">
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">~90%</div>
              <div className="text-sm font-medium text-slate-800">Winter Time Spent Indoors</div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ventilation timing, cooking exhaust, and damp dusting shape household exposure most.
              </p>
            </div>
            <div className="bg-white p-6 space-y-1.5">
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">24h + 48h</div>
              <div className="text-sm font-medium text-slate-800">Hourly Dispersion Curves</div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Identify cleaner afternoon wind windows instead of relying on static daily averages.
              </p>
            </div>
            <div className="bg-white p-6 space-y-1.5">
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">kg CO₂e</div>
              <div className="text-sm font-medium text-slate-800">Honest Impact Accounting</div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tracks avoided personal transport emissions transparently without inventing city AQI drops.
              </p>
            </div>
          </div>
        </section>

        {/* How It Works & Product Benefits */}
        <section id="how-it-works" className="border-t border-slate-200/80 bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-6 space-y-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-medium text-teal-800">How BreatheWise AI Works</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
                Built around real measurements, household ages, and winter atmospheric physics.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 divide-y divide-slate-200 border-y border-slate-200">
                <div className="py-5 space-y-1.5">
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    01. Hyperlocal Open-Meteo Telemetry
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Search any global city or share your coordinates to fetch live US AQI, PM2.5, PM10, NO₂,
                    ozone, wind speed, and humidity—clearly timestamped with unavailable fields labeled honestly.
                  </p>
                </div>
                <div className="py-5 space-y-1.5">
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    02. Non-Medical Household Profiling
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Specify household size, age groups (infants, kids, adults, older adults), commute habits, and
                    appliances so guidance adapts without asking for sensitive clinical data.
                  </p>
                </div>
                <div className="py-5 space-y-1.5">
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    03. Grounded Gemini AI Planning &amp; Chat
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Generate morning-to-night activity schedules, room-specific indoor routines, and conversational
                    Q&amp;A strictly grounded in your city’s live numbers.
                  </p>
                </div>
                <div className="py-5 space-y-1.5">
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    04. Safe Mobility &amp; Habit Tracking
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Compare walking, cycling, transit, and driving with smog safety guardrails, then log weekly
                    habits and transparent kg CO₂e savings.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-3">
                  <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-emerald-50">
                    <img
                      src="/src/assets/images/indoor_air_sanctuary_1795890056496.jpg"
                      alt="Bright living room with houseplants and an indoor HEPA air purifier"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-slate-900">Indoor Sanctuary Guidance</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Room-by-room ventilation windows, damp dusting, and honest sensor boundaries.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-sky-50">
                    <img
                      src="/src/assets/images/family_commute_mobility_1795890057332.jpg"
                      alt="Parent and child walking and cycling along an urban park path near an electric tram"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-slate-900">Pollution-Aware Mobility</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Promotes active travel on clean days and filtered transit during high-smog spikes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Capabilities Bento */}
        <section id="features" className="border-t border-slate-200/80 bg-[#FAFBF9] py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-sm font-medium text-teal-800">Complete Workspace</p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
                  Every tool your family needs for winter air decisions.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onEnterWorkspace('dashboard')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-teal-800 hover:text-teal-950 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Live Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  tab: 'planner' as WorkspaceTab,
                  icon: CalendarClock,
                  title: 'AI Daily Planner',
                  desc: 'Morning-to-night personalized schedule synced to hourly AQI curves and household routines.',
                },
                {
                  tab: 'indoor' as WorkspaceTab,
                  icon: Home,
                  title: 'Indoor Air Assistant',
                  desc: 'Kitchen, bedroom, and living room ventilation timing, damp dusting, and low-cost filtration tips.',
                },
                {
                  tab: 'family' as WorkspaceTab,
                  icon: Shield,
                  title: 'Family Protection Center',
                  desc: 'Age-aware safeguards for children, adults, and older adults calibrated to live PM2.5.',
                },
                {
                  tab: 'mobility' as WorkspaceTab,
                  icon: Bike,
                  title: 'Sustainable Alternatives',
                  desc: 'Side-by-side walking, cycling, transit, and driving trade-offs with severe-smog safety blocks.',
                },
                {
                  tab: 'impact' as WorkspaceTab,
                  icon: Calculator,
                  title: 'AI Impact Calculator',
                  desc: 'Estimate weekly and annual avoided kg CO₂e using published transport emission factors.',
                },
                {
                  tab: 'chat' as WorkspaceTab,
                  icon: MessageSquare,
                  title: 'AI Chat & Alerts',
                  desc: 'Ask contextual questions to Gemini, monitor forecast spikes, and log before/after habits.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => onEnterWorkspace(item.tab)}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 text-left hover:border-teal-400 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-display text-lg font-semibold text-slate-900 group-hover:text-teal-800 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                      <span>Open module</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Scientific Integrity & CTA */}
        <section id="transparency" className="border-t border-slate-200/80 bg-gradient-to-b from-white to-emerald-50/40 py-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="rounded-2xl border border-teal-200/80 bg-white p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-3">
                <p className="text-sm font-medium text-teal-800">Scientific &amp; AI Integrity Commitment</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  Zero fabricated readings. Clear units. Honest indoor boundaries.
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  BreatheWise AI never simulates live AQI numbers, never claims to measure indoor air without a real
                  sensor, and never offers medical diagnoses. Every prompt sent to Gemini receives your exact
                  Open-Meteo timestamp and measurement status.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('dashboard')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <BellRing className="h-4 w-4" />
                  <span>Check Live Air Quality Now</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 text-xs text-slate-500">
          <div>
            <span className="font-display font-semibold text-slate-800">BreatheWise AI</span>
            <span> · Breathe Better. Live Smarter. · PromptWars 2026 Urban Air Quality Assistant</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Air &amp; Weather: Open-Meteo</span>
            <span>·</span>
            <span>AI Reasoning: Google Gemini</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
