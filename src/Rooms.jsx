import {useEffect, useState} from 'react';
import {formatDateVN} from './dateFormat.js';

export default function Rooms({onBookRoom}) {
  const [selectedDate, setSelectedDate] = useState('2026-12-14');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`)
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setRooms(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [selectedDate]);

  return (
    <section aria-label="Danh sách phòng họp">
      <h1 className="page-title">Phòng họp</h1>
      <div className="date-filter">
        <label className="date-pill">
          <span>Ngày: {formatDateVN(selectedDate)}</span>
          <input
            type="date"
            aria-label="Chọn ngày xem phòng"
            className="date-hidden-input"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) setSelectedDate(event.target.value);
            }}
          />
        </label>
      </div>
      {error && <p className="error-text">{error}</p>}
      {loading ? (
        <p className="status-text">Đang tải danh sách phòng...</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => (
            <article key={room.id} className="card">
              <div className="card-body">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                {room.bookedSlots && room.bookedSlots.length > 0 ? (
                  room.bookedSlots.map((slot, idx) => (
                    <p key={idx} className="card-meta">
                      {slot.startTime}–{slot.endTime} đã đặt
                    </p>
                  ))
                ) : (
                  <p className="card-meta">Còn trống cả ngày</p>
                )}
              </div>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onBookRoom(room.id, selectedDate)}
                >
                  Đặt phòng này
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
