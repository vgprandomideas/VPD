import React, { useState, useEffect } from 'react';
import './CollateralManager.css';

const CollateralManager = ({ currentBalance, onDeposit, onWithdraw, loading }) => {
  const [activeTab, setActiveTab] = useState('deposit');
  const [amount, setAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [walletBalance, setWalletBalance] = useState('0');

  // Mock wallet balance for demo
  useEffect(() => {
    // In a real app, this would fetch from the wallet
    setWalletBalance('5.2341');
  }, []);

  const handleAmountChange = (e) => {
    const value = e.target.value;
    setAmount(value);
    setError('');
  };

  const setMaxAmount = () => {
    if (activeTab === 'deposit') {
      // Set max wallet balance minus gas fee
      const maxDeposit = Math.max(0, parseFloat(walletBalance) - 0.01);
      setAmount(maxDeposit.toString());
    } else {
      // Set max available collateral
      setAmount(currentBalance);
    }
  };

  const validateAmount = () => {
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return false;
    }

    if (activeTab === 'deposit') {
      if (parseFloat(amount) > parseFloat(walletBalance)) {
        setError('Amount exceeds wallet balance');
        return false;
      }
      if (parseFloat(amount) < 0.001) {
        setError('Minimum deposit is 0.001 ETH');
        return false;
      }
    } else {
      if (parseFloat(amount) > parseFloat(currentBalance)) {
        setError('Amount exceeds available collateral');
        return false;
      }
      if (parseFloat(amount) < 0.001) {
        setError('Minimum withdrawal is 0.001 ETH');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateAmount()) {
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      if (activeTab === 'deposit') {
        await onDeposit(parseFloat(amount));
      } else {
        await onWithdraw(parseFloat(amount));
      }
      
      setAmount('');
      alert(`✅ ${activeTab === 'deposit' ? 'Deposit' : 'Withdrawal'} successful!`);
      
    } catch (error) {
      console.error(`Error ${activeTab}ing:`, error);
      setError(error.message || `Failed to ${activeTab}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const quickAmounts = activeTab === 'deposit' 
    ? ['0.1', '0.5', '1.0', '2.0']
    : ['0.1', '0.5', '1.0', currentBalance];

  return (
    <div className="collateral-manager">
      <div className="collateral-header">
        <h2>💳 Collateral Management</h2>
        <p>Manage your collateral for trading derivatives</p>
      </div>

      {/* Balance Overview */}
      <div className="balance-overview">
        <div className="balance-card primary">
          <div className="balance-icon">🏦</div>
          <div className="balance-info">
            <h3>Protocol Collateral</h3>
            <div className="balance-amount">{parseFloat(currentBalance).toFixed(4)} ETH</div>
            <span className="balance-label">Available for trading</span>
          </div>
        </div>
        
        <div className="balance-card secondary">
          <div className="balance-icon">👛</div>
          <div className="balance-info">
            <h3>Wallet Balance</h3>
            <div className="balance-amount">{parseFloat(walletBalance).toFixed(4)} ETH</div>
            <span className="balance-label">In connected wallet</span>
          </div>
        </div>
        
        <div className="balance-card tertiary">
          <div className="balance-icon">🔒</div>
          <div className="balance-info">
            <h3>Locked Collateral</h3>
            <div className="balance-amount">0.0000 ETH</div>
            <span className="balance-label">In active positions</span>
          </div>
        </div>
      </div>

      {/* Action Tabs */}
      <div className="action-tabs">
        <button 
          className={`tab-button ${activeTab === 'deposit' ? 'active' : ''}`}
          onClick={() => setActiveTab('deposit')}
        >
          ➕ Deposit
        </button>
        <button 
          className={`tab-button ${activeTab === 'withdraw' ? 'active' : ''}`}
          onClick={() => setActiveTab('withdraw')}
        >
          ➖ Withdraw
        </button>
      </div>

      {/* Action Form */}
      <div className="action-form">
        <form onSubmit={handleSubmit}>
          <div className="form-header">
            <h3>
              {activeTab === 'deposit' ? '➕ Deposit Collateral' : '➖ Withdraw Collateral'}
            </h3>
            <p>
              {activeTab === 'deposit' 
                ? 'Add ETH to your protocol collateral balance'
                : 'Withdraw ETH from your protocol collateral balance'
              }
            </p>
          </div>

          <div className="amount-input-section">
            <label htmlFor="amount">Amount (ETH)</label>
            <div className="amount-input-container">
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={handleAmountChange}
                placeholder="0.0"
                step="0.001"
                min="0.001"
                className={error ? 'error' : ''}
                disabled={isSubmitting}
              />
              <button 
                type="button" 
                className="max-button"
                onClick={setMaxAmount}
                disabled={isSubmitting}
              >
                MAX
              </button>
            </div>
            {error && <span className="error-text">{error}</span>}
          </div>

          {/* Quick Amount Buttons */}
          <div className="quick-amounts">
            <span className="quick-amounts-label">Quick amounts:</span>
            <div className="quick-buttons">
              {quickAmounts.map((quickAmount) => (
                <button
                  key={quickAmount}
                  type="button"
                  className="quick-button"
                  onClick={() => setAmount(quickAmount === currentBalance ? currentBalance : quickAmount)}
                  disabled={isSubmitting}
                >
                  {quickAmount === currentBalance ? 'All' : `${quickAmount} ETH`}
                </button>
              ))}
            </div>
          </div>

          {/* Transaction Summary */}
          {amount && !isNaN(amount) && parseFloat(amount) > 0 && (
            <div className="transaction-summary">
              <h4>📋 Transaction Summary</h4>
              <div className="summary-details">
                <div className="summary-row">
                  <span>Amount:</span>
                  <span className="amount">{parseFloat(amount).toFixed(4)} ETH</span>
                </div>
                <div className="summary-row">
                  <span>Gas Fee (est.):</span>
                  <span className="fee">~0.005 ETH</span>
                </div>
                <div className="summary-row total">
                  <span>
                    {activeTab === 'deposit' ? 'Total Cost:' : 'You Receive:'}
                  </span>
                  <span className="total-amount">
                    {activeTab === 'deposit' 
                      ? `${(parseFloat(amount) + 0.005).toFixed(4)} ETH`
                      : `${parseFloat(amount).toFixed(4)} ETH`
                    }
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit" 
            className={`submit-button ${activeTab}`}
            disabled={loading || isSubmitting || !amount || parseFloat(amount) <= 0}
          >
            {isSubmitting ? (
              <>🔄 Processing...</>
            ) : (
              <>
                {activeTab === 'deposit' ? '💰 Deposit' : '💸 Withdraw'} {amount ? `${parseFloat(amount).toFixed(4)} ETH` : 'ETH'}
              </>
            )}
          </button>
        </form>
      </div>

      {/* Information Panel */}
      <div className="info-panel">
        <h3>ℹ️ About Collateral</h3>
        
        <div className="info-section">
          <h4>🛡️ Why Collateral is Required</h4>
          <ul>
            <li>Ensures you can cover potential losses</li>
            <li>Enables instant settlement of derivatives</li>
            <li>Protects counterparties from default risk</li>
            <li>Required: 20% of derivative notional amount</li>
          </ul>
        </div>

        <div className="info-section">
          <h4>💳 How it Works</h4>
          <ul>
            <li><strong>Deposit:</strong> Transfer ETH to protocol for trading</li>
            <li><strong>Lock:</strong> Collateral is locked when creating positions</li>
            <li><strong>Release:</strong> Unlocked when positions are settled</li>
            <li><strong>Withdraw:</strong> Remove unused collateral anytime</li>
          </ul>
        </div>

        <div className="info-section">
          <h4>🔒 Security Features</h4>
          <ul>
            <li>Smart contract holds all collateral securely</li>
            <li>No counterparty risk through bilateral matching</li>
            <li>Automatic settlement and collateral release</li>
            <li>Emergency withdrawal protection</li>
          </ul>
        </div>

        <div className="info-section">
          <h4>💡 Tips</h4>
          <ul>
            <li>Keep extra collateral for multiple positions</li>
            <li>Monitor gas prices for cheaper transactions</li>
            <li>Withdraw unused collateral to save on gas</li>
            <li>Plan for collateral requirements when creating derivatives</li>
          </ul>
        </div>
      </div>

      {/* Transaction History Preview */}
      <div className="transaction-history">
        <h3>📜 Recent Transactions</h3>
        <div className="history-list">
          <div className="history-item">
            <div className="history-icon deposit">➕</div>
            <div className="history-details">
              <span className="history-type">Deposit</span>
              <span className="history-amount">+1.0 ETH</span>
            </div>
            <div className="history-date">2 hours ago</div>
          </div>
          
          <div className="history-item">
            <div className="history-icon withdraw">➖</div>
            <div className="history-details">
              <span className="history-type">Withdraw</span>
              <span className="history-amount">-0.5 ETH</span>
            </div>
            <div className="history-date">1 day ago</div>
          </div>
          
          <div className="history-item">
            <div className="history-icon deposit">➕</div>
            <div className="history-details">
              <span className="history-type">Deposit</span>
              <span className="history-amount">+2.0 ETH</span>
            </div>
            <div className="history-date">3 days ago</div>
          </div>
        </div>
        
        <button className="view-all-button">
          📊 View Full History
        </button>
      </div>
    </div>
  );
};

export default CollateralManager;