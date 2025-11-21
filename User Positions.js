import React, { useState } from 'react';
import './UserPositions.css';

const UserPositions = ({ positions, loading }) => {
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');

  const formatProbability = (prob) => {
    return prob ? `${(prob * 100).toFixed(1)}%` : 'N/A';
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'open': return '#3498db';
      case 'matched': return '#f39c12';
      case 'settled': return '#27ae60';
      case 'cancelled': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  const calculateUnrealizedPnL = (position) => {
    if (!position.exitProbability || position.status !== 'Matched') {
      return 0;
    }

    const entryProb = position.entryProbability;
    const exitProb = position.exitProbability;
    const notional = parseFloat(position.notional);
    
    // Simplified P&L calculation
    const probChange = exitProb - entryProb;
    let pnl = 0;
    
    if (position.side === 'Long') {
      pnl = notional * probChange;
    } else {
      pnl = notional * (-probChange);
    }
    
    return pnl;
  };

  const filteredPositions = positions.filter(position => {
    if (filter === 'all') return true;
    return position.status.toLowerCase() === filter.toLowerCase();
  });

  const sortedPositions = [...filteredPositions].sort((a, b) => {
    switch (sortBy) {
      case 'notional':
        return parseFloat(b.notional) - parseFloat(a.notional);
      case 'status':
        return a.status.localeCompare(b.status);
      case 'market':
        return a.marketTitle.localeCompare(b.marketTitle);
      default:
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }
  });

  if (loading) {
    return (
      <div className="user-positions">
        <div className="loading-state">
          <div className="loading-spinner">🔄</div>
          <p>Loading your positions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-positions">
      <div className="positions-header">
        <h2>📈 My Derivative Positions</h2>
        <p>Track your probability derivatives and performance</p>
      </div>

      {positions.length === 0 ? (
        <div className="empty-positions">
          <div className="empty-icon">📊</div>
          <h3>No Positions Yet</h3>
          <p>Create your first derivative position to get started</p>
          <div className="empty-actions">
            <button className="cta-button">➕ Create Derivative</button>
          </div>
        </div>
      ) : (
        <>
          {/* Controls */}
          <div className="positions-controls">
            <div className="filter-controls">
              <label>Filter by Status:</label>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All Positions</option>
                <option value="open">Open</option>
                <option value="matched">Matched</option>
                <option value="settled">Settled</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="sort-controls">
              <label>Sort by:</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="createdAt">Date Created</option>
                <option value="notional">Notional Amount</option>
                <option value="status">Status</option>
                <option value="market">Market</option>
              </select>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="positions-summary">
            <div className="summary-card">
              <span className="summary-label">Total Positions</span>
              <span className="summary-value">{positions.length}</span>
            </div>
            <div className="summary-card">
              <span className="summary-label">Active</span>
              <span className="summary-value">
                {positions.filter(p => ['Open', 'Matched'].includes(p.status)).length}
              </span>
            </div>
            <div className="summary-card">
              <span className="summary-label">Total Notional</span>
              <span className="summary-value">
                {positions.reduce((sum, p) => sum + parseFloat(p.notional), 0).toFixed(2)} ETH
              </span>
            </div>
            <div className="summary-card">
              <span className="summary-label">Unrealized P&L</span>
              <span className={`summary-value ${
                positions.reduce((sum, p) => sum + calculateUnrealizedPnL(p), 0) >= 0 ? 'positive' : 'negative'
              }`}>
                {positions.reduce((sum, p) => sum + calculateUnrealizedPnL(p), 0).toFixed(4)} ETH
              </span>
            </div>
          </div>

          {/* Positions List */}
          <div className="positions-list">
            {sortedPositions.map((position, index) => (
              <div key={position.derivativeId || index} className="position-card">
                <div className="position-header">
                  <div className="position-title">
                    <h4>{position.marketTitle}</h4>
                    <div className="position-badges">
                      <span className={`role-badge ${position.role.toLowerCase()}`}>
                        {position.role}
                      </span>
                      <span className={`side-badge ${position.side.toLowerCase()}`}>
                        {position.side === 'Long' ? '📈' : '📉'} {position.side}
                      </span>
                      <span 
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(position.status) }}
                      >
                        {position.status}
                      </span>
                    </div>
                  </div>
                  <div className="position-id">
                    ID: {position.derivativeId?.slice(0, 8)}...
                  </div>
                </div>

                <div className="position-details">
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span className="detail-label">💰 Notional</span>
                      <span className="detail-value">{position.notional} ETH</span>
                    </div>
                    
                    <div className="detail-item">
                      <span className="detail-label">📊 Entry Probability</span>
                      <span className="detail-value">{formatProbability(position.entryProbability)}</span>
                    </div>
                    
                    {position.exitProbability && (
                      <div className="detail-item">
                        <span className="detail-label">🎯 Exit Probability</span>
                        <span className="detail-value">{formatProbability(position.exitProbability)}</span>
                      </div>
                    )}
                    
                    <div className="detail-item">
                      <span className="detail-label">📅 Created</span>
                      <span className="detail-value">{formatDate(position.createdAt)}</span>
                    </div>
                  </div>

                  {/* P&L Information */}
                  {position.status === 'Matched' && (
                    <div className="pnl-section">
                      <div className="pnl-header">
                        <h5>📊 Performance</h5>
                      </div>
                      <div className="pnl-details">
                        <div className="pnl-item">
                          <span className="pnl-label">Probability Movement:</span>
                          <span className={`pnl-value ${
                            (position.exitProbability - position.entryProbability) >= 0 ? 'positive' : 'negative'
                          }`}>
                            {((position.exitProbability - position.entryProbability) * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="pnl-item">
                          <span className="pnl-label">Unrealized P&L:</span>
                          <span className={`pnl-value ${
                            calculateUnrealizedPnL(position) >= 0 ? 'positive' : 'negative'
                          }`}>
                            {calculateUnrealizedPnL(position) >= 0 ? '+' : ''}
                            {calculateUnrealizedPnL(position).toFixed(4)} ETH
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Progress Bar for Matched Positions */}
                  {position.status === 'Matched' && (
                    <div className="position-progress">
                      <div className="progress-header">
                        <span>Position Progress</span>
                        <span>75% Complete</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: '75%' }}></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Position Actions */}
                <div className="position-actions">
                  {position.status === 'Open' && position.role === 'Maker' && (
                    <button className="action-button cancel">
                      ❌ Cancel Position
                    </button>
                  )}
                  
                  {position.status === 'Matched' && (
                    <button className="action-button view">
                      📊 View Details
                    </button>
                  )}
                  
                  <button className="action-button secondary">
                    📋 Export
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Performance Summary */}
      {positions.length > 0 && (
        <div className="performance-summary">
          <h3>📊 Performance Overview</h3>
          <div className="performance-grid">
            <div className="perf-card">
              <h4>🎯 Win Rate</h4>
              <div className="perf-value">
                {((positions.filter(p => calculateUnrealizedPnL(p) > 0).length / positions.length) * 100).toFixed(0)}%
              </div>
            </div>
            <div className="perf-card">
              <h4>📈 Best Position</h4>
              <div className="perf-value positive">
                +{Math.max(...positions.map(p => calculateUnrealizedPnL(p)), 0).toFixed(4)} ETH
              </div>
            </div>
            <div className="perf-card">
              <h4>📉 Worst Position</h4>
              <div className="perf-value negative">
                {Math.min(...positions.map(p => calculateUnrealizedPnL(p)), 0).toFixed(4)} ETH
              </div>
            </div>
            <div className="perf-card">
              <h4>⚖️ Risk Level</h4>
              <div className="perf-value">
                {positions.reduce((sum, p) => sum + parseFloat(p.notional), 0) > 1000 ? 'High' : 'Medium'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserPositions;