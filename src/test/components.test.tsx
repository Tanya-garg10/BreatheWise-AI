import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FormattedMessage } from '../components/FormattedMessage';

describe('FormattedMessage Component', () => {
  it('renders plain text paragraphs properly', () => {
    render(<FormattedMessage content="Air quality is good today." />);
    expect(screen.getByText('Air quality is good today.')).toBeInTheDocument();
  });

  it('renders bold markdown formatting without raw asterisks', () => {
    render(<FormattedMessage content="Current status: **Very Unhealthy** due to smog." />);
    const boldEl = screen.getByText('Very Unhealthy');
    expect(boldEl.tagName).toBe('STRONG');
    expect(screen.queryByText('**Very Unhealthy**')).toBeNull();
  });

  it('renders bullet lists cleanly', () => {
    const markdown = `- Close windows during morning smog\n- Run kitchen exhaust hood\n- Use damp cloth for dusting`;
    render(<FormattedMessage content={markdown} />);
    expect(screen.getByText('Close windows during morning smog')).toBeInTheDocument();
    expect(screen.getByText('Run kitchen exhaust hood')).toBeInTheDocument();
    expect(screen.getByText('Use damp cloth for dusting')).toBeInTheDocument();
  });

  it('handles empty or null content gracefully without crashing', () => {
    const { container } = render(<FormattedMessage content="" />);
    expect(container.firstChild).toBeNull();
  });
});
