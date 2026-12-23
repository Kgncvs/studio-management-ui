// Alan tanımlarından form üretir; neyin kaydedileceğini sayfanın verdiği onSave belirler.
import { useEffect, useId, useRef, useState } from 'react';
import { ErrorMessage } from './Feedback.jsx';
import LessonDot from './LessonDot.jsx';

// Tarayıcının bulduğu hatayı, alanın altında gösterilecek açık bir cümleye çevirir.
function describeProblem(input, { type = 'text', min, max, step, required, minLength = 1 }) {
  const { validity } = input;
  if (validity.badInput) return 'Geçerli bir değer girin.';
  if (validity.valueMissing) return type === 'select' ? 'Bir seçim yapın.' : 'Bu alanı doldurun.';
  if (validity.rangeUnderflow || validity.rangeOverflow) {
    return type === 'number' ? `${min} ile ${max.toLocaleString('tr-TR')} arasında bir sayı girin.` : 'Geçerli bir tarih girin.';
  }
  if (validity.stepMismatch && type === 'number') return step === 1 ? 'Tam sayı girin.' : 'En fazla iki ondalık basamak girin.';
  if (type === 'text' && required && input.value.trim().length < minLength) return `En az ${minLength} karakter girin; yalnızca boşluk olamaz.`;
  return validity.valid ? '' : 'Geçerli bir değer girin.';
}

// onEdit, alan değişince veya form gönderilince çağrılır; sayfa eski başarı mesajını kaldırır.
export default function EditForm({ initial, fields, onSave, onEdit, label = 'Değişiklikleri kaydet', onCancel }) {
  const formId = useId();
  const formRef = useRef(null);
  const errorRef = useRef(null);
  const sending = useRef(false);
  const [problems, setProblems] = useState({});
  const [values, setValues] = useState(initial);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const change = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setProblems((p) => ({ ...p, [name]: '' }));
    setError(null);
    onEdit?.();
  };

  // Çekmece açılınca odak Kapat düğmesinde kalmaz, ilk alana geçer.
  useEffect(() => {
    if (document.activeElement?.closest('.drawer-head')) formRef.current.querySelector('input, select')?.focus();
  }, []);
  // Kayıt sırasında düğme kapandığı için odak kaybolur; hata gelince mesaja taşınır.
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);

  async function submit(event) {
    event.preventDefault();
    // Ekran güncellenmeden gelen ikinci gönderim ikinci kaydı oluşturmaz.
    if (sending.current) return;
    setError(null);
    onEdit?.();
    const form = event.currentTarget;
    const found = {};
    for (const field of fields) {
      const input = form.elements.namedItem(field.name);
      const problem = input && describeProblem(input, field);
      if (problem) found[field.name] = problem;
    }
    setProblems(found);
    const [firstProblem] = Object.keys(found);
    if (firstProblem) { form.elements.namedItem(firstProblem).focus(); return; }
    sending.current = true;
    setBusy(true);
    try { await onSave(values); }
    catch (failure) { setError(failure); }
    finally { sending.current = false; setBusy(false); }
  }
  return <form ref={formRef} className="edit-form" onSubmit={submit} noValidate>
    <span className="sr-only" role="status">{busy ? 'Kaydediliyor…' : ''}</span>
    <fieldset disabled={busy}>
      <div className="form-grid">{fields.map((field) => {
        const { name, label: fieldLabel, type = 'text', options = [], help, ...rest } = field;
        const id = `${formId}-${name}`;
        if (type === 'checks') return <fieldset key={name} className="checks" aria-describedby={help && `${id}-help`}><legend>{fieldLabel}</legend><div className="check-tiles">{options.map((option) => <label key={option.id} className="check-tile"><input type="checkbox" checked={values[name].includes(option.id)} onChange={(e) => change(name, e.target.checked ? [...values[name], option.id] : values[name].filter((id) => id !== option.id))}/><span>{option.name}</span><LessonDot lesson={option.name} /></label>)}</div>{help && <small id={`${id}-help`}>{help}</small>}</fieldset>;
        if (type === 'checkbox') return <label key={name} className="check-label"><input type="checkbox" checked={values[name]} onChange={(e) => change(name, e.target.checked)}/>{fieldLabel}</label>;
        const problem = problems[name];
        const control = {
          ...rest, id, name, value: values[name], onChange: (e) => change(name, e.target.value),
          'aria-invalid': problem ? true : undefined,
          'aria-describedby': [problem && `${id}-problem`, help && `${id}-help`].filter(Boolean).join(' ') || undefined,
        };
        return <div key={name} className="field">
          <label htmlFor={id}>{fieldLabel}</label>
          {type === 'select' ? <select {...control}><option value="">Seçiniz</option>{options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}</select> : <input type={type} {...control} />}
          {problem && <p className="field-problem" id={`${id}-problem`}>{problem}</p>}
          {help && <small id={`${id}-help`}>{help}</small>}
        </div>;
      })}</div>
      {error && <div ref={errorRef} tabIndex={-1}><ErrorMessage error={error} /></div>}
      <div className="form-actions"><button className="button primary" type="submit">{busy ? 'Kaydediliyor…' : label}</button>{onCancel && <button className="button secondary" type="button" onClick={onCancel}>Vazgeç</button>}</div>
    </fieldset>
  </form>;
}

export const nameField = (label, minLength = 1) => ({ name: 'name', label, required: true, minLength, maxLength: 100, autoComplete: 'off' });
export const amountField = (name, label) => ({ name, label, type: 'number', min: 0, max: 1000000, step: '0.01', required: true, inputMode: 'decimal', help: 'Türk lirası, en fazla iki ondalık basamak' });
