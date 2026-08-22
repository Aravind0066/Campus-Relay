import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Loader from './Loader'

function useInView() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect() }
    }, { threshold: 0.12 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return { ref, visible }
}
function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) { const { ref, visible } = useInView(); return <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div> }
function Arrow() { return <span aria-hidden="true">↗</span> }

const showToast = (message: string, type: 'success'|'info'|'error' = 'info') => window.dispatchEvent(new CustomEvent('toast', { detail: { message, type } }));

function ToastContainer() {
  const [toast, setToast] = useState<{message: string, type: 'success'|'info'|'error', id: number} | null>(null);
  useEffect(() => {
    const handleToast = (e: any) => {
      const id = Date.now();
      setToast({ ...e.detail, id });
      setTimeout(() => setToast(current => current?.id === id ? null : current), 3500);
    };
    window.addEventListener('toast', handleToast);
    return () => window.removeEventListener('toast', handleToast);
  }, []);

  return (
    <div className="toast-container">
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} className={`toast toast-${toast.type}`}>
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const smoothScroll = (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>, href: string) => {
  e.preventDefault();
  if (href === '#top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  }
}

function Logo() { return <a href="#top" onClick={e => smoothScroll(e, '#top')} className="logo" aria-label="Relay home"><span className="logo-mark">↗</span><span>relay</span></a> }
const navItems = [['How it works', '#how-it-works'], ['Rewards', '#rewards'], ['For Students', '#try-a-relay'], ['For Relayers', '#relayers'], ['For Campuses', '#campuses']]

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 30); window.addEventListener('scroll', onScroll, { passive: true }); return () => window.removeEventListener('scroll', onScroll) }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const handleClickOutside = (e: MouseEvent) => {
      if (open && menuRef.current && !menuRef.current.contains(e.target as Node) && !(e.target as Element).closest('.menu-button')) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => { window.removeEventListener('keydown', handleKeyDown); document.removeEventListener('mousedown', handleClickOutside); };
  }, [open]);

  return (
    <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <Logo />
      <div className="nav-links">{navItems.map(([label, href]) => (
        <a key={label} href={href} onClick={(e) => { smoothScroll(e, href); setOpen(false); }}>{label}</a>
      ))}</div>
      <div className="nav-actions">
        <a href="#try-a-relay" onClick={(e) => { e.preventDefault(); showToast('Sign in is coming soon — try the demo below!', 'info'); setOpen(false); }}>Sign in</a>
        <a className="button button-small button-lime" href="#try-a-relay" onClick={(e) => { smoothScroll(e, '#try-a-relay'); setOpen(false); }}>Request a Relay <Arrow /></a>
      </div>
      <button type="button" className="menu-button" onClick={() => setOpen(v => !v)} aria-label="Toggle menu" aria-expanded={open}>
        <span />
        <span />
        <span />
      </button>
      {open && (
        <div className="mobile-menu" ref={menuRef}>
          {navItems.map(([label, href]) => (
            <a key={label} href={href} onClick={(e) => { smoothScroll(e, href); setOpen(false) }}>{label}</a>
          ))}
          <a className="button button-lime" href="#try-a-relay" onClick={(e) => { smoothScroll(e, '#try-a-relay'); setOpen(false) }}>Request a Relay <Arrow /></a>
        </div>
      )}
    </nav>
  );
}

const locations = ['Library', 'Academic Block', 'Labs', 'Cafeteria', 'Student Center', 'Hostel C', 'Gym'];
const buildings = [{ name: 'Library', x: 16, y: 28, routes: '14 active routes' }, { name: 'Academic Block', x: 49, y: 14, routes: '22 active routes' }, { name: 'Labs', x: 79, y: 25, routes: '8 active routes' }, { name: 'Cafeteria', x: 28, y: 69, routes: '19 active routes' }, { name: 'Student Center', x: 57, y: 57, routes: '11 active routes' }, { name: 'Hostel C', x: 84, y: 70, routes: '27 active routes' }]

