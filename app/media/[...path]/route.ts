import { get } from '@vercel/blob';

/**
 * Serwuje zdjęcia wgrane z panelu z prywatnego magazynu Blob.
 * Tylko ścieżki „media/…” — reszta magazynu (np. konta) pozostaje niedostępna.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const pathname = `media/${path.map(decodeURIComponent).join('/')}`;
  if (!pathname.startsWith('media/') || pathname.includes('..')) {
    return new Response('Not found', { status: 404 });
  }

  const result = await get(pathname, { access: 'private' });
  if (!result || result.statusCode !== 200) {
    return new Response('Not found', { status: 404 });
  }

  return new Response(result.stream, {
    headers: {
      'Content-Type': result.blob.contentType || 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
