import { useState } from 'react'
import { useAccount } from 'wagmi'
import { useDemo } from '../hooks/useDemo'
import toast from 'react-hot-toast'
import './Games.css'

export default function Games() {
  const { demoUSDT, deductDemoUSDT, recordWin, recordLoss } = useDemo()
  const [selectedGame, setSelectedGame] = useState<string | null>(null)
  const [stake, setStake] = useState('10')
  const [gameResult, setGameResult] = useState<any>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const formattedBalance = demoUSDT.toFixed(2)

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

  const formattedBalance = demoUSDT.toFixed(2)

  return (
    <div className="games-container">
      <div className="demo-banner" style={{ background: 'linear-gradient(135deg, #FFA726, #FF6F00)', padding: '12px 20px', borderRadius: '12px', textAlign: 'center', fontWeight: 'bold', marginBottom: '16px' }}>
        🎮 DEMO MODE - Playing with Virtual Credits (No Real Money)
      </div>

      <h1>🎮 Games</h1>
      <p className="subtitle">Play with Demo USDT. Win Virtual Cash. Lose Nothing.</p>

      <div className="balance-display">
        <span>Your Demo USDT Balance:</span>
        <strong>{formattedBalance} USDT</strong>
        <span style={{ fontSize: '12px', color: '#12FF84', marginLeft: '8px' }}>(Test Money)</span>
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
              disabled={isPlaying}
            >
              {isPlaying ? 'Playing...' : 'Play Now'}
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