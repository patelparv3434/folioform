import {
  LayoutGrid,
  PieChart,
  FileText,
  Target,
  RotateCcw,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Plus,
  Minus,
} from 'lucide-react';
import {
  ACCOUNTS_SUMMARY,
  CURRENT_BALANCE,
  type DemoTabKey,
  EXPENSE_CATEGORIES,
  type ExpenseCategoryId,
  GOAL_SAVED_DEFAULT,
  GOAL_TARGET_MAX,
  GOAL_TARGET_MIN,
  GOAL_TARGET_STEP,
  type InvoiceRecord,
  MONTHLY_EXPENSES,
  PERIOD_DATA,
  type PeriodKey,
  RECENT_TRANSACTIONS,
  SAMPLE_INVOICES,
  formatCurrency,
  formatGoalPercent,
} from '../data/folioData';
import { CashFlowBarChart, ExpenseDonutChart } from './Charts';
import { StatusPill } from './StatusPill';

interface InteractiveDemoProps {
  activeTab: DemoTabKey;
  onTabChange: (tab: DemoTabKey) => void;
  period: PeriodKey;
  onPeriodChange: (p: PeriodKey) => void;
  selectedCategory: ExpenseCategoryId;
  onCategoryChange: (c: ExpenseCategoryId) => void;
  onOpenInvoice: (invoice: InvoiceRecord, triggerEl: HTMLElement | null) => void;
  goalTarget: number;
  onGoalTargetChange: (val: number) => void;
  onReset: () => void;
}

const TABS: { key: DemoTabKey; label: string; icon: typeof LayoutGrid }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutGrid },
  { key: 'expenses', label: 'Expenses', icon: PieChart },
  { key: 'invoices', label: 'Invoices', icon: FileText },
  { key: 'goals', label: 'Goals', icon: Target },
];

