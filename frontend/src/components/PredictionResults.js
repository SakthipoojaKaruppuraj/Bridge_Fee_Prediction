import React from 'react';
import { DollarSign, TrendingDown, Award } from 'lucide-react';

const PredictionResults = ({ predictions, bestBridge, bestFee }) => {
  // Debug logging
  console.log('PredictionResults received:', { predictions, bestBridge, bestFee });
  
  // Use actual predictions or show empty state
  const displayPredictions = predictions && predictions.length > 0 ? predictions.filter(pred => 
    pred && 
    pred.bridge && 
    typeof pred.predicted_total_fee_usd === 'number' && 
    !isNaN(pred.predicted_total_fee_usd) && 
    isFinite(pred.predicted_total_fee_usd)
  ) : [];
  
  if (!displayPredictions || displayPredictions.length === 0) {
    console.log('No predictions to display');
    return (
      <div className="glass-card text-white animate-fade-slide">
        <p className="text-white/70 text-center">No predictions available</p>
      </div>
    );
  }

  const formatCurrency = (amount) => {
    // Handle NaN, null, undefined, or invalid numbers
    if (amount === null || amount === undefined || isNaN(amount) || !isFinite(amount)) {
      return '$0.00';
    }
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    }).format(amount);
  };

  const getRankColor = (index) => {
    if (index === 0) return 'border-neon-blue/40 shadow-neon-blue';
    if (index === 1) return 'border-neon-violet/40';
    if (index === 2) return 'border-white/20';
    return 'border-white/10';
  };

  const getRankIcon = (index) => {
    if (index === 0) return <Award className="w-5 h-5 text-neon-blue" />;
    if (index === 1) return <TrendingDown className="w-5 h-5 text-neon-violet" />;
    if (index === 2) return <TrendingDown className="w-5 h-5 text-white/70" />;
    return <DollarSign className="w-5 h-5 text-white/60" />;
  };

  return (
    <div className="glass-card text-white animate-fade-slide">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <TrendingDown className="w-6 h-6 text-neon-blue drop-shadow-neon" />
          <h2 className="text-xl font-semibold text-white">Prediction Results</h2>
        </div>
        <div className="text-sm text-white/80">
          {displayPredictions.length} bridge{displayPredictions.length !== 1 ? 's' : ''} compared
        </div>
      </div>


      {/* Best Option Highlight */}
      <div className="glass-panel p-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gradient">Best Option</h3>
            <p className="text-white/90">{bestBridge}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-white">{formatCurrency(bestFee)}</p>
            <p className="text-sm text-white/80">Total Fee</p>
          </div>
        </div>
      </div>

      {/* Results List */}
      <div className="space-y-3">
        {displayPredictions.map((prediction, index) => (
          <div
            key={prediction.bridge}
            className={`glass-panel p-4 transition-all hover:shadow-neon ${getRankColor(index)}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  {getRankIcon(index)}
                  <span className="font-medium text-white">
                    #{index + 1}
                  </span>
                </div>
                <div>
                  <h4 className="font-medium text-white">{prediction.bridge}</h4>
                  {prediction.confidence && (
                    <p className="text-sm text-white/80">
                      Confidence: {(prediction.confidence * 100).toFixed(1)}%
                    </p>
                  )}
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-lg font-semibold text-white">
                  {formatCurrency(prediction.predicted_total_fee_usd)}
                </p>
                <p className="text-sm text-white/80">USD</p>
              </div>
            </div>

            {/* Savings indicator for non-best options */}
            {index > 0 && bestFee && (
              <div className="mt-2 pt-2 border-t border-white/10">
                <p className="text-sm text-white/80">
                  <span className="font-medium">
                    +{formatCurrency(prediction.predicted_total_fee_usd - bestFee)}
                  </span>
                  {' '}more expensive than best option
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-4 text-center">
          <p className="text-2xl font-bold text-white">{formatCurrency(bestFee)}</p>
          <p className="text-sm text-white/80">Lowest Fee</p>
        </div>
        <div className="glass-panel p-4 text-center">
          <p className="text-2xl font-bold text-white">
            {formatCurrency(displayPredictions[displayPredictions.length - 1]?.predicted_total_fee_usd || 0)}
          </p>
          <p className="text-sm text-white/80">Highest Fee</p>
        </div>
        <div className="glass-panel p-4 text-center">
          <p className="text-2xl font-bold text-white">
            {formatCurrency(
              (displayPredictions[displayPredictions.length - 1]?.predicted_total_fee_usd || 0) - (bestFee || 0)
            )}
          </p>
          <p className="text-sm text-white/80">Max Savings</p>
        </div>
      </div>
    </div>
  );
};

export default PredictionResults;

