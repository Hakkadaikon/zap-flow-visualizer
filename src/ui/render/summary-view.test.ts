import { describe, it, expect, beforeEach } from 'vitest';
import { renderSummaryView } from './summary-view';
import { SUMMARY } from '../../domain/steps';

describe('renderSummaryView', () => {
  let container: HTMLElement;
  beforeEach(() => {
    container = document.createElement('div');
    renderSummaryView(container, SUMMARY);
  });

  it('renders each chain step in order', () => {
    const items = [...container.querySelectorAll('ol li')].map((li) => li.textContent);
    expect(items).toEqual(SUMMARY.chainDiagramSteps);
  });

  it('renders the failure table with a caption and column headers', () => {
    expect(container.querySelector('table caption')).not.toBeNull();
    expect(container.querySelectorAll('thead th')).toHaveLength(3);
  });

  it('renders one body row per failure with check, basis and meaning', () => {
    const rows = container.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(SUMMARY.verificationFailures.length);
    const first = SUMMARY.verificationFailures[0];
    expect([...rows[0].children].map((c) => c.textContent)).toEqual([first.check, first.basis, first.meaning]);
  });

  it('labels every body cell with its column header for the stacked mobile layout', () => {
    const headers = [...container.querySelectorAll('thead th')].map((th) => th.textContent);
    for (const row of container.querySelectorAll('tbody tr')) {
      expect([...row.children].map((c) => c.getAttribute('data-label'))).toEqual(headers);
    }
  });

  it('shows the not-a-proof-of-payment caveat', () => {
    expect(container.textContent).toContain(SUMMARY.caveat);
  });
});
