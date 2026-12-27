import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { getApiError } from '../../api/apiClient.js';
import MultiSelect from '../common/MultiSelect.jsx';

const cleanPayload = (values, fields, locationId) => {
  const result = { location_id: locationId };
  for (const field of fields) {
    let value = values[field.name];
    if (field.type === 'number') value = value === '' ? null : Number(value);
    if (field.type === 'checkbox') value = value ? 1 : 0;
    if (field.type === 'multiselect' || field.type === 'multi-checkbox') value = (value || []).map(Number);
    if (value === '') value = null;
    result[field.name] = value;
  }
  return result;
};

export default function ResourceForm({
  fields,
  record,
  locationId,
  mutation,
  references,
  onClose,
}) {
  const defaults = Object.fromEntries(
    fields.filter((field) => !record || !field.createOnly).map((field) => [
      field.name,
      record?.[field.name] ?? field.defaultValue ?? (field.type === 'checkbox' ? true : ''),
    ])
  );
  const { register, control, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: defaults,
  });

  useEffect(() => reset(defaults), [record]);

  return (
    <form
      className="resource-form"
      onSubmit={handleSubmit((values) =>
        mutation.mutate(cleanPayload(values, fields, locationId))
      )}
    >
      {mutation.isError && <div className="form-error">{getApiError(mutation.error)}</div>}
      <div className="form-grid">
        {fields.filter((field) => !record || !field.createOnly).map((field) => {
          const values = watch();
          const options = (field.options || references[field.reference] || [])
            .filter((option) => !field.optionFilter || field.optionFilter(option.raw || option, values));
          if (field.type === 'multi-checkbox') {
            return <fieldset key={field.name} className={`selection-field ${field.full ? 'full' : ''}`}>
              <legend>{field.label}</legend>
              <div className="selection-list">
                {options.map((option) => <label className="selection-row" key={option.value ?? option.id}>
                  <input type="checkbox" value={option.value ?? option.id} {...register(field.name, { required: field.required && `${field.label} është e detyrueshme.` })} />
                  <span><strong>{option.label ?? option.name}</strong></span>
                </label>)}
                {!options.length && <div className="notice">Nuk ka grupe aktive të pacaktuara. Fillimisht krijoni ose lironi një grup.</div>}
              </div>
              {errors[field.name] && <span className="field-error">{errors[field.name].message}</span>}
            </fieldset>;
          }
          if (field.type === 'multiselect') {
            return <Controller
              key={field.name}
              name={field.name}
              control={control}
              rules={{ required: field.required && `${field.label} është e detyrueshme.` }}
              render={({ field: { value, onChange } }) => (
                <MultiSelect label={field.label} options={options} value={value || []} onChange={onChange} className={field.full ? 'full' : ''} error={errors[field.name]?.message} />
              )}
            />;
          }
          return (
            <label key={field.name} className={field.full ? 'full' : ''}>
              {field.label}
              {field.type === 'select' ? (
                <select {...register(field.name, { required: field.required && `${field.label} është e detyrueshme.` })}>
                  <option value="">Zgjidhni: {field.label.toLowerCase()}</option>
                  {options.map((option) => (
                    <option key={option.value ?? option.id} value={option.value ?? option.id}>
                      {option.label ?? option.name}
                    </option>
                  ))}
                </select>
              ) : field.type === 'textarea' ? (
                <textarea rows="3" {...register(field.name, { required: field.required && `${field.label} është e detyrueshme.` })} />
              ) : field.type === 'checkbox' ? (
                <span className="check-control">
                  <input type="checkbox" {...register(field.name)} />
                  <span>{field.checkboxLabel || 'Aktiv'}</span>
                </span>
              ) : (
                <input
                  type={field.type || 'text'}
                  step={field.step}
                  min={field.min}
                  max={field.max}
                  placeholder={field.placeholder}
                  {...register(field.name, { required: field.required && `${field.label} është e detyrueshme.` })}
                />
              )}
              {errors[field.name] && <span className="field-error">{errors[field.name].message}</span>}
            </label>
          );
        })}
      </div>
      <div className="modal-actions">
        <button type="button" className="secondary-button" onClick={onClose}>Anulo</button>
        <button className="primary-button" disabled={mutation.isPending}>
          {mutation.isPending ? 'Duke ruajtur…' : record ? 'Ruaj ndryshimet' : 'Krijo'}
        </button>
      </div>
    </form>
  );
}
