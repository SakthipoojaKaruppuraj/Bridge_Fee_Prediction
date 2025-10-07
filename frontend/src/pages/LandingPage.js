import React, { useState } from 'react';
import { AppProvider, useApp } from '../contexts/AppContext';
import PredictionForm from '../components/PredictionForm';
import PredictionResults from '../components/PredictionResults';

const LandingPage = () => {
  const PredictSection = () => {
    const { predictions } = useApp();
    return (
      <section id="predict" className="relative mt-24 animate-fade-slide">
        <div className="max-w-3xl mx-auto">
          <PredictionForm />
          <div className="mt-8">
            <PredictionResults
              predictions={predictions}
              bestBridge={predictions[0]?.bridge}
              bestFee={predictions[0]?.predicted_total_fee_usd}
            />
          </div>
        </div>
      </section>
    );
  };

  // Inline neon logo
  const Logo = () => (
    <div className="relative w-9 h-9">
      <svg viewBox="0 0 64 64" className="w-9 h-9">
        <defs>
          <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00C2FF"/>
            <stop offset="100%" stopColor="#8B5CF6"/>
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="28" fill="none" stroke="url(#g)" strokeWidth="4" opacity="0.9"/>
        <path d="M20 20 L44 44 M44 20 L20 44" stroke="url(#g)" strokeWidth="5" strokeLinecap="round"/>
      </svg>
      <span className="absolute -bottom-1 -right-1 w-2 h-2 rounded-full bg-neon-blue animate-pulse"></span>
    </div>
  );

  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen relative overflow-hidden parallax-bg">
      {/* Background lighting */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-neon-blue/10 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-neon-violet/15 rounded-full blur-3xl animate-float" />
      </div>

      {/* Decorative blobs */}
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />

      <div className="relative z-10 container mx-auto px-6 py-20">
        <header className="animate-fade-slide">
          <div className="flex items-center justify-between">
            <a href="#top" className="flex items-center gap-3">
              <Logo />
              <span className="text-white font-semibold text-xl tracking-wide">Link-X</span>
            </a>
            <nav className="hidden md:flex items-center gap-6 text-sm">
              <a href="#preview" className="text-white/80 hover:text-white transition-colors relative">Preview</a>
              <a href="#features" className="text-white/80 hover:text-white transition-colors relative">Features</a>
              <a href="#how" className="text-white/80 hover:text-white transition-colors relative">How it works</a>
              <a href="#contact" className="text-white/80 hover:text-white transition-colors relative">Contact</a>
            </nav>
            <div className="flex items-center gap-3">
              <a href="#predict" className="btn-primary hidden md:inline-flex">Launch App</a>
              <button onClick={() => setOpen(!open)} className="md:hidden btn-secondary px-3 py-2">Menu</button>
            </div>
          </div>
          {open && (
            <div className="md:hidden mt-4 glass-panel p-3 animate-fade-slide">
              <div className="grid gap-2 text-sm">
                <a href="#preview" onClick={() => setOpen(false)} className="text-white/90 px-3 py-2 rounded-xl hover:bg-white/10">Preview</a>
                <a href="#features" onClick={() => setOpen(false)} className="text-white/90 px-3 py-2 rounded-xl hover:bg-white/10">Features</a>
                <a href="#how" onClick={() => setOpen(false)} className="text-white/90 px-3 py-2 rounded-xl hover:bg-white/10">How it works</a>
                <a href="#contact" onClick={() => setOpen(false)} className="text-white/90 px-3 py-2 rounded-xl hover:bg-white/10">Contact</a>
                <a href="#predict" onClick={() => setOpen(false)} className="btn-primary w-full mt-2 text-center">Launch App</a>
              </div>
            </div>
          )}
        </header>

        <main id="preview" className="mt-20 grid md:grid-cols-2 gap-10 items-center animate-fade-slide">
          <div className="text-white">
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight text-gradient">
              Bridge fee predictor
            </h1>
            <p className="mt-6 text-lg md:text-xl text-white/90 max-w-xl">
              Find the most cost‑effective route for your cross‑chain transactions with AI‑powered predictions.
            </p>
            <div className="mt-10 flex items-center gap-4">
              <a href="#predict" className="btn-primary">Get Started</a>
              <a
                href="#features"
                className="btn-secondary"
              >
                Learn More
              </a>
            </div>
          </div>

          <div className="mx-auto w-full max-w-md">
            {/* Glassy card */}
            <div className="glass-card shadow-strong">
              <div className="text-white/90">Quick Preview</div>
              {/* Route chips */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-white/10 border border-white/15 text-white/90 text-xs">Ethereum</span>
                <span className="text-white/60">→</span>
                <span className="px-3 py-1 rounded-xl bg-white/10 border border-white/15 text-white/90 text-xs">Polygon</span>
                <span className="ml-2 px-3 py-1 rounded-xl bg-white/10 border border-white/15 text-white/80 text-xs">USDC</span>
              </div>

              {/* Divider */}
              <div className="mt-4 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

              {/* Mini comparison bars */}
              <div className="mt-4 space-y-3">
                {[
                  { name: 'Bridge A', fee: 2.14, width: 'w-9/12', accent: 'from-neon-blue to-neon-violet' },
                  { name: 'Bridge B', fee: 2.47, width: 'w-8/12', accent: 'from-neon-violet to-neon-blue' },
                  { name: 'Bridge C', fee: 3.02, width: 'w-6/12', accent: 'from-white/40 to-white/10' },
                ].map((b) => (
                  <div key={b.name} className="">
                    <div className="flex items-center justify-between text-xs text-white/70">
                      <span>{b.name}</span>
                      <span>${b.fee.toFixed(2)}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-white/5 border border-white/10 overflow-hidden">
                      <div className={`h-full ${b.width} bg-gradient-to-r ${b.accent}`} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Savings highlight */}
              <div className="mt-5 flex items-center justify-between">
                <div className="text-sm text-white/80">Best: <span className="font-semibold text-white">Bridge A</span></div>
                <div className="px-3 py-1 rounded-xl border border-white/15 bg-white/10 text-xs text-white/90">Save up to $0.88</div>
              </div>
            </div>
          </div>
        </main>

        <section id="features" className="relative mt-24 animate-fade-slide">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                img: 'https://images.unsplash.com/photo-1639322537504-6427a16b0a28?q=80&w=1200&auto=format&fit=crop',
                title: 'Multi‑Chain Support',
                text: 'Compare routes across major chains and bridges with one click.'
              },
              {
                img: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=1200&auto=format&fit=crop',
                title: 'AI‑Powered Insights',
                text: 'Smart predictions learned from historical fee and route data.'
              },
              {
                img: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?q=80&w=1200&auto=format&fit=crop',
                title: 'Cost Optimization',
                text: 'Instantly identify the cheapest bridge to maximize savings.'
              },
            ].map((f) => (
              <article key={f.title} className="group relative">
                <div className="absolute -inset-px rounded-3xl bg-gradient-to-r from-neon-blue/40 to-neon-violet/40 opacity-0 group-hover:opacity-100 blur-md transition" />
                <div className="glass-card relative p-0 overflow-hidden">
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <img src={f.img} alt={f.title} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition duration-300" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
                  </div>
                  <div className="p-5">
                    <h3 className="font-semibold text-lg text-white">{f.title}</h3>
                    <p className="mt-2 text-white/80 text-sm">{f.text}</p>
                    <div className="mt-4 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                    <div className="mt-3 text-xs text-white/60 group-hover:text-white/80 transition">Learn more →</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="relative mt-16 animate-fade-slide">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                step: '1',
                img: 'https://images.unsplash.com/photo-1516245834210-c4c142787335?q=80&w=1200&auto=format&fit=crop',
                title: 'Choose Route',
                text: 'Pick source chain, destination chain, and token in seconds.'
              },
              {
                step: '2',
                img: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1200&auto=format&fit=crop',
                title: 'Compare Bridges',
                text: 'View predicted total fees across multiple bridges instantly.'
              },
              {
                step: '3',
                img: 'https://images.unsplash.com/photo-1504805572947-34fad45aed93?q=80&w=1200&auto=format&fit=crop',
                title: 'Pick Cheapest',
                text: 'Select the most cost‑effective route and save more.'
              },
            ].map((s) => (
              <article key={s.step} className="group relative">
                <div className="absolute -inset-px rounded-3xl bg-gradient-to-r from-neon-blue/40 to-neon-violet/40 opacity-0 group-hover:opacity-100 blur-md transition" />
                <div className="glass-card relative p-0 overflow-hidden">
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <img src={s.img} alt={s.title} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition duration-300" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
                    <div className="absolute top-3 left-3 px-3 py-1 rounded-xl bg-white/10 border border-white/15 text-xs text-white/90">Step {s.step}</div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-semibold text-lg text-white">{s.title}</h3>
                    <p className="mt-2 text-white/80 text-sm">{s.text}</p>
                    <div className="mt-4 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                    <div className="mt-3 text-xs text-white/60 group-hover:text-white/80 transition">Next step →</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section id="contact" className="mt-16 text-center animate-fade-slide">
          <div className="inline-flex items-center gap-3 rounded-2xl px-6 py-4 bg-white/5 border border-white/10 backdrop-blur-xl text-white">
            <span className="font-semibold">Ready to compare bridge fees?</span>
            <a href="#predict" className="btn-primary">Start Predicting</a>
          </div>
          <p className="mt-4 text-white/70 text-sm">Questions? Email contact@linkx.app</p>
        </section>

        {/* Predict Section (Unified) */}
        <AppProvider>
          <PredictSection />
        </AppProvider>
      </div>
    </div>
  );
};

export default LandingPage;


