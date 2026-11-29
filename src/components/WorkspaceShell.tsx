import React, { useState } from 'react';
import {
  Activity,
  CalendarClock,
  Home,
  Shield,
  Bike,
  Calculator,
  MessageSquare,
  BellRing,
  MapPin,
  Users,
  ArrowLeft,
  Menu,
  X,
} from 'lucide-react';
import { useEscapeKey } from '../utils/a11y';
import type {
  ChatMessage,
  CityLocation,
  CompletedAction,
  DailyPlanResponse,
  EnvironmentSnapshot,
  FamilyProfile,
  HabitCheckin,
} from '../types/breathewise';
import type { WorkspaceTab } from './LandingPage';
import { DashboardView } from './views/DashboardView';
import { DailyPlannerView } from './views/DailyPlannerView';
import { IndoorAssistantView } from './views/IndoorAssistantView';
import { FamilyProtectionView } from './views/FamilyProtectionView';
import { SustainableAlternativesView } from './views/SustainableAlternativesView';
import { ImpactCalculatorView } from './views/ImpactCalculatorView';
import { ChatAssistantView } from './views/ChatAssistantView';
import { AlertsReportsView } from './views/AlertsReportsView';
import { TRANSPARENT_IMPACT_ACTIONS } from '../utils/aqi';

interface WorkspaceShellProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onBackToLanding: () => void;
  currentLocation: CityLocation | null;
  snapshot: EnvironmentSnapshot | null;
  loadingEnv: boolean;
  envError: string | null;
  onRefreshEnv: () => void;
  onOpenLocationModal: () => void;
  profile: FamilyProfile;
  onOpenProfileModal: () => void;
  lastPlan: DailyPlanResponse | null;
  onPlanGenerated: (plan: DailyPlanResponse) => void;
  completedActions: CompletedAction[];
  onLogAction: (title: string, category: CompletedAction['category'], estimatedCo2eKg?: number) => void;
  onRemoveAction: (id: string) => void;
  onClearActions: () => void;
  impactQuantities: Record<string, number>;
  onUpdateImpactQuantity: (id: string, qty: number) => void;
  onResetImpactDefaults: () => void;
  alertThreshold: number;
  onChangeAlertThreshold: (val: number) => void;
  habitCheckin: HabitCheckin;
  onSaveHabitCheckin: (checkin: HabitCheckin) => void;
  chatMessages: ChatMessage[];
  onChatMessagesChange: (msgs: ChatMessage[]) => void;
}

const NAV_ITEMS: Array<{ id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Air Dashboard', icon: Activity },
  { id: 'planner', label: 'AI Daily Planner', icon: CalendarClock },
  { id: 'indoor', label: 'Indoor Assistant', icon: Home },
  { id: 'family', label: 'Family Protection', icon: Shield },
  { id: 'mobility', label: 'Mobility Options', icon: Bike },
  { id: 'impact', label: 'Impact Calculator', icon: Calculator },
  { id: 'chat', label: 'AI Chat Assistant', icon: MessageSquare },
  { id: 'reports', label: 'Alerts & Reports', icon: BellRing },
];

