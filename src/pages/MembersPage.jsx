// Üye listesini, aramayı, sıralamayı ve üye ekleme veya düzenleme ekranını yönetir.
import { useCallback, useRef, useState } from 'react';
import { dateLabel, money, studioDate } from '../api.js';
import { createMember, deleteMember, getMemberById, getMembers, updateMember } from '../services/member.service.js';
import { memberSorts, sortMembers } from '../utils/memberSort.js';
import { phoneLabel } from '../utils/phone.js';
import useResource from '../hooks/useResource.js';
import { EmptyState, PageHeading, RefreshButton, Resource, SuccessMessage } from '../components/Feedback.jsx';
import Avatar from '../components/Avatar.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Drawer from '../components/Drawer.jsx';
import EditForm, { amountField, nameField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';

function MemberEditor({ id, onSaved, onDeleted, onCancel }) {
  const loadMember = useCallback((options) => getMemberById(id, options), [id]);
  const member = useResource(id ? loadMember : null);
  const [confirming, setConfirming] = useState(false);
  const form = (data) => (
    <EditForm
      initial={{ name: data.name, phone: phoneLabel(data.phone), joinedOn: data.joinedOn || '', monthlyFee: data.monthlyFee }}
      fields={[
        nameField('Üye adı', 2),
        { ...amountField('monthlyFee', 'Aylık aidat (₺)'), help: id ? 'Yeni açılacak aidatlarda kullanılır; açılmış aidat kayıtları değişmez.' : 'Üyenin her ay ödeyeceği tutar. Ücretsiz üye için 0 yazın.' },
        { name: 'phone', label: 'Telefon', type: 'tel', maxLength: 25, autoComplete: 'off', help: 'İsteğe bağlı, örnek: 0500 123 45 67' },
        { name: 'joinedOn', label: 'Üyelik başlangıcı', type: 'date', min: '1950-01-01', max: studioDate(), help: id ? undefined : 'Boş bırakılırsa bugün yazılır.' },
      ]}
      label={id ? 'Üyeyi güncelle' : 'Üyeyi ekle'}
      onCancel={onCancel}
      onSave={async (values) => {
        // Üye numarası varsa mevcut kaydı güncelleriz, yoksa yeni üye ekleriz.
        const saved = await (id ? updateMember(id, values) : createMember(values));
        onSaved(saved);
      }}
    />
  );
  return (
    <Drawer title={id ? 'Üye bilgilerini düzenle' : 'Yeni üye'} onClose={onCancel}>
      {id ? (
        <Resource resource={member}>
          {(data) => (
            <>
              {form(data)}
              <div className="drawer-extra">
                <a className="button secondary" href={`#member/${id}`}><Icon name="trainers" size={18} />Üye profili</a>
                <button type="button" className="text-button is-danger" onClick={() => setConfirming(true)}>Üyeyi sil</button>
              </div>
              {confirming && (
                <ConfirmDialog
                  title="Üye silinsin mi?"
                  confirmLabel="Üyeyi sil"
                  onClose={() => setConfirming(false)}
                  onConfirm={async () => {
                    await deleteMember(id);
                    onDeleted(data);
                  }}
                >
                  <strong>{data.name} (#{id})</strong> kalıcı olarak silinir. Ders kayıtları, oturum kayıtları ve
                  bekleyen aidatları da silinir. Aynı adlı başka üyeler etkilenmez. Ödenmiş aidatı
                  olan üye silinemez.
                </ConfirmDialog>
              )}
            </>
          )}
        </Resource>
      ) : form({ name: '', monthlyFee: '', joinedOn: studioDate() })}
    </Drawer>
  );
}
export default function MembersPage({ startCreating = false }) {
  // Sayfa listeyi getMembers ile ister; yükleme ve hata durumlarını useResource izler.
  const members = useResource(getMembers);
  const [query, setQuery] = useState('');
  const [sortId, setSortId] = useState('name');
  const [editing, setEditing] = useState(startCreating ? {} : null);
  const [notice, setNotice] = useState('');
  const searchRef = useRef(null);
  function closeEditor() {
    setEditing(null);
    // Sayfa yenilenince form yeniden açılmasın diye adresteki "new" silinir.
    if (window.location.hash === '#members/new') window.history.replaceState(null, '', '#members');
  }
  return (
    <>
      <PageHeading
        title="Üyeler"
        description="Üye bilgilerini görüntüleyin, yeni üyelerinizi kaydedin."
      >
        <RefreshButton onClick={members.reload} />
        <button
          className="button primary"
          onClick={() => {
            setEditing({});
            setNotice('');
          }}
        >
          <Icon name="plus" size={18} />
          Yeni üye
        </button>
      </PageHeading>
      {notice && <SuccessMessage>{notice}</SuccessMessage>}
      {editing && (
        <MemberEditor
          key={editing.id || 'new'}
          id={editing.id}
          onCancel={closeEditor}
          onSaved={(member) => {
            closeEditor();
            setQuery('');
            setNotice(`${member.name} kaydedildi.`);
            // Kayıt başarılı olunca listeyi API'den yeniden alırız.
            members.reload();
          }}
          onDeleted={(member) => {
            closeEditor();
            setNotice(`${member.name} (#${member.id}) silindi.`);
            members.reload();
          }}
        />
      )}
      <section className="panel">
        <div className="panel-heading">
          <h2>{members.data ? `${members.data.length} üye` : 'Üye listesi'}</h2>
          <div className="list-tools">
            <label className="field">
              <span>Sırala</span>
              <select value={sortId} onChange={(e) => setSortId(e.target.value)}>
                {memberSorts.map((sort) => <option key={sort.id} value={sort.id}>{sort.label}</option>)}
              </select>
            </label>
            <label className="field search-field">
              <span>Üye ara</span>
              <input
                ref={searchRef}
                type="search"
                placeholder="Ad, üye no veya telefon…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          </div>
        </div>
        <Resource
          resource={members}
          emptyIcon="members"
          emptyTitle="Henüz üye yok"
          empty="Yeni üye düğmesiyle ilk kaydı oluşturun."
        >
          {(data) => {
            const term = query.trim().replace(/^#/, '').toLocaleLowerCase('tr-TR');
            // Telefon boşluksuz saklanır; "0500 123" yazılınca da bulunur.
            const digits = /^[+\d\s()-]{4,}$/.test(term) ? term.replace(/[^+\d]/g, '') : '';
            const filtered = sortMembers(data, sortId).filter(
              (member) =>
                member.name.toLocaleLowerCase('tr-TR').includes(term) || String(member.id) === term
                || (digits && member.phone?.includes(digits)),
            );
            return <>
              <p className="sr-only" role="status">{term && `${filtered.length} üye bulundu`}</p>
              {filtered.length ? (
              <div>
                <table className="member-table">
                  <caption className="sr-only">Üye listesi</caption>
                  <thead>
                    <tr>
                      <th scope="col">Sıra</th>
                      <th scope="col">Üye</th>
                      <th scope="col">Üye no</th>
                      <th scope="col">Kayıt tarihi</th>
                      <th scope="col">Aylık aidat</th>
                      <th scope="col"><span className="sr-only">İşlem</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Sıra yalnızca ekrandaki yerdir; aidat ve dersler değişmeyen üye numarasına (id) bağlıdır. */}
                    {filtered.map((member, index) => (
                      <tr key={member.id}>
                        <td className="cell-order">{index + 1}</td>
                        <td className="cell-name"><a className="person" href={`#member/${member.id}`}><Avatar name={member.name} /><span>{member.name}{member.phone && <small className="muted">{phoneLabel(member.phone)}</small>}</span></a></td>
                        <td className="cell-no">#{member.id}</td>
                        <td className="cell-joined">{member.joinedOn ? dateLabel(member.joinedOn) : 'Yok'}</td>
                        <td className="cell-fee">{money(member.monthlyFee)}</td>
                        <td className="cell-edit">
                          <button className="text-button" aria-label={`${member.name} (#${member.id}): Düzenle`} onClick={() => { setEditing(member); setNotice(''); }}>Düzenle</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="Eşleşen üye yok" text="Adın bir bölümünü, tam üye numarasını veya telefonu yazın.">
                <button type="button" className="button secondary" onClick={() => { setQuery(''); searchRef.current?.focus(); }}>
                  Aramayı temizle
                </button>
              </EmptyState>
            )}
            </>;
          }}
        </Resource>
      </section>
    </>
  );
}
