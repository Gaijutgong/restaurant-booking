import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Bookings({ action }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const load = () => api(action).then(setRows).catch(e => setError(e.message));

  useEffect(() => { load(); }, [action]);

  async function cancel(id) {
    if (!window.confirm('Cancel this booking?')) return;
    try { await api('cancel', { id }); load(); } catch (e) { setError(e.message); }
  }

  return (
    <div className="card scroll">
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Date</th><th>Time</th><th>Table</th><th>Guests</th><th>Customer</th><th>Phone</th><th>Status</th></tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              <td>{r.booking_date}</td><td>{r.slot}</td><td>{r.table_name}</td>
              <td>{r.guests}</td><td>{r.customer}</td><td>{r.phone}</td>
              <td>{Number(r.active) === 1 ? <button onClick={() => cancel(r.id)}>Cancel</button> : 'Cancelled'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p>No bookings yet.</p>}
    </div>
  );
}
