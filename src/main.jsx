import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import BookingForm from './BookingForm.jsx';
import MyBookings from './MyBookings.jsx';
import Rooms from './Rooms.jsx';
import './styles.css';

function App() {
  const [screen, setScreen] = useState('rooms');
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [selectedDate, setSelectedDate] = useState('2026-12-14');

  const handleBookRoom = (roomId, date) => {
    setSelectedRoomId(roomId ?? null);
    if (date) setSelectedDate(date);
    setScreen('book');
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="header-inner">
          <span className="brand">Đặt phòng họp</span>
          <nav className="top-nav" aria-label="Điều hướng chính">
            <button
              type="button"
              className={screen === 'book' ? 'nav-link active' : 'nav-link'}
              onClick={() => setScreen('book')}
            >
              Đặt phòng
            </button>
            <button
              type="button"
              className={screen === 'rooms' ? 'nav-link active' : 'nav-link'}
              onClick={() => setScreen('rooms')}
            >
              Phòng họp
            </button>
            <button
              type="button"
              className={screen === 'my' ? 'nav-link active' : 'nav-link'}
              onClick={() => setScreen('my')}
            >
              Lịch của tôi
            </button>
          </nav>
        </div>
      </header>
      <main className="page-container">
        {screen === 'book' && <BookingForm initialRoomId={selectedRoomId} initialDate={selectedDate} />}
        {screen === 'rooms' && <Rooms onBookRoom={handleBookRoom} />}
        {screen === 'my' && <MyBookings />}
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
