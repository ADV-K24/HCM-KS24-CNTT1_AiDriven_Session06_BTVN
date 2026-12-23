import {useEffect, useState} from 'react';

const empty = {roomId: '1', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId, initialDate}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    ...empty,
    roomId: initialRoomId ? String(initialRoomId) : empty.roomId,
    date: initialDate || empty.date,
  });
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetch('/api/rooms').then((response) => response.json()).then(setRooms);
  }, []);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      roomId: initialRoomId ? String(initialRoomId) : prev.roomId,
      date: initialDate || prev.date,
    }));
  }, [initialRoomId, initialDate]);

  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const submit = async (event) => {
    event.preventDefault();
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify(form),
    });
    const result = await response.json();
    setIsError(!response.ok);
    setMessage(response.ok ? 'Đã đặt phòng' : result.error);
  };

  return (
    <section aria-label="Đặt phòng họp">
      <h1 className="page-title">Đặt phòng họp</h1>
      <form className="booking-form" onSubmit={submit}>
        <label>
          Phòng
          <select {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>{room.name}</option>
            ))}
          </select>
        </label>
        <label>
          Nội dung
          <input {...field('title')} placeholder="Nhập nội dung cuộc họp" />
        </label>
        <label>
          Ngày
          <input type="date" {...field('date')} />
        </label>
        <div className="time-row">
          <label>
            Từ
            <input type="time" {...field('startTime')} />
          </label>
          <label>
            Đến
            <input type="time" {...field('endTime')} />
          </label>
        </div>
        <button type="submit" className="btn-primary">Đặt phòng</button>
        {message && <p className={isError ? 'error-text form-msg' : 'success-text form-msg'}>{message}</p>}
      </form>
    </section>
  );
}
