import { useEffect, useRef } from 'react';
import { X, Info } from 'lucide-react';
import { type InvoiceRecord, formatCurrency } from '../data/folioData';
import { StatusPill } from './StatusPill';

interface InvoiceModalProps {
  invoice: InvoiceRecord | null;
  onClose: () => void;
}

export function InvoiceModal({ invoice, onClose }: InvoiceModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!invoice) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [invoice, onClose]);

  if (!invoice) return null;

  return (
    <div
      className="dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dialog-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div>
            <span className="data-label tabular" style={{ display: 'block', marginBottom: 4 }}>
              Sample invoice · {invoice.id}
            </span>
            <h3
              id="invoice-dialog-title"
              className="heading-card"
              style={{ fontSize: '1.45rem' }}
            >
              {invoice.client}
            </h3>
            <p className="body-sm" style={{ margin: '4px 0 0' }}>
              {invoice.project}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close invoice details"
            className="btn btn-secondary btn-sm"
            style={{ width: 44, height: 44, padding: 0, flexShrink: 0 }}
          >
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginTop: 22,
            padding: 18,
            borderRadius: 18,
            background: 'rgba(173, 187, 218, 0.25)',
            border: '1px solid rgba(61, 82, 160, 0.14)',
          }}
        >
          <div>
            <span className="data-label">Invoice total</span>
            <div className="metric-large tabular" style={{ marginTop: 2 }}>
              {formatCurrency(invoice.amount, true)}
            </div>
          </div>
          <StatusPill status={invoice.status} />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginTop: 18,
          }}
        >
          <div>
            <span className="data-label">Issued</span>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{invoice.issued}</div>
          </div>
          <div>
            <span className="data-label">Due date</span>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{invoice.due}</div>
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <span className="data-label" style={{ display: 'block', marginBottom: 10 }}>
            Line items
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {invoice.lineItems.map((item) => (
              <div
                key={item.description}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: 'rgba(237, 232, 245, 0.72)',
                  border: '1px solid rgba(61, 82, 160, 0.1)',
                  fontSize: 14,
                }}
              >
                <span>
                  {item.description} × {item.qty}
                </span>
                <span className="tabular" style={{ fontWeight: 700 }}>
                  {formatCurrency(item.rate * item.qty, true)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            marginTop: 18,
            padding: '12px 14px',
            borderRadius: 12,
            background: 'rgba(112, 145, 230, 0.14)',
            border: '1px solid rgba(112, 145, 230, 0.35)',
            fontSize: 13,
            color: '#3D52A0',
          }}
        >
          <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>{invoice.note}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
            Done previewing
          </button>
        </div>
      </div>
    </div>
  );
}
