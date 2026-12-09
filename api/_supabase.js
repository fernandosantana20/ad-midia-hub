// ============================================================================
// AD MÍDIA HUB — HELPER SUPABASE (POSTGRESQL REST + STORAGE)
// Zero dependências externas: usa fetch nativo do Node 18+ na Vercel
// ============================================================================

import crypto from 'node:crypto';

export function getSupabaseConfig() {
  const url = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const anonKey = String(process.env.SUPABASE_ANON_KEY || '').trim();
  if (!url || !serviceKey) return null;
  return { url, serviceKey, anonKey };
}

function buildHeaders(cfg, extra = {}) {
  return Object.assign({
    apikey: cfg.serviceKey,
    Authorization: `Bearer ${cfg.serviceKey}`,
    'Content-Type': 'application/json'
  }, extra);
}

export async function sbSelect(cfg, table, query = 'select=*') {
  const resp = await fetch(`${cfg.url}/rest/v1/${table}?${query}`, {
    headers: buildHeaders(cfg),
    cache: 'no-store'
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Supabase select ${table} (${resp.status}): ${text.slice(0, 200)}`);
  }
  return resp.json();
}

export async function sbUpsert(cfg, table, rows, conflictCol = 'id') {
  if (!Array.isArray(rows) || rows.length === 0) return true;
  const resp = await fetch(`${cfg.url}/rest/v1/${table}?on_conflict=${encodeURIComponent(conflictCol)}`, {
    method: 'POST',
    headers: buildHeaders(cfg, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
    body: JSON.stringify(rows)
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Supabase upsert ${table} (${resp.status}): ${text.slice(0, 200)}`);
  }
  return true;
}

export async function sbDeleteNotIn(cfg, table, idCol, keepIds) {
  if (!Array.isArray(keepIds) || keepIds.length === 0) return true;
  const escaped = keepIds.map(id => `"${String(id).replace(/"/g, '\\"')}"`).join(',');
  const resp = await fetch(`${cfg.url}/rest/v1/${table}?${encodeURIComponent(idCol)}=not.in.(${encodeURIComponent(escaped)})`, {
    method: 'DELETE',
    headers: buildHeaders(cfg, { Prefer: 'return=minimal' })
  });
  return resp.ok;
}

export async function sbInsert(cfg, table, row) {
  const resp = await fetch(`${cfg.url}/rest/v1/${table}`, {
    method: 'POST',
    headers: buildHeaders(cfg, { Prefer: 'return=minimal' }),
    body: JSON.stringify(row)
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Supabase insert ${table} (${resp.status}): ${text.slice(0, 200)}`);
  }
  return true;
}

export async function sbUploadMedia(cfg, pathname, buffer, contentType) {
  const cleanPath = String(pathname || '').replace(/^\/+/, '');
  const resp = await fetch(`${cfg.url}/storage/v1/object/media/${cleanPath}`, {
    method: 'POST',
    headers: {
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
      'Content-Type': contentType || 'application/octet-stream',
      'x-upsert': 'true'
    },
    body: buffer
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Supabase storage upload (${resp.status}): ${text.slice(0, 200)}`);
  }
  return `${cfg.url}/storage/v1/object/public/media/${cleanPath}`;
}

export function verifyPasswordMatch(inputPassword, storedPassword) {
  const rawInput = String(inputPassword || '').trim();
  const stored = String(storedPassword || 'midia123').trim();
  if (!rawInput) return false;
  if (stored.startsWith('scrypt$')) {
    const parts = stored.split('$');
    if (parts.length !== 3) return false;
    const [, salt, hexHash] = parts;
    const derived = crypto.scryptSync(rawInput, salt, 64).toString('hex');
    if (derived.length !== hexHash.length) return false;
    return crypto.timingSafeEqual(Buffer.from(derived), Buffer.from(hexHash));
  }
  return rawInput === stored;
}

