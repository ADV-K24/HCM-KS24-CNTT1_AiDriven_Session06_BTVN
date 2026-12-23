import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw);
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const date = url.searchParams.get('date');
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
    if (!date) {
      return send(response, 200, rooms);
    }
    const slots = db
      .prepare(
        "SELECT room_id AS roomId, start_time AS startTime, end_time AS endTime FROM bookings WHERE date = ? AND status = 'active' ORDER BY start_time ASC",
      )
      .all(date);
    const result = rooms.map((room) => ({
      ...room,
      bookedSlots: slots.filter((slot) => slot.roomId === room.id),
    }));
    return send(response, 200, result);
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const base = `
      SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title,
             b.date, b.start_time AS startTime, b.end_time AS endTime, b.status
      FROM bookings b
      JOIN rooms r ON r.id = b.room_id
    `;
    const order = "ORDER BY CASE WHEN b.status = 'active' THEN 0 ELSE 1 END ASC, b.date ASC, b.start_time ASC";
    const rows = owner
      ? db.prepare(`${base} WHERE b.owner = ? ${order}`).all(owner)
      : db.prepare(`${base} ${order}`).all();
    return send(response, 200, rows);
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let body;
    try {
      body = await readJson(request);
    } catch {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const {roomId, owner, title, date, startTime, endTime} = body || {};
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare(
        "SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status = 'active' AND start_time < ? AND end_time > ?",
      )
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare(
      "INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'active')",
    ).run(roomId, owner, title, date, startTime, endTime);
    return send(response, 201, {ok: true});
  }
  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'PATCH' && cancelMatch) {
    const id = Number(cancelMatch[1]);
    const result = db
      .prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND status = 'active'")
      .run(id);
    if (result.changes === 0) {
      return send(response, 404, {error: 'Không tìm thấy lịch để hủy'});
    }
    return send(response, 200, {ok: true});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
