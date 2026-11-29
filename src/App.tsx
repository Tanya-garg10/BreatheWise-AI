import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ChatMessage,
  CityLocation,
  CompletedAction,
  DailyPlanResponse,
  EnvironmentSnapshot,
  FamilyProfile,
  HabitCheckin,
} from './types/breathewise';
import { PRESET_CITIES, TRANSPARENT_IMPACT_ACTIONS } from './utils/aqi';
import {
  loadAlertThreshold,
  loadChatHistory,
  loadCompletedActions,
  loadFamilyProfile,
  loadHabitCheckin,
  loadImpactQuantities,
  loadLastPlan,
  loadSavedLocation,
  saveAlertThreshold,
  saveChatHistory,
  saveCompletedActions,
  saveFamilyProfile,
  saveHabitCheckin,
  saveImpactQuantities,
  saveLastPlan,
  saveLocation,
} from './utils/storage';
import { fetchEnvironmentSnapshot } from './services/api';
import { LandingPage, type WorkspaceTab } from './components/LandingPage';
import { WorkspaceShell } from './components/WorkspaceShell';
import { LocationModal } from './components/LocationModal';
import { FamilyProfileModal } from './components/FamilyProfileModal';

export default function App() {
  const defaultQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    TRANSPARENT_IMPACT_ACTIONS.forEach((a) => {
      map[a.id] = a.defaultQuantity;
    });
    return map;
  }, []);

  const [viewMode, setViewMode] = useState<'landing' | 'workspace'>('landing');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');

  const [currentLocation, setCurrentLocation] = useState<CityLocation>(() => {
    return loadSavedLocation() ?? PRESET_CITIES[0];
  });
  const [snapshot, setSnapshot] = useState<EnvironmentSnapshot | null>(null);
  const [loadingEnv, setLoadingEnv] = useState(false);
  const [envError, setEnvError] = useState<string | null>(null);

  const [profile, setProfile] = useState<FamilyProfile>(() => loadFamilyProfile());
  const [completedActions, setCompletedActions] = useState<CompletedAction[]>(() => loadCompletedActions());
  const [impactQuantities, setImpactQuantities] = useState<Record<string, number>>(() =>
    loadImpactQuantities(defaultQuantities)
  );
  const [alertThreshold, setAlertThreshold] = useState<number>(() => loadAlertThreshold());
  const [habitCheckin, setHabitCheckin] = useState<HabitCheckin>(() => loadHabitCheckin());
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => loadChatHistory());
  const [lastPlan, setLastPlan] = useState<DailyPlanResponse | null>(() => loadLastPlan());

  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const loadTelemetry = useCallback(async (loc: CityLocation) => {
    setLoadingEnv(true);
    setEnvError(null);
    try {
      const data = await fetchEnvironmentSnapshot(loc);
      setSnapshot(data);
    } catch (err) {
      setEnvError(err instanceof Error ? err.message : 'Unable to load air quality data.');
    } finally {
      setLoadingEnv(false);
    }
  }, []);

  useEffect(() => {
    loadTelemetry(currentLocation);
  }, [currentLocation, loadTelemetry]);

  const handleSelectLocation = (loc: CityLocation) => {
    setCurrentLocation(loc);
    saveLocation(loc);
    setLastPlan(null);
    saveLastPlan(null);
  };

  const handleSaveProfile = (updated: FamilyProfile) => {
    setProfile(updated);
    saveFamilyProfile(updated);
  };

  const handleLogAction = (
    title: string,
    category: CompletedAction['category'],
    estimatedCo2eKg?: number
  ) => {
    const newAction: CompletedAction = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title,
      category,
      completedAt: new Date().toISOString(),
      locationName: currentLocation.name,
      estimatedCo2eKg,
    };
    const next = [newAction, ...completedActions];
    setCompletedActions(next);
    saveCompletedActions(next);
  };

  const handleRemoveAction = (id: string) => {
    const next = completedActions.filter((a) => a.id !== id);
    setCompletedActions(next);
    saveCompletedActions(next);
  };

  const handleClearActions = () => {
    setCompletedActions([]);
    saveCompletedActions([]);
  };

  const handleUpdateImpactQuantity = (id: string, qty: number) => {
    const next = { ...impactQuantities, [id]: qty };
    setImpactQuantities(next);
    saveImpactQuantities(next);
  };

  const handleResetImpactDefaults = () => {
    setImpactQuantities(defaultQuantities);
    saveImpactQuantities(defaultQuantities);
  };

  const handleChangeAlertThreshold = (val: number) => {
    setAlertThreshold(val);
    saveAlertThreshold(val);
  };

  const handleSaveHabitCheckin = (updated: HabitCheckin) => {
    setHabitCheckin(updated);
    saveHabitCheckin(updated);
  };

  const handleChatMessagesChange = (msgs: ChatMessage[]) => {
    setChatMessages(msgs);
    saveChatHistory(msgs);
  };

  const handlePlanGenerated = (plan: DailyPlanResponse) => {
    setLastPlan(plan);
    saveLastPlan(plan);
  };

  const handleEnterWorkspace = (tab: WorkspaceTab = 'dashboard') => {
    setActiveTab(tab);
    setViewMode('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Accessible Skip to Main Content Link for keyboard/screen reader navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-teal-800 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2"
      >
        Skip to main content
      </a>

      {viewMode === 'landing' ? (
        <LandingPage
          currentLocation={currentLocation}
          onEnterWorkspace={handleEnterWorkspace}
          onOpenLocationModal={() => setLocationModalOpen(true)}
        />
      ) : (
        <WorkspaceShell
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onBackToLanding={() => setViewMode('landing')}
          currentLocation={currentLocation}
          snapshot={snapshot}
          loadingEnv={loadingEnv}
          envError={envError}
          onRefreshEnv={() => loadTelemetry(currentLocation)}
          onOpenLocationModal={() => setLocationModalOpen(true)}
          profile={profile}
          onOpenProfileModal={() => setProfileModalOpen(true)}
          lastPlan={lastPlan}
          onPlanGenerated={handlePlanGenerated}
          completedActions={completedActions}
          onLogAction={handleLogAction}
          onRemoveAction={handleRemoveAction}
          onClearActions={handleClearActions}
          impactQuantities={impactQuantities}
          onUpdateImpactQuantity={handleUpdateImpactQuantity}
          onResetImpactDefaults={handleResetImpactDefaults}
          alertThreshold={alertThreshold}
          onChangeAlertThreshold={handleChangeAlertThreshold}
          habitCheckin={habitCheckin}
          onSaveHabitCheckin={handleSaveHabitCheckin}
          chatMessages={chatMessages}
          onChatMessagesChange={handleChatMessagesChange}
        />
      )}

      <LocationModal
        isOpen={locationModalOpen}
        currentLocation={currentLocation}
        onSelectLocation={handleSelectLocation}
        onClose={() => setLocationModalOpen(false)}
      />

      <FamilyProfileModal
        isOpen={profileModalOpen}
        profile={profile}
        onSave={handleSaveProfile}
        onClose={() => setProfileModalOpen(false)}
      />
    </>
  );
}
