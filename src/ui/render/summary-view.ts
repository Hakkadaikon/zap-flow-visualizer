import type { SummaryData } from '../../domain/steps';
import { el } from '../dom';
import { CircleX, Info, icon } from '../icons';

export function renderSummaryView(container: HTMLElement, summary: SummaryData): void {
  const chain = el('ol', 'summary__chain');
  summary.chainDiagramSteps.forEach((label, i) => {
    const li = el('li', undefined, label);
    li.style.setProperty('--i', String(i)); // stagger index for the reveal animation
    chain.append(li);
  });

  const table = el('table', 'summary__table');
  const headRow = el('tr');
  for (const label of ['失敗したチェック', '根拠', '意味']) {
    const th = el('th', undefined, label);
    th.scope = 'col';
    headRow.append(th);
  }
  const thead = el('thead');
  thead.append(headRow);
  const tbody = el('tbody');
  for (const row of summary.verificationFailures) {
    const tr = el('tr');
    const check = el('td', 'summary__check');
    check.append(icon(CircleX, 'summary__mark'), row.check);
    tr.append(check, el('td', 'summary__basis', row.basis), el('td', undefined, row.meaning));
    // data-label feeds the stacked mobile layout, where thead is hidden.
    for (const [i, td] of [...tr.children].entries()) (td as HTMLElement).dataset.label = headRow.children[i].textContent!;
    tbody.append(tr);
  }
  table.append(el('caption', undefined, '検証に失敗したら、何が起きているか'), thead, tbody);

  const caveat = el('p', 'summary__caveat');
  caveat.append(icon(Info, 'summary__caveat-icon'), summary.caveat);

  container.replaceChildren(
    el('h2', undefined, 'まとめ'),
    el('h3', undefined, '改ざんを検出する署名とハッシュの関係'),
    chain,
    el('h3', undefined, '検証失敗パターン'),
    table,
    caveat,
  );
}
