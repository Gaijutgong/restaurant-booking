import { useEffect, useState } from 'react';
import { api } from './api.js';
import Login from './pages/Login.jsx';
import Book from './pages/Book.jsx';
import Bookings from './pages/Bookings.jsx';
import AddTable from './pages/AddTable.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [slots, setSlots] = useState([]);
  const [page, setPage] = useState('book');
  const [error, setError] = useState('');

  useEffect(() => {
    api('me').then(d => { setUser(d.user); setSlots(d.slots); }).catch(e => setError(e.message));
  }, []);

  async function logout() {
    await api('logout', {});
    setUser(null);
    setPage('book');
  }

  const tab = (id, label) => (
    <button className={page === id ? 'tab on' : 'tab'} onClick={() => setPage(id)}>{label}</button>
  );

  return (
    <main>
      <h1>🍽️ Table Booking</h1>
      {error && <p className="error">{error}</p>}
      {!user ? <Login onLogin={setUser} /> : (
        <>
          <nav>
            {tab('book', 'Book a table')}
            {tab('mine', 'My bookings')}
            {user.role === 'admin' && tab('all', 'All bookings')}
            {user.role === 'admin' && tab('tables', 'Add table')}
            <button className="tab" onClick={logout}>Logout ({user.name})</button>
          </nav>
          {page === 'book' && <Book slots={slots} />}
          {page === 'mine' && <Bookings key="mine" action="my_bookings" />}
          {page === 'all' && <Bookings key="all" action="all_bookings" />}
          {page === 'tables' && <AddTable />}
        </>
      )}
    </main>
  );
}
