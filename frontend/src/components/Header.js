import React from 'react';
import { Link, Network, Zap } from 'lucide-react';

const Header = () => {
  return (
    <header className="sticky top-0 z-40 animate-fade-slide">
      <div className="backdrop-blur-2xl bg-white/5 border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-white/10 p-2 rounded-xl border border-white/15 shadow-inner-glow">
                <Link className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white drop-shadow">Link-X</h1>
                <p className="text-white/70 text-xs">Bridge fee predictor</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 bg-white/10 px-3 py-1.5 rounded-xl border border-white/15 text-white hover:shadow-neon-blue transition-shadow">
                <Network className="w-4 h-4 text-neon-blue" />
                <span className="text-xs">Multi-Chain</span>
              </div>
              <div className="flex items-center space-x-2 bg-white/10 px-3 py-1.5 rounded-xl border border-white/15 text-white hover:shadow-neon-violet transition-shadow">
                <Zap className="w-4 h-4 text-neon-violet" />
                <span className="text-xs">AI-Powered</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