export async function readFullStateFromSupabase(cfg) {
  const [
    rolesRows,
    membersRows,
    schedulesRows,
    equipmentsRows,
    pendingRows,
    studioRows,
    configRows,
    auditRows
  ] = await Promise.all([
    sbSelect(cfg, 'roles', 'select=*&order=sort_order.asc'),
    sbSelect(cfg, 'members', 'select=*&order=created_at.asc'),
    sbSelect(cfg, 'schedules', 'select=*&order=event_date.desc'),
    sbSelect(cfg, 'equipments', 'select=*&order=updated_at.desc'),
    sbSelect(cfg, 'pending_registrations', 'select=*&status=eq.pending&order=requested_at.desc'),
    sbSelect(cfg, 'content_studio_state', 'select=*'),
    sbSelect(cfg, 'system_config', 'select=*'),
    sbSelect(cfg, 'audit_logs', 'select=*&order=id.desc&limit=30')
  ]);

  if (!rolesRows.length && !membersRows.length && !schedulesRows.length) {
    return null;
  }

  const roles = rolesRows.map(r => ({
    id: r.id,
    name: r.name,
    shortName: r.short_name || r.name,
    category: r.category || '',
    icon: r.icon || '',
    color: r.color || '',
    badgeClass: r.badge_class || '',
    station: r.station || '',
    description: r.description || ''
  }));

  const members = membersRows.map(m => ({
    id: m.id,
    name: m.name,
    nickname: m.nickname || '',
    email: m.email,
    secondaryEmails: Array.isArray(m.secondary_emails) ? m.secondary_emails : [],
    password: m.password_hash || 'midia123',
    roleType: m.role_type || 'member',
    title: m.title || '',
    phone: m.phone || '',
    skills: Array.isArray(m.skills) ? m.skills : [],
    availability: m.availability || '',
    avatarColor: m.avatar_color || '',
    photoUrl: m.photo_url || '',
    qrToken: m.qr_token || '',
    congregation: m.congregation || 'Sede',
    experienceTime: m.experience_time || '',
    birthDate: m.birth_date || '',
    memberCardNumber: m.member_card_number || '',
    active: m.active !== false,
    canMarkAttendance: Boolean(m.can_mark_attendance),
    permissions: m.permissions && typeof m.permissions === 'object' ? m.permissions : {},
    blockedDates: Array.isArray(m.blocked_dates) ? m.blocked_dates : [],
    attendanceLogs: Array.isArray(m.attendance_logs) ? m.attendance_logs : [],
    historyParticipations: Number(m.history_participations) || 0,
    bonusXp: Number(m.bonus_xp) || 0,
    starRating: Number(m.star_rating) || 0,
    validatedBy: m.validated_by || ''
  }));

  const schedules = schedulesRows.map(s => {
    const extra = s.extra_data && typeof s.extra_data === 'object' ? s.extra_data : {};
    return Object.assign({}, extra, {
      id: s.id,
      title: s.title,
      category: s.category || '',
      date: s.event_date,
      callTime: s.call_time || '',
      startTime: s.start_time || '',
      location: s.location || '',
      dressCode: s.dress_code || '',
      notes: s.notes || '',
      storyboard: Array.isArray(s.storyboard) ? s.storyboard : []
    });
  });

  const equipments = equipmentsRows.map(eq => {
    const meta = eq.metadata && typeof eq.metadata === 'object' ? eq.metadata : {};
    return Object.assign({}, meta, {
      id: eq.id,
      name: eq.name,
      category: eq.category || '',
      serialNumber: eq.serial_number || '',
      status: eq.status || 'available',
      assignedMemberId: eq.assigned_member_id || null,
      notes: eq.notes || ''
    });
  });

  const pendingRegistrations = pendingRows.map(p => ({
    id: p.id,
    name: p.name,
    email: p.email,
    password: p.password_hash || 'midia123',
    phone: p.phone || '',
    photoUrl: p.photo_url || '',
    skills: Array.isArray(p.skills) ? p.skills : [],
    viaGoogle: Boolean(p.via_google),
    requestedAt: p.requested_at
  }));

  const contentStudio = {};
  let contentMap = [];
  for (const row of studioRows) {
    if (row.key === 'contentMap') {
      contentMap = Array.isArray(row.payload) ? row.payload : [];
    } else {
      contentStudio[row.key] = row.payload;
    }
  }

  let systemConfig;
  let metaState = { version: 1, updatedAt: new Date().toISOString(), updatedBy: 'supabase' };
  for (const row of configRows) {
    if (row.key === 'global') systemConfig = row.value;
    if (row.key === '__meta' && row.value) metaState = Object.assign(metaState, row.value);
  }

  const auditLog = auditRows.map(a => Object.assign({
    version: a.details?.version || a.id,
    at: a.created_at,
    by: a.actor
  }, a.details || {}));

  return {
    version: Number(metaState.version) || 1,
    roles,
    members,
    schedules,
    contentMap,
    contentStudio: Object.keys(contentStudio).length ? contentStudio : undefined,
    equipments,
    pendingRegistrations,
    systemConfig,
    auditLog,
    updatedAt: metaState.updatedAt,
    updatedBy: metaState.updatedBy
  };
}

