import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Dashboard(){
  const { user } = useContext(AuthContext);
  return (
    <div style={{padding:20}}>
      <h2>Dashboard (Protected)</h2>
      <p>Welcome{user ? `, ${user.name}` : ''} — this page is only visible when logged in.</p>
      <pre style={{background:'#f5f5f5', padding:10}}>{JSON.stringify(user, null, 2)}</pre>
    </div>
  );
}
