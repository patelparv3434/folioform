import { CheckCircle2, Clock, FileEdit } from 'lucide-react';
import type { InvoiceStatus } from '../data/folioData';

export function StatusPill({ status }: { status: InvoiceStatus }) {
  if (status === 'Paid') {
    return (
      <span className="status-pill status-paid">
        <CheckCircle2 size={13} aria-hidden="true" />
        <span>Paid</span>
      </span>
    );
  }
  if (status === 'Due') {
    return (
      <span className="status-pill status-due">
        <Clock size={13} aria-hidden="true" />
        <span>Due</span>
      </span>
    );
  }
  return (
    <span className="status-pill status-draft">
      <FileEdit size={13} aria-hidden="true" />
      <span>Draft</span>
    </span>
  );
}
