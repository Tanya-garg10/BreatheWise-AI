import { describe, it, expect, beforeEach } from 'vitest';
import {
  loadSavedLocation,
  saveLocation,
  loadFamilyProfile,
  saveFamilyProfile,
  loadCompletedActions,
  saveCompletedActions,
  DEFAULT_PROFILE,
  loadAlertThreshold,
  saveAlertThreshold,
  loadHabitCheckin,
  saveHabitCheckin,
} from '../utils/storage';
import type { CityLocation, CompletedAction } from '../types/breathewise';

describe('Storage and State Persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('loads default family profile when localStorage is empty', () => {
    const profile = loadFamilyProfile();
    expect(profile.householdName).toBe(DEFAULT_PROFILE.householdName);
    expect(profile.householdSize).toBe(3);
    expect(profile.cautionPreference).toBe('standard');
  });

  it('saves and loads customized family profile', () => {
    const custom = {
      ...DEFAULT_PROFILE,
      householdSize: 5,
      cautionPreference: 'extra_precaution' as const,
    };
    saveFamilyProfile(custom);
    const loaded = loadFamilyProfile();
    expect(loaded.householdSize).toBe(5);
    expect(loaded.cautionPreference).toBe('extra_precaution');
  });

  it('persists and retrieves selected city location', () => {
    expect(loadSavedLocation()).toBeNull();

    const city: CityLocation = {
      id: 'city_delhi',
      name: 'Delhi',
      country: 'India',
      latitude: 28.6,
      longitude: 77.2,
      timezone: 'Asia/Kolkata',
    };

    saveLocation(city);
    expect(loadSavedLocation()?.name).toBe('Delhi');
  });

  it('manages completed actions list in storage', () => {
    expect(loadCompletedActions()).toEqual([]);

    const actions: CompletedAction[] = [
      {
        id: 'act_1',
        title: 'Used metro instead of solo driving',
        category: 'mobility',
        completedAt: new Date().toISOString(),
        locationName: 'Delhi',
        estimatedCo2eKg: 1.5,
      },
    ];

    saveCompletedActions(actions);
    const retrieved = loadCompletedActions();
    expect(retrieved.length).toBe(1);
    expect(retrieved[0].title).toContain('Used metro');
  });

  it('persists alert threshold and habit checkin', () => {
    expect(loadAlertThreshold()).toBe(100);
    saveAlertThreshold(150);
    expect(loadAlertThreshold()).toBe(150);

    const habit = loadHabitCheckin();
    expect(habit.baselineCarTripsPerWeek).toBe(8);
    saveHabitCheckin({ ...habit, currentCarTripsPerWeek: 2 });
    expect(loadHabitCheckin().currentCarTripsPerWeek).toBe(2);
  });
});
