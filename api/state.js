// ============================================================================
// AD MÍDIA HUB — VERCEL SERVERLESS CLOUD SYNC (/api/state)
// 100% Vercel & GitHub — Persistência Permanente com Vercel Blob (Private)
// Suporta nativamente:
//   1) Vercel Blob Private Store (@vercel/blob + BLOB_READ_WRITE_TOKEN)
//   2) Upstash Redis / Vercel Marketplace (UPSTASH_REDIS_REST_URL + TOKEN)
//   3) GitHub Cloud Storage (GITHUB_TOKEN + GITHUB_REPO)
//   4) Fallback em memória /tmp da Vercel
// ============================================================================

import { promises as fs } from 'node:fs';
import { put, get, list } from '@vercel/blob';
import { verifySessionToken } from './auth.js';
import { getSupabaseConfig, readFullStateFromSupabase, writeFullStateToSupabase } from './_supabase.js';

const PASSWORD_MASK = '__PROTECTED__';

function getSessionFromReq(req) {
  const auth = String(req.headers?.authorization || '').trim();
  if (!auth.toLowerCase().startsWith('bearer ')) return null;
  return verifySessionToken(auth.slice(7).trim());
}

function sanitizeStateForClient(data, session) {
  if (!data || typeof data !== 'object') return data;
  // Desenvolvedor (Fernando Santana) tem visão total incluindo senhas para gestão e recuperação de acesso
  if (session && session.roleType === 'developer') {
    return data;
  }
  const cloned = Object.assign({}, data);
  if (Array.isArray(data.members)) {
    cloned.members = data.members.map(m => Object.assign({}, m, { password: PASSWORD_MASK }));
  }
  return cloned;
}

function restoreProtectedPasswords(incomingMembers, currentMembers) {
  const prevById = new Map();
  (currentMembers || []).forEach(m => {
    if (m && m.id) prevById.set(m.id, m.password);
  });
  return (incomingMembers || []).map(m => {
    if (!m || typeof m !== 'object') return m;
    const rawPwd = String(m.password || '').trim();
    if (!rawPwd || rawPwd === PASSWORD_MASK) {
      const existingPwd = prevById.get(m.id);
      return Object.assign({}, m, { password: existingPwd || 'midia123' });
    }
    return m;
  });
}

const REDIS_KEY = 'ad_midia_hub_cloud_state_v1';
const BLOB_PATHNAME = 'ad-midia-hub-state.json';
const TMP_STATE_PATH = '/tmp/ad-midia-hub-state.json';

let warmMemoryState = null;

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (origin === 'https://ad-midia-hub.vercel.app') return true;
  if (/^https:\/\/ad-midia-hub[a-z0-9-]*\.vercel\.app$/i.test(origin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true;
  return false;
}

// ----------------------------------------------------------------------------
// 1. VERCEL BLOB STORAGE (PRIVATE STORE OFICIAL)
// ----------------------------------------------------------------------------
async function readFromVercelBlobDetailed() {
  let primaryErr = null;
  try {
    const result = await get(BLOB_PATHNAME, { access: 'private' });
    if (result && result.statusCode === 200 && result.stream) {
      const text = await new Response(result.stream).text();
      if (text) return { data: JSON.parse(text), notFound: false, error: null };
    }
  } catch (err) {
    const msg = String(err?.message || err || '');
    const is404 = err?.status === 404 || msg.toLowerCase().includes('not found') || err?.name === 'BlobNotFoundError';
    if (is404) {
      return { data: null, notFound: true, error: null };
    }
    primaryErr = `${err?.name || 'BlobError'}: ${msg}`.slice(0, 240);
    console.error('Erro ao ler Vercel Blob (get):', err);
  }

  // Fallback diagnóstico via list() + get(url) para detectar store suspensa/token/pathname
  try {
    const listed = await list({ prefix: 'ad-midia-hub', limit: 10 });
    const blobs = Array.isArray(listed?.blobs) ? listed.blobs : [];
    const match = blobs.find(b => b.pathname === BLOB_PATHNAME) || blobs.find(b => String(b.pathname || '').endsWith('.json'));
    if (match && match.url) {
      const retry = await get(match.url, { access: 'private' });
      if (retry && retry.statusCode === 200 && retry.stream) {
        const text = await new Response(retry.stream).text();
        if (text) return { data: JSON.parse(text), notFound: false, error: null };
      }
    }
    return {
      data: null,
      notFound: blobs.length === 0 && !primaryErr,
      error: primaryErr || (blobs.length === 0 ? null : 'Blob listado mas leitura retornou vazio'),
      blobsCount: blobs.length
    };
  } catch (listErr) {
    const listMsg = `${listErr?.name || 'BlobListError'}: ${String(listErr?.message || listErr || '')}`.slice(0, 240);
    console.error('Erro ao listar Vercel Blob:', listErr);
    return {
      data: null,
      notFound: false,
      error: primaryErr ? `${primaryErr} | ${listMsg}` : listMsg
    };
  }
}

async function readFromVercelBlob() {
  const res = await readFromVercelBlobDetailed();
  return res.data;
}

async function writeToVercelBlob(dataObj) {
  await put(BLOB_PATHNAME, JSON.stringify(dataObj), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 0
  });
  return true;
}

