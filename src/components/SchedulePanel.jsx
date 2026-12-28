// Ders programı bölümü: gün, hafta veya tüm tarihler; oturum ekleme, düzenleme, silme ve haftayı kopyalama.
import { useCallback, useRef, useState } from 'react';
import { dateLabel, studioDate } from '../api.js';
import { getRooms } from '../services/catalog.service.js';
import { copyWeek, getSessions } from '../services/session.service.js';
import { shiftDate, shortDate, weekDays } from '../utils/dates.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, RefreshButton, Resource, SuccessMessage } from './Feedback.jsx';
import DayBoard from './DayBoard.jsx';
import Drawer from './Drawer.jsx';
import EditForm from './EditForm.jsx';
import Icon from './Icon.jsx';
import ScheduleTable from './ScheduleTable.jsx';
import SessionEditor from './SessionEditor.jsx';
import WeekCalendar from './WeekCalendar.jsx';

const views = [['day', 'Gün'], ['week', 'Hafta'], ['all', 'Tümü']];

// editing: null kapalı, {} yeni oturum, { id } düzenleme. Ana sayfadaki düğme ve afiş de açabildiği için dışarıdan gelir.
export default function SchedulePanel({ editing, onEdit, onChanged }) {
  const panelRef = useRef(null);
  const [view, setView] = useState('day');
  // Tarih seçilmediyse bugün gösterilir; gece yarısı kendiliğinden yeni güne geçer.
  const [picked, setPicked] = useState('');
  const [roomId, setRoomId] = useState('');
  const [copying, setCopying] = useState(false);
  const [notice, setNotice] = useState('');
  const today = studioDate();
  const date = picked || today;
  const rooms = useResource(getRooms);
  const days = weekDays(date);
  const [monday] = days;
  const loadSessions = useCallback(
    (options) => {
      if (view === 'all') return getSessions({ roomId }, options);
      if (view === 'week') return getSessions({ date: monday, endDate: shiftDate(monday, 6), roomId }, options);
      return getSessions({ date, roomId }, options);
    },
    // Hafta görünümünde aynı hafta içindeki tarih değişikliği yeni istek göndermez.
    [view, view === 'day' ? date : view === 'week' ? monday : '', roomId],
  );
  const sessions = useResource(loadSessions);
  const step = view === 'week' ? 7 : 1;
  const stepLabel = view === 'week' ? 'hafta' : 'gün';

  function openEditor(session) {
    onEdit(session);
    setNotice('');
  }
  // Ders değişince ana sayfanın sayıları ve afişi de eskir; onChanged onları yeniler.
  function reloadAll() {
    sessions.reload();
    onChanged();
  }
  function finish(message) {
    onEdit(null);
    setNotice(message);
    reloadAll();
    // Form sayfanın üstünden de açılabilir; sonuç mesajı görünsün diye bölüme gidilir.
    panelRef.current?.scrollIntoView({ block: 'nearest' });
  }
  function onSaved(saved) {
    setPicked(saved.date);
    setRoomId('');
    finish(`${dateLabel(saved.date)}, ${saved.time} ${saved.lesson} oturumu kaydedildi.`);
  }
  function onDeleted(session) {
    finish(`${dateLabel(session.date)}, ${session.time} ${session.lesson} oturumu silindi.`);
  }

  // Herkese açık demoda API bu isteği 404 ile kapatır; o zaman bölüm gösterilmez.
  if (sessions.error?.status === 404) return null;
  return (
    <section className="panel schedule-panel" aria-labelledby="schedule-title" ref={panelRef}>
      <div className="panel-heading">
        <div>
          <h2 id="schedule-title">Ders programı</h2>
          <p className="muted">{view === 'all' ? 'Tüm tarihler' : view === 'week' ? `${shortDate(monday)} – ${shortDate(days[6])} haftası` : `${dateLabel(date)}${date === today ? ', bugün' : ''}`}</p>
        </div>
        <div className="panel-tools">
          {view === 'week' && (
            <button type="button" className="button secondary" onClick={() => { setNotice(''); setCopying(true); }}>
              <Icon name="copy" size={18} />
              Haftayı kopyala
            </button>
          )}
          <RefreshButton onClick={() => { rooms.reload(); reloadAll(); }} />
        </div>
      </div>
      {notice && <SuccessMessage>{notice}</SuccessMessage>}
      <div className="filters" role="group" aria-label="Program filtreleri">
        <div className="segmented" role="group" aria-label="Görünüm">
          {views.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>
          ))}
        </div>
        {view !== 'all' && (
          <div className="date-step">
            <button type="button" className="button secondary" disabled={date < '0001-02-01'} aria-label={`Önceki ${stepLabel}`} onClick={() => setPicked(shiftDate(date, -step))}><Icon name="back" size={18} /></button>
            <label className="field">
              <span>Tarih</span>
              <input
                type="date"
                value={date}
                min="0001-02-01"
                max="9999-11-30"
                onChange={(event) => { if (event.target.value) setPicked(event.target.value); }}
              />
            </label>
            <button type="button" className="button secondary" disabled={date > '9999-11-30'} aria-label={`Sonraki ${stepLabel}`} onClick={() => setPicked(shiftDate(date, step))}><Icon name="arrow" size={18} /></button>
          </div>
        )}
        <label className="field">
          <span>Salon</span>
          <select value={roomId} onChange={(event) => setRoomId(event.target.value)}>
            <option value="">Tüm salonlar</option>
            {(rooms.data || []).map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}
          </select>
        </label>
      </div>
      <ErrorMessage error={rooms.error} retry={rooms.reload} />
      {copying && (
        <Drawer title="Haftayı kopyala" description="Haftanın oturumları aynı gün ve saatle hedef haftaya eklenir. Üye kayıtları kopyalanmaz; salonu veya eğitmeni dolu saatler atlanır." onClose={() => setCopying(false)}>
          <EditForm
            initial={{ sourceDate: monday, targetDate: shiftDate(monday, 7) }}
            fields={[
              { name: 'sourceDate', label: 'Kaynak hafta', type: 'date', required: true, min: '0001-02-01', max: '9999-11-30', help: 'Haftanın herhangi bir günü seçilebilir.' },
              { name: 'targetDate', label: 'Hedef hafta', type: 'date', required: true, min: '0001-02-01', max: '9999-11-30' },
            ]}
            label="Haftayı kopyala"
            onCancel={() => setCopying(false)}
            onSave={async (values) => {
              const result = await copyWeek(values);
              setCopying(false);
              setPicked(result.targetStart);
              setRoomId('');
              setNotice(`${shortDate(result.targetStart)} haftasına ${result.copied} oturum eklendi.${result.skipped ? ` ${result.skipped} oturum, salonu veya eğitmeni dolu olduğu için atlandı.` : ''}`);
              reloadAll();
            }}
          />
        </Drawer>
      )}
      {editing && (
        <SessionEditor key={editing.id || 'new'} session={editing} date={date} rooms={rooms} onSaved={onSaved} onDeleted={onDeleted} onClose={() => onEdit(null)} />
      )}
      <Resource
        resource={sessions}
        emptyIcon="calendar"
        emptyTitle="Bu seçimde ders yok"
        empty="Farklı bir tarih veya salon seçin ya da yeni oturum ekleyin."
        emptyAction={
          <button type="button" className="button secondary" onClick={() => openEditor({})}>
            <Icon name="plus" size={18} />
            Yeni oturum
          </button>
        }
      >
        {(data) => {
          if (view === 'week') return <WeekCalendar days={days} sessions={data} today={today} onEdit={openEditor} />;
          if (view === 'all') return <ScheduleTable sessions={data} showDate onEdit={openEditor} />;
          return (
            <DayBoard
              sessions={data}
              rooms={[
                ...new Set([
                  ...(rooms.data || [])
                    .filter((room) => !roomId || room.id === Number(roomId))
                    .map((room) => room.name),
                  ...data.map((session) => session.room),
                ]),
              ]}
              showNow={date === today}
              onEdit={openEditor}
            />
          );
        }}
      </Resource>
    </section>
  );
}
