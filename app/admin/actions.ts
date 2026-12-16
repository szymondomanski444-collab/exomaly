'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { put } from '@vercel/blob';
import { checkLogin, createUser, deleteUser, endSession, isValidUsername, requireOwner, requireSession, setPassword, startSession, userExists, type Role } from '@/lib/auth';
import { deleteRecord, getSettings, saveRecord } from '@/lib/content';
import { COLLECTIONS, isCollection } from '@/lib/schema';
import { findFaceitProfile, steamId64FromUrl } from '@/lib/faceit';

function requireCollection(collection: string) {
  if (!isCollection(collection)) throw new Error('Nieznana kolekcja');
  return COLLECTIONS[collection];
}

/** Zapis rekordu (lub ustawień) z formularza. Pola generują się z lib/schema.ts. */
export async function saveRecordAction(collection: string, id: string, formData: FormData) {
  await requireOwner();
  const def = requireCollection(collection);

  const data: Record<string, string> = def.singleton ? await getSettings() : {};

  for (const field of def.fields) {
    if (field.name === 'position') continue;

    if (field.type === 'image') {
      const file = formData.get(`${field.name}__file`);
      if (file instanceof File && file.size > 0) {
        if (!process.env.BLOB_READ_WRITE_TOKEN) {
          throw new Error('Brak BLOB_READ_WRITE_TOKEN — wklej adres zdjęcia zamiast wgrywać plik.');
        }
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const blob = await put(`media/${collection}/${crypto.randomUUID()}-${safeName}`, file, { access: 'private' });
        data[field.name] = `/${blob.pathname}`;
        continue;
      }
    }

    const value = String(formData.get(field.name) ?? '').trim();
    if (field.required && !value) throw new Error(`Pole „${field.label}” jest wymagane.`);
    data[field.name] = value;
  }

  const position = Number(formData.get('position') ?? 0);
  // Zawodnik z linkiem Steam, bez linku FACEIT: spróbuj znaleźć konto FACEIT automatycznie.
  if (collection === 'players' && data.steamUrl && !data.faceitUrl) {
    const steamId = steamId64FromUrl(data.steamUrl);
    if (steamId) {
      const faceit = await findFaceitProfile(steamId);
      if (faceit) data.faceitUrl = faceit;
    }
  }

  await saveRecord(collection, id === 'new' ? crypto.randomUUID() : id, Number.isFinite(position) ? position : 0, data);

  revalidatePath('/');
  redirect(def.singleton ? `/admin/${collection}/site?saved=1` : `/admin/${collection}?saved=1`);
}

export async function deleteRecordAction(collection: string, id: string, _formData: FormData) {
  await requireOwner();
  requireCollection(collection);
  await deleteRecord(collection, id);
  revalidatePath('/');
  redirect(`/admin/${collection}?deleted=1`);
}

/** Ustawia mecz pokazywany jako „Ostatni mecz” na stronie (sekcja Narzędzia). */
export async function setFeaturedAction(formData: FormData) {
  await requireSession();
  const matchId = String(formData.get('matchId') ?? '');
  const current = await getSettings();
  await saveRecord('settings', 'site', 0, { ...current, featuredMatchId: matchId });
  revalidatePath('/');
  redirect(`/admin/narzedzia?match=${encodeURIComponent(matchId)}&saved=1`);
}

/** „Zapisz na stronie”: odświeża publiczną stronę po zmianach. */
export async function publishAction() {
  await requireSession();
  revalidatePath('/');
  redirect('/admin?published=1');
}

export async function loginAction(formData: FormData) {
  const username = String(formData.get('username') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const session = await checkLogin(username, password);
  if (!session) redirect('/admin/login?error=1');
  await startSession(session);
  redirect('/admin');
}

export async function logoutAction() {
  await endSession();
  redirect('/admin/login');
}

export async function createUserAction(formData: FormData) {
  await requireOwner();
  const username = String(formData.get('username') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const role: Role = formData.get('role') === 'owner' ? 'owner' : 'graphics';
  if (!isValidUsername(username)) redirect('/admin/users?error=login');
  if (password.length < 8) redirect('/admin/users?error=haslo');
  if (await userExists(username)) redirect('/admin/users?error=istnieje');
  await createUser(username, password, role);
  redirect('/admin/users?saved=1');
}

export async function deleteUserAction(username: string, _formData: FormData) {
  const me = await requireOwner();
  if (username === me.username) redirect('/admin/users?error=self');
  await deleteUser(username);
  redirect('/admin/users?deleted=1');
}

export async function setPasswordAction(username: string, formData: FormData) {
  await requireOwner();
  const password = String(formData.get('password') ?? '');
  if (password.length < 8) redirect('/admin/users?error=haslo');
  await setPassword(username, password);
  redirect('/admin/users?saved=1');
}
