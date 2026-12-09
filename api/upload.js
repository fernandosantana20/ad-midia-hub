// ============================================================================
// AD MÍDIA HUB — UPLOAD & SERVIÇO DE IMAGENS NO VERCEL BLOB (/api/upload)
// Remove fotos pesadas em Base64 do JSON principal, acelerando a sincronização
// ============================================================================

import { put, get } from '@vercel/blob';
import { getSupabaseConfig, sbUploadMedia } from './_supabase.js';

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (origin === 'https://ad-midia-hub.vercel.app') return true;
  if (/^https:\/\/ad-midia-hub[a-z0-9-]*\.vercel\.app$/i.test(origin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true;
  return false;
}

export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  if (origin && !isAllowedOrigin(origin)) {
    return res.status(403).json({ ok: false, error: 'Origem não autorizada' });
  }
  res.setHeader('Access-Control-Allow-Origin', origin || 'https://ad-midia-hub.vercel.app');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-ADMidia-Client');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const hasBlobToken = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

  // GET /api/upload?path=media/avatars/... -> serve imagem do Blob Privado com cache longo
  if (req.method === 'GET') {
    try {
      const rawPath = String(req.query?.path || '').trim();
      if (!rawPath || !rawPath.startsWith('media/') || rawPath.includes('..')) {
        return res.status(400).json({ ok: false, error: 'Caminho inválido' });
      }
      if (!hasBlobToken) {
        return res.status(404).json({ ok: false, error: 'Blob não configurado' });
      }
      const result = await get(rawPath, { access: 'private' });
      if (!result || result.statusCode !== 200 || !result.stream) {
        return res.status(404).json({ ok: false, error: 'Imagem não encontrada' });
      }
      const arrayBuf = await new Response(result.stream).arrayBuffer();
      const contentType = result.blob?.contentType || 'image/jpeg';
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return res.status(200).send(Buffer.from(arrayBuf));
    } catch (err) {
      console.error('Erro ao servir imagem do Blob:', err);
      return res.status(500).json({ ok: false, error: 'Erro ao carregar imagem' });
    }
  }

  // POST /api/upload -> recebe { dataUrl, folder, filename } e salva no Supabase Storage (Prioridade 1) ou Vercel Blob
  if (req.method === 'POST') {
    try {
      const sbCfg = getSupabaseConfig();
      if (!sbCfg && !hasBlobToken) {
        return res.status(503).json({ ok: false, error: 'Armazenamento de mídia indisponível' });
      }
      let body = req.body;
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch (_) {
          return res.status(400).json({ ok: false, error: 'JSON inválido' });
        }
      }
      const dataUrl = String(body?.dataUrl || '');
      const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/i);
      if (!match) {
        return res.status(400).json({ ok: false, error: 'Formato de imagem inválido' });
      }
      const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
      const ext = mimeType.split('/')[1] === 'jpeg' ? 'jpg' : mimeType.split('/')[1];
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length > 2 * 1024 * 1024) {
        return res.status(413).json({ ok: false, error: 'Imagem excede o limite de 2MB' });
      }

      const folder = String(body?.folder || 'avatars').replace(/[^a-z0-9_-]/gi, '').slice(0, 24) || 'avatars';
      const safeName = String(body?.filename || `img_${Date.now()}`).replace(/[^a-z0-9_-]/gi, '').slice(0, 48) || `img_${Date.now()}`;
      const pathname = `${folder}/${safeName}_${Date.now()}.${ext}`;

      if (sbCfg) {
        const publicUrl = await sbUploadMedia(sbCfg, pathname, buffer, mimeType);
        return res.status(200).json({
          ok: true,
          storageProvider: 'supabase-storage',
          path: pathname,
          url: publicUrl
        });
      }

      const blobPathname = `media/${pathname}`;
      await put(blobPathname, buffer, {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: mimeType,
        cacheControlMaxAge: 31536000
      });

      return res.status(200).json({
        ok: true,
        storageProvider: 'vercel-blob',
        path: blobPathname,
        url: `/api/upload?path=${encodeURIComponent(blobPathname)}`
      });
    } catch (err) {
      console.error('Erro no upload de imagem para Vercel Blob:', err);
      return res.status(500).json({ ok: false, error: 'Falha ao salvar imagem' });
    }
  }

  return res.status(405).json({ ok: false, error: 'Método não permitido' });
}
