// Ders programını gün, hafta veya tüm tarihler olarak gösterir; oturum ekler, düzenler ve siler.
import { useCallback, useState } from 'react';
import { dateLabel, studioDate } from '../api.js';
import { getLessonTypes, getRooms } from '../services/catalog.service.js';
import { shiftDate, shortDate, weekDays } from '../utils/dates.js';
import {
  copyWeek,
  createSession,
  deleteSession,
  getSessionById,
  getSessions,
  updateSession,
} from '../services/session.service.js';
import { getTrainers } from '../services/trainer.service.js';
import { seatsLabel } from '../utils/seats.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource, SuccessMessage } from '../components/Feedback.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Drawer from '../components/Drawer.jsx';
import EditForm from '../components/EditForm.jsx';
import DayBoard from '../components/DayBoard.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import WeekCalendar from '../components/WeekCalendar.jsx';
import Icon from '../components/Icon.jsx';

function SessionForm({ session, rooms, onSaved, onCancel }) {
  const lessons = useResource(getLessonTypes);
  const trainers = useResource(getTrainers);
  const initial = {
    date: session.date || studioDate(),
    time: session.time?.replace('.', ':') || '19:00',
    lessonTypeId: session.lessonTypeId || '',
    roomId: session.roomId || '',
    trainerId: session.trainerId || '',
  };
  return (
      <Resource resource={lessons} empty="Oturum eklemek için kayıtlı bir ders türü gerekiyor.">
        {(lessonOptions) => (
          <Resource resource={trainers} empty="Oturum eklemek için kayıtlı bir eğitmen gerekiyor.">
            {(trainerOptions) => (
              <EditForm
                initial={initial}
                fields={[
                  {
                    name: 'date',
                    label: 'Tarih',
                    type: 'date',
                    required: true,
                    min: '0001-01-02',
                    max: '9999-12-31',
                  },
                  { name: 'time', label: 'Saat', type: 'time', required: true, step: 60 },
                  {
                    name: 'lessonTypeId',
                    label: 'Ders türü',
                    type: 'select',
                    required: true,
                    options: lessonOptions,
                  },
                  {
                    name: 'roomId',
                    label: 'Salon',
                    type: 'select',
                    required: true,
                    options: rooms,
                  },
                  {
                    name: 'trainerId',
                    label: 'Eğitmen',
                    type: 'select',
                    required: true,
                    options: trainerOptions,
                  },
                ]}
                label={session.id ? 'Oturumu güncelle' : 'Oturumu ekle'}
                onCancel={onCancel}
                onSave={async (values) => {
                  const saved = await (session.id
                    ? updateSession(session.id, values)
                    : createSession(values));
                  onSaved(saved);
                }}
              />
            )}
          </Resource>
        )}
      </Resource>
  );
}
// Düzenlemeden önce seçilen oturumun ayrıntıları alınır.
function ExistingSession({ id, onDeleted, ...props }) {
  const loadSession = useCallback((options) => getSessionById(id, options), [id]);
  const detail = useResource(loadSession);
  const [confirming, setConfirming] = useState(false);
  return (
    <Resource resource={detail}>
      {(data) => (
        <>
          <SessionForm session={data} {...props} />
          <div className="drawer-extra">
            <a className="button secondary" href={`#registrations/${id}`}>
              <Icon name="members" size={18} />
              Katılımcılar ({seatsLabel(data)})
            </a>
            <button type="button" className="text-button is-danger" onClick={() => setConfirming(true)}>
              Oturumu sil
            </button>
          </div>
          {confirming && (
            <ConfirmDialog
              title="Oturum silinsin mi?"
              confirmLabel="Oturumu sil"
              onClose={() => setConfirming(false)}
              onConfirm={async () => {
                await deleteSession(id);
                onDeleted(data);
              }}
            >
              <strong>{dateLabel(data.date)}, {data.time} {data.lesson}</strong> kalıcı olarak silinir.
              {data.memberCount > 0 && ` Bu oturuma ait ${data.memberCount} üye kaydı da kalkar.`} Üyeler silinmez.
            </ConfirmDialog>
          )}
        </>
      )}
    </Resource>
  );
}

const views = [['day', 'Gün'], ['week', 'Hafta'], ['all', 'Tümü']];

