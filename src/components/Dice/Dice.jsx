import { useState, useEffect } from 'react'
import './Dice.css'

const DICE_DOTS = {
  1: [[50, 50]],
  2: [[25, 25], [75, 75]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[25, 25], [75, 25], [25, 75], [75, 75]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[25, 20], [75, 20], [25, 50], [75, 50], [25, 80], [75, 80]]
}

const Dice = ({ value, isRolling, onRoll, disabled }) => {
  const [displayValue, setDisplayValue] = useState(value || 1)
  const [rollClass, setRollClass] = useState('')

  useEffect(() => {
    if (isRolling) {
      setRollClass('rolling')
      let count = 0
      const interval = setInterval(() => {
        setDisplayValue(Math.ceil(Math.random() * 6))
        count++
        if (count > 8) clearInterval(interval)
      }, 70)
      return () => clearInterval(interval)
    } else {
      setRollClass('')
      if (value) setDisplayValue(value)
    }
  }, [isRolling, value])

  const dots = DICE_DOTS[displayValue] || DICE_DOTS[1]

  return (
    <div className="dice-container">
      <button
        className={`dice ${rollClass} ${disabled ? 'disabled' : ''}`}
        onClick={onRoll}
        disabled={disabled || isRolling}
        aria-label={`Roll dice, current value ${displayValue}`}
      >
        <div className="dice-face">
          {dots.map(([cx, cy], i) => (
            <div
              key={i}
              className="dot"
              style={{
                left: `${cx}%`,
                top: `${cy}%`,
                transform: 'translate(-50%, -50%)'
              }}
            />
          ))}
        </div>
        {isRolling && <div className="dice-glow" />}
      </button>
      {!disabled && !isRolling && (
        <p className="dice-hint">Click to roll!</p>
      )}
      {value && !isRolling && (
        <p className="dice-value-label">Rolled: <strong>{value}</strong></p>
      )}
    </div>
  )
}

export default Dice