// ----------------------------------------------------------------------------
// 2. UPSTASH REDIS (VERCEL MARKETPLACE / KV)
// ----------------------------------------------------------------------------
function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (url && token) return { url: url.replace(/\/+$/, ''), token };
  return null;
}

async function readFromRedis(cfg) {
  const resp = await fetch(`${cfg.url}/get/${encodeURIComponent(REDIS_KEY)}`, {
    headers: { Authorization: `Bearer ${cfg.token}` },
    cache: 'no-store'
  });
  if (!resp.ok) return null;
  const json = await resp.json();
  if (!json || !json.result) return null;
  let val = json.result;
  for (let i = 0; i < 3 && typeof val === 'string'; i++) {
    try {
      val = JSON.parse(val);
    } catch (_) {
      break;
    }
  }
  return val && typeof val === 'object' ? val : null;
}

async function writeToRedis(cfg, dataObj) {
  const resp = await fetch(`${cfg.url}/set/${encodeURIComponent(REDIS_KEY)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'text/plain; charset=utf-8'
    },
    body: JSON.stringify(dataObj)
  });
  return resp.ok;
}

// ----------------------------------------------------------------------------
// 3. GITHUB REPOSITORY CLOUD STORAGE
// ----------------------------------------------------------------------------
function getGitHubConfig() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  const repo = process.env.GITHUB_REPO || 'fernandosantana20/ad-midia-hub';
  const branch = process.env.GITHUB_DATA_BRANCH || 'cloud-data';
  const path = process.env.GITHUB_DATA_PATH || 'state.json';
  return { token, repo, branch, path };
}

async function readFromGitHub(cfg) {
  const url = `https://api.github.com/repos/${cfg.repo}/contents/${cfg.path}?ref=${encodeURIComponent(cfg.branch)}`;
  const resp = await fetch(url, {
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'ADMidiaHub-Vercel/2.0'
    },
    cache: 'no-store'
  });
  if (!resp.ok) return null;
  const json = await resp.json();
  if (!json || !json.content) return null;
  const decoded = Buffer.from(json.content, 'base64').toString('utf8');
  return JSON.parse(decoded);
}

async function writeToGitHub(cfg, dataObj) {
  const url = `https://api.github.com/repos/${cfg.repo}/contents/${cfg.path}`;
  let existingSha = null;

  try {
    const getResp = await fetch(`${url}?ref=${encodeURIComponent(cfg.branch)}`, {
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'ADMidiaHub-Vercel/2.0'
      },
      cache: 'no-store'
    });
    if (getResp.ok) {
      const getJson = await getResp.json();
      existingSha = getJson?.sha || null;
    }
  } catch (_) {}

  const payload = {
    message: `sync: atualizacao automatica nuvem ${new Date().toISOString()}`,
    content: Buffer.from(JSON.stringify(dataObj, null, 2), 'utf8').toString('base64'),
    branch: cfg.branch
  };
  if (existingSha) payload.sha = existingSha;

  const putResp = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'ADMidiaHub-Vercel/2.0'
    },
    body: JSON.stringify(payload)
  });
  return putResp.ok;
}

// ----------------------------------------------------------------------------
// 4. FALLBACK TEMPORÁRIO NA VERCEL (/tmp + MEMÓRIA)
// ----------------------------------------------------------------------------
async function readFromTmp() {
  if (warmMemoryState) return warmMemoryState;
  try {
    const raw = await fs.readFile(TMP_STATE_PATH, 'utf8');
    warmMemoryState = JSON.parse(raw);
    return warmMemoryState;
  } catch (_) {
    return null;
  }
}

