import { useEffect, useRef, useState } from 'react';
import { initFlagsmith, trackAddToCart, resetVisitorId } from './flagsmithClient';

const OPTIONS = {
  dial: [
    { id: 'obsidian', label: 'Obsidian Black', center: '#2a2a30', edge: '#0d0d10', lightText: true },
    { id: 'ivory', label: 'Warm Ivory', center: '#fdfbf5', edge: '#e6dec8', lightText: false },
    { id: 'navy', label: 'Midnight Navy', center: '#254a78', edge: '#0f223d', lightText: true },
    { id: 'green', label: 'British Green', center: '#1d5c40', edge: '#0a291b', lightText: true },
  ],
  strap: [
    { id: 'tan_leather', label: 'Saddle Leather', color: '#9c6234', dark: '#734420', type: 'leather' },
    { id: 'black_leather', label: 'Onyx Leather', color: '#27272a', dark: '#141416', type: 'leather' },
    { id: 'steel_mesh', label: '316L Bracelet', color: '#c4c4cc', dark: '#8e8e96', type: 'metal' },
  ],
  caseFinish: [
    { id: 'brushed_steel', label: 'Brushed Steel', light: '#f4f4f6', mid: '#c8c8d0', dark: '#787882' },
    { id: 'matte_pvd', label: 'Matte Black PVD', light: '#52525b', mid: '#27272a', dark: '#09090b' },
    { id: 'rose_gold', label: '18k Rose Gold', light: '#f5d6ba', mid: '#cfa076', dark: '#8c5e3c' },
  ],
};

const TICKS = Array.from({ length: 60 }, (_, i) => i);

