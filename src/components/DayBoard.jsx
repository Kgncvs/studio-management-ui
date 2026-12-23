// Bir günün derslerini salon satırlarına, başlangıç saatine göre yerleştirir; dar ekranda aynı dersleri liste olarak gösterir.
import { useLayoutEffect, useRef, useState } from 'react';
import useStudioNow from '../hooks/useStudioNow.js';
import { lessonColor } from '../utils/lessonColor.js';
import ScheduleTable from './ScheduleTable.jsx';
import LessonDot from './LessonDot.jsx';
import Meter from './Meter.jsx';
import { seatsLabel } from '../utils/seats.js';

const CARRIAGE = 132; // Ders kartının genişliği (piksel); styles.css bu değeri --carriage olarak alır.
const GAP = 8;

export const toMinutes = (time) => {
  const [hour, minute] = time.split(/[.:]/).map(Number);
  return hour * 60 + minute;
};

// Tablo 09.00–21.00 arasını gösterir; daha erken veya geç ders varsa genişler.
function getAxis(sessions, width) {
  const times = sessions.map((session) => toMinutes(session.time) / 60);
  const start = Math.max(0, Math.min(9, Math.floor(Math.min(...times)) - 1));
  // Son saat, en geç dersin kartı da satıra sığacak kadar ileri alınır.
  const end = Math.max(21, Math.ceil(start + (Math.max(...times) - start) / (1 - CARRIAGE / width)));
  return { start, end, hours: Array.from({ length: end - start + 1 }, (_, i) => start + i) };
}

// Saatleri yakın dersler üst üste binmesin diye salona ek satır açılır.
function getLanes(sessions, place, width) {
  const lanes = [];
  for (const session of sessions) {
    const x = place(toMinutes(session.time)) * width;
    const lane = lanes.find((items) => x >= items.at(-1).x + CARRIAGE + GAP);
    if (lane) lane.push({ session, x });
    else lanes.push([{ session, x }]);
  }
  return lanes.length ? lanes : [[]];
}

export default function DayBoard({ sessions, rooms, showNow = false, onEdit }) {
  const trackRef = useRef(null);
  const [width, setWidth] = useState(900);
  const now = useStudioNow();

  useLayoutEffect(() => {
    const measure = () => { if (trackRef.current?.clientWidth) setWidth(trackRef.current.clientWidth); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(trackRef.current);
    return () => observer.disconnect();
  }, []);

  const ordered = [...sessions].sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
  const { start, end, hours } = getAxis(ordered, width);
  const place = (minutes) => (minutes - start * 60) / ((end - start) * 60);
  const percent = (value) => `${value * 100}%`;
  const nowAt = place(now);
  // Saatler sıkışıyorsa iki saatte bir yazılır.
  const hourStep = width / (end - start) < 36 ? 2 : 1;

  return <>
    <div className="board" style={{ '--hours': end - start, '--carriage': `${CARRIAGE}px` }}>
      <div className="board-scale" aria-hidden="true">
        <div className="board-track" ref={trackRef}>
          {hours.filter((hour) => (hour - start) % hourStep === 0).map((hour) => <span key={hour} className={`board-hour ${hour === start ? 'is-first' : hour === end ? 'is-last' : ''}`} style={{ left: percent(place(hour * 60)) }}>{String(hour % 24).padStart(2, '0')}</span>)}
        </div>
      </div>
      <div className="board-rooms">
        {rooms.map((room) => {
          const lanes = getLanes(ordered.filter((session) => session.room === room), place, width);
          return <section className="board-room" key={room} aria-label={room}>
            <h3>{room}</h3>
            <ul className="board-lanes">
              {lanes.map((lane, index) => <li key={index}><ul className="rail">
                {lane.map(({ session }) => {
                  const color = lessonColor(session.lesson);
                  const at = percent(place(toMinutes(session.time)));
                  // Kontenjan yalnızca Ders Programı verisinde vardır; Genel Bakış'ta çubuk çizilmez.
                  const seats = session.capacity ? `, ${seatsLabel(session)}` : '';
                  const label = `${session.time} ${session.lesson} ${session.trainer}, ${session.room}${seats}: düzenle`;
                  const body = <><strong><LessonDot lesson={session.lesson} />{session.time}</strong> <span>{session.lesson}</span> <small>{session.trainer}</small>{seats && <Meter value={session.memberCount} max={session.capacity} />}</>;
                  return <li key={session.id}>
                    {onEdit
                      ? <button type="button" className={`carriage lesson-${color}`} style={{ left: at }} aria-label={label} onClick={() => onEdit(session)}>{body}</button>
                      : <a className={`carriage lesson-${color}`} style={{ left: at }} href={`#sessions/${session.id}`} aria-label={label}>{body}</a>}
                  </li>;
                })}
                {!lane.length && <li className="rail-empty">Ders yok</li>}
              </ul></li>)}
            </ul>
          </section>;
        })}
        {showNow && nowAt >= 0 && nowAt <= 1 && <div className="board-now" aria-hidden="true"><i style={{ left: percent(nowAt) }}><b>Şimdi</b></i></div>}
      </div>
    </div>
    <div className="board-list">{ordered.length ? <ScheduleTable sessions={ordered} onEdit={onEdit} /> : <p className="muted">Bu salonda ders yok.</p>}</div>
  </>;
}