export async function writeFullStateToSupabase(cfg, payload) {
  const nowIso = payload.updatedAt || new Date().toISOString();
  const actor = payload.updatedBy || 'system';

  const rolesRows = (payload.roles || []).map((r, idx) => ({
    id: r.id,
    name: r.name,
    short_name: r.shortName || r.name,
    category: r.category || '',
    icon: r.icon || '',
    color: r.color || '',
    badge_class: r.badgeClass || '',
    station: r.station || '',
    description: r.description || '',
    sort_order: idx,
    updated_at: nowIso
  }));

  const membersRows = (payload.members || []).map(m => ({
    id: m.id,
    name: m.name,
    nickname: m.nickname || '',
    email: String(m.email || '').trim().toLowerCase(),
    secondary_emails: Array.isArray(m.secondaryEmails) ? m.secondaryEmails : [],
    password_hash: String(m.password || 'midia123').trim(),
    role_type: m.roleType || 'member',
    title: m.title || '',
    phone: m.phone || '',
    skills: Array.isArray(m.skills) ? m.skills : [],
    availability: m.availability || '',
    avatar_color: m.avatarColor || '',
    photo_url: m.photoUrl || '',
    qr_token: m.qrToken || null,
    congregation: m.congregation || 'Sede',
    experience_time: m.experienceTime || '',
    birth_date: m.birthDate || null,
    member_card_number: m.memberCardNumber || null,
    active: m.active !== false,
    can_mark_attendance: Boolean(m.canMarkAttendance),
    permissions: m.permissions && typeof m.permissions === 'object' ? m.permissions : {},
    blocked_dates: Array.isArray(m.blockedDates) ? m.blockedDates : [],
    attendance_logs: Array.isArray(m.attendanceLogs) ? m.attendanceLogs : [],
    history_participations: Number(m.historyParticipations) || 0,
    bonus_xp: Number(m.bonusXp) || 0,
    star_rating: Number(m.starRating) || 0,
    validated_by: m.validatedBy || '',
    updated_at: nowIso
  }));

  const schedulesRows = (payload.schedules || []).map(s => {
    const extra = Object.assign({}, s);
    delete extra.id;
    delete extra.title;
    delete extra.category;
    delete extra.date;
    delete extra.callTime;
    delete extra.startTime;
    delete extra.location;
    delete extra.dressCode;
    delete extra.notes;
    delete extra.storyboard;
    return {
      id: s.id,
      title: s.title || 'Culto',
      category: s.category || '',
      event_date: s.date || nowIso.slice(0, 10),
      call_time: s.callTime || '',
      start_time: s.startTime || '',
      location: s.location || '',
      dress_code: s.dressCode || '',
      notes: s.notes || '',
      storyboard: Array.isArray(s.storyboard) ? s.storyboard : [],
      extra_data: extra,
      updated_at: nowIso
    };
  });

  const equipmentsRows = (payload.equipments || []).map(eq => ({
    id: eq.id || `eq_${crypto.randomUUID().slice(0, 8)}`,
    name: eq.name || 'Equipamento',
    category: eq.category || '',
    serial_number: eq.serialNumber || '',
    status: eq.status || 'available',
    assigned_member_id: eq.assignedMemberId || null,
    notes: eq.notes || '',
    metadata: eq,
    updated_at: nowIso
  }));

  const pendingRows = (payload.pendingRegistrations || []).map(p => ({
    id: p.id,
    name: p.name || 'Novo Voluntário',
    email: String(p.email || '').trim().toLowerCase(),
    password_hash: String(p.password || 'midia123').trim(),
    phone: p.phone || '',
    photo_url: p.photoUrl || '',
    skills: Array.isArray(p.skills) ? p.skills : [],
    via_google: Boolean(p.viaGoogle),
    status: 'pending',
    requested_at: p.requestedAt || nowIso
  }));

  const studioRows = [];
  if (Array.isArray(payload.contentMap)) {
    studioRows.push({ key: 'contentMap', payload: payload.contentMap, updated_by: actor, updated_at: nowIso });
  }
  if (payload.contentStudio && typeof payload.contentStudio === 'object') {
    for (const [k, v] of Object.entries(payload.contentStudio)) {
      studioRows.push({ key: k, payload: v, updated_by: actor, updated_at: nowIso });
    }
  }

  const configRows = [
    {
      key: '__meta',
      value: { version: payload.version, updatedAt: nowIso, updatedBy: actor },
      updated_by: actor,
      updated_at: nowIso
    }
  ];
  if (payload.systemConfig && typeof payload.systemConfig === 'object') {
    configRows.push({
      key: 'global',
      value: payload.systemConfig,
      updated_by: actor,
      updated_at: nowIso
    });
  }

  // Upsert all tables in parallel (independent SQL rows)
  await Promise.all([
    sbUpsert(cfg, 'roles', rolesRows),
    sbUpsert(cfg, 'members', membersRows),
    sbUpsert(cfg, 'schedules', schedulesRows),
    sbUpsert(cfg, 'equipments', equipmentsRows),
    sbUpsert(cfg, 'pending_registrations', pendingRows),
    sbUpsert(cfg, 'content_studio_state', studioRows, 'key'),
    sbUpsert(cfg, 'system_config', configRows, 'key'),
    sbInsert(cfg, 'audit_logs', {
      entity: 'state',
      entity_id: String(payload.version),
      action: 'sync',
      actor,
      details: {
        version: payload.version,
        membersCount: membersRows.length,
        rolesCount: rolesRows.length,
        schedulesCount: schedulesRows.length,
        contentCount: Array.isArray(payload.contentMap) ? payload.contentMap.length : 0
      }
    })
  ]);

  // Clean up removed schedules/pending_registrations so deletions persist
  if (schedulesRows.length > 0) {
    await sbDeleteNotIn(cfg, 'schedules', 'id', schedulesRows.map(s => s.id));
  }
  if (pendingRows.length > 0) {
    await sbDeleteNotIn(cfg, 'pending_registrations', 'id', pendingRows.map(p => p.id));
  } else {
    await fetch(`${cfg.url}/rest/v1/pending_registrations?status=eq.pending`, {
      method: 'DELETE',
      headers: buildHeaders(cfg, { Prefer: 'return=minimal' })
    });
  }

  return true;
}