export default function SessionsPage({ startCreating = false, editId = null }) {
  const [view, setView] = useState('day');
  const [date, setDate] = useState(studioDate());
  const [roomId, setRoomId] = useState('');
  const [editing, setEditing] = useState(startCreating ? {} : editId ? { id: editId } : null);
  const [copying, setCopying] = useState(false);
  const [notice, setNotice] = useState('');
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
    setEditing(session);
    setNotice('');
  }
  function closeEditor() {
    setEditing(null);
    // Sayfa yenilenince form yeniden açılmasın diye adresteki oturum numarası silinir.
    // Başka sayfaya geçildiyse yeni adrese dokunulmaz.
    if (window.location.hash.startsWith('#sessions/')) window.history.replaceState(null, '', '#sessions');
  }
  function onSaved(saved) {
    setDate(saved.date);
    setRoomId('');
    closeEditor();
    setNotice(`${dateLabel(saved.date)}, ${saved.time} ${saved.lesson} oturumu kaydedildi.`);
    sessions.reload();
  }
  function onDeleted(session) {
    closeEditor();
    setNotice(`${dateLabel(session.date)}, ${session.time} ${session.lesson} oturumu silindi.`);
    sessions.reload();
  }

  return (
    <>
      <PageHeading title="Ders Programı" description="Oturumları planlayın, tarih ve salona göre görüntüleyin.">
        <button className="button secondary" onClick={() => { rooms.reload(); sessions.reload(); }}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button className="button primary" onClick={() => openEditor({})}>
          <Icon name="plus" size={18} />
          Yeni oturum
        </button>
      </PageHeading>
      {notice && <SuccessMessage>{notice}</SuccessMessage>}
      <section className="filters" aria-label="Program filtreleri">
        <div className="segmented" role="group" aria-label="Görünüm">
          {views.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>
          ))}
        </div>
        {view !== 'all' && (
          <div className="date-step">
            <button type="button" className="button secondary" disabled={date < '0001-02-01'} aria-label={`Önceki ${stepLabel}`} onClick={() => setDate(shiftDate(date, -step))}><Icon name="back" size={18} /></button>
            <label className="field">
              <span>Tarih</span>
              <input
                type="date"
                value={date}
                min="0001-02-01"
                max="9999-11-30"
                onChange={(event) => { if (event.target.value) setDate(event.target.value); }}
              />
            </label>
            <button type="button" className="button secondary" disabled={date > '9999-11-30'} aria-label={`Sonraki ${stepLabel}`} onClick={() => setDate(shiftDate(date, step))}><Icon name="arrow" size={18} /></button>
          </div>
        )}
        <label className="field">
          <span>Salon</span>
          <select value={roomId} onChange={(event) => setRoomId(event.target.value)}>
            <option value="">Tüm salonlar</option>
            {(rooms.data || []).map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}
          </select>
        </label>
      </section>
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
              setDate(result.targetStart);
              setRoomId('');
              setNotice(`${shortDate(result.targetStart)} haftasına ${result.copied} oturum eklendi.${result.skipped ? ` ${result.skipped} oturum, salonu veya eğitmeni dolu olduğu için atlandı.` : ''}`);
              sessions.reload();
            }}
          />
        </Drawer>
      )}
      {editing && (
        <Drawer key={editing.id || 'new'} title={editing.id ? 'Oturumu düzenle' : 'Yeni oturum'} onClose={closeEditor}>
          <Resource resource={rooms} emptyIcon="rooms" emptyTitle="Henüz salon yok" empty="Oturum oluşturmak için önce Salonlar sayfasından salon ekleyin.">
            {(roomOptions) =>
              editing.id ? (
                <ExistingSession id={editing.id} rooms={roomOptions} onSaved={onSaved} onDeleted={onDeleted} onCancel={closeEditor} />
              ) : (
                <SessionForm session={{ date }} rooms={roomOptions} onSaved={onSaved} onCancel={closeEditor} />
              )
            }
          </Resource>
        </Drawer>
      )}
      <section className="panel">
        <div className="panel-heading">
          <h2>{view === 'all' ? 'Tüm tarihler' : view === 'week' ? `${shortDate(monday)} – ${shortDate(days[6])} haftası` : dateLabel(date)}</h2>
          {view === 'week' && (
            <button type="button" className="button secondary" onClick={() => { setNotice(''); setCopying(true); }}>
              <Icon name="copy" size={18} />
              Haftayı kopyala
            </button>
          )}
        </div>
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
            if (view === 'week') return <WeekCalendar days={days} sessions={data} today={studioDate()} onEdit={openEditor} />;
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
                showNow={date === studioDate()}
                onEdit={openEditor}
              />
            );
          }}
        </Resource>
      </section>
    </>
  );
}