function CampusMap() {
  const [active, setActive] = useState('Library');
  return (
    <div className="map-shell" aria-label="Interactive campus simulation">
      <div className="map-toolbar"><span><i className="live-dot" /> LIVE DEMO</span><span>Chennai campus · 09:14</span></div>
      <svg className="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M16 28 C33 27 37 13 49 14 S68 20 79 25 M16 28 C22 45 20 57 28 69 S46 62 57 57 S72 63 84 70 M49 14 C53 30 56 43 57 57 M79 25 C76 43 78 58 84 70" /><path className="map-route" d="M16 28 C22 45 20 57 28 69 S46 62 57 57 S72 63 84 70" /><path className="map-route map-route-blue" d="M16 28 C33 27 37 13 49 14 S68 20 79 25" /><circle className="traveler" r="1.3" cx="16" cy="28" /><circle className="traveler traveler-two" r="1.1" cx="79" cy="25" /></svg>
      {buildings.map(building => (
        <button type="button" key={building.name} onClick={() => setActive(building.name)} className={`building ${active === building.name ? 'building-active' : ''}`} style={{ left: `${building.x}%`, top: `${building.y}%` }} onMouseEnter={() => setActive(building.name)} onFocus={() => setActive(building.name)}><span className="building-node" /><span>{building.name}</span><small>{active === building.name ? building.routes : 'view routes'}</small></button>
      ))}
      <div className="request-chip"><span className="request-ping" /><strong>NOTEBOOK</strong><span>Library → Hostel C</span></div>
      <div className="map-legend"><span>● students moving</span><span>● request</span></div>
    </div>
  )
}

function Hero() { return <section id="top" className="hero"><div className="hero-noise" /><div className="hero-inner"><div className="hero-copy"><p className="eyebrow"><span /> PEER-POWERED CAMPUS LOGISTICS</p><h1>The campus is<br /><em>already moving.</em></h1><p className="hero-lede">Relay connects students who need something moved with students already heading that way.</p><div className="hero-actions"><a href="#try-a-relay" onClick={(e) => smoothScroll(e, '#try-a-relay')} className="button button-lime">Request a Relay <Arrow /></a><a href="#how-it-works" onClick={(e) => smoothScroll(e, '#how-it-works')} className="text-link">See how it works <span>↓</span></a></div><div className="hero-proof"><span><strong>8 min</strong> average relay</span><span><strong>94%</strong> route match</span><span><strong>0</strong> new trips</span></div></div><div className="hero-visual"><CampusMap /><div className="hero-caption"><span>Every route is an opportunity</span><span>01 / 04</span></div></div></div><div className="scroll-cue">SCROLL TO FOLLOW THE NETWORK <span>↓</span></div></section> }
function StorySection() { const events = [['08:42', 'Charger left in the library', 'A tiny problem on a very full day.'], ['09:05', 'Class starts in 20 minutes', 'Cross-campus detours are not the answer.'], ['09:09', 'A matching route appears', 'Someone is already walking to Hostel C.'], ['09:15', 'Relay complete', 'One useful trip. Two better days.']]; return <section className="section light-section"><div className="section-inner"><Reveal><p className="eyebrow eyebrow-dark"><span /> THE EVERYDAY PROBLEM</p><h2>Campus life<br /><em>moves fast.</em></h2></Reveal><div className="story-grid"><Reveal delay={100}><p className="story-intro">The best delivery network is already here. It is made of the people walking to class, grabbing lunch, and heading home.</p><div className="story-route"><div className="route-line"><span /></div><div><b>Library</b><small>→</small><b>Hostel C</b></div></div></Reveal><div className="timeline">{events.map(([time, title, body], index) => <Reveal key={time} delay={index * 80}><div className={`timeline-item ${index === 2 ? 'timeline-active' : ''}`}><time>{time}</time><div><h3>{title}</h3><p>{body}</p></div><span className="timeline-marker">{index === 3 ? '✓' : index + 1}</span></div></Reveal>)}</div></div></div></section> }
function DifferenceSection() { return <section className="section network-section"><div className="section-inner"><Reveal><p className="eyebrow"><span /> THE RELAY DIFFERENCE</p><h2>Do not create<br />another trip.<br /><em>Connect the one<br />already happening.</em></h2></Reveal><div className="comparison"><Reveal delay={100}><div className="compare-column compare-muted"><p className="compare-label">Traditional delivery</p><div className="compare-route"><span>REQUEST</span><i>↓</i><span>FIND DRIVER</span><i>↓</i><span>WAIT</span><i>↓</i><span>DELIVERY</span></div><small>New route · extra coordination · more waiting</small></div></Reveal><Reveal delay={200}><div className="compare-column compare-relay"><p className="compare-label">Relay</p><div className="compare-route"><span>REQUEST</span><i>↓</i><span>FIND EXISTING MOVEMENT</span><i>↓</i><span>MATCH</span><i>↓</i><span>RELAY</span></div><small>Same campus · small detour · useful movement</small></div></Reveal></div></div></section> }
function HowItWorks() { const steps = [{ n: '01', title: 'Request', body: 'Tell Relay what needs to move and where it needs to go.' }, { n: '02', title: 'Match', body: 'We find a student whose existing route makes sense.' }, { n: '03', title: 'Relay', body: 'They pick it up while already heading that way.' }, { n: '04', title: 'Done', body: 'It arrives. They earn points. Campus keeps moving.' }]; const [active, setActive] = useState(0); useEffect(() => { const timer = setInterval(() => setActive(v => (v + 1) % steps.length), 4200); return () => clearInterval(timer) }, []); return <section id="how-it-works" className="section process-section light-section"><div className="section-inner"><Reveal><p className="eyebrow eyebrow-dark"><span /> A SIMPLE LOOP</p><div className="process-heading"><h2>One trip.<br /><em>Four moments.</em></h2><p>Relay fits into the movement that is already part of your day.</p></div></Reveal><div className="process-grid"><div className="step-list">{steps.map((step, index) => <button type="button" key={step.n} className={`step ${active === index ? 'step-active' : ''}`} onClick={() => setActive(index)}><span>{step.n}</span><div><h3>{step.title}</h3><p>{step.body}</p></div><b>↗</b></button>)}</div><div className="product-preview"><div className="preview-top"><span>relay / request</span><span><i className="live-dot" /> demo</span></div><div className="preview-map"><div className="preview-path" /><div className="preview-pin pin-a">A</div><div className="preview-pin pin-b">B</div><div className="preview-traveler">●</div></div><div className="preview-status"><span className="status-kicker">{steps[active].n} / 04</span><strong>{steps[active].title === 'Done' ? 'Relay complete.' : steps[active].title === 'Relay' ? 'Arjun is on his way.' : steps[active].title === 'Match' ? 'Match found nearby.' : 'What needs to move?'}</strong><span>{steps[active].body}</span></div></div></div></div></section> }

