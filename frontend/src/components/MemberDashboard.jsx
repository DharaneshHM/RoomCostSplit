import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import PriceCompare from './PriceCompare.jsx';

export default function MemberDashboard() {
  const { groups, user, fetchGroups, fetchBalances } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('groups');
  const [groupSummaries, setGroupSummaries] = useState({});

  useEffect(() => { fetchGroups(); }, []);

  useEffect(() => {
    groups.forEach(async (g) => {
      try {
        const data = await fetchBalances(g._id);
        const myDebts = data.debts.filter(d => d.from._id === user._id);
        const myReceivables = data.debts.filter(d => d.to._id === user._id);
        const totalOwed = myDebts.reduce((s, d) => s + d.amount, 0);
        const totalReceivable = myReceivables.reduce((s, d) => s + d.amount, 0);
        setGroupSummaries(prev => ({
          ...prev,
          [g._id]: { totalOwed, totalReceivable }
        }));
      } catch {}
    });
  }, [groups]);

  return (
    <div className="dashboard">
      <div className="dashboard-welcome">
        <h2>Welcome, {user?.name}! 👋</h2>
        <p>Here are the groups you belong to.</p>
      </div>

      <div className="tab-bar">
        <button className={`tab-btn ${activeTab === 'groups' ? 'active' : ''}`} onClick={() => setActiveTab('groups')}>
          🏠 My Groups
        </button>
        <button className={`tab-btn ${activeTab === 'prices' ? 'active' : ''}`} onClick={() => setActiveTab('prices')}>
          🛒 Price Compare
        </button>
      </div>

      {activeTab === 'groups' && (
        <div className="tab-content">
          <div className="cards-grid">
            {groups.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🏠</div>
                <p>You haven't been added to any group yet.</p>
                <p className="empty-sub">Contact your admin to get added.</p>
              </div>
            ) : (
              groups.map(group => {
                const summary = groupSummaries[group._id];
                return (
                  <div key={group._id} className="group-card">
                    <div className="group-card-header">
                      <div className="group-avatar">{group.name.charAt(0)}</div>
                      <div>
                        <h3>{group.name}</h3>
                        {group.description && <p className="group-desc">{group.description}</p>}
                      </div>
                    </div>
                    <div className="group-meta">
                      <span className="meta-chip">{group.members.length} members</span>
                    </div>

                    {summary && (
                      <div className="balance-summary">
                        {summary.totalReceivable > 0 && (
                          <div className="balance-chip receive">
                            ↑ ₹{summary.totalReceivable.toFixed(2)} to receive
                          </div>
                        )}
                        {summary.totalOwed > 0 && (
                          <div className="balance-chip owe">
                            ↓ ₹{summary.totalOwed.toFixed(2)} to pay
                          </div>
                        )}
                        {summary.totalReceivable === 0 && summary.totalOwed === 0 && (
                          <div className="balance-chip settled">✓ All settled</div>
                        )}
                      </div>
                    )}

                    <div className="member-avatars">
                      {group.members.slice(0, 5).map(m => (
                        <div key={m._id} className={`member-avatar-bubble ${m._id === user._id ? 'self' : ''}`} title={m.name}>
                          {m.name.charAt(0)}
                        </div>
                      ))}
                    </div>

                    <button className="btn btn-primary btn-full mt-sm" onClick={() => navigate(`/group/${group._id}`)}>
                      View Group
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {activeTab === 'prices' && (
        <div className="tab-content">
          <PriceCompare />
        </div>
      )}
    </div>
  );
}
