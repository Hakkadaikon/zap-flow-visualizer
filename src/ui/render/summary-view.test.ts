import { describe, it, expect, beforeEach } from 'vitest';
import { renderSummaryView } from './summary-view';
import { SUMMARY } from '../../domain/steps';

describe('renderSummaryView', () => {
  let container: HTMLElement;
  beforeEach(() => {
    container = document.createElement('div');
  });

  it('renders one row per verification failure entry', () => {
    renderSummaryView(container, SUMMARY);
    expect(container.querySelectorAll('.summary-view__failure-row')).toHaveLength(
      SUMMARY.verificationFailures.length,
    );
  });

  it('includes each chain diagram step label', () => {
    renderSummaryView(container, SUMMARY);
    for (const label of SUMMARY.chainDiagramSteps) {
      expect(container.textContent).toContain(label);
    }
  });
});
