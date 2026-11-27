/** Local demo catalogue: systems you can ask access to, purchase categories, WFH reasons. */

export interface SystemInfo { code: string; name: string; owner: string; levels: string[]; about: string }

export const SYSTEMS: SystemInfo[] = [
  { code: 'jira', name: 'Jira', owner: 'IT', levels: ['read', 'write', 'admin'], about: 'Issue and sprint tracking' },
  { code: 'confluence', name: 'Confluence', owner: 'IT', levels: ['read', 'write', 'admin'], about: 'Team wiki and documentation' },
  { code: 'github', name: 'GitHub (company org)', owner: 'Engineering', levels: ['read', 'write', 'admin'], about: 'Source code' },
  { code: 'aws', name: 'AWS console', owner: 'Engineering', levels: ['read', 'write', 'admin'], about: 'Cloud infrastructure' },
  { code: 'sap', name: 'SAP Finance', owner: 'Finance', levels: ['read', 'write'], about: 'Ledgers, invoices, payments' },
  { code: 'vpn', name: 'VPN', owner: 'IT', levels: ['write'], about: 'Remote access to the office network' },
  { code: 'drive', name: 'Shared drive', owner: 'IT', levels: ['read', 'write'], about: 'Department folders' },
  { code: 'salesforce', name: 'Salesforce', owner: 'Sales', levels: ['read', 'write'], about: 'Customer records' },
];

export const LEVEL_HELP: Record<string, string> = {
  read: 'See content only.',
  write: 'Create and change content.',
  admin: 'Manage settings and other users - needs a strong reason.',
};

export const CATEGORIES = ['IT hardware', 'Software licence', 'Office supplies', 'Furniture', 'Training', 'Travel', 'Other'];

/** purchases above this total also need a director's sign-off after the manager (shown as a hint) */
export const DIRECTOR_LIMIT = 50000;

export const WFH_REASONS = ['Home delivery or repair', 'Family care', 'Commute or weather', 'Focused work', 'Health', 'Other'];

/** WFH days allowed per calendar month (a soft limit, shown as a hint) */
export const WFH_PER_MONTH = 8;
