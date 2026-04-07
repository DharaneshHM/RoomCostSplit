import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import DebtList from './DebtList.jsx';

const CATEGORIES = ['food', 'accommodation', 'travel', 'grocery', 'other'];
const CAT_ICONS = { food: '🍽️', accommodation: '🏠', travel: '🚗', grocery: '🛒', other: '📌' };

export default function GroupDetail() {
  const { id } = useParams();
  const { user, users, fetchUsers, addMemberToGroup, removeMemberFromGroup, addExpense, deleteExpense, fetchExpenses, fetchBalances, fetchSettlements, deleteSettlement } = useApp();

  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [debts, setDebts] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [activeTab, setActiveTab] = useState('expenses');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Expense form
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [expForm, setExpForm] = useState({
    description: '', amount: '', category: 'food', paidBy: '', splitAmong: [], photo: null
  });
  const [expLoading, setExpLoading] = useState(false);

  // Add member form
  const [showAddMember, setShowAddMember] = useState(false);
  const [selectedMember, setSelectedMember] = useState('');

  const flash = (msg, isError = false) => {
    if (isError) setError(msg);
    else setSuccess(msg);
    setTimeout(() => { setError(''); setSuccess(''); }, 3000);
  };

  const loadGroup = useCallback(async () => {
    try {
      const res = await fetch(`/api/groups/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setGroup(data);
      // Pre-select all members for split
      setExpForm(prev => ({ ...prev, splitAmong: data.members.map(m => m._id), paidBy: user._id }));
    } catch (err) {
      setError(err.message);
    }
  }, [id, user._id]);

  const loadExpenses = useCallback(async () => {
    try {
      const data = await fetchExpenses(id);
      setExpenses(data);
    } catch {}
  }, [id]);

  const loadBalances = useCallback(async () => {
    try {
      const data = await fetchBalances(id);
      setDebts(data.debts || []);
    } catch {}
  }, [id]);

  const loadSettlements = useCallback(async () => {
    try {
      const data = await fetchSettlements(id);
      setSettlements(data);
    } catch {}
  }, [id]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadGroup();
      await Promise.all([loadExpenses(), loadBalances(), loadSettlements()]);
      setLoading(false);
    })();
    fetchUsers();
  }, [id]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setExpLoading(true);
    try {
      const formData = new FormData();
      formData.append('description', expForm.description);
      formData.append('amount', expForm.amount);
      formData.append('groupId', id);
      formData.append('category', expForm.category);
      formData.append('paidBy', expForm.paidBy || user._id);
      expForm.splitAmong.forEach(sid => formData.append('splitAmong', sid));
      if (expForm.photo) formData.append('photo', expForm.photo);

      await addExpense(formData);
      setShowExpenseForm(false);
      setExpForm({ description: '', amount: '', category: 'food', paidBy: user._id, splitAmong: group.members.map(m => m._id), photo: null });
      await Promise.all([loadExpenses(), loadBalances()]);
      flash('Expense added!');
    } catch (err) {
      flash(err.message, true);
    } finally {
      setExpLoading(false);
    }
  };

  const handleDeleteExpense = async (expId) => {
    if (!confirm('Delete this expense?')) return;
    try {
      await deleteExpense(expId);
      await Promise.all([loadExpenses(), loadBalances()]);
      flash('Expense deleted.');
    } catch (err) {
      flash(err.message, true);
    }
  };

  const handleAddMember = async () => {
    if (!selectedMember) return;
    try {
      const updated = await addMemberToGroup(id, selectedMember);
      setGroup(updated);
      setSelectedMember('');
      setShowAddMember(false);
      flash('Member added!');
    } catch (err) {
      flash(err.message, true);
    }
  };

  const handleRemoveMember = async (userId, name) => {
    if (!confirm(`Remove ${name} from group?`)) return;
    try {
      const updated = await removeMemberFromGroup(id, userId);
      setGroup(updated);
      flash('Member removed.');
    } catch (err) {
      flash(err.message, true);
    }
  };

  const handleDeleteSettlement = async (sId) => {
    if (!confirm('Delete this settlement record?')) return;
    try {
      await deleteSettlement(sId);
      await Promise.all([loadSettlements(), loadBalances()]);
      flash('Settlement removed.');
    } catch (err) {
      flash(err.message, true);
    }
  };

  const toggleSplitMember = (memberId) => {
    setExpForm(prev => ({
      ...prev,
      splitAmong: prev.splitAmong.includes(memberId)
        ? prev.splitAmong.filter(id => id !== memberId)
        : [...prev.splitAmong, memberId]
    }));
  };

  const availableToAdd = users.filter(u =>
    group && !group.members.some(m => m._id === u._id)
  );

  const sharePerPerson = expForm.amount && expForm.splitAmong.length > 0
    ? (parseFloat(expForm.amount) / expForm.splitAmong.length).toFixed(2)
    : null;

  if (loading) return (
    <div className="loading-screen">
      <div className="loading-spinner"></div>
      <p>Loading group…</p>
    </div>
  );

  if (!group) return (
    <div className="dashboard">
      <div className="alert alert-error">Group not found or access denied.</div>
    </div>
  );

  return (
    <div className="dashboard">
      {/* Group Hero */}
      <div className="group-hero">
        <div className="group-hero-avatar">{group.name.charAt(0)}</div>
        <div>
          <h1>{group.name}</h1>
          {group.description && <p className="group-hero-desc">{group.description}</p>}
          <div className="group-hero-meta">
            <span>{group.members.length} members</span>
            <span>·</span>
            <span>{expenses.length} expenses</span>
            <span>·</span>
            <span>₹{expenses.reduce((s, e) => s + e.amount, 0).toFixed(2)} total</span>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Tabs */}
      <div className="tab-bar">
        {['expenses', 'balances', 'members', 'settlements'].map(tab => (
          <button key={tab} className={`tab-btn ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
            {tab === 'expenses' ? '💸 Expenses' :
             tab === 'balances' ? '⚖️ Balances' :
             tab === 'members' ? '👥 Members' : '✅ Settlements'}
          </button>
        ))}
      </div>

      {/* EXPENSES TAB */}
      {activeTab === 'expenses' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Expenses</h2>
            <button className="btn btn-primary" onClick={() => setShowExpenseForm(true)}>+ Add Expense</button>
          </div>

          {showExpenseForm && (
            <div className="modal-overlay" onClick={() => setShowExpenseForm(false)}>
              <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Add Expense</h3>
                  <button className="modal-close" onClick={() => setShowExpenseForm(false)}>✕</button>
                </div>
                <form onSubmit={handleAddExpense}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Description *</label>
                      <input
                        type="text"
                        value={expForm.description}
                        onChange={e => setExpForm({ ...expForm, description: e.target.value })}
                        placeholder="e.g. Dinner at Taj"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Amount (₹) *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={expForm.amount}
                        onChange={e => setExpForm({ ...expForm, amount: e.target.value })}
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Category</label>
                      <select value={expForm.category} onChange={e => setExpForm({ ...expForm, category: e.target.value })}>
                        {CATEGORIES.map(c => (
                          <option key={c} value={c}>{CAT_ICONS[c]} {c.charAt(0).toUpperCase() + c.slice(1)}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Paid By</label>
                      <select value={expForm.paidBy} onChange={e => setExpForm({ ...expForm, paidBy: e.target.value })}>
                        {group.members.map(m => (
                          <option key={m._id} value={m._id}>{m.name}{m._id === user._id ? ' (you)' : ''}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Split Among ({expForm.splitAmong.length} selected
                      {sharePerPerson && <span className="share-hint"> — ₹{sharePerPerson}/person</span>}
                    )</label>
                    <div className="member-check-list">
                      {group.members.map(m => (
                        <label key={m._id} className="check-item">
                          <input
                            type="checkbox"
                            checked={expForm.splitAmong.includes(m._id)}
                            onChange={() => toggleSplitMember(m._id)}
                          />
                          <span className="member-avatar-sm">{m.name.charAt(0)}</span>
                          {m.name}{m._id === user._id ? ' (you)' : ''}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Receipt Photo (optional)</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => setExpForm({ ...expForm, photo: e.target.files[0] })}
                      className="file-input"
                    />
                    {expForm.photo && (
                      <div className="photo-preview-name">📎 {expForm.photo.name}</div>
                    )}
                  </div>

                  <div className="modal-actions">
                    <button type="button" className="btn btn-ghost" onClick={() => setShowExpenseForm(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={expLoading || expForm.splitAmong.length === 0}>
                      {expLoading ? 'Adding…' : 'Add Expense'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {expenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💸</div>
              <p>No expenses yet.</p>
            </div>
          ) : (
            <div className="expense-list">
              {expenses.map(exp => (
                <div key={exp._id} className="expense-item">
                  <div className="expense-icon">{CAT_ICONS[exp.category] || '📌'}</div>
                  <div className="expense-details">
                    <div className="expense-desc">{exp.description}</div>
                    <div className="expense-meta">
                      Paid by <strong>{exp.paidBy?.name}</strong>
                      {' · '}Split among {exp.splitAmong?.length} · {' '}
                      <span className="expense-per">₹{(exp.amount / (exp.splitAmong?.length || 1)).toFixed(2)}/person</span>
                      {' · '}
                      <span className="expense-date">{new Date(exp.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                    {exp.photoPath && (
                      <a href={exp.photoPath} target="_blank" rel="noopener noreferrer" className="receipt-link">
                        📷 View Receipt
                      </a>
                    )}
                  </div>
                  <div className="expense-right">
                    <div className="expense-amount">₹{exp.amount.toFixed(2)}</div>
                    {(user.role === 'admin' || exp.paidBy?._id === user._id) && (
                      <button className="btn-icon delete-btn" onClick={() => handleDeleteExpense(exp._id)} title="Delete">✕</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* BALANCES TAB */}
      {activeTab === 'balances' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Current Balances</h2>
          </div>
          <DebtList
            debts={debts}
            groupId={id}
            currentUserId={user._id}
            onSettlement={async () => {
              await Promise.all([loadBalances(), loadSettlements()]);
              flash('Settlement recorded!');
            }}
          />
        </div>
      )}

      {/* MEMBERS TAB */}
      {activeTab === 'members' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Members ({group.members.length})</h2>
            {user.role === 'admin' && availableToAdd.length > 0 && (
              <button className="btn btn-primary" onClick={() => setShowAddMember(true)}>+ Add Member</button>
            )}
          </div>

          {showAddMember && (
            <div className="modal-overlay" onClick={() => setShowAddMember(false)}>
              <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Add Member to Group</h3>
                  <button className="modal-close" onClick={() => setShowAddMember(false)}>✕</button>
                </div>
                <div className="form-group">
                  <label>Select Member</label>
                  <select value={selectedMember} onChange={e => setSelectedMember(e.target.value)}>
                    <option value="">— Choose —</option>
                    {availableToAdd.map(u => (
                      <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                    ))}
                  </select>
                </div>
                <div className="modal-actions">
                  <button className="btn btn-ghost" onClick={() => setShowAddMember(false)}>Cancel</button>
                  <button className="btn btn-primary" onClick={handleAddMember} disabled={!selectedMember}>Add</button>
                </div>
              </div>
            </div>
          )}

          <div className="members-list">
            {group.members.map(m => (
              <div key={m._id} className="member-row">
                <div className={`member-avatar-lg ${m._id === user._id ? 'self' : ''}`}>{m.name.charAt(0)}</div>
                <div className="member-details">
                  <span className="member-name">{m.name}{m._id === user._id ? ' (you)' : ''}</span>
                  <span className="member-email">{m.email}</span>
                </div>
                {user.role === 'admin' && m._id !== user._id && (
                  <button className="btn btn-sm btn-danger-ghost" onClick={() => handleRemoveMember(m._id, m.name)}>
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SETTLEMENTS TAB */}
      {activeTab === 'settlements' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Settlement History</h2>
          </div>
          {settlements.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✅</div>
              <p>No settlements recorded yet.</p>
            </div>
          ) : (
            <div className="settlement-list">
              {settlements.map(s => (
                <div key={s._id} className="settlement-item">
                  <div className="settlement-icon">💳</div>
                  <div className="settlement-details">
                    <div className="settlement-desc">
                      <strong>{s.from?.name}</strong> paid <strong>{s.to?.name}</strong>
                    </div>
                    {s.note && <div className="settlement-note">{s.note}</div>}
                    <div className="settlement-date">{new Date(s.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  </div>
                  <div className="settlement-right">
                    <div className="settlement-amount">₹{s.amount.toFixed(2)}</div>
                    {user.role === 'admin' && (
                      <button className="btn-icon delete-btn" onClick={() => handleDeleteSettlement(s._id)}>✕</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
