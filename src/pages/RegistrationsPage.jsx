// Üyeleri oturumlara kaydeder, yanlış kaydı kaldırır, yoklama alır ve bekleme listesini gösterir.
import { useCallback, useState } from 'react';
import { dateLabel, studioDate } from '../api.js';
import { getMembers } from '../services/member.service.js';
import {
  addSessionMember,
  getSessionById,
  getSessionMembers,
  getSessions,
  removeSessionMember,
  updateAttendance,
} from '../services/session.service.js';
import { durationLabel } from '../utils/dates.js';
import { seatsLabel } from '../utils/seats.js';
import useResource from '../hooks/useResource.js';
import { studioMinutes } from '../hooks/useStudioNow.js';
import { ErrorMessage, PageHeading, RefreshButton, Resource, SuccessMessage } from '../components/Feedback.jsx';
import { toMinutes } from '../components/DayBoard.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EditForm from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';
import LessonDot from '../components/LessonDot.jsx';
import Meter from '../components/Meter.jsx';
import Avatar from '../components/Avatar.jsx';

const marks = [[true, 'Geldi'], [false, 'Gelmedi']];

// Bir üyenin yoklaması. Seçili düğmeye yeniden basmak işareti kaldırır.
function Attendance({ sessionId, member, loading, onSaved }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  async function mark(value) {
    // Liste yenilenirken eldeki işaret eskidir; yanlış değer gönderilmesin diye beklenir.
    if (busy || loading) return;
    setBusy(true);
    setError(null);
    try {
      await updateAttendance(sessionId, member.memberId, member.attended === value ? null : value);
      onSaved();
    } catch (failure) { setError(failure); }
    finally { setBusy(false); }
  }
  return (
    <>
      <div className="segmented attendance" role="group" aria-label={`${member.name}: yoklama`} aria-busy={busy}>
        {marks.map(([value, label]) => (
          <button key={label} type="button" className={value ? 'is-present' : 'is-absent'} aria-pressed={member.attended === value} onClick={() => mark(value)}>{label}</button>
        ))}
      </div>
      {error && <div className="attendance-error"><ErrorMessage error={error} /></div>}
    </>
  );
}

