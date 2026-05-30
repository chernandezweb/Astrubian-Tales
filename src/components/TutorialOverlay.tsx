import React from 'react';
import { TUTORIAL_STEPS } from '../game/Tutorial';
import type { TutorialStepId } from '../game/Tutorial';

interface TutorialOverlayProps {
  currentStepId: TutorialStepId | null;
  onNext: () => void;
  onSkip: () => void;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ currentStepId, onNext, onSkip }) => {
  if (!currentStepId) return null;
  const step = TUTORIAL_STEPS.find(s => s.id === currentStepId);
  if (!step) return null;

  const stepIndex = TUTORIAL_STEPS.findIndex(s => s.id === currentStepId);
  const total = TUTORIAL_STEPS.length;

  return (
    <div style={{
      position: 'fixed',
      bottom: 80,
      right: 16,
      width: 360,
      maxWidth: '90vw',
      background: '#0f172a',
      color: '#e2e8f0',
      padding: 16,
      borderRadius: 10,
      border: '2px solid #3b82f6',
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      zIndex: 8000,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span style={{ fontSize: 24 }}>{step.emoji}</span>
        <strong>{step.title}</strong>
        <span style={{ marginLeft: 'auto', fontSize: 11, opacity: 0.6 }}>
          Step {stepIndex + 1} of {total}
        </span>
      </div>
      <div style={{ fontSize: 13, marginBottom: 12 }}>{step.body}</div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button onClick={onSkip} style={{
          background: 'transparent',
          color: '#94a3b8',
          border: '1px solid #475569',
          borderRadius: 4, padding: '6px 12px', cursor: 'pointer', fontSize: 12,
        }}>Skip Tutorial</button>
        <button onClick={onNext} style={{
          background: '#3b82f6',
          color: '#fff',
          border: 'none',
          borderRadius: 4, padding: '6px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 'bold',
        }}>Got it</button>
      </div>
    </div>
  );
};

export default TutorialOverlay;
