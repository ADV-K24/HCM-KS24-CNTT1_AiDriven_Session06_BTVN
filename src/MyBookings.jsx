import {useEffect, useState} from 'react';
import {formatDateVN} from './dateFormat.js';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/bookings?owner=Nam')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách lịch');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setBookings(data);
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
  }, []);

  const cancelBooking = async (id) => {
    setCancellingId(id);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${id}/cancel`, {method: 'PATCH'});
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'Không thể hủy lịch');
      }
      setBookings((prev) =>
        prev
          .map((item) => (item.id === id ? {...item, status: 'cancelled'} : item))
          .sort((a, b) => {
            const rankA = a.status === 'active' ? 0 : 1;
            const rankB = b.status === 'active' ? 0 : 1;
            if (rankA !== rankB) return rankA - rankB;
            return a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime);
          }),
      );
      setConfirmingId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section aria-label="Lịch của tôi">
      <h1 className="page-title">Lịch của tôi</h1>
      {error && <p className="error-text">{error}</p>}
      {loading ? (
        <p className="status-text">Đang tải lịch đặt phòng...</p>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <p>Bạn chưa có lịch đặt phòng nào.</p>
        </div>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isActive = booking.status === 'active';
            const isConfirming = confirmingId === booking.id;
            const isCancelling = cancellingId === booking.id;
            return (
              <article key={booking.id} className="card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.roomName}</p>
                  <p className="card-meta">
                    {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                  </p>
                  <span className={isActive ? 'badge badge-active' : 'badge badge-cancelled'}>
                    {isActive ? 'Đã đặt' : 'Đã hủy'}
                  </span>
                </div>
                {isActive && (
                  <div className="card-actions">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          className="btn-primary"
                          disabled={isCancelling}
                          onClick={() => cancelBooking(booking.id)}
                        >
                          Chắc chắn hủy
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          disabled={isCancelling}
                          onClick={() => setConfirmingId(null)}
                        >
                          Giữ lại
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn-outline-danger"
                        onClick={() => setConfirmingId(booking.id)}
                      >
                        Hủy lịch
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
