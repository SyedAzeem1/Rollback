import { useDemo } from '../hooks/useDemo'
import { useNavigate } from 'react-router-dom'
import './DemoWallet.css'

export default function DemoWallet() {
  const { demoUSDT, demoRBC, addDemoUSDT, vaultLocked, resetDemo } = useDemo()
  const navigate = useNavigate()

  const handleAddFunds = (amount: number) => {
    addDemoUSDT(amount)
  }

  return (
    <div className="demo-wallet-container">
      <div className="demo-banner">
        🎮 DEMO MODE - Testing with Virtual Credits
      </div>

      <h1>💰 Demo Wallet</h1>

      <div className="balance-section">
        <div className="balance-card-large usdt">
          <div className="balance-header">
            <span className="balance-title">Demo USDT Balance</span>
            <span className="demo-badge">Virtual</span>
          </div>
          <div className="balance-value">{demoUSDT.toFixed(2)} USDT</div>
          <p className="balance-note">Use this to play games without real money!</p>
        </div>

        <div className="balance-card-large rbc">
          <div className="balance-header">
            <span className="balance-title">RollBack Credits (RBC)</span>
            <span className="demo-badge">Recoverable</span>
          </div>
          <div className="balance-value">{demoRBC.toFixed(2)} RBC</div>
          <p className="balance-note">Earned from losses - unlock through missions!</p>
        </div>
      </div>

      <div className="vault-section">
        <h3>🏦 Loss Vault</h3>
        <div className="vault-card">
          <div className="vault-stat">
            <span>Locked RBC:</span>
            <strong>{vaultLocked.toFixed(2)} RBC</strong>
          </div>
          <div className="vault-stat">
            <span>Unlocked:</span>
            <strong>{demoRBC.toFixed(2)} RBC</strong>
          </div>
          <p className="vault-note">
            Unlock your vault through daily spins, missions, and referrals!
          </p>
        </div>
      </div>

      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <button className="action-button primary" onClick={() => handleAddFunds(100)}>
          + Add 100 Test USDT
        </button>
        <button className="action-button primary" onClick={() => handleAddFunds(500)}>
          + Add 500 Test USDT
        </button>
        <button className="action-button secondary" onClick={() => navigate('/games')}>
          🎮 Play Games
        </button>
        <button className="action-button danger" onClick={resetDemo}>
          🔄 Reset Demo Account
        </button>
      </div>

      <div className="info-box">
        <h4>ℹ️ Demo Mode Information</h4>
        <ul>
          <li>All credits are virtual - no real money involved</li>
          <li>Perfect for testing game mechanics</li>
          <li>Game odds: 30% win rate, 70% house wins</li>
          <li>All losses convert to RBC (1:1 ratio)</li>
          <li>Reset anytime to get fresh 1000 test USDT</li>
        </ul>
      </div>
    </div>
  )
}