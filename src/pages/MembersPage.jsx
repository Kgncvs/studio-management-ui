// Üye listesini, aramayı ve üye ekleme veya düzenleme ekranını yönetir.
import { useCallback, useRef, useState } from 'react';
import { money } from '../api.js';
import { createMember, deleteMember, getMemberById, getMembers, updateMember } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { EmptyState, PageHeading, Resource, SuccessMessage } from '../components/Feedback.jsx';
import Avatar from '../components/Avatar.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Drawer from '../components/Drawer.jsx';
import EditForm, { nameField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';

function MemberEditor({ id, onSaved, onCancel }) {
  const loadMember = useCallback((options) => getMemberById(id, options), [id]);
  const member = useResource(id ? loadMember : null);
  const form = (data) => (
    <EditForm
      initial={{ name: data.name }}
      fields={[nameField('Üye adı', 2)]}
      label={id ? 'Üyeyi güncelle' : 'Üyeyi ekle'}
      onCancel={onCancel}
      onSave={async (values) => {
        // Üye numarası varsa mevcut kaydı güncelleriz, yoksa yeni üye ekleriz.
        const saved = await (id ? updateMember(id, values.name) : createMember(values.name));
        onSaved(saved);
      }}
    />
  );
  return (
    <Drawer title={id ? 'Üye bilgilerini düzenle' : 'Yeni üye'} onClose={onCancel}>
      {id ? <Resource resource={member}>{form}</Resource> : form({ name: '' })}
    </Drawer>
  );
}
export default function MembersPage({ startCreating = false }) {
  // Sayfa listeyi getMembers ile ister; yükleme ve hata durumlarını useResource izler.
  const members = useResource(getMembers);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(startCreating ? {} : null);
  const [deleting, setDeleting] = useState(null);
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
        <button className="button secondary" onClick={members.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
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
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Üye silinsin mi?"
          confirmLabel="Üyeyi sil"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await deleteMember(deleting.id);
            setDeleting(null);
            setNotice(`${deleting.name} (#${deleting.id}) silindi.`);
            members.reload();
          }}
        >
          <strong>{deleting.name} (#{deleting.id})</strong> kalıcı olarak silinir. Ders kayıtları, oturum kayıtları ve
          bekleyen aidatları da silinir. Aynı adlı başka üyeler etkilenmez. Ödenmiş aidatı
          olan üye silinemez.
        </ConfirmDialog>
      )}
      <section className="panel">
        <div className="panel-heading">
          <h2>{members.data ? `${members.data.length} üye` : 'Üye listesi'}</h2>
          <label className="field search-field">
            <span>Üye ara</span>
            <input
              ref={searchRef}
              type="search"
              placeholder="Ad veya üye no…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
        <Resource
          resource={members}
          emptyIcon="members"
          emptyTitle="Henüz üye yok"
          empty="Yeni üye düğmesiyle ilk kaydı oluşturun."
        >
          {(data) => {
            const term = query.trim().replace(/^#/, '').toLocaleLowerCase('tr-TR');
            const filtered = data.filter(
              (member) =>
                member.name.toLocaleLowerCase('tr-TR').includes(term) || String(member.id) === term,
            );
            return <>
              <p className="sr-only" role="status">{term && `${filtered.length} üye bulundu`}</p>
              {filtered.length ? (
              <div>
                <table className="member-table">
                  <caption className="sr-only">Üye listesi</caption>
                  <thead>
                    <tr>
                      <th scope="col">Üye</th>
                      <th scope="col">Üye no</th>
                      <th scope="col">Aylık aidat</th>
                      <th scope="col">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((member) => (
                      <tr key={member.id}>
                        <td className="cell-name"><a className="person" href={`#member/${member.id}`}><Avatar name={member.name} />{member.name}</a></td>
                        <td className="cell-no">#{member.id}</td>
                        <td className="cell-fee">{money(member.monthlyFee)}</td>
                        <td>
                          <div className="row-actions">
                            <a className="text-button" href={`#member/${member.id}`} aria-label={`${member.name} (#${member.id}): Profil`}>Profil</a>
                            <button
                              className="text-button"
                              onClick={() => {
                                setEditing(member);
                                setNotice('');
                              }}
                              aria-label={`${member.name} bilgilerini düzenle`}
                            >
                              Düzenle
                            </button>
                            <button
                              className="text-button is-danger"
                              onClick={() => {
                                setDeleting(member);
                                setNotice('');
                              }}
                              aria-label={`${member.name} (#${member.id}): Sil`}
                            >
                              Sil
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="Eşleşen üye yok" text="Adın bir bölümünü veya tam üye numarasını yazın.">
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
