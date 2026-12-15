import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireOwner } from '@/lib/auth';
import { getRecord, listRecords, type Rec } from '@/lib/content';
import { COLLECTIONS, isCollection } from '@/lib/schema';
import { btnCls, cardCls, dangerBtnCls, ghostBtnCls } from '@/lib/ui';
import { FieldInput } from '@/components/admin/FieldInput';
import { deleteRecordAction, saveRecordAction } from '../../actions';

export default async function EditRecord({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string; id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireOwner();
  const { collection, id } = await params;
  const sp = await searchParams;
  if (!isCollection(collection)) notFound();

  const def = COLLECTIONS[collection];
  const rec = id === 'new' ? null : await getRecord(collection, id);
  if (!rec && id !== 'new' && !def.singleton) notFound();

  const fields = def.singleton ? def.fields : [...def.fields];
  const values: Record<string, string> = {};
  for (const field of fields) {
    const current = rec?.[field.name];
    values[field.name] =
      current != null ? String(current) : field.type === 'select' ? (field.options?.[0] ?? '') : '';
  }

  const membersByField: Record<string, { value: string; label: string }[]> = {};
  for (const field of fields) {
    if (field.type !== 'member' || !field.collection) continue;
    const refDef = COLLECTIONS[field.collection];
    const items = await listRecords<Rec>(field.collection);
    membersByField[field.name] = items
      .filter((item) => !(field.collection === collection && item.id === id))
      .map((item) => ({ value: item.id, label: String(item[refDef?.titleField ?? 'id'] || item.id) }));
  }

  const canDelete = !def.singleton && id !== 'new';

  return (
    <main className="mx-auto max-w-3xl p-gutter-lg flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col">
          <Link href={def.singleton ? '/admin' : `/admin/${collection}`} className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface">
            ← {def.label}
          </Link>
          <h1 className="font-headline text-headline-lg text-on-surface">
            {id === 'new' ? `Nowy wpis: ${def.label}` : def.singleton ? def.label : String(values[def.titleField] || 'Edycja')}
          </h1>
        </div>
        {sp.saved && <span className="font-mono text-mono-sm text-on-surface">Zapisano.</span>}
      </div>

      <form action={saveRecordAction.bind(null, collection, id)} className={`${cardCls} flex flex-col gap-gutter-md`}>
        {fields.map((field) => (
          <FieldInput key={field.name} field={field} value={values[field.name]} members={membersByField[field.name]} />
        ))}
        <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm">
          <button type="submit" className={btnCls}>Zapisz</button>
        </div>
      </form>

      {canDelete && (
        <form action={deleteRecordAction.bind(null, collection, id)}>
          <button type="submit" className={dangerBtnCls}>Usuń ten wpis</button>
        </form>
      )}
    </main>
  );
}
