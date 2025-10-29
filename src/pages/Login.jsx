import React, { useState, useContext } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Login(){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState(null);
  const nav = useNavigate();
  const { setUser } = useContext(AuthContext);

  async function submit(e){
    e.preventDefault();
    setError(null);
    try{
      const res = await api.post('/auth/login',{ email, password });
      setUser(res.data);
      nav('/');                     // redirect to home (map)
    }catch(err){
      setError(err?.response?.data?.message || 'Login failed');
    }
  }
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title">Welcome back</h2>
        <p className="auth-sub">Sign in to continue to EV Charging</p>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={submit} className="auth-form">
          <label>Email</label>
          <input className="auth-input" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} />
          <label>Password</label>
          <input className="auth-input" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          <button className="btn btn-primary" type="submit">Sign in</button>
        </form>
        <div className="auth-foot">
          <span>Don't have an account?</span> <a href="/register">Create account</a>
        </div>
      </div>
    </div>
  );
}
