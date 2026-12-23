// Seçilen üyenin ders kayıtlarını, aylık ücretini ve dönem aidatını yönetir.
import { useCallback, useState } from 'react';
import { money, studioDate } from '../api.js';
import { getLessonTypes } from '../services/catalog.service.js';
import {
  getMemberDue,
  getMemberLessons,
  getMemberMonthlyFee,
  getMembers,
  updateMemberDue,
  updateMemberLessons,
  updateMemberMonthlyFee,
} from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { EmptyState, PageHeading, Resource, SuccessMessage } from '../components/Feedback.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import LessonDot from '../components/LessonDot.jsx';
import DueBadge from '../components/DueBadge.jsx';
import Icon from '../components/Icon.jsx';

function Lessons({ memberId }) {
  const options = useResource(getLessonTypes);
  const loadLessons = useCallback((options) => getMemberLessons(memberId, options), [memberId]);
  const lessons = useResource(loadLessons);
  const [notice, setNotice] = useState('');
  return (
    <section className="panel form-panel">
      <h2>Kayıtlı ders türleri</h2>
      <p className="muted">
        Üyenin ders türü kayıtlarıdır; tek bir oturuma katılım listesi değildir.
      </p>
      {notice && <SuccessMessage>{notice}</SuccessMessage>}
      <Resource resource={options}>
        {(items) => (
          <Resource resource={lessons}>
            {(data) => (
              <>
                {data.lessons.length ? (
                  <ul className="selection-summary" aria-label="Kayıtlı dersler">
                    {data.lessons.map((lesson) => (
                      <li key={lesson.id} className="lesson-tag"><LessonDot lesson={lesson.name} />{lesson.name}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="selection-summary">Bu üyenin henüz ders kaydı yok.</p>
                )}
                <EditForm
                  initial={{ lessonTypeIds: data.lessons.map((lesson) => lesson.id) }}
                  fields={[
                    {
                      name: 'lessonTypeIds',
                      label: 'Ders seçimi',
                      type: 'checks',
                      options: items,
                      help: 'Tüm seçimleri kaldırıp kaydetmek, üyenin tüm ders kayıtlarını kaldırır.',
                    },
                  ]}
                  onEdit={() => setNotice('')}
                  onSave={async (values) => {
                    await updateMemberLessons(memberId, values.lessonTypeIds);
                    setNotice('Ders kayıtları güncellendi.');
                    lessons.reload();
                  }}
                />
              </>
            )}
          </Resource>
        )}
      </Resource>
    </section>
  );
}
// Ayın aidatı üye numarası ve dönem bilgisiyle bulunur.
function PeriodDue({ memberId, period }) {
  const loadDue = useCallback(
    (options) => getMemberDue(memberId, period, options),
    [memberId, period],
  );
  const due = useResource(loadDue);
  const [notice, setNotice] = useState('');
  return (
    <>
    {notice && <SuccessMessage>{notice}</SuccessMessage>}
    <Resource resource={due}>
      {(data) => (
        <>
          <div className="due-state">
            <DueBadge isPaid={data.isPaid} isRecorded={data.isRecorded} />
            <strong>{money(data.amount)}</strong>
          </div>
          <p className="muted">
            {data.isRecorded
              ? 'Bu dönemin tutarı ve ödeme durumu kayıtlı.'
              : 'Gösterilen tutar aylık aidat önerisidir. Henüz dönem veya ödeme kaydı oluşmadı.'}
          </p>
          <EditForm
            initial={{ amount: data.amount, isPaid: data.isPaid }}
            fields={[
              amountField('amount', 'Dönem tutarı (₺)'),
              { name: 'isPaid', label: 'Bu dönem ödendi', type: 'checkbox' },
            ]}
            label="Dönem kaydını kaydet"
            onEdit={() => setNotice('')}
            onSave={async (values) => {
              await updateMemberDue(memberId, period, values);
              setNotice('Dönem tutarı ve ödeme durumu kaydedildi.');
              due.reload();
            }}
          />
        </>
      )}
    </Resource>
    </>
  );
}
function Dues({ memberId }) {
  const loadMonthlyFee = useCallback(
    (options) => getMemberMonthlyFee(memberId, options),
    [memberId],
  );
  const monthly = useResource(loadMonthlyFee);
  const [period, setPeriod] = useState(studioDate().slice(0, 7));
  const [notice, setNotice] = useState('');
  const [dueRevision, setDueRevision] = useState(0);
  return (
    <div className="dues-grid">
      <section className="panel form-panel">
        <h2>Aylık aidat tanımı</h2>
        <p className="muted">
          Yeni dönemlere önerilecek tutar. Kaydetmek ödeme kaydı oluşturmaz; kayıtlı dönemleri
          değiştirmez.
        </p>
        {notice && <SuccessMessage>{notice}</SuccessMessage>}
        <Resource resource={monthly}>
          {(data) => (
            <>
              <p className="amount-display">
                {money(data.monthlyFee)} <small>/ ay</small>
              </p>
              <EditForm
                initial={{ monthlyFee: data.monthlyFee }}
                fields={[amountField('monthlyFee', 'Aylık aidat (₺)')]}
                onEdit={() => setNotice('')}
                onSave={async (values) => {
                  await updateMemberMonthlyFee(memberId, values.monthlyFee);
                  setNotice('Aylık aidat tanımı güncellendi.');
                  monthly.reload();
                  setDueRevision((v) => v + 1);
                }}
              />
            </>
          )}
        </Resource>
      </section>
      <section className="panel form-panel">
        <h2>Dönem ödemesi</h2>
        <label className="field period-field">
          <span>Aidat dönemi</span>
          <input
            type="month"
            min="0001-01"
            max="9999-12"
            required
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          />
        </label>
        {/^\d{4}-(0[1-9]|1[0-2])$/.test(period) && Number(period.slice(0, 4)) > 0 ? (
          <PeriodDue key={`${period}:${dueRevision}`} memberId={memberId} period={period} />
        ) : (
          <EmptyState icon="calendar" title="Dönem seçin" text="Ödeme bilgisi için geçerli bir ay ve yıl gerekir." />
        )}
      </section>
    </div>
  );
}
export default function MemberRecordsPage({ kind, memberId }) {
  const members = useResource(getMembers);
  const [revision, setRevision] = useState(0);
  const isDues = kind === 'dues';
  return (
    <>
      <PageHeading
        title={isDues ? 'Üyenin Aidatları' : 'Üyenin Dersleri'}
        description={
          isDues
            ? 'Üyenin aylık aidat tanımını ve dönem ödemesini yönetin.'
            : 'Üyenin ilgilendiği ders türlerini yönetin. Oturum katılımı Ders Kayıtları sayfasındadır.'
        }
      >
        <a className="button secondary" href={isDues ? '#dues' : '#members'}>
          <Icon name="back" size={17} />
          {isDues ? 'Tüm aidatlar' : 'Üyeler'}
        </a>
        {memberId && (
          <a className="button secondary" href={`#member/${memberId}`}>
            <Icon name="trainers" size={17} />
            Üye profili
          </a>
        )}
        <button
          className="button secondary"
          onClick={() => {
            members.reload();
            setRevision((v) => v + 1);
          }}
        >
          <Icon name="refresh" size={17} />
          Yenile
        </button>
      </PageHeading>
      <Resource resource={members} empty="İşlem yapmak için önce Üyeler ekranından üye ekleyin.">
        {(items) => {
          const selected = memberId
            ? items.find((member) => member.id === Number(memberId))
            : items[0];
          return (
            <>
              <section className="filters" aria-label="Üye seçimi">
                <label className="field member-picker">
                  <span>İşlem yapılacak üye</span>
                  <select
                    value={selected?.id || ''}
                    onChange={(e) => {
                      window.location.hash = `${kind}/${e.target.value}`;
                    }}
                  >
                    <option value="" disabled>
                      Üye seçin
                    </option>
                    {items.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} (#{member.id})
                      </option>
                    ))}
                  </select>
                </label>
              </section>
              {selected ? (
                <div key={`${selected.id}:${revision}`}>
                  {isDues ? <Dues memberId={selected.id} /> : <Lessons memberId={selected.id} />}
                </div>
              ) : (
                <EmptyState icon="members" title="Üye bulunamadı" text="Listeden bir üye seçin." />
              )}
            </>
          );
        }}
      </Resource>
    </>
  );
}
