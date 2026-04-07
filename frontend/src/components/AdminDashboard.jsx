import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import PriceCompare from './PriceCompare.jsx';

export default function AdminDashboard() {
  const { groups, users, fetchGroups, fetchUsers, createGroup, deleteGroup, registerMember, deleteMember } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('groups');
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showRegisterUser, setShowRegisterUser] = useState(false);
  const [groupForm, setGroupForm] = useState({ name: '', description: '', memberIds: [] });
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loadingAction, setLoadingAction] = useState(false);

  useEffect(() => {
    fetchGroups();
    fetchUsers();
  }, []);

  const flash = (msg, isError = false) => {
    if (isError) setError(msg);
    else setSuccess(msg);
    setTimeout(() => { setError(''); setSuccess(''); }, 3000);
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setLoadingAction(true);
    try {
      await createGroup(groupForm.name, groupForm.description, groupForm.memberIds);
      setGroupForm({ name: '', description: '', memberIds: [] });
      setShowCreateGroup(false);
      flash('Group created successfully!');
    } catch (err) {
      flash(err.message, true);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleDeleteGroup = async (id, name) => {
    if (!confirm(`Delete group "${name}"? This cannot be undone.`)) return;
    try {
      await deleteGroup(id);
      flash('Group deleted.');
    } catch (err) {
      flash(err.message, true);
    }
  };

  const handleRegisterUser = async (e) => {
    e.preventDefault();
    setLoadingAction(true);
    try {
      await registerMember(userForm.name, userForm.email, userForm.password);
      setUserForm({ name: '', email: '', password: '' });
      setShowRegisterUser(false);
      flash('Member registered!');
    } catch (err) {
      flash(err.message, true);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!confirm(`Remove member "${name}"?`)) return;
    try {
      await deleteMember(id);
      flash('Member removed.');
    } catch (err) {
      flash(err.message, true);
    }
  };

  const toggleMemberId = (id) => {
    setGroupForm(prev => ({
      ...prev,
      memberIds: prev.memberIds.includes(id)
        ? prev.memberIds.filter(m => m !== id)
        : [...prev.memberIds, id]
    }));
  };

  return (
    <div className="dashboard">
      {/* Stats Banner */}
      <div className="stats-banner">
        <div className="stat-card">
          <div className="stat-number">{groups.length}</div>
          <div className="stat-label">Total Groups</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{users.length}</div>
          <div className="stat-label">Members</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{groups.reduce((a, g) => a + g.members.length, 0)}</div>
          <div className="stat-label">Memberships</div>
        </div>
      </div>

      {/* Flash messages */}
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Tabs */}
      <div className="tab-bar">
        {['groups', 'members', 'prices'].map(tab => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'groups' ? '🏠 Groups' : tab === 'members' ? '👥 Members' : '🛒 Price Compare'}
          </button>
        ))}
      </div>

      {/* Groups Tab */}
      {activeTab === 'groups' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Groups</h2>
            <button className="btn btn-primary" onClick={() => setShowCreateGroup(true)}>+ New Group</button>
          </div>

          {showCreateGroup && (
            <div className="modal-overlay" onClick={() => setShowCreateGroup(false)}>
              <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Create Group</h3>
                  <button className="modal-close" onClick={() => setShowCreateGroup(false)}>✕</button>
                </div>
                <form onSubmit={handleCreateGroup}>
                  <div className="form-group">
                    <label>Group Name *</label>
                    <input
                      type="text"
                      value={groupForm.name}
                      onChange={e => setGroupForm({ ...groupForm, name: e.target.value })}
                      placeholder="e.g. Goa Trip 2025"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <input
                      type="text"
                      value={groupForm.description}
                      onChange={e => setGroupForm({ ...groupForm, description: e.target.value })}
                      placeholder="Optional description"
                    />
                  </div>
                  {users.length > 0 && (
                    <div className="form-group">
                      <label>Add Members</label>
                      <div className="member-check-list">
                        {users.map(u => (
                          <label key={u._id} className="check-item">
                            <input
                              type="checkbox"
                              checked={groupForm.memberIds.includes(u._id)}
                              onChange={() => toggleMemberId(u._id)}
                            />
                            <span className="member-avatar-sm">{u.name.charAt(0)}</span>
                            {u.name}
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="modal-actions">
                    <button type="button" className="btn btn-ghost" onClick={() => setShowCreateGroup(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={loadingAction}>
                      {loadingAction ? 'Creating…' : 'Create Group'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="cards-grid">
            {groups.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🏠</div>
                <p>No groups yet. Create your first group!</p>
              </div>
            ) : (
              groups.map(group => (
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
                    <span className="meta-chip date">{new Date(group.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                  <div className="member-avatars">
                    {group.members.slice(0, 5).map(m => (
                      <div key={m._id} className="member-avatar-bubble" title={m.name}>
                        {m.name.charAt(0)}
                      </div>
                    ))}
                    {group.members.length > 5 && (
                      <div className="member-avatar-bubble more">+{group.members.length - 5}</div>
                    )}
                  </div>
                  <div className="group-card-actions">
                    <button className="btn btn-sm btn-outline" onClick={() => navigate(`/group/${group._id}`)}>
                      View
                    </button>
                    <button className="btn btn-sm btn-danger-ghost" onClick={() => handleDeleteGroup(group._id, group.name)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Members Tab */}
      {activeTab === 'members' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Members</h2>
            <button className="btn btn-primary" onClick={() => setShowRegisterUser(true)}>+ Register Member</button>
          </div>

          {showRegisterUser && (
            <div className="modal-overlay" onClick={() => setShowRegisterUser(false)}>
              <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Register Member</h3>
                  <button className="modal-close" onClick={() => setShowRegisterUser(false)}>✕</button>
                </div>
                <form onSubmit={handleRegisterUser}>
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      value={userForm.name}
                      onChange={e => setUserForm({ ...userForm, name: e.target.value })}
                      placeholder="Member's name"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      value={userForm.email}
                      onChange={e => setUserForm({ ...userForm, email: e.target.value })}
                      placeholder="member@example.com"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Password *</label>
                    <input
                      type="password"
                      value={userForm.password}
                      onChange={e => setUserForm({ ...userForm, password: e.target.value })}
                      placeholder="Min 6 characters"
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="btn btn-ghost" onClick={() => setShowRegisterUser(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={loadingAction}>
                      {loadingAction ? 'Registering…' : 'Register'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="members-list">
            {users.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">👥</div>
                <p>No members yet. Register your first member!</p>
              </div>
            ) : (
              users.map(u => (
                <div key={u._id} className="member-row">
                  <div className="member-avatar-lg">{u.name.charAt(0)}</div>
                  <div className="member-details">
                    <span className="member-name">{u.name}</span>
                    <span className="member-email">{u.email}</span>
                  </div>
                  <div className="member-groups-count">
                    {groups.filter(g => g.members.some(m => m._id === u._id)).length} group(s)
                  </div>
                  <button className="btn btn-sm btn-danger-ghost" onClick={() => handleDeleteUser(u._id, u.name)}>
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Price Compare Tab */}
      {activeTab === 'prices' && (
        <div className="tab-content">
          <PriceCompare />
        </div>
      )}
    </div>
  );
}
