// Aidat kayıtlarını döneme ve duruma göre listeler; ekler, durumunu değiştirir ve siler.
import { useCallback, useState } from 'react';
import { dateLabel, money, studioDate } from '../api.js';
import { periodLabel } from '../utils/dates.js';
import { createMemberDue, createPeriodDues, deleteMemberDue, getDues, getMembers, updateMemberDue } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource, SuccessMessage } from '../components/Feedback.jsx';
import Avatar from '../components/Avatar.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Drawer from '../components/Drawer.jsx';
import DueBadge from '../components/DueBadge.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';

const paidField = { name: 'isPaid', label: 'Ödendi', type: 'checkbox' };

function NewDue({ period, onSaved, onClose }) {
  const members = useResource(getMembers);
  return (
    <Drawer title="Aidat ekle" description="Aynı üye ve dönem için yalnızca bir kayıt olabilir." onClose={onClose}>
      <Resource resource={members} emptyIcon="members" emptyTitle="Henüz üye yok" empty="Aidat için önce üye ekleyin.">
        {(items) => (
          <EditForm
            initial={{ memberId: '', period: period || studioDate().slice(0, 7), amount: '', isPaid: false }}
            fields={[
              {
                name: 'memberId',
                label: 'Üye',
                type: 'select',
                required: true,
                options: items.map((member) => ({ id: member.id, name: `${member.name} (#${member.id}), aylık ${money(member.monthlyFee)}` })),
              },
              { name: 'period', label: 'Dönem', type: 'month', required: true, min: '0001-01', max: '9999-12' },
              { ...amountField('amount', 'Tutar (₺)'), required: false, help: 'Boş bırakırsanız üyenin aylık aidatı kullanılır.' },
              paidField,
            ]}
            label="Aidat ekle"
            onCancel={onClose}
            onSave={async ({ memberId, ...values }) => {
              const saved = await createMemberDue(memberId, values);
              onSaved(saved, items.find((member) => member.id === saved.memberId)?.name);
            }}
          />
        )}
      </Resource>
    </Drawer>
  );
}

