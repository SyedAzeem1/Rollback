import { useAccount, useDisconnect, useChainId } from 'wagmi'
import { useNavigate } from 'react-router-dom'
import { CHAIN_NAMES } from '../config/wagmi'
import { useDemo } from '../hooks/useDemo'
import './Profile.css'

export default function Profile() {
  const { address } = useAccount()
  const chainId = useChainId()
  const { disconnect } = useDisconnect()
  const navigate = useNavigate()
  const { gamesPlayed, totalWins, demoRBC } = useDemo()

  const handleDisconnect = () => {
    disconnect()
    navigate('/')
  }

  const menuItems = [
    { icon: '💰', label: 'Demo Wallet', action: () => navigate('/demo-wallet') },
    { icon: '📋', label: 'Transaction History', action: () => {} },
    { icon: '🎁', label: 'Referral Program', action: () => {} },
    { icon: '🎯', label: 'Daily Missions', action: () => {} },
    { icon: '📊', label: 'Loss Vault Stats', action: () => {} },
    { icon: '⚙️', label: 'Settings', action: () => {} },
    { icon: '📚', label: 'Help & Support', action: () => {} },
    { icon: '📄', label: 'Terms & Privacy', action: () => {} },
  ]

  return (
    <div className="profile-container">
      <h1>👤 Profile</h1>

      <div className="profile-card">
        <div className="profile-avatar">
          <div className="avatar-circle">👤</div>
        </div>
        <div className="profile-info">
          <div className="wallet-address-display">
            <code>{address?.slice(0, 6)}...{address?.slice(-4)}</code>
          </div>
          <div className="connected-chain">
            Connected to {CHAIN_NAMES[chainId] || 'Unknown'}
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🎮</div>
          <div className="stat-value">{gamesPlayed}</div>
          <div className="stat-label">Games Played</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-value">{totalWins}</div>
          <div className="stat-label">Total Wins</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💎</div>
          <div className="stat-value">{demoRBC.toFixed(0)}</div>
          <div className="stat-label">RBC Earned</div>
        </div>
      </div>

      <div className="menu-section">
        <h3>Menu</h3>
        {menuItems.map((item, index) => (
          <button
            key={index}
            className="menu-item"
            onClick={item.action}
          >
            <span className="menu-icon">{item.icon}</span>
            <span className="menu-label">{item.label}</span>
            <span className="menu-arrow">›</span>
          </button>
        ))}
      </div>

      <div className="about-section">
        <h4>About RollBack Crypto Gaming</h4>
        <p>
          The first Web3 gaming platform where 100% of losses convert to recoverable credits.
          Play across multiple chains with USDT.
        </p>
        <p className="version">Version 1.0.0 (Web3 MVP)</p>
      </div>

      <button className="disconnect-btn" onClick={handleDisconnect}>
        🚪 Disconnect Wallet
      </button>
    </div>
  )
}
