import { monthsAgo, organisation } from '../../_shared/demo-data';

// Monthly invoices for the last six months, newest first. Each is issued on the
// first of the month it covers, worked out from today, so the newest invoice is
// always this month's. That one could not be charged, which is what the
// Billing page and the Dashboard warn about. Amounts are in EUR, and the plan
// cost less before the price change three months ago.
const history = [
  { amount: organisation.monthlyPrice, status: 'failed' },
  { amount: organisation.monthlyPrice, status: 'paid' },
  { amount: organisation.monthlyPrice, status: 'paid' },
  { amount: 420, status: 'paid' },
  { amount: 420, status: 'paid' },
  { amount: 420, status: 'paid' },
] as const;

// Most invoices are paid, so their badge stays neutral and only the failed one
// has colour.
export const invoiceStatus = {
  paid: { label: 'Paid', variant: 'default' },
  failed: { label: 'Failed', variant: 'error' },
} as const;

export const getInvoices = () =>
  history.map((invoice, index) => {
    const date = monthsAgo(index);
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    return { id: `INV-${date.getUTCFullYear()}-${month}`, date, ...invoice };
  });

export type Invoice = ReturnType<typeof getInvoices>[number];
