// ============================================================================
// AD MÍDIA HUB — AUTENTICAÇÃO E SESSÃO ASSINADA NO SERVIDOR (/api/auth)
// Emite token HMAC-SHA256 validado no /api/state (senhas visíveis SÓ para Dev)
// ============================================================================

import crypto from 'node:crypto';
import { get } from '@vercel/blob';
import { getSupabaseConfig, readFullStateFromSupabase, verifyPasswordMatch } from './_supabase.js';

const BLOB_PATHNAME = 'ad-midia-hub-state.json';

function getSessionSecret() {
  return process.env.SESSION_SECRET || process.env.BLOB_READ_WRITE_TOKEN || 'ad-midia-hub-fallback-secret-v2';
}

export function signSessionToken(payload) {
  const data = {
    uid: payload.uid,
    email: String(payload.email || '').toLowerCase().trim(),
    roleType: payload.roleType || 'member',
    exp: Date.now() + 1000 * 60 * 60 * 24 * 30 // 30 dias
  };
  const b64 = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

export function verifySessionToken(token) {
  try {
    if (!token || typeof token !== 'string' || !token.includes('.')) return null;
    const [b64, sig] = token.split('.');
    const expected = crypto.createHmac('sha256', getSessionSecret()).update(b64).digest('base64url');
    if (sig.length !== expected.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const parsed = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    if (!parsed || !parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (origin === 'https://ad-midia-hub.vercel.app') return true;
  if (/^https:\/\/ad-midia-hub[a-z0-9-]*\.vercel\.app$/i.test(origin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true;
  return false;
}

const REDIS_KEY = 'ad_midia_hub_cloud_state_v1';

async function readCloudState() {
  const sbCfg = getSupabaseConfig();
  if (sbCfg) {
    try {
      const sbData = await readFullStateFromSupabase(sbCfg);
      if (sbData && typeof sbData === 'object') return sbData;
    } catch (err) {
      console.error('Erro ao ler estado do Supabase em /api/auth:', err);
    }
  }
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (redisUrl && redisToken) {
    try {
      const resp = await fetch(`${redisUrl.replace(/\/+$/, '')}/get/${encodeURIComponent(REDIS_KEY)}`, {
        headers: { Authorization: `Bearer ${redisToken}` },
        cache: 'no-store'
      });
      if (resp.ok) {
        const json = await resp.json();
        if (json && json.result) {
          let val = json.result;
          for (let i = 0; i < 3 && typeof val === 'string'; i++) {
            try { val = JSON.parse(val); } catch (_) { break; }
          }
          if (val && typeof val === 'object') return val;
        }
      }
    } catch (_) {}
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const result = await get(BLOB_PATHNAME, { access: 'private' });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    const text = await new Response(result.stream).text();
    return text ? JSON.parse(text) : null;
  } catch (_) {
    return null;
  }
}

function findMemberByEmail(members, rawEmail) {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!email) return null;
  return (members || []).find(m => {
    const primary = String(m.email || '').trim().toLowerCase();
    const secondaries = Array.isArray(m.secondaryEmails)
      ? m.secondaryEmails.map(s => String(s || '').trim().toLowerCase())
      : [];
    return primary === email || secondaries.includes(email);
  }) || null;
}

export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  if (origin && !isAllowedOrigin(origin)) {
    return res.status(403).json({ ok: false, error: 'Origem não autorizada' });
  }
  res.setHeader('Access-Control-Allow-Origin', origin || 'https://ad-midia-hub.vercel.app');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-ADMidia-Client');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Método não permitido' });

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch (_) {
        return res.status(400).json({ ok: false, error: 'JSON inválido' });
      }
    }

    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '').trim();
    const viaGoogle = Boolean(body?.viaGoogle);

    if (!email) {
      return res.status(400).json({ ok: false, error: 'E-mail obrigatório' });
    }

    const cloud = await readCloudState();
    const members = Array.isArray(cloud?.members) ? cloud.members : [];
    const member = findMemberByEmail(members, email);

    if (!member) {
      return res.status(401).json({ ok: false, error: 'Conta não encontrada no sistema' });
    }

    if (!viaGoogle) {
      const realPass = String(member.password || 'midia123').trim();
      if (!password || !verifyPasswordMatch(password, realPass)) {
        return res.status(401).json({ ok: false, error: 'Senha incorreta' });
      }
    }

    const token = signSessionToken({
      uid: member.id,
      email: member.email,
      roleType: member.roleType || 'member'
    });

    return res.status(200).json({
      ok: true,
      token,
      user: {
        id: member.id,
        name: member.name,
        email: member.email,
        roleType: member.roleType || 'member'
      }
    });
  } catch (err) {
    console.error('Erro em /api/auth:', err);
    return res.status(500).json({ ok: false, error: 'Erro interno na autenticação' });
  }
}