export default function DuesPage() {
  const [period, setPeriod] = useState(studioDate().slice(0, 7));
  const [isPaid, setIsPaid] = useState('');
  const loadDues = useCallback((options) => getDues({ period, isPaid }, options), [period, isPaid]);
  // Bazı tarayıcılarda dönem elle yazılır; yarım yazılmış dönem için istek gönderilmez.
  const validPeriod = !period || /^\d{4}-(0[1-9]|1[0-2])$/.test(period);
  const dues = useResource(validPeriod ? loadDues : null);
  // Açık pencere: { type: 'new' | 'edit' | 'delete', due }.
  const [open, setOpen] = useState(null);
  const [notice, setNotice] = useState('');
  // Satırdaki durum değişikliğinin mesajı; odak satırda kaldığı için SuccessMessage kullanılmaz.
  const [marked, setMarked] = useState('');
  const [failure, setFailure] = useState(null);
  const [busy, setBusy] = useState(false);
  const { type, due } = open || {};

  const clearMessages = () => { setNotice(''); setMarked(''); setFailure(null); };
  const show = (nextType, item) => { clearMessages(); setOpen({ type: nextType, due: item }); };
  const close = () => setOpen(null);
  const finish = (message) => { close(); setNotice(message); dues.reload(); };

  async function toggle(item) {
    // Düğme kapatılmaz, böylece odak yerinde kalır; süren istek varken ikinci tıklama yok sayılır.
    if (busy) return;
    clearMessages();
    setBusy(true);
    try {
      await updateMemberDue(item.memberId, item.period, { amount: item.amount, isPaid: !item.isPaid });
      setMarked(`${item.memberName}, ${periodLabel(item.period)}: ${item.isPaid ? 'bekliyor' : 'ödendi'} olarak işaretlendi.`);
      dues.reload();
    } catch (error) {
      setFailure(error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading title="Aidatlar" description="Dönem aidatlarını ekleyin, ödenenleri ve bekleyenleri takip edin.">
        <button className="button secondary" onClick={dues.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button className="button secondary" onClick={() => show('period')}>
          <Icon name="members" size={18} />
          Tüm üyelere aidat aç
        </button>
        <button className="button primary" onClick={() => show('new')}>
          <Icon name="plus" size={18} />
          Aidat ekle
        </button>
      </PageHeading>
      {notice && <SuccessMessage>{notice}</SuccessMessage>}
      <div role="status">{marked && <p className="success">{marked}</p>}</div>
      <ErrorMessage error={failure} />
      <section className="filters" aria-label="Aidat filtreleri">
        <label className="field">
          <span>Dönem</span>
          <input type="month" value={period} min="0001-01" max="9999-12" aria-invalid={validPeriod ? undefined : true} aria-describedby={validPeriod ? undefined : 'period-problem'} onChange={(event) => setPeriod(event.target.value)} />
          {!validPeriod && <span className="field-problem" id="period-problem">Yıl-ay olarak yazın, örneğin 2026-12.</span>}
        </label>
        <label className="field">
          <span>Durum</span>
          <select value={isPaid} onChange={(event) => setIsPaid(event.target.value)}>
            <option value="">Tümü</option>
            <option value="true">Ödendi</option>
            <option value="false">Bekliyor</option>
          </select>
        </label>
        <button className="button secondary" onClick={() => { setPeriod(''); setIsPaid(''); }}>Tüm kayıtlar</button>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <h2>{!period ? 'Tüm dönemler' : validPeriod ? periodLabel(period) : 'Dönem seçilmedi'}</h2>
          {dues.data && <p className="muted">{dues.data.length} kayıt</p>}
        </div>
        <Resource
          resource={dues}
          emptyIcon="dues"
          emptyTitle="Bu seçimde aidat kaydı yok"
          empty="Başka bir dönem seçin veya yeni aidat ekleyin."
          emptyAction={<button className="button secondary" onClick={() => show('new')}><Icon name="plus" size={18} />Aidat ekle</button>}
        >
          {(data) => (
            <table className="money-table">
              <caption className="sr-only">Aidat kayıtları</caption>
              <thead>
                <tr>
                  <th scope="col">Üye</th>
                  <th scope="col">Dönem</th>
                  <th scope="col">Durum</th>
                  <th scope="col">Ödeme tarihi</th>
                  <th scope="col" className="cell-amount">Tutar</th>
                  <th scope="col">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item) => {
                  const label = `${item.memberName} (#${item.memberId}), ${periodLabel(item.period)}`;
                  return (
                    <tr key={`${item.memberId}:${item.period}`}>
                      <td className="cell-name"><a className="person" href={`#dues/${item.memberId}`}><Avatar name={item.memberName} /><span>{item.memberName} <span className="cell-no">#{item.memberId}</span></span></a></td>
                      <td className="cell-period">{periodLabel(item.period)}</td>
                      <td className="cell-status"><DueBadge isPaid={item.isPaid} /></td>
                      <td className="cell-paid">{item.paidOn ? dateLabel(item.paidOn) : <span className="muted">Yok</span>}</td>
                      <td className="cell-amount">{money(item.amount)}</td>
                      <td className="cell-actions">
                        <div className="row-actions">
                          <button className="text-button" aria-label={`${label}: ${item.isPaid ? 'Bekliyor yap' : 'Ödendi yap'}`} onClick={() => toggle(item)}>{item.isPaid ? 'Bekliyor yap' : 'Ödendi yap'}</button>
                          <button className="text-button" aria-label={`${label}: Düzenle`} onClick={() => show('edit', item)}>Düzenle</button>
                          <button className="text-button is-danger" aria-label={`${label}: Sil`} onClick={() => show('delete', item)}>Sil</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Resource>
      </section>

      {type === 'new' && (
        <NewDue
          period={validPeriod ? period : ''}
          onClose={close}
          onSaved={(saved, name) => {
            // Yeni kayıt listede görünsün diye filtre onun dönemine alınır.
            setPeriod(saved.period);
            setIsPaid('');
            finish(`${name}, ${periodLabel(saved.period)} aidatı eklendi: ${money(saved.amount)}.`);
          }}
        />
      )}
      {type === 'period' && (
        <Drawer
          title="Tüm üyelere aidat aç"
          description="Aylık aidatı tanımlı her üyeye bekleyen kayıt açılır. Bu dönemde kaydı olan üyeler atlanır, tutarları değişmez."
          onClose={close}
        >
          <EditForm
            initial={{ period: (validPeriod && period) || studioDate().slice(0, 7) }}
            fields={[{ name: 'period', label: 'Dönem', type: 'month', required: true, min: '0001-01', max: '9999-12' }]}
            label="Aidatları aç"
            onCancel={close}
            onSave={async (values) => {
              const result = await createPeriodDues(values.period);
              setPeriod(result.period);
              setIsPaid('');
              finish([
                `${periodLabel(result.period)}: ${result.created} aidat açıldı, toplam ${money(result.createdTotal)}.`,
                result.alreadyRecorded > 0 && `${result.alreadyRecorded} üyenin kaydı zaten vardı.`,
                result.withoutFee > 0 && `${result.withoutFee} üyenin aylık aidatı 0 olduğu için kayıt açılmadı.`,
              ].filter(Boolean).join(' '));
            }}
          />
        </Drawer>
      )}
      {type === 'edit' && (
        <Drawer title="Aidatı düzenle" description={`${due.memberName}, ${periodLabel(due.period)}`} onClose={close}>
          <EditForm
            initial={{ amount: due.amount, isPaid: due.isPaid }}
            fields={[amountField('amount', 'Tutar (₺)'), paidField]}
            onCancel={close}
            onSave={async (values) => {
              await updateMemberDue(due.memberId, due.period, values);
              finish(`${due.memberName}, ${periodLabel(due.period)} aidatı güncellendi.`);
            }}
          />
        </Drawer>
      )}
      {type === 'delete' && (
        <ConfirmDialog
          title="Aidat kaydı silinsin mi?"
          confirmLabel="Aidatı sil"
          onClose={close}
          onConfirm={async () => {
            await deleteMemberDue(due.memberId, due.period);
            finish(`${due.memberName}, ${periodLabel(due.period)} aidatı silindi.`);
          }}
        >
          <strong>{due.memberName}</strong>, {periodLabel(due.period)}, {money(due.amount)} kaydı kalıcı olarak silinir.
          {due.isPaid && ' Bu tutar tahsilat raporundan da düşer.'} Üye ve diğer dönemler kalır.
        </ConfirmDialog>
      )}
    </>
  );
}
