import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

const AppContext = createContext(null);

const initialState = {
  user: null,
  token: localStorage.getItem('token') || null,
  groups: [],
  users: [],
  loading: false,
  error: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING': return { ...state, loading: action.payload };
    case 'SET_ERROR': return { ...state, error: action.payload, loading: false };
    case 'CLEAR_ERROR': return { ...state, error: null };
    case 'LOGIN':
      localStorage.setItem('token', action.payload.token);
      return { ...state, user: action.payload.user, token: action.payload.token, error: null };
    case 'LOGOUT':
      localStorage.removeItem('token');
      return { ...initialState, token: null };
    case 'SET_USER': return { ...state, user: action.payload };
    case 'SET_GROUPS': return { ...state, groups: action.payload };
    case 'ADD_GROUP': return { ...state, groups: [action.payload, ...state.groups] };
    case 'UPDATE_GROUP':
      return { ...state, groups: state.groups.map(g => g._id === action.payload._id ? action.payload : g) };
    case 'DELETE_GROUP':
      return { ...state, groups: state.groups.filter(g => g._id !== action.payload) };
    case 'SET_USERS': return { ...state, users: action.payload };
    case 'ADD_USER': return { ...state, users: [action.payload, ...state.users] };
    case 'DELETE_USER': return { ...state, users: state.users.filter(u => u._id !== action.payload) };
    default: return state;
  }
}

const apiFetch = async (url, options = {}, token = null) => {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  // Remove Content-Type for FormData
  if (options.body instanceof FormData) delete headers['Content-Type'];

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
};

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Restore user from token
  useEffect(() => {
    if (state.token && !state.user) {
      apiFetch('/api/auth/me', {}, state.token)
        .then(user => dispatch({ type: 'SET_USER', payload: user }))
        .catch(() => dispatch({ type: 'LOGOUT' }));
    }
  }, [state.token]);

  // Load groups when user is set
  useEffect(() => {
    if (state.user) fetchGroups();
  }, [state.user]);

  const login = async (email, password) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      dispatch({ type: 'LOGIN', payload: data });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
      throw err;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = () => dispatch({ type: 'LOGOUT' });

  const fetchGroups = useCallback(async () => {
    if (!state.token) return;
    try {
      const groups = await apiFetch('/api/groups', {}, state.token);
      dispatch({ type: 'SET_GROUPS', payload: groups });
    } catch (err) {
      console.error('fetchGroups error:', err);
    }
  }, [state.token]);

  const fetchUsers = useCallback(async () => {
    if (!state.token) return;
    try {
      const users = await apiFetch('/api/auth/users', {}, state.token);
      dispatch({ type: 'SET_USERS', payload: users });
    } catch (err) {
      console.error('fetchUsers error:', err);
    }
  }, [state.token]);

  const createGroup = async (name, description, memberIds) => {
    const group = await apiFetch('/api/groups', {
      method: 'POST',
      body: JSON.stringify({ name, description, memberIds })
    }, state.token);
    dispatch({ type: 'ADD_GROUP', payload: group });
    return group;
  };

  const deleteGroup = async (id) => {
    await apiFetch(`/api/groups/${id}`, { method: 'DELETE' }, state.token);
    dispatch({ type: 'DELETE_GROUP', payload: id });
  };

  const registerMember = async (name, email, password) => {
    const data = await apiFetch('/api/auth/register-member', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    }, state.token);
    dispatch({ type: 'ADD_USER', payload: data.user });
    return data.user;
  };

  const deleteMember = async (id) => {
    await apiFetch(`/api/auth/users/${id}`, { method: 'DELETE' }, state.token);
    dispatch({ type: 'DELETE_USER', payload: id });
  };

  const addMemberToGroup = async (groupId, userId) => {
    const group = await apiFetch(`/api/groups/${groupId}/members`, {
      method: 'POST',
      body: JSON.stringify({ userId })
    }, state.token);
    dispatch({ type: 'UPDATE_GROUP', payload: group });
    return group;
  };

  const removeMemberFromGroup = async (groupId, userId) => {
    const group = await apiFetch(`/api/groups/${groupId}/members/${userId}`, {
      method: 'DELETE'
    }, state.token);
    dispatch({ type: 'UPDATE_GROUP', payload: group });
    return group;
  };

  const addExpense = async (formData) => {
    const headers = {};
    if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
    const res = await fetch('/api/expenses', { method: 'POST', headers, body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to add expense');
    return data;
  };

  const deleteExpense = async (id) => {
    await apiFetch(`/api/expenses/${id}`, { method: 'DELETE' }, state.token);
  };

  const fetchExpenses = async (groupId) => {
    return await apiFetch(`/api/expenses/group/${groupId}`, {}, state.token);
  };

  const fetchBalances = async (groupId) => {
    return await apiFetch(`/api/expenses/balances/${groupId}`, {}, state.token);
  };

  const addSettlement = async (from, to, amount, groupId, note) => {
    return await apiFetch('/api/settlements', {
      method: 'POST',
      body: JSON.stringify({ from, to, amount, groupId, note })
    }, state.token);
  };

  const fetchSettlements = async (groupId) => {
    return await apiFetch(`/api/settlements/group/${groupId}`, {}, state.token);
  };

  const deleteSettlement = async (id) => {
    await apiFetch(`/api/settlements/${id}`, { method: 'DELETE' }, state.token);
  };

  const setupAdmin = async (name, email, password) => {
    return await apiFetch('/api/auth/setup-admin', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
  };

  const checkAdmin = async () => {
    return await apiFetch('/api/auth/check-admin');
  };

  const clearError = () => dispatch({ type: 'CLEAR_ERROR' });

  const value = {
    ...state,
    login, logout, fetchGroups, fetchUsers,
    createGroup, deleteGroup,
    registerMember, deleteMember,
    addMemberToGroup, removeMemberFromGroup,
    addExpense, deleteExpense, fetchExpenses, fetchBalances,
    addSettlement, fetchSettlements, deleteSettlement,
    setupAdmin, checkAdmin, clearError,
    token: state.token,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
