import React, { useState, useEffect } from 'react';
import './DerivativeForm.css';

const DerivativeForm = ({ markets, onCreate, loading, userCollateral }) => {
  const [formData, setFormData] = useState({
    marketId: '',
    notional: '',
    duration: '30',
    side: 'long'
  });
  
  const [selectedMarket, setSelectedMarket] = useState(null);
  const [requiredCollateral, setRequiredCollateral] = useState(0);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate required collateral (20% of notional)
  useEffect(() => {
    if (formData.notional && !isNaN(formData.notional)) {
      const notional = parseFloat(formData.notional);
      const collateral = notional * 0.2; // 20% collateral requirement
      setRequiredCollateral(collateral);
    } else {
      setRequiredCollateral(0);
    }
  }, [formData.notional]);

  // Update selected market when marketId changes
  useEffect(() => {
    if (formData.marketId) {
      const market = markets.find(m => m.id === formData.marketId);
      setSelectedMarket(market);
    } else {
      setSelectedMarket(null);
    }
  }, [formData.marketId, markets]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear specific error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.marketId) {
      newErrors.marketId = 'Please select a market';
    }
    
    if (!formData.notional || isNaN(formData.notional) || parseFloat(formData.notional) <= 0) {
      newErrors.notional = 'Please enter a valid notional amount';
    } else if (parseFloat(formData.notional) < 0.01) {
      newErrors.notional = 'Minimum notional is 0.01 ETH';
    } else if (parseFloat(formData.notional) > 10000) {
      newErrors.notional = 'Maximum notional is 10,000 ETH';
    }
    
    if (!formData.duration || isNaN(formData.duration) || parseInt(formData.duration) <= 0) {
      newErrors.duration = 'Please enter a valid duration';
    } else if (parseInt(formData.duration) < 1) {
      newErrors.duration = 'Minimum duration is 1 day';
    } else if (parseInt(formData.duration) > 365) {
      newErrors.duration = 'Maximum duration is 365 days';
    }
    
    // Check collateral requirement
    if (requiredCollateral > parseFloat(userCollateral)) {
      newErrors.collateral = `Insufficient collateral. Required: ${requiredCollateral.toFixed(4)} ETH, Available: ${userCollateral} ETH`;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await onCreate(
        formData.marketId,
        parseFloat(formData.notional),
        parseInt(formData.duration),
        formData.side
      );
      
      // Reset form on success
      setFormData({
        marketId: '',
        notional: '',
        duration: '30',
        side: 'long'
      });
      
      alert('✅ Derivative created successfully!');
      
    } catch (error) {
      console.error('Error creating derivative:', error);
      alert(`❌ Error creating derivative: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatProbability = (prob) => {
    return `${(prob * 100).toFixed(1)}%`;
  };

  const calculateMaxPnL = () => {
    if (!selectedMarket || !formData.notional || isNaN(formData.notional)) {
      return { maxProfit: 0, maxLoss: 0 };
    }
    
    const notional = parseFloat(formData.notional);
    const currentProb = selectedMarket.yesPrice;
    
    let maxProfit, maxLoss;
    
    if (formData.side === 'long') {
      // Long position: max profit when prob goes to 100%, max loss when goes to 0%
      maxProfit = notional * (1 - currentProb);
      maxLoss = notional * currentProb;
    } else {
      // Short position: max profit when prob goes to 0%, max loss when goes to 100%
      maxProfit = notional * currentProb;
      maxLoss = notional * (1 - currentProb);
    }
    
    return { maxProfit, maxLoss };
  };

  const { maxProfit, maxLoss } = calculateMaxPnL();

  return (
    <div className="derivative-form">
      <div className="form-header">
        <h2>➕ Create Probability Derivative</h2>
        <p>Create a new derivative position on prediction market outcomes</p>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="create-form">
          {/* Market Selection */}
          <div className="form-group">
            <label htmlFor="marketId">📊 Select Market</label>
            <select
              id="marketId"
              name="marketId"
              value={formData.marketId}
              onChange={handleInputChange}
              className={errors.marketId ? 'error' : ''}
            >
              <option value="">Choose a prediction market...</option>
              {markets.map((market) => (
                <option key={market.id} value={market.id}>
                  {market.title}
                </option>
              ))}
            </select>
            {errors.marketId && <span className="error-text">{errors.marketId}</span>}
          </div>

          {/* Market Info Display */}
          {selectedMarket && (
            <div className="market-info-display">
              <h4>📈 Current Market Data</h4>
              <div className="market-stats">
                <div className="stat">
                  <span className="label">YES Probability:</span>
                  <span className="value yes">{formatProbability(selectedMarket.yesPrice)}</span>
                </div>
                <div className="stat">
                  <span className="label">NO Probability:</span>
                  <span className="value no">{formatProbability(selectedMarket.noPrice)}</span>
                </div>
                <div className="stat">
                  <span className="label">Expires:</span>
                  <span className="value">{selectedMarket.endTime.toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Notional Amount */}
          <div className="form-group">
            <label htmlFor="notional">💰 Notional Amount (ETH)</label>
            <input
              type="number"
              id="notional"
              name="notional"
              value={formData.notional}
              onChange={handleInputChange}
              step="0.01"
              min="0.01"
              max="10000"
              placeholder="Enter amount in ETH"
              className={errors.notional ? 'error' : ''}
            />
            {errors.notional && <span className="error-text">{errors.notional}</span>}
          </div>

          {/* Duration */}
          <div className="form-group">
            <label htmlFor="duration">⏰ Duration (Days)</label>
            <input
              type="number"
              id="duration"
              name="duration"
              value={formData.duration}
              onChange={handleInputChange}
              min="1"
              max="365"
              placeholder="Duration in days"
              className={errors.duration ? 'error' : ''}
            />
            {errors.duration && <span className="error-text">{errors.duration}</span>}
          </div>

          {/* Position Side */}
          <div className="form-group">
            <label>📈 Position Side</label>
            <div className="radio-group">
              <label className="radio-option">
                <input
                  type="radio"
                  name="side"
                  value="long"
                  checked={formData.side === 'long'}
                  onChange={handleInputChange}
                />
                <span className="radio-label">
                  📈 Long (Profit if probability increases)
                </span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="side"
                  value="short"
                  checked={formData.side === 'short'}
                  onChange={handleInputChange}
                />
                <span className="radio-label">
                  📉 Short (Profit if probability decreases)
                </span>
              </label>
            </div>
          </div>

          {/* Collateral Information */}
          <div className="collateral-info">
            <h4>💳 Collateral Requirements</h4>
            <div className="collateral-stats">
              <div className="stat">
                <span className="label">Required Collateral:</span>
                <span className="value">{requiredCollateral.toFixed(4)} ETH</span>
              </div>
              <div className="stat">
                <span className="label">Available Collateral:</span>
                <span className="value">{userCollateral} ETH</span>
              </div>
              <div className="stat">
                <span className="label">Collateral Ratio:</span>
                <span className="value">20%</span>
              </div>
            </div>
            {errors.collateral && <span className="error-text">{errors.collateral}</span>}
          </div>

          {/* Risk Information */}
          {selectedMarket && formData.notional && (
            <div className="risk-info">
              <h4>⚖️ Risk Analysis</h4>
              <div className="risk-stats">
                <div className="stat positive">
                  <span className="label">Max Profit:</span>
                  <span className="value">+{maxProfit.toFixed(4)} ETH</span>
                </div>
                <div className="stat negative">
                  <span className="label">Max Loss:</span>
                  <span className="value">-{maxLoss.toFixed(4)} ETH</span>
                </div>
                <div className="stat">
                  <span className="label">Break-even:</span>
                  <span className="value">
                    {formData.side === 'long' ? 'Probability increases' : 'Probability decreases'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit" 
            className="submit-button"
            disabled={loading || isSubmitting}
          >
            {isSubmitting ? '🔄 Creating...' : '✅ Create Derivative'}
          </button>
        </form>

        {/* Info Panel */}
        <div className="info-panel">
          <h3>ℹ️ How it Works</h3>
          
          <div className="info-section">
            <h4>📈 Long Position</h4>
            <ul>
              <li>Profit when probability increases</li>
              <li>Loss when probability decreases</li>
              <li>Linear payoff: 1% prob change = 1% of notional</li>
            </ul>
          </div>

          <div className="info-section">
            <h4>📉 Short Position</h4>
            <ul>
              <li>Profit when probability decreases</li>
              <li>Loss when probability increases</li>
              <li>Linear payoff: 1% prob change = 1% of notional</li>
            </ul>
          </div>

          <div className="info-section">
            <h4>💳 Collateral</h4>
            <ul>
              <li>20% of notional amount required</li>
              <li>Locked until position is matched</li>
              <li>Additional collateral from counterparty</li>
            </ul>
          </div>

          <div className="info-section">
            <h4>⏰ Duration</h4>
            <ul>
              <li>Position remains open until matched</li>
              <li>Duration applies after matching</li>
              <li>Auto-settled at expiry</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DerivativeForm;