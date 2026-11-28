import { useState } from 'react';
import { api } from '../api.js';

export default function Login({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    try {
      onLogin((await api(isNew ? 'register' : 'login', data)).user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>{isNew ? 'Create account' : 'Login'}</h2>
      {isNew && <label>Name<input name="name" required /></label>}
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" minLength="6" required /></label>
      {error && <p className="error">{error}</p>}
      <button>{isNew ? 'Register' : 'Login'}</button>
      <button type="button" className="link" onClick={() => { setIsNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'New user? Register'}
      </button>
    </form>
  );
}
