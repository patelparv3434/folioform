export type PeriodKey = '1W' | '1M' | '3M';
export type DemoTabKey = 'overview' | 'expenses' | 'invoices' | 'goals';
export type ExpenseCategoryId = 'operations' | 'subscriptions' | 'marketing' | 'other';
export type InvoiceStatus = 'Due' | 'Paid' | 'Draft';

export interface CashFlowPoint {
  label: string;
  income: number;
  expenses: number;
  net: number;
  balance: number;
}

export interface PeriodDataset {
  key: PeriodKey;
  label: string;
  rangeNote: string;
  incomeTotal: number;
  expenseTotal: number;
  netTotal: number;
  deltaLabel: string;
  summary: string;
  points: CashFlowPoint[];
}

export interface ExpenseCategory {
  id: ExpenseCategoryId;
  name: string;
  amount: number;
  share: number;
  color: string;
  description: string;
  items: { label: string; amount: number; date: string }[];
}

export interface InvoiceRecord {
  id: string;
  client: string;
  amount: number;
  status: InvoiceStatus;
  issued: string;
  due: string;
  project: string;
  note: string;
  lineItems: { description: string; qty: number; rate: number }[];
}

export interface TransactionItem {
  id: string;
  title: string;
  category: string;
  date: string;
  amount: number;
  direction: 'in' | 'out';
}

export const STARTING_BALANCE = 21520.5;
export const MONTHLY_INCOME = 8420;
export const MONTHLY_EXPENSES = 5260;
export const NET_CASH_FLOW = MONTHLY_INCOME - MONTHLY_EXPENSES; // 3160
export const CURRENT_BALANCE = STARTING_BALANCE + NET_CASH_FLOW; // 24680.50

export const GOAL_SAVED_DEFAULT = 3750;
export const GOAL_TARGET_DEFAULT = 5000;
export const GOAL_TARGET_MIN = 4000;
export const GOAL_TARGET_MAX = 10000;
export const GOAL_TARGET_STEP = 500;

export const HERO_BALANCE_SERIES = [
  { label: 'Wk 1', value: 21520.5 },
  { label: 'Wk 2', value: 22190.0 },
  { label: 'Wk 3', value: 22940.25 },
  { label: 'Wk 4', value: 23480.0 },
  { label: 'Wk 5', value: 24115.5 },
  { label: 'Now', value: 24680.5 },
];

export const HERO_INCOME_SPARK = [1420, 1890, 1650, 2140, 2320, 2580];

export const PERIOD_DATA: Record<PeriodKey, PeriodDataset> = {
  '1W': {
    key: '1W',
    label: 'Last 7 days',
    rangeNote: 'Mon – Sun · Sample week',
    incomeTotal: 2260,
    expenseTotal: 1180,
    netTotal: 1080,
    deltaLabel: '+$1,080 net inflow',
    summary: 'Over the past 7 days, sample income totaled $2,260 against $1,180 in expenses, leaving +$1,080 in net cash flow.',
    points: [
      { label: 'Mon', income: 420, expenses: 190, net: 230, balance: 23830.5 },
      { label: 'Tue', income: 210, expenses: 240, net: -30, balance: 23800.5 },
      { label: 'Wed', income: 640, expenses: 180, net: 460, balance: 24260.5 },
      { label: 'Thu', income: 140, expenses: 160, net: -20, balance: 24240.5 },
      { label: 'Fri', income: 520, expenses: 210, net: 310, balance: 24550.5 },
      { label: 'Sat', income: 190, expenses: 110, net: 80, balance: 24630.5 },
      { label: 'Sun', income: 140, expenses: 90, net: 50, balance: 24680.5 },
    ],
  },
  '1M': {
    key: '1M',
    label: 'This month',
    rangeNote: 'Monthly summary · Sample data',
    incomeTotal: MONTHLY_INCOME,
    expenseTotal: MONTHLY_EXPENSES,
    netTotal: NET_CASH_FLOW,
    deltaLabel: '+$3,160 net inflow (+14.7%)',
    summary: 'For this sample month, income totaled $8,420.00 and expenses totaled $5,260.00, producing +$3,160.00 net cash flow and a $24,680.50 balance.',
    points: [
      { label: 'W1', income: 2150, expenses: 1180, net: 970, balance: 22490.5 },
      { label: 'W2', income: 1480, expenses: 1620, net: -140, balance: 22350.5 },
      { label: 'W3', income: 2490, expenses: 1140, net: 1350, balance: 23700.5 },
      { label: 'W4', income: 2300, expenses: 1320, net: 980, balance: 24680.5 },
    ],
  },
  '3M': {
    key: '3M',
    label: 'Last 3 months',
    rangeNote: 'Quarterly view · Sample data',
    incomeTotal: 23480,
    expenseTotal: 15640,
    netTotal: 7840,
    deltaLabel: '+$7,840 net inflow (3M)',
    summary: 'Across the sample 3-month window, income reached $23,480 with $15,640 in expenses and +$7,840 net positive balance change.',
    points: [
      { label: 'Oct', income: 7120, expenses: 5210, net: 1910, balance: 18750.5 },
      { label: 'Nov', income: 7940, expenses: 5170, net: 2770, balance: 21520.5 },
      { label: 'Dec', income: 8420, expenses: 5260, net: 3160, balance: 24680.5 },
    ],
  },
};

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  {
    id: 'operations',
    name: 'Operations',
    amount: 2100,
    share: Math.round((2100 / MONTHLY_EXPENSES) * 100),
    color: '#3D52A0',
    description: 'Studio workspace, accounting support, and core delivery tools.',
    items: [
      { label: 'Shared workspace pass', amount: 1200, date: 'Dec 02' },
      { label: 'Bookkeeping retainer', amount: 540, date: 'Dec 09' },
      { label: 'Cloud infrastructure', amount: 360, date: 'Dec 15' },
    ],
  },
  {
    id: 'subscriptions',
    name: 'Subscriptions',
    amount: 1240,
    share: Math.round((1240 / MONTHLY_EXPENSES) * 100),
    color: '#7091E6',
    description: 'Recurring design, engineering, and team communication software.',
    items: [
      { label: 'Design & prototyping suite', amount: 460, date: 'Dec 04' },
      { label: 'Collaboration workspace', amount: 410, date: 'Dec 11' },
      { label: 'Analytics & monitoring', amount: 370, date: 'Dec 18' },
    ],
  },
  {
    id: 'marketing',
    name: 'Marketing',
    amount: 1120,
    share: Math.round((1120 / MONTHLY_EXPENSES) * 100),
    color: '#8697C4',
    description: 'Portfolio promotion, newsletter tooling, and sample campaigns.',
    items: [
      { label: 'Sponsored newsletter slot', amount: 620, date: 'Dec 06' },
      { label: 'Domain & web hosting', amount: 210, date: 'Dec 12' },
      { label: 'Creative print samples', amount: 290, date: 'Dec 19' },
    ],
  },
  {
    id: 'other',
    name: 'Other',
    amount: 800,
    share: Math.round((800 / MONTHLY_EXPENSES) * 100),
    color: '#ADBBDA',
    description: 'Client travel, reference books, and incidental studio items.',
    items: [
      { label: 'Local transit & meetings', amount: 380, date: 'Dec 07' },
      { label: 'Typography licenses', amount: 280, date: 'Dec 14' },
      { label: 'Studio supplies', amount: 140, date: 'Dec 20' },
    ],
  },
];

