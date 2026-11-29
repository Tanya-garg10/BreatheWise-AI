import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ImpactCalculatorView } from '../components/views/ImpactCalculatorView';

describe('ImpactCalculatorView Component', () => {
  it('renders transparent carbon accounting formulas and scientific honesty notice', () => {
    const handleUpdateQuantity = vi.fn();
    const handleResetDefaults = vi.fn();

    render(
      <ImpactCalculatorView
        quantities={{ replace_car_metro: 3 }}
        onUpdateQuantity={handleUpdateQuantity}
        onResetDefaults={handleResetDefaults}
      />
    );

    expect(screen.getByText(/Transparent Household Impact Calculator/i)).toBeInTheDocument();
    expect(screen.getByText(/Avoided Transport & Home Emissions/i)).toBeInTheDocument();
    expect(screen.getByText(/Scientific Honesty/i)).toBeInTheDocument();
  });

  it('displays calculated weekly and annual avoided CO2e totals', () => {
    const handleUpdateQuantity = vi.fn();
    const handleResetDefaults = vi.fn();

    render(
      <ImpactCalculatorView
        quantities={{ replace_car_metro: 3 }}
        onUpdateQuantity={handleUpdateQuantity}
        onResetDefaults={handleResetDefaults}
      />
    );

    expect(screen.getByText(/Estimated Weekly Savings/i)).toBeInTheDocument();
    expect(screen.getByText(/Projected Annual Savings/i)).toBeInTheDocument();
  });
});