export function InteractiveDemo({
  activeTab,
  onTabChange,
  period,
  onPeriodChange,
  selectedCategory,
  onCategoryChange,
  onOpenInvoice,
  goalTarget,
  onGoalTargetChange,
  onReset,
}: InteractiveDemoProps) {
  const periodData = PERIOD_DATA[period];
  const activeCat =
    EXPENSE_CATEGORIES.find((c) => c.id === selectedCategory) || EXPENSE_CATEGORIES[0];
  const goalStats = formatGoalPercent(GOAL_SAVED_DEFAULT, goalTarget);

  return (
    <div className="demo-shell" aria-label="Interactive product walkthrough">
      {/* Demo top header */}
      <div className="demo-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="eyebrow" style={{ textTransform: 'none', letterSpacing: 0 }}>
            <span className="eyebrow-dot" aria-hidden="true" />
            Interactive preview · Sample data
          </span>
          <span className="data-label" style={{ fontSize: 12.5 }}>
            No account or bank connection required
          </span>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onReset}
          aria-label="Reset demo to initial values"
        >
          <RotateCcw size={15} aria-hidden="true" />
          Reset demo
        </button>
      </div>

      {/* Main split workspace */}
      <div className="demo-body">
        <aside className="demo-sidebar">
          <div>
            <span
              className="data-label"
              style={{ display: 'block', marginBottom: 10, paddingLeft: 6 }}
            >
              Workspace views
            </span>
            <div className="demo-tab-list" role="tablist" aria-label="Demo workspace sections">
              {TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  id={`demo-tab-${key}`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === key}
                  aria-controls={`demo-panel-${key}`}
                  className="demo-tab-btn"
                  onClick={() => onTabChange(key)}
                >
                  <Icon size={17} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 16,
              background: 'rgba(173, 187, 218, 0.25)',
              border: '1px solid rgba(61, 82, 160, 0.12)',
              fontSize: 12.5,
              color: 'rgba(61, 82, 160, 0.86)',
              lineHeight: 1.45,
            }}
          >
            <strong style={{ display: 'block', color: '#3D52A0', marginBottom: 3 }}>
              Connected state
            </strong>
            Changes here sync live with the bento showcase cards above.
          </div>
        </aside>

        <div
          id={`demo-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`demo-tab-${activeTab}`}
          className="demo-content"
          key={activeTab}
          style={{ animation: 'sheetUp 240ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        >
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 14,
                }}
              >
                <div>
                  <span className="data-label">Cash flow overview · {periodData.rangeNote}</span>
                  <h3 className="heading-card" style={{ fontSize: '1.35rem', marginTop: 4 }}>
                    {periodData.label} at a glance
                  </h3>
                </div>
                <div className="segmented" role="group" aria-label="Demo chart period">
                  {(['1W', '1M', '3M'] as PeriodKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      className="segmented-btn"
                      aria-pressed={period === key}
                      onClick={() => onPeriodChange(key)}
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: 12,
                }}
              >
                <div className="bento-card bento-card-muted" style={{ padding: 16, borderRadius: 18 }}>
                  <span className="data-label">Current balance</span>
                  <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginTop: 4 }}>
                    {formatCurrency(CURRENT_BALANCE, true)}
                  </div>
                </div>
                <div className="bento-card bento-card-muted" style={{ padding: 16, borderRadius: 18 }}>
                  <span className="data-label">Income (+)</span>
                  <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginTop: 4 }}>
                    {formatCurrency(periodData.incomeTotal, false)}
                  </div>
                </div>
                <div className="bento-card bento-card-muted" style={{ padding: 16, borderRadius: 18 }}>
                  <span className="data-label">Expenses (−)</span>
                  <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginTop: 4 }}>
                    {formatCurrency(periodData.expenseTotal, false)}
                  </div>
                </div>
                <div className="bento-card bento-card-highlight" style={{ padding: 16, borderRadius: 18 }}>
                  <span className="data-label">Net flow</span>
                  <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginTop: 4 }}>
                    {periodData.netTotal >= 0 ? '+' : '−'}
                    {formatCurrency(Math.abs(periodData.netTotal), false)}
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: 18,
                  borderRadius: 20,
                  background: 'rgba(237, 232, 245, 0.72)',
                  border: '1px solid rgba(61, 82, 160, 0.12)',
                }}
              >
                <CashFlowBarChart points={periodData.points} summary={periodData.summary} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                <div style={{ padding: 16, borderRadius: 18, background: 'rgba(173, 187, 218, 0.2)', border: '1px solid rgba(61, 82, 160, 0.1)' }}>
                  <span className="data-label" style={{ display: 'block', marginBottom: 10 }}>
                    Sample accounts
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {ACCOUNTS_SUMMARY.map((acc) => (
                      <div key={acc.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                        <span>
                          <strong style={{ color: '#3D52A0' }}>{acc.name}</strong>{' '}
                          <span className="data-label">{acc.mask}</span>
                        </span>
                        <span className="tabular" style={{ fontWeight: 700 }}>
                          {formatCurrency(acc.balance, true)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ padding: 16, borderRadius: 18, background: 'rgba(173, 187, 218, 0.2)', border: '1px solid rgba(61, 82, 160, 0.1)' }}>
                  <span className="data-label" style={{ display: 'block', marginBottom: 10 }}>
                    Recent activity
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {RECENT_TRANSACTIONS.slice(0, 3).map((tx) => (
                      <div key={tx.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, fontSize: 13.5 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                          {tx.direction === 'in' ? (
                            <ArrowUpRight size={14} aria-label="Inflow" style={{ flexShrink: 0 }} />
                          ) : (
                            <ArrowDownRight size={14} aria-label="Outflow" style={{ flexShrink: 0 }} />
                          )}
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {tx.title}
                          </span>
                        </span>
                        <span className="tabular" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {tx.direction === 'in' ? '+' : '−'}
                          {formatCurrency(tx.amount, false)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'expenses' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div>
                <span className="data-label">Monthly spending · {formatCurrency(MONTHLY_EXPENSES, false)} total</span>
                <h3 className="heading-card" style={{ fontSize: '1.35rem', marginTop: 4 }}>
                  Inspect where money goes
                </h3>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                  gap: 24,
                  alignItems: 'center',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <ExpenseDonutChart
                    categories={EXPENSE_CATEGORIES}
                    selectedId={selectedCategory}
                    onSelect={onCategoryChange}
                    size={200}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className={`interactive-row ${cat.id === selectedCategory ? 'is-active' : ''}`}
                      onClick={() => onCategoryChange(cat.id)}
                      aria-pressed={cat.id === selectedCategory}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                        <span
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: 4,
                            background: cat.color,
                            flexShrink: 0,
                          }}
                          aria-hidden="true"
                        />
                        <span style={{ fontWeight: 600 }}>{cat.name}</span>
                      </span>
                      <span className="tabular" style={{ fontWeight: 700, fontSize: 14 }}>
                        {formatCurrency(cat.amount, false)} · {cat.share}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  padding: 18,
                  borderRadius: 20,
                  background: 'rgba(112, 145, 230, 0.12)',
                  border: '1px solid rgba(61, 82, 160, 0.16)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                  <strong style={{ fontSize: 15 }}>{activeCat.name} breakdown</strong>
                  <span className="tabular" style={{ fontWeight: 700 }}>
                    {formatCurrency(activeCat.amount, false)} ({activeCat.share}% of total)
                  </span>
                </div>
                <p className="body-sm" style={{ margin: '0 0 12px' }}>
                  {activeCat.description}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
                  {activeCat.items.map((item) => (
                    <div
                      key={item.label}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 12,
                        background: 'rgba(237, 232, 245, 0.84)',
                        border: '1px solid rgba(61, 82, 160, 0.1)',
                      }}
                    >
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{item.label}</div>
                      <div className="data-label tabular" style={{ marginTop: 2 }}>
                        {item.date} · {formatCurrency(item.amount, false)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'invoices' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <span className="data-label">Sample client invoices · Click to inspect</span>
                  <h3 className="heading-card" style={{ fontSize: '1.35rem', marginTop: 4 }}>
                    Organize every upcoming payment
                  </h3>
                </div>
                <span className="tabular status-pill status-draft">
                  3 records · {formatCurrency(SAMPLE_INVOICES.reduce((a, b) => a + b.amount, 0), false)} total
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {SAMPLE_INVOICES.map((inv) => (
                  <button
                    key={inv.id}
                    type="button"
                    className="interactive-row"
                    style={{ padding: '16px 18px', flexWrap: 'wrap' }}
                    onClick={(e) => onOpenInvoice(inv, e.currentTarget)}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <span style={{ fontWeight: 700, fontSize: 15 }}>
                        {inv.id} · {inv.client}
                      </span>
                      <span className="data-label" style={{ fontSize: 12.5 }}>
                        {inv.project} · Due {inv.due}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <StatusPill status={inv.status} />
                      <span className="tabular" style={{ fontWeight: 800, fontSize: 16 }}>
                        {formatCurrency(inv.amount, false)}
                      </span>
                      <ChevronRight size={17} aria-hidden="true" />
                    </div>
                  </button>
                ))}
              </div>

              <p className="body-sm" style={{ margin: 0 }}>
                Note: Client names and invoice records are illustrative sample data. Opening a row previews invoice details locally without sending messages or collecting payment.
              </p>
            </div>
          )}

          {activeTab === 'goals' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div>
                <span className="data-label">Interactive goal calculator</span>
                <h3 className="heading-card" style={{ fontSize: '1.35rem', marginTop: 4 }}>
                  Quarterly operating reserve
                </h3>
              </div>

              <div
                style={{
                  padding: 24,
                  borderRadius: 22,
                  background: 'rgba(112, 145, 230, 0.14)',
                  border: '1px solid rgba(61, 82, 160, 0.16)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <span className="data-label">Saved toward goal</span>
                    <div className="metric-large tabular" style={{ marginTop: 4 }}>
                      {formatCurrency(GOAL_SAVED_DEFAULT, false)}{' '}
                      <span style={{ fontSize: '1.1rem', fontWeight: 600, color: 'rgba(61, 82, 160, 0.72)' }}>
                        / {formatCurrency(goalTarget, false)}
                      </span>
                    </div>
                  </div>
                  <div
                    className="tabular"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '2.2rem',
                      fontWeight: 800,
                      color: '#3D52A0',
                    }}
                  >
                    {goalStats.label}
                  </div>
                </div>

                <div
                  className="progress-track"
                  role="progressbar"
                  aria-valuenow={Math.round(goalStats.raw * 10) / 10}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Savings goal progress: ${goalStats.label}`}
                >
                  <div className="progress-fill" style={{ width: `${goalStats.raw}%` }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                    <label htmlFor="demo-goal-slider" style={{ fontWeight: 700, fontSize: 14 }}>
                      Adjust target ({formatCurrency(GOAL_TARGET_MIN, false)} – {formatCurrency(GOAL_TARGET_MAX, false)})
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ width: 40, height: 40, padding: 0 }}
                        aria-label="Decrease target by $500"
                        disabled={goalTarget <= GOAL_TARGET_MIN}
                        onClick={() => onGoalTargetChange(Math.max(GOAL_TARGET_MIN, goalTarget - GOAL_TARGET_STEP))}
                      >
                        <Minus size={16} />
                      </button>
                      <span className="tabular" style={{ minWidth: 82, textAlign: 'center', fontWeight: 800 }}>
                        {formatCurrency(goalTarget, false)}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ width: 40, height: 40, padding: 0 }}
                        aria-label="Increase target by $500"
                        disabled={goalTarget >= GOAL_TARGET_MAX}
                        onClick={() => onGoalTargetChange(Math.min(GOAL_TARGET_MAX, goalTarget + GOAL_TARGET_STEP))}
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                  <input
                    id="demo-goal-slider"
                    type="range"
                    className="goal-range"
                    min={GOAL_TARGET_MIN}
                    max={GOAL_TARGET_MAX}
                    step={GOAL_TARGET_STEP}
                    value={goalTarget}
                    onChange={(e) => onGoalTargetChange(Number(e.target.value))}
                  />
                </div>

                <p className="body-sm" style={{ margin: 0 }}>
                  {goalTarget - GOAL_SAVED_DEFAULT > 0
                    ? `${formatCurrency(goalTarget - GOAL_SAVED_DEFAULT, false)} remaining to reach your sample target.`
                    : 'Sample target reached!'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
