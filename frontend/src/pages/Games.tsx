import { useState } from 'react'
import { useAccount } from 'wagmi'
import { useDemo } from '../hooks/useDemo'
import toast from 'react-hot-toast'
import './Games.css'

const USDT_ABI = [
  {
    constant: false,
    inputs: [
      { name: '_to', type: 'address' },
      { name: '_value', type: 'uint256' },
    ],
    name: 'transfer',
    outputs: [{ name: '', type: 'bool' }],
    type: 'function',
  },
  {
    constant: true,
    inputs: [{ name: '_owner', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: 'balance', type: 'uint256' }],
    type: 'function',
  },
] as const

// Game treasury address (replace with your actual address)
const TREASURY_ADDRESS = '0x742d35Cc6634C0532925a3b844C8db86fB5C4A7E'

export default function Games() {
  const { address } = useAccount()
  const { demoUSDT, deductDemoUSDT, recordWin, recordLoss } = useDemo()
  const [selectedGame, setSelectedGame] = useState<string | null>(null)
  const [stake, setStake] = useState('10')
  const [gameResult, setGameResult] = useState<any>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const handlePlayGame = async (gameType: string) => {
    const stakeAmount = parseFloat(stake)
    
    if (isNaN(stakeAmount) || stakeAmount < 1 || stakeAmount > 1000) {
      toast.error('Stake must be between 1 and 1000 USDT')
      return
    }

    if (stakeAmount > demoUSDT) {
      toast.error('Insufficient balance! Add more test USDT from Demo Wallet')
      return
    }

    setIsPlaying(true)
    toast.loading('Playing game...')

    // Deduct stake first
    deductDemoUSDT(stakeAmount)

    // Simulate game delay
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 70% house wins (30% player wins)
    const isWin = Math.random() > 0.70
    
    let payout = 0
    let rbcEarned = 0

    if (isWin) {
      // Player wins
      payout = stakeAmount * (gameType === 'double_or_down' ? 1.95 : 1.8)
      recordWin(payout)
    } else {
      // Player loses - convert to RBC
      rbcEarned = stakeAmount
      recordLoss(rbcEarned)
    }

    setGameResult({
      result: isWin ? 'win' : 'loss',
      payout,
      rbcEarned,
      stake: stakeAmount,
    })

    toast.dismiss()
    if (isWin) {
      toast.success(`🎉 You won ${payout.toFixed(2)} USDT!`)
    } else {
      toast.success(`💪 ${rbcEarned.toFixed(2)} RBC added to your vault!`)
    }
    
    setIsPlaying(false)
    setSelectedGame(null)
  }

  const formattedBalance = usdtBalance
    ? formatUnits(usdtBalance as bigint, usdtConfig?.decimals || 6)
    : '0'

  return (
    <div className="games-container">
      <h1>🎮 Games</h1>
      <p className="subtitle">Play with USDT. Win Cash. Lose Nothing.</p>

      <div className="balance-display">
        <span>Your USDT Balance:</span>
        <strong>{parseFloat(formattedBalance).toFixed(2)} USDT</strong>
      </div>

      <div className="games-grid">
        <div className="game-card" onClick={() => setSelectedGame('double_or_down')}>
          <div className="game-icon">📈</div>
          <h3>Double or Down</h3>
          <p>50% chance to win 1.95x your stake</p>
          <div className="game-badge">Win: 1.95x</div>
        </div>

        <div className="game-card" onClick={() => setSelectedGame('skill_battle')}>
          <div className="game-icon">⚡</div>
          <h3>Skill Battle</h3>
          <p>Test your speed and win against opponent</p>
          <div className="game-badge">1v1 Battle</div>
        </div>
      </div>

      {selectedGame && (
        <div className="game-modal-overlay" onClick={() => setSelectedGame(null)}>
          <div className="game-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedGame(null)}>
              ✕
            </button>

            <h2>{selectedGame === 'double_or_down' ? 'Double or Down' : 'Skill Battle'}</h2>
            <p className="game-description">
              {selectedGame === 'double_or_down'
                ? 'A simple 50/50 game. Win and get 1.95x your stake. Lose and we convert 100% to RBC!'
                : 'Battle against another player. Winner takes the pot, loser gets RBC!'}
            </p>

            <div className="stake-input-container">
              <label>Stake Amount (USDT)</label>
              <input
                type="number"
                value={stake}
                onChange={(e) => setStake(e.target.value)}
                placeholder="Enter amount"
                min="1"
                max="1000"
              />
              <div className="preset-stakes">
                {[10, 25, 50, 100].map((amount) => (
                  <button
                    key={amount}
                    className="preset-btn"
                    onClick={() => setStake(amount.toString())}
                  >
                    {amount}
                  </button>
                ))}
              </div>
            </div>

            <button
              className="play-btn"
              onClick={() => handlePlayGame(selectedGame)}
              disabled={isPending || isConfirming}
            >
              {isPending || isConfirming ? 'Processing...' : 'Play Now'}
            </button>
          </div>
        </div>
      )}

      {gameResult && (
        <div className="result-modal-overlay" onClick={() => setGameResult(null)}>
          <div className="result-modal" onClick={(e) => e.stopPropagation()}>
            <div className={`result-icon ${gameResult.result}`}>
              {gameResult.result === 'win' ? '🏆' : '🛡️'}
            </div>
            <h2>{gameResult.result === 'win' ? 'You Won!' : 'Converted to RBC!'}</h2>
            <div className="result-amount">
              {gameResult.result === 'win'
                ? `+${gameResult.payout.toFixed(2)} USDT`
                : `+${gameResult.rbcEarned.toFixed(2)} RBC`}
            </div>
            <p className="result-message">
              {gameResult.result === 'win'
                ? 'Congratulations! USDT sent to your wallet.'
                : 'Dont worry! RBC added to your vault for recovery.'}
            </p>
            <button className="result-btn" onClick={() => setGameResult(null)}>
              Continue
            </button>
          </div>
        </div>
      )}

      <div className="info-box">
        <h4>ℹ️ How It Works</h4>
        <p>
          Every loss converts 100% to RollBack Credits (RBC). Unlock your vault through
          daily spins, missions, and referrals!
        </p>
      </div>
    </div>
  )
}