import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Menu,
  X,
  Eye,
  CalendarClock,
  Layers,
  ChevronDown,
  ChevronRight,
  Plus,
  Minus,
  Check,
  Wallet,
  Activity,
  Sparkles,
} from 'lucide-react';
import {
  ACCOUNTS_SUMMARY,
  CURRENT_BALANCE,
  type DemoTabKey,
  EXPENSE_CATEGORIES,
  type ExpenseCategoryId,
  GOAL_SAVED_DEFAULT,
  GOAL_TARGET_DEFAULT,
  GOAL_TARGET_MAX,
  GOAL_TARGET_MIN,
  GOAL_TARGET_STEP,
  HERO_BALANCE_SERIES,
  HERO_INCOME_SPARK,
  type InvoiceRecord,
  MONTHLY_EXPENSES,
  MONTHLY_INCOME,
  PERIOD_DATA,
  type PeriodKey,
  RECENT_TRANSACTIONS,
  SAMPLE_INVOICES,
  formatCurrency,
  formatGoalPercent,
} from './data/folioData';
import { BrandMark } from './components/BrandMark';
import { HeroScene3D } from './components/HeroScene3D';
import { CtaOrbScene3D } from './components/CtaOrbScene3D';
import {
  BalanceLineChart,
  CashFlowBarChart,
  ExpenseDonutChart,
  Sparkline,
} from './components/Charts';
import { StatusPill } from './components/StatusPill';
import { InvoiceModal } from './components/InvoiceModal';
import { InteractiveDemo } from './components/InteractiveDemo';
import { MagneticButton } from './components/MagneticButton';
import { CustomCursor } from './components/CustomCursor';
import { NotFoundPage, PrivacyPage } from './components/SecondaryPages';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FAQ_ITEMS = [
  {
    q: 'Is FOLIOFORM connected to real bank accounts?',
    a: 'No. This is an independent front-end product concept built with deterministic, illustrative sample data. No banking credentials, logins, or payment details are ever requested.',
  },
  {
    q: 'Why are all controls synced across sections?',
    a: 'The living bento grid shares one local client state. Switching between 1W, 1M, and 3M, focusing an expense category, or adjusting the savings goal updates both the showcase tiles and the walkthrough workspace simultaneously.',
  },
  {
    q: 'What does “Concept pricing” mean?',
    a: 'The Personal ($0/month) and Studio ($12/month) cards illustrate how a product like this could be structured. There is no checkout, billing system, or subscription processing.',
  },
  {
    q: 'Does the site respect reduced motion and keyboard navigation?',
    a: 'Yes. Every control works via keyboard with visible focus outlines, modal dialogs restore focus to their trigger button, and enabling reduced motion disables the preloader, smooth scroll hijacking, and continuous 3D rotation.',
  },
];

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export function App() {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const scrollProgressRef = useRef(0);
  const lastInvoiceTriggerRef = useRef<HTMLElement | null>(null);

  // Simple clean SPA route state supporting '/', '/privacy', and branded 404
  const [route, setRoute] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    const p = window.location.pathname;
    return p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p;
  });

  // Shared live interactive demo state
  const [period, setPeriod] = useState<PeriodKey>('1M');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategoryId>('operations');
  const [activeTab, setActiveTab] = useState<DemoTabKey>('overview');
  const [goalTarget, setGoalTarget] = useState<number>(GOAL_TARGET_DEFAULT);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showPreloader, setShowPreloader] = useState(!reducedMotion && route === '/');

  const periodData = PERIOD_DATA[period];
  const activeCategory =
    EXPENSE_CATEGORIES.find((c) => c.id === selectedCategory) || EXPENSE_CATEGORIES[0];
  const goalStats = formatGoalPercent(GOAL_SAVED_DEFAULT, goalTarget);

  // Browser back/forward navigation
  useEffect(() => {
    const onPop = () => {
      const p = window.location.pathname;
      setRoute(p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p);
      setMobileMenuOpen(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Update title per route
  useEffect(() => {
    if (route === '/privacy') {
      document.title = 'Privacy & Sample Data Notice — FOLIOFORM';
    } else if (route !== '/') {
      document.title = 'Page Not Found — FOLIOFORM';
    } else {
      document.title = 'FOLIOFORM — A clearer financial workspace';
    }
  }, [route]);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(path);
    setMobileMenuOpen(false);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  const scrollToSection = useCallback(
    (id: string) => {
      setMobileMenuOpen(false);
      const executeScroll = () => {
        const el = document.getElementById(id);
        if (!el) return;
        const offset = -84;
        if (lenisRef.current && !reducedMotion) {
          lenisRef.current.scrollTo(el, { offset, duration: 1.0 });
        } else {
          const y = el.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({ top: Math.max(0, y), behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      };

      if (route !== '/') {
        navigate('/');
        window.setTimeout(executeScroll, 60);
      } else {
        executeScroll();
      }
    },
    [navigate, reducedMotion, route]
  );

  // Header scroll state
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape closes mobile menu
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  // Lenis smooth scroll synchronized with GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion || route !== '/') return;
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion, route]);

  // Master GSAP Choreography
  useGSAP(
    () => {
      if (route !== '/') return;
      if (reducedMotion) {
        setShowPreloader(false);
        return;
      }

      const mm = gsap.matchMedia();

      // 1. Scroll progress hairline
      gsap.to('.scroll-progress', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2,
        },
      });

      // 2. Hero 3D camera progress coupled to ScrollTrigger
      ScrollTrigger.create({
        trigger: '.hero-section',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });

      // 3. Cinematic opening timeline
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => setShowPreloader(false),
      });

      if (showPreloader) {
        tl.to('.preloader-bar-fill', { scaleX: 1, duration: 0.45, ease: 'power2.inOut' })
          .to('.preloader-wordmark', { y: -12, opacity: 0, duration: 0.28 }, '>-0.04')
          .to(
            '.preloader',
            { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'expo.inOut' },
            '<0.06'
          );
      }

      tl.fromTo(
        '.hero-3d-stage',
        { clipPath: 'inset(8% 0% 0% 0%)', opacity: 0.6 },
        { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 0.78, ease: 'expo.out' },
        showPreloader ? '-=0.35' : 0
      )
        .from(
          '.hero-line',
          { yPercent: 108, opacity: 0, stagger: 0.08, duration: 0.65 },
          '<0.08'
        )
        .from(
          '.hero-fade',
          { y: 18, opacity: 0, stagger: 0.06, duration: 0.5 },
          '<0.14'
        )
        .from(
          '.hero-tile-anim',
          { y: 24, scale: 0.96, opacity: 0, stagger: 0.065, duration: 0.56, ease: 'power3.out' },
          '<0.08'
        )
        .from(
          '.site-header',
          { y: -16, opacity: 0, duration: 0.45 },
          '<0.1'
        );

      // 4. Section-specific ScrollTrigger reveals (desktop + mobile tuned)
      mm.add('(min-width: 768px)', () => {
        // Intro split text
        gsap.from('.intro-reveal', {
          y: 28,
          opacity: 0,
          stagger: 0.09,
          duration: 0.62,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#overview',
            start: 'top 78%',
            once: true,
          },
        });

        // Feature bento grid asymmetric settle
        gsap.from('.feat-card-anim', {
          y: 36,
          scale: 0.97,
          opacity: 0,
          stagger: 0.08,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.feature-bento',
            start: 'top 80%',
            once: true,
          },
        });

        // Demo shell clip-path unfold
        gsap.fromTo(
          '.demo-shell',
          { clipPath: 'inset(6% 2% 0% 2% round 32px)', y: 28, opacity: 0.85 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 32px)',
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#demo',
              start: 'top 78%',
              once: true,
            },
          }
        );

        // How it works horizontal rail scrub
        gsap.to('.steps-rail-fill', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#how-it-works',
            start: 'top 70%',
            end: 'bottom 58%',
            scrub: 0.35,
          },
        });

        gsap.from('.step-card-anim', {
          y: 30,
          opacity: 0,
          stagger: 0.14,
          duration: 0.58,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.steps-grid',
            start: 'top 80%',
            once: true,
          },
        });

        // Pricing cards
        gsap.from('.price-card-anim', {
          y: 28,
          opacity: 0,
          stagger: 0.12,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.pricing-grid',
            start: 'top 82%',
            once: true,
          },
        });

        // Final CTA reveal
        gsap.from('.cta-banner', {
          scale: 0.96,
          y: 26,
          opacity: 0.8,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.cta-banner',
            start: 'top 86%',
            once: true,
          },
        });
      });

      mm.add('(max-width: 767px)', () => {
        gsap.utils.toArray<HTMLElement>('.intro-reveal, .feat-card-anim, .step-card-anim, .price-card-anim').forEach((el) => {
          gsap.from(el, {
            y: 18,
            opacity: 0,
            duration: 0.48,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [route, reducedMotion] }
  );

  // Pointer-follow subtle highlight on desktop bento cards
  const handleCardSpot = (e: React.MouseEvent<HTMLElement>) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  const handleOpenInvoice = (inv: InvoiceRecord, triggerEl: HTMLElement | null) => {
    lastInvoiceTriggerRef.current = triggerEl;
    setSelectedInvoice(inv);
  };

  const handleCloseInvoice = useCallback(() => {
    setSelectedInvoice(null);
    window.setTimeout(() => {
      lastInvoiceTriggerRef.current?.focus();
    }, 10);
  }, []);

  const handleResetDemo = () => {
    setActiveTab('overview');
    setPeriod('1M');
    setSelectedCategory('operations');
    setGoalTarget(GOAL_TARGET_DEFAULT);
    setSelectedInvoice(null);
  };

  return (
    <div ref={rootRef}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <CustomCursor />

      {route === '/' && <div className="scroll-progress" aria-hidden="true" />}

      {/* Cinematic Opening Preloader (auto-hidden for reduced motion) */}
      {showPreloader && route === '/' && !reducedMotion && (
        <div className="preloader" aria-hidden="true">
          <div className="preloader-wordmark">
            <BrandMark light size={38} />
            <span>FOLIOFORM</span>
          </div>
          <div className="preloader-bar-track">
            <div className="preloader-bar-fill" />
          </div>
        </div>
      )}

      {/* ====================================================================
          1. NAVIGATION
          ==================================================================== */}
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container nav-inner">
          <a
            href="/"
            className="brand-mark"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            aria-label="FOLIOFORM homepage"
          >
            <BrandMark size={30} />
            <span>FOLIOFORM</span>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            <a
              href="#features"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('features');
              }}
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('how-it-works');
              }}
            >
              How it works
            </a>
            <a
              href="#pricing"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('pricing');
              }}
            >
              Pricing
            </a>
          </nav>

          <div className="nav-actions">
            <MagneticButton
              type="button"
              className="btn btn-primary btn-sm nav-desktop-cta"
              onClick={() => scrollToSection('demo')}
            >
              Explore the demo
              <ArrowRight size={15} className="btn-arrow" aria-hidden="true" />
            </MagneticButton>
            <button
              type="button"
              className="menu-toggle"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          className="mobile-menu-panel"
          aria-label="Mobile navigation"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { id: 'features', label: 'Features' },
              { id: 'how-it-works', label: 'How it works' },
              { id: 'pricing', label: 'Pricing' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="interactive-row"
                style={{ fontWeight: 700, fontSize: 16 }}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
              >
                {item.label}
                <ChevronRight size={18} aria-hidden="true" />
              </a>
            ))}
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 8 }}
              onClick={() => scrollToSection('demo')}
            >
              Explore the demo
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}

      {/* Route Switch */}
      {route === '/privacy' ? (
        <PrivacyPage onNavigate={navigate} />
      ) : route !== '/' ? (
        <NotFoundPage onNavigate={navigate} />
      ) : (
        <main id="main-content">
          {/* ==================================================================
              2. HERO — 3D Architectural Plinth Stage + Split Interactive Bento
              ================================================================== */}
          <section className="hero-section" aria-label="FOLIOFORM hero">
            <HeroScene3D
              scrollProgressRef={scrollProgressRef}
              reducedMotion={reducedMotion}
            />

            <div className="container hero-grid">
              {/* Left Narrative Column */}
              <div className="hero-copy">
                <span className="eyebrow hero-fade">
                  <span className="eyebrow-dot" aria-hidden="true" />
                  Tactile Bento Workspace · Sample Data
                </span>

                <h1 className="display-hero">
                  <span className="line-mask">
                    <span className="line-mask-inner hero-line">Your money.</span>
                  </span>
                  <span className="line-mask">
                    <span
                      className="line-mask-inner hero-line"
                      style={{ color: 'var(--c-blue)' }}
                    >
                      In perfect
                    </span>
                  </span>
                  <span className="line-mask">
                    <span className="line-mask-inner hero-line">balance.</span>
                  </span>
                </h1>

                <p className="body-lead hero-fade" style={{ maxWidth: '46ch' }}>
                  A clearer way to understand cash flow, track expenses and stay on top of every invoice inside one calm, interactive financial workspace.
                </p>

                <div className="hero-actions hero-fade">
                  <MagneticButton
                    type="button"
                    className="btn btn-primary"
                    onClick={() => scrollToSection('demo')}
                  >
                    Explore the demo
                    <ArrowRight size={17} className="btn-arrow" aria-hidden="true" />
                  </MagneticButton>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => scrollToSection('how-it-works')}
                  >
                    See how it works
                  </button>
                </div>
              </div>

              {/* Right Interactive Asymmetric Bento Dashboard */}
              <div className="hero-bento" aria-label="Interactive hero financial dashboard preview">
                {/* Available balance (span 2x1) */}
                <article
                  className="bento-card bento-card-interactive hero-tile-balance hero-tile-anim"
                  onMouseMove={handleCardSpot}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                    <div>
                      <span className="data-label">Available balance</span>
                      <div className="metric-large tabular" style={{ marginTop: 4 }}>
                        {formatCurrency(CURRENT_BALANCE, true)}
                      </div>
                    </div>
                    <span className="status-pill status-paid tabular">
                      <ArrowUpRight size={13} aria-hidden="true" />
                      +$3,160 (+14.7%)
                    </span>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <BalanceLineChart data={HERO_BALANCE_SERIES} height={64} />
                  </div>
                </article>

                {/* Monthly income (span 1x1) */}
                <article
                  className="bento-card bento-card-interactive bento-card-highlight hero-tile-income hero-tile-anim"
                  onMouseMove={handleCardSpot}
                >
                  <span className="data-label">Monthly income</span>
                  <div
                    className="tabular"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.65rem',
                      fontWeight: 800,
                      marginTop: 6,
                      letterSpacing: '-0.03em',
                    }}
                  >
                    {formatCurrency(MONTHLY_INCOME, false)}
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <Sparkline values={HERO_INCOME_SPARK} />
                  </div>
                  <span className="data-label" style={{ fontSize: 12, display: 'block', marginTop: 6 }}>
                    Sample inflow trend
                  </span>
                </article>

                {/* Cash flow chart (span 2x2) */}
                <article
                  className="bento-card bento-card-interactive hero-tile-cashflow hero-tile-anim"
                  onMouseMove={handleCardSpot}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                    <div>
                      <span className="data-label">Cash flow · {periodData.label}</span>
                      <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 800, marginTop: 2 }}>
                        {periodData.netTotal >= 0 ? '+' : '−'}
                        {formatCurrency(Math.abs(periodData.netTotal), false)} net
                      </div>
                    </div>
                    <div className="segmented" role="group" aria-label="Hero cash flow period">
                      {(['1W', '1M', '3M'] as PeriodKey[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          className="segmented-btn"
                          style={{ minWidth: 40, minHeight: 32, padding: '4px 9px', fontSize: 12 }}
                          aria-pressed={period === key}
                          onClick={() => setPeriod(key)}
                        >
                          {key}
                        </button>
                      ))}
                    </div>
                  </div>
                  <CashFlowBarChart
                    points={periodData.points}
                    compact
                    summary={periodData.summary}
                  />
                </article>

                {/* Spending donut (span 1x1) */}
                <article
                  className="bento-card bento-card-interactive hero-tile-spending hero-tile-anim"
                  onMouseMove={handleCardSpot}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, textAlign: 'center' }}
                >
                  <span className="data-label">Spending</span>
                  <ExpenseDonutChart
                    categories={EXPENSE_CATEGORIES}
                    selectedId={selectedCategory}
                    onSelect={setSelectedCategory}
                    size={108}
                  />
                </article>

                {/* Upcoming invoice (span 1x1) */}
                <article
                  className="bento-card bento-card-deep hero-tile-invoice hero-tile-anim"
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-on-deep-muted)' }}>
                      Next invoice
                    </span>
                    <span className="status-pill" style={{ background: 'rgba(237, 232, 245, 0.16)', color: '#EDE8F5', padding: '2px 8px' }}>
                      Due
                    </span>
                  </div>
                  <div>
                    <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 800 }}>
                      {formatCurrency(SAMPLE_INVOICES[0].amount, false)}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-on-deep-muted)', marginTop: 2 }}>
                      {SAMPLE_INVOICES[0].client} · Dec 29
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-on-deep btn-sm"
                    style={{ width: '100%', minHeight: 36, fontSize: 12.5 }}
                    onClick={(e) => handleOpenInvoice(SAMPLE_INVOICES[0], e.currentTarget)}
                  >
                    Preview {SAMPLE_INVOICES[0].id}
                  </button>
                </article>
              </div>
            </div>

            <div className="container hero-footer-strip hero-fade">
              <p style={{ margin: 0, fontSize: '0.94rem', fontWeight: 500, color: 'var(--ink-secondary)' }}>
                Cash flow, expenses and invoices — together in one workspace.
              </p>
              <a
                href="#overview"
                className="scroll-indicator"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('overview');
                }}
              >
                <span className="scroll-line" aria-hidden="true" />
                <span>Scroll to explore</span>
              </a>
            </div>
          </section>

          {/* ==================================================================
              3. PRODUCT INTRODUCTION
              ================================================================== */}
          <section id="overview" className="section">
            <div className="container">
              <div style={{ maxWidth: 720 }}>
                <span className="eyebrow intro-reveal" style={{ marginBottom: 16 }}>
                  Purpose-built clarity
                </span>
                <h2 className="heading-section intro-reveal">
                  Financial clarity, without the complexity.
                </h2>
                <p className="body-lead intro-reveal" style={{ marginTop: 18 }}>
                  Most financial tools bury everyday decisions under spreadsheets and crowded sidebars. FOLIOFORM arranges the essentials into calm, modular cards that respond to every question you ask about your business.
                </p>
              </div>

              <div className="outcomes-grid">
                {[
                  {
                    icon: Eye,
                    title: 'Know where your money goes',
                    text: 'Inspect category totals and rounded shares at a glance, then select any slice to reveal the underlying sample spend.',
                  },
                  {
                    icon: CalendarClock,
                    title: 'See what is coming next',
                    text: 'Compare weekly, monthly, and quarterly cash flow alongside upcoming due invoices so nothing slips past your calendar.',
                  },
                  {
                    icon: Layers,
                    title: 'Organize financial work in one place',
                    text: 'Move effortlessly between cash balances, invoices, and reserve goals inside one consistent, tactile bento workspace.',
                  },
                ].map((item) => (
                  <article
                    key={item.title}
                    className="bento-card bento-card-interactive intro-reveal"
                    onMouseMove={handleCardSpot}
                  >
                    <div className="outcome-icon">
                      <item.icon size={22} aria-hidden="true" />
                    </div>
                    <h3 className="heading-card" style={{ marginBottom: 10 }}>
                      {item.title}
                    </h3>
                    <p className="body-sm" style={{ margin: 0 }}>
                      {item.text}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* ==================================================================
              4. FEATURE BENTO GRID — Asymmetric 12-Column Showcase
              ================================================================== */}
          <section id="features" className="section">
            <div className="container">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 18 }}>
                <div style={{ maxWidth: 620 }}>
                  <span className="eyebrow" style={{ marginBottom: 14 }}>
                    Living bento grid
                  </span>
                  <h2 className="heading-section">Everything in its right place.</h2>
                </div>
                <span className="data-label">All cards stay synced · Sample dataset</span>
              </div>

              <div className="feature-bento">
                {/* 7-col Cash Flow Intelligence */}
                <article
                  className="bento-card bento-card-interactive feat-cashflow feat-card-anim"
                  onMouseMove={handleCardSpot}
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
                    <div>
                      <span className="data-label">Cash flow intelligence</span>
                      <h3 className="heading-card" style={{ marginTop: 4 }}>
                        {periodData.label}: {periodData.deltaLabel}
                      </h3>
                    </div>
                    <div className="segmented" role="group" aria-label="Feature cash flow period selector">
                      {(['1W', '1M', '3M'] as PeriodKey[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          className="segmented-btn"
                          aria-pressed={period === key}
                          onClick={() => setPeriod(key)}
                        >
                          {key}
                        </button>
                      ))}
                    </div>
                  </div>
                  <CashFlowBarChart points={periodData.points} summary={periodData.summary} />
                </article>

                {/* 5-col Expense Breakdown */}
                <article
                  className="bento-card bento-card-interactive feat-expenses feat-card-anim"
                  onMouseMove={handleCardSpot}
                  style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
                >
                  <div>
                    <span className="data-label">Expense breakdown · {formatCurrency(MONTHLY_EXPENSES, false)}</span>
                    <h3 className="heading-card" style={{ marginTop: 4 }}>
                      {activeCategory.name}: {formatCurrency(activeCategory.amount, false)} ({activeCategory.share}%)
                    </h3>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <ExpenseDonutChart
                      categories={EXPENSE_CATEGORIES}
                      selectedId={selectedCategory}
                      onSelect={setSelectedCategory}
                      size={164}
                    />
                    <div style={{ flex: '1 1 170px', display: 'flex', flexDirection: 'column', gap: 7 }}>
                      {EXPENSE_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          className={`interactive-row ${cat.id === selectedCategory ? 'is-active' : ''}`}
                          style={{ padding: '8px 12px', fontSize: 13 }}
                          aria-pressed={cat.id === selectedCategory}
                          onClick={() => setSelectedCategory(cat.id)}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ width: 9, height: 9, borderRadius: 3, background: cat.color }} aria-hidden="true" />
                            <span style={{ fontWeight: 600 }}>{cat.name}</span>
                          </span>
                          <span className="tabular" style={{ fontWeight: 700 }}>{cat.share}%</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </article>

                {/* 4-col Invoice Management */}
                <article
                  className="bento-card bento-card-interactive feat-invoices feat-card-anim"
                  onMouseMove={handleCardSpot}
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}
                >
                  <div>
                    <span className="data-label">Invoice management</span>
                    <h3 className="heading-card" style={{ marginTop: 4 }}>Select a row to preview</h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {SAMPLE_INVOICES.map((inv) => (
                      <button
                        key={inv.id}
                        type="button"
                        className="interactive-row"
                        onClick={(e) => handleOpenInvoice(inv, e.currentTarget)}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                          <span style={{ fontWeight: 700, fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {inv.client}
                          </span>
                          <span className="data-label tabular" style={{ fontSize: 11.5 }}>{inv.id}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <StatusPill status={inv.status} />
                          <span className="tabular" style={{ fontWeight: 800, fontSize: 13.5 }}>
                            {formatCurrency(inv.amount, false)}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </article>

                {/* 4-col Goal Tracker */}
                <article
                  className="bento-card bento-card-interactive bento-card-highlight feat-goals feat-card-anim"
                  onMouseMove={handleCardSpot}
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <span className="data-label">Goal tracker</span>
                      <h3 className="heading-card" style={{ marginTop: 4 }}>Operating reserve</h3>
                    </div>
                    <span className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 800 }}>
                      {goalStats.label}
                    </span>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
                      <span className="tabular">{formatCurrency(GOAL_SAVED_DEFAULT, false)} saved</span>
                      <span className="tabular">Target {formatCurrency(goalTarget, false)}</span>
                    </div>
                    <div
                      className="progress-track"
                      role="progressbar"
                      aria-valuenow={Math.round(goalStats.raw * 10) / 10}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Feature card goal progress ${goalStats.label}`}
                    >
                      <div className="progress-fill" style={{ width: `${goalStats.raw}%` }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                    <span className="data-label" style={{ fontSize: 12 }}>Target step ($500)</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ width: 38, height: 38, padding: 0 }}
                        aria-label="Decrease savings target by $500"
                        disabled={goalTarget <= GOAL_TARGET_MIN}
                        onClick={() => setGoalTarget((t) => Math.max(GOAL_TARGET_MIN, t - GOAL_TARGET_STEP))}
                      >
                        <Minus size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ width: 38, height: 38, padding: 0 }}
                        aria-label="Increase savings target by $500"
                        disabled={goalTarget >= GOAL_TARGET_MAX}
                        onClick={() => setGoalTarget((t) => Math.min(GOAL_TARGET_MAX, t + GOAL_TARGET_STEP))}
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>
                </article>

                {/* 4-col Unified Overview */}
                <article
                  className="bento-card bento-card-interactive feat-overview feat-card-anim"
                  onMouseMove={handleCardSpot}
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}
                >
                  <div>
                    <span className="data-label">Unified overview</span>
                    <h3 className="heading-card" style={{ marginTop: 4 }}>Accounts &amp; latest activity</h3>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {ACCOUNTS_SUMMARY.map((acc) => (
                      <div key={acc.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                        <span style={{ fontWeight: 600 }}>{acc.name}</span>
                        <span className="tabular" style={{ fontWeight: 700 }}>{formatCurrency(acc.balance, true)}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ borderTop: '1px solid rgba(61, 82, 160, 0.12)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {RECENT_TRANSACTIONS.slice(0, 2).map((tx) => (
                      <div key={tx.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 12.5 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                          {tx.direction === 'in' ? <ArrowUpRight size={13} aria-hidden="true" /> : <ArrowDownRight size={13} aria-hidden="true" />}
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tx.title}</span>
                        </span>
                        <span className="tabular" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {tx.direction === 'in' ? '+' : '−'}
                          {formatCurrency(tx.amount, false)}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              </div>
            </div>
          </section>

          {/* ==================================================================
              5. INTERACTIVE PRODUCT WALKTHROUGH
              ================================================================== */}
          <section id="demo" className="section">
            <div className="container">
              <div style={{ maxWidth: 680 }}>
                <span className="eyebrow" style={{ marginBottom: 14 }}>
                  Live prototype
                </span>
                <h2 className="heading-section">Explore the workspace yourself.</h2>
                <p className="body-lead" style={{ marginTop: 14 }}>
                  Switch views, change time periods, inspect spending shares, preview invoice details, or recalculate the savings target. Every state is local and resets with one click.
                </p>
              </div>

              <InteractiveDemo
                activeTab={activeTab}
                onTabChange={setActiveTab}
                period={period}
                onPeriodChange={setPeriod}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                onOpenInvoice={handleOpenInvoice}
                goalTarget={goalTarget}
                onGoalTargetChange={setGoalTarget}
                onReset={handleResetDemo}
              />
            </div>
          </section>

          {/* ==================================================================
              6. HOW IT WORKS — Scroll-Drawn Timeline Rail
              ================================================================== */}
          <section id="how-it-works" className="section">
            <div className="container">
              <div style={{ maxWidth: 640 }}>
                <span className="eyebrow" style={{ marginBottom: 14 }}>
                  Simple flow
                </span>
                <h2 className="heading-section">Three steps to a clearer picture.</h2>
              </div>

              <div className="steps-grid">
                <div className="steps-rail" aria-hidden="true">
                  <div className="steps-rail-fill" />
                </div>

                {[
                  {
                    step: '01',
                    icon: Wallet,
                    title: 'Add your accounts',
                    desc: 'Organize operating, reserve, and tax buffers conceptually into one clean summary card — no credentials asked here.',
                    preview: (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 14 }}>
                        {['Operating · •••• 4021', 'Reserve · •••• 8814'].map((label) => (
                          <div
                            key={label}
                            style={{
                              padding: '8px 12px',
                              borderRadius: 10,
                              background: 'rgba(237, 232, 245, 0.8)',
                              border: '1px solid rgba(61, 82, 160, 0.14)',
                              fontSize: 12.5,
                              fontWeight: 600,
                              display: 'flex',
                              justifyContent: 'space-between',
                            }}
                          >
                            <span>{label}</span>
                            <span style={{ color: 'var(--c-blue)' }}>Mapped</span>
                          </div>
                        ))}
                      </div>
                    ),
                  },
                  {
                    step: '02',
                    icon: Activity,
                    title: 'Understand your activity',
                    desc: 'Spot cash flow direction, category concentration, and due invoices before they become end-of-month surprises.',
                    preview: (
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 64, marginTop: 14, padding: '8px 12px', borderRadius: 12, background: 'rgba(237, 232, 245, 0.8)', border: '1px solid rgba(61, 82, 160, 0.12)' }} aria-hidden="true">
                        {[42, 68, 54, 92, 74, 86].map((h, i) => (
                          <div
                            key={i}
                            style={{
                              flex: 1,
                              height: `${h}%`,
                              borderRadius: '6px 6px 2px 2px',
                              background: i % 2 === 0 ? '#7091E6' : '#ADBBDA',
                            }}
                          />
                        ))}
                      </div>
                    ),
                  },
                  {
                    step: '03',
                    icon: Sparkles,
                    title: 'Stay on track',
                    desc: 'Tune savings targets in $500 increments and review progress consistently with clear numeric readouts.',
                    preview: (
                      <div style={{ marginTop: 14, padding: 12, borderRadius: 12, background: 'rgba(237, 232, 245, 0.8)', border: '1px solid rgba(61, 82, 160, 0.12)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                          <span>Reserve target</span>
                          <span className="tabular">{goalStats.label}</span>
                        </div>
                        <div className="progress-track" style={{ height: 9 }}>
                          <div className="progress-fill" style={{ width: `${goalStats.raw}%` }} />
                        </div>
                      </div>
                    ),
                  },
                ].map((s) => (
                  <article
                    key={s.step}
                    className="bento-card bento-card-interactive step-card-anim"
                    onMouseMove={handleCardSpot}
                    style={{ position: 'relative', zIndex: 1 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                      <div className="outcome-icon" style={{ marginBottom: 0 }}>
                        <s.icon size={21} aria-hidden="true" />
                      </div>
                      <span
                        className="tabular"
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 28,
                          fontWeight: 800,
                          color: 'rgba(61, 82, 160, 0.25)',
                        }}
                      >
                        {s.step}
                      </span>
                    </div>
                    <h3 className="heading-card" style={{ marginBottom: 8 }}>{s.title}</h3>
                    <p className="body-sm" style={{ margin: 0 }}>{s.desc}</p>
                    {s.preview}
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* ==================================================================
              7. CONCEPT PRICING
              ================================================================== */}
          <section id="pricing" className="section">
            <div className="container">
              <div style={{ maxWidth: 640 }}>
                <span className="eyebrow" style={{ marginBottom: 14 }}>
                  Concept pricing · Illustrative only
                </span>
                <h2 className="heading-section">Clear plans, built for balance.</h2>
                <p className="body-lead" style={{ marginTop: 14 }}>
                  These tiers represent how FOLIOFORM is imagined as a product concept. No billing or checkout is active in this prototype.
                </p>
              </div>

              <div className="pricing-grid">
                {/* Personal */}
                <article className="bento-card bento-card-interactive price-card-anim" onMouseMove={handleCardSpot} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 24, padding: 32 }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <h3 className="heading-card" style={{ fontSize: '1.4rem' }}>Personal</h3>
                      <span className="status-pill status-draft">Concept pricing</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 18 }}>
                      <span className="display-hero tabular" style={{ fontSize: '3.2rem' }}>$0</span>
                      <span className="data-label">/month</span>
                    </div>
                    <p className="body-sm" style={{ marginTop: 10 }}>
                      For independent professionals organizing cash flow and monthly goals.
                    </p>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '20px 0 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {['Unified balance overview', 'Expense category tracking', 'Interactive savings goals'].map((f) => (
                        <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14.5, fontWeight: 500 }}>
                          <Check size={17} style={{ color: 'var(--c-blue)', flexShrink: 0 }} aria-hidden="true" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ width: '100%' }}
                    onClick={() => {
                      setActiveTab('overview');
                      scrollToSection('demo');
                    }}
                  >
                    Preview Personal demo
                  </button>
                </article>

                {/* Studio */}
                <article className="bento-card bento-card-deep price-card-anim" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 24, padding: 32 }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <h3 className="heading-card" style={{ fontSize: '1.4rem', color: 'var(--c-cloud)' }}>Studio</h3>
                      <span className="status-pill" style={{ background: 'rgba(237, 232, 245, 0.16)', color: 'var(--c-cloud)' }}>
                        Concept pricing
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 18 }}>
                      <span className="display-hero tabular" style={{ fontSize: '3.2rem', color: 'var(--c-cloud)' }}>$12</span>
                      <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink-on-deep-muted)' }}>/month</span>
                    </div>
                    <p style={{ fontSize: 14, color: 'var(--ink-on-deep-muted)', marginTop: 10 }}>
                      For small founders and studios managing invoices and shared views.
                    </p>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '20px 0 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {['Multi-period reporting (1W / 1M / 3M)', 'Invoice preview organization', 'Multiple concept workspaces'].map((f) => (
                        <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14.5, fontWeight: 500 }}>
                          <Check size={17} style={{ color: 'var(--c-blue)', flexShrink: 0 }} aria-hidden="true" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    className="btn btn-on-deep"
                    style={{ width: '100%' }}
                    onClick={() => {
                      setActiveTab('invoices');
                      scrollToSection('demo');
                    }}
                  >
                    Preview Studio demo
                    <ArrowRight size={16} className="btn-arrow" aria-hidden="true" />
                  </button>
                </article>
              </div>
            </div>
          </section>

          {/* ==================================================================
              8. COMPACT FAQ (honest prototype details)
              ================================================================== */}
          <section className="section" style={{ paddingTop: 24 }}>
            <div className="container" style={{ maxWidth: 880 }}>
              <h2 className="heading-section" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)' }}>
                Frequently asked questions
              </h2>
              <div className="faq-list">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                      <button
                        type="button"
                        className="faq-trigger"
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${idx}`}
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          size={20}
                          aria-hidden="true"
                          style={{
                            flexShrink: 0,
                            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                          }}
                        />
                      </button>
                      <div
                        id={`faq-panel-${idx}`}
                        className="faq-panel"
                        style={{ maxHeight: isOpen ? 220 : 0, opacity: isOpen ? 1 : 0 }}
                      >
                        <div className="faq-panel-inner">{item.a}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ==================================================================
              9. FINAL CTA — High-Contrast Deep Indigo Banner + Lazy 3D Orbs
              ================================================================== */}
          <section className="section" style={{ paddingTop: 32 }}>
            <div className="container">
              <div className="cta-banner">
                <CtaOrbScene3D reducedMotion={reducedMotion} />
                <div style={{ position: 'relative', zIndex: 2, maxWidth: 580, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
                  <span className="eyebrow eyebrow-on-deep">
                    Interactive prototype · No signup
                  </span>
                  <h2
                    className="heading-section"
                    style={{ color: 'var(--c-cloud)', fontSize: 'clamp(2rem, 4.2vw, 3.4rem)' }}
                  >
                    Make room for financial clarity.
                  </h2>
                  <p style={{ margin: 0, fontSize: '1.06rem', color: 'var(--ink-on-deep-muted)', maxWidth: '48ch' }}>
                    Step inside the living bento workspace, explore real client-side interactions, and test every chart and calculator with illustrative data.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 6 }}>
                    <MagneticButton
                      type="button"
                      className="btn btn-on-deep"
                      onClick={() => scrollToSection('demo')}
                    >
                      Explore the demo
                      <ArrowRight size={17} className="btn-arrow" aria-hidden="true" />
                    </MagneticButton>
                    <button
                      type="button"
                      className="btn btn-ghost-deep"
                      onClick={() => navigate('/privacy')}
                    >
                      Read prototype notice
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ====================================================================
          10. FOOTER
          ==================================================================== */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div style={{ maxWidth: 340 }}>
              <a
                href="/"
                className="brand-mark"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/');
                }}
              >
                <BrandMark size={28} />
                <span>FOLIOFORM</span>
              </a>
              <p className="body-sm" style={{ marginTop: 12, marginBottom: 0 }}>
                A unified, tactile financial workspace concept designed to bring cash flow, expenses, invoices and goals into calm balance.
              </p>
            </div>

            <nav className="footer-links" aria-label="Footer navigation">
              <a
                href="#features"
                className="nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('features');
                }}
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('how-it-works');
                }}
              >
                How it works
              </a>
              <a
                href="#pricing"
                className="nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('pricing');
                }}
              >
                Pricing
              </a>
              <a
                href="/privacy"
                className="nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/privacy');
                }}
              >
                Privacy
              </a>
            </nav>
          </div>

          <div
            style={{
              marginTop: 32,
              paddingTop: 20,
              borderTop: '1px solid rgba(61, 82, 160, 0.12)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              fontSize: 13,
              color: 'var(--ink-muted)',
            }}
          >
            <span>FOLIOFORM — independent product concept.</span>
            <span>All displayed financial metrics are illustrative sample data.</span>
          </div>
        </div>
      </footer>

      {/* Accessible Invoice Detail Dialog */}
      <InvoiceModal invoice={selectedInvoice} onClose={handleCloseInvoice} />
    </div>
  );
}

export default App;
