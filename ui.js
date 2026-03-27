/**
 * ui.js — Pure rendering helpers for the 997 Reconciliation Platform.
 *
 * All functions here are stateless: they accept data as arguments and
 * return HTML strings (or mutate specific DOM nodes passed to them).
 * No application state is read or written from this file.
 */

/* ── BADGE TEMPLATES ──────────────────────────────────────────── */

/**
 * Renders a colored traffic-light status badge.
 * @param {'ACCEPTED'|'REJECTED'|'PENDING'} status
 * @returns {string} HTML string
 */
function trafficBadge(status) {
  const cls   = status.toLowerCase();
  const label = cls.charAt(0).toUpperCase() + cls.slice(1);
  return `<span class="traffic ${cls}"><span class="t-dot"></span>${label}</span>`;
}

/* ── TABLE ROW TEMPLATE ───────────────────────────────────────── */

/**
 * Renders a single ledger <tr> for a transaction.
 * @param {object}  tx           Transaction record from TRANSACTIONS
 * @param {boolean} isSelected   Whether this row is currently selected
 * @returns {string} HTML string
 */
function renderLedgerRow(tx, isSelected) {
  const selectedClass = isSelected ? ' selected' : '';
  const ackDisplay    = tx.ackAt
    ? `<span class="mono">${tx.ackAt}</span>`
    : `<span style="color:var(--text-tertiary)">—</span>`;

  return `
    <tr class="clickable${selectedClass}" onclick="selectTx('${tx.id}')">
      <td>${trafficBadge(tx.status)}</td>
      <td style="font-size:12px">${tx.partner}</td>
      <td class="mono">${tx.po}</td>
      <td class="mono">${tx.sent}</td>
      <td>${ackDisplay}</td>
    </tr>
  `;
}

/* ── DETAIL PANEL TEMPLATES ───────────────────────────────────── */

/**
 * Renders the Summary tab content into #detail-body.
 * @param {object} tx  Transaction record
 */
function renderSummary(tx) {
  document.getElementById('detail-body').innerHTML = `
    <div class="summary-grid">
      <div>
        <div class="kv">
          <span class="kv-key">PO Number</span>
          <span class="kv-val">${tx.po}</span>
        </div>
        <div class="kv">
          <span class="kv-key">Trading Partner</span>
          <span class="kv-val">${tx.partner}</span>
        </div>
        <div class="kv">
          <span class="kv-key">Overall Status</span>
          <span class="kv-val">${trafficBadge(tx.status)}</span>
        </div>
      </div>
      <div>
        <div class="kv">
          <span class="kv-key">Sent At</span>
          <span class="kv-val">${tx.sent}</span>
        </div>
        <div class="kv">
          <span class="kv-key">997 Received At</span>
          <span class="kv-val">${tx.ackAt || '<span style="color:var(--text-tertiary)">pending</span>'}</span>
        </div>
        <div class="kv">
          <span class="kv-key">Errors Found</span>
          <span class="kv-val">${tx.errors.length}</span>
        </div>
      </div>
    </div>
  `;
}

/**
 * Renders the Raw 997 tab content into #detail-body.
 * Reconstructs a representative 997 interchange from the transaction data.
 * @param {object} tx  Transaction record
 */
function renderRaw997(tx) {
  const body = document.getElementById('detail-body');

  if (!tx.ackAt) {
    body.innerHTML = `<div class="empty">No 997 has been received for this transaction set.</div>`;
    return;
  }

  const partnerPadded = tx.partner.padEnd(15, ' ').slice(0, 15);
  const ak5Trailer    = tx.ak901 === 'R' ? `AK5*R*5` : `AK5*A`;
  const ak9Accepted   = tx.ak901 === 'A' ? 1 : 0;

  const segments = [
    `ISA*00* *00* *ZZ*${partnerPadded}*ZZ*SENDER123      *260325*0816*^*00501*100000001*0*P*>`,
    `GS*FA*RECVAPP*SENDAPP*20260325*0816*1*X*005010`,
    `ST*997*0001`,
    `AK1*PO*1`,
    `AK2*850*${tx.st02}`,
    ...tx.errors.map(e => e.raw),
    ak5Trailer,
    `AK9*${tx.ak901}*1*1*${ak9Accepted}`,
    `SE*${7 + tx.errors.length}*0001`,
    `GE*1*1`,
    `IEA*1*100000001`
  ];

  const rows = segments.map(seg => {
    const segId = seg.split('*')[0].replace('>', '');
    return `
      <div class="seg-row">
        <span class="sid">${segId}</span>
        <span class="stext">${seg}</span>
      </div>
    `;
  }).join('');

  body.innerHTML = `<div class="edi-raw">${rows}</div>`;
}

/**
 * Renders the Error Detail tab content into #detail-body.
 * @param {object} tx  Transaction record
 */
function renderErrors(tx) {
  const body = document.getElementById('detail-body');

  if (!tx.errors.length) {
    body.innerHTML = `<div class="empty">No errors — transaction was accepted cleanly.</div>`;
    return;
  }

  body.innerHTML = tx.errors.map(e => `
    <div class="error-card">
      <div class="error-seg">${e.seg} — ${e.desc}</div>
      <div class="error-explain">${e.explain}</div>
      <div class="error-raw">${e.raw}</div>
    </div>
  `).join('');
}

/**
 * Dispatches to the correct detail-panel renderer based on the active tab name.
 * @param {'summary'|'raw997'|'errors'} tabName
 * @param {object} tx  Transaction record
 */
function renderDetailTab(tabName, tx) {
  switch (tabName) {
    case 'summary': renderSummary(tx);  break;
    case 'raw997':  renderRaw997(tx);   break;
    case 'errors':  renderErrors(tx);   break;
  }
}
