import type { Field } from '@/lib/schema';
import { inputCls } from '@/lib/ui';

export interface MemberOption {
  value: string;
  label: string;
}

export function FieldInput({ field, value, members = [] }: { field: Field; value: string; members?: MemberOption[] }) {
  const common = {
    name: field.name,
    id: field.name,
    defaultValue: value,
    required: field.required,
    className: inputCls,
  };

  let control;
  if (field.type === 'textarea') {
    control = <textarea rows={4} {...common} />;
  } else if (field.type === 'select') {
    control = (
      <select {...common}>
        {field.options?.map((option) => (
          <option key={option || '_empty'} value={option}>
            {option || '— brak —'}
          </option>
        ))}
      </select>
    );
  } else if (field.type === 'member') {
    control = (
      <select {...common}>
        <option value="">— brak (najwyżej) —</option>
        {members.map((member) => (
          <option key={member.value} value={member.value}>
            {member.label}
          </option>
        ))}
      </select>
    );
  } else if (field.type === 'image') {
    control = (
      <div className="flex flex-col gap-2">
        <input type="text" {...common} placeholder="https://… albo wgraj plik poniżej" />
        {value && (
          <img src={value} alt="" className="h-24 w-auto rounded border-2 border-outline object-cover" />
        )}
        <input type="file" name={`${field.name}__file`} accept="image/*" className="font-body text-body-md text-on-surface" />
        <span className="font-mono text-mono-sm text-on-surface-variant">Wgraj plik albo wklej adres. Wgranie wymaga BLOB_READ_WRITE_TOKEN.</span>
      </div>
    );
  } else {
    const type = field.type === 'number' ? 'number' : field.type === 'url' ? 'url' : 'text';
    control = <input type={type} {...common} />;
  }

  return (
    <label className="flex flex-col gap-1">
      <span className="font-mono text-mono-sm uppercase text-on-surface-variant">{field.label}</span>
      {control}
      {field.help && <span className="font-mono text-mono-sm text-on-surface-variant">{field.help}</span>}
    </label>
  );
}
