/**
 * app.js — Application state, event handlers, and bootstrap for the
 *           997 Reconciliation Platform.
 *
 * Depends on:
 *   data.js  → TRANSACTIONS array
 *   ui.js    → trafficBadge, renderLedgerRow, renderDetailTab
 */

/* ── APPLICATION STATE ────────────────────────────────────────── */

const state = {
  /** Currently active filter button value ('ALL' | 'ACCEPTED' | 'REJECTED' | 'PENDING') */
  activeFilter: 'ALL',

  /** Upper-cased search string from the PO search input */
  searchTerm: '',

  /** ID of the selected transaction row, or null if none */
  selectedTxId: null,

  /** Which sub-tab is open in the detail panel */
  activeDetailTab: 'summary'
};

/* ── LEDGER ────────────────────────────────────────────────────── */

/**
 * Filters TRANSACTIONS against current state and re-renders the table body.
 * Preserves (or clears) the selected row highlight.
 */
function renderLedger() {
  const filtered = TRANSACTIONS.filter(tx => {
    const matchesStatus = state.activeFilter === 'ALL' || tx.status === state.activeFilter;
    const matchesSearch = tx.po.toUpperCase().includes(state.searchTerm);
    return matchesStatus && matchesSearch;
  });

  const tbody = document.getElementById('ledger-body');

  if (!filtered.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="empty">No transactions match this filter.</div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered
    .map(tx => renderLedgerRow(tx, tx.id === state.selectedTxId))
    .join('');
}

/* ── EVENT HANDLERS ────────────────────────────────────────────── */

/**
 * Called by the filter pill buttons.
 * @param {'ALL'|'ACCEPTED'|'REJECTED'|'PENDING'} filter
 * @param {HTMLElement} btn  The clicked button element
 */
function filterTable(filter, btn) {
  state.activeFilter  = filter;
  state.selectedTxId  = null;

  document.getElementById('detail-panel').classList.remove('open');
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  renderLedger();
}

/**
 * Called on keyup in the PO search input.
 * @param {KeyboardEvent} event
 */
function handleSearch(event) {
  state.searchTerm = event.target.value.toUpperCase();
  renderLedger();
}

/**
 * Called when a ledger row is clicked.
 * Opens / refreshes the detail panel for the selected transaction.
 * @param {string} id  Transaction ID (e.g. 'T003')
 */
function selectTx(id) {
  state.selectedTxId  = id;
  state.activeDetailTab = 'summary';

  // Re-render table to update selected highlight
  renderLedger();

  // Reset detail tab UI to Summary
  document.querySelectorAll('.dtab').forEach((tab, i) => {
    tab.classList.toggle('active', i === 0);
  });

  // Show and populate the panel
  document.getElementById('detail-panel').classList.add('open');
  refreshDetailPanel();
}

/**
 * Called when a detail sub-tab is clicked.
 * @param {'summary'|'raw997'|'errors'} tab
 * @param {HTMLElement} el  The clicked tab element
 */
function switchDetailTab(tab, el) {
  state.activeDetailTab = tab;

  document.querySelectorAll('.dtab').forEach(d => d.classList.remove('active'));
  if (el) el.classList.add('active');

  refreshDetailPanel();
}

/* ── DETAIL PANEL ──────────────────────────────────────────────── */

/**
 * Looks up the selected transaction and delegates to the appropriate renderer.
 */
function refreshDetailPanel() {
  const tx = TRANSACTIONS.find(t => t.id === state.selectedTxId);
  if (!tx) return;
  renderDetailTab(state.activeDetailTab, tx);
}

/* ── INIT ──────────────────────────────────────────────────────── */

/**
 * Bootstrap: render the ledger on page load.
 */
(function init() {
  renderLedger();
})();
