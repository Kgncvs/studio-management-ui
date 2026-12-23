// Ekleme ve düzenleme formlarını sağdan açılan bir çekmecede gösterir.
import { useId, useLayoutEffect, useRef } from 'react';
import Icon from './Icon.jsx';

export default function Drawer({ title, description, onClose, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    // showModal odağı çekmecede tutar; close, odağı açan düğmeye geri verir.
    dialog.showModal();
    return () => {
      dialog.close();
      // Çekmece başka sayfadan açıldıysa geri dönülecek düğme yoktur; odak sayfa başlığına gider.
      if (document.activeElement === document.body) document.querySelector('main h1')?.focus();
    };
  }, []);

  // Kayıt sürerken kapanırsa olası hata görünmez; bu yüzden yanıt gelene kadar açık kalır.
  const isSaving = () => Boolean(dialogRef.current?.querySelector('.edit-form > fieldset:disabled'));
  const requestClose = () => { if (!isSaving()) onClose(); };

  return <dialog ref={dialogRef} className="drawer" aria-labelledby={titleId}
    onCancel={(event) => { if (event.target === dialogRef.current) { event.preventDefault(); requestClose(); } }}
    onClose={() => {
      if (!dialogRef.current || dialogRef.current.open) return;
      if (isSaving()) dialogRef.current.showModal();
      else onClose();
    }}>
    <header className="drawer-head">
      <div><h2 id={titleId}>{title}</h2>{description && <p className="muted">{description}</p>}</div>
      <button type="button" className="icon-button" aria-label="Kapat" onClick={requestClose}><Icon name="close" /></button>
    </header>
    {children}
  </dialog>;
}
