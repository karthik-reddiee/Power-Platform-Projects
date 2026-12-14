import { useEffect, useState } from 'react';

export type CrudValue = string | number | boolean | File | undefined;
export type CrudValues = Record<string, CrudValue>;
export interface CrudOption { value: string; label: unknown; }
export interface CrudField { key: string; label: string; type?: 'text' | 'email' | 'tel' | 'number' | 'date' | 'boolean' | 'choice' | 'file'; required?: boolean; options?: CrudOption[]; wide?: boolean; accept?: string; maxFileSizeBytes?: number; }
interface Props { title: string; fields: CrudField[]; initialValues?: CrudValues; saving: boolean; error?: string | null; onCancel: () => void; onSubmit: (values: CrudValues) => Promise<void>; }

const emptyInitialValues: CrudValues = {};

function ManagementCrudDialog({ title, fields, initialValues = emptyInitialValues, saving, error, onCancel, onSubmit }: Props) {
  const [values, setValues] = useState<CrudValues>(initialValues);
  const [validationError, setValidationError] = useState<string | null>(null);
  useEffect(() => {
    setValues(initialValues);
    setValidationError(null);
  }, [initialValues]);
  const update = (key: string, value: CrudValue) => setValues((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const missing = fields.find((field) => field.required && (values[field.key] === undefined || values[field.key] === '' || values[field.key] === false));
    if (missing) { setValidationError(`${missing.label} is required.`); return; }
    const fileField = fields.find((field) => field.type === 'file' && values[field.key] instanceof File);
    const file = fileField ? values[fileField.key] : undefined;
    if (fileField && file instanceof File) {
      if (!file.name.trim()) { setValidationError(`${fileField.label} must have a filename.`); return; }
      if (file.size <= 0) { setValidationError(`${fileField.label} cannot be empty.`); return; }
      if (fileField.maxFileSizeBytes !== undefined && file.size > fileField.maxFileSizeBytes) {
        setValidationError(`${fileField.label} exceeds the maximum allowed size.`); return;
      }
      if (fileField.accept) {
        const accepted = fileField.accept.split(',').map((value) => value.trim().toLowerCase()).filter(Boolean);
        const fileName = file.name.toLowerCase();
        const typeAllowed = accepted.some((value) => value.startsWith('.') ? fileName.endsWith(value) : value.endsWith('/*') ? file.type.startsWith(value.slice(0, -1)) : file.type === value);
        if (!typeAllowed) { setValidationError(`${fileField.label} has an unsupported file type.`); return; }
      }
    }
    const email = values.email;
    if (typeof email === 'string' && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setValidationError('Enter a valid email address.'); return; }
    setValidationError(null);
    await onSubmit(values);
  };
  return <div className="modal-backdrop" role="presentation"><form className="form-dialog" onSubmit={(event) => void submit(event)}><div className="form-dialog-header"><div><div className="page-eyebrow">IUMS MANAGEMENT</div><h2>{title}</h2></div><button className="icon-button" type="button" onClick={onCancel} aria-label="Close">×</button></div>{(error || validationError) && <div className="form-message error" role="alert">{error ?? validationError}</div>}<div className="form-grid">{fields.map((field) => <label className={`form-field ${field.wide ? 'form-field-wide' : ''}`} key={field.key}><span>{field.label}{field.required ? ' *' : ''}</span>{field.type === 'choice' ? <select value={String(values[field.key] ?? '')} onChange={(event) => update(field.key, event.target.value)}><option value="">Not selected</option>{field.options?.map((option) => <option key={option.value} value={option.value}>{String(option.label)}</option>)}</select> : field.type === 'boolean' ? <input type="checkbox" checked={values[field.key] === true} onChange={(event) => update(field.key, event.target.checked)} /> : field.type === 'file' ? <input type="file" accept={field.accept} onChange={(event) => update(field.key, event.target.files?.[0])} /> : <input type={field.type ?? 'text'} value={String(values[field.key] ?? '')} onChange={(event) => update(field.key, event.target.value)} required={field.required} />}</label>)}</div><div className="form-dialog-actions"><button className="secondary-button" type="button" disabled={saving} onClick={onCancel}>Cancel</button><button className="primary-button" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button></div></form></div>;
}
export default ManagementCrudDialog;
