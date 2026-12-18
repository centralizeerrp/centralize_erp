import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { Logo } from './Logo'
import { Mascot } from './Mascot'

interface LoadingScreenProps {
  message: string
  hint?: string
  steps?: string[]
  /** How long each step stays current before moving to the next one. */
  stepMs?: number
}

export function LoadingScreen({
  message,
  hint,
  steps = [],
  stepMs = 0,
}: LoadingScreenProps) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (steps.length < 2 || stepMs <= 0) return
    const timer = window.setInterval(() => {
      setActive((current) => Math.min(current + 1, steps.length - 1))
    }, stepMs)
    return () => window.clearInterval(timer)
  }, [steps.length, stepMs])

  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-screen__panel">
        <div className="loading-screen__card">
          <div className="loading-screen__hero" aria-hidden="true">
            <svg
              className="loading-screen__ecg"
              viewBox="0 0 1200 120"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient
                  id="loading-ecg-grad"
                  x1="0"
                  x2="1"
                  y1="0"
                  y2="0"
                >
                  <stop offset="0" stopColor="#5eead4" />
                  <stop offset="1" stopColor="#0099ff" />
                </linearGradient>
              </defs>
              <path
                className="loading-screen__ecg-base"
                d="M0 60 H130 L145 44 L160 60 H195 L205 68 L222 6 L240 108 L252 60 H290 Q315 30 340 60 H600 H730 L745 44 L760 60 H795 L805 68 L822 6 L840 108 L852 60 H890 Q915 30 940 60 H1200"
              />
              <path
                className="loading-screen__ecg-beam"
                d="M0 60 H130 L145 44 L160 60 H195 L205 68 L222 6 L240 108 L252 60 H290 Q315 30 340 60 H600 H730 L745 44 L760 60 H795 L805 68 L822 6 L840 108 L852 60 H890 Q915 30 940 60 H1200"
                pathLength="1"
              />
            </svg>
            <Mascot className="loading-screen__mascot" />
          </div>

          <div className="loading-screen__body">
            <div className="loading-screen__head">
              <span className="loading-screen__badge">
                <Logo size={30} />
              </span>
              <p className="loading-screen__title">{message}</p>
            </div>
            {hint && <p className="loading-screen__hint">{hint}</p>}

            {steps.length > 0 && (
              <ul className="loading-screen__steps">
                {steps.map((step, index) => {
                  const state =
                    index < active ? 'done' : index === active ? 'active' : 'wait'
                  return (
                    <li
                      key={step}
                      className={`loading-screen__step loading-screen__step--${state}`}
                    >
                      <span className="loading-screen__step-icon" aria-hidden="true">
                        {state === 'done' && <Check size={12} strokeWidth={3} />}
                      </span>
                      {step}
                    </li>
                  )
                })}
              </ul>
            )}

            <div className="loading-screen__bar" aria-hidden="true">
              <span />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
