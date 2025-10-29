import React, { useState, useContext } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Register(){
  const [name,setName]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState(null);
  const nav = useNavigate();
  const { setUser } = useContext(AuthContext);

  async function submit(e){
    e.preventDefault();
    setError(null);
    try{
      const res = await api.post('/auth/register',{ name, email, password });
      setUser(res.data);
      nav('/');                     // redirect to home (map)
    }catch(err){
      setError(err?.response?.data?.message || 'Registration failed');
    }
  }
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title">Create your account</h2>
        <p className="auth-sub">Join EV Charging to find stations and navigate</p>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={submit} className="auth-form">
          <label>Full name</label>
          <input className="auth-input" placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} />
          <label>Email</label>
          <input className="auth-input" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} />
          <label>Password</label>
          <input className="auth-input" placeholder="Create a password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          <button className="btn btn-primary" type="submit">Create account</button>
        </form>
        <div className="auth-foot">
          <span>Already have an account?</span> <a href="/login">Sign in</a>
        </div>
      </div>
    </div>
  );
}
