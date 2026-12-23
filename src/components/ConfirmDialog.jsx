// Silmeden önce onay ister; istek başarısız olursa nedenini aynı pencerede gösterir.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { ErrorMessage } from './Feedback.jsx';

// onConfirm silme isteğini gönderir ve başarılı olunca pencereyi kapatır.
export default function ConfirmDialog({ title, children, confirmLabel = 'Sil', onConfirm, onClose }) {
  const dialogRef = useRef(null);
  const errorRef = useRef(null);
  const sending = useRef(false);
  const titleId = useId();
  const textId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => {
      dialog.close();
      // Silinen satırın düğmesi artık yoksa odak sayfa başlığına gider.
      if (document.activeElement === document.body) document.querySelector('main h1')?.focus();
    };
  }, []);

  // İstek sürerken düğmeler kapanır ve odak kaybolur; hata gelince mesaja taşınır.
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);

  async function confirm() {
    // Ekran güncellenmeden gelen ikinci tıklama ikinci isteği göndermez.
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError(null);
    try { await onConfirm(); }
    catch (failure) { setError(failure); }
    finally { sending.current = false; setBusy(false); }
  }

  // Esc'e iki kez basılınca tarayıcı pencereyi kendisi kapatabilir; silme sürüyorsa yeniden açılır.
  function handleNativeClose(event) {
    event.stopPropagation();
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    if (busy) dialog.showModal(); else onClose();
  }

  return <dialog ref={dialogRef} className="confirm" role="alertdialog" aria-labelledby={titleId} aria-describedby={textId}
    onClose={handleNativeClose}
    onCancel={(event) => { event.preventDefault(); event.stopPropagation(); if (!busy) onClose(); }}>
    <h2 id={titleId}>{title}</h2>
    <div id={textId} className="muted">{children}</div>
    <span className="sr-only" role="status">{busy ? 'İşlem sürüyor…' : ''}</span>
    {error && <div ref={errorRef} tabIndex={-1}><ErrorMessage error={error} /></div>}
    <div className="form-actions">
      <button type="button" className="button secondary" disabled={busy} onClick={onClose}>Vazgeç</button>
      <button type="button" className="button danger" disabled={busy} onClick={confirm}>{busy ? 'Siliniyor…' : confirmLabel}</button>
    </div>
  </dialog>;
}
