import { ArrowLeft, ShieldCheck, Compass } from 'lucide-react';
import { BrandMark } from './BrandMark';

export function PrivacyPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <main className="container" style={{ paddingTop: 'calc(var(--header-h) + 56px)', paddingBottom: 96, maxWidth: 820 }}>
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={() => onNavigate('/')}
        style={{ marginBottom: 28 }}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to FOLIOFORM
      </button>

      <div className="bento-card" style={{ padding: 'clamp(28px, 4vw, 48px)' }}>
        <div className="outcome-icon">
          <ShieldCheck size={22} aria-hidden="true" />
        </div>
        <span className="eyebrow" style={{ marginBottom: 14 }}>Prototype notice</span>
        <h1 className="heading-section" style={{ marginBottom: 18 }}>
          Privacy &amp; sample data notice
        </h1>
        <p className="body-lead" style={{ marginBottom: 24 }}>
          FOLIOFORM is an independent front-end product concept created as an interactive design prototype. It does not connect to banks, process payments, create accounts, or collect personal financial information.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <h2 className="heading-card" style={{ marginBottom: 6 }}>1. Local-only interactive demo</h2>
            <p className="body-sm" style={{ margin: 0 }}>
              All chart toggles, spending categories, invoice previews, and savings goal adjustments run strictly inside your browser using deterministic, fictional datasets. Refreshing the page or pressing &ldquo;Reset demo&rdquo; restores the initial state.
            </p>
          </div>
          <div>
            <h2 className="heading-card" style={{ marginBottom: 6 }}>2. No personal data collection</h2>
            <p className="body-sm" style={{ margin: 0 }}>
              This prototype does not run a waitlist form, does not request banking credentials, and does not store user-submitted records on a backend database.
            </p>
          </div>
          <div>
            <h2 className="heading-card" style={{ marginBottom: 6 }}>3. Typography &amp; assets</h2>
            <p className="body-sm" style={{ margin: 0 }}>
              Display and body typography (Plus Jakarta Sans and Inter) are served via Google Fonts. All charts, icons, and 3D architectural visuals are rendered natively inside the browser.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export function NotFoundPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <main
      className="container"
      style={{
        minHeight: 'calc(100vh - 140px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        paddingTop: 'calc(var(--header-h) + 36px)',
        paddingBottom: 72,
      }}
    >
      <div className="bento-card" style={{ maxWidth: 520, padding: '44px 36px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <div className="outcome-icon" style={{ marginBottom: 4 }}>
          <Compass size={22} aria-hidden="true" />
        </div>
        <BrandMark size={40} />
        <span className="eyebrow">Error 404</span>
        <h1 className="heading-section" style={{ fontSize: '2.2rem' }}>
          Page out of balance
        </h1>
        <p className="body-lead" style={{ textAlign: 'center' }}>
          The page you looked for does not exist in this prototype workspace. Head back home to explore the interactive demo.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('/')}>
          <ArrowLeft size={17} aria-hidden="true" />
          Return to homepage
        </button>
      </div>
    </main>
  );
}