// Seçilen oturumun katılımcıları. onChanged, soldaki listedeki kişi sayısını yeniletir.
function SessionMembers({ session, onChanged }) {
  const loadRegistered = useCallback((options) => getSessionMembers(session.id, options), [session.id]);
  const registered = useResource(loadRegistered);
  const allMembers = useResource(getMembers);
  const [removing, setRemoving] = useState(null);
  const [notice, setNotice] = useState('');

  function refresh(message) {
    setNotice(message);
    registered.reload();
    onChanged();
  }

  return (
    <section className="panel" aria-labelledby="session-title">
      <h2 id="session-title">{session.time} {session.lesson}</h2>
      <p className="muted">{dateLabel(session.date)}, {durationLabel(session.durationMinutes)}, {session.room}, {session.trainer}</p>
      {notice && <SuccessMessage>{notice}</SuccessMessage>}
      <Resource resource={registered}>
        {({ capacity, members }) => {
          const waiting = members.filter((member) => member.isWaiting).length;
          // Ders günü gelmeden yoklama açılmaz; aynı kuralı API de denetler.
          const canMark = session.date <= studioDate();
          const marked = members.filter((member) => member.attended !== null).length;
          return (
            <>
              <p className="capacity">
                <strong>{members.length - waiting}/{capacity}</strong> yer dolu{waiting > 0 && `, ${waiting} kişi bekliyor`}
              </p>
              <Meter value={members.length} max={capacity} />
              {marked > 0 && <p className="muted">Yoklama: {members.filter((member) => member.attended).length} geldi, {members.filter((member) => member.attended === false).length} gelmedi</p>}
              {members.length ? (
                <ol className="people">
                  {members.map((member) => (
                    <li key={member.memberId}>
                      <a className="person cell-name" href={`#member/${member.memberId}`}><Avatar name={member.name} /><span>{member.name} <span className="cell-no">#{member.memberId}</span></span></a>
                      {member.isWaiting && <span className="badge unpaid">Beklemede</span>}
                      {/* Kontenjan sonradan küçülürse işaretli üye beklemeye düşebilir; işareti geri alınabilsin. */}
                      {canMark && (!member.isWaiting || member.attended !== null) && <Attendance sessionId={session.id} member={member} loading={registered.loading} onSaved={() => { setNotice(''); registered.reload(); }} />}
                      <button
                        className="text-button is-danger"
                        aria-label={`${member.name} (#${member.memberId}): Kaydı kaldır`}
                        onClick={() => { setNotice(''); setRemoving(member); }}
                      >
                        Kaydı kaldır
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="muted">Bu oturuma henüz kimse kayıtlı değil.</p>
              )}
              <Resource resource={allMembers} emptyIcon="members" emptyTitle="Henüz üye yok" empty="Kayıt için önce üye ekleyin.">
                {(all) => {
                  // Zaten kayıtlı üyeler seçeneklerden çıkarılır; aynı kuralı API de denetler.
                  const options = all
                    .filter((member) => !members.some((item) => item.memberId === member.id))
                    .map((member) => ({ id: member.id, name: `${member.name} (#${member.id})` }));
                  // Kayıt eklenip silinince eski seçenekler gösterilmez; aynı üye yanlışlıkla yeniden gönderilmez.
                  // Yoklamada mesaj (notice) yoktur: üye listesi değişmediği için form yerinde kalır.
                  if (registered.loading && notice) return <p className="muted">Liste yenileniyor…</p>;
                  if (!options.length) return <p className="muted">Tüm üyeler bu oturuma kayıtlı.</p>;
                  return (
                    <EditForm
                      key={members.map((member) => member.memberId).join()}
                      initial={{ memberId: '' }}
                      fields={[{
                        name: 'memberId',
                        label: 'Üye',
                        type: 'select',
                        required: true,
                        options,
                        help: members.length >= capacity ? 'Kontenjan dolu. Yeni kayıt bekleme listesine girer.' : undefined,
                      }]}
                      label="Oturuma kaydet"
                      onEdit={() => setNotice('')}
                      onSave={async ({ memberId }) => {
                        const saved = await addSessionMember(session.id, memberId);
                        const added = saved.members.find((member) => member.memberId === Number(memberId));
                        refresh(`${added.name} ${added.isWaiting ? 'bekleme listesine eklendi' : 'oturuma kaydedildi'}.`);
                      }}
                    />
                  );
                }}
              </Resource>
            </>
          );
        }}
      </Resource>
      {removing && (
        <ConfirmDialog
          title="Oturum kaydı kaldırılsın mı?"
          confirmLabel="Kaydı kaldır"
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await removeSessionMember(session.id, removing.memberId);
            setRemoving(null);
            refresh(`${removing.name} bu oturumdan çıkarıldı.`);
          }}
        >
          Yalnızca <strong>{removing.name}</strong> için {session.time} {session.lesson} kaydı kalkar. Üye, oturum ve
          diğer kayıtlar kalır. Bekleyen varsa sıradaki kişi yerini alır.
        </ConfirmDialog>
      )}
    </section>
  );
}

// sessionId adresten gelir (#registrations/3); App.jsx sayfaya özellik olarak verir.
export default function RegistrationsPage({ sessionId }) {
  const [pickedDate, setPickedDate] = useState(null);
  // Yenile düğmesi bu sayıyı artırır; katılımcı bölümü baştan açılır ve verisini yeniden ister.
  const [revision, setRevision] = useState(0);
  const loadSelected = useCallback((options) => getSessionById(sessionId, options), [sessionId]);
  const selected = useResource(sessionId ? loadSelected : null);
  // Adreste oturum varsa onun günü gösterilir; Geri tuşunda liste ve oturum aynı günde kalır.
  const date = selected.data?.date ?? pickedDate ?? (selected.loading ? null : studioDate());
  const loadSessions = useCallback((options) => getSessions({ date }, options), [date]);
  const sessions = useResource(date ? loadSessions : null);
  // Oturum seçilmediyse sıradaki ders açılır. Saat, sayfa açılırken alınır; işlem sürerken seçim kendiliğinden değişmez.
  const [openedAt] = useState(studioMinutes);
  const list = sessions.data || [];
  const next = date === studioDate() ? list.find((session) => toMinutes(session.time) >= openedAt) ?? list.at(-1) : list[0];
  const current = sessionId ? selected.data : next;

  return (
    <>
      <PageHeading title="Ders Kayıtları" description="Üyeleri oturumlara kaydedin, ders günü yoklamayı alın.">
        <RefreshButton onClick={() => { sessions.reload(); selected.reload(); setRevision((v) => v + 1); }} />
      </PageHeading>
      <section className="filters" aria-label="Oturum tarihi">
        <label className="field">
          <span>Tarih</span>
          <input
            type="date"
            value={date || ''}
            min="0001-01-02"
            max="9999-12-31"
            onChange={(event) => {
              if (!event.target.value) return;
              setPickedDate(event.target.value);
              window.location.hash = 'registrations';
            }}
          />
        </label>
      </section>
      <div className={sessionId || !sessions.data || current ? 'split' : undefined}>
        <section className="panel" aria-labelledby="sessions-title">
          <h2 id="sessions-title">Oturumlar</h2>
          <Resource
            resource={date ? sessions : selected}
            emptyIcon="calendar"
            emptyTitle="Bu tarihte ders yok"
            empty="Başka bir tarih seçin veya Genel Bakış sayfasından oturum ekleyin."
          >
            {(data) => date && (
              <ul className="session-picker">
                {data.map((session) => (
                  <li key={session.id}>
                    <a href={`#registrations/${session.id}`} onClick={() => setPickedDate(date)} aria-current={session.id === current?.id ? 'true' : undefined}>
                      <span className="cell-time">{session.time}</span>
                      <span><span className="lesson-tag"><LessonDot lesson={session.lesson} />{session.lesson}</span><small>{session.room}, {session.trainer}</small><small>{seatsLabel(session)}</small><Meter value={session.memberCount} max={session.capacity} /></span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Resource>
        </section>
        {current
          ? <SessionMembers key={`${current.id}:${revision}`} session={current} onChanged={sessions.reload} />
          : <ErrorMessage error={selected.error} retry={selected.reload} />}
      </div>
    </>
  );
}