function RequestDemo() {
  const [from, setFrom] = useState('Library');
  const [customFrom, setCustomFrom] = useState('');
  const [to, setTo] = useState('Hostel C');
  const [customTo, setCustomTo] = useState('');
  const [item, setItem] = useState('Charger');
  const [customItem, setCustomItem] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'idle' | 'searching' | 'found' | 'submitting' | 'waiting_for_acceptance' | 'rejected' | 'tracking' | 'success' | 'empty'>('idle');

  const findRelay = () => {
    if (from === to) {
      setError('Pickup and destination cannot be the same building.');
      return;
    }
    setError('');
    setStatus('searching');
    window.setTimeout(() => {
      if (Math.random() > 0.8) {
        setStatus('empty');
      } else {
        setStatus('found');
      }
    }, 1800);
  };

  const submitRequest = () => {
    setStatus('submitting');
    window.setTimeout(() => setStatus('waiting_for_acceptance'), 1500);
  };

  const finishRelay = () => {
    setStatus('success');
    window.setTimeout(() => setStatus('idle'), 4000);
  };

  const handleNotifyMe = () => {
    showToast('We will notify you when someone heads that way.', 'success');
    setStatus('idle');
  };

  useEffect(() => {
    if (status === 'waiting_for_acceptance') {
      const timer = window.setTimeout(() => {
        if (Math.random() > 0.3) {
          setStatus('tracking');
          showToast('Relay accepted!', 'success');
        } else {
          setStatus('rejected');
        }
      }, 2500);
      return () => clearTimeout(timer);
    }
    if (status === 'tracking') {
      const timer = window.setTimeout(finishRelay, 3000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  return (
    <section id="try-a-relay" className="section demo-section">
      <div className="section-inner demo-layout">
        <Reveal>
          <p className="eyebrow"><span /> A LIVING PRODUCT DEMO</p>
          <h2>Try a<br /><em>Relay.</em></h2>
          <p className="demo-copy">See how quickly an everyday request becomes a shared route.</p>
          <p className="demo-note"><i className="live-dot" /> Campus simulation · no account needed</p>
        </Reveal>
        <Reveal delay={130}>
          <div className="request-panel">
            <div className="panel-header">
              <div>
                <span className="status-kicker">{status === 'idle' ? 'NEW REQUEST' : 'RELAY STATUS'}</span>
                <h3>{status === 'idle' ? 'What needs to move?' : status === 'tracking' ? 'In Transit' : status === 'success' ? 'Relay Complete' : status === 'empty' ? 'No Match' : status === 'rejected' ? 'Declined' : status === 'waiting_for_acceptance' ? 'Pending Acceptance' : 'Matching...'}</h3>
              </div>
              <span className="panel-step">01—03</span>
            </div>

            {status === 'idle' && (
              <>
                <label className="dropdown-label">FROM
                  <select className="dropdown-select" value={from} onChange={e => { setFrom(e.target.value); setError(''); }}>
                    {locations.map(loc => <option key={loc}>{loc}</option>)}
                    <option>Other</option>
                  </select>
                </label>
                {from === 'Other' && (
                  <label className="dropdown-label" style={{ marginTop: '12px', marginBottom: '12px' }}>PLEASE SPECIFY
                    <input type="text" className="dropdown-select" value={customFrom} onChange={e => setCustomFrom(e.target.value)} placeholder="Where from?" style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#ffffff', color: '#1a1a1a', marginTop: '6px' }} />
                  </label>
                )}
                <label className="dropdown-label">TO
                  <select className="dropdown-select" value={to} onChange={e => { setTo(e.target.value); setError(''); }}>
                    {locations.map(loc => <option key={loc}>{loc}</option>)}
                    <option>Other</option>
                  </select>
                </label>
                {to === 'Other' && (
                  <label className="dropdown-label" style={{ marginTop: '12px', marginBottom: '12px' }}>PLEASE SPECIFY
                    <input type="text" className="dropdown-select" value={customTo} onChange={e => setCustomTo(e.target.value)} placeholder="Where to?" style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#ffffff', color: '#1a1a1a', marginTop: '6px' }} />
                  </label>
                )}
                <label className="dropdown-label">WHAT
                  <select className="dropdown-select" value={item} onChange={e => setItem(e.target.value)}>
                    <option>Charger</option>
                    <option>Notebook</option>
                    <option>Keys</option>
                    <option>Lab Coat</option>
                    <option>Other</option>
                  </select>
                </label>
                {item === 'Other' && (
                  <label className="dropdown-label" style={{ marginTop: '12px' }}>PLEASE SPECIFY
                    <input type="text" className="dropdown-select" value={customItem} onChange={e => setCustomItem(e.target.value)} placeholder="What needs to move?" style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#ffffff', color: '#1a1a1a' }} />
                  </label>
                )}
                {error && <div className="field-error">{error}</div>}
                <button type="button" className="button button-lime button-full" onClick={findRelay} disabled={from === to}>Find a Relay <Arrow /></button>
              </>
            )}

            {status === 'searching' && (
              <div className="finding">
                <svg viewBox="0 0 100 20" className="searching-svg">
                  <motion.path d="M 10 10 L 90 10" stroke="#e0e0e0" strokeWidth="2" strokeDasharray="4 4" />
                  <motion.path d="M 10 10 L 90 10" stroke="#5b874f" strokeWidth="2"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 1.5, ease: "easeInOut", repeat: Infinity }}
                  />
                </svg>
                <div className="searching-text">Looking for a matching route...</div>
              </div>
            )}

            {status === 'empty' && (
              <div className="empty-state">
                <div className="empty-title">No one is heading that way yet.</div>
                <div className="empty-copy">Relay will keep looking for a matching route.</div>
                <button type="button" className="button button-dark button-full" onClick={handleNotifyMe}>Notify me when a route appears</button>
                <button type="button" className="button button-full" onClick={() => setStatus('idle')} style={{marginTop: '12px', background: 'transparent', color: '#1b241c', border: '1px solid #ccd7c8'}}>Try another route</button>
              </div>
            )}

            {status === 'found' && (
              <div className="match-result">
                <div className="match-head">
                  <span className="match-check">✓</span>
                  <div>
                    <span className="status-kicker">MATCH FOUND</span>
                    <strong>Arjun is already going your way.</strong>
                  </div>
                </div>
                <div className="match-route"><span>{from === 'Other' ? (customFrom || 'Other') : from}</span><i>→</i><span>{to === 'Other' ? (customTo || 'Other') : to}</span></div>
                <div className="match-meta"><span><b>8 min</b> arrival</span><span><b>+20</b> Relay Points</span></div>
                <button type="button" className="button button-lime button-full" onClick={submitRequest}>Request Relay <Arrow /></button>
              </div>
            )}

            {status === 'submitting' && (
              <div className="submitting">
                <svg viewBox="0 0 100 20" className="submitting-svg">
                  <path d="M 10 10 L 90 10" stroke="#e0e0e0" strokeWidth="2" />
                  <motion.circle r="3" fill="#5b874f" initial={{ cx: 10, cy: 10 }} animate={{ cx: 90, cy: 10 }} transition={{ duration: 1.2, ease: "easeInOut" }} />
                </svg>
                <div className="submitting-text">REQUEST SENT</div>
              </div>
            )}

            {status === 'waiting_for_acceptance' && (
              <div className="finding">
                <svg viewBox="0 0 100 20" className="searching-svg">
                  <motion.path d="M 10 10 L 90 10" stroke="#e0e0e0" strokeWidth="2" strokeDasharray="4 4" />
                  <motion.path d="M 10 10 L 90 10" stroke="#5b874f" strokeWidth="2"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 1.5, ease: "easeInOut", repeat: Infinity }}
                  />
                </svg>
                <div className="searching-text">Waiting for Arjun to accept...</div>
              </div>
            )}

            {status === 'rejected' && (
              <div className="empty-state">
                <div className="empty-title">Relay Declined</div>
                <div className="empty-copy">Arjun couldn't take this relay right now.</div>
                <button type="button" className="button button-lime button-full" onClick={findRelay}>Find another Relay</button>
                <button type="button" className="button button-full" onClick={() => setStatus('idle')} style={{marginTop: '12px', background: 'transparent', color: '#1b241c', border: '1px solid #ccd7c8'}}>Cancel</button>
              </div>
            )}

            {status === 'tracking' && (
              <div className="tracking">
                <div className="tracking-status">PICKED UP <i>↓</i> IN TRANSIT</div>
                <svg viewBox="0 0 100 20" className="tracking-svg">
                  <circle cx="10" cy="10" r="3" fill="#1a1a1a" />
                  <path d="M 10 10 L 90 10" stroke="#1a1a1a" strokeWidth="2" strokeDasharray="2 4" />
                  <circle cx="90" cy="10" r="3" fill="transparent" stroke="#1a1a1a" strokeWidth="2" />
                  <motion.circle r="3" fill="#5b874f" initial={{ cx: 10, cy: 10 }} animate={{ cx: 90, cy: 10 }} transition={{ duration: 3, ease: "linear" }} />
                </svg>
              </div>
            )}

            {status === 'success' && (
              <div className="success">
                <svg viewBox="0 0 100 40" className="success-svg">
                   <circle cx="50" cy="20" r="3" fill="#5b874f" />
                   <motion.circle cx="50" cy="20" r="3" fill="transparent" stroke="#5b874f" strokeWidth="1" initial={{ scale: 1, opacity: 1 }} animate={{ scale: 3, opacity: 0 }} transition={{ duration: 1, ease: "easeOut" }} />
                </svg>
                <div className="success-title">RELAY COMPLETE</div>
                <div className="success-meta">+20 Relay Points</div>
                <div className="success-copy">Thanks for keeping campus moving.</div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function RelayerSection() {
  const [selected, setSelected] = useState<string | null>(null);

  const handleToggleRoute = (fromId: string) => {
    if (selected === fromId) {
      setSelected(null);
    } else {
      setSelected(fromId);
      showToast('Relay accepted! You are helping campus move.', 'success');
    }
  };

  return (
    <section id="relayers" className="section relayer-section light-green-section">
      <div className="section-inner relayer-layout">
        <Reveal>
          <div className="relayer-intro">
            <p className="eyebrow eyebrow-dark"><span /> FOR RELAYERS</p>
            <h2>Your route<br /><em>is worth something.</em></h2>
            <p>You do not become a delivery person. You just help someone while you are already on your way.</p>
            <a href="#try-a-relay" onClick={(e) => smoothScroll(e, '#try-a-relay')} className="text-link text-link-dark">Become a Relayer <Arrow /></a>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="relayer-dashboard">
            <div className="dashboard-top"><span>TODAY / TUESDAY</span><strong><i className="live-dot" /> YOUR ROUTE</strong></div>
            <div className="dashboard-stats"><div><b>3</b><span>nearby requests</span></div><div><b>12</b><span>points earned</span></div><div><b>4.2</b><span>km helped</span></div></div>
            {[['Library', 'Hostel C', '+20', '2 min detour', 'req1'], ['Lab Block', 'Cafeteria', '+15', '1 min detour', 'req2']].map(([from, to, points, detour, id]) => (
              <div className={`route-card ${selected === id ? 'selected' : ''}`} key={id}>
                <span className="route-avatar">{from[0]}</span>
                <div>
                  <b>{from} → {to}</b>
                  <small>{detour} · on your way</small>
                </div>
                {selected === id ? (
                  <span className="accepted-badge">✓ ACCEPTED</span>
                ) : (
                  <strong>{points}<small>points</small></strong>
                )}
                <button
                  type="button"
                  aria-label={selected === id ? 'Deselect route' : `Accept route from ${from} to ${to}`}
                  onClick={() => handleToggleRoute(id)}
                  style={{ transform: selected === id ? 'rotate(45deg)' : 'none', transition: '0.2s', borderColor: selected === id ? '#8abb6e' : '#b9cbb4', color: selected === id ? '#4a8a3a' : '#628256' }}
                >
                  +
                </button>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function TrustSection() { return <section className="section trust-section"><div className="section-inner trust-layout"><Reveal><p className="eyebrow"><span /> TRUST, MADE VISIBLE</p><h2>Built around people<br />you share <em>campus with.</em></h2><p>Relay adds structure to the trust that already exists in a campus community.</p></Reveal><Reveal delay={120}><div className="trust-card"><div className="trust-profile"><div className="avatar">AS</div><div><strong>Arjun Sharma</strong><span>Verified student · Hostel C</span></div><b>94 <small>RELIABILITY</small></b></div><div className="trust-progress"><span /><span /><span /><span /></div><div className="trust-checks"><span>✓ Pickup confirmed</span><span>✓ Delivery confirmed</span><span>◷ Report / help</span></div></div></Reveal></div></section> }

function RewardsSection() {
  return (
    <section id="rewards" className="section light-green-section">
      <div className="section-inner">
        <Reveal>
          <p className="eyebrow eyebrow-dark"><span /> THE REWARDS</p>
          <h2>Keep moving,<br /><em>start earning.</em></h2>
          <p style={{marginTop: '20px', fontSize: '1.2rem', color: '#4a6b41', maxWidth: '500px'}}>Every relay earns points you can use on campus. The more you move, the more you earn.</p>
        </Reveal>
        <div className="rewards-grid">
          {[
            { title: 'Free Coffee', points: '150 pts', icon: '☕' },
            { title: 'Cafeteria Discount', points: '300 pts', icon: '🍔' },
            { title: 'Campus Merch', points: '1200 pts', icon: '👕' }
          ].map((item, i) => (
            <Reveal key={item.title} delay={100 + (i * 100)}>
              <div className="reward-card">
                <span className="reward-icon">{item.icon}</span>
                <h3>{item.title}</h3>
                <strong>{item.points}</strong>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function TestimonialsSection() {
  const testimonials = [
    { quote: "It literally takes me an extra 2 minutes on my way to class, and I get free coffee for it. Relay is a no-brainer.", author: "Priya S.", role: "Hostel C" },
    { quote: "I forgot my lab coat in the library. Someone brought it to me in 10 minutes. I didn't even have to leave the block.", author: "Rahul M.", role: "Academic Block" },
    { quote: "The best part is knowing exactly who is bringing your stuff. It feels safe and community-driven.", author: "Neha K.", role: "Library" }
  ];
  return (
    <section id="testimonials" className="section light-section">
      <div className="section-inner">
        <Reveal>
          <p className="eyebrow eyebrow-dark"><span /> CAMPUS STORIES</p>
          <h2>Trusted by<br /><em>the community.</em></h2>
        </Reveal>
        <div className="testimonials-grid">
          {testimonials.map((t, i) => (
             <Reveal key={i} delay={i * 150}>
               <div className="testimonial-card">
                 <p>"{t.quote}"</p>
                 <div className="testimonial-author">
                   <div className="avatar">{t.author[0]}</div>
                   <div>
                     <strong>{t.author}</strong>
                     <span>{t.role}</span>
                   </div>
                 </div>
               </div>
             </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function FAQSection() {
  const faqs = [
    { q: "Is it safe to hand over my items?", a: "Yes. All relayers are verified students at your university, and you can see their reliability score before accepting a relay." },
    { q: "What can I request to be moved?", a: "Everyday campus items: chargers, notebooks, keys, IDs, small lab equipment. Prohibited items include hazardous materials and very valuable electronics." },
    { q: "What if my item gets delayed?", a: "The system tracks location in real-time. If a relay takes significantly longer than expected, our system flags it and you can report the issue immediately." },
    { q: "How do I spend my Relay Points?", a: "Points can be redeemed in the app for campus cafeteria discounts, free coffees, or university merchandise." }
  ];
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="section light-green-section">
      <div className="section-inner">
        <Reveal>
          <p className="eyebrow eyebrow-dark"><span /> FREQUENTLY ASKED QUESTIONS</p>
          <h2>Got questions?</h2>
        </Reveal>
        <div className="faq-list">
          {faqs.map((faq, i) => (
            <Reveal key={i} delay={i * 80}>
              <div className={`faq-item ${openIndex === i ? 'open' : ''}`}>
                <button type="button" onClick={() => setOpenIndex(openIndex === i ? null : i)} className="faq-question">
                  {faq.q}
                  <span className="faq-toggle">{openIndex === i ? '−' : '+'}</span>
                </button>
                <div className="faq-answer-wrapper" style={{ height: openIndex === i ? 'auto' : 0, overflow: 'hidden' }}>
                  <div className="faq-answer" style={{ opacity: openIndex === i ? 1 : 0, transform: openIndex === i ? 'translateY(0)' : 'translateY(-10px)', transition: '0.4s ease' }}>
                    <p>{faq.a}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
function Campuses() { return <section id="campuses" className="section campus-section light-section"><div className="section-inner campus-layout"><Reveal><p className="eyebrow eyebrow-dark"><span /> FOR CAMPUSES</p><h2>Every campus<br />already has<br /><em>a network.</em></h2><p>Relay gives universities a lightweight logistics layer that feels native to student life.</p><a className="button button-dark" href="mailto:hello@relay.campus">Talk to Relay <Arrow /></a></Reveal><Reveal delay={120}><div className="network-art"><div className="network-grid" />{Array.from({ length: 14 }, (_, i) => <span key={i} className={`network-node node-${i}`} />)}<svg viewBox="0 0 420 300" aria-hidden="true"><path d="M30 230L105 164 178 210 225 92 310 151 385 54M105 164L225 92M178 210L310 151M225 92L385 54" /></svg><div className="network-label"><strong>THE MORE CAMPUS MOVES</strong><span>the more useful every route becomes</span></div></div></Reveal></div></section> }
function Footer() { return <footer><div className="footer-inner"><Logo /><span className="footer-tagline">Keep campus moving.</span><div className="footer-links">{navItems.map(([label, href]) => <a key={label} href={href} onClick={(e) => smoothScroll(e, href)}>{label}</a>)}</div><span className="footer-copy">© 2026 Relay · Built for the people already on their way.</span></div></footer> }

export default function App() {
  const [loading, setLoading] = useState(true)

  return (
    <>
      {loading && <Loader onComplete={() => setLoading(false)} />}
      <ToastContainer />
      <div className="app">
        <Navbar />
        <main>
          <Hero />
          <StorySection />
          <DifferenceSection />
          <HowItWorks />
          <RequestDemo />
          <RelayerSection />
          <TrustSection />
          <RewardsSection />
          <TestimonialsSection />
          <FAQSection />
          <Campuses />
          <section className="final-cta">
            <div>
              <p className="eyebrow"><span /> JOIN THE MOVEMENT</p>
              <h2>Make the route<br /><em>more useful.</em></h2>
              <a href="#try-a-relay" onClick={(e) => smoothScroll(e, '#try-a-relay')} className="button button-lime">Request a Relay <Arrow /></a>
            </div>
            <div className="final-route">•••••<span>→</span>•••••</div>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}