import React, { useState, useEffect } from 'react';
import { ArrowRight, Search, TrendingUp } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import LoadingSpinner from './LoadingSpinner';
import ErrorAlert from './ErrorAlert';

const PredictionForm = () => {
  const { 
    modelInfo, 
    loading, 
    error, 
    clearError, 
    loadAvailableBridges, 
    compareBridges,
    availableBridges,
    clearPredictions 
  } = useApp();

  const [formData, setFormData] = useState({
    sourceChain: '',
    destinationChain: '',
    token: '',
    bridges: [],
  });

  const [selectedBridges, setSelectedBridges] = useState([]);
  const [showBridges, setShowBridges] = useState(false);
  const [autoCompare, setAutoCompare] = useState(false);

  // Preselect defaults once model info is available (if nothing chosen yet)
  useEffect(() => {
    if (!modelInfo) return;

    setFormData(prev => {
      const next = { ...prev };
      if (!next.sourceChain && Array.isArray(modelInfo.available_chains) && modelInfo.available_chains.length > 0) {
        next.sourceChain = modelInfo.available_chains[0];
      }
      if (!next.destinationChain && Array.isArray(modelInfo.available_chains) && modelInfo.available_chains.length > 1) {
        // If there are at least 2, pick the second to avoid same-chain routes by default
        next.destinationChain = modelInfo.available_chains[1];
      }
      if (!next.token && Array.isArray(modelInfo.available_tokens) && modelInfo.available_tokens.length > 0) {
        next.token = modelInfo.available_tokens[0];
      }
      return next;
    });
  }, [modelInfo]);

  // Load available bridges when route is complete
  useEffect(() => {
    if (formData.sourceChain && formData.destinationChain && formData.token) {
      // Only load bridges if we don't already have them for this route
      const currentRoute = `${formData.sourceChain}-${formData.destinationChain}-${formData.token}`;
      const lastLoadedRoute = localStorage.getItem('lastLoadedRoute');
      
      if (currentRoute !== lastLoadedRoute) {
        loadAvailableBridges(formData.sourceChain, formData.destinationChain, formData.token);
        localStorage.setItem('lastLoadedRoute', currentRoute);
      }
      setShowBridges(true);
    } else {
      setShowBridges(false);
    }
  }, [formData.sourceChain, formData.destinationChain, formData.token, loadAvailableBridges]);

  const handleInputChange = (field, value) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value,
      };
      
      // Clear bridges when route changes
      if (field !== 'bridges') {
        setSelectedBridges([]);
        setShowBridges(false);
        // Clear any existing predictions when route selection changes
        clearPredictions();
      }
      
      return newData;
    });
  };

  const handleBridgeToggle = (bridge) => {
    setSelectedBridges(prev => 
      prev.includes(bridge) 
        ? prev.filter(b => b !== bridge)
        : [...prev, bridge]
    );
  };

  const handleSubmit = async (e) => {
    console.log('Form submitted!', e);
    e.preventDefault();
    e.stopPropagation();
    clearError();

    console.log('Form data:', formData);
    console.log('Selected bridges:', selectedBridges);

    // Validate form data
    if (!formData.sourceChain || !formData.destinationChain || !formData.token) {
      console.log('Form validation failed - missing required fields');
      return;
    }

    // Validate that values are not empty strings
    if (formData.sourceChain.trim() === '' || formData.destinationChain.trim() === '' || formData.token.trim() === '') {
      console.log('Form validation failed - empty string values');
      return;
    }

    try {
      const compareData = {
        source_chain: formData.sourceChain.trim(),
        destination_chain: formData.destinationChain.trim(),
        token: formData.token.trim(),
        bridges: selectedBridges.length > 0 ? selectedBridges : undefined,
      };

      console.log('Calling compareBridges with:', compareData);
      console.log('Form data validation:', {
        sourceChain: formData.sourceChain,
        destinationChain: formData.destinationChain,
        token: formData.token,
        selectedBridges: selectedBridges
      });
      await compareBridges(compareData);
      console.log('compareBridges completed successfully');
    } catch (error) {
      console.error('Prediction failed:', error);
    }
  };

  const isFormValid = formData.sourceChain && formData.destinationChain && formData.token;

  // Auto-trigger comparison after all dropdowns are selected with debounce (opt-in)
  useEffect(() => {
    if (!autoCompare) return;
    if (!modelInfo || !isFormValid) return;

    const debounceMs = 500;
    const timer = setTimeout(() => {
      const compareData = {
        source_chain: formData.sourceChain.trim(),
        destination_chain: formData.destinationChain.trim(),
        token: formData.token.trim(),
        bridges: selectedBridges.length > 0 ? selectedBridges : undefined,
      };
      compareBridges(compareData).catch(() => {/* error handled in context */});
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [autoCompare, modelInfo, isFormValid, formData.sourceChain, formData.destinationChain, formData.token, selectedBridges, compareBridges]);

  return (
    <div className="glass-card text-white animate-fade-slide">
      <div className="flex items-center space-x-2 mb-6">
        <TrendingUp className="w-6 h-6 text-neon-blue drop-shadow-neon" />
        <h2 className="text-xl font-semibold text-white">Bridge Fee Prediction</h2>
      </div>

      <ErrorAlert error={error} onClose={clearError} />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-white/90 mb-2">
              Source Chain
            </label>
            <select
              value={formData.sourceChain}
              onChange={(e) => handleInputChange('sourceChain', e.target.value)}
              className="select-field"
              required
            >
              <option value="">Select source chain</option>
              {modelInfo?.available_chains?.map(chain => (
                <option key={chain} value={chain}>{chain}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/90 mb-2">
              Destination Chain
            </label>
            <select
              value={formData.destinationChain}
              onChange={(e) => handleInputChange('destinationChain', e.target.value)}
              className="select-field"
              required
            >
              <option value="">Select destination chain</option>
              {modelInfo?.available_chains?.map(chain => (
                <option key={chain} value={chain}>{chain}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/90 mb-2">
              Token
            </label>
            <select
              value={formData.token}
              onChange={(e) => handleInputChange('token', e.target.value)}
              className="select-field"
              required
            >
              <option value="">Select token</option>
              {modelInfo?.available_tokens?.map(token => (
                <option key={token} value={token}>{token}</option>
              ))}
            </select>
          </div>
        </div>

        {showBridges && availableBridges.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-white/90 mb-2">
              Select Bridges to Compare (Optional)
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-32 overflow-y-auto border border-white/10 rounded-xl p-3 bg-white/5">
              {availableBridges.map(bridge => (
                <label key={bridge} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedBridges.includes(bridge)}
                    onChange={() => handleBridgeToggle(bridge)}
                    className="rounded border-white/30 text-neon-blue focus:ring-neon-blue/60"
                  />
                  <span className="text-sm text-white/90">{bridge}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-white/70 mt-1">
              Leave empty to compare all available bridges
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={!isFormValid || loading}
          className="w-full btn-primary disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {loading ? (
            <LoadingSpinner size="small" text="Predicting..." />
          ) : (
            <>
              <Search className="w-5 h-5" />
              <span>Compare Bridge Fees</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </form>

      {/* Advanced options */}
      <div className="mt-4 flex items-center space-x-2">
        <input
          id="autoCompare"
          type="checkbox"
          checked={autoCompare}
          onChange={(e) => setAutoCompare(e.target.checked)}
          className="rounded border-white/30 text-neon-blue focus:ring-neon-blue/60"
        />
        <label htmlFor="autoCompare" className="text-sm text-white/80">Auto compare after selecting all fields</label>
      </div>
    </div>
  );
};

export default PredictionForm;

