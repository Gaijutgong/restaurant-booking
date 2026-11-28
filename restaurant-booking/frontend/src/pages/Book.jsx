import { useState } from 'react';
import { api } from '../api.js';

// Local date (toISOString would give the UTC date)
const today = () => new Date().toLocaleDateString('en-CA');

export default function Book({ slots }) {
  const [form, setForm] = useState({ date: today(), slot: '20:00', guests: 2, phone: '' });
  const [tables, setTables] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (e.target.name !== 'phone') setTables(null);
    setMessage('');
    setError('');
  }

  const load = () => api('availability', null, { date: form.date, slot: form.slot, guests: form.guests }).then(setTables);

  async function search(e) {
    e.preventDefault();
    setError(''); setMessage('');
    try { await load(); } catch (err) { setError(err.message); }
  }

  async function book(table) {
    setError(''); setMessage('');
    try {
      await api('book', { ...form, table_id: table.id });
      setMessage(`Table ${table.name} booked for ${form.date} at ${form.slot}.`);
    } catch (err) {
      setError(err.message);
    }
    load().catch(() => setTables(null));
  }

  return (
    <>
      <form className="card" onSubmit={search}>
        <label>Date<input type="date" name="date" min={today()} value={form.date} onChange={change} required /></label>
        <label>Time
          <select name="slot" value={form.slot} onChange={change}>
            {slots.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Guests<input type="number" name="guests" min="1" max="20" value={form.guests} onChange={change} required /></label>
        <label>Phone<input name="phone" pattern="[0-9]{10}" title="10 digits" value={form.phone} onChange={change} required /></label>
        <button>Find tables</button>
      </form>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      {tables && tables.length === 0 && <p>No free tables. Try another time.</p>}
      <div className="grid">
        {tables?.map(t => (
          <div className="card" key={t.id}>
            <h3>{t.name}</h3>
            <p>{t.seats} seats</p>
            <button onClick={() => book(t)}>Book</button>
          </div>
        ))}
      </div>
    </>
  );
}
