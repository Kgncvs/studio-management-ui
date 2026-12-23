// Salon, eğitmen ve ders türlerini ortak bir yapıyla listeler, ekler, düzenler ve siler.
import { useCallback, useState } from 'react';
import { money } from '../api.js';
import {
  createLessonType,
  createRoom,
  deleteLessonType,
  deleteRoom,
  getLessonTypes,
  getRooms,
  updateLessonType,
  updateRoom,
} from '../services/catalog.service.js';
import {
  createTrainer,
  deleteTrainer,
  getTrainerFee,
  getTrainers,
  updateTrainer,
  updateTrainerFee,
} from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource, SuccessMessage } from '../components/Feedback.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Drawer from '../components/Drawer.jsx';
import EditForm, { amountField, nameField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';
import LessonDot from '../components/LessonDot.jsx';
import { initials } from '../utils/initials.js';
import { lessonColor } from '../utils/lessonColor.js';

const capacityField = {
  name: 'capacity',
  label: 'Kontenjan',
  type: 'number',
  min: 1,
  max: 200,
  step: 1,
  required: true,
  inputMode: 'numeric',
  help: 'Kontenjan dolunca yeni kayıtlar bekleme listesine girer.',
};

// Sayfa türüne göre başlık, servisler ve form alanları seçilir; ekranın geri kalanı ortaktır.
const catalogs = {
  rooms: {
    title: 'Salonlar',
    one: 'Salon',
    icon: 'rooms',
    description: 'Kulüpteki antrenman alanları ve kontenjanları.',
    load: getRooms,
    create: createRoom,
    update: updateRoom,
    remove: deleteRoom,
    empty: { name: '', capacity: 10 },
    fields: () => [nameField('Salon adı'), capacityField],
    rule: 'Salona bağlı oturum varsa silinemez; önce oturumları başka bir salona taşıyın.',
  },
  trainers: {
    title: 'Eğitmenler',
    one: 'Eğitmen',
    icon: 'trainers',
    description: 'Eğitmen kadrosu ve saatlik ücret bilgileri.',
    load: getTrainers,
    create: createTrainer,
    update: updateTrainer,
    remove: deleteTrainer,
    empty: { name: '', hourlyFee: '' },
    // Var olan eğitmenin ücreti ayrı çekmecede değişir.
    fields: (isNew) => [nameField('Eğitmen adı'), ...(isNew ? [amountField('hourlyFee', 'Saatlik ücret (₺)')] : [])],
    rule: 'Eğitmene bağlı oturum varsa silinemez; önce oturumlara başka bir eğitmen atayın.',
  },
  lessons: {
    title: 'Ders Türleri',
    one: 'Ders türü',
    icon: 'lessons',
    description: 'Program ve üye kayıtlarında kullanılan dersler.',
    load: getLessonTypes,
    create: createLessonType,
    update: updateLessonType,
    remove: deleteLessonType,
    empty: { name: '' },
    fields: () => [nameField('Ders türü adı')],
    rule: 'Ders türüne bağlı oturum veya üye kaydı varsa silinemez.',
  },
};

function TrainerFee({ trainer, onClose }) {
  const loadFee = useCallback((options) => getTrainerFee(trainer.id, options), [trainer.id]);
  const fee = useResource(loadFee);
  const [notice, setNotice] = useState('');
  return (
    <Drawer title={`${trainer.name}, saatlik ücret`} description="Saatlik çalışma ücreti. Üye aidatından bağımsızdır." onClose={onClose}>
      {notice && <SuccessMessage>{notice}</SuccessMessage>}
      <Resource resource={fee}>
        {(data) => (
          <>
            <p className="amount-display">
              {money(data.hourlyFee)} <small>/ saat</small>
            </p>
            <EditForm
              initial={{ hourlyFee: data.hourlyFee }}
              fields={[amountField('hourlyFee', 'Saatlik ücret (₺)')]}
              onEdit={() => setNotice('')}
              onSave={async (values) => {
                await updateTrainerFee(trainer.id, values.hourlyFee);
                setNotice('Eğitmenin saatlik ücreti güncellendi.');
                fee.reload();
              }}
            />
          </>
        )}
      </Resource>
    </Drawer>
  );
}

export default function CatalogPage({ kind }) {
  const config = catalogs[kind];
  const items = useResource(config.load);
  // Açık pencere: { type: 'edit' | 'fee' | 'delete', item }. Yeni kayıtta item boştur.
  const [open, setOpen] = useState(null);
  const [notice, setNotice] = useState('');
  const show = (type, item) => { setNotice(''); setOpen({ type, item }); };
  const close = () => setOpen(null);
  const finish = (message) => { close(); setNotice(message); items.reload(); };
  const { type, item } = open || {};

  return (
    <>
      <PageHeading title={config.title} description={config.description}>
        <button className="button secondary" onClick={items.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button className="button primary" onClick={() => show('edit')}>
          <Icon name="plus" size={18} />
          {config.one} ekle
        </button>
      </PageHeading>
      {notice && <SuccessMessage>{notice}</SuccessMessage>}
      <Resource resource={items} emptyIcon={config.icon} emptyTitle="Henüz kayıt yok" empty={`${config.one} ekle düğmesiyle ilk kaydı oluşturun.`}>
        {(data) => (
          <ul className="catalog">
            {data.map((entry) => (
              <li key={entry.id} className="catalog-card">
                <div className="catalog-name">
                  <span className={`catalog-mark ${kind === 'lessons' ? `lesson-${lessonColor(entry.name)}` : ''}`} aria-hidden="true">
                    {kind === 'rooms' && <Icon name="rooms" />}
                    {kind === 'lessons' && <LessonDot lesson={entry.name} />}
                    {kind === 'trainers' && initials(entry.name)}
                  </span>
                  <div>
                    <h2>{entry.name}</h2>
                    {kind === 'rooms' && <p className="catalog-detail">Kontenjan {entry.capacity} kişi</p>}
                  </div>
                </div>
                <div className="row-actions">
                  <button className="text-button" aria-label={`${entry.name}: Düzenle`} onClick={() => show('edit', entry)}>Düzenle</button>
                  {kind === 'trainers' && <button className="text-button" aria-label={`${entry.name}: Saatlik ücret`} onClick={() => show('fee', entry)}>Saatlik ücret</button>}
                  <button className="text-button is-danger" aria-label={`${entry.name}: Sil`} onClick={() => show('delete', entry)}>Sil</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Resource>

      {type === 'edit' && (
        <Drawer title={item ? `${config.one} bilgilerini düzenle` : `Yeni ${config.one.toLocaleLowerCase('tr-TR')}`} onClose={close}>
          <EditForm
            initial={item || config.empty}
            fields={config.fields(!item)}
            label={item ? 'Değişiklikleri kaydet' : `${config.one} ekle`}
            onCancel={close}
            onSave={async (values) => {
              const saved = await (item ? config.update(item.id, values) : config.create(values));
              finish(`${saved.name} kaydedildi.`);
            }}
          />
        </Drawer>
      )}
      {type === 'fee' && <TrainerFee trainer={item} onClose={close} />}
      {type === 'delete' && (
        <ConfirmDialog
          title={`${config.one} silinsin mi?`}
          onClose={close}
          onConfirm={async () => {
            await config.remove(item.id);
            finish(`${item.name} silindi.`);
          }}
        >
          <strong>{item.name}</strong> kalıcı olarak silinir. {config.rule}
        </ConfirmDialog>
      )}
    </>
  );
}
