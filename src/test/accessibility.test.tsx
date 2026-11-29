import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { getAriaSliderProps } from '../utils/a11y';
import { LocationModal } from '../components/LocationModal';
import { FamilyProfileModal } from '../components/FamilyProfileModal';
import { DEFAULT_PROFILE } from '../utils/storage';
import { PRESET_CITIES } from '../utils/aqi';
import App from '../App';

describe('Accessibility & Keyboard Navigation Utilities', () => {
  it('generates compliant ARIA slider properties', () => {
    const props = getAriaSliderProps({
      min: 0,
      max: 100,
      value: 45,
      unit: 'kg CO2e',
      label: 'Weekly Transit Savings',
    });

    expect(props['aria-valuemin']).toBe(0);
    expect(props['aria-valuemax']).toBe(100);
    expect(props['aria-valuenow']).toBe(45);
    expect(props['aria-valuetext']).toBe('45 kg CO2e');
    expect(props['aria-label']).toBe('Weekly Transit Savings');
  });

  it('LocationModal renders accessible dialog semantics and search label', () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();

    render(
      <LocationModal
        isOpen={true}
        currentLocation={PRESET_CITIES[0]}
        onSelectLocation={onSelect}
        onClose={onClose}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'location-modal-title');

    // Accessible search input
    const searchInput = screen.getByLabelText('Search city name');
    expect(searchInput).toBeInTheDocument();

    // Close button has aria-label
    const closeBtn = screen.getByLabelText('Close location dialog');
    expect(closeBtn).toBeInTheDocument();
  });

  it('LocationModal handles Escape key to close', () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();

    render(
      <LocationModal
        isOpen={true}
        currentLocation={PRESET_CITIES[0]}
        onSelectLocation={onSelect}
        onClose={onClose}
      />
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('FamilyProfileModal exposes accessible toggle buttons and radiogroup', () => {
    const onSave = vi.fn();
    const onClose = vi.fn();

    render(
      <FamilyProfileModal
        isOpen={true}
        profile={DEFAULT_PROFILE}
        onSave={onSave}
        onClose={onClose}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-labelledby', 'profile-modal-title');

    // Radio group for caution preference
    const radioGroup = screen.getByRole('radiogroup');
    expect(radioGroup).toBeInTheDocument();

    const standardRadio = screen.getByRole('radio', { name: /standard guidance/i });
    expect(standardRadio).toHaveAttribute('aria-checked', 'true');

    // Toggle button aria-pressed
    const childrenBtn = screen.getByRole('button', { name: /school-age children/i });
    expect(childrenBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('FamilyProfileModal handles Escape key to dismiss', () => {
    const onSave = vi.fn();
    const onClose = vi.fn();

    render(
      <FamilyProfileModal
        isOpen={true}
        profile={DEFAULT_PROFILE}
        onSave={onSave}
        onClose={onClose}
      />
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('App renders top-level skip to content link', async () => {
    let unmount: () => void = () => {};
    await React.act(async () => {
      const rendered = render(<App />);
      unmount = rendered.unmount;
    });

    const skipLink = screen.getByRole('link', { name: /skip to main content/i });
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute('href', '#main-content');
    unmount();
  });
});
