import { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount } from 'wagmi'
import './Layout.css'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const { isConnected } = useAccount()

  const navItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/games', label: 'Games', icon: '🎮' },
    { path: '/wallet', label: 'Wallet', icon: '💰' },
    { path: '/profile', label: 'Profile', icon: '👤' },
  ]

  return (
    <div className="layout">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <h1>RollBack</h1>
            <span className="tagline">Crypto Gaming</span>
          </div>
          <ConnectButton showBalance={false} chainStatus="icon" />
        </div>
      </header>

      <main className="main-content">
        {!isConnected && location.pathname !== '/' ? (
          <div className="connect-prompt">
            <h2>🔒 Connect Your Wallet</h2>
            <p>Please connect your wallet to access this page</p>
            <ConnectButton />
          </div>
        ) : (
          children
        )}
      </main>

      <nav className="bottom-nav">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}