export const SAMPLE_INVOICES: InvoiceRecord[] = [
  {
    id: 'FF-001',
    client: 'Alder Studio',
    amount: 1250,
    status: 'Due',
    issued: 'Dec 08, 2026',
    due: 'Dec 29, 2026',
    project: 'Q4 Design System Audit',
    note: 'Sample invoice record for interactive preview. No payment is processed.',
    lineItems: [
      { description: 'Component architecture review', qty: 1, rate: 800 },
      { description: 'Responsive grid documentation', qty: 1, rate: 450 },
    ],
  },
  {
    id: 'FF-002',
    client: 'Northline Works',
    amount: 840,
    status: 'Paid',
    issued: 'Nov 24, 2026',
    due: 'Dec 10, 2026',
    project: 'Landing Page Motion Spec',
    note: 'Marked as paid in this illustrative dataset.',
    lineItems: [
      { description: 'Interaction choreography map', qty: 1, rate: 540 },
      { description: 'Accessible motion checklist', qty: 1, rate: 300 },
    ],
  },
  {
    id: 'FF-003',
    client: 'Cedar Workshop',
    amount: 420,
    status: 'Draft',
    issued: 'Dec 19, 2026',
    due: 'Jan 09, 2027',
    project: 'Brand Color Token Setup',
    note: 'Draft preview only — nothing is sent externally.',
    lineItems: [
      { description: 'Color contrast & token matrix', qty: 1, rate: 420 },
    ],
  },
];

export const RECENT_TRANSACTIONS: TransactionItem[] = [
  {
    id: 'tx-1',
    title: 'Northline Works (FF-002)',
    category: 'Invoice paid',
    date: 'Dec 18',
    amount: 840,
    direction: 'in',
  },
  {
    id: 'tx-2',
    title: 'Shared workspace pass',
    category: 'Operations',
    date: 'Dec 15',
    amount: 1200,
    direction: 'out',
  },
  {
    id: 'tx-3',
    title: 'Retainer milestone — Studio',
    category: 'Client income',
    date: 'Dec 11',
    amount: 2490,
    direction: 'in',
  },
  {
    id: 'tx-4',
    title: 'Design & prototyping suite',
    category: 'Subscriptions',
    date: 'Dec 04',
    amount: 460,
    direction: 'out',
  },
];

export const ACCOUNTS_SUMMARY = [
  { name: 'Operating account', mask: '•••• 4021', balance: 18420.5, share: 75 },
  { name: 'Reserve & goals', mask: '•••• 8814', balance: 3750.0, share: 15 },
  { name: 'Tax buffer', mask: '•••• 1190', balance: 2510.0, share: 10 },
];

export function formatCurrency(value: number, withDecimals = true): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: withDecimals ? 2 : 0,
    maximumFractionDigits: withDecimals ? 2 : 0,
  }).format(value);
}

export function formatGoalPercent(saved: number, target: number): { raw: number; label: string } {
  const clamped = Math.min(Math.max((saved / target) * 100, 0), 100);
  const roundedOne = Math.round(clamped * 10) / 10;
  const label = Number.isInteger(roundedOne) ? `${roundedOne}%` : `${roundedOne.toFixed(1)}%`;
  return { raw: clamped, label };
}
