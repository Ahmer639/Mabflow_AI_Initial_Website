import { FormEvent, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronRight,
  Database,
  Facebook,
  Instagram,
  Linkedin,
  LockKeyhole,
  Mail,
  Menu,
  Phone,
  Play,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import FlowSimulator from '@/components/FlowSimulator';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

const pillars = [
  { icon: Zap, eyebrow: 'Pillar 01', title: 'Instant Patient Booking Engine', copy: 'Every inbound inquiry gets a personal, helpful response in under 60 seconds — guiding them straight to your calendar before the moment goes cold.', stat: '<60s', statLabel: 'response time' },
  { icon: ShieldCheck, eyebrow: 'Pillar 02', title: '3-Touch No-Show Protection', copy: 'A thoughtful sequence at 48, 24, and 2 hours keeps appointments top of mind. Two-way confirmation logic gives your team clarity without chasing.', stat: '30%', statLabel: 'fewer no-shows' },
  { icon: Database, eyebrow: 'Pillar 03', title: 'Database Reactivation Campaign', copy: 'Your past patients already know and trust you. We build a 7-day re-engagement flow that turns dormant relationships into fresh treatment revenue.', stat: '7 day', statLabel: 'revenue revival' },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

function LeadForm({ source, compact = false }: { source: string; compact?: boolean }) {
  const [form, setForm] = useState({ name: '', medspaName: '', email: '', phone: '', monthlyInquiries: '', primaryBottleneck: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');
    const { error } = supabase ? await supabase.from('mabflow_leads').insert({
      name: form.name,
      medspa_name: form.medspaName,
      email: form.email,
      phone: form.phone || null,
      monthly_inquiries: form.monthlyInquiries ? Number(form.monthlyInquiries) : null,
      primary_bottleneck: form.primaryBottleneck || null,
      source,
    }) : { error: null };
    if (error) {
      setStatus('error');
      return;
    }
    setStatus('success');
    confetti({ particleCount: 110, spread: 75, origin: { y: 0.65 }, colors: ['#00C9A7', '#ffffff', '#62f4d7'] });
  }

  if (status === 'success') {
    return <div className="success-card"><div className="success-icon"><Check size={24} /></div><h3>Your plan is on its way.</h3><p>We’ll review your numbers and reach out with a custom revenue recovery opportunity for {form.medspaName || 'your med spa'}.</p></div>;
  }

  return (
    <form className={`lead-form ${compact ? 'lead-form-compact' : ''}`} onSubmit={submitForm}>
      <div className="form-grid">
        <label><span>Your name</span><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Alex Morgan" /></label>
        <label><span>Med spa name</span><input required value={form.medspaName} onChange={(event) => setForm({ ...form, medspaName: event.target.value })} placeholder="Lumière Skin Studio" /></label>
        <label><span>Work email</span><input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="alex@yourmedspa.com" /></label>
        <label><span>Phone number</span><input type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="(555) 000-0000" /></label>
        {!compact && <><label><span>Monthly inquiries</span><select value={form.monthlyInquiries} onChange={(event) => setForm({ ...form, monthlyInquiries: event.target.value })}><option value="">Select a range</option><option value="50">Under 50</option><option value="100">50–100</option><option value="200">100–200</option><option value="300">200+</option></select></label><label><span>Primary bottleneck</span><select value={form.primaryBottleneck} onChange={(event) => setForm({ ...form, primaryBottleneck: event.target.value })}><option value="">Choose one</option><option>Slow lead follow-up</option><option>No-show appointments</option><option>Dormant database</option><option>All of the above</option></select></label></>}
      </div>
      {status === 'error' && <p className="form-error">We couldn’t save that just yet. Please try again.</p>}
      <button className="button button-primary form-submit" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending...' : compact ? 'Book My Demo' : 'Get My Custom Revenue Plan'} <ArrowRight size={17} /></button>
      <p className="form-note"><LockKeyhole size={13} /> Your information stays private. No pressure, ever.</p>
    </form>
  );
}

function App() {
  const [mobileNav, setMobileNav] = useState(false);
  const [leads, setLeads] = useState(90);
  const [treatment, setTreatment] = useState(650);
  const [database, setDatabase] = useState(1200);

  const revenue = useMemo(() => {
    const lost = Math.round(leads * treatment * 0.18);
    const recoverable = Math.round(database * treatment * 0.045);
    return { lost, recoverable, bookings: Math.round(leads * 0.18 + database * 0.045) };
  }, [leads, treatment, database]);

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="site-header"><div className="container nav-inner">
        <a href="#top" aria-label="MabFlow"><img src="/images/Main-logo.jpeg" alt="MabFlow" className="site-logo" /></a>
        <nav className={mobileNav ? 'nav-links nav-open' : 'nav-links'}><a href="#system" onClick={() => setMobileNav(false)}>The System</a><a href="#calculator" onClick={() => setMobileNav(false)}>Revenue Calculator</a><a href="#process" onClick={() => setMobileNav(false)}>How It Works</a><a href="#book" onClick={() => setMobileNav(false)}>Contact</a></nav>
        <a href="#book" className="button button-primary nav-cta">Book Your Demo <ArrowRight size={16} /></a>
        <button className="mobile-toggle" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation">{mobileNav ? <X /> : <Menu />}</button>
      </div></header>

      <main id="top">
        <section className="hero container"><div className="hero-copy"><div className="eyebrow"><span className="pulse-dot" /> The revenue engine for modern med spas</div><h1>Turn Med Spa Leads Into <em>Booked Consultations.</em></h1><p className="hero-sub">We build done-for-you automated booking and database reactivation engines that convert inbound inquiries in under 60 seconds and wake up cold leads.</p><div className="hero-actions"><a href="#system" className="button button-primary">See The Live System <Play size={16} fill="currentColor" /></a><a href="#calculator" className="text-button">Calculate Unclaimed Revenue <ArrowRight size={16} /></a></div><div className="trust-row"><div className="avatar-stack"><span>AM</span><span>JL</span><span>SK</span><span>+</span></div><p><strong>Built for busy operators</strong><br />who want revenue, not another dashboard</p></div></div>
          <div className="hero-visual"><div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" /><FlowSimulator /></div>
        </section>

        <section className="proof-bar"><div className="container proof-inner"><span>One system. Three revenue levers.</span><div><span><Check size={15} /> More booked consults</span><span><Check size={15} /> Fewer no-shows</span><span><Check size={15} /> Reactivated patients</span></div></div></section>

        <section className="section container" id="system"><div className="section-heading"><div><span className="eyebrow">The MabFlow architecture</span><h2>Everything your front desk <em>shouldn’t have to chase.</em></h2></div><p>We build the invisible operating layer that keeps your pipeline moving — so your team can stay focused on exceptional patient care.</p></div><div className="pillar-grid">{pillars.map((pillar) => { const Icon = pillar.icon; return <article className="pillar-card" key={pillar.title}><div className="pillar-icon"><Icon size={22} /></div><span className="card-eyebrow">{pillar.eyebrow}</span><h3>{pillar.title}</h3><p>{pillar.copy}</p><div className="pillar-stat"><strong>{pillar.stat}</strong><span>{pillar.statLabel}</span></div></article>; })}</div></section>

        <section className="calculator-section" id="calculator"><div className="container calculator-layout"><div className="calculator-copy"><span className="eyebrow">Revenue recovery calculator</span><h2>What is your follow-up <em>really costing you?</em></h2><p>Move the sliders to see the revenue currently sitting in your pipeline — and inside your past patient list.</p><div className="calculator-quote"><div className="quote-mark">“</div><p>Most med spas don’t have a lead problem. They have a speed-to-lead and follow-up problem.</p><span>— The MabFlow team</span></div></div><div className="calculator-card"><div className="range-control"><div className="range-label"><span>Monthly inbound patient leads</span><strong>{leads}</strong></div><input type="range" min="20" max="300" step="10" value={leads} onChange={(event) => setLeads(Number(event.target.value))} /><div className="range-hints"><span>20</span><span>300</span></div></div><div className="range-control"><div className="range-label"><span>Average treatment value</span><strong>{formatCurrency(treatment)}</strong></div><input type="range" min="200" max="1500" step="50" value={treatment} onChange={(event) => setTreatment(Number(event.target.value))} /><div className="range-hints"><span>$200</span><span>$1,500</span></div></div><div className="range-control"><div className="range-label"><span>Dormant patient database</span><strong>{database.toLocaleString()} leads</strong></div><input type="range" min="100" max="5000" step="100" value={database} onChange={(event) => setDatabase(Number(event.target.value))} /><div className="range-hints"><span>100</span><span>5,000</span></div></div><div className="revenue-result"><div className="result-top"><span>Recoverable revenue opportunity</span><BarChart3 size={18} /></div><strong>{formatCurrency(revenue.lost + revenue.recoverable)}</strong><div className="result-grid"><div><span>Lost from slow follow-up</span><b>{formatCurrency(revenue.lost)}</b></div><div><span>From dormant database</span><b>{formatCurrency(revenue.recoverable)}</b></div><div><span>Est. new bookings</span><b>{revenue.bookings}</b></div></div></div><a href="#plan" className="button button-primary calculator-cta">Unlock My Revenue Plan <ArrowRight size={16} /></a></div></div></section>

        <section className="section process-section container" id="process"><div className="section-heading centered"><span className="eyebrow">From first call to full flow</span><h2>Four steps to <em>hands-off growth.</em></h2><p>Simple, collaborative, and built around how your med spa actually operates today.</p></div><div className="process-grid">{['15-Minute Operational Audit', 'Custom System Build & Workflow Setup', 'Go-Live & Staff Training', 'Hands-Off Revenue Flow & Reporting'].map((title, index) => <div className="process-step" key={title}><div className="process-number">0{index + 1}</div><div><h3>{title}</h3><p>{['We map every point where a qualified inquiry can be lost.', 'Your booking and reactivation flows are tailored to your offers.', 'Your team gets a clear handoff and knows exactly what to expect.', 'We watch the numbers so your system keeps compounding.'][index]}</p></div>{index < 3 && <ChevronRight className="process-arrow" size={20} />}</div>)}</div></section>

        <section className="plan-section" id="plan"><div className="container plan-layout"><div className="plan-copy"><span className="eyebrow">Your custom revenue recovery plan</span><h2>See what your med spa is <em>leaving on the table.</em></h2><p>Get a clear, no-fluff view of the opportunities inside your inbound leads and existing database.</p><div className="plan-points"><span><Check size={16} /> A tailored opportunity snapshot</span><span><Check size={16} /> The fastest path to more bookings</span><span><Check size={16} /> No pressure, no generic pitch</span></div></div><div className="plan-form-wrap"><div className="form-heading"><span>01 / Start here</span><h3>Get your custom revenue recovery plan</h3><p>Tell us a little about your practice.</p></div><LeadForm source="revenue_plan" /></div></div></section>

        <section className="final-cta container" id="book"><div className="final-glow" /><div className="final-content"><span className="eyebrow">Your next best month starts here</span><h2>Stop letting qualified patient leads <em>fall through the cracks.</em></h2><p>Book a focused 15-minute conversation. We’ll show you exactly where the revenue is hiding.</p><LeadForm source="demo_booking" compact /><div className="contact-line"><Mail size={15} /> ahmer@mabflowai.com <span /> <Phone size={15} /> Private, personal, practical.</div></div></section>
      </main>
      <footer className="site-footer">
  <div className="container footer-inner">
    <a href="#top" className="site-footer-logo" aria-label="MabFlow AI home">
      <img
        src="/images/Main-logo.jpeg"
        alt="MabFlow AI"
      />
    </a>

    <span>
      © {new Date().getFullYear()} MabFlow AI. Built for better patient journeys.
    </span>

    <div className="footer-links">
      <a href="#top">Privacy policy</a>
      <a href="mailto:ahmer@mabflowai.com">Contact</a>
      <a href="#top" aria-label="Instagram">
        <Instagram size={17} />
      </a>
      <a href="#top" aria-label="LinkedIn">
        <Linkedin size={17} />
      </a>
      <a href="#top" aria-label="Facebook">
        <Facebook size={17} />
      </a>
    </div>
  </div>
</footer>
          </div>
  );
}

export default App;
