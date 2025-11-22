import { useState } from 'react'
import { useAccount, useBalance, useReadContract, useChainId } from 'wagmi'
import { formatUnits } from 'viem'
import { USDT_CONTRACTS, CHAIN_NAMES } from '../config/wagmi'
import toast from 'react-hot-toast'
import './Wallet.css'

const USDT_ABI = [
  {
    constant: true,
    inputs: [{ name: '_owner', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: 'balance', type: 'uint256' }],
    type: 'function',
  },
] as const

export default function Wallet() {
  const { address } = useAccount()
  const chainId = useChainId()
  const [showDepositModal, setShowDepositModal] = useState(false)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)

  const { data: nativeBalance } = useBalance({
    address,
    chainId,
  })

  const usdtConfig = USDT_CONTRACTS[chainId]

  const { data: usdtBalance } = useReadContract({
    address: usdtConfig?.address,
    abi: USDT_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  })

  const formattedUSDT = usdtBalance
    ? formatUnits(usdtBalance as bigint, usdtConfig?.decimals || 6)
    : '0'

  const depositInstructions = [
    {
      chain: 'Ethereum',
      address: usdtConfig?.address || 'N/A',
      note: 'Use ERC-20 USDT',
    },
    {
      chain: 'BNB Chain',
      address: '0x55d398326f99059fF775485246999027B3197955',
      note: 'Use BEP-20 USDT',
    },
    {
      chain: 'Polygon',
      address: '0xc2132d05d31c914a87c6611c10748aeb04b58e8f',
      note: 'Use Polygon USDT',
    },
    {
      chain: 'TRON',
      address: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
      note: 'Use TRC-20 USDT',
    },
  ]

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Address copied!')
  }

  return (
    <div className="wallet-container">
      <h1>💰 Wallet</h1>
      <p className="subtitle">Manage your crypto assets</p>

      <div className="balance-section">
        <div className="balance-card-large native">
          <div className="balance-header">
            <span className="balance-title">Native Balance</span>
            <span className="chain-badge">{CHAIN_NAMES[chainId]}</span>
          </div>
          <div className="balance-value">
            {nativeBalance ? parseFloat(nativeBalance.formatted).toFixed(4) : '0'}{' '}
            {nativeBalance?.symbol}
          </div>
        </div>

        <div className="balance-card-large usdt">
          <div className="balance-header">
            <span className="balance-title">USDT Balance</span>
            <span className="token-badge">Stablecoin</span>
          </div>
          <div className="balance-value">{parseFloat(formattedUSDT).toFixed(2)} USDT</div>
          <div className="balance-actions">
            <button className="action-btn deposit" onClick={() => setShowDepositModal(true)}>
              ⬇️ Deposit
            </button>
            <button className="action-btn withdraw" onClick={() => setShowWithdrawModal(true)}>
              ⬆️ Withdraw
            </button>
          </div>
        </div>
      </div>

      <div className="wallet-info">
        <h3>💳 How to Add USDT</h3>
        <ol>
          <li>Buy USDT on an exchange (Binance, Coinbase, etc.)</li>
          <li>Withdraw USDT to your wallet address</li>
          <li>Make sure to select the correct network</li>
          <li>USDT will appear in your wallet automatically</li>
        </ol>
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="modal-overlay" onClick={() => setShowDepositModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>💵 Deposit USDT</h2>
              <button className="close-btn" onClick={() => setShowDepositModal(false)}>
                ✕
              </button>
            </div>

            <div className="deposit-info">
              <div className="current-wallet">
                <h4>Your Wallet Address</h4>
                <div className="address-box">
                  <code>{address}</code>
                  <button
                    className="copy-btn"
                    onClick={() => address && copyToClipboard(address)}
                  >
                    📋
                  </button>
                </div>
                <p className="chain-note">
                  Current Network: <strong>{CHAIN_NAMES[chainId]}</strong>
                </p>
              </div>

              <div className="deposit-instructions">
                <h4>🚨 Important Instructions</h4>
                <ul>
                  <li>Send USDT to the address above</li>
                  <li>Make sure you're on the correct network</li>
                  <li>Wrong network = Loss of funds!</li>
                  <li>Minimum deposit: 10 USDT</li>
                  <li>Deposits arrive within 2-10 minutes</li>
                </ul>
              </div>

              <div className="supported-networks">
                <h4>🌐 Supported Networks</h4>
                {depositInstructions.map((network) => (
                  <div key={network.chain} className="network-item">
                    <div className="network-name">{network.chain}</div>
                    <div className="network-note">{network.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="modal-overlay" onClick={() => setShowWithdrawModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>💸 Withdraw USDT</h2>
              <button className="close-btn" onClick={() => setShowWithdrawModal(false)}>
                ✕
              </button>
            </div>

            <div className="withdraw-info">
              <div className="available-balance">
                <span>Available:</span>
                <strong>{parseFloat(formattedUSDT).toFixed(2)} USDT</strong>
              </div>

              <div className="withdraw-form">
                <label>Amount to Withdraw</label>
                <input type="number" placeholder="Enter amount" min="10" />

                <label>Destination Address</label>
                <input type="text" placeholder="0x..." />

                <button className="withdraw-btn">Withdraw</button>
              </div>

              <div className="withdraw-notes">
                <h4>⚠️ Withdrawal Notes</h4>
                <ul>
                  <li>Minimum withdrawal: 10 USDT</li>
                  <li>Network fees apply</li>
                  <li>Processing time: 5-30 minutes</li>
                  <li>Double-check destination address!</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}