import React from 'react';
import { Github, ExternalLink, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="mt-16 animate-fade-slide">
      <div className="container mx-auto px-4 py-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 text-white shadow-strong">
        <div className="grid grid-cols-1 gap-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-gradient">Link-X</h3>
            <p className="text-white/80 text-sm mb-4">
              AI-powered tool for comparing blockchain bridge fees across different networks. 
              Make informed decisions about your cross-chain transactions.
            </p>
            <div className="flex items-center space-x-2 text-sm text-white/60">
              <Heart className="w-4 h-4 text-red-500 animate-glow" />
              <span>Blockchain Bridgeless predictor</span>
            </div>
          </div>

          

          
        </div>

        <div className="border-t border-white/10 mt-8 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-white/60">
              © 2024 Bridge Fee Predictor. All rights reserved.
            </p>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <span className="text-sm text-white/60">Powered by AI</span>
              <div className="w-2 h-2 bg-neon-blue rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

