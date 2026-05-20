'use client';

import React, { useState, useEffect } from 'react';

interface Step {
  num: string;
  icon: string;
  title: string;
  desc: string;
}

export default function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState<'customer' | 'rider'>('customer');
  
  // Waitlist Form State
  const [email, setEmail] = useState('');
  const [btnText, setBtnText] = useState('Get Early Access');
  const [btnBg, setBtnBg] = useState('');
  const [inputError, setInputError] = useState(false);

  // Mobile Menu Toggle
  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  // Scroll event for Nav Bar background
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // IntersectionObserver for Scroll Reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, []);

  // Steps definition
  const customerSteps: Step[] = [
    {
      num: '01',
      icon: '📱',
      title: 'Sign up & verify ID',
      desc: 'Verify your corporate email, college email, or Govt ID. Only trusted community members can match.',
    },
    {
      num: '02',
      icon: '📍',
      title: 'Set your bus stop',
      desc: 'Pick your nearest bus stop — your home address is never shared with anyone.',
    },
    {
      num: '03',
      icon: '🔍',
      title: 'Find a rider near you',
      desc: 'See verified riders whose route passes your stop. Check their rating & schedule.',
    },
    {
      num: '04',
      icon: '✅',
      title: 'Ride & pay via UPI',
      desc: 'Meet at the stop. Pay ₹20–50 via UPI after the ride. No cash. No awkwardness.',
    },
  ];

  const riderSteps: Step[] = [
    {
      num: '01',
      icon: '📱',
      title: 'Sign up & verify your bike',
      desc: 'Verify via work/college email or Govt ID + bike registration. Takes 5 minutes. One-time setup.',
    },
    {
      num: '02',
      icon: '🗺️',
      title: 'Set your daily route',
      desc: 'Draw your typical commute route. We show you all bus stops along the way.',
    },
    {
      num: '03',
      icon: '🔔',
      title: 'Accept ride requests',
      desc: 'Get pinged when someone on your route needs a ride. Accept or ignore — your call.',
    },
    {
      num: '04',
      icon: '💸',
      title: 'Earn via UPI',
      desc: 'Customer pays you directly at the stop. No platform cut. Your money, instantly.',
    },
  ];

  const currentSteps = activeTab === 'customer' ? customerSteps : riderSteps;

  const handleSignup = () => {
    if (!email.trim() || !email.includes('@')) {
      setInputError(true);
      setTimeout(() => setInputError(false), 2000);
      return;
    }
    setEmail('');
    setBtnText("🎉 You're on the list!");
    setBtnBg('var(--green-dim)');
    setTimeout(() => {
      setBtnText('Get Early Access');
      setBtnBg('');
    }, 3000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSignup();
    }
  };

  return (
    <>
      {/* NAV */}
      <nav
        id="navbar"
        style={{
          background: isScrolled ? 'rgba(13,15,14,0.97)' : 'rgba(13,15,14,0.85)',
        }}
      >
        <a href="#" className="nav-logo">
          <img src="/icon 3.png" alt="Gomovo Icon" className="nav-logo-img" />
          <span className="nav-wordmark">
            Go<span>mo</span>vo
          </span>
        </a>
        <ul className="nav-links">
          <li>
            <a href="#how">How it works</a>
          </li>
          <li>
            <a href="#features">Features</a>
          </li>
          <li>
            <a href="#roles">For You</a>
          </li>
          <li>
            <a href="#safety">Safety</a>
          </li>
          <li>
            <a href="#pricing">Pricing</a>
          </li>
          <li>
            <a href="#cta" className="nav-cta">
              Get Early Access
            </a>
          </li>
        </ul>
        <div className="nav-burger" id="burgerBtn" onClick={toggleMenu}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </nav>

      {/* MOBILE MENU */}
      <div className={`mobile-menu ${isMenuOpen ? 'open' : ''}`} id="mobileMenu">
        <button className="mobile-close" onClick={toggleMenu}>
          ✕
        </button>
        <a href="#how" onClick={toggleMenu}>
          How it works
        </a>
        <a href="#features" onClick={toggleMenu}>
          Features
        </a>
        <a href="#roles" onClick={toggleMenu}>
          For You
        </a>
        <a href="#safety" onClick={toggleMenu}>
          Safety
        </a>
        <a href="#pricing" onClick={toggleMenu}>
          Pricing
        </a>
        <a href="#cta" onClick={toggleMenu} style={{ color: 'var(--green)' }}>
          Get Early Access →
        </a>
      </div>

      {/* HERO */}
      <section id="hero">
        <div className="hero-bg"></div>
        <div className="hero-grid"></div>
        <div className="hero-inner">
          <div className="hero-content">
            <h1 className="hero-title">
              Your commute.
              <br />
              <span className="accent">Split the cost.</span>
              <span className="line2">Share the ride.</span>
            </h1>
            <p className="hero-sub">
              Gomovo connects daily commuters, office professionals, and students who commute the same routes — riders
              earn fuel money, customers travel safe for ₹20–50. No stranger{"'"}s
              home address. Bus-stop only.
            </p>
            <div className="hero-actions">
              <a href="#cta" className="btn-primary">
                Join the Waitlist
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
              <a href="#how" className="btn-secondary">
                See how it works
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M8 3v10M4 9l4 4 4-4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>

          </div>

          {/* TRIPLE PHONE DECK */}
          <div className="hero-phone-wrap">
            <div className="hero-phone-glow"></div>

            {/* PHONE 1: CUSTOMER UI */}
            <div className="phone phone-customer">
              <div className="phone-notch"></div>
              <div className="phone-screen">
                <div className="phone-header">
                  <span className="phone-header-left">9:41</span>
                  <span className="phone-header-right">📶 5G</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', marginTop: '4px' }}>
                  <img src="/icon 3.png" alt="Gomovo Logo" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
                  <div className="phone-greeting" style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>Hi Arjun 👋</div>
                </div>
                <div className="phone-sub">3 riders available on your route</div>
                <div className="phone-map-placeholder">
                  <div className="map-dots"></div>
                  <div className="map-route-line"></div>
                </div>
                
                <div className="phone-stop-card">
                  <div className="stop-icon">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <div>
                    <div className="stop-label">FROM STOP</div>
                    <div className="stop-name">Koramangala Bus Stand</div>
                  </div>
                </div>

                <div className="phone-stop-card">
                  <div className="stop-icon">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                      <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
                    </svg>
                  </div>
                  <div>
                    <div className="stop-label">TO</div>
                    <div className="stop-name">Indiranagar Metro Stop</div>
                  </div>
                </div>

                <div className="phone-btn">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  Find a Rider — ₹25
                </div>
              </div>
            </div>

            {/* PHONE 2: RIDER UI (CENTER HIGHLIGHTED) */}
            <div className="phone phone-rider">
              <div className="phone-notch"></div>
              <div className="phone-screen">
                <div className="phone-header">
                  <span className="phone-header-left">9:41</span>
                  <span className="phone-header-right">📶 5G</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', marginTop: '4px' }}>
                  <img src="/icon 3.png" alt="Gomovo Logo" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
                  <div className="phone-greeting" style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>Hi Priya! 🏍️</div>
                </div>
                <div className="phone-sub">Route: HSR ➔ Tech Park</div>
                
                <div className="phone-alert-card">
                  <div className="phone-alert-header">
                    <span className="phone-tag">NEW REQUEST</span>
                    <span className="phone-fare">₹25</span>
                  </div>
                  <div className="phone-alert-user">
                    <div className="avatar">A</div>
                    <div>
                      <div className="avatar-name">Arjun K.</div>
                      <div className="avatar-rating">★ 4.9 • Verified Commuter</div>
                    </div>
                  </div>
                  <div className="phone-alert-stops">
                    <div className="stop-bullet" style={{ marginRight: '4px' }}></div>
                    <div className="stop-txt">Pickup: Koramangala Stand</div>
                  </div>
                </div>

                <div className="phone-btn phone-btn-action">
                  Accept Ride Request
                </div>

                <div className="phone-earnings-grid">
                  <div className="earnings-box">
                    <div className="earn-lbl">TODAY</div>
                    <div className="earn-val">₹50</div>
                  </div>
                  <div className="earnings-box">
                    <div className="earn-lbl">TRIPS</div>
                    <div className="earn-val">2</div>
                  </div>
                </div>
              </div>
            </div>

            {/* PHONE 3: BUS STOP SYSTEM */}
            <div className="phone phone-busstop">
              <div className="phone-notch"></div>
              <div className="phone-screen">
                <div className="phone-header">
                  <span className="phone-header-left">9:41</span>
                  <span className="phone-header-right">🔒 Secure</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', marginTop: '4px' }}>
                  <img src="/icon 3.png" alt="Gomovo Logo" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
                  <div className="phone-greeting" style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>Privacy Shield</div>
                </div>
                <div className="phone-sub">Bus-Stop-Only Mode</div>
                
                <div className="phone-privacy-card">
                  <div className="shield-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>
                  <div className="shield-title">Home Hidden</div>
                  <p className="shield-desc">
                    Precise home coordinates are never recorded. Pickups occur solely at public bus stops.
                  </p>
                </div>

                <div className="phone-stop-card" style={{ marginTop: '8px', background: 'rgba(29,158,117,0.04)', borderColor: 'var(--border2)' }}>
                  <div className="stop-icon" style={{ background: 'var(--green-glow)' }}>
                    📍
                  </div>
                  <div>
                    <div className="stop-label" style={{ color: 'var(--green-light)' }}>SAFE PASSAGE</div>
                    <div className="stop-name" style={{ fontSize: '0.65rem' }}>Verified Transit Stops</div>
                  </div>
                </div>

                <div className="phone-btn" style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid var(--border)' }}>
                  Verified Stops Map
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="ticker-wrap">
        <div className="ticker-track">
          <span className="ticker-item">
            Daily Office Commutes <span className="ticker-dot"></span>
          </span>
          <span className="ticker-item">
            UPI Payments <span className="ticker-dot"></span>
          </span>
          <span className="ticker-item">
            100% Verified Community <span className="ticker-dot"></span>
          </span>
          <span className="ticker-item">
            Bus-Stop Only Model <span className="ticker-dot"></span>
          </span>
          <span className="ticker-item">
            Rider Earns Daily <span className="ticker-dot"></span>
          </span>
          <span className="ticker-item">
            Safe Commutes <span className="ticker-dot"></span>
          </span>
          <span className="ticker-item">
            Daily Office Commutes <span className="ticker-dot"></span>
          </span>
          <span className="ticker-item">
            UPI Payments <span className="ticker-dot"></span>
          </span>
          <span className="ticker-item">
            100% Verified Community <span className="ticker-dot"></span>
          </span>
          <span className="ticker-item">
            Bus-Stop Only Model <span className="ticker-dot"></span>
          </span>
          <span className="ticker-item">
            Rider Earns Daily <span className="ticker-dot"></span>
          </span>
          <span className="ticker-item">
            Safe Commutes <span className="ticker-dot"></span>
          </span>
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section id="how">
        <div className="how-inner">
          <div className="how-head reveal">
            <div>
              <div className="section-label">Process</div>
              <h2 className="section-title">
                Dead simple.
                <br />
                <span className="accent">Done in 60 seconds.</span>
              </h2>
              <div className="how-tabs">
                <button
                  className={`how-tab ${activeTab === 'customer' ? 'active' : ''}`}
                  onClick={() => setActiveTab('customer')}
                >
                  I need a ride
                </button>
                <button
                  className={`how-tab ${activeTab === 'rider' ? 'active' : ''}`}
                  onClick={() => setActiveTab('rider')}
                >
                  I have a bike
                </button>
              </div>
            </div>
            <p className="section-body">
              Whether you{"'"}re commuting to campus or monetizing your daily
              ride, Gomovo makes it seamless. Same app, same community.
            </p>
          </div>

          <div className="how-steps" id="stepsGrid">
            {currentSteps.map((s, i) => (
              <div
                key={`${activeTab}-${s.num}`}
                className="how-step reveal visible"
                style={{
                  transitionDelay: `${i * 0.08}s`,
                  animation: `fadeUp 0.4s ${i * 0.08}s ease both`,
                }}
              >
                <div className="step-num">{s.num}</div>
                <div className="step-icon">
                  {activeTab === 'customer' ? (
                    s.num === '01' ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    ) : s.num === '02' ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    ) : s.num === '03' ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        <path d="M11 8v6M8 11h6" />
                      </svg>
                    ) : (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="4" width="20" height="16" rx="2" />
                        <line x1="12" y1="4" x2="12" y2="20" />
                        <line x1="2" y1="12" x2="22" y2="12" />
                      </svg>
                    )
                  ) : (
                    s.num === '01' ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="5" cy="18" r="3" />
                        <circle cx="19" cy="18" r="3" />
                        <path d="M12 18V8l4-4M5 18l6-6h8" />
                      </svg>
                    ) : s.num === '02' ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 4L4 20M20 4v6M20 4H14" />
                        <circle cx="4" cy="20" r="3" fill="var(--green)" />
                        <circle cx="20" cy="4" r="3" fill="var(--green)" />
                      </svg>
                    ) : s.num === '03' ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
                      </svg>
                    ) : (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="1" x2="12" y2="23" />
                        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                      </svg>
                    )
                  )}
                </div>
                <div className="step-title">{s.title}</div>
                <div className="step-desc">{s.desc}</div>
                {i < 3 && <div className="step-connector"></div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features">
        <div className="features-inner">
          <div className="reveal">
            <div className="section-label">Features</div>
            <h2 className="section-title">
              Everything you need.
              <br />
              <span className="accent">Nothing you don{"'"}t.</span>
            </h2>
          </div>
          <div className="features-grid">
            <div className="feature-card featured reveal">
              <div className="feat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18l6-6-6-6" />
                  <circle cx="5" cy="12" r="3" fill="var(--green)" />
                  <circle cx="19" cy="12" r="3" fill="none" />
                </svg>
              </div>
              <div className="feat-title">Route-based matching</div>
              <div className="feat-desc">
                We match riders to customers based on overlapping commute routes,
                not just location proximity. The rider never goes out of their
                way.
              </div>
              <span className="feat-tag">Core Tech</span>
            </div>
            <div className="feature-card reveal" style={{ transitionDelay: '0.1s' }}>
              <div className="feat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <div className="feat-title">Home address stays private</div>
              <div className="feat-desc">
                All pickups happen at bus stops. Your home is yours. Riders only
                see a nearby stop, never your house.
              </div>
              <span className="feat-tag">Privacy First</span>
            </div>
            <div className="feature-card reveal" style={{ transitionDelay: '0.2s' }}>
              <div className="feat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
              </div>
              <div className="feat-title">UPI-native payments</div>
              <div className="feat-desc">
                Pay via GPay, PhonePe, or Paytm. Direct payment between you and your commuting partner with zero hassle.
              </div>
              <span className="feat-tag">Direct UPI</span>
            </div>
            <div className="feature-card reveal" style={{ transitionDelay: '0.1s' }}>
              <div className="feat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
                </svg>
              </div>
              <div className="feat-title">Verified commuter community</div>
              <div className="feat-desc">
                Only workers and students from verified networks. Verified through corporate email, college email, or Govt ID — no anonymous profiles.
              </div>
              <span className="feat-tag">Trust Layer</span>
            </div>
            <div className="feature-card reveal" style={{ transitionDelay: '0.2s' }}>
              <div className="feat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <div className="feat-title">Two-way rating system</div>
              <div className="feat-desc">
                Riders and customers rate each other. Bad actors get removed
                fast. Community self-regulates.
              </div>
              <span className="feat-tag">Safety</span>
            </div>
            <div className="feature-card reveal" style={{ transitionDelay: '0.3s' }}>
              <div className="feat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="17 1 21 5 17 9" />
                  <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                  <polyline points="7 23 3 19 7 15" />
                  <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                </svg>
              </div>
              <div className="feat-title">One app, both roles</div>
              <div className="feat-desc">
                Switch between rider and customer with a tap. Start as a
                customer, earn as a rider on the same commute.
              </div>
              <span className="feat-tag">Dual Mode</span>
            </div>
          </div>
        </div>
      </section>

      {/* BUS STOP MODEL */}
      <section id="busstop">
        <div className="busstop-inner">
          <div className="reveal">
            <div className="section-label">Differentiator</div>
            <h2 className="section-title">
              The bus-stop
              <br />
              <span className="accent">model changes everything.</span>
            </h2>
            <p className="section-body" style={{ marginBottom: 0 }}>
              Every other ride-share asks riders to detour to a stranger{"'"}s
              house. We don{"'"}t. All pickups and drop-offs happen at public bus
              stops only.
            </p>
            <div className="busstop-points">
              <div className="busstop-point">
                <div className="point-icon">🚴</div>
                <div>
                  <div className="point-title">Riders stay on their route</div>
                  <div className="point-desc">
                    No detours, no wasted fuel. The rider{"'"}s route is fixed —
                    customers find stops on that route.
                  </div>
                </div>
              </div>
              <div className="busstop-point">
                <div className="point-icon">🏠</div>
                <div>
                  <div className="point-title">Homes stay private</div>
                  <div className="point-desc">
                    Your home address is never shown to anyone. The only location
                    you share is a public bus stop.
                  </div>
                </div>
              </div>
              <div className="busstop-point">
                <div className="point-icon">👀</div>
                <div>
                  <div className="point-title">Public meeting point = safety</div>
                  <div className="point-desc">
                    Bus stops are public, well-lit, and busy. Both parties feel
                    comfortable. No dark alleys.
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            className="busstop-visual reveal"
            style={{ transitionDelay: '0.2s' }}
          >
            <div className="map-bg"></div>
            <div className="route-path"></div>

            {/* Bus stops */}
            <div className="bus-stop stop1" style={{ top: '50%' }} title="Koramangala">
              <div className="bus-stop-label">Koramangala</div>
            </div>
            <div className="bus-stop stop2" style={{ top: '50%' }} title="Forum Mall">
              <div className="bus-stop-label">Forum Mall</div>
            </div>
            <div className="bus-stop stop3" style={{ top: '50%' }} title="Dairy Circle">
              <div className="bus-stop-label">Dairy Circle</div>
            </div>
            <div className="bus-stop stop4" style={{ top: '50%' }} title="Christ University">
              <div className="bus-stop-label">Christ University</div>
            </div>

            {/* Home dots (off route, privacy) */}
            <div className="home-dot" style={{ top: '22%', left: '25%' }}></div>
            <div className="home-dot" style={{ top: '72%', left: '55%' }}></div>
            <div className="home-dot" style={{ top: '28%', left: '68%' }}></div>

            {/* Privacy circles */}
            <div
              className="privacy-shield"
              style={{ width: '80px', height: '80px', top: '8%', left: '15%' }}
            ></div>
            <div
              className="privacy-shield"
              style={{ width: '70px', height: '70px', top: '55%', left: '48%' }}
            ></div>
            <div
              className="privacy-shield"
              style={{ width: '75px', height: '75px', top: '14%', left: '61%' }}
            ></div>

            {/* Legend */}
            <div
              style={{
                position: 'absolute',
                bottom: '1rem',
                left: '1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.62rem',
                  color: 'var(--text-dim)',
                }}
              >
                <div
                  style={{
                    width: '10px',
                    height: '10px',
                    background: 'var(--green)',
                    borderRadius: '50%',
                  }}
                ></div>{' '}
                Bus Stop (public)
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.62rem',
                  color: 'var(--text-dim)',
                }}
              >
                <div
                  style={{
                    width: '8px',
                    height: '8px',
                    background: '#FF6B6B',
                    borderRadius: '50%',
                  }}
                ></div>{' '}
                Home (private, hidden)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DUAL ROLES */}
      <section id="roles">
        <div className="roles-inner">
          <div className="reveal" style={{ textAlign: 'center', marginBottom: '1rem' }}>
            <div className="section-label" style={{ justifyContent: 'center' }}>
              For everyone
            </div>
            <h2 className="section-title" style={{ textAlign: 'center' }}>
              One app.
              <br />
              <span className="accent">Two powerful roles.</span>
            </h2>
          </div>
          <div className="roles-grid">
            {/* RIDER */}
            <div className="role-card rider-card reveal">
              <div className="role-bg"></div>
              <div className="role-chip">🚴 Rider</div>
              <div className="role-title">Earn while you commute</div>
              <div className="role-sub">
                You{"'"}re already riding to campus every day. Why not get paid
                for it?
              </div>
              <ul className="role-perks">
                <li>Share your daily commute route once</li>
                <li>Customers come to your bus stop — zero detour</li>
                <li>Get paid ₹20–50 per customer, every ride</li>
                <li>Accept or decline any request freely</li>
                <li>Your schedule, your terms</li>
                <li>Only verified corporate & college members</li>
              </ul>
              <div className="role-earn">
                <div className="earn-num">₹3,000+</div>
                <div className="earn-label">
                  Avg monthly earnings
                  <br />
                  for a regular commute
                </div>
              </div>
            </div>

            {/* CUSTOMER */}
            <div
              className="role-card customer-card reveal"
              style={{ transitionDelay: '0.15s' }}
            >
              <div className="role-bg"></div>
              <div
                className="role-chip"
                style={{
                  background: 'rgba(96,165,250,0.12)',
                  color: '#93C5FD',
                  border: '1px solid rgba(96,165,250,0.2)',
                }}
              >
                🙋 Customer
              </div>
              <div className="role-title">Travel safe, save money</div>
              <div className="role-sub">
                Skip overpriced autos. Commute with a verified classmate for a
                fraction of the cost.
              </div>
              <ul className="role-perks">
                <li>Verified riders from trusted professional networks</li>
                <li>₹20–50 vs ₹80–150 for an auto</li>
                <li>Your home address is never shared</li>
                <li>Meet at a known, safe bus stop</li>
                <li>Two-way ratings build trust over time</li>
                <li>UPI payment — no cash needed</li>
              </ul>
              <div
                className="role-earn"
                style={{
                  background: 'rgba(96,165,250,0.06)',
                  borderColor: 'rgba(96,165,250,0.15)',
                }}
              >
                <div className="earn-num" style={{ color: '#93C5FD' }}>
                  ₹1,500+
                </div>
                <div className="earn-label">
                  Monthly savings
                  <br />
                  vs auto/cab rides
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SAFETY */}
      <section id="safety">
        <div className="safety-inner">
          <div className="reveal">
            <div className="section-label">Trust & Safety</div>
            <h2 className="section-title">
              Safety isn{"'"}t
              <br />
              <span className="accent">an afterthought.</span>
            </h2>
            <p className="section-body">
              Every design decision in Gomovo starts with one question: does this
              keep our users safe?
            </p>
          </div>
          <div className="safety-grid">
            <div className="safety-card reveal">
              <div className="feat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
                </svg>
              </div>
              <div className="feat-title">Secure ID verification</div>
              <div className="feat-desc">
                Every user is verified through their corporate email, college email, or official Govt ID before their first ride. No anonymous profiles.
              </div>
            </div>
            <div className="safety-card reveal" style={{ transitionDelay: '0.1s' }}>
              <div className="feat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <div className="feat-title">Public stops only</div>
              <div className="feat-desc">
                Pickups only at designated bus stops. No home addresses, no
                secluded locations, no dark alleys.
              </div>
            </div>
            <div className="safety-card reveal" style={{ transitionDelay: '0.2s' }}>
              <div className="feat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <div className="feat-title">Mutual rating system</div>
              <div className="feat-desc">
                Both riders and customers rate each other after every trip.
                Low-rated users are reviewed and removed.
              </div>
            </div>
            <div className="safety-card reveal" style={{ transitionDelay: '0.1s' }}>
              <div className="feat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FF4D4D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>
              <div className="feat-title">Emergency SOS</div>
              <div className="feat-desc">
                One-tap SOS shares your live location with emergency contacts and
                our safety team instantly.
              </div>
            </div>
            <div className="safety-card reveal" style={{ transitionDelay: '0.2s' }}>
              <div className="feat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <div className="feat-title">In-app chat only</div>
              <div className="feat-desc">
                All communication stays inside Gomovo. Phone numbers are never
                exchanged until both parties consent.
              </div>
            </div>
            <div className="safety-card reveal" style={{ transitionDelay: '0.3s' }}>
              <div className="feat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <div className="feat-title">Community trust score</div>
              <div className="feat-desc">
                Trust score based on consistency, punctuality, and ratings. New
                users see it upfront before booking.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing">
        <div className="pricing-inner">
          <div className="pricing-head reveal">
            <div className="section-label">Pricing</div>
            <h2 className="section-title">
              Fair and simple plans.
              <br />
              <span className="accent">Built for daily commuters.</span>
            </h2>
            <p className="section-body" style={{ margin: '0.75rem auto 0' }}>
              Affordable access options to keep ride-sharing reliable, safe, and highly sustainable for everyone.
            </p>
          </div>
          <div className="pricing-cards">
            <div className="price-card reveal">
              <div className="price-name">Basic Access</div>
              <div className="price-amount">
                <span className="price-currency">₹</span>
                <span className="price-num">29</span>
                <span className="price-period">/month</span>
              </div>
              <div className="price-desc">
                Everything you need to ride or earn on Gomovo.
              </div>
              <ul className="price-features">
                <li>
                  <span className="check">✓</span> Unlimited ride requests
                </li>
                <li>
                  <span className="check">✓</span> Unlimited rider earnings
                </li>
                <li>
                  <span className="check">✓</span> UPI payments
                </li>
                <li>
                  <span className="check">✓</span> Secure ID verification
                </li>
                <li>
                  <span className="check">✓</span> 2-way ratings
                </li>
                <li>
                  <span className="cross">—</span> Priority matching
                </li>
                <li>
                  <span className="cross">—</span> Saved route presets
                </li>
              </ul>
              <a
                href="#cta"
                className="btn-secondary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                Get started
              </a>
            </div>
            <div
              className="price-card popular reveal"
              style={{ transitionDelay: '0.1s' }}
            >
              <div className="popular-badge">Coming soon</div>
              <div className="price-name">Premium Commuter</div>
              <div className="price-amount">
                <span className="price-currency">₹</span>
                <span className="price-num">99</span>
                <span className="price-period">/month</span>
              </div>
              <div className="price-desc">
                For power commuters and serious riders who want every advantage.
              </div>
              <ul className="price-features">
                <li>
                  <span className="check">✓</span> Everything in Basic
                </li>
                <li>
                  <span className="check">✓</span> Priority matching algorithm
                </li>
                <li>
                  <span className="check">✓</span> Saved route presets (5)
                </li>
                <li>
                  <span className="check">✓</span> Advance scheduling (1 week)
                </li>
                <li>
                  <span className="check">✓</span> Pro badge on profile
                </li>
                <li>
                  <span className="check">✓</span> Dedicated support
                </li>
              </ul>
              <a
                href="#cta"
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                Join waitlist
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials">
        <div className="testi-inner">
          <div className="reveal" style={{ textAlign: 'center' }}>
            <div className="section-label" style={{ justifyContent: 'center' }}>
              Early feedback
            </div>
            <h2 className="section-title" style={{ textAlign: 'center' }}>
              What commuters are
              <br />
              <span className="accent">saying about Gomovo</span>
            </h2>
          </div>
          <div className="testi-grid">
            <div className="testi-card reveal">
              <div className="testi-quote">{'"'}</div>
              <div className="testi-text">
                I ride to Christ every single day anyway. Now I make ₹100–150
                extra just by letting two of my juniors hop on at Koramangala
                bus stop. Zero extra effort.
              </div>
              <div className="testi-author">
                <div className="testi-avatar">AK</div>
                <div>
                  <div className="testi-name">Arjun K.</div>
                  <div className="testi-role">Rider · Corporate Professional</div>
                </div>
              </div>
            </div>
            <div className="testi-card reveal" style={{ transitionDelay: '0.1s' }}>
              <div className="testi-quote">{'"'}</div>
              <div className="testi-text">
                Autos are ₹120 one way. With Gomovo I{"'"}m paying ₹30. That{"'"}s
                ₹1,800 a month back in my pocket. And I feel way safer because
                it{"'"}s always a verified college senior.
              </div>
              <div className="testi-author">
                <div className="testi-avatar">PS</div>
                <div>
                  <div className="testi-name">Priya S.</div>
                  <div className="testi-role">
                    Customer · Verified Commuter
                  </div>
                </div>
              </div>
            </div>
            <div className="testi-card reveal" style={{ transitionDelay: '0.2s' }}>
              <div className="testi-quote">{'"'}</div>
              <div className="testi-text">
                The bus-stop model is so smart. My parents were worried about
                sharing my address with a stranger. With Gomovo, they don{"'"}t
                have to — and I still get to college on time.
              </div>
              <div className="testi-author">
                <div className="testi-avatar">MR</div>
                <div>
                  <div className="testi-name">Meera R.</div>
                  <div className="testi-role">
                    Customer · Daily Commuter
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="cta">
        <div className="cta-inner reveal">
          <h2 className="cta-title">
            Ready to commute smarter?
            <br />
            <span style={{ color: 'var(--green)' }}>
              Join 500+ commuters on the waitlist.
            </span>
          </h2>
          <p className="cta-sub">
            Early access opens this semester. Get in first — riders earn from day
            one.
          </p>
          <div className="cta-form">
            <input
              type="email"
              className="cta-input"
              placeholder="your@work.com"
              id="emailInput"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                borderColor: inputError ? '#FF6B6B' : '',
              }}
            />
            <button
              className="btn-primary"
              onClick={handleSignup}
              style={{
                background: btnBg || undefined,
              }}
            >
              {btnText}
              {btnText === 'Get Early Access' && (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          </div>
          <p
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-dimmer)',
              marginTop: '1rem',
              position: 'relative',
            }}
          >
            No spam. Just a ping when your campus goes live.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-inner">
          <div className="footer-top">
            <div className="footer-brand">
              <a href="#" className="nav-logo" style={{ marginBottom: '0.5rem', display: 'inline-flex' }}>
                <img src="/icon 3.png" alt="Gomovo Icon" className="nav-logo-img" />
                <span className="nav-wordmark">
                  Go<span>mo</span>vo
                </span>
              </a>
              <p>
                India{"'"}s first bus-stop-only commuter ride-share. Built for office workers,
                students, and daily travelers. Safe, affordable, and community-first.
              </p>
              <div
                style={{
                  marginTop: '1.25rem',
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'center',
                }}
              >
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    background: 'var(--green)',
                    borderRadius: '50%',
                    animation: 'pulse 2s ease infinite',
                    display: 'inline-block',
                  }}
                ></span>
                <span style={{ fontSize: '0.75rem', color: 'var(--green)' }}>
                  Bengaluru Pilot Active
                </span>
              </div>
            </div>
            <div className="footer-col">
              <h4>Product</h4>
              <ul>
                <li>
                  <a href="#how">How it works</a>
                </li>
                <li>
                  <a href="#features">Features</a>
                </li>
                <li>
                  <a href="#safety">Safety</a>
                </li>
                <li>
                  <a href="#pricing">Pricing</a>
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Company</h4>
              <ul>
                <li>
                  <a href="#">About us</a>
                </li>
                <li>
                  <a href="#">Blog</a>
                </li>
                <li>
                  <a href="#">Careers</a>
                </li>
                <li>
                  <a href="#">Press</a>
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Legal</h4>
              <ul>
                <li>
                  <a href="#">Privacy Policy</a>
                </li>
                <li>
                  <a href="#">Terms of Service</a>
                </li>
                <li>
                  <a href="#">Safety Guidelines</a>
                </li>
                <li>
                  <a href="#">Contact</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2025 Gomovo Technologies. Made with ♥ in Bengaluru.</span>
            <div className="footer-socials">
              <a href="#" className="social-link" title="Instagram">
                📸
              </a>
              <a href="#" className="social-link" title="Twitter">
                🐦
              </a>
              <a href="#" className="social-link" title="LinkedIn">
                💼
              </a>
              <a href="#" className="social-link" title="WhatsApp">
                💬
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
