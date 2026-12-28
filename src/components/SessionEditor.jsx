// Oturum ekleme, düzenleme ve silme çekmecesi. Ana sayfadaki ders programından açılır.
import { useCallback, useState } from 'react';
import { dateLabel, studioDate } from '../api.js';
import { getLessonTypes } from '../services/catalog.service.js';
import { createSession, deleteSession, getSessionById, updateSession } from '../services/session.service.js';
import { getTrainers } from '../services/trainer.service.js';
import { seatsLabel } from '../utils/seats.js';
import useResource from '../hooks/useResource.js';
import { Resource } from './Feedback.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import Drawer from './Drawer.jsx';
import EditForm from './EditForm.jsx';
import Icon from './Icon.jsx';

function SessionForm({ session, rooms, onSaved, onCancel }) {
  const lessons = useResource(getLessonTypes);
  const trainers = useResource(getTrainers);
  const initial = {
    date: session.date || studioDate(),
    time: session.time?.replace('.', ':') || '19:00',
    lessonTypeId: session.lessonTypeId || '',
    roomId: session.roomId || '',
    trainerId: session.trainerId || '',
    durationMinutes: session.durationMinutes || 60,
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
                  { name: 'durationMinutes', label: 'Süre (dakika)', type: 'number', required: true, min: 15, max: 240, step: 1, inputMode: 'numeric' },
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

// session.id varsa var olan oturum düzenlenir, yoksa seçili tarihe yeni oturum eklenir.
export default function SessionEditor({ session, date, rooms, onSaved, onDeleted, onClose }) {
  return (
    <Drawer title={session.id ? 'Oturumu düzenle' : 'Yeni oturum'} onClose={onClose}>
      <Resource resource={rooms} emptyIcon="rooms" emptyTitle="Henüz salon yok" empty="Oturum oluşturmak için önce Salonlar sayfasından salon ekleyin.">
        {(roomOptions) =>
          session.id ? (
            <ExistingSession id={session.id} rooms={roomOptions} onSaved={onSaved} onDeleted={onDeleted} onCancel={onClose} />
          ) : (
            <SessionForm session={{ date }} rooms={roomOptions} onSaved={onSaved} onCancel={onClose} />
          )
        }
      </Resource>
    </Drawer>
  );
}