async function writeToTmp(dataObj) {
  warmMemoryState = dataObj;
  try {
    await fs.writeFile(TMP_STATE_PATH, JSON.stringify(dataObj), 'utf8');
  } catch (_) {}
  return true;
}

// ----------------------------------------------------------------------------
// HANDLER PRINCIPAL (/api/state)
// ----------------------------------------------------------------------------
export default async function handler(req, res) {
  const origin = req.headers?.origin || '';
  const originAllowed = isAllowedOrigin(origin);
  if (originAllowed) {
    res.setHeader('Access-Control-Allow-Origin', origin || 'https://ad-midia-hub.vercel.app');
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-ADMidia-Client');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

  if (req.method === 'OPTIONS') {
    return res.status(originAllowed ? 200 : 403).end();
  }

  // Bloqueio estrito de origens externas não autorizadas em escrita (POST)
  if (req.method === 'POST' && origin && !originAllowed) {
    return res.status(403).json({ ok: false, error: 'Origem não autorizada' });
  }

  const sbCfg = getSupabaseConfig();
  const hasBlobToken = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  const redisCfg = getRedisConfig();
  const ghCfg = getGitHubConfig();
  const session = getSessionFromReq(req);

  // 1. GET: Ler estado da nuvem (Prioridade 1: Supabase PostgreSQL)
  if (req.method === 'GET') {
    try {
      if (sbCfg) {
        let data = await readFullStateFromSupabase(sbCfg);
        // Auto-migração 100% na nuvem (Redis/Blob -> Supabase) na primeira leitura com banco vazio
        if (!data) {
          let legacy = null;
          if (redisCfg) legacy = await readFromRedis(redisCfg);
          if (!legacy && hasBlobToken) legacy = await readFromVercelBlob();
          if (legacy && Array.isArray(legacy.members) && legacy.members.length > 0) {
            await writeFullStateToSupabase(sbCfg, legacy);
            data = await readFullStateFromSupabase(sbCfg);
          }
        }
        return res.status(200).json({
          ok: Boolean(data),
          notFound: !data,
          data: sanitizeStateForClient(data, session) || null,
          storageProvider: 'supabase-postgres',
          passwordsVisible: Boolean(session && session.roleType === 'developer'),
          serverTime: new Date().toISOString()
        });
      }

      // Prioridade 2: Upstash Redis / Vercel Marketplace KV (500k comandos/mes gratis)
      if (sbCfg) {
        await writeFullStateToSupabase(sbCfg, payloadToSave);
        return res.status(200).json({
          ok: true,
          storageProvider: 'supabase-postgres',
          version: nextVersion,
          auditLog: nextAudit,
          updatedAt: payloadToSave.updatedAt
        });
      }

      if (redisCfg) {
        const data = await readFromRedis(redisCfg);
        return res.status(200).json({
          ok: Boolean(data),
          notFound: !data,
          data: sanitizeStateForClient(data, session) || null,
          storageProvider: 'vercel-upstash-redis',
          passwordsVisible: Boolean(session && session.roleType === 'developer'),
          serverTime: new Date().toISOString()
        });
      }

      if (hasBlobToken) {
        const blobRes = await readFromVercelBlobDetailed();
        const data = blobRes.data;
        const statusCode = blobRes.error ? 503 : 200;
        return res.status(statusCode).json({
          ok: Boolean(data),
          data: sanitizeStateForClient(data, session) || null,
          notFound: Boolean(blobRes.notFound),
          blobError: blobRes.error || undefined,
          blobsCount: typeof blobRes.blobsCount === 'number' ? blobRes.blobsCount : undefined,
          storageProvider: 'vercel-blob-private',
          passwordsVisible: Boolean(session && session.roleType === 'developer'),
          serverTime: new Date().toISOString()
        });
      }

      if (ghCfg) {
        const data = await readFromGitHub(ghCfg);
        return res.status(200).json({
          ok: Boolean(data),
          data: sanitizeStateForClient(data, session) || null,
          storageProvider: 'github-cloud',
          passwordsVisible: Boolean(session && session.roleType === 'developer'),
          serverTime: new Date().toISOString()
        });
      }

      const tmpData = await readFromTmp();
      return res.status(200).json({
        ok: Boolean(tmpData),
        data: sanitizeStateForClient(tmpData, session) || null,
        storageProvider: 'vercel-ephemeral',
        passwordsVisible: Boolean(session && session.roleType === 'developer'),
        serverTime: new Date().toISOString()
      });
    } catch (err) {
      console.error('Erro ao ler estado na nuvem Vercel:', err);
      return res.status(500).json({ ok: false, error: 'Erro ao ler estado da nuvem' });
    }
  }

  // 2. POST: Gravar estado na nuvem (100% Vercel / GitHub)
  if (req.method === 'POST') {
    try {
      let body = req.body;
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body);
        } catch (_) {
          return res.status(400).json({ ok: false, error: 'JSON inválido' });
        }
      }

      if (!body || !Array.isArray(body.members) || !Array.isArray(body.roles)) {
        return res.status(400).json({ ok: false, error: 'Payload inválido' });
      }

      // Proteção anti-wipe: impede apagar acidentalmente toda a base de voluntários ou funções
      if (body.members.length === 0 || body.roles.length === 0) {
        return res.status(400).json({ ok: false, error: 'Bloqueado: não é permitido sobrescrever com lista vazia' });
      }

      const serializedSize = Buffer.byteLength(JSON.stringify(body), 'utf8');
      if (serializedSize > 5 * 1024 * 1024) {
        return res.status(413).json({ ok: false, error: 'Payload excede limite seguro de 5MB' });
      }

      // Ler estado atual para controle de versão otimista + trilha de auditoria
      let currentState = null;
      try {
        if (sbCfg) currentState = await readFullStateFromSupabase(sbCfg);
        else if (redisCfg) currentState = await readFromRedis(redisCfg);
        else if (hasBlobToken) {
          const blobRes = await readFromVercelBlobDetailed();
          if (blobRes.error && !blobRes.notFound) {
            return res.status(503).json({
              ok: false,
              error: 'Armazenamento em nuvem temporariamente indisponível; gravação bloqueada para proteger os dados.',
              blobError: blobRes.error
            });
          }
          currentState = blobRes.data;
        }
        else if (ghCfg) currentState = await readFromGitHub(ghCfg);
        else currentState = await readFromTmp();
      } catch (_) {}

      const currentVersion = Number(currentState?.version) || 0;
      const expectedVersion = typeof body.expectedVersion === 'number' ? body.expectedVersion : null;
      // Bloqueia aparelhos em cache antigo (sem expectedVersion) ou defasados de sobrescreverem dados mais novos
      if (currentVersion > 0 && !body.forceOverwrite && (expectedVersion === null || expectedVersion <= 0 || currentVersion > expectedVersion)) {
        return res.status(409).json({
          ok: false,
          conflict: true,
          currentVersion,
          updatedAt: currentState?.updatedAt || null,
          updatedBy: currentState?.updatedBy || 'outro usuário',
          error: 'Conflito de versão: este aparelho está desatualizado. Sincronizando dados mais recentes...'
        });
      }

      const nextVersion = currentVersion + 1;
      const nowIso = new Date().toISOString();
      const actor = typeof body.updatedBy === 'string' ? body.updatedBy.slice(0, 120) : 'system';
      const prevAudit = Array.isArray(currentState?.auditLog) ? currentState.auditLog : [];
      const nextAudit = [
        {
          version: nextVersion,
          at: nowIso,
          by: actor,
          membersCount: body.members.length,
          rolesCount: body.roles.length,
          schedulesCount: Array.isArray(body.schedules) ? body.schedules.length : 0,
          contentCount: Array.isArray(body.contentMap) ? body.contentMap.length : 0
        },
        ...prevAudit
      ].slice(0, 30);

      const safeMembersRaw = restoreProtectedPasswords(body.members, currentState?.members || []);
      let finalMembers = safeMembersRaw;
      let finalPendingRegs = Array.isArray(body.pendingRegistrations) ? body.pendingRegistrations.slice() : [];

      // Proteção server-side: impede que auto-cadastros (ou versões antigas em cache)
      // insiram novos voluntários diretamente em members sem aprovação da liderança.
      if (currentState && Array.isArray(currentState.members) && currentState.members.length > 0) {
        const existingMemberIds = new Set(currentState.members.map(m => m && m.id).filter(Boolean));
        const sessionMember = session?.memberId
          ? currentState.members.find(m => m.id === session.memberId)
          : null;
        const privilegedBySession = Boolean(
          session && (
            session.roleType === 'developer' ||
            session.roleType === 'director' ||
            session.roleType === 'leader' ||
            sessionMember?.permissions?.approveRegistrations
          )
        );
        const actorLower = String(actor || '').toLowerCase();
        const privilegedByActor = currentState.members.some(m => {
          const isPriv =
            m.roleType === 'developer' ||
            m.roleType === 'director' ||
            m.roleType === 'leader' ||
            Boolean(m.permissions?.approveRegistrations);
          if (!isPriv) return false;
          const mEmail = String(m.email || '').toLowerCase().trim();
          return Boolean(mEmail && actorLower.includes(mEmail));
        });

        if (!privilegedBySession && !privilegedByActor) {
          const keptMembers = [];
          for (const m of safeMembersRaw) {
            if (m && m.id && !existingMemberIds.has(m.id)) {
              const mEmail = String(m.email || '').toLowerCase().trim();
              const alreadyPending = finalPendingRegs.some(p => String(p.email || '').toLowerCase().trim() === mEmail);
              if (mEmail && !alreadyPending) {
                finalPendingRegs.unshift({
                  id: 'reg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                  name: m.name || 'Novo Voluntário',
                  email: mEmail,
                  password: m.password || 'midia123',
                  phone: m.phone || '',
                  photoUrl: m.photoUrl || '',
                  skills: Array.isArray(m.skills) ? m.skills : [],
                  viaGoogle: false,
                  requestedAt: nowIso
                });
              }
            } else {
              keptMembers.push(m);
            }
          }
          finalMembers = keptMembers;
        }
      }

      const payloadToSave = {
        version: nextVersion,
        roles: body.roles,
        members: finalMembers,
        schedules: Array.isArray(body.schedules) ? body.schedules : [],
        contentMap: Array.isArray(body.contentMap) ? body.contentMap : [],
        contentStudio: body.contentStudio && typeof body.contentStudio === 'object' ? body.contentStudio : undefined,
        equipments: Array.isArray(body.equipments) ? body.equipments : [],
        pendingRegistrations: finalPendingRegs,
        systemConfig: body.systemConfig && typeof body.systemConfig === 'object' ? body.systemConfig : undefined,
        auditLog: nextAudit,
        updatedAt: nowIso,
        updatedBy: actor
      };

      if (sbCfg) {
        await writeFullStateToSupabase(sbCfg, payloadToSave);
        return res.status(200).json({
          ok: true,
          storageProvider: 'supabase-postgres',
          version: nextVersion,
          auditLog: nextAudit,
          updatedAt: payloadToSave.updatedAt
        });
      }

      if (redisCfg) {
        const ok = await writeToRedis(redisCfg, payloadToSave);
        if (ok) {
          return res.status(200).json({
            ok: true,
            storageProvider: 'vercel-upstash-redis',
            version: nextVersion,
            auditLog: nextAudit,
            updatedAt: payloadToSave.updatedAt
          });
        }
      }

      if (hasBlobToken) {
        await writeToVercelBlob(payloadToSave);
        return res.status(200).json({
          ok: true,
          storageProvider: 'vercel-blob-private',
          version: nextVersion,
          auditLog: nextAudit,
          updatedAt: payloadToSave.updatedAt
        });
      }

      if (ghCfg) {
        const ok = await writeToGitHub(ghCfg, payloadToSave);
        if (ok) {
          return res.status(200).json({
            ok: true,
            storageProvider: 'github-cloud',
            version: nextVersion,
            auditLog: nextAudit,
            updatedAt: payloadToSave.updatedAt
          });
        }
      }

      await writeToTmp(payloadToSave);
      return res.status(200).json({
        ok: true,
        storageProvider: 'vercel-ephemeral',
        version: nextVersion,
        auditLog: nextAudit,
        updatedAt: payloadToSave.updatedAt
      });
    } catch (err) {
      console.error('Erro ao gravar estado na nuvem Vercel:', err);
      return res.status(500).json({ ok: false, error: 'Erro ao salvar na nuvem' });
    }
  }

  return res.status(405).json({ ok: false, error: 'Método não permitido' });
}
