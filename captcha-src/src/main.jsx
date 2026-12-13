import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ClawCaptcha } from 'playcaptcha';
import 'playcaptcha/clawcaptcha.css';

const TOYS = ['duck', 'bear', 'panda', 'bunny', 'cat', 'puppy', 'penguin', 'fox'];
const pick = () => TOYS[Math.floor(Math.random() * TOYS.length)];

const state = { verified: false, reset: () => {} };
window.clawCaptcha = state;

function App() {
  const [round, setRound] = useState(0);
  const [target, setTarget] = useState(pick);
  state.reset = () => { state.verified = false; setTarget(pick()); setRound((r) => r + 1); };
  return (
    <div className="claw-host">
      <ClawCaptcha
        key={round}
        target={target}
        title="Verifica que eres humano"
        assetBase="toys/"
        onVerify={() => { state.verified = true; window.dispatchEvent(new Event('clawVerified')); }}
      />
    </div>
  );
}

const el = document.getElementById('claw-captcha');
if (el) createRoot(el).render(<App />);
