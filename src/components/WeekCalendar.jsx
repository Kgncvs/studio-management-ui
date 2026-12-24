// Haftanın yedi gününü yan yana sütunlarda, dar ekranda alt alta gösterir.
import { shortDate, weekdayLabel } from '../utils/dates.js';
import { lessonColor } from '../utils/lessonColor.js';
import { seatsLabel } from '../utils/seats.js';
import LessonDot from './LessonDot.jsx';
import Meter from './Meter.jsx';

export default function WeekCalendar({ days, sessions, today, onEdit }) {
  return <ol className="week">
    {days.map((day) => {
      const items = sessions.filter((session) => session.date === day);
      return <li key={day} className={`week-day ${day === today ? 'is-today' : ''}`}>
        <h3>{weekdayLabel(day)} <small>{shortDate(day)}{day === today && ', bugün'}</small></h3>
        {items.length ? <ul>{items.map((session) => <li key={session.id}>
          <button type="button" className={`week-card lesson-${lessonColor(session.lesson)}`} onClick={() => onEdit(session)}>
            <strong><LessonDot lesson={session.lesson} />{session.time}</strong>
            <span>{session.lesson}</span>
            <small>{session.room}, {session.trainer}</small>
            <small>{seatsLabel(session)}</small>
            <Meter value={session.memberCount} max={session.capacity} />
            <span className="sr-only">: düzenle</span>
          </button>
        </li>)}</ul> : <p className="week-empty">Ders yok</p>}
      </li>;
    })}
  </ol>;
}
