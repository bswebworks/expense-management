/** What makes this app "Employee Expense Management" - everything in core/ is shared with the absence app. */
import { SYSTEMS } from './pages/catalog';

export const APP_CODE = 'eem' as const;
export const APP_NAME = 'Employee Expense Management';
export const APP_SHORT = 'EEM';

export const NAV = [
  { path: '/home', label: 'My requests' },
  { path: '/access', label: 'Access request' },
  { path: '/wfh', label: 'Work from home' },
  { path: '/purchase', label: 'Purchase' },
];

/** request types of this app (same codes as htmlBuilder-api approvals/registry.py) */
export const TYPES = [
  { code: 'access', name: 'Access request' },
  { code: 'wfh', name: 'Work from home' },
  { code: 'purchase', name: 'Purchase request' },
];

const LABELS: Record<string, string> = {
  system: 'System', access_level: 'Access level', from: 'From', to: 'To', permanent: 'Permanent',
  justification: 'Justification', ticket: 'Ticket', days: 'Working days', reason: 'Reason', location: 'Working from',
  reachable: 'Reachable on', item: 'Item', category: 'Category', quantity: 'Quantity', unit_price: 'Unit price',
  total: 'Total', vendor: 'Vendor', needed_by: 'Needed by', link: 'Product link',
};

export const money = (v: unknown): string =>
  Number(v).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

/** the order fields are listed in a request's details (the database doesn't keep JSON key order) */
export const FIELD_ORDER = Object.keys(LABELS);

export const fieldLabel = (key: string): string =>
  LABELS[key] ?? key.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());

export function formatField(key: string, v: unknown): string {
  if (['from', 'to', 'needed_by'].includes(key)) return new Date(String(v) + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  if (key === 'unit_price' || key === 'total') return money(v);
  if (key === 'system') return SYSTEMS.find(s => s.code === v)?.name ?? String(v);
  if (key === 'access_level') return String(v).replace(/^./, c => c.toUpperCase());
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (key === 'days') return `${v} ${Number(v) === 1 ? 'day' : 'days'}`;
  return String(v);
}