export function WorkspaceShell({
  activeTab,
  onSelectTab,
  onBackToLanding,
  currentLocation,
  snapshot,
  loadingEnv,
  envError,
  onRefreshEnv,
  onOpenLocationModal,
  profile,
  onOpenProfileModal,
  lastPlan,
  onPlanGenerated,
  completedActions,
  onLogAction,
  onRemoveAction,
  onClearActions,
  impactQuantities,
  onUpdateImpactQuantity,
  onResetImpactDefaults,
  alertThreshold,
  onChangeAlertThreshold,
  habitCheckin,
  onSaveHabitCheckin,
  chatMessages,
  onChatMessagesChange,
}: WorkspaceShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useEscapeKey(() => setMobileMenuOpen(false), mobileMenuOpen);

  const weeklyCo2eKg = TRANSPARENT_IMPACT_ACTIONS.reduce(
    (sum, item) => sum + (impactQuantities[item.id] ?? 0) * item.kgCo2ePerUnit,
    0
  );

  const activeNavItem = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const handleNavClick = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FAFBF9] text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-5 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToLanding}
            className="font-display text-lg font-bold tracking-tight text-slate-900 hover:text-teal-800 transition-colors whitespace-nowrap"
          >
            BreatheWise AI
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  active
                    ? 'bg-teal-50 text-teal-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 ${active ? 'text-teal-700' : 'text-slate-400'}`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4 space-y-2.5">
          <button
            type="button"
            onClick={onOpenProfileModal}
            className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-left hover:bg-slate-100/80 transition-colors"
          >
            <Users className="h-4 w-4 text-teal-700 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 truncate">{profile.householdName}</div>
              <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                {profile.householdSize} members · Edit
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onBackToLanding}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Overview</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <span className="font-display text-base font-bold text-slate-900">BreatheWise AI</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active ? 'bg-teal-50 text-teal-900' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-teal-700' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-slate-100 p-4 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenProfileModal();
                }}
                className="flex w-full items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700"
              >
                <Users className="h-4 w-4 text-teal-700" />
                <span>Household Profile ({profile.householdSize})</span>
              </button>
              <button
                type="button"
                onClick={onBackToLanding}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-500"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Overview</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 py-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="text-xs sm:text-sm text-slate-500 truncate">
                <span className="hidden sm:inline">Workspace / </span>
                <span className="font-semibold text-slate-900">{activeNavItem.label}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onOpenLocationModal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <MapPin className="h-3.5 w-3.5 text-teal-700" />
                <span className="max-w-[140px] truncate">
                  {currentLocation ? currentLocation.name : 'Choose City'}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenProfileModal}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Users className="h-3.5 w-3.5 text-teal-700" />
                <span>{profile.householdSize} Members</span>
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="outline-none flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              snapshot={snapshot}
              profile={profile}
              loading={loadingEnv}
              error={envError}
              onRefresh={onRefreshEnv}
              onOpenLocationModal={onOpenLocationModal}
              onNavigate={onSelectTab}
            />
          )}

          {activeTab === 'planner' && (
            <DailyPlannerView
              snapshot={snapshot}
              profile={profile}
              plan={lastPlan}
              onPlanGenerated={onPlanGenerated}
              completedActions={completedActions}
              onLogAction={onLogAction}
            />
          )}

          {activeTab === 'indoor' && (
            <IndoorAssistantView
              snapshot={snapshot}
              profile={profile}
              completedActions={completedActions}
              onLogAction={onLogAction}
            />
          )}

          {activeTab === 'family' && (
            <FamilyProtectionView
              snapshot={snapshot}
              profile={profile}
              onEditProfile={onOpenProfileModal}
              completedActions={completedActions}
              onLogAction={onLogAction}
            />
          )}

          {activeTab === 'mobility' && (
            <SustainableAlternativesView
              snapshot={snapshot}
              completedActions={completedActions}
              onLogAction={onLogAction}
            />
          )}

          {activeTab === 'impact' && (
            <ImpactCalculatorView
              quantities={impactQuantities}
              onUpdateQuantity={onUpdateImpactQuantity}
              onResetDefaults={onResetImpactDefaults}
            />
          )}

          {activeTab === 'chat' && (
            <ChatAssistantView
              snapshot={snapshot}
              profile={profile}
              messages={chatMessages}
              onMessagesChange={onChatMessagesChange}
            />
          )}

          {activeTab === 'reports' && (
            <AlertsReportsView
              snapshot={snapshot}
              profile={profile}
              alertThreshold={alertThreshold}
              onChangeThreshold={onChangeAlertThreshold}
              completedActions={completedActions}
              onRemoveAction={onRemoveAction}
              onClearActions={onClearActions}
              habitCheckin={habitCheckin}
              onSaveHabitCheckin={onSaveHabitCheckin}
              weeklyCo2eKg={weeklyCo2eKg}
            />
          )}
        </main>
      </div>
    </div>
  );
}
