import type { SummaryData } from '../../domain/steps';

export function renderSummaryView(container: HTMLElement, summary: SummaryData): void {
  container.innerHTML = '';

  const chainSection = document.createElement('section');
  chainSection.className = 'summary-view__chain';
  const chainTitle = document.createElement('h3');
  chainTitle.textContent = '改竄防止の暗号学的チェーン';
  chainSection.appendChild(chainTitle);
  const chainList = document.createElement('ol');
  for (const label of summary.chainDiagramSteps) {
    const li = document.createElement('li');
    li.textContent = label;
    chainList.appendChild(li);
  }
  chainSection.appendChild(chainList);
  container.appendChild(chainSection);

  const failureSection = document.createElement('section');
  failureSection.className = 'summary-view__failures';
  const failureTitle = document.createElement('h3');
  failureTitle.textContent = '検証失敗パターン';
  failureSection.appendChild(failureTitle);
  const table = document.createElement('table');
  for (const row of summary.verificationFailures) {
    const tr = document.createElement('tr');
    tr.className = 'summary-view__failure-row';
    const checkCell = document.createElement('td');
    checkCell.textContent = row.check;
    const meaningCell = document.createElement('td');
    meaningCell.textContent = row.meaning;
    tr.appendChild(checkCell);
    tr.appendChild(meaningCell);
    table.appendChild(tr);
  }
  failureSection.appendChild(table);
  container.appendChild(failureSection);
}
