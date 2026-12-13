import React from 'react';

const STEPS = ['Proposed', 'Locked in Escrow', 'Completed'];

const EscrowProgressBar = ({ status = 'pending' }) => {
  const s = (status || '').toLowerCase();
  const isRejected = s.includes('rejected') || s.includes('expired');
  const activeStep = s.includes('completed') ? 2 : s.startsWith('accepted') ? 1 : 0;

  return (
    <div className="escrow-progress" aria-label={`Escrow status: ${status}`}>
      {STEPS.map((label, idx) => {
        const done = !isRejected && idx <= activeStep;
        const current = !isRejected && idx === activeStep;
        return (
          <React.Fragment key={label}>
            <div className={`escrow-step ${done ? 'done' : ''} ${current ? 'current' : ''} ${isRejected && idx === 1 ? 'rejected' : ''}`}>
              <span className="escrow-dot" />
              <span className="escrow-label">{idx === 1 && isRejected ? (s.includes('rejected') ? 'Rejected' : 'Expired') : label}</span>
            </div>
            {idx < STEPS.length - 1 && (
              <div className={`escrow-connector ${!isRejected && idx < activeStep ? 'done' : ''}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default EscrowProgressBar;
