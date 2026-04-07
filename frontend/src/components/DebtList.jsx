import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function DebtList({ debts, groupId, onSettlement, currentUserId }) {
  const { addSettlement } = useApp();
  const [settleModal, setSettleModal] = useState(null); // { from, to, maxAmount }
  const [settleAmount, setSettleAmount] = useState('');
  const [settleNote, setSettleNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const openSettle = (debt) => {
    setSettleModal(debt);
    setSettleAmount(debt.amount.toFixed(2));
    setSettleNote('');
    setError('');
  };

  const handleSettle = async (e) => {
    e.preventDefault();
    if (!settleModal) return;
    const amt = parseFloat(settleAmount);
    if (isNaN(amt) || amt <= 0) {
      setError('Enter a valid amount');
      return;
    }
    setLoading(true);
    try {
      await addSettlement(settleModal.from._id, settleModal.to._id, amt, groupId, settleNote);
      setSettleModal(null);
      onSettlement && onSettlement();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!debts || debts.length === 0) {
    return (
      <div className="debt-empty">
        <div className="debt-empty-icon">🎉</div>
        <p>All settled up!</p>
        <span>No outstanding balances in this group.</span>
      </div>
    );
  }

  return (
    <div className="debt-list">
      {debts.map((debt, idx) => {
        const isCurrentUserDebtor = debt.from._id === currentUserId;
        const isCurrentUserCreditor = debt.to._id === currentUserId;
        const canSettle = isCurrentUserDebtor || true; // Admin or payer can record

        return (
          <div
            key={idx}
            className={`debt-item ${isCurrentUserDebtor ? 'debt-owe' : isCurrentUserCreditor ? 'debt-receive' : 'debt-other'}`}
          >
            <div className="debt-avatars">
              <div className="debt-avatar from">{debt.from.name.charAt(0)}</div>
              <div className="debt-arrow">→</div>
              <div className="debt-avatar to">{debt.to.name.charAt(0)}</div>
            </div>
            <div className="debt-info">
              <div className="debt-desc">
                <span className="debt-name">{debt.from.name}</span>
                <span className="debt-verb"> owes </span>
                <span className="debt-name">{debt.to.name}</span>
              </div>
              {isCurrentUserDebtor && (
                <div className="debt-you-label owe-label">You owe this</div>
              )}
              {isCurrentUserCreditor && (
                <div className="debt-you-label receive-label">You receive this</div>
              )}
            </div>
            <div className="debt-right">
              <div className={`debt-amount ${isCurrentUserDebtor ? 'amount-red' : isCurrentUserCreditor ? 'amount-green' : 'amount-neutral'}`}>
                ₹{debt.amount.toFixed(2)}
              </div>
              {canSettle && (
                <button className="btn btn-xs btn-settle" onClick={() => openSettle(debt)}>
                  Settle
                </button>
              )}
            </div>
          </div>
        );
      })}

      {/* Settle Modal */}
      {settleModal && (
        <div className="modal-overlay" onClick={() => setSettleModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Record Settlement</h3>
              <button className="modal-close" onClick={() => setSettleModal(null)}>✕</button>
            </div>
            <p className="settle-desc">
              <strong>{settleModal.from.name}</strong> pays <strong>{settleModal.to.name}</strong>
            </p>
            <form onSubmit={handleSettle}>
              {error && <div className="alert alert-error">{error}</div>}
              <div className="form-group">
                <label>Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={settleAmount}
                  onChange={e => setSettleAmount(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Note (optional)</label>
                <input
                  type="text"
                  value={settleNote}
                  onChange={e => setSettleNote(e.target.value)}
                  placeholder="e.g. Paid via UPI"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setSettleModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-success" disabled={loading}>
                  {loading ? 'Recording…' : 'Mark as Settled'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
