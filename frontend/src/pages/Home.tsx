import { useAccount, useBalance, useChainId } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { Link } from 'react-router-dom'
import { USDT_CONTRACTS, CHAIN_NAMES } from '../config/wagmi'
import './Home.css'

export default function Home() {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()

  const { data: balance } = useBalance({
    address,
    chainId,
  })

  if (!isConnected) {
    return (
      <div className="home-hero">
        <div className="hero-content">
          <h1 className="hero-title">🎮 RollBack</h1>
          <p className="hero-subtitle">Play. Lose Nothing.</p>
          <p className="hero-description">
            The first crypto gaming platform where 100% of losses convert to recoverable credits.
            Play with USDT across multiple chains!
          </p>
          
          <div className="features-grid">
            <div className="feature-card">
              <span className="feature-icon">🔗</span>
              <h3>Multi-Chain</h3>
              <p>Ethereum, BSC, Polygon, Arbitrum, TRON</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">💰</span>
              <h3>USDT Gaming</h3>
              <p>Play with stablecoin across all chains</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">🔄</span>
              <h3>100% Recovery</h3>
              <p>All losses convert to RollBack Credits</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">⚡</span>
              <h3>Instant Plays</h3>
              <p>Fast blockchain transactions</p>
            </div>
          </div>

          <div className="cta-section">
            <ConnectButton />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="home-container">
      <div className="welcome-section">
        <h2>Welcome Back! 👋</h2>
        <p className="wallet-address">{address?.slice(0, 6)}...{address?.slice(-4)}</p>
        <p className="chain-info">Connected to {CHAIN_NAMES[chainId] || 'Unknown Chain'}</p>
      </div>

      <div className="balance-cards">
        <div className="balance-card primary">
          <span className="balance-label">Native Balance</span>
          <span className="balance-amount">
            {balance ? `${parseFloat(balance.formatted).toFixed(4)} ${balance.symbol}` : '0'}
          </span>
        </div>
        <div className="balance-card secondary">
          <span className="balance-label">USDT Balance</span>
          <span className="balance-amount">Check Wallet →</span>
        </div>
      </div>

      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="actions-grid">
          <Link to="/games" className="action-btn">
            <span className="action-icon">🎮</span>
            <span>Play Games</span>
          </Link>
          <Link to="/wallet" className="action-btn">
            <span className="action-icon">💳</span>
            <span>Manage Wallet</span>
          </Link>
        </div>
      </div>

      <div className="info-section">
        <div className="info-card">
          <h4>🛡️ How It Works</h4>
          <ol>
            <li>Connect your crypto wallet (MetaMask, TrustWallet, etc.)</li>
            <li>Deposit USDT on any supported chain</li>
            <li>Play games with USDT stakes</li>
            <li>Win = Instant USDT payout</li>
            <li>Lose = 100% converts to RollBack Credits (RBC)</li>
            <li>Recover RBC through daily spins, missions & referrals</li>
          </ol>
        </div>

        <div className="info-card">
          <h4>🌐 Supported Networks</h4>
          <ul>
            <li>✅ Ethereum (ERC-20 USDT)</li>
            <li>✅ BNB Chain (BEP-20 USDT)</li>
            <li>✅ Polygon (USDT)</li>
            <li>✅ Arbitrum (USDT)</li>
            <li>✅ TRON (TRC-20 USDT)</li>
          </ul>
        </div>
      </div>
    </div>
  )
}