export default function App() {
  const isDebug = new URLSearchParams(window.location.search).get('debug') === 'true';

  const [loading, setLoading] = useState(true);
  const [flow, setFlow] = useState('all_in_one_studio');
  const [visitorId, setVisitorId] = useState('');
  const [step, setStep] = useState(1);
  const [cartCount, setCartCount] = useState(0);
  const [toast, setToast] = useState('');
  const [config, setConfig] = useState({
    dial: 'obsidian',
    strap: 'tan_leather',
    caseFinish: 'brushed_steel',
  });

  const secHandRef = useRef(null);

  useEffect(() => {
    initFlagsmith().then(({ identity, flow: assignedFlow }) => {
      setVisitorId(identity);
      setFlow(assignedFlow);
      setLoading(false);
    });
  }, []);

  // Smooth mechanical second hand sweep
  useEffect(() => {
    let rafId;
    const animate = () => {
      if (secHandRef.current) {
        const now = new Date();
        const deg = (now.getSeconds() + now.getMilliseconds() / 1000) * 6;
        secHandRef.current.setAttribute('transform', `rotate(${deg} 140 180)`);
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [loading]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#6b6b73' }}>
        Preparing Calibre 01 Studio…
      </div>
    );
  }

  const d = OPTIONS.dial.find((x) => x.id === config.dial);
  const s = OPTIONS.strap.find((x) => x.id === config.strap);
  const c = OPTIONS.caseFinish.find((x) => x.id === config.caseFinish);
  const ink = d.lightText ? '#f4f4f6' : '#18181b';
  const todayDate = new Date().getDate();

  const handleAddToCart = () => {
    trackAddToCart(flow, config);
    setCartCount((n) => n + 1);
    setToast(
      isDebug
        ? `Added to Bag · Tracked add_to_cart_clicked (${flow})`
        : 'Added Calibre 01 Automatic to your bag'
    );
    setTimeout(() => setToast(''), 3500);
  };

  const renderGroup = (key, title) => {
    const activeItem = OPTIONS[key].find((x) => x.id === config[key]);
    return (
      <div className="group">
        <div className="group-header">
          <span>{title}</span>
          <span className="group-selected">{activeItem.label}</span>
        </div>
        <div className="options-grid">
          {OPTIONS[key].map((opt) => (
            <button
              key={opt.id}
              className={`opt-card ${config[key] === opt.id ? 'active' : ''}`}
              onClick={() => setConfig({ ...config, [key]: opt.id })}
            >
              <span
                className="swatch"
                style={{ background: opt.center || opt.color || opt.mid }}
              />
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const wizardSteps = [
    { key: 'dial', title: 'Choose Your Dial' },
    { key: 'strap', title: 'Choose Your Strap' },
    { key: 'caseFinish', title: 'Choose Your Case Finish' },
  ];

  return (
    <div>
      <header className="nav">
        <div className="brand serif">CALIBRE 01</div>
        <div className="nav-meta">Hand-Assembled · 24-Jewel Automatic · Domed Sapphire</div>
        <button className="cart-btn">Bag ({cartCount})</button>
      </header>

      <main className="studio-grid">
        {/* Realistic SVG Watch Stage */}
        <section className="watch-stage">
          <svg className="watch-svg" width="280" height="360" viewBox="0 0 280 360">
            <defs>
              <radialGradient id="dialGrad" cx="42%" cy="38%" r="65%">
                <stop offset="0%" stopColor={d.center} />
                <stop offset="100%" stopColor={d.edge} />
              </radialGradient>
              <linearGradient id="caseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={c.light} />
                <stop offset="50%" stopColor={c.mid} />
                <stop offset="100%" stopColor={c.dark} />
              </linearGradient>
              <linearGradient id="strapGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={s.dark} />
                <stop offset="50%" stopColor={s.color} />
                <stop offset="100%" stopColor={s.dark} />
              </linearGradient>
              <linearGradient id="glassGlare" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
                <stop offset="45%" stopColor="#ffffff" stopOpacity="0.0" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
              </linearGradient>
            </defs>

            {/* Straps */}
            <rect x="102" y="12" width="76" height="104" rx="10" fill="url(#strapGrad)" />
            <rect x="102" y="244" width="76" height="104" rx="10" fill="url(#strapGrad)" />

            {/* Leather Stitching or Steel Links */}
            {s.type === 'leather' ? (
              <g stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" strokeDasharray="4 4">
                <line x1="110" y1="22" x2="110" y2="106" />
                <line x1="170" y1="22" x2="170" y2="106" />
                <line x1="110" y1="254" x2="110" y2="338" />
                <line x1="170" y1="254" x2="170" y2="338" />
              </g>
            ) : (
              <g stroke="rgba(0,0,0,0.22)" strokeWidth="1.2">
                {[30, 50, 70, 90, 266, 286, 306, 326].map((y) => (
                  <line key={y} x1="102" y1={y} x2="178" y2={y} />
                ))}
              </g>
            )}

            {/* Lugs */}
            <path
              d="M94 92 L106 92 L106 126 L94 126 Z M174 92 L186 92 L186 126 L174 126 Z M94 234 L106 234 L106 268 L94 268 Z M174 234 L186 234 L186 268 L174 268 Z"
              fill="url(#caseGrad)"
            />

            {/* Knurled Crown */}
            <rect x="224" y="168" width="13" height="24" rx="3" fill="url(#caseGrad)" stroke={c.dark} strokeWidth="1" />
            <line x1="228" y1="170" x2="228" y2="190" stroke={c.dark} strokeWidth="1" opacity="0.5" />
            <line x1="232" y1="170" x2="232" y2="190" stroke={c.dark} strokeWidth="1" opacity="0.5" />

            {/* Outer Case & Bezel */}
            <circle cx="140" cy="180" r="88" fill="url(#caseGrad)" stroke={c.dark} strokeWidth="1.5" />
            <circle cx="140" cy="180" r="80" fill="none" stroke={c.light} strokeWidth="1" opacity="0.6" />

            {/* Sunburst Dial */}
            <circle cx="140" cy="180" r="76" fill="url(#dialGrad)" />

            {/* 60 Minute Ticks + 12 Hour Batons */}
            {TICKS.map((i) => {
              const isHour = i % 5 === 0;
              if (i === 15) return null; // Space for date window at 3 o'clock
              return (
                <line
                  key={i}
                  x1="140"
                  y1={isHour ? 110 : 111}
                  x2="140"
                  y2={isHour ? 121 : 115}
                  stroke={ink}
                  strokeWidth={isHour ? 2.4 : 0.9}
                  strokeLinecap="round"
                  opacity={isHour ? 0.95 : 0.45}
                  transform={`rotate(${i * 6} 140 180)`}
                />
              );
            })}

            {/* Date Window at 3 o'clock */}
            <rect x="184" y="172" width="18" height="16" rx="2" fill="#f8f7f2" stroke="rgba(0,0,0,0.25)" strokeWidth="0.8" />
            <text x="193" y="184" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#18181b">
              {todayDate}
            </text>

            {/* Dial Typography */}
            <text x="140" y="150" textAnchor="middle" fontSize="9" letterSpacing="2.8" fill={ink} fontWeight="600">
              CALIBRE 01
            </text>
            <text x="140" y="218" textAnchor="middle" fontSize="6.5" letterSpacing="1.8" fill={ink} opacity="0.65">
              AUTOMATIC · 24 JEWELS
            </text>

            {/* Hour & Minute Hands */}
            <line x1="140" y1="180" x2="140" y2="140" stroke={ink} strokeWidth="4.2" strokeLinecap="round" transform="rotate(-58 140 180)" />
            <line x1="140" y1="180" x2="140" y2="124" stroke={ink} strokeWidth="2.8" strokeLinecap="round" transform="rotate(52 140 180)" />

            {/* Live Sweeping Second Hand */}
            <g ref={secHandRef}>
              <line x1="140" y1="194" x2="140" y2="116" stroke="#dc2626" strokeWidth="1.4" strokeLinecap="round" />
            </g>
            <circle cx="140" cy="180" r="4" fill="#dc2626" />
            <circle cx="140" cy="180" r="1.5" fill="#fff" />

            {/* Sapphire Crystal Glare */}
            <circle cx="140" cy="180" r="76" fill="url(#glassGlare)" pointerEvents="none" />
          </svg>

          <div className="spec-pills">
            <span className="spec-pill">{d.label}</span>
            <span className="spec-pill">{s.label}</span>
            <span className="spec-pill">{c.label}</span>
          </div>
        </section>

        {/* Right-Hand Customizer Panel */}
        <section className="panel">
          <div className="eyebrow">Bespoke Edition</div>
          <div className="title-row">
            <h1 className="serif">Calibre 01 Automatic</h1>
            <span className="price">₹14,500</span>
          </div>
          <p className="subtitle">
            38mm architectural case · 42-hour power reserve · 50m water resistance
          </p>

          {flow === 'all_in_one_studio' ? (
            <>
              {renderGroup('dial', '01 · Dial Finish')}
              {renderGroup('strap', '02 · Strap')}
              {renderGroup('caseFinish', '03 · Case Metal')}
              <div className="actions">
                <button className="btn btn-primary" onClick={handleAddToCart}>
                  Add to Bag — ₹14,500
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="wizard-bar">
                <div className="wizard-meta">
                  <span>Step {step} of 3</span>
                  <span>{wizardSteps[step - 1].title}</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${(step / 3) * 100}%` }} />
                </div>
              </div>

              {renderGroup(wizardSteps[step - 1].key, wizardSteps[step - 1].title)}

              <div className="actions">
                {step > 1 && (
                  <button className="btn btn-secondary" onClick={() => setStep(step - 1)}>
                    Back
                  </button>
                )}
                {step < 3 ? (
                  <button className="btn btn-primary" onClick={() => setStep(step + 1)}>
                    Continue →
                  </button>
                ) : (
                  <button className="btn btn-primary" onClick={handleAddToCart}>
                    Add to Bag — ₹14,500
                  </button>
                )}
              </div>
            </>
          )}

          <div className="trust-row">
            <span>Free Insured Delivery</span>
            <span>2-Year Movement Warranty</span>
            <span>30-Day Returns</span>
          </div>
        </section>
      </main>

      {toast && <div className="toast">{toast}</div>}

      {/* Floating Flagsmith Experiment Pill (only visible with ?debug=true) */}
      {isDebug && (
        <div className="demo-pill">
          <span>
            Flag: <code>{flow}</code> · Visitor: <code>{visitorId}</code>
          </span>
          <button className="demo-reset" onClick={resetVisitorId}>
            New Visitor
          </button>
        </div>
      )}
    </div>
  );
}