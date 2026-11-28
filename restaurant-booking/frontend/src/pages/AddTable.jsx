import { useState } from 'react';
import { api } from '../api.js';

export default function AddTable() {
  const [message, setMessage] = useState('');

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    try {
      await api('add_table', Object.fromEntries(new FormData(form)));
      form.reset();
      setMessage('Table added.');
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <label>Table name<input name="name" required /></label>
      <label>Seats<input name="seats" type="number" min="1" max="20" required /></label>
      <button>Add table</button>
      {message && <p>{message}</p>}
    </form>
  );
}
