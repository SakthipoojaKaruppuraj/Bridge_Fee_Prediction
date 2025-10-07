import React from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import LandingPage from './pages/LandingPage';
import Header from './components/Header';
import PredictionForm from './components/PredictionForm';
import PredictionResults from './components/PredictionResults';
// Removed StatusCard for cleaner UI
import Footer from './components/Footer';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorAlert from './components/ErrorAlert';

const AppContent = () => {
  const { 
    loading, 
    error, 
    health, 
    modelInfo, 
    predictions, 
    clearError
  } = useApp();

  // Debug logging (only in development)
  if (process.env.NODE_ENV === 'development') {
    console.log('App state:', { loading, error, predictions: predictions?.length || 0, health, modelInfo });
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Loading State */}
        {loading && !predictions.length && (
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner size="large" text="Loading application..." />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mb-6">
            <ErrorAlert error={error} onClose={clearError} />
          </div>
        )}

        {/* Main Content - always render to avoid flicker */}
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

        {/* Predict Page Intro Features */}
        {!error && predictions.length === 0 && (
          <section className="py-8 animate-fade-slide" aria-live="polite">
            <div className="max-w-6xl mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    img: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop',
                    title: 'Multi‑chain comparison',
                    text: 'Compare bridges across Ethereum, Polygon, Arbitrum, and more.'
                  },
                  {
                    img: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1200&auto=format&fit=crop',
                    title: 'AI‑powered prediction',
                    text: 'Accurate fee estimates trained on historical cross‑chain data.'
                  },
                  {
                    img: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?q=80&w=1200&auto=format&fit=crop',
                    title: 'Real‑time cost analysis',
                    text: 'View costs side‑by‑side to understand trade‑offs instantly.'
                  },
                  {
                    img: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=1200&auto=format&fit=crop',
                    title: 'Best route recommendations',
                    text: 'Let Link‑X surface the cheapest and most reliable option.'
                  },
                  {
                    img: 'https://images.unsplash.com/photo-1518432031352-d6fc5c10da5a?q=80&w=1200&auto=format&fit=crop',
                    title: 'Historical data insights',
                    text: 'Understand trends over time to plan your bridge strategy.'
                  },
                ].map((f) => (
                  <article key={f.title} className="group relative">
                    <div className="absolute -inset-px rounded-3xl bg-gradient-to-r from-neon-blue/40 to-neon-violet/40 opacity-0 group-hover:opacity-100 blur-md transition" />
                    <div className="glass-card relative p-0 overflow-hidden">
                      <div className="relative aspect-[16/9] overflow-hidden">
                        <img src={f.img} alt={f.title} className="w-full h-full object-cover opacity-95 group-hover:opacity-100 transition duration-300" onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=1200&auto=format&fit=crop'; }} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent pointer-events-none" />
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
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

const App = () => {
  // Single-page app: render unified landing + predict
  return <LandingPage />;
};

export default App;

