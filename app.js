// ============================================================================
// AD MÍDIA HUB — MOTOR DE APLICAÇÃO (100% VERCEL & GITHUB)
// ============================================================================

const STORAGE_KEYS = {
  ROLES: 'ad_midia_roles_v9_qr',
  MEMBERS: 'ad_midia_members_v9_qr',
  SCHEDULES: 'ad_midia_schedules_v9_qr',
  MODE: 'ad_midia_mode_v9_qr',
  ACTIVE_MEMBER: 'ad_midia_active_member_v9_qr',
  AUTH_EMAIL: 'ad_midia_auth_email_v9_qr',
  XP_RESET_DONE: 'ad_midia_xp_reset_v9',
  THEME: 'ad_midia_theme',
  SYSTEM_CONFIG: 'ad_midia_system_config_v1',
  CONTENT_MAP: 'ad_midia_content_map_v1',
  CONTENT_STUDIO: 'ad_midia_content_studio_v1',
  EQUIPMENTS: 'ad_midia_equipments_v1',
  PENDING_REGISTRATIONS: 'ad_midia_pending_registrations_v1',
  SESSION_TOKEN: 'ad_midia_session_token_v1'
};

function getSessionToken() {
  try { return localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN) || ''; } catch (_) { return ''; }
}

function setSessionToken(token) {
  try {
    if (token) localStorage.setItem(STORAGE_KEYS.SESSION_TOKEN, token);
    else localStorage.removeItem(STORAGE_KEYS.SESSION_TOKEN);
  } catch (_) {}
}

function getAuthHeaders(extra = {}) {
  const token = getSessionToken();
  const headers = Object.assign({ 'X-ADMidia-Client': 'web-v2' }, extra);
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function requestServerSessionToken(email, password = '', viaGoogle = false) {
  try {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-ADMidia-Client': 'web-v2' },
      body: JSON.stringify({ email, password, viaGoogle })
    });
    const json = await res.json().catch(() => null);
    if (res.ok && json && json.ok && json.token) {
      setSessionToken(json.token);
      return { ok: true, token: json.token, user: json.user };
    }
    return { ok: false, status: res.status, error: json?.error || '' };
  } catch (_) {
    return { ok: false, offline: true };
  }
}

async function uploadImageToBlob(dataUrl, folder = 'avatars', filename = 'photo') {
  try {
    if (!dataUrl || !String(dataUrl).startsWith('data:image/')) return dataUrl;
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ dataUrl, folder, filename })
    });
    const json = await res.json().catch(() => null);
    if (res.ok && json && json.ok && json.url) {
      return json.url;
    }
  } catch (_) {}
  return dataUrl; // Fallback seguro offline
}

const DEFAULT_SYSTEM_CONFIG = {
  appName: 'AD MÍDIA HUB',
  churchName: 'Assembleia de Deus',
  appSubtitle: 'Gestão de Escalas, Produção & Comunicação',
  logoDataUrl: '',
  buttonSize: 'md', // 'sm' | 'md' | 'lg'
  buttonShape: 'rounded', // 'sharp' | 'rounded' | 'pill'
  accentColor: 'amber', // 'amber' | 'emerald' | 'sky' | 'indigo' | 'rose' | 'slate' | 'custom'
  customAccentHex: '#f59e0b',
  buttonUppercase: false,
  defaultTheme: 'dark', // 'dark' | 'light'
  layoutWidth: 'wide', // 'compact' | 'wide' | 'full'
  cardStyle: 'glass', // 'glass' | 'solid' | 'bordered'
  cardRadius: 'lg', // 'sm' | 'md' | 'lg'
  fontScale: 'md', // 'sm' | 'md' | 'lg'
  fontGlobal: 'Roboto',
  fontHeadings: 'inherit',
  fontBody: 'inherit',
  fontButtons: 'inherit',
  fontSidebar: 'inherit',
  showCloudBadge: true,
  googleClientId: '706220369539-9vi2bu34abm8eem9rtj8iijlks5sv40j.apps.googleusercontent.com',
  messages: {
    groupHeader: '🔥 *ESCALA OFICIAL — {APP_NAME}* 🔥',
    groupFooter: '_Que Deus abençoe nosso ministério e culto!_ 🙌',
    individualGreeting: '*GRAÇA E PAZ, {NOME}!* 🙏',
    individualHeader: '📌 *LEMBRETE DE ESCALA — {APP_NAME}*',
    individualFooter: '_Que Deus abençoe seu ministério! Contamos com sua dedicação e pontualidade._ 🙌',
    defaultDressCode: 'All Black (Preto Total) + Crachá',
    customAppUrl: ''
  }
};

function mergeSystemConfig(raw) {
  const base = JSON.parse(JSON.stringify(DEFAULT_SYSTEM_CONFIG));
  if (!raw || typeof raw !== 'object') return base;
  const merged = Object.assign({}, base, raw);
  if (!merged.googleClientId || !String(merged.googleClientId).trim()) {
    merged.googleClientId = base.googleClientId;
  }
  merged.messages = Object.assign({}, base.messages, (raw.messages && typeof raw.messages === 'object') ? raw.messages : {});
  return merged;
}

function getSystemConfig() {
  if (!state.systemConfig) {
    state.systemConfig = mergeSystemConfig(null);
  }
  return state.systemConfig;
}

const ROLE_COLOR_THEMES = {
  cyan: 'badge-theme-cyan',
  amber: 'badge-theme-amber',
  fuchsia: 'badge-theme-purple',
  emerald: 'badge-theme-emerald',
  purple: 'badge-theme-purple',
  rose: 'badge-theme-rose',
  blue: 'badge-theme-blue',
  indigo: 'badge-theme-indigo'
};

const AVATAR_GRADIENTS = [
  'from-slate-700 to-slate-900',
  'from-amber-600 to-amber-800',
  'from-zinc-700 to-zinc-900',
  'from-stone-700 to-stone-900',
  'from-slate-800 to-amber-900',
  'from-neutral-700 to-neutral-900'
];

const state = {
  theme: localStorage.getItem(STORAGE_KEYS.THEME) || 'dark',
  authEmail: localStorage.getItem(STORAGE_KEYS.AUTH_EMAIL) || '',
  mode: localStorage.getItem(STORAGE_KEYS.MODE) || 'director', // 'director' | 'team'
  activeMemberId: localStorage.getItem(STORAGE_KEYS.ACTIVE_MEMBER) || 'm1',
  activeTab: 'dashboard', // 'dashboard' | 'schedules' | 'my_area' | 'members' | 'roles' | 'attendance' | 'reports' | 'ranking' | 'system_settings'
  selectedScheduleId: null,
  memberSearch: '',
  memberSort: 'name_asc', // 'name_asc' (padrão A-Z) | 'name_desc' (Z-A) | 'date_desc' (recentes) | 'date_asc' (antigos)
  roleFilter: 'all',
  scheduleVolunteerSearch: '',
  attendanceVolunteerSearch: '',
  attendanceSort: 'name_asc', // 'name_asc' (padrão A-Z) | 'name_desc' (Z-A) | 'date_desc' (recentes) | 'date_asc' (antigos)
  dashboardView: 'members', // 'members' | 'roles' | 'schedule' | 'performance' | 'highlights'
  dashboardSearch: '',
  dashboardRoleFilter: 'all',
  dashboardSort: 'name_asc', // 'name_asc' | 'name_desc' | 'rating_desc' | 'xp_desc'
  dashboardExpandedIds: {},
  scheduleListFilter: 'active', // 'active' | 'history'
  memberQuickFilter: 'all', // 'all' | 'can_mark' | 'evaluated' | 'with_photo'
  memberViewMode: 'grid', // 'grid' | 'list'
  memberExpandedIds: {},
  roleSearch: '',
  roleCategoryFilter: 'all',
  roleViewMode: 'grid', // 'grid' | 'list'
  roleExpandedIds: {},
  contentTab: 'logistics', // 'logistics' | 'org_trello' | 'map' | 'storyboard'
  contentViewMode: 'grid', // 'grid' | 'kanban'
  contentScheduleFilter: 'all',
  contentSearch: '',
  contentStatusFilter: 'all',
  selectedLogisticsEventId: 'evt_abertura',
  mobileSidebarOpen: false,
  contentStudio: null,
  equipments: [],
  pendingRegistrations: [],
  lastSubmittedRegistration: null,
  equipmentSearch: '',
  equipmentStatusFilter: 'all',
  cloudVersion: 0,
  cloudAuditLog: [],
  cloudSyncStatus: 'syncing', // 'synced' | 'syncing' | 'local'
  roles: [],
  members: [],
  schedules: [],
  contentMap: [],
  systemConfig: mergeSystemConfig(null),
  attendanceReportConfig: {
    scheduleId: 'all_members',
    eventDate: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }).replace('/', '.'),
    eventTitle: 'CULTO DE DOMINGO — ASSEMBLEIA DE DEUS',
    sourceFilter: 'all', // 'all' | 'qr_present' | 'scheduled'
    customRows: [] // [{ id, name, roleName, congregation, qrToken, status }]
  },
  reportConfig: {
    scheduleId: 'all_members',
    eventDate: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }).replace('/', '.'),
    eventTitle: 'MÍDIA ASSEMBLEIA GERAL',
    sourceFilter: 'all', // 'all' | 'qr_present' | 'scheduled'
    sort: 'name_asc', // 'name_asc' (padrão A-Z) | 'name_desc' (Z-A) | 'date_desc' (recentes) | 'date_asc' (antigos)
    defaultValue: '',
    customRows: [] // [{ id, name, value, signature }]
  }
};

// ============================================================================
// GESTÃO DE TEMA: MODO CLARO & MODO ESCURO (COM CORES HUMANAS E ACOLHEDORAS)
// ============================================================================

function applyTheme(theme) {
  state.theme = theme === 'light' ? 'light' : 'dark';
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, state.theme);
  } catch (e) {}
  const root = document.documentElement;
  if (state.theme === 'light') {
    root.classList.remove('dark');
    root.classList.add('light');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#f6f8fb');
  } else {
    root.classList.remove('light');
    root.classList.add('dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#0d1320');
  }
}

function toggleTheme() {
  const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
  renderApp();
  showToast(
    nextTheme === 'dark' 
      ? '🌙 Modo Escuro (Cores Acolhedoras) ativado!' 
      : '☀️ Modo Claro (Luminoso & Limpo) ativado!', 
    'amber'
  );
}

function normalizeHexColor(hex, fallback = '#f59e0b') {
  if (!hex || typeof hex !== 'string') return fallback;
  let c = hex.trim();
  if (!c.startsWith('#')) c = '#' + c;
  if (/^#[0-9a-fA-F]{3}$/.test(c)) {
    c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
  }
  if (/^#[0-9a-fA-F]{6}$/.test(c)) {
    return c.toLowerCase();
  }
  return fallback;
}

function hexToRgb(hex) {
  const clean = normalizeHexColor(hex).slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16)
  };
}

function adjustHexBrightness(hex, factor) {
  const { r, g, b } = hexToRgb(hex);
  const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
  const toHex = v => clamp(v).toString(16).padStart(2, '0');
  return `#${toHex(r * factor)}${toHex(g * factor)}${toHex(b * factor)}`;
}

function getContrastTextForHex(hex) {
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.60 ? '#0f172a' : '#ffffff';
}

function applyCustomColorVars(hex) {
  if (typeof document === 'undefined' || !document.documentElement || !document.documentElement.style) return;
  const safeHex = normalizeHexColor(hex, '#f59e0b');
  const { r, g, b } = hexToRgb(safeHex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const hoverHex = luminance > 0.55 ? adjustHexBrightness(safeHex, 0.86) : adjustHexBrightness(safeHex, 1.15);
  const lightTextHex = luminance > 0.45 ? adjustHexBrightness(safeHex, 0.62) : safeHex;
  const contrastText = getContrastTextForHex(safeHex);
  const style = document.documentElement.style;
  if (typeof style.setProperty === 'function') {
    style.setProperty('--custom-accent', safeHex);
    style.setProperty('--custom-accent-hover', hoverHex);
    style.setProperty('--custom-accent-contrast', contrastText);
    style.setProperty('--custom-accent-light-text', lightTextHex);
    style.setProperty('--custom-accent-soft-bg', `rgba(${r}, ${g}, ${b}, 0.14)`);
    style.setProperty('--custom-accent-border', `rgba(${r}, ${g}, ${b}, 0.42)`);
  }
}

const AVAILABLE_SYSTEM_FONTS = [
  { key: 'Roboto', label: 'Roboto (Padrão Limpo)', google: 'Roboto:wght@300;400;500;700;900' },
  { key: 'Inter', label: 'Inter (Moderna SaaS)', google: 'Inter:wght@300;400;500;600;700;800' },
  { key: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Elegante)', google: 'Plus+Jakarta+Sans:wght@400;500;600;700;800' },
  { key: 'Poppins', label: 'Poppins (Geométrica)', google: 'Poppins:wght@300;400;500;600;700;800' },
  { key: 'Montserrat', label: 'Montserrat (Forte / Impacto)', google: 'Montserrat:wght@400;500;600;700;800' },
  { key: 'Open Sans', label: 'Open Sans (Leitura Clássica)', google: 'Open+Sans:wght@400;500;600;700;800' },
  { key: 'Lato', label: 'Lato (Suave & Clara)', google: 'Lato:wght@300;400;700;900' },
  { key: 'DM Sans', label: 'DM Sans (Minimalista)', google: 'DM+Sans:wght@400;500;700' },
  { key: 'Outfit', label: 'Outfit (Display Moderno)', google: 'Outfit:wght@400;500;600;700;800' },
  { key: 'System UI', label: 'Fonte Nativa do Sistema', google: '' }
];

function ensureGoogleFontLoaded(fontKey) {
  if (typeof document === 'undefined' || !fontKey || fontKey === 'inherit' || fontKey === 'System UI') return;
  const spec = AVAILABLE_SYSTEM_FONTS.find(f => f.key === fontKey);
  if (!spec || !spec.google) return;
  const linkId = 'dyn-gfont-' + fontKey.toLowerCase().replace(/[^a-z0-9]/g, '-');
  if (document.getElementById(linkId)) return;
  try {
    const link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${spec.google}&display=swap`;
    document.head?.appendChild(link);
  } catch (_) {}
}

function resolveFontStack(fontKey, fallbackVar = null) {
  if (!fontKey || fontKey === 'inherit') return fallbackVar || "'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  if (fontKey === 'System UI') return "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ensureGoogleFontLoaded(fontKey);
  return `'${fontKey}', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`;
}

function applySystemFonts(cfg) {
  if (typeof document === 'undefined' || !document.documentElement || !document.documentElement.style) return;
  const style = document.documentElement.style;
  if (typeof style.setProperty !== 'function') return;
  const globalStack = resolveFontStack(cfg.fontGlobal || 'Roboto');
  style.setProperty('--font-global', globalStack);
  style.setProperty('--font-headings', resolveFontStack(cfg.fontHeadings, 'var(--font-global)'));
  style.setProperty('--font-body', resolveFontStack(cfg.fontBody, 'var(--font-global)'));
  style.setProperty('--font-buttons', resolveFontStack(cfg.fontButtons, 'var(--font-global)'));
  style.setProperty('--font-sidebar', resolveFontStack(cfg.fontSidebar, 'var(--font-global)'));
}

function updateDevFontSetting(field, value) {
  if (!guardDeveloperAction()) return;
  const cfg = getSystemConfig();
  cfg[field] = value || (field === 'fontGlobal' ? 'Roboto' : 'inherit');
  applySystemFonts(cfg);
  saveData();
  renderApp();
  showToast('Fonte atualizada em tempo real!', 'emerald');
}

function resetDevFontsToRoboto() {
  if (!guardDeveloperAction()) return;
  const cfg = getSystemConfig();
  cfg.fontGlobal = 'Roboto';
  cfg.fontHeadings = 'inherit';
  cfg.fontBody = 'inherit';
  cfg.fontButtons = 'inherit';
  cfg.fontSidebar = 'inherit';
  applySystemFonts(cfg);
  saveData();
  renderApp();
  showToast('Todas as fontes restauradas para Roboto!', 'cyan');
}

function applySystemConfig() {
  const cfg = getSystemConfig();
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (root && typeof root.setAttribute === 'function') {
    root.setAttribute('data-btn-size', cfg.buttonSize || 'md');
    root.setAttribute('data-btn-shape', cfg.buttonShape || 'rounded');
    root.setAttribute('data-accent', cfg.accentColor || 'amber');
    root.setAttribute('data-btn-upper', cfg.buttonUppercase ? 'true' : 'false');
    root.setAttribute('data-layout-width', cfg.layoutWidth || 'wide');
    root.setAttribute('data-card-style', cfg.cardStyle || 'glass');
    root.setAttribute('data-card-radius', cfg.cardRadius || 'lg');
    root.setAttribute('data-font-scale', cfg.fontScale || 'md');
  }
  applyCustomColorVars(cfg.customAccentHex || '#f59e0b');
  applySystemFonts(cfg);
  try {
    document.title = `${cfg.appName || 'AD MÍDIA HUB'} — ${cfg.churchName || 'Assembleia de Deus'}`;
  } catch (e) {}
}

// ============================================================================
// PERMISSÕES E PRIVACIDADE DE ACESSO (RBAC)
// ============================================================================

function getLoggedInUser() {
  if (!state.authEmail) return null;
  const email = state.authEmail.toLowerCase().trim();
  const isFernando = email === 'fernandosantanaferramentas@gmail.com' ||
                     email === 'fernandobritosantana@gmail.com' ||
                     email === 'fernandobritossantana@gmail.com' ||
                     email === 'fernandosantana@gmail.com';
  if (isFernando) {
    const fMem = state.members.find(m => m.id === 'm1') || state.members.find(m => m.roleType === 'developer');
    if (fMem) return fMem;
  }
  return state.members.find(m =>
    (m.email || '').toLowerCase().trim() === email ||
    (Array.isArray(m.secondaryEmails) && m.secondaryEmails.includes(email))
  ) || null;
}

function getEffectiveUser() {
  const logged = getLoggedInUser();
  const active = state.activeMemberId ? getMemberById(state.activeMemberId) : null;
  // Se o usuário logado for Desenvolvedor ou Diretor, permite simular as permissões do voluntário ativo no modo equipe
  if (logged && (logged.roleType === 'developer' || logged.roleType === 'director')) {
    if (state.mode === 'team' && active) {
      return active;
    }
    return logged;
  }
  return logged || active;
}

function isDeveloperUser(member = getLoggedInUser()) {
  if (!member) return false;
  const email = (state.authEmail || member.email || '').toLowerCase().trim();
  const isFernandoEmail =
    email === 'fernandosantanaferramentas@gmail.com' ||
    email === 'fernandobritosantana@gmail.com' ||
    email === 'fernandobritossantana@gmail.com';
  return (member.id === 'm1' && member.roleType === 'developer') || (isFernandoEmail && member.roleType === 'developer');
}

function isPrivilegedUser(member = getEffectiveUser()) {
  if (!member) return false;
  return member.roleType === 'developer' || member.roleType === 'director' || member.roleType === 'leader';
}

function canEvaluateVolunteers() {
  const logged = getLoggedInUser();
  if (!logged) return false;
  return logged.roleType === 'developer' || logged.roleType === 'director' || logged.roleType === 'leader';
}

function canMarkAttendanceUser(member = getEffectiveUser()) {
  if (!member) {
    return state.mode === 'director';
  }
  return member.roleType === 'developer' || 
         member.roleType === 'director' || 
         member.roleType === 'leader' || 
         member.canMarkAttendance === true ||
         Boolean(member.permissions && member.permissions.markAttendance);
}

function toggleMemberAttendancePermission(memberId) {
  const logged = getEffectiveUser();
  if (!logged || (logged.roleType !== 'developer' && logged.roleType !== 'director' && logged.roleType !== 'leader')) {
    showToast('Apenas a liderança da mídia pode autorizar quem marca frequência.', 'rose');
    return;
  }
  const member = getMemberById(memberId);
  if (!member) return;
  member.canMarkAttendance = !member.canMarkAttendance;
  saveData();
  renderApp();
  showToast(
    member.canMarkAttendance
      ? `✅ ${member.name} agora tem permissão para marcar frequência no QR Code!`
      : `🔒 Permissão de marcar frequência removida de ${member.name}.`,
    member.canMarkAttendance ? 'emerald' : 'amber'
  );
}

function enforcePrivacyState() {
  const logged = getLoggedInUser();
  if (!logged) return;
  if (!isDeveloperUser(logged) && state.activeTab === 'system_settings') {
    state.activeTab = isPrivilegedUser(logged) ? 'schedules' : 'my_area';
  }
  if (!isPrivilegedUser(logged)) {
    // Voluntário comum: trava no próprio perfil e respeita permissões granulares concedidas pela liderança
    state.mode = 'team';
    state.activeMemberId = logged.id;
    const permCheck = (k) => (typeof hasMemberPermission === 'function' ? hasMemberPermission(logged, k) : false);
    if (state.activeTab === 'permissions' || state.activeTab === 'system_settings') {
      state.activeTab = 'my_area';
    } else if (state.activeTab === 'registrations' && !permCheck('approveRegistrations')) {
      state.activeTab = 'my_area';
    } else if (state.activeTab === 'members' && !permCheck('viewMembers')) {
      state.activeTab = 'my_area';
    } else if (state.activeTab === 'reports' && !permCheck('viewReports')) {
      state.activeTab = 'my_area';
    } else if (state.activeTab === 'equipments' && !permCheck('viewEquipments') && !permCheck('manageEquipments')) {
      state.activeTab = 'my_area';
    } else if (state.activeTab === 'content_studio' && !permCheck('viewContentStudio') && !permCheck('manageContent')) {
      state.activeTab = 'my_area';
    } else if (state.activeTab === 'dashboard' && !permCheck('viewDashboard')) {
      state.activeTab = 'my_area';
    }
  }
}

// ============================================================================
// URL BASE DO APP & SINCRONIZAÇÃO EM NUVEM SIMULTÂNEA (VERCEL)
// ============================================================================

function getAppBaseUrl() {
  const cfg = getSystemConfig();
  if (cfg.messages && cfg.messages.customAppUrl && cfg.messages.customAppUrl.trim()) {
    return cfg.messages.customAppUrl.trim().replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location && window.location.origin) {
    if (window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')) {
      return window.location.origin;
    }
  }
  return 'https://ad-midia-hub.vercel.app';
}

const PRIMARY_CLOUD_API = '/api/state';

function isUserEditingForm() {
  if (typeof document === 'undefined' || !document.activeElement) return false;
  const tag = (document.activeElement.tagName || '').toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

async function syncFromCloud(silent = false) {
  if (silent && isUserEditingForm()) return;
  try {
    state.cloudSyncStatus = 'syncing';
    let cloudData = null;
    let cloudNotFound = false;
    let cloudBlobError = '';

    // Endpoint único 100% Vercel & GitHub (/api/state)
    try {
      const res = await fetch(PRIMARY_CLOUD_API, {
        cache: 'no-store',
        headers: getAuthHeaders()
      });
      const json = await res.json().catch(() => null);
      if (json && json.storageProvider) {
        state.cloudStorageProvider = json.storageProvider;
      }
      if (json && json.blobError) {
        cloudBlobError = String(json.blobError);
      }
      if (res.ok && json && json.ok && json.data) {
        cloudData = json.data;
      } else if (res.ok && json && json.notFound === true && !cloudBlobError) {
        cloudNotFound = true;
      }
    } catch (_) {}

    if (cloudData) {
      // Proteção de auto-recuperação na migração Blob -> Redis:
      // Se este aparelho possui backup local mais completo (mais escalas, mais voluntários ou mais presenças)
      // do que a carga inicial v1/v2 do Redis, restaura automaticamente os dados completos para a nuvem!
      const cloudVer = Number(cloudData.version) || 0;
      const localMembersCount = Array.isArray(state.members) ? state.members.length : 0;
      const cloudMembersCount = Array.isArray(cloudData.members) ? cloudData.members.length : 0;
      const localSchedulesCount = Array.isArray(state.schedules) ? state.schedules.length : 0;
      const cloudSchedulesCount = Array.isArray(cloudData.schedules) ? cloudData.schedules.length : 0;
      const countAtt = (arr) => (Array.isArray(arr) ? arr.reduce((sum, m) => sum + (Array.isArray(m.attendanceLogs) ? m.attendanceLogs.length : 0), 0) : 0);
      const localAttCount = countAtt(state.members);
      const cloudAttCount = countAtt(cloudData.members);

      if (
        cloudVer <= 2 &&
        localMembersCount >= 35 &&
        (localSchedulesCount > cloudSchedulesCount || localMembersCount > cloudMembersCount || localAttCount > cloudAttCount)
      ) {
        state.cloudVersion = cloudVer;
        await pushToCloud(true);
        showToast('✅ Dados mais completos deste aparelho foram restaurados na nuvem!', 'emerald');
        return;
      }

      // Se este aparelho tem alterações locais pendentes (feitas enquanto o botão estava amarelo/offline),
      // NUNCA sobrescreve silenciosamente — envia as alterações pendentes para a nuvem assim que reconectar!
      const hasPendingLocal = (() => {
        try { return localStorage.getItem('ad_midia_hub_unsynced_local') === '1'; } catch (_) { return false; }
      })();
      if (hasPendingLocal && isPrivilegedUser(getLoggedInUser())) {
        state.cloudVersion = Number(cloudData.version) || state.cloudVersion || 0;
        await pushToCloud(true);
        showToast('✅ Alterações feitas offline foram sincronizadas com a nuvem!', 'emerald');
        return;
      }

      const remoteUpdatedAt = cloudData.updatedAt || '';
      const hasRemoteChange = !state.lastCloudUpdatedAt || !remoteUpdatedAt || remoteUpdatedAt !== state.lastCloudUpdatedAt;

      if (hasRemoteChange || !silent) {
        // Salva snapshot automático de segurança antes de aplicar dados da nuvem
        try {
          if (Array.isArray(state.members) && state.members.length > 0) {
            localStorage.setItem('ad_midia_hub_auto_backup_v1', JSON.stringify({
              savedAt: new Date().toISOString(),
              members: state.members,
              schedules: state.schedules,
              pendingRegistrations: state.pendingRegistrations || []
            }));
          }
        } catch (_) {}
        if (Array.isArray(cloudData.roles) && cloudData.roles.length > 0) state.roles = cloudData.roles;
        if (Array.isArray(cloudData.members) && cloudData.members.length > 0) state.members = cloudData.members;
        if (Array.isArray(cloudData.schedules)) state.schedules = cloudData.schedules;
        if (Array.isArray(cloudData.contentMap)) state.contentMap = cloudData.contentMap;
        if (cloudData.contentStudio && typeof cloudData.contentStudio === 'object') {
          state.contentStudio = mergeContentStudio(cloudData.contentStudio);
        }
        if (Array.isArray(cloudData.equipments)) {
          state.equipments = cloudData.equipments;
        }
        if (Array.isArray(cloudData.pendingRegistrations)) {
          state.pendingRegistrations = cloudData.pendingRegistrations;
        }
        if (typeof cloudData.version === 'number') state.cloudVersion = cloudData.version;
        if (Array.isArray(cloudData.auditLog)) state.cloudAuditLog = cloudData.auditLog;
        if (cloudData.systemConfig && typeof cloudData.systemConfig === 'object') {
          state.systemConfig = mergeSystemConfig(cloudData.systemConfig);
          applySystemConfig();
        }
        if (remoteUpdatedAt) state.lastCloudUpdatedAt = remoteUpdatedAt;

        normalizeLoadedState();
        saveLocalCacheOnly();
        state.cloudSyncStatus = 'synced';
        // Nunca re-renderizar a tela de login silenciosamente (evita apagar e-mail/senha digitados)
        const isLogged = Boolean(state.authEmail && getLoggedInUser());
        if (!silent || (isLogged && !isUserEditingForm())) {
          renderApp();
        }
      } else {
        state.cloudSyncStatus = 'synced';
      }

      if (!silent) showToast('Banco em nuvem Vercel sincronizado entre todos os aparelhos!', 'emerald');
    } else if (cloudNotFound && !cloudBlobError && isPrivilegedUser(getLoggedInUser())) {
      await pushToCloud();
      const isLogged = Boolean(state.authEmail && getLoggedInUser());
      if (!silent || (isLogged && !isUserEditingForm())) renderApp();
    } else {
      state.cloudSyncStatus = 'local';
      if (!silent) {
        showToast(
          cloudBlobError
            ? `⚠️ Banco na nuvem temporariamente indisponível: ${cloudBlobError}`
            : '⚠️ Não foi possível sincronizar com o banco na nuvem agora.',
          'amber'
        );
        renderApp();
      }
    }
  } catch (err) {
    state.cloudSyncStatus = 'local';
    if (!silent) renderApp();
  }
}

async function pushToCloud(forceOverwrite = false) {
  const logged = getLoggedInUser();
  const nowIso = new Date().toISOString();
  const actorLabel = logged ? `${logged.name} (${logged.email})` : 'system';
  const payloadObj = {
    expectedVersion: state.cloudVersion || 0,
    forceOverwrite: Boolean(forceOverwrite),
    roles: state.roles,
    members: state.members,
    schedules: state.schedules,
    contentMap: Array.isArray(state.contentMap) ? state.contentMap : [],
    contentStudio: getContentStudio(),
    equipments: Array.isArray(state.equipments) ? state.equipments : [],
    pendingRegistrations: Array.isArray(state.pendingRegistrations) ? state.pendingRegistrations : [],
    systemConfig: getSystemConfig(),
    updatedAt: nowIso,
    updatedBy: actorLabel
  };
  const bodyStr = JSON.stringify(payloadObj);

  let synced = false;

  // Gravar exclusivamente no servidor Vercel (/api/state)
  try {
    const res = await fetch(PRIMARY_CLOUD_API, {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: bodyStr
    });
    if (res.status === 409) {
      const conflictJson = await res.json().catch(() => ({}));
      showToast(`⚠️ Conflito de edição: ${conflictJson.updatedBy || 'outro líder'} salvou dados mais recentes. Sincronizando...`, 'amber');
      await syncFromCloud(false);
      return;
    }
    if (res.ok) {
      const json = await res.json().catch(() => null);
      if (json && json.storageProvider) {
        state.cloudStorageProvider = json.storageProvider;
      }
      if (json && json.ok) {
        synced = true;
        state.lastCloudUpdatedAt = json.updatedAt || nowIso;
        if (typeof json.version === 'number') state.cloudVersion = json.version;
        if (Array.isArray(json.auditLog)) state.cloudAuditLog = json.auditLog;
      }
    }
  } catch (_) {}

  state.cloudSyncStatus = synced ? 'synced' : 'local';
  try {
    if (synced) {
      localStorage.removeItem('ad_midia_hub_unsynced_local');
    } else {
      localStorage.setItem('ad_midia_hub_unsynced_local', '1');
    }
  } catch (_) {}
  if (!isUserEditingForm()) {
    renderApp();
  }
}

// Sincronização periódica em segundo plano (a cada 20 segundos), foco e atalho ESC para fechar modais
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        syncFromCloud(true);
      }
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        const modalIds = [
          'modal-schedule',
          'modal-member',
          'modal-role',
          'modal-storyboard',
          'modal-qr',
          'modal-signature',
          'modal-evaluate',
          'modal-switch-user',
          'modal-scan-attendance',
          'modal-image-cropper',
          'modal-adjust-schedule',
          'modal-install-pwa',
          'modal-dashboard-popup',
          'modal-content-item'
        ];
        modalIds.forEach(id => {
          const el = document.getElementById(id);
          if (el && !el.classList.contains('hidden')) {
            el.classList.add('hidden');
          }
        });
      }
    });
  }
  let _lastAutoSyncAt = 0;
  const runThrottledSync = (minIntervalMs) => {
    const now = Date.now();
    if (now - _lastAutoSyncAt < minIntervalMs) return;
    _lastAutoSyncAt = now;
    syncFromCloud(true);
  };
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('focus', () => {
      runThrottledSync(45000);
    });
  }
  // Polling econômico (3 minutos) para economizar operações na nuvem
  setInterval(() => {
    if (document.visibilityState === 'visible') {
      runThrottledSync(150000);
    }
  }, 180000);
}

// ============================================================================
// INSTALAÇÃO DIRETA DO APP NO CELULAR (PWA — ANDROID 1-TOQUE & GUIA iOS)
// ============================================================================

let deferredPwaPrompt = null;
let pwaBannerDismissed = false;
try {
  pwaBannerDismissed = localStorage.getItem('ad_midia_pwa_banner_dismissed') === '1';
} catch (_) {}

function isPwaInstalled() {
  if (typeof window === 'undefined') return false;
  const standaloneMedia = typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches;
  const iosStandalone = typeof window.navigator !== 'undefined' && window.navigator.standalone === true;
  return Boolean(standaloneMedia || iosStandalone);
}

function isIosDevice() {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent || '');
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPwaPrompt = e;
    if (typeof renderApp === 'function' && !isUserEditingForm()) {
      renderApp();
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredPwaPrompt = null;
    if (typeof showToast === 'function') {
      showToast('🎉 Aplicativo instalado na tela inicial com sucesso!', 'emerald');
    }
    if (typeof renderApp === 'function') {
      renderApp();
    }
  });
}

function dismissPwaBanner() {
  pwaBannerDismissed = true;
  try {
    localStorage.setItem('ad_midia_pwa_banner_dismissed', '1');
  } catch (_) {}
  renderApp();
}

function closeInstallPwaModal() {
  const modal = document.getElementById('modal-install-pwa');
  if (modal) modal.classList.add('hidden');
}

async function triggerInstallPwa() {
  if (isPwaInstalled()) {
    showToast('✅ O aplicativo já está instalado no seu aparelho!', 'emerald');
    return;
  }

  // 1. Android / Chrome / Edge: Instalação nativa com 1 toque!
  if (deferredPwaPrompt) {
    try {
      deferredPwaPrompt.prompt();
      const choiceResult = await deferredPwaPrompt.userChoice;
      if (choiceResult && choiceResult.outcome === 'accepted') {
        showToast('📲 Instalando o aplicativo na sua tela inicial...', 'emerald');
        deferredPwaPrompt = null;
      } else {
        showToast('Instalação cancelada. Você pode instalar quando quiser pelo botão no topo.', 'amber');
      }
      renderApp();
      return;
    } catch (err) {
      console.warn('Prompt nativo PWA indisponível:', err);
    }
  }

  // 2. iPhone / iPad (Safari) ou navegadores sem prompt automático: abre guia visual claro
  const modal = document.getElementById('modal-install-pwa');
  const box = document.getElementById('install-pwa-instructions');
  if (!modal || !box) {
    showToast('No menu do navegador, toque em "Instalar aplicativo" ou "Adicionar à tela inicial".', 'amber');
    return;
  }

  const cfg = getSystemConfig();
  const appName = escapeHTML(cfg.appName || 'AD MÍDIA HUB');

  if (isIosDevice()) {
    box.innerHTML = `
      <div class="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 font-semibold">
        📱 No <strong>iPhone / iPad (Safari)</strong>, siga os 3 passos abaixo para instalar o <strong>${appName}</strong>:
      </div>
      <ol class="space-y-2.5 pl-1">
        <li class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
          <span class="w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-extrabold text-xs flex items-center justify-center shrink-0">1</span>
          <span>Toque no botão <strong>Compartilhar</strong> (ícone de quadrado com seta para cima <strong>↑</strong>) na barra inferior do Safari.</span>
        </li>
        <li class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
          <span class="w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-extrabold text-xs flex items-center justify-center shrink-0">2</span>
          <span>Role as opções para baixo e toque em <strong>"Adicionar à Tela de Início"</strong>.</span>
        </li>
        <li class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
          <span class="w-6 h-6 rounded-full bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">3</span>
          <span>Toque em <strong>"Adicionar"</strong> no canto superior direito. Pronto! O ícone aparecerá junto aos seus apps.</span>
        </li>
      </ol>
    `;
  } else {
    box.innerHTML = `
      <div class="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 font-semibold">
        🤖 No <strong>Android (Google Chrome)</strong> ou <strong>Computador</strong>, instale o <strong>${appName}</strong> em segundos:
      </div>
      <ol class="space-y-2.5 pl-1">
        <li class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
          <span class="w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-extrabold text-xs flex items-center justify-center shrink-0">1</span>
          <span>Toque nos <strong>3 pontinhos (⋮)</strong> no canto superior direito do Google Chrome.</span>
        </li>
        <li class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
          <span class="w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-extrabold text-xs flex items-center justify-center shrink-0">2</span>
          <span>Selecione <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.</span>
        </li>
        <li class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
          <span class="w-6 h-6 rounded-full bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">3</span>
          <span>Confirme em <strong>"Instalar"</strong>. O aplicativo abrirá em tela cheia como app nativo!</span>
        </li>
      </ol>
    `;
  }

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

// ============================================================================
// FUNÇÕES DE PESQUISA DE VOLUNTÁRIOS (MEMBROS, ESCALA E FREQUÊNCIA)
// ============================================================================

function executeMemberSearch() {
  const input = document.getElementById('member-search-input');
  if (input) {
    state.memberSearch = (input.value || '').trim();
  }
  renderApp();
}

function clearMemberSearch() {
  state.memberSearch = '';
  const input = document.getElementById('member-search-input');
  if (input) input.value = '';
  renderApp();
}

function executeScheduleVolunteerSearch() {
  const input = document.getElementById('schedule-volunteer-search-input');
  if (input) {
    state.scheduleVolunteerSearch = (input.value || '').trim();
  }
  renderApp();
}

function clearScheduleVolunteerSearch() {
  state.scheduleVolunteerSearch = '';
  const input = document.getElementById('schedule-volunteer-search-input');
  if (input) input.value = '';
  renderApp();
}

function executeAttendanceVolunteerSearch() {
  const input = document.getElementById('attendance-volunteer-search-input');
  if (input) {
    state.attendanceVolunteerSearch = (input.value || '').trim();
  }
  renderApp();
}

function clearAttendanceVolunteerSearch() {
  state.attendanceVolunteerSearch = '';
  const input = document.getElementById('attendance-volunteer-search-input');
  if (input) input.value = '';
  renderApp();
}

function normalizeLoadedState() {
  if (!state.roles.some(r => r.id === 'designer')) {
    const designerDefault = window.MEDIA_ROLES.find(r => r.id === 'designer');
    if (designerDefault) state.roles.push(designerDefault);
  }

  state.schedules.forEach(s => {
    if (!Array.isArray(s.storyboard) || s.storyboard.length === 0) {
      s.storyboard = JSON.parse(JSON.stringify(window.DEFAULT_STORYBOARD || []));
    }
  });

  // Enriquecer apenas metadados faltantes em membros EXISTENTES — NUNCA ressuscitar voluntários excluídos!
  const normKey = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const phoneKey = (p) => {
    const d = String(p || '').replace(/\D/g, '');
    return d.length >= 8 ? d.slice(-8) : '';
  };

  if (state.members.length === 0) {
    state.members = JSON.parse(JSON.stringify(window.INITIAL_MEMBERS || []));
  } else {
    (window.INITIAL_MEMBERS || []).forEach(initMem => {
      const initNormName = normKey(initMem.name);
      const initPhone = phoneKey(initMem.phone);
      const existing = state.members.find(m =>
        m.id === initMem.id ||
        (initNormName && normKey(m.name) === initNormName) ||
        (initPhone && phoneKey(m.phone) === initPhone)
      );
      if (existing) {
        if (initMem.nickname && !existing.nickname) existing.nickname = initMem.nickname;
        if (initMem.age && !existing.age) existing.age = initMem.age;
        if (initMem.congregation && (!existing.congregation || existing.congregation === '--')) existing.congregation = initMem.congregation;
        if (initMem.experienceTime && !existing.experienceTime) existing.experienceTime = initMem.experienceTime;
        if (initMem.phone && !existing.phone) existing.phone = initMem.phone;
        if (initMem.birthDate && !existing.birthDate) existing.birthDate = initMem.birthDate;
        if (initMem.memberCardNumber && !existing.memberCardNumber) existing.memberCardNumber = initMem.memberCardNumber;
      }
    });
  }

  state.members.forEach(m => {
    const initialRef = window.INITIAL_MEMBERS.find(im => im.id === m.id);
    if (typeof m.historyParticipations !== 'number') {
      m.historyParticipations = 0;
    }
    if (typeof m.bonusXp !== 'number') {
      m.bonusXp = 0;
    }
    if (typeof m.starRating !== 'number') {
      m.starRating = initialRef?.starRating ?? 0;
    }
    if (!m.email && initialRef?.email) {
      m.email = initialRef.email;
    }
    if (initialRef?.birthDate && !m.birthDate) {
      m.birthDate = initialRef.birthDate;
    }
    if (initialRef?.memberCardNumber && !m.memberCardNumber) {
      m.memberCardNumber = initialRef.memberCardNumber;
    }
    if (initialRef?.congregation && (!m.congregation || m.congregation === '--')) {
      m.congregation = initialRef.congregation;
    }
    if (m.id === 'm1') {
      m.email = 'fernandosantanaferramentas@gmail.com';
      m.secondaryEmails = ['fernandobritosantana@gmail.com', 'fernandobritossantana@gmail.com'];
      m.roleType = 'developer';
      m.canMarkAttendance = true;
      m.starRating = 10;
      m.qrToken = 'ADMIDIA-M1-FERNANDO';
    }
    if (!m.password || (m.id === 'm1' && m.password === 'admin123')) {
      m.password = initialRef?.password || 'N@ndo201807';
    }
    if (initialRef?.qrToken) {
      m.qrToken = initialRef.qrToken;
    } else if (!m.qrToken) {
      const slug = (m.name || 'USER').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
      m.qrToken = `ADMIDIA-${m.id.toUpperCase()}-${slug}`;
    }
    if (!Array.isArray(m.attendanceLogs)) {
      m.attendanceLogs = [];
    }
    if (!Array.isArray(m.blockedDates)) {
      m.blockedDates = [];
    }
    if (!Array.isArray(m.evaluationHistory)) {
      m.evaluationHistory = [];
    }
    // Sanitizar IDs legados de funções órfãs para funções oficiais
    if (Array.isArray(m.skills)) {
      const legacyMap = {
        corte_mesa: 'corte_live',
        fotografia_feed: 'fotografo',
        fotografia_stories: 'storymaker',
        social_media_ao_vivo: 'social_media',
        cinegrafista_3: 'role_1794886302801',
        iluminacao: 'role_1794889534862',
        editor_corte: 'editor_video'
      };
      const validIds = new Set(state.roles.map(r => r.id));
      const cleanSkills = [];
      m.skills.forEach(sk => {
        const mapped = legacyMap[sk] || sk;
        if (validIds.has(mapped) && !cleanSkills.includes(mapped)) {
          cleanSkills.push(mapped);
        }
      });
      m.skills = cleanSkills;
    }
    if (m.id === 'm22' && (!m.roleType || m.roleType === 'member')) {
      m.roleType = 'leader';
      m.canMarkAttendance = true;
    }
    if (m.roleType === 'developer' || m.roleType === 'director' || m.roleType === 'leader') {
      m.canMarkAttendance = true;
    } else if (typeof m.canMarkAttendance !== 'boolean') {
      m.canMarkAttendance = false;
    }

    // Garantir data de registro confiável para ordenação precisa por data
    if (!m.createdAt) {
      if (m.id && m.id.startsWith('m_')) {
        const ts = Number(m.id.split('_')[1]);
        m.createdAt = !isNaN(ts) && ts > 1000000000 ? new Date(ts).toISOString() : new Date(2025, 0, 1 + idx, 10, 0, 0).toISOString();
      } else if (m.id && /^m\d+$/i.test(m.id)) {
        const num = parseInt(m.id.replace(/\D/g, ''), 10) || (idx + 1);
        m.createdAt = new Date(2025, 0, num, 10, 0, 0).toISOString();
      } else {
        m.createdAt = new Date(2025, 0, 1 + idx, 10, 0, 0).toISOString();
      }
    }
  });

  enforcePrivacyState();

  if (!state.members.some(m => m.id === state.activeMemberId)) {
    const logged = getLoggedInUser();
    state.activeMemberId = logged?.id || state.members[0]?.id || 'm1';
  }

  sortSchedules();

  if (!state.selectedScheduleId && state.schedules.length > 0) {
    state.selectedScheduleId = state.schedules[0].id;
  }
}

function loadData() {
  try {
    const savedRoles = localStorage.getItem(STORAGE_KEYS.ROLES);
    const savedMembers = localStorage.getItem(STORAGE_KEYS.MEMBERS);
    const savedSchedules = localStorage.getItem(STORAGE_KEYS.SCHEDULES);
    const savedContentMap = localStorage.getItem(STORAGE_KEYS.CONTENT_MAP);
    const savedContentStudio = localStorage.getItem(STORAGE_KEYS.CONTENT_STUDIO);
    const savedEquipments = localStorage.getItem(STORAGE_KEYS.EQUIPMENTS);
    const savedPendingRegs = localStorage.getItem(STORAGE_KEYS.PENDING_REGISTRATIONS);
    const savedSystemConfig = localStorage.getItem(STORAGE_KEYS.SYSTEM_CONFIG);

    state.roles = savedRoles ? JSON.parse(savedRoles) : [...window.MEDIA_ROLES];
    state.members = savedMembers ? JSON.parse(savedMembers) : [...window.INITIAL_MEMBERS];
    state.schedules = savedSchedules ? JSON.parse(savedSchedules) : [...window.INITIAL_SCHEDULES];
    state.contentMap = savedContentMap ? JSON.parse(savedContentMap) : [];
    state.contentStudio = savedContentStudio ? mergeContentStudio(JSON.parse(savedContentStudio)) : mergeContentStudio(null);
    state.equipments = savedEquipments ? JSON.parse(savedEquipments) : getDefaultEquipmentsSeed();
    state.pendingRegistrations = savedPendingRegs ? JSON.parse(savedPendingRegs) : [];
    state.systemConfig = savedSystemConfig ? mergeSystemConfig(JSON.parse(savedSystemConfig)) : mergeSystemConfig(null);

    if (!localStorage.getItem(STORAGE_KEYS.THEME) && state.systemConfig.defaultTheme) {
      applyTheme(state.systemConfig.defaultTheme);
    }
    applySystemConfig();
    normalizeLoadedState();
  } catch (e) {
    console.error('Erro ao carregar dados locais:', e);
    state.roles = [...window.MEDIA_ROLES];
    state.members = [...window.INITIAL_MEMBERS];
    state.schedules = [...window.INITIAL_SCHEDULES];
    state.systemConfig = mergeSystemConfig(null);
    applySystemConfig();
  }
}

function saveLocalCacheOnly() {
  sortSchedules();
  localStorage.setItem(STORAGE_KEYS.ROLES, JSON.stringify(state.roles));
  localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(state.members));
  localStorage.setItem(STORAGE_KEYS.SCHEDULES, JSON.stringify(state.schedules));
  localStorage.setItem(STORAGE_KEYS.CONTENT_MAP, JSON.stringify(Array.isArray(state.contentMap) ? state.contentMap : []));
  localStorage.setItem(STORAGE_KEYS.CONTENT_STUDIO, JSON.stringify(getContentStudio()));
  localStorage.setItem(STORAGE_KEYS.EQUIPMENTS, JSON.stringify(Array.isArray(state.equipments) ? state.equipments : []));
  localStorage.setItem(STORAGE_KEYS.PENDING_REGISTRATIONS, JSON.stringify(Array.isArray(state.pendingRegistrations) ? state.pendingRegistrations : []));
  localStorage.setItem(STORAGE_KEYS.SYSTEM_CONFIG, JSON.stringify(getSystemConfig()));
  localStorage.setItem(STORAGE_KEYS.MODE, state.mode);
  localStorage.setItem(STORAGE_KEYS.ACTIVE_MEMBER, state.activeMemberId);
  if (state.authEmail) {
    localStorage.setItem(STORAGE_KEYS.AUTH_EMAIL, state.authEmail);
  } else {
    localStorage.removeItem(STORAGE_KEYS.AUTH_EMAIL);
  }
}

let _cloudPushTimer = null;
function pushToCloudDebounced() {
  if (_cloudPushTimer) clearTimeout(_cloudPushTimer);
  _cloudPushTimer = setTimeout(() => {
    _cloudPushTimer = null;
    pushToCloud();
  }, 350);
}

function saveData() {
  enforcePrivacyState();
  saveLocalCacheOnly();
  pushToCloudDebounced();
}

function sortSchedules() {
  state.schedules.sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
}

// ============================================================================
// SISTEMA CENTRAL DE ORDENAÇÃO DE LISTAS (A-Z, Z-A E DATA DE REGISTRO)
// ============================================================================

function sortItemsByCriteria(items, criteria = 'name_asc', nameGetter = (x) => x?.name, dateGetter = (x) => x?.createdAt || x?.date || x?.id) {
  if (!Array.isArray(items)) return [];
  const list = [...items];
  list.sort((a, b) => {
    const nameA = String(nameGetter(a) || '').trim();
    const nameB = String(nameGetter(b) || '').trim();
    if (criteria === 'name_asc') {
      return nameA.localeCompare(nameB, 'pt-BR', { sensitivity: 'base' });
    }
    if (criteria === 'name_desc') {
      return nameB.localeCompare(nameA, 'pt-BR', { sensitivity: 'base' });
    }
    if (criteria === 'date_desc') {
      const valA = dateGetter(a);
      const valB = dateGetter(b);
      const timeA = new Date(valA).getTime() || (typeof valA === 'string' && valA.startsWith('m_') ? Number(valA.split('_')[1]) : 0);
      const timeB = new Date(valB).getTime() || (typeof valB === 'string' && valB.startsWith('m_') ? Number(valB.split('_')[1]) : 0);
      if (timeB !== timeA) return timeB - timeA;
      return nameA.localeCompare(nameB, 'pt-BR', { sensitivity: 'base' });
    }
    if (criteria === 'date_asc') {
      const valA = dateGetter(a);
      const valB = dateGetter(b);
      const timeA = new Date(valA).getTime() || (typeof valA === 'string' && valA.startsWith('m_') ? Number(valA.split('_')[1]) : 0);
      const timeB = new Date(valB).getTime() || (typeof valB === 'string' && valB.startsWith('m_') ? Number(valB.split('_')[1]) : 0);
      if (timeA !== timeB) return timeA - timeB;
      return nameA.localeCompare(nameB, 'pt-BR', { sensitivity: 'base' });
    }
    return nameA.localeCompare(nameB, 'pt-BR', { sensitivity: 'base' });
  });
  return list;
}

function resetDemoData() {
  if (!confirm('Deseja zerar o banco de dados (remover todos os cultos/eventos e manter apenas Fernando Santana e Lucas Henrique)?')) return;
  localStorage.removeItem(STORAGE_KEYS.ROLES);
  localStorage.removeItem(STORAGE_KEYS.MEMBERS);
  localStorage.removeItem(STORAGE_KEYS.SCHEDULES);
  loadData();
  state.selectedScheduleId = null;
  saveData();
  renderApp();
  showToast('Banco de dados zerado! Apenas Fernando Santana e Lucas Henrique estão cadastrados.', 'cyan');
}

// ============================================================================
// AUTENTICAÇÃO VIA GMAIL & AUTO-CADASTRO EM NUVEM
// ============================================================================

function toggleLoginPasswordVisibility() {
  const inp = document.getElementById('gmail-password-input');
  const icon = document.getElementById('gmail-pass-eye-icon');
  if (!inp) return;
  const isPass = inp.type === 'password';
  inp.type = isPass ? 'text' : 'password';
  if (icon) {
    icon.setAttribute('data-lucide', isPass ? 'eye-off' : 'eye');
    if (window.lucide) window.lucide.createIcons();
  }
}

async function fetchCloudMembersSilently() {
  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 3500) : null;
    const res = await fetch(PRIMARY_CLOUD_API, {
      cache: 'no-store',
      signal: controller ? controller.signal : undefined
    });
    if (timer) clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      if (json && json.ok && json.data) {
        if (Array.isArray(json.data.roles) && json.data.roles.length > 0) state.roles = json.data.roles;
        if (Array.isArray(json.data.members) && json.data.members.length > 0) state.members = json.data.members;
        if (Array.isArray(json.data.schedules)) state.schedules = json.data.schedules;
        if (json.data.systemConfig && typeof json.data.systemConfig === 'object') {
          state.systemConfig = mergeSystemConfig(json.data.systemConfig);
          applySystemConfig();
        }
        normalizeLoadedState();
        saveLocalCacheOnly();
      }
    }
  } catch (_) {}
}

let _failedLoginAttempts = 0;
let _loginLockedUntil = 0;

async function handleGmailLogin(e) {
  e.preventDefault();
  const nowMs = Date.now();
  if (_loginLockedUntil > nowMs) {
    const secs = Math.ceil((_loginLockedUntil - nowMs) / 1000);
    showToast(`🔒 Muitas tentativas incorretas. Aguarde ${secs}s para tentar novamente.`, 'rose');
    return;
  }

  const input = document.getElementById('gmail-login-input');
  const passInput = document.getElementById('gmail-password-input');
  const email = (input?.value || '').trim().toLowerCase();
  const password = (passInput?.value || '').trim();

  if (!email || !email.includes('@')) {
    showToast('Digite um endereço de e-mail Google (Gmail) válido.', 'rose');
    return;
  }

  const isFernando =
    email === 'fernandosantanaferramentas@gmail.com' ||
    email === 'fernandobritosantana@gmail.com' ||
    email === 'fernandobritossantana@gmail.com' ||
    email === 'fernandosantana@gmail.com';

  const findMatchedMember = () => {
    if (isFernando) {
      const devMem = state.members.find(m => m.id === 'm1') || state.members.find(m => m.roleType === 'developer');
      if (devMem) return devMem;
    }
    return state.members.find(m =>
      (m.email || '').toLowerCase().trim() === email ||
      (Array.isArray(m.secondaryEmails) && m.secondaryEmails.map(s => String(s).toLowerCase().trim()).includes(email))
    ) || null;
  };

  let matchedMember = findMatchedMember();

  // Só busca na nuvem se não encontrou localmente (sem re-renderizar a tela de login!)
  if (!matchedMember) {
    await fetchCloudMembersSilently();
    matchedMember = findMatchedMember();
  }

  if (!matchedMember) {
    const pendingReq = (state.pendingRegistrations || []).find(p => (p.email || '').toLowerCase().trim() === email);
    if (pendingReq) {
      state.lastSubmittedRegistration = pendingReq;
      renderApp();
      showToast('⏳ Seu cadastro está na lista de espera aguardando aprovação da liderança (Diretor, Líder ou Desenvolvedor).', 'amber');
      return;
    }
    showToast('Este Gmail ainda não está cadastrado. Envie sua solicitação de cadastro abaixo para aprovação da liderança.', 'amber');
    toggleLoginRegisterView(true, email);
    return;
  }

  // Valida no servidor (/api/auth) para obter token HMAC assinado e proteger senhas
  const serverAuth = await requestServerSessionToken(matchedMember.email, password, false);

  const expectedPass = matchedMember.password || 'midia123';
  const localPassValid =
    (expectedPass !== '__PROTECTED__' && password === expectedPass) ||
    (isFernando && (password === '123456' || password === 'N@ndo201807' || password === 'midia123'));
  const passValid = serverAuth.ok || (serverAuth.offline && localPassValid) || (isFernando && localPassValid);

  if (!passValid) {
    _failedLoginAttempts += 1;
    if (_failedLoginAttempts >= 5) {
      _loginLockedUntil = Date.now() + 30000;
      _failedLoginAttempts = 0;
      showToast('🔒 5 tentativas incorretas. Acesso pausado por 30 segundos por segurança.', 'rose');
    } else {
      showToast(`Senha incorreta! (${5 - _failedLoginAttempts} tentativa(s) restante(s) — toque no olho para conferir).`, 'rose');
    }
    return;
  }

  _failedLoginAttempts = 0;
  _loginLockedUntil = 0;
  state.authEmail = matchedMember.email;
  state.activeMemberId = matchedMember.id;
  const isAdminOrDirector = isPrivilegedUser(matchedMember);
  state.mode = isAdminOrDirector ? 'director' : 'team';
  if (isDeveloperUser(matchedMember)) {
    // Recarrega estado completo da nuvem com senhas destravadas para o Painel do Desenvolvedor
    setTimeout(() => syncFromCloud(true), 100);
  }
  state.activeTab = isAdminOrDirector ? 'dashboard' : 'my_area';
  saveLocalCacheOnly();
  renderApp();
  showToast(`Bem-vindo(a), ${matchedMember.name}! Acesso liberado.`, 'emerald');
  // Sincroniza em segundo plano após já estar logado
  syncFromCloud(true);
}

// ============================================================================
// GOOGLE SIGN-IN OFICIAL (OAUTH 2.0) — SEM ALTERAR LOGINS EXISTENTES
// ============================================================================

function parseGoogleJwtPayload(token) {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    const jsonStr = new TextDecoder('utf-8').decode(bytes);
    return JSON.parse(jsonStr);
  } catch (err) {
    console.error('Erro ao decodificar token Google:', err);
    return null;
  }
}

async function handleGoogleCredentialResponse(response) {
  const payload = parseGoogleJwtPayload(response?.credential);
  if (!payload || !payload.email) {
    showToast('Não foi possível validar sua conta Google. Tente novamente.', 'rose');
    return;
  }

  const email = String(payload.email).toLowerCase().trim();
  const googleName = (payload.name || email.split('@')[0]).trim();
  const googlePicture = payload.picture || '';

  const isFernando =
    email === 'fernandosantanaferramentas@gmail.com' ||
    email === 'fernandobritosantana@gmail.com' ||
    email === 'fernandobritossantana@gmail.com' ||
    email === 'fernandosantana@gmail.com';

  const findExisting = () => {
    if (isFernando) {
      const devMem = state.members.find(m => m.id === 'm1') || state.members.find(m => m.roleType === 'developer');
      if (devMem) return devMem;
    }
    return state.members.find(m =>
      (m.email || '').toLowerCase().trim() === email ||
      (Array.isArray(m.secondaryEmails) && m.secondaryEmails.map(s => String(s).toLowerCase().trim()).includes(email))
    ) || null;
  };

  let member = findExisting();
  if (!member) {
    await fetchCloudMembersSilently();
    member = findExisting();
  }

  let isNewGoogleUser = false;
  if (member) {
    // Mantém 100% intactos e-mail, senha, funções e XP existentes!
    if (!member.photoUrl && googlePicture) {
      member.photoUrl = googlePicture;
      saveData();
    }
  } else {
    // Novo usuário entrando pela primeira vez com Conta Google -> entra na fila de aprovação!
    if (!Array.isArray(state.pendingRegistrations)) state.pendingRegistrations = [];
    let pending = state.pendingRegistrations.find(p => (p.email || '').toLowerCase() === email);
    if (!pending) {
      pending = {
        id: 'reg_' + Date.now(),
        name: googleName,
        email,
        password: `g_${Math.random().toString(36).slice(2, 10)}`,
        phone: '',
        photoUrl: googlePicture || '',
        skills: state.roles[0] ? [state.roles[0].id] : [],
        viaGoogle: true,
        requestedAt: new Date().toISOString()
      };
      state.pendingRegistrations.unshift(pending);
      saveData();
    }
    state.lastSubmittedRegistration = pending;
    renderApp();
    showToast('⏳ Solicitação de cadastro enviada! Você está na lista de espera aguardando aprovação da liderança.', 'amber');
    return;
  }

  await requestServerSessionToken(member.email, '', true);
  state.authEmail = member.email;
  state.activeMemberId = member.id;
  const isAdminOrDirector = isPrivilegedUser(member);
  state.mode = isAdminOrDirector ? 'director' : 'team';
  state.activeTab = isAdminOrDirector ? 'dashboard' : 'my_area';
  saveLocalCacheOnly();
  renderApp();
  showToast(
    isNewGoogleUser
      ? `🎉 Bem-vindo(a), ${member.name}! Sua conta Google foi vinculada à equipe.`
      : `✅ Bem-vindo(a), ${member.name}! Login via Google realizado.`,
    'emerald'
  );
  syncFromCloud(true);
}

let _googleBtnInitRetries = 0;
function initGoogleSignInWidget() {
  const container = document.getElementById('google-oauth-btn-container');
  const cfg = getSystemConfig();
  const clientId = (cfg.googleClientId || '').trim();
  if (!container || !clientId) return;

  if (typeof window === 'undefined' || !window.google || !window.google.accounts || !window.google.accounts.id) {
    if (_googleBtnInitRetries < 10) {
      _googleBtnInitRetries += 1;
      setTimeout(initGoogleSignInWidget, 350);
    }
    return;
  }

  _googleBtnInitRetries = 0;
  try {
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: handleGoogleCredentialResponse,
      auto_select: false,
      cancel_on_tap_outside: true
    });
    container.innerHTML = '';
    window.google.accounts.id.renderButton(container, {
      theme: state.theme === 'light' ? 'outline' : 'filled_black',
      size: 'large',
      type: 'standard',
      shape: 'pill',
      text: 'continue_with',
      logo_alignment: 'left',
      width: Math.min(360, Math.max(260, container.offsetWidth || 320))
    });
  } catch (err) {
    console.warn('Erro ao inicializar Google Sign-In:', err);
  }
}

function handleGoogleFallbackClick() {
  const cfg = getSystemConfig();
  const clientId = (cfg.googleClientId || '').trim();
  if (clientId && window.google?.accounts?.id) {
    try {
      window.google.accounts.id.prompt();
      return;
    } catch (_) {}
  }
  showToast('Para ativar o popup OAuth do Google, cole o Google Client ID em Config. Sistema (Dev) — ou entre com seu Gmail e senha abaixo.', 'amber');
  const inp = document.getElementById('gmail-login-input');
  if (inp) inp.focus();
}

function toggleLoginRegisterView(showRegister, prefillEmail = '') {
  const loginBox = document.getElementById('gmail-login-box');
  const regBox = document.getElementById('gmail-register-box');
  if (!loginBox || !regBox) return;

  if (showRegister) {
    loginBox.classList.add('hidden');
    regBox.classList.remove('hidden');
    if (prefillEmail) {
      const regEmail = document.getElementById('reg-gmail-input');
      if (regEmail) regEmail.value = prefillEmail;
    }
  } else {
    regBox.classList.add('hidden');
    loginBox.classList.remove('hidden');
  }
}

async function handleSelfRegister(e) {
  e.preventDefault();
  const name = (document.getElementById('reg-name-input')?.value || '').trim();
  const email = (document.getElementById('reg-gmail-input')?.value || '').trim().toLowerCase();
  const password = (document.getElementById('reg-password-input')?.value || '').trim() || 'midia123';
  const phone = (document.getElementById('reg-phone-input')?.value || '').trim();
  const skillNodes = document.querySelectorAll('input[name="reg-skill"]:checked');
  const skills = Array.from(skillNodes).map(n => n.value);

  if (!name || !email || !email.includes('@')) {
    showToast('Preencha seu nome completo e um Gmail válido.', 'rose');
    return;
  }
  if (skills.length === 0) {
    showToast('Selecione pelo menos uma função que você deseja exercer na mídia.', 'amber');
    return;
  }

  await syncFromCloud(true);

  const existingMember = state.members.find(m => (m.email || '').toLowerCase() === email);
  if (existingMember) {
    showToast('Este Gmail já possui cadastro aprovado! Volte e faça login normalmente.', 'cyan');
    toggleLoginRegisterView(false);
    return;
  }

  if (!Array.isArray(state.pendingRegistrations)) state.pendingRegistrations = [];
  let req = state.pendingRegistrations.find(p => (p.email || '').toLowerCase() === email);
  if (req) {
    Object.assign(req, { name, password, phone, skills, requestedAt: new Date().toISOString() });
  } else {
    req = {
      id: 'reg_' + Date.now(),
      name,
      email,
      password,
      phone,
      photoUrl: '',
      skills,
      viaGoogle: false,
      requestedAt: new Date().toISOString()
    };
    state.pendingRegistrations.unshift(req);
  }

  state.lastSubmittedRegistration = req;
  saveData();
  renderApp();
  showToast('⏳ Solicitação enviada! Aguarde a aprovação da liderança para entrar na equipe.', 'amber');
}

function quickSelectGmailAccount(email) {
  const input = document.getElementById('gmail-login-input');
  if (input) {
    input.value = email;
    handleGmailLogin(new Event('submit'));
  }
}

function logoutGmail() {
  state.authEmail = '';
  setSessionToken('');
  localStorage.removeItem(STORAGE_KEYS.AUTH_EMAIL);
  renderApp();
  showToast('Sessão encerrada com segurança.', 'cyan');
}

// ============================================================================
// UTILITÁRIOS
// ============================================================================

function inferRoleIcon(role) {
  const txt = `${role?.name || ''} ${role?.shortName || ''} ${role?.category || ''}`.toLowerCase();
  if (txt.includes('diretor') || txt.includes('direção') || txt.includes('coordena')) return 'crown';
  if (txt.includes('corte') || txt.includes('switcher') || txt.includes('atem')) return 'sliders-horizontal';
  if (txt.includes('telão') || txt.includes('telao') || txt.includes('proje')) return 'monitor-play';
  if (txt.includes('story')) return 'smartphone';
  if (txt.includes('feed') || txt.includes('reels') || txt.includes('editor')) return 'film';
  if (txt.includes('videomaker')) return 'clapperboard';
  if (txt.includes('câm') || txt.includes('cam') || txt.includes('cinegraf')) return 'video';
  if (txt.includes('fot') || txt.includes('foto')) return 'camera';
  if (txt.includes('social')) return 'share-2';
  if (txt.includes('design') || txt.includes('arte')) return 'palette';
  if (txt.includes('apoio') || txt.includes('intercom')) return 'headphones';
  if (txt.includes('operacional') || txt.includes('técnic') || txt.includes('tecnic')) return 'wrench';
  if (txt.includes('áudio') || txt.includes('audio') || txt.includes('som')) return 'mic';
  if (txt.includes('ilumina') || txt.includes('luz') || txt.includes('dmx')) return 'lightbulb';
  if (txt.includes('live') || txt.includes('transmiss')) return 'radio';
  return 'sparkles';
}

function getRoleById(roleId) {
  const found = state.roles.find(r => r.id === roleId);
  if (found) {
    if (!found.icon || !String(found.icon).trim()) {
      found.icon = inferRoleIcon(found);
    }
    return found;
  }

  const extraTitles = {
    extra_apoio: { name: 'Apoio Geral de Mídia', shortName: 'Apoio Mídia', icon: 'user-check', badgeClass: 'bg-teal-500/20 text-teal-300 border-teal-500/40' },
    extra_camera: { name: 'Cinegrafista Adicional', shortName: 'Câm. Extra', icon: 'video', badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
    extra_foto: { name: 'Fotógrafo Adicional', shortName: 'Foto Extra', icon: 'camera', badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
    extra_social: { name: 'Social Media / Cobertura', shortName: 'Social Extra', icon: 'share-2', badgeClass: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40' },
    extra_intercom: { name: 'Operador de Intercom / Áudio', shortName: 'Intercom', icon: 'headphones', badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' }
  };

  const extra = extraTitles[roleId];
  if (extra) {
    return {
      id: roleId,
      name: extra.name,
      shortName: extra.shortName,
      category: 'Apoio & Extras',
      icon: extra.icon,
      badgeClass: extra.badgeClass,
      station: 'Produção / Geral'
    };
  }

  return {
    id: roleId,
    name: roleId,
    shortName: roleId,
    category: 'Geral',
    icon: 'circle',
    badgeClass: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
    station: 'Templo'
  };
}

function getScheduleTargetPositions(sched) {
  if (!sched) return 0;
  if (typeof sched.targetVolunteers === 'number' && sched.targetVolunteers > 0) {
    return sched.targetVolunteers;
  }
  if (Array.isArray(sched.activeRoleIds) && sched.activeRoleIds.length > 0) {
    return sched.activeRoleIds.length;
  }
  return state.roles.length;
}

function updateScheduleTargetVolunteers(scheduleId, newTarget) {
  const sched = state.schedules.find(s => s.id === scheduleId);
  if (!sched) return;

  const targetNum = parseInt(newTarget, 10);
  if (isNaN(targetNum) || targetNum < 1) {
    showToast('Informe uma quantidade válida de voluntários (mínimo 1).', 'rose');
    return;
  }

  sched.targetVolunteers = targetNum;
  saveData();
  renderApp();
  renderAdjustScheduleModalContent(scheduleId);
  showToast(`Meta da escala ajustada para ${targetNum} voluntários!`, 'emerald');
}

function getRoleTypeLabel(roleType) {
  if (roleType === 'developer') return 'Desenvolvedor / Admin';
  if (roleType === 'director') return 'Diretor Geral';
  if (roleType === 'leader') return 'Líder de Setor';
  return 'Equipe / Voluntário';
}

function getRoleTypeBadge(roleType) {
  if (roleType === 'developer') {
    return `<span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-purple-500/25 text-purple-300 border border-purple-500/40">⚡ Desenvolvedor / Admin</span>`;
  }
  if (roleType === 'director') {
    return `<span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40">👑 Diretor Geral</span>`;
  }
  if (roleType === 'leader') {
    return `<span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">⭐ Líder de Mídia</span>`;
  }
  return `<span class="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">Voluntário</span>`;
}

// ============================================================================
// AVALIAÇÃO TÉCNICA GERAL & POR FUNÇÃO + HISTÓRICO DE RENDIMENTO
// ============================================================================

function getMemberRolePerformance(member) {
  const history = Array.isArray(member?.evaluationHistory) ? member.evaluationHistory : [];
  const roleMap = {};
  let generalCount = 0;

  history.forEach(entry => {
    if (entry.type === 'role' && entry.roleId) {
      if (!roleMap[entry.roleId]) {
        const roleObj = getRoleById(entry.roleId);
        roleMap[entry.roleId] = {
          roleId: entry.roleId,
          roleName: roleObj?.shortName || entry.roleName || entry.roleId,
          fullName: roleObj?.name || entry.roleName || entry.roleId,
          sum: 0,
          count: 0,
          lastScore: 0,
          lastDate: ''
        };
      }
      const bucket = roleMap[entry.roleId];
      const sc = Number(entry.score) || 0;
      bucket.sum += sc;
      bucket.count += 1;
      if (!bucket.lastDate || (entry.date && entry.date >= bucket.lastDate)) {
        bucket.lastDate = entry.date || '';
        bucket.lastScore = sc;
      }
    } else if (entry.type === 'general') {
      generalCount += 1;
    }
  });

  const byRole = Object.values(roleMap)
    .map(b => ({
      roleId: b.roleId,
      roleName: b.roleName,
      fullName: b.fullName,
      avg: b.count > 0 ? Number((b.sum / b.count).toFixed(1)) : 0,
      lastScore: b.lastScore,
      count: b.count,
      lastDate: b.lastDate
    }))
    .sort((a, b) => {
      if (b.avg !== a.avg) return b.avg - a.avg;
      if (b.count !== a.count) return b.count - a.count;
      return b.lastScore - a.lastScore;
    });

  return {
    byRole,
    bestRole: byRole.length > 0 ? byRole[0] : null,
    generalCount,
    totalCount: history.length
  };
}

function setMemberStarRating(memberId, ratingValue, note = '') {
  const logged = getLoggedInUser();
  if (!isPrivilegedUser(logged)) {
    showToast('Apenas o Diretor Geral, Líder ou Desenvolvedor podem avaliar e validar voluntários.', 'rose');
    return;
  }
  const member = getMemberById(memberId);
  if (!member) return;

  const score = Math.max(0, Math.min(10, Number(ratingValue) || 0));
  member.starRating = score;
  member.validatedBy = logged?.name || 'Direção';
  if (!Array.isArray(member.evaluationHistory)) member.evaluationHistory = [];
  member.evaluationHistory.unshift({
    id: `ev_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    type: 'general',
    roleId: null,
    roleName: 'Avaliação Geral',
    score,
    note: (note || '').trim(),
    date: new Date().toISOString(),
    evaluatedBy: logged?.name || 'Direção'
  });

  saveData();
  renderApp();
  showToast(`Avaliação Geral de ${member.name} registrada: ★ ${score}/10!`, 'amber');
}

function addMemberRoleEvaluation(memberId, roleId, ratingValue, note = '') {
  const logged = getLoggedInUser();
  if (!isPrivilegedUser(logged)) {
    showToast('Apenas o Diretor Geral, Líder ou Desenvolvedor podem avaliar por função.', 'rose');
    return;
  }
  const member = getMemberById(memberId);
  if (!member || !roleId) return;

  const roleObj = getRoleById(roleId);
  const score = Math.max(0, Math.min(10, Number(ratingValue) || 0));
  if (!Array.isArray(member.evaluationHistory)) member.evaluationHistory = [];

  member.evaluationHistory.unshift({
    id: `ev_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    type: 'role',
    roleId,
    roleName: roleObj?.shortName || roleObj?.name || roleId,
    score,
    note: (note || '').trim(),
    date: new Date().toISOString(),
    evaluatedBy: logged?.name || 'Direção'
  });

  if (!member.validatedBy) {
    member.validatedBy = logged?.name || 'Direção';
  }

  saveData();
  renderApp();
  showToast(`Avaliação em "${roleObj?.shortName || roleId}" registrada para ${member.name}: ★ ${score}/10!`, 'emerald');
}

function deleteMemberEvaluationRecord(memberId, evalId) {
  const logged = getLoggedInUser();
  if (!isPrivilegedUser(logged)) return;
  const member = getMemberById(memberId);
  if (!member || !Array.isArray(member.evaluationHistory)) return;

  member.evaluationHistory = member.evaluationHistory.filter(ev => ev.id !== evalId);
  saveData();
  renderApp();
  renderEvaluationHistorySection(member);
  updateEvalBestRoleBadge(member);
  showToast('Registro de avaliação removido do histórico.', 'amber');
}

function renderStarRatingWidget(member, canEvaluate = false) {
  const score = typeof member.starRating === 'number' ? member.starRating : 0;
  const isValidated = score > 0;
  const perf = getMemberRolePerformance(member);
  const allowEvaluate = Boolean(canEvaluate && canEvaluateVolunteers());

  if (!allowEvaluate) {
    return `
      <div class="flex flex-wrap items-center gap-1.5">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border ${
          isValidated
            ? 'bg-amber-500/15 border-amber-500/35 text-amber-300'
            : 'bg-slate-900/90 border-slate-800 text-slate-400'
        }">
          <i data-lucide="star" class="w-3.5 h-3.5 ${isValidated ? 'fill-amber-400 text-amber-400' : ''}"></i>
          <span class="text-xs font-display font-extrabold">${score}/10</span>
          <span class="text-[10px] opacity-80">${isValidated ? 'Geral' : 'Sem avaliação'}</span>
        </div>
        ${perf.bestRole ? `
          <div class="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl badge-theme-emerald text-[11px] font-bold">
            <span>🏆 Melhor: ${escapeHTML(perf.bestRole.roleName)} (${perf.bestRole.avg.toFixed(1)}★)</span>
          </div>
        ` : ''}
      </div>
    `;
  }

  return `
    <div class="p-2.5 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-2">
      <div class="flex items-center justify-between gap-2 text-[10px]">
        <span class="uppercase tracking-wider font-bold text-amber-300 flex items-center gap-1">
          <i data-lucide="shield-check" class="w-3 h-3"></i>
          Avaliação Geral (0 a 10)
        </span>
        <span class="font-display font-extrabold text-xs text-white bg-amber-500/20 px-2 py-0.2 rounded-md border border-amber-500/40">
          ★ ${score}/10
        </span>
      </div>
      <div class="flex items-center justify-between gap-0.5">
        ${Array.from({ length: 11 }, (_, i) => i).map(val => {
          const active = val <= score && val > 0;
          const isZero = val === 0;
          return `
            <button
              type="button"
              onclick="setMemberStarRating('${member.id}', ${val})"
              title="Avaliar nota geral ${val}/10"
              class="no-btn-scale w-6 h-6 rounded-lg text-[10px] font-extrabold transition flex items-center justify-center border ${
                val === score
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow'
                  : active
                  ? 'bg-amber-500/25 text-amber-200 border-amber-500/40 hover:bg-amber-400 hover:text-slate-950'
                  : isZero
                  ? 'bg-slate-900 text-slate-500 border-slate-800 hover:border-rose-500/40 hover:text-rose-300'
                  : 'bg-slate-900/90 text-slate-400 border-slate-800 hover:border-amber-400/50 hover:text-amber-300'
              }">
              ${val}
            </button>
          `;
        }).join('')}
      </div>
      <div class="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-800/80">
        ${perf.bestRole ? `
          <span class="text-[10px] font-bold px-2 py-0.5 rounded-lg badge-theme-emerald">
            🏆 Melhor: ${escapeHTML(perf.bestRole.roleName)} (${perf.bestRole.avg.toFixed(1)}★)
          </span>
        ` : `<span class="text-[10px] text-slate-400">Sem avaliação por função ainda</span>`}
        <div class="flex items-center gap-1">
          <button
            type="button"
            onclick="openEvaluationModal('${member.id}', 'role')"
            class="no-btn-scale px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-[10px] font-bold transition">
            🎯 Avaliar Função
          </button>
          <button
            type="button"
            onclick="openEvaluationModal('${member.id}', 'history')"
            class="no-btn-scale px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-bold transition">
            📊 Histórico (${perf.totalCount})
          </button>
        </div>
      </div>
    </div>
  `;
}

function getMemberById(memberId) {
  return state.members.find(m => m.id === memberId) || null;
}

function getInitials(name) {
  if (!name) return 'AD';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// ============================================================================
// SEGURANÇA (ANTI-XSS) & COMPRESSÃO DE FOTO DE PERFIL (CANVAS)
// ============================================================================

function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderMemberAvatar(member, sizeClasses = 'w-12 h-12 rounded-2xl text-base', allowQuickUpload = false) {
  if (!member) return '';
  const safeName = escapeHTML(member.name);
  const gradient = member.avatarColor || 'from-cyan-500 to-blue-600';
  const uploadOverlay = allowQuickUpload
    ? `<button
        type="button"
        onclick="event.stopPropagation(); triggerQuickPhotoUpload('${member.id}')"
        title="Trocar / Atualizar foto de ${safeName}"
        class="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-950 border border-cyan-400/70 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950 flex items-center justify-center shadow-lg transition">
        <i data-lucide="camera" class="w-3 h-3"></i>
      </button>`
    : '';

  if (member.photoUrl) {
    return `
      <div class="relative ${sizeClasses} shrink-0 select-none overflow-hidden rounded-2xl">
        <img
          src="${member.photoUrl}"
          alt="${safeName}"
          class="w-full h-full object-cover rounded-[inherit] border border-cyan-400/50 shadow-md block" />
        ${uploadOverlay}
      </div>
    `;
  }

  return `
    <div class="relative ${sizeClasses} bg-gradient-to-br ${gradient} flex items-center justify-center font-display font-extrabold text-white shadow-md shrink-0 select-none rounded-2xl">
      <span>${getInitials(member.name)}</span>
      ${uploadOverlay}
    </div>
  `;
}

function compressImageFile(file, maxSize = 240, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem válido (JPG, PNG, WEBP).'));
      return;
    }
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = maxSize;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Center crop square
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Falha ao processar imagem.'));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error('Erro na leitura do arquivo.'));
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// MINI EDITOR & REDIMENSIONADOR DE FOTO DE PERFIL (CROPPER CANVAS)
// ============================================================================

let quickPhotoTargetMemberId = null;

const cropper = {
  active: false,
  targetType: null, // 'modal' | 'quick'
  targetMemberId: null,
  img: null,
  rotation: 0, // 0, 90, 180, 270
  flipH: false,
  zoom: 1.0, // 1.0 to 3.5
  panX: 0,
  panY: 0,
  baseScale: 1.0,
  isDragging: false,
  dragStartX: 0,
  dragStartY: 0,
  startPanX: 0,
  startPanY: 0,
  pinchStartDist: 0,
  pinchStartZoom: 1.0,
  eventsBound: false
};

function triggerQuickPhotoUpload(memberId) {
  quickPhotoTargetMemberId = memberId;
  const input = document.getElementById('quick-photo-input');
  if (input) {
    input.value = '';
    input.click();
  }
}

async function handleQuickPhotoSelected(event) {
  const file = event.target.files?.[0];
  if (!file || !quickPhotoTargetMemberId) return;
  openCropperWithFile(file, 'quick', quickPhotoTargetMemberId);
  quickPhotoTargetMemberId = null;
}

async function handleModalPhotoSelected(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  openCropperWithFile(file, 'modal', null);
}

function openCropperForCurrentModalPhoto() {
  const currentPhoto = document.getElementById('member-photo-data')?.value;
  if (!currentPhoto) {
    showToast('Nenhuma foto selecionada para ajustar.', 'amber');
    return;
  }
  openCropperWithUrl(currentPhoto, 'modal', null);
}

function openCropperForMemberPhoto(memberId) {
  const member = getMemberById(memberId);
  if (!member || !member.photoUrl) {
    showToast('Nenhuma foto cadastrada para redimensionar.', 'amber');
    return;
  }
  openCropperWithUrl(member.photoUrl, 'quick', member.id);
}

function openCropperWithFile(file, targetType = 'modal', targetMemberId = null) {
  if (!file || !file.type.startsWith('image/')) {
    showToast('Selecione um arquivo de imagem válido (JPG, PNG, WEBP).', 'rose');
    return;
  }
  const reader = new FileReader();
  reader.onload = ev => {
    openCropperWithUrl(ev.target.result, targetType, targetMemberId);
  };
  reader.onerror = () => {
    showToast('Erro ao ler a imagem selecionada.', 'rose');
  };
  reader.readAsDataURL(file);
}

function openCropperWithUrl(url, targetType = 'modal', targetMemberId = null) {
  const img = new Image();
  img.onload = () => {
    cropper.active = true;
    cropper.targetType = targetType;
    cropper.targetMemberId = targetMemberId;
    cropper.img = img;
    cropper.rotation = 0;
    cropper.flipH = false;
    cropper.panX = 0;
    cropper.panY = 0;
    cropper.zoom = 1.0;

    updateCropperBaseScale();

    const modal = document.getElementById('modal-image-cropper');
    if (modal) modal.classList.remove('hidden');

    setCropperZoom(1.0);
    initCropperEvents();
    if (window.lucide) window.lucide.createIcons();
    showToast('Ajuste o enquadramento e o zoom da foto.', 'cyan');
  };
  img.onerror = () => {
    showToast('Não foi possível carregar a imagem para ajuste.', 'rose');
  };
  img.src = url;
}

function closeImageCropper() {
  cropper.active = false;
  document.getElementById('modal-image-cropper')?.classList.add('hidden');
}

function updateCropperBaseScale() {
  if (!cropper.img) return;
  const cw = 320;
  const ch = 320;
  const isRotated90 = (cropper.rotation % 180) !== 0;
  const naturalW = isRotated90 ? cropper.img.naturalHeight : cropper.img.naturalWidth;
  const naturalH = isRotated90 ? cropper.img.naturalWidth : cropper.img.naturalHeight;

  // Escala para cobrir completamente os 320x320
  cropper.baseScale = Math.max(cw / naturalW, ch / naturalH);
  clampCropperPan();
}

function clampCropperPan() {
  if (!cropper.img) return;
  const cw = 320;
  const ch = 320;
  const isRotated90 = (cropper.rotation % 180) !== 0;
  const naturalW = isRotated90 ? cropper.img.naturalHeight : cropper.img.naturalWidth;
  const naturalH = isRotated90 ? cropper.img.naturalWidth : cropper.img.naturalHeight;
  const totalScale = cropper.baseScale * cropper.zoom;

  const currentW = naturalW * totalScale;
  const currentH = naturalH * totalScale;

  const maxPanX = Math.max(0, (currentW - cw) / 2);
  const maxPanY = Math.max(0, (currentH - ch) / 2);

  cropper.panX = Math.max(-maxPanX, Math.min(maxPanX, cropper.panX));
  cropper.panY = Math.max(-maxPanY, Math.min(maxPanY, cropper.panY));
}

function setCropperZoom(val) {
  const clamped = Math.max(1.0, Math.min(3.5, Number(val) || 1.0));
  cropper.zoom = clamped;

  const slider = document.getElementById('cropper-zoom-slider');
  const badge = document.getElementById('cropper-zoom-badge');
  const percent = Math.round(clamped * 100);

  if (slider) slider.value = percent;
  if (badge) badge.textContent = `${percent}%`;

  clampCropperPan();
  drawCropper();
}

function handleCropperZoomInput(val) {
  setCropperZoom(Number(val) / 100);
}

function stepCropperZoom(deltaPercent) {
  const currentPercent = Math.round(cropper.zoom * 100);
  setCropperZoom((currentPercent + deltaPercent) / 100);
}

function rotateCropper(deg = 90) {
  cropper.rotation = (cropper.rotation + deg) % 360;
  updateCropperBaseScale();
  drawCropper();
}

function flipCropperH() {
  cropper.flipH = !cropper.flipH;
  drawCropper();
}

function resetCropperView() {
  cropper.zoom = 1.0;
  cropper.rotation = 0;
  cropper.flipH = false;
  cropper.panX = 0;
  cropper.panY = 0;
  updateCropperBaseScale();
  setCropperZoom(1.0);
}

function drawCropper() {
  const canvas = document.getElementById('cropper-canvas');
  if (!canvas || !cropper.img) return;
  const ctx = canvas.getContext('2d');
  const cw = canvas.width;
  const ch = canvas.height;

  ctx.clearRect(0, 0, cw, ch);
  ctx.save();

  // Fundo do canvas
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, cw, ch);

  // 1. Desenhar a imagem com transformações (translação, rotação, espelhamento, zoom)
  ctx.save();
  ctx.translate(cw / 2 + cropper.panX, ch / 2 + cropper.panY);
  ctx.rotate((cropper.rotation * Math.PI) / 180);
  if (cropper.flipH) {
    ctx.scale(-1, 1);
  }
  const curScale = cropper.baseScale * cropper.zoom;
  ctx.scale(curScale, curScale);

  ctx.drawImage(
    cropper.img,
    -cropper.img.naturalWidth / 2,
    -cropper.img.naturalHeight / 2
  );
  ctx.restore();

  // 2. Máscara de recorte & Guia visual (Área circular do Avatar + borda)
  const cx = cw / 2;
  const cy = ch / 2;
  const radius = cw * 0.44; // raio de ~140px

  ctx.save();
  // Escurecimento fora do círculo
  ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
  ctx.beginPath();
  ctx.rect(0, 0, cw, ch);
  ctx.arc(cx, cy, radius, 0, Math.PI * 2, true);
  ctx.closePath();
  ctx.fill();

  // Grade de auxílio (regra dos terços enquanto arrasta)
  if (cropper.isDragging) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    const pad = cx - radius;
    const diam = radius * 2;
    ctx.beginPath();
    ctx.moveTo(pad + diam / 3, pad);
    ctx.lineTo(pad + diam / 3, pad + diam);
    ctx.moveTo(pad + (diam * 2) / 3, pad);
    ctx.lineTo(pad + (diam * 2) / 3, pad + diam);
    ctx.moveTo(pad, pad + diam / 3);
    ctx.lineTo(pad + diam, pad + diam / 3);
    ctx.moveTo(pad, pad + (diam * 2) / 3);
    ctx.lineTo(pad + diam, pad + (diam * 2) / 3);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Anel do avatar circular (ciano luminoso)
  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Marcas de canto estilo enquadramento
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1.5;
  const sqPad = 16;
  const sqSize = cw - sqPad * 2;
  const cornerLen = 18;
  // Canto superior esquerdo
  ctx.beginPath();
  ctx.moveTo(sqPad, sqPad + cornerLen);
  ctx.lineTo(sqPad, sqPad);
  ctx.lineTo(sqPad + cornerLen, sqPad);
  // Canto superior direito
  ctx.moveTo(sqPad + sqSize - cornerLen, sqPad);
  ctx.lineTo(sqPad + sqSize, sqPad);
  ctx.lineTo(sqPad + sqSize, sqPad + cornerLen);
  // Canto inferior direito
  ctx.moveTo(sqPad + sqSize, sqPad + sqSize - cornerLen);
  ctx.lineTo(sqPad + sqSize, sqPad + sqSize);
  ctx.lineTo(sqPad + sqSize - cornerLen, sqPad + sqSize);
  // Canto inferior esquerdo
  ctx.moveTo(sqPad + cornerLen, sqPad + sqSize);
  ctx.lineTo(sqPad, sqPad + sqSize);
  ctx.lineTo(sqPad, sqPad + sqSize - cornerLen);
  ctx.stroke();

  ctx.restore();
}

function initCropperEvents() {
  const canvas = document.getElementById('cropper-canvas');
  if (!canvas || cropper.eventsBound) return;
  cropper.eventsBound = true;

  // Roda do mouse para zoom
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setCropperZoom(cropper.zoom + delta);
  }, { passive: false });

  // Pointer events para arrastar / mover imagem
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' && !e.isPrimary) return;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    cropper.isDragging = true;
    cropper.dragStartX = e.clientX;
    cropper.dragStartY = e.clientY;
    cropper.startPanX = cropper.panX;
    cropper.startPanY = cropper.panY;
    drawCropper();
  });

  canvas.addEventListener('pointermove', e => {
    if (!cropper.isDragging) return;
    const dx = e.clientX - cropper.dragStartX;
    const dy = e.clientY - cropper.dragStartY;
    cropper.panX = cropper.startPanX + dx;
    cropper.panY = cropper.startPanY + dy;
    clampCropperPan();
    drawCropper();
  });

  const stopDrag = e => {
    if (cropper.isDragging) {
      cropper.isDragging = false;
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      drawCropper();
    }
  };
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);

  // Pinça com 2 dedos (pinch-to-zoom) em celulares
  canvas.addEventListener('touchstart', e => {
    if (e.touches.length === 2) {
      cropper.isDragging = false;
      cropper.pinchStartDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      cropper.pinchStartZoom = cropper.zoom;
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', e => {
    if (e.touches.length === 2 && cropper.pinchStartDist > 0) {
      const currentDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const newZoom = cropper.pinchStartZoom * (currentDist / cropper.pinchStartDist);
      setCropperZoom(newZoom);
    }
  }, { passive: true });
}

function applyCropperImage() {
  if (!cropper.img) return;

  // Renderizar imagem recortada em alta resolução (360x360)
  const outCanvas = document.createElement('canvas');
  outCanvas.width = 360;
  outCanvas.height = 360;
  const ctx = outCanvas.getContext('2d');
  const cw = outCanvas.width;
  const ch = outCanvas.height;
  const ratio = cw / 320;

  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, cw, ch);

  ctx.translate(cw / 2 + cropper.panX * ratio, ch / 2 + cropper.panY * ratio);
  ctx.rotate((cropper.rotation * Math.PI) / 180);
  if (cropper.flipH) {
    ctx.scale(-1, 1);
  }
  const curScale = cropper.baseScale * cropper.zoom * ratio;
  ctx.scale(curScale, curScale);

  ctx.drawImage(
    cropper.img,
    -cropper.img.naturalWidth / 2,
    -cropper.img.naturalHeight / 2
  );

  const croppedDataUrl = outCanvas.toDataURL('image/jpeg', 0.86);

  if (cropper.targetType === 'modal') {
    const hiddenInp = document.getElementById('member-photo-data');
    if (hiddenInp) hiddenInp.value = croppedDataUrl;
    updateModalPhotoPreview(croppedDataUrl);
    uploadImageToBlob(croppedDataUrl, 'avatars', cropper.targetMemberId || 'profile').then(blobUrl => {
      if (hiddenInp && blobUrl && blobUrl !== croppedDataUrl) {
        hiddenInp.value = blobUrl;
        updateModalPhotoPreview(blobUrl);
      }
    });
    showToast('Foto ajustada com sucesso! Lembre-se de salvar o perfil.', 'cyan');
  } else if (cropper.targetType === 'quick') {
    const member = getMemberById(cropper.targetMemberId);
    if (member) {
      uploadImageToBlob(croppedDataUrl, 'avatars', member.id).then(blobUrl => {
        member.photoUrl = blobUrl || croppedDataUrl;
        saveData();
        renderApp();
        showToast(`Foto de perfil de ${member.name} salva na nuvem!`, 'emerald');
      });
    }
  }

  closeImageCropper();
}

function clearModalPhoto() {
  document.getElementById('member-photo-data').value = '';
  updateModalPhotoPreview('');
}

function updateModalPhotoPreview(photoUrl, memberName = '') {
  const previewEl = document.getElementById('member-photo-preview');
  const removeBtn = document.getElementById('member-photo-remove-btn');
  const cropBtn = document.getElementById('member-photo-crop-btn');
  if (!previewEl) return;

  if (photoUrl) {
    previewEl.innerHTML = `<img src="${photoUrl}" alt="Preview" class="w-full h-full object-cover rounded-2xl border border-cyan-400/60" />`;
    removeBtn?.classList.remove('hidden');
    cropBtn?.classList.remove('hidden');
  } else {
    previewEl.innerHTML = `<span class="text-lg font-display font-extrabold text-white">${getInitials(memberName || 'AD')}</span>`;
    removeBtn?.classList.add('hidden');
    cropBtn?.classList.add('hidden');
  }
}

// ============================================================================
// BACKUP SEGURO (EXPORTAR / IMPORTAR JSON) & PIN DE DIRETOR
// ============================================================================

function exportBackupJSON() {
  const payload = {
    app: 'AD Mídia Hub',
    version: 3,
    exportedAt: new Date().toISOString(),
    roles: state.roles,
    members: state.members,
    schedules: state.schedules
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ad-midia-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup completo exportado com sucesso!', 'emerald');
}

function triggerImportBackup() {
  const input = document.getElementById('backup-json-input');
  if (input) {
    input.value = '';
    input.click();
  }
}

function handleImportBackupJSON(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const data = JSON.parse(ev.target.result);
      if (!Array.isArray(data.members) || !Array.isArray(data.schedules)) {
        throw new Error('Formato de backup inválido.');
      }
      if (Array.isArray(data.roles) && data.roles.length > 0) state.roles = data.roles;
      state.members = data.members;
      state.schedules = data.schedules;
      state.selectedScheduleId = state.schedules[0]?.id || null;
      saveData();
      renderApp();
      showToast('Backup restaurado com sucesso!', 'emerald');
    } catch (err) {
      showToast('Arquivo JSON inválido ou corrompido.', 'rose');
    }
  };
  reader.readAsText(file);
}

function formatDateBR(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  const dateObj = new Date(Number(y), Number(m) - 1, Number(d));
  const weekdays = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return {
    day: d,
    month: months[Number(m) - 1],
    year: y,
    weekday: weekdays[dateObj.getDay()],
    full: `${weekdays[dateObj.getDay()]}, ${d} de ${months[Number(m) - 1]}`
  };
}

// ============================================================================
// MOTOR DE GAMIFICAÇÃO & RANKING DE PARTICIPAÇÃO (XP ZERADO INICIAL)
// ============================================================================

function getMemberGamificationStats(memberId) {
  const member = getMemberById(memberId);
  if (!member) return null;

  let currentScheduled = 0;
  let currentConfirmed = 0;
  let swapsRequested = 0;

  state.schedules.forEach(s => {
    s.assignments.forEach(a => {
      if (a.memberId === memberId) {
        currentScheduled++;
        if (a.status === 'confirmed') currentConfirmed++;
        if (a.status === 'swap_requested') swapsRequested++;
      }
    });
  });

  const qrCount = Array.isArray(member.attendanceLogs) ? member.attendanceLogs.length : 0;
  const historyCount = member.historyParticipations || 0;
  const totalParticipations = historyCount + currentConfirmed + qrCount;
  const starRating = typeof member.starRating === 'number' ? member.starRating : 0;
  const xp = Math.max(
    0,
    historyCount * 100 +
      currentConfirmed * 120 +
      qrCount * 150 +
      starRating * 30 +
      (member.bonusXp || 0) -
      swapsRequested * 30
  );

  let badge = { title: 'Iniciante (0 XP)', icon: 'award', color: 'text-slate-300 bg-slate-800 border-slate-700' };
  if (xp >= 1500) {
    badge = { title: 'Lenda do Broadcast AD', icon: 'crown', color: 'text-amber-300 bg-amber-500/20 border-amber-500/40' };
  } else if (xp >= 900) {
    badge = { title: 'Guardião da Transmissão', icon: 'flame', color: 'text-orange-300 bg-orange-500/20 border-orange-500/40' };
  } else if (xp >= 400) {
    badge = { title: 'Especialista Master', icon: 'zap', color: 'text-fuchsia-300 bg-fuchsia-500/20 border-fuchsia-500/40' };
  } else if (xp > 0) {
    badge = { title: 'Operador Fiel', icon: 'award', color: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30' };
  }

  return {
    member,
    qrCount,
    historyCount,
    currentScheduled,
    currentConfirmed,
    totalParticipations,
    xp,
    badge
  };
}

function resetAllMembersXP() {
  const logged = getLoggedInUser();
  if (!isDeveloperUser(logged)) {
    showToast('Acesso restrito: apenas o Desenvolvedor Fernando Santana pode limpar ou alterar XP.', 'rose');
    return;
  }
  if (!confirm('Deseja zerar o XP, estrelas e histórico de frequência de TODOS os usuários cadastrados?')) return;
  state.members.forEach(m => {
    m.historyParticipations = 0;
    m.bonusXp = 0;
    m.starRating = 0;
    m.validatedBy = '';
    m.attendanceLogs = [];
  });
  saveData();
  renderApp();
  showToast('Todos os XPs dos usuários foram zerados (0 XP)!', 'cyan');
}

function getMemberBaseXpWithoutBonus(memberId) {
  const member = getMemberById(memberId);
  if (!member) return 0;
  let currentConfirmed = 0;
  let swapsRequested = 0;
  state.schedules.forEach(s => {
    (s.assignments || []).forEach(a => {
      if (a.memberId === memberId) {
        if (a.status === 'confirmed') currentConfirmed++;
        if (a.status === 'swap_requested') swapsRequested++;
      }
    });
  });
  const qrCount = Array.isArray(member.attendanceLogs) ? member.attendanceLogs.length : 0;
  const historyCount = member.historyParticipations || 0;
  const starRating = typeof member.starRating === 'number' ? member.starRating : 0;
  return historyCount * 100 + currentConfirmed * 120 + qrCount * 150 + starRating * 30 - swapsRequested * 30;
}

function setMemberExactXpDev(member, targetXp) {
  const safeTarget = Math.max(0, Math.round(Number(targetXp) || 0));
  const baseXp = getMemberBaseXpWithoutBonus(member.id);
  member.bonusXp = safeTarget - baseXp;
}

function openDevXpModal(memberId = '') {
  if (!isDeveloperUser(getLoggedInUser())) {
    showToast('Acesso restrito: apenas o Desenvolvedor Fernando Santana pode gerenciar XP.', 'rose');
    return;
  }
  const modal = document.getElementById('modal-dev-xp');
  const sel = document.getElementById('dev-xp-member-select');
  if (!modal || !sel) return;

  const sorted = sortItemsByCriteria(state.members, 'name_asc', m => m.name);
  sel.innerHTML =
    `<option value="__ALL__">🌐 TODOS OS VOLUNTÁRIOS (${state.members.length})</option>` +
    sorted.map(m => {
      const stats = getMemberGamificationStats(m.id);
      return `<option value="${m.id}" ${m.id === memberId ? 'selected' : ''}>${escapeHTML(m.name)} — ${stats.xp} XP</option>`;
    }).join('');

  if (memberId && sorted.some(m => m.id === memberId)) {
    sel.value = memberId;
  }

  updateDevXpModalPreview();
  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

function closeDevXpModal() {
  document.getElementById('modal-dev-xp')?.classList.add('hidden');
}

function updateDevXpModalPreview() {
  const sel = document.getElementById('dev-xp-member-select');
  const disp = document.getElementById('dev-xp-current-display');
  const inp = document.getElementById('dev-xp-target-value');
  if (!sel || !disp || !inp) return;

  if (sel.value === '__ALL__') {
    const total = state.members.reduce((acc, m) => acc + (getMemberGamificationStats(m.id)?.xp || 0), 0);
    disp.textContent = `${total} XP (soma geral)`;
    inp.value = '0';
  } else {
    const stats = getMemberGamificationStats(sel.value);
    const curXp = stats ? stats.xp : 0;
    disp.textContent = `${curXp} XP`;
    inp.value = String(curXp);
  }
}

function applyDevXpExact() {
  if (!isDeveloperUser(getLoggedInUser())) {
    showToast('Acesso restrito ao Desenvolvedor Fernando Santana.', 'rose');
    return;
  }
  const sel = document.getElementById('dev-xp-member-select');
  const inp = document.getElementById('dev-xp-target-value');
  if (!sel || !inp) return;

  const targetXp = Math.max(0, Math.round(Number(inp.value) || 0));

  if (sel.value === '__ALL__') {
    if (!confirm(`Definir exatamente ${targetXp} XP para TODOS os ${state.members.length} voluntários?`)) return;
    state.members.forEach(m => setMemberExactXpDev(m, targetXp));
    showToast(`XP de todos os voluntários alterado para ${targetXp} XP!`, 'emerald');
  } else {
    const member = getMemberById(sel.value);
    if (!member) return;
    setMemberExactXpDev(member, targetXp);
    showToast(`XP de ${member.name} alterado para ${targetXp} XP!`, 'emerald');
  }

  saveData();
  renderApp();
  openDevXpModal(sel.value === '__ALL__' ? '' : sel.value);
}

function adjustDevXpDelta(delta) {
  if (!isDeveloperUser(getLoggedInUser())) {
    showToast('Acesso restrito ao Desenvolvedor Fernando Santana.', 'rose');
    return;
  }
  const sel = document.getElementById('dev-xp-member-select');
  if (!sel) return;
  const numDelta = Math.round(Number(delta) || 0);

  if (sel.value === '__ALL__') {
    state.members.forEach(m => {
      const cur = getMemberGamificationStats(m.id)?.xp || 0;
      setMemberExactXpDev(m, Math.max(0, cur + numDelta));
    });
    showToast(`Ajuste de ${numDelta > 0 ? '+' : ''}${numDelta} XP aplicado a todos!`, 'emerald');
  } else {
    const member = getMemberById(sel.value);
    if (!member) return;
    const cur = getMemberGamificationStats(member.id)?.xp || 0;
    const next = Math.max(0, cur + numDelta);
    setMemberExactXpDev(member, next);
    showToast(`${member.name}: ${next} XP (${numDelta > 0 ? '+' : ''}${numDelta} XP)`, 'emerald');
  }

  saveData();
  renderApp();
  openDevXpModal(sel.value === '__ALL__' ? '' : sel.value);
}

function clearDevXpTarget() {
  if (!isDeveloperUser(getLoggedInUser())) {
    showToast('Acesso restrito ao Desenvolvedor Fernando Santana.', 'rose');
    return;
  }
  const sel = document.getElementById('dev-xp-member-select');
  if (!sel) return;

  if (sel.value === '__ALL__') {
    if (!confirm('Limpar o XP de TODOS os voluntários para 0 XP? (Mantém cadastros e escalas)')) return;
    state.members.forEach(m => setMemberExactXpDev(m, 0));
    showToast('XP de todos os voluntários limpo para 0 XP!', 'cyan');
  } else {
    const member = getMemberById(sel.value);
    if (!member) return;
    setMemberExactXpDev(member, 0);
    showToast(`XP de ${member.name} limpo para 0 XP!`, 'cyan');
  }

  saveData();
  renderApp();
  openDevXpModal(sel.value === '__ALL__' ? '' : sel.value);
}

// ============================================================================
// CONTROLE DE FREQUÊNCIA POR QR CODE & MODAL DE AVALIAÇÃO
// ============================================================================

function getQrCodeImageUrl(token, size = 280) {
  const safeToken = (token || 'ADMIDIA-VOLUNTARIO').trim();
  // Fundo branco (#ffffff) e padrão preto (#000000) de alto contraste garantem leitura óptica instantânea em qualquer câmera ou tela
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&bgcolor=ffffff&color=000000&margin=8&qzone=2&data=${encodeURIComponent(safeToken)}`;
}

function openQrModal(memberId) {
  const member = getMemberById(memberId);
  if (!member) return;
  const modal = document.getElementById('modal-qr');
  if (!modal) return;

  modal.dataset.memberId = member.id;
  document.getElementById('qr-member-name').textContent = member.name;
  document.getElementById('qr-member-role').textContent = member.title || getRoleTypeLabel(member.roleType);
  const detailsEl = document.getElementById('qr-member-details');
  if (detailsEl) {
    const cong = member.congregation ? `⛪ ${member.congregation}` : '⛪ Sede';
    const card = member.memberCardNumber ? ` • 💳 Cartão: ${member.memberCardNumber}` : '';
    detailsEl.textContent = `${cong}${card}`;
  }
  document.getElementById('qr-member-token').textContent = member.qrToken;
  document.getElementById('qr-code-img').src = getQrCodeImageUrl(member.qrToken, 260);
  modal.classList.remove('hidden');
}

function closeQrModal() {
  document.getElementById('modal-qr')?.classList.add('hidden');
}

function printMemberBadge() {
  const modal = document.getElementById('modal-qr');
  const memberId = modal?.dataset?.memberId || state.activeMemberId;
  const member = getMemberById(memberId) || getLoggedInUser();
  if (!member) return;

  const qrUrl = getQrCodeImageUrl(member.qrToken, 300);
  const roleLabel = getRoleTypeLabel(member.roleType);
  const skillsList = (member.skills || []).map(sId => getRoleById(sId).shortName).join(' • ');
  const congLabel = member.congregation || 'Sede (Templo Central)';
  const cardLabel = member.memberCardNumber ? `Nº ${member.memberCardNumber}` : 'Membro AD';

  const printWin = window.open('', '_blank', 'width=480,height=720');
  if (!printWin) {
    showToast('Permita pop-ups no navegador para imprimir o crachá.', 'amber');
    return;
  }

  printWin.document.write(`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8" />
      <title>Crachá Oficial — ${escapeHTML(member.name)}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@500;700;800&display=swap');
        body {
          margin: 0;
          padding: 24px;
          background: #0f172a;
          font-family: 'Outfit', sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          color: #f8fafc;
        }
        .badge-card {
          width: 320px;
          border-radius: 24px;
          background: linear-gradient(160deg, #070b19 0%, #0f172a 60%, #1e1b4b 100%);
          border: 2px solid #38bdf8;
          padding: 24px 20px;
          text-align: center;
          box-shadow: 0 20px 50px rgba(0,0,0,0.6);
          position: relative;
        }
        .lanyard-slot {
          width: 64px;
          height: 10px;
          border-radius: 99px;
          background: #020617;
          border: 1px solid #334155;
          margin: 0 auto 16px auto;
        }
        .church-tag {
          display: inline-block;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #fbbf24;
          background: rgba(245, 158, 11, 0.15);
          border: 1px solid rgba(245, 158, 11, 0.4);
          padding: 4px 12px;
          border-radius: 99px;
        }
        .brand {
          font-size: 22px;
          font-weight: 800;
          margin: 8px 0 2px 0;
          color: #ffffff;
        }
        .avatar {
          width: 84px;
          height: 84px;
          border-radius: 20px;
          margin: 14px auto 10px auto;
          object-fit: cover;
          border: 2px solid #38bdf8;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #1e293b;
          font-size: 28px;
          font-weight: 800;
          color: #38bdf8;
        }
        .member-name {
          font-size: 20px;
          font-weight: 800;
          margin: 4px 0;
          color: #ffffff;
        }
        .member-role {
          font-size: 12px;
          font-weight: 700;
          color: #38bdf8;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .skills {
          font-size: 11px;
          color: #94a3b8;
          margin-top: 6px;
        }
        .qr-box {
          margin: 16px auto 10px auto;
          padding: 10px;
          background: #070b19;
          border: 1px solid rgba(56, 189, 248, 0.4);
          border-radius: 18px;
          display: inline-block;
        }
        .qr-box img {
          width: 150px;
          height: 150px;
          display: block;
        }
        .token {
          font-family: monospace;
          font-size: 11px;
          color: #34d399;
          letter-spacing: 1px;
        }
        .print-btn {
          margin-top: 20px;
          padding: 10px 24px;
          border-radius: 12px;
          background: #38bdf8;
          color: #020617;
          font-weight: 800;
          border: none;
          cursor: pointer;
        }
        @media print {
          body { background: #fff; padding: 0; }
          .print-btn { display: none; }
          .badge-card { box-shadow: none; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <div class="badge-card">
        <div class="lanyard-slot"></div>
        <span class="church-tag">Assembleia de Deus</span>
        <div class="brand">AD MÍDIA HUB</div>
        ${member.photoUrl
          ? `<img class="avatar" src="${member.photoUrl}" alt="${escapeHTML(member.name)}" />`
          : `<div class="avatar">${getInitials(member.name)}</div>`
        }
        <div class="member-name">${escapeHTML(member.name)}</div>
        <div class="member-role">${escapeHTML(roleLabel)}</div>
        <div style="font-size: 11px; color: #38bdf8; margin-top: 4px; font-weight: 600;">⛪ ${escapeHTML(congLabel)} • 💳 ${escapeHTML(cardLabel)}</div>
        <div class="skills">${escapeHTML(skillsList)}</div>
        <div class="qr-box">
          <img src="${qrUrl}" alt="QR Code" onload="setTimeout(() => window.print(), 400)" />
        </div>
        <div class="token">${escapeHTML(member.qrToken)}</div>
      </div>
      <button class="print-btn" onclick="window.print()">🖨️ Imprimir / Salvar PDF</button>
    </body>
    </html>
  `);
  printWin.document.close();
}

function downloadMemberQrBadgeImage(targetMemberId = null) {
  const modal = document.getElementById('modal-qr');
  const memberId = targetMemberId || modal?.dataset?.memberId || state.activeMemberId;
  const member = getMemberById(memberId) || getLoggedInUser();
  if (!member) {
    showToast('Voluntário não encontrado.', 'rose');
    return;
  }

  showToast(`Gerando credencial digital de ${member.name}...`, 'cyan');

  const canvas = document.createElement('canvas');
  canvas.width = 700;
  canvas.height = 960;
  const ctx = canvas.getContext('2d');

  // Background Gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 960);
  bgGrad.addColorStop(0, '#040714');
  bgGrad.addColorStop(0.5, '#0b132b');
  bgGrad.addColorStop(1, '#02050f');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 700, 960);

  // Outer border & Glow
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 664, 924);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 644, 904);

  // Header Church Banner
  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ASSEMBLEIA DE DEUS — IMPERATRIZ', 350, 78);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '800 14px Arial, sans-serif';
  ctx.fillText('DEPARTAMENTO DE MÍDIA & COMUNICAÇÃO', 350, 106);

  // Line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(60, 126);
  ctx.lineTo(640, 126);
  ctx.stroke();

  // Name
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillText(member.name.toUpperCase(), 350, 175);

  // Role
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.fillText((member.title || getRoleTypeLabel(member.roleType)).toUpperCase(), 350, 206);

  // Level & XP
  const lvl = Math.floor((member.xp || 0) / 300) + 1;
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 14px Arial, sans-serif';
  ctx.fillText(`NÍVEL ${lvl} • ${member.xp || 0} XP • AVALIAÇÃO: ★ ${(member.starRating || 0).toFixed(1)}/10`, 350, 238);

  // QR Container (Pure White Box)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(160, 275, 380, 380, 28);
  ctx.fill();

  // Draw QR Image
  const qrImg = new Image();
  qrImg.crossOrigin = 'anonymous';
  qrImg.onload = function() {
    ctx.drawImage(qrImg, 185, 300, 330, 330);

    // Token Badge
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(110, 685, 480, 64, 18);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(member.qrToken || 'ADMIDIA', 350, 725);

    // Instructions
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px Arial, sans-serif';
    ctx.fillText('Apresente este QR Code na chegada ao culto para registrar presença.', 350, 785);

    // Footer
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillText('CREDENCIAL DIGITAL OFICIAL • AD MÍDIA HUB', 350, 845);

    ctx.fillStyle = '#64748b';
    ctx.font = '11px Arial, sans-serif';
    ctx.fillText(`Validação Oficial da Direção • Gerado em ${new Date().toLocaleDateString('pt-BR')}`, 350, 875);

    // Download
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    const safeSlug = member.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    a.download = `credencial-qr-${safeSlug}.png`;
    a.href = dataUrl;
    a.click();
    showToast(`✅ Credencial QR de ${member.name} salva na galeria (PNG)!`, 'emerald');
  };

  qrImg.onerror = function() {
    showToast('Falha temporária ao carregar imagem do QR Code. Tente novamente em instantes.', 'rose');
  };

  qrImg.src = getQrCodeImageUrl(member.qrToken, 330);
}

// ============================================================================
// FUNÇÕES VOLUTS / MYKIDS: INDISPONIBILIDADE DE DATAS, BOLSA DE SUBSTITUIÇÃO & CHECKLIST
// ============================================================================

const ROLE_CHECKLIST_ITEMS = {
  default: [
    { id: 'chk_arrival', label: 'Chegada no Call Time + Briefing e Oração' },
    { id: 'chk_gear', label: 'Equipamento, cabos e baterias 100% testados' },
    { id: 'chk_intercom', label: 'Rádio Intercom / Comunicação posicionada' },
    { id: 'chk_storage', label: 'Arquivos entregues / Equipamento guardado pós-culto' }
  ]
};

function isMemberBlockedOnDate(member, dateStr) {
  if (!member || !dateStr || !Array.isArray(member.blockedDates)) return null;
  return member.blockedDates.find(b => b.date === dateStr) || null;
}

function handleAddBlockedDate(e, memberId) {
  e.preventDefault();
  const member = getMemberById(memberId);
  if (!member) return;

  const dateInput = document.getElementById('block-date-input');
  const reasonInput = document.getElementById('block-reason-input');
  const dateVal = dateInput?.value || '';
  const reasonVal = (reasonInput?.value || '').trim() || 'Compromisso pessoal';

  if (!dateVal) {
    showToast('Selecione a data em que você não poderá servir.', 'rose');
    return;
  }

  if (!Array.isArray(member.blockedDates)) member.blockedDates = [];
  if (member.blockedDates.some(b => b.date === dateVal)) {
    showToast('Esta data já está registrada na sua lista de indisponibilidade.', 'amber');
    return;
  }

  member.blockedDates.push({
    id: 'blk_' + Date.now(),
    date: dateVal,
    reason: reasonVal
  });
  member.blockedDates.sort((a, b) => a.date.localeCompare(b.date));

  saveData();
  renderApp();
  showToast(`Indisponibilidade registrada para ${formatDateBR(dateVal).full}! O Diretor será avisado na escala.`, 'cyan');
}

function removeBlockedDate(memberId, blockId) {
  const member = getMemberById(memberId);
  if (!member || !Array.isArray(member.blockedDates)) return;
  member.blockedDates = member.blockedDates.filter(b => b.id !== blockId);
  saveData();
  renderApp();
  showToast('Data liberada novamente para escalas!', 'emerald');
}

function takeOverSwapAssignment(scheduleId, roleId) {
  const logged = getLoggedInUser();
  if (!logged) return;
  const sched = state.schedules.find(s => s.id === scheduleId);
  if (!sched) return;
  const assign = sched.assignments.find(a => a.roleId === roleId);
  if (!assign || assign.status !== 'swap_requested') return;

  const previousMember = getMemberById(assign.memberId);
  const role = getRoleById(roleId);

  if (!logged.skills.includes(roleId) && !isPrivilegedUser(logged)) {
    showToast(`Você precisa estar habilitado na função "${role.shortName}" para assumir esta vaga.`, 'rose');
    return;
  }

  const blocked = isMemberBlockedOnDate(logged, sched.date);
  if (blocked) {
    showToast(`Você marcou indisponibilidade nesta data (${blocked.reason}). Remova o bloqueio primeiro.`, 'rose');
    return;
  }

  assign.memberId = logged.id;
  assign.status = 'confirmed';
  delete assign.swapNote;

  // Award +50 Bonus XP for covering a teammate!
  logged.bonusXp = (logged.bonusXp || 0) + 50;

  saveData();
  renderApp();
  showToast(`🎉 Você assumiu a vaga de ${previousMember?.name || 'colega'} em "${role.shortName}" e ganhou +50 XP Bônus!`, 'emerald');
}

function toggleChecklistItem(scheduleId, roleId, checkId) {
  const sched = state.schedules.find(s => s.id === scheduleId);
  if (!sched) return;
  const assign = sched.assignments.find(a => a.roleId === roleId);
  if (!assign) return;

  if (!Array.isArray(assign.checkedItems)) assign.checkedItems = [];
  if (assign.checkedItems.includes(checkId)) {
    assign.checkedItems = assign.checkedItems.filter(id => id !== checkId);
  } else {
    assign.checkedItems.push(checkId);
  }

  saveData();
  renderApp();
}

function updateEvalBestRoleBadge(member) {
  const pill = document.getElementById('eval-best-role-pill');
  if (!pill || !member) return;
  const perf = getMemberRolePerformance(member);
  if (perf.bestRole) {
    pill.textContent = `🏆 Melhor: ${perf.bestRole.roleName} (${perf.bestRole.avg.toFixed(1)}★)`;
    pill.classList.remove('hidden');
  } else {
    pill.classList.add('hidden');
  }
}

function populateEvalRoleSelect(member, preselectRoleId = null) {
  const select = document.getElementById('eval-role-select');
  if (!select || !member) return;
  const memberSkills = Array.isArray(member.skills) ? member.skills : [];
  const primaryRoles = state.roles.filter(r => memberSkills.includes(r.id));
  const otherRoles = state.roles.filter(r => !memberSkills.includes(r.id));
  const perf = getMemberRolePerformance(member);
  const perfMap = {};
  perf.byRole.forEach(p => { perfMap[p.roleId] = p; });

  const formatOpt = (r) => {
    const p = perfMap[r.id];
    const tag = p ? ` — Média ${p.avg.toFixed(1)}★ (${p.count}x)` : ' — Sem avaliação';
    return `<option value="${r.id}">${escapeHTML(r.shortName)} (${escapeHTML(r.category)})${tag}</option>`;
  };

  let html = '';
  if (primaryRoles.length > 0) {
    html += `<optgroup label="★ Funções que este Voluntário Exerce">${primaryRoles.map(formatOpt).join('')}</optgroup>`;
  }
  if (otherRoles.length > 0) {
    html += `<optgroup label="Outras Funções da Mídia">${otherRoles.map(formatOpt).join('')}</optgroup>`;
  }
  select.innerHTML = html;

  if (preselectRoleId && state.roles.some(r => r.id === preselectRoleId)) {
    select.value = preselectRoleId;
  } else if (primaryRoles.length > 0) {
    select.value = primaryRoles[0].id;
  } else if (state.roles.length > 0) {
    select.value = state.roles[0].id;
  }

  handleEvalRoleSelectChange();
}

function handleEvalRoleSelectChange() {
  const memberId = document.getElementById('eval-member-id')?.value;
  const roleId = document.getElementById('eval-role-select')?.value;
  const avgEl = document.getElementById('eval-role-current-avg');
  const member = getMemberById(memberId);
  if (!member || !roleId) return;

  const perf = getMemberRolePerformance(member);
  const rolePerf = perf.byRole.find(p => p.roleId === roleId);
  if (avgEl) {
    avgEl.innerHTML = rolePerf
      ? `Histórico nesta função: <strong class="text-emerald-300">Média ${rolePerf.avg.toFixed(1)}/10</strong> (${rolePerf.count} avaliação(ões), última: ★ ${rolePerf.lastScore}/10).`
      : `Primeira avaliação deste voluntário nesta função.`;
  }
  renderEvalStarsPreview(rolePerf ? rolePerf.lastScore : 8);
}

function renderEvaluationHistorySection(member) {
  const box = document.getElementById('eval-history-content');
  if (!box || !member) return;
  const perf = getMemberRolePerformance(member);
  const history = Array.isArray(member.evaluationHistory) ? member.evaluationHistory : [];

  const bestCardHtml = perf.bestRole
    ? `
      <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 block">🏆 Melhor Rendimento para Escalar</span>
          <h5 class="text-base font-display font-extrabold text-white mt-0.5">${escapeHTML(perf.bestRole.fullName)}</h5>
          <p class="text-[11px] text-slate-300">
            Média <strong>${perf.bestRole.avg.toFixed(1)} / 10</strong> em ${perf.bestRole.count} avaliação(ões) registrada(s).
          </p>
        </div>
        <span class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-display font-extrabold text-sm">
          ★ ${perf.bestRole.avg.toFixed(1)}
        </span>
      </div>
    `
    : `
      <div class="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 text-center space-y-1">
        <div class="text-xs font-bold text-slate-300">Nenhuma avaliação por função registrada ainda</div>
        <p class="text-[11px] text-slate-400">Use a aba <strong>🎯 Por Função</strong> para avaliar o rendimento deste voluntário em cada posição e descobrir onde ele rende melhor.</p>
      </div>
    `;

  const roleBarsHtml = perf.byRole.length > 0
    ? `
      <div class="space-y-2.5">
        <div class="text-[11px] font-bold uppercase tracking-wider text-amber-300">Comparativo de Rendimento por Função</div>
        ${perf.byRole.map((rp, idx) => {
          const pct = Math.min(100, Math.round((rp.avg / 10) * 100));
          const isBest = idx === 0;
          return `
            <div class="p-3 rounded-2xl bg-slate-900/70 border ${isBest ? 'border-emerald-500/40' : 'border-slate-800'} space-y-1.5">
              <div class="flex items-center justify-between gap-2 text-xs">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="font-bold text-white truncate">${isBest ? '🏆 ' : ''}${escapeHTML(rp.roleName)}</span>
                  <span class="text-[10px] text-slate-400 shrink-0">(${rp.count}x)</span>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <span class="font-display font-extrabold ${isBest ? 'text-emerald-300' : 'text-amber-300'}">★ ${rp.avg.toFixed(1)}/10</span>
                  <button
                    type="button"
                    onclick="openEvaluationModal('${member.id}', 'role', '${rp.roleId}')"
                    class="no-btn-scale px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200 font-bold">
                    + Avaliar
                  </button>
                </div>
              </div>
              <div class="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                <div class="h-full rounded-full ${isBest ? 'bg-emerald-500' : 'bg-amber-500'}" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `
    : '';

  const historyListHtml = history.length > 0
    ? `
      <div class="space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-300">Histórico Cronológico (${history.length})</div>
        <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
          ${history.map(ev => {
            const dt = ev.date ? new Date(ev.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '';
            const isRole = ev.type === 'role';
            return `
              <div class="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-start justify-between gap-2.5">
                <div class="min-w-0 space-y-0.5">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2 py-0.5 rounded-md text-[10px] font-bold ${isRole ? 'badge-theme-cyan' : 'badge-theme-amber'}">
                      ${isRole ? '🎯 ' + escapeHTML(ev.roleName) : '⭐ Geral'}
                    </span>
                    <span class="text-xs font-display font-extrabold text-amber-300">★ ${ev.score}/10</span>
                    <span class="text-[10px] text-slate-400">${dt} • por ${escapeHTML(ev.evaluatedBy || 'Liderança')}</span>
                  </div>
                  ${ev.note ? `<p class="text-[11px] text-slate-300 italic">"${escapeHTML(ev.note)}"</p>` : ''}
                </div>
                <button
                  type="button"
                  onclick="deleteMemberEvaluationRecord('${member.id}', '${ev.id}')"
                  title="Remover registro"
                  class="no-btn-scale p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 shrink-0 transition">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `
    : `<p class="text-xs text-slate-400 text-center py-2">Nenhuma avaliação registrada no histórico ainda.</p>`;

  box.innerHTML = `${bestCardHtml}${roleBarsHtml}${historyListHtml}`;
  if (window.lucide) window.lucide.createIcons();
}

function switchEvaluationModalTab(tab, preselectRoleId = null) {
  const modeInput = document.getElementById('eval-mode-input');
  const formSec = document.getElementById('eval-form-section');
  const histSec = document.getElementById('eval-history-section');
  const roleWrap = document.getElementById('eval-role-selector-wrap');
  const starsTitle = document.getElementById('eval-stars-title');
  const starsHint = document.getElementById('eval-stars-hint');
  const submitBtn = document.getElementById('eval-submit-btn');
  const memberId = document.getElementById('eval-member-id')?.value;
  const member = getMemberById(memberId);

  ['general', 'role', 'history'].forEach(t => {
    const btn = document.getElementById(`eval-tab-btn-${t}`);
    if (!btn) return;
    if (t === tab) {
      btn.className = 'no-btn-scale py-2 px-2 rounded-xl text-xs font-bold transition bg-amber-500 text-slate-950';
    } else {
      btn.className = 'no-btn-scale py-2 px-2 rounded-xl text-xs font-bold transition text-slate-400 hover:text-white';
    }
  });

  if (modeInput) modeInput.value = tab;

  if (tab === 'history') {
    formSec?.classList.add('hidden');
    histSec?.classList.remove('hidden');
    if (member) renderEvaluationHistorySection(member);
    return;
  }

  histSec?.classList.add('hidden');
  formSec?.classList.remove('hidden');

  if (tab === 'role') {
    roleWrap?.classList.remove('hidden');
    if (starsTitle) starsTitle.textContent = 'Nota de Rendimento nesta Função (0 a 10 Estrelas):';
    if (starsHint) starsHint.innerHTML = 'Salva no <strong>histórico por função</strong> e calcula automaticamente em qual posição este voluntário tem o melhor rendimento.';
    if (submitBtn) submitBtn.textContent = 'Salvar Avaliação da Função';
    if (member) populateEvalRoleSelect(member, preselectRoleId);
  } else {
    roleWrap?.classList.add('hidden');
    if (starsTitle) starsTitle.textContent = 'Nota de Avaliação Geral (0 a 10 Estrelas):';
    if (starsHint) starsHint.innerHTML = 'A avaliação geral concede <strong>+30 XP</strong> por estrela no Ranking e valida o voluntário nas escalas.';
    if (submitBtn) submitBtn.textContent = 'Salvar Avaliação Geral';
    const currentScore = typeof member?.starRating === 'number' ? member.starRating : 0;
    renderEvalStarsPreview(currentScore);
  }
}

function openEvaluationModal(memberId, initialTab = 'general', preselectRoleId = null) {
  const logged = getLoggedInUser();
  if (!isPrivilegedUser(logged)) {
    showToast('Apenas o Diretor Geral, Líder ou Desenvolvedor podem avaliar voluntários.', 'rose');
    return;
  }
  const member = getMemberById(memberId);
  if (!member) return;
  const modal = document.getElementById('modal-evaluate');
  if (!modal) return;

  document.getElementById('eval-member-id').value = member.id;
  document.getElementById('eval-member-name').textContent = member.name;
  document.getElementById('eval-member-title').textContent = member.title || '';
  const noteInput = document.getElementById('eval-note-input');
  if (noteInput) noteInput.value = '';

  updateEvalBestRoleBadge(member);
  switchEvaluationModalTab(initialTab, preselectRoleId);
  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

function closeEvaluationModal() {
  document.getElementById('modal-evaluate')?.classList.add('hidden');
}

function renderEvalStarsPreview(score) {
  const num = Number(score) || 0;
  const container = document.getElementById('eval-stars-interactive');
  const label = document.getElementById('eval-score-label');
  if (label) label.textContent = `★ ${num} / 10`;
  const scoreInput = document.getElementById('eval-score-input');
  if (scoreInput) scoreInput.value = String(num);

  if (!container) return;
  container.innerHTML = Array.from({ length: 11 }, (_, i) => i).map(val => {
    const active = val <= num && val > 0;
    return `
      <button
        type="button"
        onclick="renderEvalStarsPreview(${val})"
        class="no-btn-scale h-10 rounded-xl font-display font-extrabold text-xs border transition flex items-center justify-center ${
          val === num
            ? 'bg-amber-400 text-slate-950 border-amber-300 shadow scale-105'
            : active
            ? 'bg-amber-500/25 text-amber-200 border-amber-500/40'
            : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-amber-400/50'
        }">
        ${val}
      </button>
    `;
  }).join('');
}

function handleSaveEvaluation(e) {
  e.preventDefault();
  if (!canEvaluateVolunteers()) {
    showToast('Apenas o Diretor, Líder ou Desenvolvedor podem avaliar voluntários.', 'rose');
    return;
  }
  const memberId = document.getElementById('eval-member-id').value;
  const mode = document.getElementById('eval-mode-input')?.value || 'general';
  const score = Number(document.getElementById('eval-score-input').value || 0);
  const note = document.getElementById('eval-note-input')?.value || '';

  if (mode === 'role') {
    const roleId = document.getElementById('eval-role-select')?.value;
    if (!roleId) {
      showToast('Selecione qual função deseja avaliar.', 'rose');
      return;
    }
    addMemberRoleEvaluation(memberId, roleId, score, note);
    const noteEl = document.getElementById('eval-note-input');
    if (noteEl) noteEl.value = '';
    const member = getMemberById(memberId);
    if (member) {
      updateEvalBestRoleBadge(member);
      switchEvaluationModalTab('history');
    }
  } else {
    setMemberStarRating(memberId, score, note);
    closeEvaluationModal();
  }
}

let html5QrScanner = null;

function playBeepSuccess() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const audioCtx = new AudioContextClass();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 (880Hz)
    osc.frequency.setValueAtTime(1318.5, audioCtx.currentTime + 0.08); // E6 (1318.5Hz)

    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.25);
  } catch (e) {
    // Ignore audio autoplay restrictions
  }
}

function triggerHapticFeedback() {
  try {
    if (navigator.vibrate) {
      navigator.vibrate([70, 40, 70]);
    }
  } catch (e) {
    // Ignore
  }
}

let scanModalHtml5Qr = null;
let lastScannedToken = null;
let lastScannedTime = 0;

function openScanAttendanceModal(preselectedScheduleId = null) {
  const logged = getEffectiveUser();
  if (!canMarkAttendanceUser(logged)) {
    showToast('Apenas o Diretor Lucas Henrique, Desenvolvedor Fernando ou líderes autorizados podem registrar presença.', 'rose');
    return;
  }

  const modal = document.getElementById('modal-scan-attendance');
  if (!modal) return;
  modal.classList.remove('hidden');

  // Populate schedule selector
  const schedSelect = document.getElementById('scan-modal-schedule-select');
  if (schedSelect) {
    if (state.schedules.length === 0) {
      schedSelect.innerHTML = '<option value="">-- Nenhum culto cadastrado ainda --</option>';
    } else {
      const todayStr = new Date().toISOString().split('T')[0];
      schedSelect.innerHTML = state.schedules.map(s => {
        const isToday = s.date === todayStr;
        const isSelected = preselectedScheduleId
          ? s.id === preselectedScheduleId
          : (s.id === state.selectedScheduleId || isToday);
        return `<option value="${s.id}" ${isSelected ? 'selected' : ''}>${escapeHTML(s.title)} — ${s.date} (${s.startTime})</option>`;
      }).join('');
    }
  }

  // Render recent check-ins for the selected schedule
  dismissScanFeedbackCard();
  updateScanModalRecentList();

  // Start the camera automatically
  setTimeout(startScanModalCamera, 200);
}

function closeScanAttendanceModal() {
  stopScanModalCamera();
  dismissScanFeedbackCard();
  document.getElementById('modal-scan-attendance')?.classList.add('hidden');
}

function handleScanModalScheduleChange() {
  updateScanModalRecentList();
}

let currentScanFacingMode = 'environment';

function toggleScanModalCameraFacing() {
  currentScanFacingMode = currentScanFacingMode === 'environment' ? 'user' : 'environment';
  restartScanModalCamera();
  showToast(currentScanFacingMode === 'environment' ? '📷 Câmera Traseira ativada' : '🤳 Câmera Frontal ativada', 'cyan');
}

function handleScanQrFileSelected(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!window.Html5Qrcode) {
    showToast('Biblioteca de QR Code indisponível.', 'amber');
    return;
  }

  showToast('Analisando foto do QR Code...', 'cyan');
  const tempScanner = new window.Html5Qrcode('scan-modal-camera-viewport');
  tempScanner.scanFile(file, true)
    .then(decodedText => {
      const schedId = document.getElementById('scan-modal-schedule-select')?.value;
      handleAttendanceScanResult(decodedText, schedId);
    })
    .catch(() => {
      showToast('Nenhum QR Code detectado na foto. Tente aproximar ou use a lista manual.', 'rose');
    })
    .finally(() => {
      event.target.value = '';
    });
}

function restartScanModalCamera() {
  stopScanModalCamera();
  setTimeout(startScanModalCamera, 300);
}

function startScanModalCamera() {
  const readerDiv = document.getElementById('scan-modal-camera-viewport');
  if (!readerDiv) return;

  if (!window.Html5Qrcode) {
    setTimeout(startScanModalCamera, 800);
    return;
  }

  try {
    if (scanModalHtml5Qr) {
      scanModalHtml5Qr.stop().then(() => {
        scanModalHtml5Qr.clear();
        scanModalHtml5Qr = null;
        startScanModalCameraInstance();
      }).catch(() => {
        scanModalHtml5Qr = null;
        startScanModalCameraInstance();
      });
      return;
    }
  } catch (e) {
    scanModalHtml5Qr = null;
  }

  startScanModalCameraInstance();
}

function startScanModalCameraInstance() {
  try {
    const readerDiv = document.getElementById('scan-modal-camera-viewport');
    if (!readerDiv) return;

    scanModalHtml5Qr = new window.Html5Qrcode('scan-modal-camera-viewport');

    const scanConfig = {
      fps: 20,
      aspectRatio: 1.0,
      disableFlip: false,
      qrbox: (viewfinderWidth, viewfinderHeight) => {
        const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
        const boxSize = Math.max(Math.floor(minEdge * 0.85), 180);
        return { width: boxSize, height: boxSize };
      },
      experimentalFeatures: {
        useBarCodeDetectorIfSupported: true
      }
    };

    const onSuccess = decodedText => {
      const now = Date.now();
      if (decodedText === lastScannedToken && now - lastScannedTime < 2500) {
        return;
      }
      lastScannedToken = decodedText;
      lastScannedTime = now;

      // Efeito visual de flash na câmera indicando leitura imediata
      const viewport = document.getElementById('scan-modal-camera-viewport');
      if (viewport) {
        viewport.classList.add('ring-4', 'ring-emerald-400');
        setTimeout(() => viewport.classList.remove('ring-4', 'ring-emerald-400'), 600);
      }

      const schedId = document.getElementById('scan-modal-schedule-select')?.value;
      handleAttendanceScanResult(decodedText, schedId);
    };

    scanModalHtml5Qr.start(
      { facingMode: currentScanFacingMode },
      scanConfig,
      onSuccess,
      () => {}
    ).catch(() => {
      if (!scanModalHtml5Qr) return;
      scanModalHtml5Qr.start(
        {},
        scanConfig,
        onSuccess,
        () => {}
      ).catch(() => {
        showToast('Permissão de câmera não concedida. Use a chamada rápida em 1 toque abaixo.', 'amber');
      });
    });
  } catch (err) {
    console.warn('Erro ao inicializar leitor QR:', err);
  }
}

function stopScanModalCamera() {
  if (scanModalHtml5Qr) {
    try {
      scanModalHtml5Qr.stop().then(() => {
        scanModalHtml5Qr.clear();
        scanModalHtml5Qr = null;
      }).catch(() => {
        scanModalHtml5Qr = null;
      });
    } catch (e) {
      scanModalHtml5Qr = null;
    }
  }
}

function handleScanModalManualSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('scan-modal-manual-input');
  if (!input) return;
  const schedId = document.getElementById('scan-modal-schedule-select')?.value;
  handleAttendanceScanResult(input.value, schedId);
  input.value = '';
}

function updateScanModalRecentList() {
  const container = document.getElementById('scan-modal-recent-list');
  const pendingContainer = document.getElementById('scan-modal-pending-list');
  const countBadge = document.getElementById('scan-modal-count-badge');
  if (!container) return;

  const schedId = document.getElementById('scan-modal-schedule-select')?.value;
  const sched = state.schedules.find(s => s.id === schedId);

  if (!sched) {
    container.innerHTML = '<p class="text-[11px] text-slate-500 italic py-2 text-center">Nenhum culto selecionado.</p>';
    if (countBadge) countBadge.textContent = '0 presentes';
    if (pendingContainer) pendingContainer.innerHTML = '';
    return;
  }

  const attendees = [];
  state.members.forEach(m => {
    const log = (m.attendanceLogs || []).find(l => l.scheduleId === sched.id);
    if (log) {
      attendees.push({ member: m, log });
    }
  });

  attendees.sort((a, b) => (b.log.time || '').localeCompare(a.log.time || ''));

  if (countBadge) {
    countBadge.textContent = `${attendees.length} presente(s)`;
  }

  // 1. Lista de Presenças Já Confirmadas
  if (attendees.length === 0) {
    container.innerHTML = `
      <p class="text-[11px] text-slate-500 italic py-2 text-center">
        Nenhuma presença registrada ainda neste culto. Aponte a câmera para os QR Codes ou toque na lista acima!
      </p>
    `;
  } else {
    container.innerHTML = attendees.map(({ member, log }) => `
      <div class="p-2 rounded-xl bg-slate-900/90 border border-emerald-500/30 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          ${renderMemberAvatar(member, 'w-8 h-8 rounded-lg text-xs', false)}
          <div class="min-w-0">
            <h5 class="text-xs font-bold text-white truncate">${escapeHTML(member.name)}</h5>
            <span class="text-[10px] text-emerald-300 font-mono block">✓ Presente às ${escapeHTML(log.time)} • ${escapeHTML(member.title)}</span>
          </div>
        </div>
        <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shrink-0">
          ✓ Confirmado (+150 XP)
        </span>
      </div>
    `).join('');
  }

  // 2. Chamada Rápida dos Voluntários Escalados Pendentes (Confirmação em 1 Toque)
  if (pendingContainer) {
    const assignedMemberIds = sched.assignments.map(a => a.memberId);
    const pendingAssigned = state.members.filter(m => 
      assignedMemberIds.includes(m.id) && !attendees.some(att => att.member.id === m.id)
    );

    if (pendingAssigned.length === 0) {
      pendingContainer.innerHTML = `
        <div class="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-center">
          <span class="text-xs font-bold text-emerald-300">🎉 Todos os ${assignedMemberIds.length} voluntários escalados já confirmaram presença!</span>
        </div>
      `;
    } else {
      pendingContainer.innerHTML = pendingAssigned.map(m => {
        const assign = sched.assignments.find(a => a.memberId === m.id);
        const role = assign ? getRoleById(assign.roleId) : null;
        return `
          <div class="p-2 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-cyan-500/40 flex items-center justify-between gap-2 transition">
            <div class="flex items-center gap-2 min-w-0">
              ${renderMemberAvatar(m, 'w-8 h-8 rounded-lg text-xs', false)}
              <div class="min-w-0">
                <h5 class="text-xs font-bold text-slate-100 truncate">${escapeHTML(m.name)}</h5>
                <span class="text-[10px] text-cyan-300 font-medium block truncate">${role?.name || m.title}</span>
              </div>
            </div>
            <button
              type="button"
              onclick="handleAttendanceScanResult('${m.id}', '${sched.id}')"
              class="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-[11px] shrink-0 shadow-sm flex items-center gap-1 transition">
              <i data-lucide="check" class="w-3.5 h-3.5"></i>
              <span>Marcar Presença</span>
            </button>
          </div>
        `;
      }).join('');
    }
  }

  if (window.lucide) window.lucide.createIcons();
}

function normalizeStr(str) {
  if (!str) return '';
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function findMemberByScannedData(rawToken) {
  if (!rawToken) return null;
  let str = String(rawToken).trim();
  if (!str) return null;

  // 1. JSON string parsing
  if (str.startsWith('{') && str.endsWith('}')) {
    try {
      const parsed = JSON.parse(str);
      const subCandidate = parsed.qrToken || parsed.token || parsed.id || parsed.memberId || parsed.email || parsed.name;
      if (subCandidate) {
        const found = findMemberByScannedData(subCandidate);
        if (found) return found;
      }
    } catch (_) {}
  }

  // 2. URL parsing or parameter extraction
  if (str.includes('http://') || str.includes('https://') || str.includes('?')) {
    try {
      const url = new URL(str.startsWith('http') ? str : 'https://temp.org/' + str);
      const dataParam = url.searchParams.get('data') || url.searchParams.get('token') || url.searchParams.get('id') || url.searchParams.get('user');
      if (dataParam) {
        const found = findMemberByScannedData(dataParam);
        if (found) return found;
      }
    } catch (_) {}
    const urlTokenMatch = str.match(/ADMIDIA-[A-Z0-9_-]+/i);
    if (urlTokenMatch) {
      str = urlTokenMatch[0];
    }
  }

  const clean = str.toUpperCase().trim();

  // 3. Exact match by qrToken
  const byExactQr = state.members.find(m => (m.qrToken || '').toUpperCase().trim() === clean);
  if (byExactQr) return byExactQr;

  // 4. Exact match by id (e.g. "m1", "m2", "m3", "m_1794887126238")
  const byExactId = state.members.find(m => (m.id || '').toUpperCase().trim() === clean);
  if (byExactId) return byExactId;

  // 5. Token format: ADMIDIA-{ID}-{SLUG} -> Extract exact candidate ID!
  // Example: ADMIDIA-M1-FERNANDO -> ID = 'm1'
  // Example: ADMIDIA-M14-ROMULO -> ID = 'm14'
  // Example: ADMIDIA-M24-MYRELLE -> ID = 'm24'
  // Example: ADMIDIA-M_1794887126238-FERNANDOTE -> ID = 'm_1794887126238'
  const idMatch = clean.match(/^ADMIDIA-([A-Z0-9_]+?)(?:-[A-Z0-9]+)?$/i);
  if (idMatch && idMatch[1]) {
    const candidateId = idMatch[1].toLowerCase();
    const byExtractedId = state.members.find(m => (m.id || '').toLowerCase() === candidateId);
    if (byExtractedId) return byExtractedId;
  }

  // 6. Generic ADMIDIA token match
  const genericMatch = clean.match(/ADMIDIA-([A-Z0-9_]+)/i);
  if (genericMatch && genericMatch[1]) {
    const candidateId = genericMatch[1].toLowerCase();
    const byCandidateId = state.members.find(m => (m.id || '').toLowerCase() === candidateId);
    if (byCandidateId) return byCandidateId;
  }

  // 7. Exact match by email or secondaryEmails
  const cleanLower = str.toLowerCase().trim();
  const byEmail = state.members.find(m => {
    const em = (m.email || '').toLowerCase().trim();
    if (em && em === cleanLower) return true;
    if (Array.isArray(m.secondaryEmails) && m.secondaryEmails.map(x => x.toLowerCase().trim()).includes(cleanLower)) return true;
    return false;
  });
  if (byEmail) return byEmail;

  // 8. Exact match by full name (normalized without accents)
  const normClean = normalizeStr(cleanLower);
  const byName = state.members.find(m => {
    const nm = normalizeStr((m.name || '').toLowerCase().trim());
    return nm && (nm === normClean || (normClean.length >= 6 && (nm.includes(normClean) || normClean.includes(nm))));
  });
  if (byName) return byName;

  // 9. Match against window.INITIAL_MEMBERS as fallback reference
  if (Array.isArray(window.INITIAL_MEMBERS)) {
    const initFound = window.INITIAL_MEMBERS.find(im => {
      const q = (im.qrToken || '').toUpperCase().trim();
      const id = (im.id || '').toUpperCase().trim();
      const em = (im.email || '').toUpperCase().trim();
      return q === clean || id === clean || (idMatch && idMatch[1] && id.toLowerCase() === idMatch[1].toLowerCase()) || (em && em === cleanLower);
    });
    if (initFound) {
      const inState = state.members.find(m => m.id === initFound.id || (m.name && m.name.toLowerCase().trim() === initFound.name.toLowerCase().trim()));
      if (inState) return inState;
    }
  }

  return null;
}

function dismissScanFeedbackCard() {
  const card = document.getElementById('scan-modal-feedback-card');
  if (card) {
    card.classList.add('hidden');
    card.innerHTML = '';
  }
}

function showScanFeedbackCard(type, member, rawCode) {
  const card = document.getElementById('scan-modal-feedback-card');
  if (!card) return;

  const targetSchedId = document.getElementById('scan-modal-schedule-select')?.value || state.selectedScheduleId;
  const targetSched = state.schedules.find(s => s.id === targetSchedId);
  const schedTitle = targetSched?.title || 'Culto do Dia';

  if (type === 'success' && member) {
    const role = (member.skills && member.skills[0]) ? getRoleById(member.skills[0]) : null;
    const roleLabel = role?.name || member.title || getRoleTypeLabel(member.roleType);
    card.innerHTML = `
      <div class="p-4 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 shadow-2xl glow-emerald flex items-center justify-between gap-3 animate-view">
        <div class="flex items-center gap-3.5 min-w-0">
          ${renderMemberAvatar(member, 'w-14 h-14 rounded-2xl text-base border-2 border-emerald-300 shrink-0 shadow-lg', false)}
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-400 text-slate-950">✓ Presença Confirmada</span>
              <span class="text-[11px] text-emerald-300 font-extrabold">+150 XP</span>
            </div>
            <h4 class="text-base sm:text-lg font-black text-white truncate mt-0.5">${escapeHTML(member.name)}</h4>
            <p class="text-xs text-cyan-200 font-medium truncate">${escapeHTML(roleLabel)} • ${escapeHTML(member.congregation || 'Assembleia de Deus')}</p>
            <span class="text-[10px] text-slate-300 block mt-0.5 font-mono">Às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} • ${escapeHTML(schedTitle)}</span>
          </div>
        </div>
        <button
          type="button"
          onclick="dismissScanFeedbackCard()"
          title="Fechar aviso"
          class="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-emerald-300 hover:text-white shrink-0 border border-emerald-500/40 transition">
          <i data-lucide="check" class="w-5 h-5"></i>
        </button>
      </div>
    `;
  } else if (type === 'already_logged' && member) {
    card.innerHTML = `
      <div class="p-4 rounded-2xl bg-amber-500/20 border-2 border-amber-400 shadow-2xl flex items-center justify-between gap-3 animate-view">
        <div class="flex items-center gap-3.5 min-w-0">
          ${renderMemberAvatar(member, 'w-14 h-14 rounded-2xl text-base border-2 border-amber-300 shrink-0 shadow-lg', false)}
          <div class="min-w-0">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950">⚠️ Já Confirmado</span>
            <h4 class="text-base sm:text-lg font-black text-white truncate mt-0.5">${escapeHTML(member.name)}</h4>
            <p class="text-xs text-amber-200">Presença já havia sido confirmada para "${escapeHTML(schedTitle)}".</p>
          </div>
        </div>
        <button
          type="button"
          onclick="dismissScanFeedbackCard()"
          title="Fechar aviso"
          class="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-amber-300 hover:text-white shrink-0 border border-amber-500/40 transition">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>
    `;
  } else {
    card.innerHTML = `
      <div class="p-4 rounded-2xl bg-rose-500/20 border-2 border-rose-400 shadow-2xl flex items-center justify-between gap-3 animate-view">
        <div class="flex items-center gap-3.5 min-w-0">
          <div class="w-12 h-12 rounded-2xl bg-rose-500/30 border border-rose-400 flex items-center justify-center text-rose-300 shrink-0 shadow">
            <i data-lucide="alert-circle" class="w-6 h-6"></i>
          </div>
          <div class="min-w-0">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-500 text-white">Código Não Reconhecido</span>
            <h4 class="text-xs font-mono font-bold text-rose-200 truncate mt-1">"${escapeHTML(rawCode || '')}"</h4>
            <p class="text-[11px] text-slate-300">Nenhum voluntário encontrado para este QR Code. Use a chamada rápida abaixo para marcar em 1 toque.</p>
          </div>
        </div>
        <button
          type="button"
          onclick="dismissScanFeedbackCard()"
          title="Fechar aviso"
          class="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-rose-300 hover:text-white shrink-0 border border-rose-500/40 transition">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>
    `;
  }

  card.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
  try {
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (_) {}
}

function handleAttendanceScanResult(rawToken, scheduleId = null) {
  const loggedLeader = getEffectiveUser();
  if (!canMarkAttendanceUser(loggedLeader)) {
    showToast('Apenas o Diretor Lucas Henrique, Desenvolvedor Fernando ou voluntários autorizados pela liderança podem registrar presença.', 'rose');
    return;
  }

  const rawClean = (rawToken || '').trim();
  if (!rawClean) {
    showToast('Código QR vazio ou inválido.', 'rose');
    return;
  }

  const targetSchedId = scheduleId || document.getElementById('scan-modal-schedule-select')?.value || document.getElementById('attendance-schedule-select')?.value || state.selectedScheduleId;
  const targetSched = state.schedules.find(s => s.id === targetSchedId);

  if (!targetSched) {
    showToast('Selecione obrigatoriamente o Culto / Evento do dia antes de marcar a frequência!', 'amber');
    return;
  }

  const member = findMemberByScannedData(rawClean);

  if (!member) {
    showScanFeedbackCard('not_found', null, rawClean);
    showToast(`Nenhum voluntário encontrado para o código: "${rawClean}"`, 'rose');
    return;
  }

  const eventLabel = `${targetSched.title} (${targetSched.date})`;

  if (!Array.isArray(member.attendanceLogs)) member.attendanceLogs = [];

  // Check if already checked in for this schedule
  const alreadyLogged = member.attendanceLogs.some(
    log => log.scheduleId === targetSched.id
  );

  if (alreadyLogged) {
    showScanFeedbackCard('already_logged', member, rawClean);
    showToast(`⚠️ ${member.name} já teve a presença confirmada para "${targetSched.title}"!`, 'amber');
    return;
  }

  const todayStr = targetSched.date || new Date().toISOString().split('T')[0];
  member.attendanceLogs.unshift({
    id: 'att_' + Date.now(),
    scheduleId: targetSched.id,
    eventTitle: eventLabel,
    date: todayStr,
    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    verifiedBy: loggedLeader?.name || 'Direção'
  });

  // Also mark assignment confirmed if assigned in this schedule
  const assign = targetSched.assignments.find(a => a.memberId === member.id);
  if (assign) assign.status = 'confirmed';

  playBeepSuccess();
  triggerHapticFeedback();

  saveData();
  updateScanModalRecentList();
  renderApp();
  showScanFeedbackCard('success', member, rawClean);
  showToast(`✅ Presença confirmada: ${member.name} (+150 XP)`, 'emerald');
}

function markAttendanceByQrToken(rawToken, scheduleId = null) {
  handleAttendanceScanResult(rawToken, scheduleId);
}

function handleManualQrSubmit(e) {
  e.preventDefault();
  const loggedLeader = getEffectiveUser();
  if (!canMarkAttendanceUser(loggedLeader)) {
    showToast('Apenas usuários autorizados podem registrar presença.', 'rose');
    return;
  }
  const input = document.getElementById('manual-qr-token-input');
  if (!input) return;
  markAttendanceByQrToken(input.value);
  input.value = '';
}

function startCameraQrScanner() {
  const loggedLeader = getEffectiveUser();
  if (!canMarkAttendanceUser(loggedLeader)) {
    showToast('Apenas o Diretor Lucas Henrique, Desenvolvedor Fernando ou voluntários autorizados pela liderança podem abrir o scanner.', 'rose');
    return;
  }
  openScanAttendanceModal();
}

function stopCameraQrScanner() {
  if (html5QrScanner) {
    html5QrScanner.stop().then(() => {
      html5QrScanner.clear();
      html5QrScanner = null;
    }).catch(() => {});
  }
  document.getElementById('qr-camera-reader')?.classList.add('hidden');
}

function getRankingsList() {
  return state.members
    .map(m => getMemberGamificationStats(m.id))
    .filter(Boolean)
    .sort((a, b) => b.xp - a.xp || b.totalParticipations - a.totalParticipations);
}

function awardBonusParticipation(memberId, points = 100) {
  const member = getMemberById(memberId);
  if (!member) return;
  member.historyParticipations = (member.historyParticipations || 0) + 1;
  member.bonusXp = (member.bonusXp || 0) + points;
  saveData();
  renderApp();
  showToast(`+1 Participação e +${points} XP concedidos para ${member.name}!`, 'amber');
}

// ============================================================================
// MOTOR DE STORYBOARD (ROTEIRO DE CENAS & CÂMERAS DO CULTO)
// ============================================================================

function cycleStoryboardStatus(scheduleId, itemId) {
  const sched = state.schedules.find(s => s.id === scheduleId);
  if (!sched || !Array.isArray(sched.storyboard)) return;
  const item = sched.storyboard.find(i => i.id === itemId);
  if (!item) return;

  const order = ['ready', 'live', 'done'];
  const nextIdx = (order.indexOf(item.status || 'ready') + 1) % order.length;
  item.status = order[nextIdx];

  saveData();
  renderApp();
  const labels = { ready: 'Aguardando', live: 'AO VIVO AGORA', done: 'Concluído' };
  showToast(`Cena "${item.phase}" marcada como: ${labels[item.status]}`, item.status === 'live' ? 'amber' : 'emerald');
}

function openStoryboardModal(scheduleId, itemId = null) {
  const modal = document.getElementById('modal-storyboard');
  if (!modal) return;

  const sched = state.schedules.find(s => s.id === scheduleId);
  if (!sched) return;
  const item = itemId && Array.isArray(sched.storyboard) ? sched.storyboard.find(i => i.id === itemId) : null;

  document.getElementById('sb-schedule-id').value = scheduleId;
  document.getElementById('sb-item-id').value = item ? item.id : '';
  document.getElementById('sb-modal-title').textContent = item ? 'Editar Cena do Storyboard' : 'Adicionar Cena ao Storyboard';
  document.getElementById('sb-time').value = item ? item.time : '18:30';
  document.getElementById('sb-phase').value = item ? item.phase : '';
  document.getElementById('sb-scene').value = item ? item.scene : '';
  document.getElementById('sb-cue').value = item ? item.cameraCue : '';

  const rolesGrid = document.getElementById('sb-roles-grid');
  rolesGrid.innerHTML = state.roles.map(role => {
    const checked = item ? (item.targetRoles || []).includes(role.id) : false;
    return `
      <label class="flex items-center gap-2 p-2 rounded-xl border border-slate-700/70 bg-slate-900/60 hover:border-cyan-500/40 cursor-pointer text-xs">
        <input type="checkbox" name="sb-role" value="${role.id}" ${checked ? 'checked' : ''} class="rounded border-slate-600 text-cyan-500 bg-slate-800">
        <span class="text-slate-200 font-medium">${role.shortName}</span>
      </label>
    `;
  }).join('');

  modal.classList.remove('hidden');
}

function closeStoryboardModal() {
  document.getElementById('modal-storyboard')?.classList.add('hidden');
}

function handleSaveStoryboardItem(e) {
  e.preventDefault();
  const scheduleId = document.getElementById('sb-schedule-id').value;
  const itemId = document.getElementById('sb-item-id').value;
  const time = document.getElementById('sb-time').value || '18:00';
  const phase = document.getElementById('sb-phase').value.trim();
  const scene = document.getElementById('sb-scene').value.trim();
  const cameraCue = document.getElementById('sb-cue').value.trim();

  const checkedNodes = document.querySelectorAll('input[name="sb-role"]:checked');
  const targetRoles = Array.from(checkedNodes).map(n => n.value);

  const sched = state.schedules.find(s => s.id === scheduleId);
  if (!sched || !phase || !scene) return;
  if (!Array.isArray(sched.storyboard)) sched.storyboard = [];

  if (itemId) {
    const existing = sched.storyboard.find(i => i.id === itemId);
    if (existing) {
      existing.time = time;
      existing.phase = phase;
      existing.scene = scene;
      existing.cameraCue = cameraCue;
      existing.targetRoles = targetRoles;
    }
    showToast(`Cena "${phase}" atualizada no Storyboard!`, 'cyan');
  } else {
    sched.storyboard.push({
      id: 'sb_' + Date.now(),
      time,
      phase,
      scene,
      cameraCue: cameraCue || 'Atenção ao direcionamento no rádio intercom.',
      targetRoles: targetRoles.length > 0 ? targetRoles : ['diretor_culto'],
      status: 'ready'
    });
    sched.storyboard.sort((a, b) => a.time.localeCompare(b.time));
    showToast(`Nova cena "${phase}" adicionada ao Storyboard!`, 'emerald');
  }

  saveData();
  closeStoryboardModal();
  renderApp();
}

function deleteStoryboardItem(scheduleId, itemId) {
  const sched = state.schedules.find(s => s.id === scheduleId);
  if (!sched || !Array.isArray(sched.storyboard)) return;
  const item = sched.storyboard.find(i => i.id === itemId);
  if (!item || !confirm(`Remover a cena "${item.scene || item.phase}" do Storyboard?`)) return;
  sched.storyboard = sched.storyboard.filter(i => i.id !== itemId);
  saveData();
  renderApp();
  showToast('Cena removida do Storyboard.', 'rose');
}

// ============================================================================
// STORYBOARD DE QUANTIDADE DE VOLUNTÁRIOS E FUNÇÕES + RELATÓRIO CANTINA (PDF & EXCEL)
// ============================================================================

function renderVolunteersRolesStoryboard() {
  const totalMembers = state.members.length;
  const totalRoles = state.roles.length;
  const selectedSched = state.schedules.find(s => s.id === state.selectedScheduleId) || state.schedules[0] || null;
  const totalAssigned = selectedSched ? selectedSched.assignments.length : 0;
  const totalConfirmed = selectedSched ? selectedSched.assignments.filter(a => a.status === 'confirmed').length : 0;

  let totalQrPresences = 0;
  state.members.forEach(m => {
    totalQrPresences += Array.isArray(m.attendanceLogs) ? m.attendanceLogs.length : 0;
  });

  return `
    <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-slate-800/80 space-y-5 relative overflow-hidden">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div class="flex items-center gap-3.5">
          <div class="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <i data-lucide="layout-grid" class="w-5 h-5"></i>
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-base sm:text-lg font-display font-extrabold text-white">
                Storyboard de Voluntários & Quantidade por Função
              </h2>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase badge-theme-amber">
                Capacidade da Equipe
              </span>
            </div>
            <p class="text-xs text-slate-400">
              Visão em tempo real da quantidade total de voluntários cadastrados e quantos atuam em cada função da mídia.
            </p>
          </div>
        </div>

        <!-- KPIs Gerais -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
          <div class="px-3.5 py-2 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
            <span class="text-lg font-display font-extrabold text-slate-100 block leading-none">${totalMembers}</span>
            <span class="text-[10px] uppercase tracking-wider text-slate-400">Voluntários</span>
          </div>
          <div class="px-3.5 py-2 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
            <span class="text-lg font-display font-extrabold text-slate-100 block leading-none">${totalRoles}</span>
            <span class="text-[10px] uppercase tracking-wider text-slate-400">Funções</span>
          </div>
          <div class="px-3.5 py-2 rounded-2xl bg-slate-900/80 border border-amber-500/30 text-center">
            <span class="text-lg font-display font-extrabold text-amber-400 block leading-none">${totalAssigned}/${getScheduleTargetPositions(selectedSched)}</span>
            <span class="text-[10px] uppercase tracking-wider text-slate-400">Escalados</span>
          </div>
          <div class="px-3.5 py-2 rounded-2xl bg-slate-900/80 border border-emerald-500/30 text-center">
            <span class="text-lg font-display font-extrabold text-emerald-400 block leading-none">${totalQrPresences}</span>
            <span class="text-[10px] uppercase tracking-wider text-slate-400">Check-ins QR</span>
          </div>
        </div>
      </div>

      <!-- Cards do Storyboard de Quantidade por Função -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3">
        ${state.roles.map(role => {
          const qualifiedMembers = state.members.filter(m => Array.isArray(m.skills) && m.skills.includes(role.id));
          const count = qualifiedMembers.length;
          const pct = totalMembers > 0 ? Math.min(100, Math.round((count / totalMembers) * 100)) : 0;
          const activeAssign = selectedSched ? selectedSched.assignments.find(a => a.roleId === role.id) : null;
          const activeMember = activeAssign ? getMemberById(activeAssign.memberId) : null;

          return `
            <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-amber-500/30 transition flex flex-col justify-between gap-2.5">
              <div>
                <div class="flex items-center justify-between gap-2 mb-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <div class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${role.badgeClass}">
                      <i data-lucide="${role.icon}" class="w-4 h-4"></i>
                    </div>
                    <div class="min-w-0">
                      <h4 class="text-xs font-display font-bold text-white truncate" title="${escapeHTML(role.name)}">${escapeHTML(role.shortName)}</h4>
                      <span class="text-[10px] text-slate-400 block truncate">${escapeHTML(role.category)}</span>
                    </div>
                  </div>
                  <span class="px-2.5 py-1 rounded-xl text-xs font-display font-extrabold shrink-0 ${
                    count > 0
                      ? 'badge-theme-amber'
                      : 'badge-theme-rose'
                  }">
                    ${count} ${count === 1 ? 'voluntário' : 'voluntários'}
                  </span>
                </div>

                <!-- Barra de Proporção -->
                <div class="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden my-1.5">
                  <div class="h-full bg-amber-500 rounded-full" style="width: ${Math.max(count > 0 ? 14 : 0, pct)}%"></div>
                </div>

                <!-- Nomes dos voluntários habilitados -->
                <div class="flex flex-wrap gap-1 mt-2">
                  ${count > 0
                    ? qualifiedMembers.slice(0, 4).map(m => `
                        <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800 truncate max-w-[110px]">
                          ${escapeHTML(m.name.split(' ')[0])}
                        </span>
                      `).join('') + (count > 4 ? `<span class="text-[10px] text-amber-400 font-bold px-1">+${count - 4}</span>` : '')
                    : `<span class="text-[10px] italic text-rose-300/80">Sem voluntário cadastrado</span>`
                  }
                </div>
              </div>

              ${selectedSched ? `
                <div class="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                  <span class="text-slate-400">No culto atual:</span>
                  ${activeMember
                    ? `<strong class="text-emerald-300 truncate max-w-[120px]">✓ ${escapeHTML(activeMember.name.split(' ')[0])}</strong>`
                    : `<span class="text-amber-300">Vaga aberta</span>`
                  }
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function getMemberPrimaryRoleName(member, schedule = null) {
  if (!member) return 'Voluntário Mídia';
  if (schedule && Array.isArray(schedule.assignments)) {
    const a = schedule.assignments.find(item => item.memberId === member.id);
    if (a) return getRoleById(a.roleId).shortName;
  }
  if (Array.isArray(member.skills) && member.skills.length > 0) {
    return member.skills.map(sId => getRoleById(sId).shortName).join(' / ');
  }
  return member.title || 'Mídia';
}

// ============================================================================
// MÓDULO 1 (EXCLUSIVO): RELATÓRIO DE FREQUÊNCIA COM NOME E DATA DO EVENTO (PDF & EXCEL)
// ============================================================================

function syncAttendanceReportRows() {
  const cfg = state.attendanceReportConfig;
  const sched = state.schedules.find(s => s.id === cfg.scheduleId) || null;

  if (sched) {
    const [y, m, d] = (sched.date || '').split('-');
    if (d && m) cfg.eventDate = `${d}/${m}/${y}`;
    cfg.eventTitle = `${sched.title.toUpperCase()} (${sched.category.toUpperCase()})`;
  }

  const rows = [];

  if (cfg.sourceFilter === 'scheduled' && sched) {
    sched.assignments.forEach(a => {
      const m = getMemberById(a.memberId);
      if (m) {
        const r = getRoleById(a.roleId);
        const logs = Array.isArray(m.attendanceLogs) ? m.attendanceLogs : [];
        const matchLog = logs.find(l => l.scheduleId === sched.id);
        rows.push({
          id: 'att_row_' + m.id + '_' + r.id,
          name: m.name.toUpperCase(),
          roleName: r.shortName,
          congregation: m.congregation || 'Sede',
          qrToken: m.qrToken || '',
          status: matchLog
            ? `PRESENTE QR (${matchLog.time})`
            : a.status === 'confirmed'
            ? 'CONFIRMADO NO APP'
            : 'AGUARDANDO CHECK-IN'
        });
      }
    });
  } else if (cfg.sourceFilter === 'qr_present') {
    state.members.forEach(m => {
      const logs = Array.isArray(m.attendanceLogs) ? m.attendanceLogs : [];
      const matchingLog = sched ? logs.find(l => l.scheduleId === sched.id) : logs[0];
      if (matchingLog) {
        rows.push({
          id: 'att_qr_' + m.id,
          name: m.name.toUpperCase(),
          roleName: getMemberPrimaryRoleName(m, sched),
          congregation: m.congregation || 'Sede',
          qrToken: m.qrToken || '',
          status: `PRESENTE QR (${matchingLog.date} às ${matchingLog.time})`
        });
      }
    });
  } else {
    state.members.forEach(m => {
      const logs = Array.isArray(m.attendanceLogs) ? m.attendanceLogs : [];
      const lastLog = logs[0];
      rows.push({
        id: 'att_all_' + m.id,
        name: m.name.toUpperCase(),
        roleName: getMemberPrimaryRoleName(m, sched),
        congregation: m.congregation || 'Sede',
        qrToken: m.qrToken || '',
        status: lastLog ? `PRESENTE QR (${lastLog.date} ${lastLog.time})` : 'PRESENTE / ASSINATURA'
      });
    });
  }

  cfg.customRows = rows;
}

function ensureAttendanceReportInitialized() {
  if (!Array.isArray(state.attendanceReportConfig.customRows) || state.attendanceReportConfig.customRows.length === 0) {
    syncAttendanceReportRows();
  }
  return state.attendanceReportConfig.customRows;
}

function handleAttendanceReportFilterChange() {
  const sourceSel = document.getElementById('att-rep-source-select')?.value || 'all';
  const dateInp = document.getElementById('att-rep-date-input')?.value || state.attendanceReportConfig.eventDate;
  const titleInp = document.getElementById('att-rep-title-input')?.value || state.attendanceReportConfig.eventTitle;

  state.attendanceReportConfig.sourceFilter = sourceSel;
  state.attendanceReportConfig.eventDate = dateInp;
  state.attendanceReportConfig.eventTitle = titleInp;

  syncAttendanceReportRows();
  renderApp();
  showToast('Relatório de Frequência atualizado!', 'cyan');
}

function updateAttendanceReportHeaderField(field, value) {
  state.attendanceReportConfig[field] = value;
  const el = document.getElementById('attendance-report-banner-text');
  if (el) {
    el.textContent = `RELATÓRIO DE FREQUÊNCIA — ${state.attendanceReportConfig.eventDate} • ${state.attendanceReportConfig.eventTitle}`;
  }
}

function updateAttendanceReportRowField(rowId, field, val) {
  const row = (state.attendanceReportConfig.customRows || []).find(r => r.id === rowId);
  if (row) row[field] = val;
}

function removeAttendanceReportRow(rowId) {
  state.attendanceReportConfig.customRows = (state.attendanceReportConfig.customRows || []).filter(r => r.id !== rowId);
  renderApp();
}

function printReportHtml(html) {
  let printWin = null;
  try {
    printWin = window.open('', '_blank', 'width=980,height=850');
  } catch (_) {}

  if (printWin && printWin.document) {
    printWin.document.write(html);
    printWin.document.close();
    return;
  }

  // Fallback se o navegador bloquear pop-ups
  let iframe = document.getElementById('report-print-iframe');
  if (!iframe) {
    iframe = document.createElement('iframe');
    iframe.id = 'report-print-iframe';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);
  }
  const frameDoc = iframe.contentWindow || iframe.contentDocument;
  const doc = frameDoc.document || frameDoc;
  doc.open();
  doc.write(html);
  doc.close();
  setTimeout(() => {
    (iframe.contentWindow || window).focus();
    (iframe.contentWindow || window).print();
  }, 400);
}

function exportAttendanceReportPDF() {
  const rows = ensureAttendanceReportInitialized();
  const cfg = state.attendanceReportConfig;
  const eventHeader = `${cfg.eventDate || 'HOJE'} — ${cfg.eventTitle || 'CULTO OFICIAL ASSEMBLEIA DE DEUS'}`;

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8" />
      <title>Relatório Oficial de Frequência — ${escapeHTML(eventHeader)}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Outfit:wght@700;800&display=swap');
        * { box-sizing: border-box; }
        body {
          margin: 0;
          padding: 28px;
          font-family: 'Inter', Arial, sans-serif;
          background: #f8fafc;
          color: #0f172a;
        }
        .sheet {
          max-width: 900px;
          margin: 0 auto;
          background: #ffffff;
          border: 2px solid #0f172a;
          border-radius: 12px;
          overflow: hidden;
        }
        .top-header {
          background: #064e3b;
          color: #ffffff;
          padding: 18px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 2px solid #0f172a;
        }
        .top-header h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 19px;
          margin: 0;
        }
        .top-header p {
          margin: 3px 0 0 0;
          font-size: 12px;
          color: #a7f3d0;
        }
        .event-bar {
          background: #10b981;
          color: #022c22;
          text-align: center;
          font-family: 'Outfit', sans-serif;
          font-size: 17px;
          font-weight: 800;
          padding: 10px 16px;
          border-bottom: 2px solid #0f172a;
          text-transform: uppercase;
        }
        table { width: 100%; border-collapse: collapse; }
        th {
          background: #cbd5e1;
          color: #0f172a;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          padding: 9px 10px;
          border: 1.5px solid #0f172a;
          text-align: center;
        }
        td {
          padding: 8px 10px;
          border: 1.5px solid #0f172a;
          font-size: 12px;
          font-weight: 600;
          color: #0f172a;
        }
        tr:nth-child(even) td { background: #f8fafc; }
        .footer {
          padding: 14px 20px;
          background: #f1f5f9;
          border-top: 2px solid #0f172a;
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          font-weight: 700;
        }
        .actions { max-width: 900px; margin: 0 auto 14px auto; text-align: right; }
        .btn { background: #059669; color: #fff; padding: 10px 18px; border-radius: 8px; font-weight: 800; border: none; cursor: pointer; }
        @media print {
          body { background: #fff; padding: 0; }
          .actions { display: none; }
          .sheet { border-radius: 0; max-width: 100%; }
          .top-header, .event-bar, th, tr:nth-child(even) td, .footer {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      </style>
    </head>
    <body>
      <div class="actions">
        <button class="btn" onclick="window.print()">🖨️ Imprimir / Salvar PDF de Frequência</button>
      </div>
      <div class="sheet">
        <div class="top-header">
          <div>
            <h1>RELATÓRIO OFICIAL DE FREQUÊNCIA — AD MÍDIA HUB</h1>
            <p>Assembleia de Deus • Controle de Presença por QR Code e Escala</p>
          </div>
          <div style="background:#fbbf24;color:#0f172a;padding:6px 14px;border-radius:99px;font-weight:800;font-size:12px;">
            ${rows.length} Voluntários
          </div>
        </div>
        <div class="event-bar">
          DATA: ${escapeHTML(cfg.eventDate)} &nbsp;|&nbsp; EVENTO: ${escapeHTML(cfg.eventTitle)}
        </div>
        <table>
          <thead>
            <tr>
              <th style="width:42px;">Nº</th>
              <th style="text-align:left;">NOME DO VOLUNTÁRIO</th>
              <th>FUNÇÃO NA MÍDIA</th>
              <th>CONGREGAÇÃO</th>
              <th>CÓDIGO QR</th>
              <th>FREQUÊNCIA / CHECK-IN</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((r, i) => `
              <tr>
                <td style="text-align:center;font-weight:800;">${String(i + 1).padStart(2, '0')}</td>
                <td style="font-weight:700;">${escapeHTML(r.name)}</td>
                <td style="text-align:center;">${escapeHTML(r.roleName || '-')}</td>
                <td style="text-align:center;">${escapeHTML(r.congregation || '-')}</td>
                <td style="text-align:center;font-family:monospace;font-size:11px;">${escapeHTML(r.qrToken || '-')}</td>
                <td style="text-align:center;color:#047857;font-weight:700;">${escapeHTML(r.status || '')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="footer">
          <span>Total de Voluntários: ${rows.length}</span>
          <span>Responsável / Direção de Mídia: _______________________________</span>
          <span>Data de Emissão: ${new Date().toLocaleDateString('pt-BR')}</span>
        </div>
      </div>
      <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 350); };</script>
    </body>
    </html>
  `;
  printReportHtml(html);
}

function exportAttendanceReportExcel() {
  const rows = ensureAttendanceReportInitialized();
  const cfg = state.attendanceReportConfig;
  const headerBanner = `RELATÓRIO DE FREQUÊNCIA — ${cfg.eventDate} - ${cfg.eventTitle}`;
  const slug = `${cfg.eventDate}-${cfg.eventTitle}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  if (window.XLSX) {
    try {
      const aoa = [
        [headerBanner, '', '', '', '', ''],
        ['Nº', 'NOME DO VOLUNTÁRIO', 'FUNÇÃO NA MÍDIA', 'CONGREGAÇÃO', 'TOKEN QR CODE', 'STATUS DE FREQUÊNCIA'],
        ...rows.map((r, idx) => [
          idx + 1,
          r.name,
          r.roleName || '',
          r.congregation || '',
          r.qrToken || '',
          r.status || ''
        ])
      ];
      const ws = window.XLSX.utils.aoa_to_sheet(aoa);
      ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];
      ws['!cols'] = [{ wch: 6 }, { wch: 34 }, { wch: 24 }, { wch: 22 }, { wch: 24 }, { wch: 28 }];
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, 'Relatorio de Frequencia');
      window.XLSX.writeFile(wb, `relatorio-frequencia-${slug || 'evento'}.xlsx`);
      showToast('Planilha Excel de Frequência (.xlsx) baixada com sucesso!', 'emerald');
      return;
    } catch (e) {}
  }

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
    <head><meta charset="UTF-8" /></head>
    <body>
      <table border="1" style="border-collapse:collapse;font-family:Arial,sans-serif;">
        <tr>
          <th colspan="6" style="background:#10b981;color:#000;font-size:15pt;font-weight:bold;padding:10px;text-align:center;">
            ${escapeHTML(headerBanner)}
          </th>
        </tr>
        <tr style="background:#cbd5e1;font-weight:bold;text-align:center;">
          <th>Nº</th><th>NOME DO VOLUNTÁRIO</th><th>FUNÇÃO</th><th>CONGREGAÇÃO</th><th>QR CODE</th><th>FREQUÊNCIA</th>
        </tr>
        ${rows.map((r, i) => `
          <tr>
            <td style="text-align:center;">${i + 1}</td>
            <td style="font-weight:bold;">${escapeHTML(r.name)}</td>
            <td style="text-align:center;">${escapeHTML(r.roleName || '')}</td>
            <td style="text-align:center;">${escapeHTML(r.congregation || '')}</td>
            <td style="text-align:center;">${escapeHTML(r.qrToken || '')}</td>
            <td style="text-align:center;">${escapeHTML(r.status || '')}</td>
          </tr>
        `).join('')}
      </table>
    </body>
    </html>
  `;
  const blob = new Blob(['\ufeff', html], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `relatorio-frequencia-${slug || 'evento'}.xls`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Planilha Excel de Frequência (.xls) baixada!', 'emerald');
}

function renderAttendanceReportGenerator() {
  const rows = ensureAttendanceReportInitialized();
  const cfg = state.attendanceReportConfig;

  return `
    <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-slate-800/80 space-y-5 relative overflow-hidden">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div class="flex items-center gap-3.5">
          <div class="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <i data-lucide="clipboard-check" class="w-6 h-6"></i>
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-lg sm:text-xl font-display font-extrabold text-white">
                1. Relatório Oficial de Frequência do Evento
              </h2>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase badge-theme-emerald">
                Exclusivo Presença & Funções (Separado da Cantina)
              </span>
            </div>
            <p class="text-xs text-slate-400">
              Relatório com <strong>Nome do Evento</strong>, <strong>Data</strong>, <strong>Voluntário</strong>, <strong>Função</strong>, <strong>Congregação</strong> e <strong>Check-in QR Code</strong>.
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onclick="exportAttendanceReportPDF()"
            class="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-sm flex items-center gap-2 transition">
            <i data-lucide="file-text" class="w-4 h-4"></i>
            <span>Gerar PDF de Frequência</span>
          </button>

          <button
            type="button"
            onclick="exportAttendanceReportExcel()"
            class="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs sm:text-sm flex items-center gap-2 transition">
            <i data-lucide="table" class="w-4 h-4 text-emerald-400"></i>
            <span>Baixar Excel de Frequência</span>
          </button>
        </div>
      </div>

      <!-- Filtros do Relatório de Frequência -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900/75 p-4 rounded-2xl border border-slate-800">
        <div>
          <label class="block text-[10px] font-bold uppercase tracking-wider text-emerald-300 mb-1">Data do Culto / Evento</label>
          <input
            id="att-rep-date-input"
            type="text"
            value="${escapeHTML(cfg.eventDate)}"
            oninput="updateAttendanceReportHeaderField('eventDate', this.value)"
            placeholder="Ex: 17/11/2026"
            class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-emerald-400" />
        </div>

        <div>
          <label class="block text-[10px] font-bold uppercase tracking-wider text-emerald-300 mb-1">Nome do Evento / Culto</label>
          <input
            id="att-rep-title-input"
            type="text"
            value="${escapeHTML(cfg.eventTitle)}"
            oninput="updateAttendanceReportHeaderField('eventTitle', this.value)"
            placeholder="Ex: CULTO DA FAMÍLIA — AD SEDE"
            class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-emerald-400" />
        </div>

        <div>
          <label class="block text-[10px] font-bold uppercase tracking-wider text-cyan-300 mb-1">Filtrar Voluntários</label>
          <select
            id="att-rep-source-select"
            onchange="handleAttendanceReportFilterChange()"
            class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400">
            <option value="all" ${cfg.sourceFilter === 'all' ? 'selected' : ''}>Todos os 27 Voluntários</option>
            <option value="qr_present" ${cfg.sourceFilter === 'qr_present' ? 'selected' : ''}>Apenas Presentes no QR Code</option>
            <option value="scheduled" ${cfg.sourceFilter === 'scheduled' ? 'selected' : ''}>Escalados no Culto</option>
          </select>
        </div>
      </div>

      <div class="rounded-2xl overflow-hidden border-2 border-emerald-500/50 bg-slate-950">
        <div
          id="attendance-report-banner-text"
          class="bg-emerald-600 text-white font-display font-bold text-sm sm:text-base text-center py-2.5 px-4 uppercase tracking-wide">
          RELATÓRIO DE FREQUÊNCIA — ${escapeHTML(cfg.eventDate)} • ${escapeHTML(cfg.eventTitle)}
        </div>

        <div class="overflow-x-auto max-h-80">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-900 text-slate-300 text-[11px] font-display font-extrabold uppercase border-b border-slate-800">
                <th class="py-2.5 px-3 text-center w-12">Nº</th>
                <th class="py-2.5 px-4">NOME DO VOLUNTÁRIO</th>
                <th class="py-2.5 px-4 text-center">FUNÇÃO</th>
                <th class="py-2.5 px-4 text-center">CONGREGAÇÃO</th>
                <th class="py-2.5 px-4 text-center">STATUS FREQUÊNCIA / QR</th>
                <th class="py-2.5 px-2 text-center w-12">Ação</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80 text-xs">
              ${rows.map((r, idx) => `
                <tr class="hover:bg-slate-900/70">
                  <td class="py-2 px-3 text-center font-mono text-slate-400">${String(idx + 1).padStart(2, '0')}</td>
                  <td class="py-1.5 px-3">
                    <input
                      type="text"
                      value="${escapeHTML(r.name)}"
                      oninput="updateAttendanceReportRowField('${r.id}', 'name', this.value)"
                      class="w-full bg-transparent text-white font-bold focus:outline-none" />
                  </td>
                  <td class="py-1.5 px-3">
                    <input
                      type="text"
                      value="${escapeHTML(r.roleName || '')}"
                      oninput="updateAttendanceReportRowField('${r.id}', 'roleName', this.value)"
                      class="w-full bg-transparent text-cyan-300 text-center focus:outline-none" />
                  </td>
                  <td class="py-1.5 px-3">
                    <input
                      type="text"
                      value="${escapeHTML(r.congregation || '')}"
                      oninput="updateAttendanceReportRowField('${r.id}', 'congregation', this.value)"
                      class="w-full bg-transparent text-slate-300 text-center focus:outline-none" />
                  </td>
                  <td class="py-1.5 px-3">
                    <input
                      type="text"
                      value="${escapeHTML(r.status || '')}"
                      oninput="updateAttendanceReportRowField('${r.id}', 'status', this.value)"
                      class="w-full bg-transparent text-emerald-300 text-center font-semibold focus:outline-none" />
                  </td>
                  <td class="py-1.5 px-2 text-center">
                    <button onclick="removeAttendanceReportRow('${r.id}')" class="p-1 text-slate-500 hover:text-rose-400">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// ============================================================================
// MÓDULO 2 (SEPARADO): LISTA EXCLUSIVA DA CANTINA (NOME, VALOR, ASSINATURA)
// ============================================================================

function syncReportRowsFromSelection() {
  const cfg = state.reportConfig;
  if (!cfg.scheduleId || cfg.scheduleId === 'all_members') {
    cfg.scheduleId = state.selectedScheduleId || state.schedules[0]?.id || 'all_members';
  }
  const sched = state.schedules.find(s => s.id === cfg.scheduleId) || state.schedules[0] || null;

  if (sched) {
    cfg.scheduleId = sched.id;
    const [y, m, d] = (sched.date || '').split('-');
    if (d && m) cfg.eventDate = `${d}.${m}`;
    cfg.eventTitle = `MÍDIA — ${sched.title.toUpperCase()}`;
  }

  if (!cfg.rowValuesById) cfg.rowValuesById = {};
  if (!cfg.sourceFilter) cfg.sourceFilter = 'scheduled';
  const rows = [];
  const valDefault = cfg.defaultValue || '';
  const addedMemberIds = new Set();

  if (cfg.sourceFilter === 'scheduled' && sched && Array.isArray(sched.assignments)) {
    // 1. Filtrar Voluntários: Escalados no Culto
    sched.assignments.forEach(a => {
      const m = getMemberById(a.memberId);
      if (!m || addedMemberIds.has(m.id)) return;
      addedMemberIds.add(m.id);
      const rowId = 'row_' + m.id + '_' + a.roleId;
      rows.push({
        id: rowId,
        memberId: m.id,
        createdAt: m.createdAt,
        name: m.name.toUpperCase(),
        value: cfg.rowValuesById[rowId] !== undefined ? cfg.rowValuesById[rowId] : valDefault,
        signature: '' // LIMPO: Espaço em branco para assinatura manual com caneta
      });
    });
  } else if (cfg.sourceFilter === 'qr_present') {
    // 2. Filtrar Voluntários: Apenas Presentes no QR Code
    state.members.forEach(m => {
      const logs = Array.isArray(m.attendanceLogs) ? m.attendanceLogs : [];
      const matchLog = sched ? logs.find(l => l.scheduleId === sched.id || l.date === sched.date) : logs[0];
      if (matchLog && !addedMemberIds.has(m.id)) {
        addedMemberIds.add(m.id);
        const rowId = 'row_qr_' + m.id;
        rows.push({
          id: rowId,
          memberId: m.id,
          createdAt: m.createdAt,
          name: m.name.toUpperCase(),
          value: cfg.rowValuesById[rowId] !== undefined ? cfg.rowValuesById[rowId] : valDefault,
          signature: '' // LIMPO: Espaço em branco para assinatura manual com caneta
        });
      }
    });
  } else {
    // 3. Filtrar Voluntários: Todos os Membros da Equipe
    state.members.forEach(m => {
      if (addedMemberIds.has(m.id)) return;
      addedMemberIds.add(m.id);
      const rowId = 'row_all_' + m.id;
      rows.push({
        id: rowId,
        memberId: m.id,
        createdAt: m.createdAt,
        name: m.name.toUpperCase(),
        value: cfg.rowValuesById[rowId] !== undefined ? cfg.rowValuesById[rowId] : valDefault,
        signature: '' // LIMPO: Espaço em branco para assinatura manual com caneta
      });
    });
  }

  // Ordenação da Lista da Cantina (Padrão: A-Z)
  const canteenSortMode = cfg.sort || 'name_asc';
  cfg.customRows = sortItemsByCriteria(
    rows,
    canteenSortMode,
    r => r.name,
    r => r.createdAt || r.id
  );
}

function handleReportFilterChange() {
  const schedSel = document.getElementById('rep-schedule-select')?.value || state.selectedScheduleId || 'all_members';
  const sourceSel = document.getElementById('rep-source-select')?.value || state.reportConfig.sourceFilter || 'scheduled';
  const sortSel = document.getElementById('rep-sort-select')?.value || state.reportConfig.sort || 'name_asc';
  const dateInp = document.getElementById('rep-date-input')?.value || state.reportConfig.eventDate;
  const titleInp = document.getElementById('rep-title-input')?.value || state.reportConfig.eventTitle;
  const valInp = document.getElementById('rep-default-val')?.value ?? state.reportConfig.defaultValue;

  state.reportConfig.scheduleId = schedSel;
  state.reportConfig.sourceFilter = sourceSel;
  state.reportConfig.sort = sortSel;
  state.reportConfig.eventDate = dateInp;
  state.reportConfig.eventTitle = titleInp;
  state.reportConfig.defaultValue = valInp;

  syncReportRowsFromSelection();
  renderApp();
  showToast('Lista da Cantina atualizada com o filtro e ordenação selecionados!', 'amber');
}

function updateReportHeaderField(field, value) {
  state.reportConfig[field] = value;
  const bannerEl = document.getElementById('canteen-preview-banner-text');
  if (bannerEl) {
    bannerEl.textContent = `${state.reportConfig.eventDate} - ${state.reportConfig.eventTitle}`;
  }
}

function applyDefaultValueToAllReportRows() {
  const val = (document.getElementById('rep-default-val')?.value || '').trim();
  state.reportConfig.defaultValue = val;
  state.reportConfig.rowValuesById = {};
  syncReportRowsFromSelection();
  renderApp();
  showToast('Valor da cantina aplicado a todos os voluntários presentes na escala!', 'emerald');
}

function updateReportRowField(rowId, field, val) {
  if (!state.reportConfig.rowValuesById) state.reportConfig.rowValuesById = {};
  if (field === 'value') {
    state.reportConfig.rowValuesById[rowId] = val;
  }
  const row = (state.reportConfig.customRows || []).find(r => r.id === rowId);
  if (row) {
    row[field] = val;
  }
}

function addManualReportRow(e) {
  if (e) e.preventDefault();
  const nameInp = document.getElementById('rep-new-name');
  const valInp = document.getElementById('rep-new-val');

  const name = (nameInp?.value || '').trim().toUpperCase();
  if (!name) {
    showToast('Digite o nome do voluntário para adicionar na lista da cantina.', 'rose');
    return;
  }
  const value = (valInp?.value || '').trim() || state.reportConfig.defaultValue || '';

  if (!Array.isArray(state.reportConfig.customRows) || state.reportConfig.customRows.length === 0) {
    syncReportRowsFromSelection();
  }

  state.reportConfig.customRows.push({
    id: 'row_manual_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    name,
    value,
    signature: ''
  });

  if (nameInp) nameInp.value = '';
  if (valInp) valInp.value = '';
  renderApp();
  showToast(`${name} adicionado(a) à Lista da Cantina!`, 'emerald');
}

function removeReportRow(rowId) {
  state.reportConfig.customRows = (state.reportConfig.customRows || []).filter(r => r.id !== rowId);
  renderApp();
}

function loadClassicCanteenExampleList() {
  state.reportConfig.eventDate = '10.11';
  state.reportConfig.eventTitle = 'MIDIA ASSEMBLEIA GERAL';
  const sampleNames = [
    'LH',
    'WESLEY',
    'ALCENIR',
    'JEOSAFÁ',
    'WILLIAN AGUIAR',
    'LAYLA',
    'SARAH FROTA',
    'FELIPE RAFAEL',
    'VITHORYA',
    'JULIA',
    'MATHEUS',
    'ISAQUE ROCHA',
    'SARAH'
  ];
  state.reportConfig.customRows = sampleNames.map((name, idx) => ({
    id: 'sample_' + idx,
    name,
    value: state.reportConfig.defaultValue || '',
    signature: ''
  }));
  renderApp();
  showToast('Lista modelo da imagem ("10.11 - MIDIA ASSEMBLEIA GERAL") carregada!', 'amber');
}

function ensureReportRowsInitialized() {
  syncReportRowsFromSelection();
  return state.reportConfig.customRows;
}

function exportCanteenReportPDF() {
  const rows = ensureReportRowsInitialized();
  const headerBanner = `${state.reportConfig.eventDate || '10.11'} - ${state.reportConfig.eventTitle || 'MIDIA ASSEMBLEIA GERAL'}`;

  let totalMoney = 0;
  let hasNumericValue = false;
  rows.forEach(r => {
    const cleaned = String(r.value || '').replace(/[^\d,.-]/g, '').replace(',', '.');
    const num = parseFloat(cleaned);
    if (!isNaN(num) && num > 0) {
      totalMoney += num;
      hasNumericValue = true;
    }
  });

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8" />
      <title>Lista da Cantina — ${escapeHTML(headerBanner)}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Outfit:wght@700;800&display=swap');
        * { box-sizing: border-box; }
        body {
          margin: 0;
          padding: 32px;
          font-family: 'Inter', Arial, sans-serif;
          background: #f8fafc;
          color: #000000;
        }
        .sheet {
          max-width: 820px;
          margin: 0 auto;
          background: #ffffff;
          border: 2px solid #000000;
        }
        .yellow-title-bar {
          background: #ffff00;
          color: #000000;
          text-align: center;
          font-family: 'Times New Roman', 'Outfit', serif;
          font-size: 22px;
          font-weight: 800;
          padding: 10px 16px;
          border-bottom: 2px solid #000000;
          text-transform: uppercase;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th {
          background: #a6a6a6;
          color: #000000;
          font-size: 13px;
          font-weight: 800;
          text-transform: uppercase;
          padding: 8px 12px;
          border: 1.5px solid #000000;
          text-align: center;
        }
        td {
          padding: 9px 12px;
          border: 1.5px solid #000000;
          font-size: 13px;
          font-weight: 600;
          color: #000000;
          height: 34px;
        }
        .col-name { width: 42%; text-align: center; font-weight: 700; text-transform: uppercase; }
        .col-val { width: 23%; text-align: center; font-weight: 700; }
        .col-sig { width: 35%; text-align: center; }
        .footer-summary {
          padding: 12px 18px;
          background: #f8fafc;
          border-top: 2px solid #000000;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 12px;
          font-weight: 700;
        }
        .actions-bar {
          max-width: 820px;
          margin: 0 auto 16px auto;
          display: flex;
          justify-content: flex-end;
        }
        .btn-print {
          padding: 10px 18px;
          border-radius: 10px;
          font-weight: 800;
          font-size: 13px;
          cursor: pointer;
          border: none;
          background: #eab308;
          color: #000;
        }
        @media print {
          body { background: #fff; padding: 0; }
          .actions-bar { display: none; }
          .sheet { max-width: 100%; }
          .yellow-title-bar, th, .footer-summary {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      </style>
    </head>
    <body>
      <div class="actions-bar">
        <button class="btn-print" onclick="window.print()">🖨️ Imprimir / Salvar PDF da Cantina</button>
      </div>
      <div class="sheet">
        <div class="yellow-title-bar">
          ${escapeHTML(headerBanner)}
        </div>
        <table>
          <thead>
            <tr>
              <th class="col-name">NOME</th>
              <th class="col-val">VALOR</th>
              <th class="col-sig">ASSINATURA</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td class="col-name">${escapeHTML(r.name)}</td>
                <td class="col-val">${escapeHTML(r.value || '')}</td>
                <td class="col-sig">
                  ${r.signatureImage ? `<img src="${r.signatureImage}" style="height:26px; max-width:140px; object-fit:contain; display:inline-block;" />` : ''}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="footer-summary">
          <span>Quantidade na Lista da Cantina: ${rows.length} voluntários</span>
          <span>${hasNumericValue ? `Total: R$ ${totalMoney.toFixed(2).replace('.', ',')}` : 'AD Mídia Hub — Assembleia de Deus'}</span>
        </div>
      </div>
      <script>
        window.onload = function() {
          setTimeout(function() { window.print(); }, 350);
        };
      </script>
    </body>
    </html>
  `;
  printReportHtml(html);
}

function exportCanteenReportExcel() {
  const rows = ensureReportRowsInitialized();
  const headerBanner = `${state.reportConfig.eventDate || '10.11'} - ${state.reportConfig.eventTitle || 'MIDIA ASSEMBLEIA GERAL'}`;
  const safeFileSlug = headerBanner.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  if (window.XLSX) {
    try {
      const aoa = [
        [headerBanner, '', ''],
        ['NOME', 'VALOR', 'ASSINATURA'],
        ...rows.map(r => [
          r.name,
          r.value || '',
          '' // LIMPO para assinatura manuscrita a caneta
        ])
      ];

      const ws = window.XLSX.utils.aoa_to_sheet(aoa);
      ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } }];
      ws['!cols'] = [
        { wch: 36 },
        { wch: 20 },
        { wch: 36 }
      ];

      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, 'Lista Cantina');
      window.XLSX.writeFile(wb, `lista-cantina-${safeFileSlug || 'midia'}.xlsx`);
      showToast('Planilha Excel da Cantina (.xlsx) baixada com sucesso!', 'emerald');
      return;
    } catch (err) {
      console.warn('Fallback para Excel HTML (.xls):', err);
    }
  }

  const excelHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="UTF-8" />
    </head>
    <body>
      <table border="1" style="border-collapse:collapse; font-family:Arial, sans-serif;">
        <tr>
          <th colspan="3" style="background-color:#FFFF00; color:#000000; font-size:16pt; font-weight:bold; text-align:center; padding:10px; border:1px solid #000000;">
            ${escapeHTML(headerBanner)}
          </th>
        </tr>
        <tr style="background-color:#A6A6A6; color:#000000; font-weight:bold; text-align:center;">
          <th style="padding:8px; width:280px;">NOME</th>
          <th style="padding:8px; width:150px;">VALOR</th>
          <th style="padding:8px; width:260px;">ASSINATURA</th>
        </tr>
        ${rows.map(r => `
          <tr>
            <td style="text-align:center; font-weight:bold; padding:6px;">${escapeHTML(r.name)}</td>
            <td style="text-align:center; padding:6px;">${escapeHTML(r.value || '')}</td>
            <td style="text-align:center; padding:6px;">${escapeHTML(r.signature || '')}</td>
          </tr>
        `).join('')}
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', excelHtml], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lista-cantina-${safeFileSlug || 'midia'}.xls`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Planilha Excel da Cantina (.xls) baixada com sucesso!', 'emerald');
}

// ============================================================================
// ASSINATURA / RUBRICA DIGITAL NA TELA (CANVAS TOUCH & MOUSE)
// ============================================================================

let signaturePadActiveRowId = null;
let signatureCanvasInited = false;
let isDrawingSignature = false;
let sigLastX = 0;
let sigLastY = 0;

function initSignatureCanvasEvents() {
  const canvas = document.getElementById('signature-canvas');
  if (!canvas || signatureCanvasInited) return;
  signatureCanvasInited = true;

  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if (e.touches && e.touches[0]) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  function start(e) {
    e.preventDefault();
    isDrawingSignature = true;
    const p = getPos(e);
    sigLastX = p.x;
    sigLastY = p.y;
  }

  function move(e) {
    if (!isDrawingSignature) return;
    e.preventDefault();
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(sigLastX, sigLastY);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    sigLastX = p.x;
    sigLastY = p.y;
  }

  function end() {
    isDrawingSignature = false;
  }

  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);

  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('touchend', end);
}

function openSignatureModal(rowId) {
  signaturePadActiveRowId = rowId;
  const modal = document.getElementById('modal-signature');
  if (!modal) return;
  modal.classList.remove('hidden');

  const canvas = document.getElementById('signature-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  initSignatureCanvasEvents();

  const row = (state.reportConfig.customRows || []).find(r => r.id === rowId);
  const subtitle = document.getElementById('signature-modal-subtitle');
  if (subtitle && row) {
    subtitle.textContent = `Assinatura de: ${row.name}`;
  }
}

function closeSignatureModal() {
  document.getElementById('modal-signature')?.classList.add('hidden');
  signaturePadActiveRowId = null;
}

function clearSignatureCanvas() {
  const canvas = document.getElementById('signature-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function saveSignatureCanvas() {
  if (!signaturePadActiveRowId) {
    closeSignatureModal();
    return;
  }
  const canvas = document.getElementById('signature-canvas');
  if (!canvas) return;

  const dataUrl = canvas.toDataURL('image/png');
  const row = (state.reportConfig.customRows || []).find(r => r.id === signaturePadActiveRowId);
  if (row) {
    row.signatureImage = dataUrl;
    row.signature = 'RUBRICADO DIGITALMENTE';
  }
  closeSignatureModal();
  renderApp();
  showToast('Rubrica gravada com sucesso na lista da cantina!', 'emerald');
}

// ============================================================================
// FECHAMENTO MENSAL CONSOLIDADO DA CANTINA (TODOS OS CULTOS DO MÊS)
// ============================================================================

function getMonthlyCanteenSummary(targetMonth = null) {
  const currentMonthStr = targetMonth || (state.monthlyReportFilter || new Date().toISOString().slice(0, 7));
  const [year, month] = currentMonthStr.split('-');

  let memberRows = [];
  const defaultValNum = parseFloat(String(state.reportConfig.defaultValue || '10').replace(',', '.')) || 10;

  state.members.forEach(m => {
    const logs = (m.attendanceLogs || []).filter(l => (l.date || '').startsWith(currentMonthStr));
    if (logs.length > 0) {
      memberRows.push({
        member: m,
        name: m.name.toUpperCase(),
        count: logs.length,
        dates: logs.map(l => l.date).sort().join(', '),
        totalValue: logs.length * defaultValNum,
        signature: ''
      });
    }
  });

  const canteenSortMode = state.reportConfig.sort || 'name_asc';
  memberRows = sortItemsByCriteria(
    memberRows,
    canteenSortMode,
    r => r.name,
    r => r.member?.createdAt || r.member?.id
  );

  const totalServicesInMonth = new Set();
  state.members.forEach(m => {
    (m.attendanceLogs || []).forEach(l => {
      if ((l.date || '').startsWith(currentMonthStr)) {
        totalServicesInMonth.add(l.scheduleId || l.date);
      }
    });
  });

  const grandTotalVolunteers = memberRows.length;
  const grandTotalSnacks = memberRows.reduce((sum, r) => sum + r.count, 0);
  const grandTotalMoney = memberRows.reduce((sum, r) => sum + r.totalValue, 0);

  return {
    monthStr: currentMonthStr,
    memberRows,
    totalServicesCount: totalServicesInMonth.size,
    grandTotalVolunteers,
    grandTotalSnacks,
    grandTotalMoney
  };
}

function handleMonthlyReportFilterChange(val) {
  state.monthlyReportFilter = val;
  renderApp();
}

function exportMonthlyCanteenPDF() {
  const summary = getMonthlyCanteenSummary();
  const [year, month] = summary.monthStr.split('-');
  const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const monthLabel = `${monthNames[parseInt(month, 10) - 1] || month} de ${year}`;
  const headerBanner = `FECHAMENTO MENSAL DA CANTINA — ${monthLabel.toUpperCase()}`;

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8" />
      <title>${escapeHTML(headerBanner)}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Outfit:wght@700;800&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; padding: 28px; font-family: 'Inter', Arial, sans-serif; background: #fff; color: #000; }
        .sheet { max-width: 840px; margin: 0 auto; border: 2px solid #000; }
        .header-bar { background: #ffff00; color: #000; text-align: center; font-size: 20px; font-weight: 800; padding: 12px; border-bottom: 2px solid #000; text-transform: uppercase; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #a6a6a6; color: #000; font-size: 12px; font-weight: 800; padding: 8px; border: 1.5px solid #000; text-align: center; }
        td { padding: 8px 10px; border: 1.5px solid #000; font-size: 12px; font-weight: 600; text-align: center; }
        .col-name { text-align: left; font-weight: 700; padding-left: 12px; }
        .summary-box { background: #f8fafc; padding: 14px 18px; border-top: 2px solid #000; display: flex; justify-content: space-between; font-weight: 700; font-size: 13px; }
        .actions-bar { max-width: 840px; margin: 0 auto 12px auto; display: flex; justify-content: flex-end; }
        .btn-print { padding: 8px 16px; border-radius: 8px; font-weight: 800; font-size: 12px; cursor: pointer; border: none; background: #eab308; color: #000; }
        @media print { .actions-bar { display: none; } body { padding: 0; } }
      </style>
    </head>
    <body>
      <div class="actions-bar">
        <button class="btn-print" onclick="window.print()">🖨️ Imprimir Fechamento Mensal</button>
      </div>
      <div class="sheet">
        <div class="header-bar">${escapeHTML(headerBanner)}</div>
        <table>
          <thead>
            <tr>
              <th style="width:40%;">NOME DO VOLUNTÁRIO</th>
              <th style="width:18%;">CULTOS PRESENTES</th>
              <th style="width:18%;">VALOR TOTAL</th>
              <th style="width:24%;">ASSINATURA / VISTO</th>
            </tr>
          </thead>
          <tbody>
            ${summary.memberRows.map(r => `
              <tr>
                <td class="col-name">${escapeHTML(r.name)}</td>
                <td>${r.count} presença(s)</td>
                <td>R$ ${r.totalValue.toFixed(2).replace('.', ',')}</td>
                <td></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="summary-box">
          <span>Total de Voluntários Atendidos: ${summary.grandTotalVolunteers}</span>
          <span>Lanches Consumidos: ${summary.grandTotalSnacks}</span>
          <span>Valor Total Cantina: R$ ${summary.grandTotalMoney.toFixed(2).replace('.', ',')}</span>
        </div>
      </div>
      <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 350); };</script>
    </body>
    </html>
  `;
  printReportHtml(html);
}

function exportMonthlyCanteenExcel() {
  const summary = getMonthlyCanteenSummary();
  const [year, month] = summary.monthStr.split('-');
  const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const monthLabel = `${monthNames[parseInt(month, 10) - 1] || month} de ${year}`;
  const headerBanner = `FECHAMENTO MENSAL DA CANTINA — ${monthLabel.toUpperCase()}`;

  if (window.XLSX) {
    try {
      const aoa = [
        [headerBanner, '', '', ''],
        ['NOME DO VOLUNTÁRIO', 'CULTOS PRESENTES', 'VALOR TOTAL (R$)', 'DATAS'],
        ...summary.memberRows.map(r => [
          r.name,
          r.count,
          r.totalValue,
          r.dates
        ]),
        ['TOTAL GERAL', `${summary.grandTotalSnacks} lanches`, summary.grandTotalMoney, '']
      ];
      const ws = window.XLSX.utils.aoa_to_sheet(aoa);
      ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }];
      ws['!cols'] = [{ wch: 36 }, { wch: 20 }, { wch: 20 }, { wch: 38 }];
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, 'Fechamento Mensal');
      window.XLSX.writeFile(wb, `fechamento-mensal-cantina-${summary.monthStr}.xlsx`);
      showToast('Planilha Excel do Fechamento Mensal (.xlsx) baixada!', 'emerald');
      return;
    } catch (e) {
      console.warn('Fallback para XLS:', e);
    }
  }

  showToast('Exportando fechamento...', 'cyan');
}

function renderMonthlyCanteenReportGenerator() {
  const summary = getMonthlyCanteenSummary();
  const [year, month] = summary.monthStr.split('-');
  const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const monthLabel = `${monthNames[parseInt(month, 10) - 1] || month} de ${year}`;

  return `
    <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-yellow-500/40 space-y-5 relative overflow-hidden bg-slate-900/60">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div class="flex items-center gap-3.5">
          <div class="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <i data-lucide="calendar-range" class="w-6 h-6"></i>
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-lg sm:text-xl font-display font-extrabold text-white">
                3. Fechamento Mensal Consolidado da Cantina
              </h2>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-yellow-500/20 text-yellow-300 border border-yellow-500/40">
                Consolidado do Mês
              </span>
            </div>
            <p class="text-xs text-slate-400">
              Soma total de presenças e valor de lanche acumulado por voluntário em todos os cultos do mês de <strong>${escapeHTML(monthLabel)}</strong>.
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onclick="exportMonthlyCanteenPDF()"
            class="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs sm:text-sm shadow-sm flex items-center gap-2 transition">
            <i data-lucide="file-text" class="w-4 h-4"></i>
            <span>Gerar PDF Mensal</span>
          </button>

          <button
            type="button"
            onclick="exportMonthlyCanteenExcel()"
            class="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-yellow-300 border border-yellow-500/40 font-extrabold text-xs sm:text-sm flex items-center gap-2 transition">
            <i data-lucide="table" class="w-4 h-4"></i>
            <span>Baixar Excel Mensal</span>
          </button>
        </div>
      </div>

      <!-- KPIs Mensais -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
          <span class="text-[10px] uppercase font-bold text-slate-400 block">Cultos Realizados</span>
          <strong class="text-lg sm:text-xl font-display font-extrabold text-cyan-400">${summary.totalServicesCount}</strong>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
          <span class="text-[10px] uppercase font-bold text-slate-400 block">Voluntários Atendidos</span>
          <strong class="text-lg sm:text-xl font-display font-extrabold text-white">${summary.grandTotalVolunteers}</strong>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
          <span class="text-[10px] uppercase font-bold text-slate-400 block">Lanches Consumidos</span>
          <strong class="text-lg sm:text-xl font-display font-extrabold text-amber-400">${summary.grandTotalSnacks}</strong>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
          <span class="text-[10px] uppercase font-bold text-slate-400 block">Valor Total (R$)</span>
          <strong class="text-lg sm:text-xl font-display font-extrabold text-emerald-400">R$ ${summary.grandTotalMoney.toFixed(2).replace('.', ',')}</strong>
        </div>
      </div>

      <!-- Tabela Resumo do Mês -->
      <div class="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
        <div class="overflow-x-auto max-h-80">
          ${summary.memberRows.length === 0 ? `
            <div class="p-6 text-center text-slate-400 text-xs">
              Nenhuma presença registrada via QR Code ou escala no mês selecionado (${monthLabel}).
            </div>
          ` : `
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-900 text-slate-300 font-bold uppercase tracking-wider border-b border-slate-800">
                  <th class="py-2.5 px-4">Voluntário</th>
                  <th class="py-2.5 px-4 text-center">Cultos Presentes</th>
                  <th class="py-2.5 px-4 text-center">Valor Total</th>
                  <th class="py-2.5 px-4 text-center">Datas</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/80">
                ${summary.memberRows.map(r => `
                  <tr class="hover:bg-slate-900/50">
                    <td class="py-2.5 px-4 font-bold text-white">${escapeHTML(r.name)}</td>
                    <td class="py-2.5 px-4 text-center text-amber-300 font-semibold">${r.count} culto(s)</td>
                    <td class="py-2.5 px-4 text-center text-emerald-300 font-mono font-bold">R$ ${r.totalValue.toFixed(2).replace('.', ',')}</td>
                    <td class="py-2.5 px-4 text-center text-slate-400 text-[11px]">${escapeHTML(r.dates)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          `}
        </div>
      </div>
    </div>
  `;
}

function renderCanteenAndAttendanceReportGenerator() {
  const rows = ensureReportRowsInitialized();
  const cfg = state.reportConfig;
  const headerBanner = `${cfg.eventDate || '10.11'} - ${cfg.eventTitle || 'MÍDIA ASSEMBLEIA GERAL'}`;

  return `
    <div class="space-y-6">
      <!-- 1. RELATÓRIO DE FREQUÊNCIA (SEPARADO) -->
      ${renderAttendanceReportGenerator()}

      <!-- 2. RELATÓRIO EXCLUSIVO DA CANTINA (SEPARADO - IDÊNTICO À IMAGEM: NOME | VALOR | ASSINATURA) -->
      <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-slate-800/80 space-y-5 relative overflow-hidden">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div class="flex items-center gap-3.5">
            <div class="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <i data-lucide="utensils" class="w-5 h-5"></i>
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-lg sm:text-xl font-display font-extrabold text-white">
                  2. Relatório Exclusivo da Cantina (NOME | VALOR | ASSINATURA)
                </h2>
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase badge-theme-amber">
                  Separado da Frequência
                </span>
              </div>
              <p class="text-xs text-slate-400">
                Aparece <strong>exclusivamente quem está escalado e presente no dia da escala</strong> (confirmado por QR Code ou Check-in). Colunas: <strong>NOME</strong>, <strong>VALOR</strong> e <strong>ASSINATURA</strong> em PDF e Excel.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onclick="exportCanteenReportPDF()"
              class="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs sm:text-sm shadow-sm flex items-center gap-2 transition">
              <i data-lucide="file-text" class="w-4 h-4"></i>
              <span>Gerar PDF da Cantina</span>
            </button>

            <button
              type="button"
              onclick="exportCanteenReportExcel()"
              class="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs sm:text-sm flex items-center gap-2 transition">
              <i data-lucide="table" class="w-4 h-4 text-emerald-400"></i>
              <span>Baixar Excel da Cantina</span>
            </button>
          </div>
        </div>

        <!-- Painel de Configuração da Lista da Cantina -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 bg-slate-900/75 p-4 rounded-2xl border border-slate-800">
          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-cyan-300 mb-1">1. Escala / Culto do Dia</label>
            <select
              id="rep-schedule-select"
              onchange="handleReportFilterChange()"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-cyan-400">
              ${state.schedules.length === 0 ? `
                <option value="none">Nenhuma escala criada ainda</option>
              ` : state.schedules.map(s => `
                <option value="${s.id}" ${s.id === cfg.scheduleId ? 'selected' : ''}>
                  ${escapeHTML(s.title)} — ${s.date} (${s.assignments.filter(a => a.status === 'confirmed').length}/${s.assignments.length} presentes)
                </option>
              `).join('')}
            </select>
          </div>

          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-cyan-300 mb-1">2. Filtrar Voluntários</label>
            <select
              id="rep-source-select"
              onchange="handleReportFilterChange()"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-cyan-400">
              <option value="scheduled" ${(cfg.sourceFilter || 'scheduled') === 'scheduled' ? 'selected' : ''}>Escalados no Culto</option>
              <option value="qr_present" ${cfg.sourceFilter === 'qr_present' ? 'selected' : ''}>Apenas Presentes no QR Code</option>
              <option value="all" ${cfg.sourceFilter === 'all' ? 'selected' : ''}>Todos os ${state.members.length} Voluntários</option>
            </select>
          </div>

          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-1">3. Ordenação da Lista</label>
            <select
              id="rep-sort-select"
              onchange="handleReportFilterChange()"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-amber-400">
              <option value="name_asc" ${(cfg.sort || 'name_asc') === 'name_asc' ? 'selected' : ''}>Ordem Alfabética (A a Z)</option>
              <option value="name_desc" ${cfg.sort === 'name_desc' ? 'selected' : ''}>Ordem Alfabética (Z a A)</option>
              <option value="date_desc" ${cfg.sort === 'date_desc' ? 'selected' : ''}>Data de Registro (Recentes)</option>
              <option value="date_asc" ${cfg.sort === 'date_asc' ? 'selected' : ''}>Data de Registro (Antigos)</option>
            </select>
          </div>

          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-1">4. Data na Barra Amarela</label>
            <input
              id="rep-date-input"
              type="text"
              value="${escapeHTML(cfg.eventDate)}"
              oninput="updateReportHeaderField('eventDate', this.value)"
              placeholder="Ex: 10.11"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-amber-400" />
          </div>

          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-1">5. Título na Barra Amarela</label>
            <input
              id="rep-title-input"
              type="text"
              value="${escapeHTML(cfg.eventTitle)}"
              oninput="updateReportHeaderField('eventTitle', this.value)"
              placeholder="Ex: MIDIA ASSEMBLEIA GERAL"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-amber-400" />
          </div>

          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-emerald-300 mb-1">6. Valor Padrão Cantina</label>
            <div class="flex gap-1.5">
              <input
                id="rep-default-val"
                type="text"
                value="${escapeHTML(cfg.defaultValue)}"
                placeholder="Ex: R$ 20,00 ou livre"
                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-400" />
              <button
                type="button"
                onclick="applyDefaultValueToAllReportRows()"
                class="px-2.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[11px] font-extrabold shrink-0">
                Aplicar
              </button>
            </div>
          </div>
        </div>

        <!-- Pré-visualização Idêntica à Planilha da Cantina (NOME | VALOR | ASSINATURA) -->
        <div class="rounded-2xl overflow-hidden border border-slate-800 shadow-xl bg-slate-950">
          <div
            id="canteen-preview-banner-text"
            class="bg-amber-500 text-slate-950 font-display font-extrabold text-base sm:text-lg text-center py-2.5 px-4 uppercase tracking-wide border-b border-amber-600">
            ${escapeHTML(headerBanner)}
          </div>

          <div class="overflow-x-auto max-h-96">
            ${rows.length === 0 ? `
              <div class="p-8 text-center space-y-2">
                <p class="text-sm font-bold text-amber-300">Nenhum voluntário encontrado com o filtro selecionado.</p>
                <p class="text-xs text-slate-400">
                  Alterne o filtro acima para "Todos os Voluntários" ou selecione outro culto na lista!
                </p>
              </div>
            ` : `
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-slate-800 text-slate-200 text-xs font-display font-bold uppercase tracking-wider border-b border-slate-700">
                    <th class="py-2.5 px-4 text-center border-r border-slate-700 w-5/12">NOME</th>
                    <th class="py-2.5 px-4 text-center border-r border-slate-700 w-3/12">VALOR</th>
                    <th class="py-2.5 px-4 text-center border-r border-slate-700 w-4/12">ASSINATURA</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800 text-xs">
                  ${rows.map(row => `
                    <tr class="hover:bg-slate-900/80 transition">
                      <td class="py-2 px-3 border-r border-slate-800 text-center font-bold text-white uppercase">
                        ${escapeHTML(row.name)}
                      </td>
                      <td class="py-1.5 px-3 border-r border-slate-800">
                        <input
                          type="text"
                          value="${escapeHTML(row.value || '')}"
                          placeholder="R$ --"
                          oninput="updateReportRowField('${row.id}', 'value', this.value)"
                          class="w-full bg-slate-900/70 border border-slate-800 focus:border-amber-400 text-amber-300 text-center font-bold px-2 py-1 rounded-lg focus:outline-none" />
                      </td>
                      <td class="py-1.5 px-3 border-r border-slate-800 text-center">
                        ${row.signatureImage ? `
                          <img src="${row.signatureImage}" class="h-8 max-w-[140px] mx-auto object-contain bg-white rounded p-0.5 border border-slate-700" alt="Rubrica" />
                        ` : `
                          <span class="text-slate-500 italic text-[11px] block">— Limpo para assinatura a caneta —</span>
                        `}
                        <button
                          type="button"
                          onclick="openSignatureModal('${row.id}')"
                          class="text-[10px] text-amber-300 hover:text-amber-200 font-bold underline mt-1 block mx-auto transition">
                          ${row.signatureImage ? 'Alterar Rubrica Digital' : '✍️ Rubricar no App (Opcional)'}
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            `}
          </div>
        </div>
      </div>

      <!-- 3. FECHAMENTO MENSAL CONSOLIDADO DA CANTINA (TODOS OS CULTOS DO MÊS) -->
      ${renderMonthlyCanteenReportGenerator()}
    </div>
  `;
}


function showToast(message, tone = 'cyan') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  const borderColors = {
    cyan: 'border-cyan-400/50 bg-slate-900/95 text-cyan-200',
    amber: 'border-amber-400/50 bg-slate-900/95 text-amber-200',
    emerald: 'border-emerald-400/50 bg-slate-900/95 text-emerald-200',
    rose: 'border-rose-400/50 bg-slate-900/95 text-rose-200'
  };
  toast.className = `flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-xl text-sm font-medium animate-view ${borderColors[tone] || borderColors.cyan}`;
  toast.innerHTML = `
    <i data-lucide="sparkles" class="w-4 h-4 shrink-0"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  if (window.lucide) window.lucide.createIcons();
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

// ============================================================================
// CONTROLE DE MODO (DIRETOR vs EQUIPE) E NAVEGAÇÃO
// ============================================================================

function setMode(newMode) {
  const logged = getLoggedInUser();
  if (!isPrivilegedUser(logged) && newMode === 'director') {
    showToast('Acesso restrito: apenas o Diretor Geral, Líderes e Desenvolvedor podem acessar o modo Diretor.', 'rose');
    return;
  }
  state.mode = newMode;
  if (newMode === 'team' && state.activeTab === 'schedules') {
    state.activeTab = 'my_area';
  } else if (newMode === 'director' && state.activeTab === 'my_area') {
    state.activeTab = 'schedules';
  }
  saveLocalCacheOnly();
  renderApp();
  const modeLabel = newMode === 'director' ? 'Modo Diretor de Mídia ativado' : 'Modo Membro da Equipe ativado';
  showToast(modeLabel, newMode === 'director' ? 'amber' : 'cyan');
}

function setActiveTab(tab) {
  const logged = getLoggedInUser();
  const effective = getEffectiveUser();
  const canAccess = isPrivilegedUser(logged) || isPrivilegedUser(effective);
  if (tab === 'system_settings' && !isDeveloperUser(logged)) {
    showToast('Acesso restrito: painel exclusivo do Desenvolvedor Fernando Santana.', 'rose');
    return;
  }
  if (!canAccess && (tab === 'members' || tab === 'reports')) {
    showToast('Privacidade ativa: apenas a liderança pode visualizar esta área.', 'rose');
    return;
  }
  state.activeTab = tab;
  renderApp();
}

function setActiveMember(memberId, redirectToTab = null) {
  const logged = getLoggedInUser();
  if (!isPrivilegedUser(logged) && memberId !== logged?.id) {
    showToast('Privacidade ativa: você não pode acessar ou trocar para outro usuário.', 'rose');
    renderApp();
    return;
  }
  if (memberId === state.activeMemberId) {
    if (redirectToTab) setActiveTab(redirectToTab);
    return;
  }
  const targetMember = getMemberById(memberId);
  if (!targetMember) return;

  // Sempre exigir a senha do novo usuário ao trocar de perfil
  openSwitchUserModal(targetMember, redirectToTab);
}

function openSwitchUserModal(targetMember, redirectToTab = null) {
  const modal = document.getElementById('modal-switch-user');
  if (!modal) return;
  document.getElementById('switch-user-id').value = targetMember.id;
  document.getElementById('switch-user-tab').value = redirectToTab || '';
  document.getElementById('switch-user-name').textContent = targetMember.name;
  document.getElementById('switch-user-email').textContent = targetMember.email || '';
  const passInput = document.getElementById('switch-user-password');
  if (passInput) {
    passInput.value = '';
    setTimeout(() => passInput.focus(), 80);
  }
  modal.classList.remove('hidden');
}

function closeSwitchUserModal() {
  document.getElementById('modal-switch-user')?.classList.add('hidden');
  renderApp(); // Restore select dropdown to the current activeMemberId if cancelled
}

function handleConfirmSwitchUser(e) {
  e.preventDefault();
  const memberId = document.getElementById('switch-user-id')?.value;
  const redirectToTab = document.getElementById('switch-user-tab')?.value;
  const enteredPass = (document.getElementById('switch-user-password')?.value || '').trim();

  const targetMember = getMemberById(memberId);
  if (!targetMember) {
    closeSwitchUserModal();
    return;
  }

  const expectedPass = targetMember.password || 'midia123';
  if (enteredPass !== expectedPass) {
    showToast(`Senha incorreta para o usuário ${targetMember.name}! A troca de perfil foi bloqueada.`, 'rose');
    return;
  }

  state.authEmail = targetMember.email || state.authEmail;
  state.activeMemberId = targetMember.id;
  const isAdminOrDirector = isPrivilegedUser(targetMember);
  state.mode = isAdminOrDirector ? state.mode : 'team';
  if (redirectToTab) {
    state.activeTab = redirectToTab;
  } else if (!isAdminOrDirector && state.activeTab === 'members') {
    state.activeTab = 'my_area';
  }

  document.getElementById('modal-switch-user')?.classList.add('hidden');
  saveLocalCacheOnly();
  renderApp();
  showToast(`Autenticado com sucesso! Perfil alterado para ${targetMember.name}.`, 'emerald');
}

function selectSchedule(scheduleId) {
  state.selectedScheduleId = scheduleId;
  renderApp();
}

// ============================================================================
// AÇÕES DE ESCALA (SORTEIO INTELIGENTE, CHECK-IN, TROCA, WHATSAPP)
// ============================================================================

function updateAssignment(scheduleId, roleId, memberId) {
  const schedule = state.schedules.find(s => s.id === scheduleId);
  if (!schedule) return;

  const existingIdx = schedule.assignments.findIndex(a => a.roleId === roleId);
  if (!memberId) {
    if (existingIdx !== -1) schedule.assignments.splice(existingIdx, 1);
  } else {
    const member = getMemberById(memberId);
    const blocked = isMemberBlockedOnDate(member, schedule.date);
    if (blocked) {
      if (!confirm(`⚠️ ATENÇÃO (Voluts Bloqueio): ${member.name} informou que NÃO PODE servir nesta data (${schedule.date}).\nMotivo: "${blocked.reason}".\n\nDeseja escalar mesmo assim?`)) {
        renderApp();
        return;
      }
    }

    // Check if member is already assigned to another role in this same service
    const duplicate = schedule.assignments.find(a => a.memberId === memberId && a.roleId !== roleId);
    if (duplicate) {
      const dupRole = getRoleById(duplicate.roleId);
      if (!confirm(`${member.name} já está escalado(a) em "${dupRole.shortName}" neste mesmo culto. Deseja escalar em ambas as funções?`)) {
        renderApp();
        return;
      }
    }

    if (existingIdx !== -1) {
      schedule.assignments[existingIdx].memberId = memberId;
      schedule.assignments[existingIdx].status = 'pending';
      delete schedule.assignments[existingIdx].swapNote;
    } else {
      schedule.assignments.push({ roleId, memberId, status: 'pending' });
    }
  }

  saveData();
  renderApp();
  showToast('Escala atualizada!', 'cyan');
}

function toggleAssignmentStatus(scheduleId, roleId, newStatus, customNote = '') {
  const schedule = state.schedules.find(s => s.id === scheduleId);
  if (!schedule) return;
  const assignment = schedule.assignments.find(a => a.roleId === roleId);
  if (!assignment) return;

  assignment.status = newStatus;
  if (customNote) {
    assignment.swapNote = customNote;
  } else if (newStatus === 'confirmed') {
    delete assignment.swapNote;
  }

  saveData();
  renderApp();

  if (newStatus === 'confirmed') {
    showToast('Presença confirmada na escala! Bom culto!', 'emerald');
  } else if (newStatus === 'swap_requested') {
    showToast('Solicitação de troca registrada para o Diretor.', 'amber');
  }
}

function promptSwapRequest(scheduleId, roleId) {
  const reason = prompt('Informe o motivo ou com quem deseja trocar esta escala:');
  if (reason === null) return;
  toggleAssignmentStatus(scheduleId, roleId, 'swap_requested', reason.trim() || 'Solicitou substituição');
}

function autoFillSchedule(scheduleId) {
  const schedule = state.schedules.find(s => s.id === scheduleId);
  if (!schedule) return;

  // Count how many times each member is already scheduled across all schedules to balance workload
  const workload = {};
  state.members.forEach(m => { workload[m.id] = 0; });
  state.schedules.forEach(s => {
    if (s.id !== scheduleId) {
      s.assignments.forEach(a => {
        if (workload[a.memberId] !== undefined) workload[a.memberId]++;
      });
    }
  });

  const usedInThisSchedule = new Set();
  const newAssignments = [];

  // Keep already confirmed assignments if user wants, or fill empty/all
  const existingMap = {};
  schedule.assignments.forEach(a => {
    if (a.memberId && a.status === 'confirmed') {
      existingMap[a.roleId] = a;
      usedInThisSchedule.add(a.memberId);
    }
  });

  state.roles.forEach(role => {
    if (existingMap[role.id]) {
      newAssignments.push(existingMap[role.id]);
      return;
    }

    // Find eligible active members who have this skill, aren't blocked/clashing on this date, and aren't used yet in this service
    let candidates = state.members.filter(
      m => m.active && m.skills.includes(role.id) && !isMemberBlockedOnDate(m, schedule.date) && !getMemberSchedulingConflict(m.id, schedule) && !usedInThisSchedule.has(m.id)
    );

    if (candidates.length === 0) {
      // Fallback: any active member with this skill who isn't blocked on this date
      candidates = state.members.filter(m => m.active && m.skills.includes(role.id) && !isMemberBlockedOnDate(m, schedule.date));
    }

    if (candidates.length > 0) {
      // Sort by lowest workload with slight shuffle for fairness
      candidates.sort((a, b) => (workload[a.id] - workload[b.id]) || (Math.random() - 0.5));
      const chosen = candidates[0];
      usedInThisSchedule.add(chosen.id);
      workload[chosen.id]++;
      newAssignments.push({
        roleId: role.id,
        memberId: chosen.id,
        status: 'pending'
      });
    }
  });

  schedule.assignments = newAssignments;
  saveData();
  renderApp();
  showToast('Escala gerada automaticamente com equilíbrio de funções!', 'amber');
}

function copyScheduleForWhatsApp(scheduleId) {
  const schedule = state.schedules.find(s => s.id === scheduleId);
  if (!schedule) return;
  const d = formatDateBR(schedule.date);
  const cfg = getSystemConfig();
  const appName = cfg.appName || 'AD MÍDIA HUB';
  const msgCfg = cfg.messages || DEFAULT_SYSTEM_CONFIG.messages;
  const headerText = (msgCfg.groupHeader || DEFAULT_SYSTEM_CONFIG.messages.groupHeader)
    .replace(/\{APP_NAME\}/g, appName);
  const footerText = (msgCfg.groupFooter || DEFAULT_SYSTEM_CONFIG.messages.groupFooter)
    .replace(/\{APP_NAME\}/g, appName);

  let lines = [
    headerText,
    `⛪ *${schedule.title}* (${schedule.category})`,
    `📅 *Data:* ${d.full}/${d.year}`,
    `⏰ *Chegada (Briefing):* ${schedule.callTime} | *Início:* ${schedule.startTime}`,
    `👕 *Dress Code:* ${schedule.dressCode || msgCfg.defaultDressCode || 'Padrão Mídia'}`,
    ``
  ];

  const categories = [...new Set(state.roles.map(r => r.category))];
  categories.forEach(cat => {
    lines.push(`*▸ ${cat.toUpperCase()}*`);
    const rolesInCat = state.roles.filter(r => r.category === cat);
    rolesInCat.forEach(role => {
      const assign = schedule.assignments.find(a => a.roleId === role.id);
      const member = assign ? getMemberById(assign.memberId) : null;
      const statusIcon = !assign ? '⚪' : assign.status === 'confirmed' ? '✅' : assign.status === 'swap_requested' ? '⚠️' : '⏳';
      lines.push(`${statusIcon} *${role.shortName}:* ${member ? member.name : '_Vaga aberta_'}`);
    });
    lines.push('');
  });

  if (schedule.notes) {
    lines.push(`📌 *Diretrizes da Direção:* ${schedule.notes}`);
    lines.push('');
  }

  lines.push(`📲 *Confirme sua presença no App:* ${getAppBaseUrl()}/`);
  lines.push(footerText);

  const text = lines.join('\n');
  navigator.clipboard.writeText(text).then(() => {
    showToast('Escala formatada copiada! Pronto para colar no grupo do WhatsApp.', 'emerald');
  }).catch(() => {
    prompt('Copie o texto abaixo para o WhatsApp:', text);
  });
}

// ============================================================================
// MODAIS: NOVO CULTO/ESCALA & NOVO MEMBRO
// ============================================================================

function applyScheduleTemplate(templateKey) {
  const titleInput = document.getElementById('sched-title');
  const catInput = document.getElementById('sched-category');
  const callInput = document.getElementById('sched-call');
  const startInput = document.getElementById('sched-start');
  const dressInput = document.getElementById('sched-dress');
  const notesInput = document.getElementById('sched-notes');

  const templates = {
    domingo: {
      title: 'Culto da Família & Celebração',
      category: 'Culto de Domingo',
      callTime: '17:15',
      startTime: '18:00',
      dressCode: 'All Black (Preto Total) + Crachá Mídia',
      notes: 'Chegada 45 min antes para testes de áudio, bateria de câmeras e transmissão ao vivo.',
      targetVolunteers: 15
    },
    terca: {
      title: 'Culto de Ensino & Doutrina',
      category: 'Doutrina (Terça)',
      callTime: '18:45',
      startTime: '19:30',
      dressCode: 'Camisa Mídia ou Social Escuro',
      notes: 'Atenção aos slides e passagens bíblicas na projeção e na transmissão online.',
      targetVolunteers: 8
    },
    quinta: {
      title: 'Culto de Vitória & Campanha',
      category: 'Campanha (Quinta)',
      callTime: '18:45',
      startTime: '19:30',
      dressCode: 'All Black (Preto Total) + Crachá Mídia',
      notes: 'Cobertura de oração e testemunhos. Foco nas câmeras dinâmicas e fotos.',
      targetVolunteers: 8
    },
    sabado: {
      title: 'Culto Conectados — Jovens UMAD',
      category: 'Culto de Jovens',
      callTime: '18:30',
      startTime: '19:30',
      dressCode: 'Camisa Mídia ou All Black Jovem',
      notes: 'Transmissão dinâmica, captação para Reels/Stories em tempo real e fotos no hall.',
      targetVolunteers: 12
    },
    santaceia: {
      title: 'Santa Ceia Geral do Senhor',
      category: 'Santa Ceia',
      callTime: '17:00',
      startTime: '18:00',
      dressCode: 'Traje Social Completo + Crachá Oficial',
      notes: 'Culto solene com alta audiência. Checagem prévia de gravação em 4K e redundância.',
      targetVolunteers: 15
    }
  };

  const tpl = templates[templateKey];
  if (!tpl) return;

  if (titleInput) titleInput.value = tpl.title;
  if (catInput) catInput.value = tpl.category;
  if (callInput) callInput.value = tpl.callTime;
  if (startInput) startInput.value = tpl.startTime;
  if (dressInput) dressInput.value = tpl.dressCode;
  if (notesInput) notesInput.value = tpl.notes;
  const targetInp = document.getElementById('sched-target-volunteers');
  if (targetInp) targetInp.value = tpl.targetVolunteers || 15;

  showToast(`⚡ Modelo "${tpl.title}" aplicado!`, 'emerald');
}

function sendIndividualWhatsAppReminder(schedId, roleId, memberId) {
  const sched = state.schedules.find(s => s.id === schedId);
  const role = state.roles.find(r => r.id === roleId);
  const member = getMemberById(memberId);

  if (!sched || !role || !member) {
    showToast('Dados da escala incompletos.', 'rose');
    return;
  }

  let phone = (member.phone || '').replace(/\D/g, '');
  if (!phone) {
    const input = prompt(`O voluntário ${member.name} não possui celular cadastrado. Digite o WhatsApp com DDD (Ex: 99981234567):`);
    if (!input) return;
    phone = input.replace(/\D/g, '');
    member.phone = phone;
    saveData();
  }

  if (phone.length === 10 || phone.length === 11) {
    phone = '55' + phone;
  }

  const d = formatDateBR(sched.date);
  const dateFormatted = d.full || sched.date;
  const cfg = getSystemConfig();
  const appName = cfg.appName || 'AD MÍDIA HUB';
  const msgCfg = cfg.messages || DEFAULT_SYSTEM_CONFIG.messages;
  const greetingText = (msgCfg.individualGreeting || DEFAULT_SYSTEM_CONFIG.messages.individualGreeting)
    .replace(/\{NOME\}/g, member.name.toUpperCase())
    .replace(/\{APP_NAME\}/g, appName);
  const headerText = (msgCfg.individualHeader || DEFAULT_SYSTEM_CONFIG.messages.individualHeader)
    .replace(/\{NOME\}/g, member.name.toUpperCase())
    .replace(/\{APP_NAME\}/g, appName);
  const footerText = (msgCfg.individualFooter || DEFAULT_SYSTEM_CONFIG.messages.individualFooter)
    .replace(/\{NOME\}/g, member.name.toUpperCase())
    .replace(/\{APP_NAME\}/g, appName);

  const msg =
    `${greetingText}\n\n` +
    `${headerText}\n` +
    `⛪ *Culto:* ${sched.title}\n` +
    `📅 *Data:* ${dateFormatted}\n` +
    `⏰ *Horário de Chegada (Call Time):* ${sched.callTime}\n` +
    `🎬 *Início do Culto / Live:* ${sched.startTime}\n` +
    `🎯 *Sua Função:* ${role.shortName} (${role.name})\n` +
    `📍 *Posto de Operação:* ${role.station}\n` +
    `👔 *Dress Code:* ${sched.dressCode || msgCfg.defaultDressCode || 'Preto Padrão'}\n\n` +
    `📲 *Confirme sua presença no App:* ${getAppBaseUrl()}/\n\n` +
    `${footerText}`;

  const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
  showToast(`Lembrete WhatsApp gerado para ${member.name}!`, 'emerald');
}

function openNewScheduleModal() {
  const modal = document.getElementById('modal-schedule');
  if (!modal) return;
  const today = new Date().toISOString().split('T')[0];
  const cfg = getSystemConfig();
  document.getElementById('sched-title').value = '';
  document.getElementById('sched-category').value = 'Culto de Domingo';
  document.getElementById('sched-date').value = today;
  document.getElementById('sched-call').value = '17:30';
  document.getElementById('sched-start').value = '18:00';
  document.getElementById('sched-dress').value = (cfg.messages && cfg.messages.defaultDressCode) || 'All Black (Preto Total) + Crachá';
  document.getElementById('sched-notes').value = '';
  const targetInp = document.getElementById('sched-target-volunteers');
  if (targetInp) targetInp.value = '15';
  modal.classList.remove('hidden');
}

function closeScheduleModal() {
  document.getElementById('modal-schedule')?.classList.add('hidden');
}

// ============================================================================
// MODAL: AJUSTE RÁPIDO DA ESCALA (ADICIONAR OU REMOVER VOLUNTÁRIOS)
// ============================================================================

function openAdjustScheduleModal(scheduleId = null) {
  const targetId = scheduleId || state.selectedScheduleId || state.schedules[0]?.id;
  if (!targetId) {
    showToast('Nenhum culto ou evento encontrado para ajustar.', 'rose');
    return;
  }
  const sched = state.schedules.find(s => s.id === targetId);
  if (!sched) {
    showToast('Culto não encontrado.', 'rose');
    return;
  }

  state.selectedScheduleId = targetId;
  const modal = document.getElementById('modal-adjust-schedule');
  if (!modal) return;

  renderAdjustScheduleModalContent(targetId);
  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

function closeAdjustScheduleModal() {
  const modal = document.getElementById('modal-adjust-schedule');
  if (modal) modal.classList.add('hidden');
}

function renderAdjustScheduleModalContent(scheduleId) {
  const container = document.getElementById('adjust-schedule-container');
  const titleEl = document.getElementById('adjust-schedule-title');
  const subtitleEl = document.getElementById('adjust-schedule-subtitle');
  const countEl = document.getElementById('adjust-schedule-count');
  if (!container) return;

  const sched = state.schedules.find(s => s.id === scheduleId);
  if (!sched) return;

  const d = formatDateBR(sched.date);
  const assignments = Array.isArray(sched.assignments) ? sched.assignments : [];
  const confirmedCount = assignments.filter(a => a.status === 'confirmed').length;
  const targetPositions = getScheduleTargetPositions(sched);

  if (titleEl) titleEl.textContent = `Ajustar Escala: ${sched.title}`;
  if (subtitleEl) subtitleEl.textContent = `${d.full} de ${d.year} • Início: ${sched.startTime} • Local: ${sched.location}`;
  if (countEl) countEl.textContent = `${assignments.length} de ${targetPositions} voluntários escalados (${confirmedCount} confirmados)`;

  // Member options
  const assignedMemberIds = new Set(assignments.map(a => a.memberId));
  const sortedMembers = [...state.members].sort((a, b) => a.name.localeCompare(b.name));

  // Occupied roles map
  const occupiedRoleIds = new Map();
  assignments.forEach(a => {
    occupiedRoleIds.set(a.roleId, a.memberId);
  });

  const percentFilled = targetPositions > 0 ? Math.min(100, Math.round((assignments.length / targetPositions) * 100)) : 100;

  container.innerHTML = `
    <!-- 0. CONTROLE DA QUANTIDADE DE VOLUNTÁRIOS NA ESCALA (META DE VAGAS) -->
    <div class="p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-amber-500/30 space-y-3.5 shadow">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2">
            <h4 class="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <i data-lucide="target" class="w-4 h-4 text-amber-400"></i>
              <span>Meta / Quantidade de Voluntários Neste Culto</span>
            </h4>
            <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40">
              Vagas Definidas
            </span>
          </div>
          <p class="text-[11px] text-slate-400 mt-1">
            Ajuste a quantidade exata de pessoas que você precisa nesta escala (ex: 4 para culto menor, 8 para semana ou 15 para domingo).
          </p>
        </div>

        <!-- Seletor / Stepper de Quantidade -->
        <div class="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-700 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onclick="updateScheduleTargetVolunteers('${sched.id}', ${Math.max(1, targetPositions - 1)})"
            title="Diminuir quantidade de vagas"
            class="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-sm flex items-center justify-center transition">
            -
          </button>
          <input
            type="number"
            min="1"
            max="50"
            value="${targetPositions}"
            onchange="updateScheduleTargetVolunteers('${sched.id}', this.value)"
            class="w-14 bg-transparent text-center font-display font-extrabold text-base text-amber-300 focus:outline-none" />
          <button
            type="button"
            onclick="updateScheduleTargetVolunteers('${sched.id}', ${targetPositions + 1})"
            title="Aumentar quantidade de vagas"
            class="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-sm flex items-center justify-center transition">
            +
          </button>
          <span class="text-xs font-bold text-slate-300 pr-2">vagas</span>
        </div>
      </div>

      <!-- Atalhos Rápidos de Quantidade -->
      <div class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-800/80">
        <span class="text-[10px] uppercase font-bold text-slate-400 mr-1">Atalhos rápidos:</span>
        <button
          type="button"
          onclick="updateScheduleTargetVolunteers('${sched.id}', 4)"
          class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${targetPositions === 4 ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}">
          4 Vagas (Mínimo)
        </button>
        <button
          type="button"
          onclick="updateScheduleTargetVolunteers('${sched.id}', 6)"
          class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${targetPositions === 6 ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}">
          6 Vagas (Básico)
        </button>
        <button
          type="button"
          onclick="updateScheduleTargetVolunteers('${sched.id}', 8)"
          class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${targetPositions === 8 ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}">
          8 Vagas (Culto Semanal)
        </button>
        <button
          type="button"
          onclick="updateScheduleTargetVolunteers('${sched.id}', 10)"
          class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${targetPositions === 10 ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}">
          10 Vagas (Intermediário)
        </button>
        <button
          type="button"
          onclick="updateScheduleTargetVolunteers('${sched.id}', 12)"
          class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${targetPositions === 12 ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}">
          12 Vagas (Padrão)
        </button>
        <button
          type="button"
          onclick="updateScheduleTargetVolunteers('${sched.id}', 15)"
          class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${targetPositions === 15 ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}">
          15 Vagas (Completo)
        </button>
        <button
          type="button"
          onclick="updateScheduleTargetVolunteers('${sched.id}', 18)"
          class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${targetPositions === 18 ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}">
          18 Vagas (Grande Evento)
        </button>
      </div>

      <!-- Barra de Progresso da Quantidade Escalada -->
      <div>
        <div class="flex items-center justify-between text-[11px] font-bold mb-1">
          <span class="text-slate-300">Preenchimento da Quantidade Desejada:</span>
          <span class="${assignments.length >= targetPositions ? 'text-emerald-300' : 'text-amber-300'} font-extrabold">
            ${assignments.length} de ${targetPositions} voluntários escalados (${percentFilled}%)
          </span>
        </div>
        <div class="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
          <div
            class="h-full rounded-full transition-all duration-300 ${assignments.length >= targetPositions ? 'bg-emerald-500' : 'bg-amber-500'}"
            style="width: ${percentFilled}%"></div>
        </div>
      </div>
    </div>

    <!-- 1. PAINEL DE ADICIONAR VOLUNTÁRIO -->
    <div class="p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-700/60 space-y-3.5 shadow">
      <div class="flex items-center justify-between">
        <h4 class="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
          <i data-lucide="user-plus" class="w-4 h-4 text-cyan-400"></i>
          <span>1. Adicionar Voluntário à Escala</span>
        </h4>
        <span class="text-[10px] text-slate-400 font-semibold">${state.members.length} membros no banco</span>
      </div>

      <form onsubmit="addVolunteerToScheduleSubmit(event, '${sched.id}')" class="space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <!-- Seletor de Voluntário -->
          <div>
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
              Selecione o Voluntário *
            </label>
            <select
              id="adjust-add-member"
              required
              class="w-full bg-slate-900/90 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none">
              <option value="">-- Selecione quem vai servir --</option>
              ${sortedMembers.map(m => {
                const isAssigned = assignedMemberIds.has(m.id);
                const assignedRole = isAssigned ? assignments.find(a => a.memberId === m.id) : null;
                const roleObj = assignedRole ? getRoleById(assignedRole.roleId) : null;
                const blk = isMemberBlockedOnDate(m, sched.date);
                const perf = getMemberRolePerformance(m);
                const bestTag = perf.bestRole ? ` [🏆 Melhor: ${perf.bestRole.roleName} ${perf.bestRole.avg.toFixed(1)}★]` : '';
                const tag = isAssigned
                  ? `[JÁ ESCALADO: ${roleObj?.shortName || 'Função'}]`
                  : blk
                  ? `[🚫 INDISPONÍVEL: ${blk.reason}]`
                  : `(Disponível)`;
                return `
                  <option value="${m.id}">
                    ${escapeHTML(m.name)} • ${escapeHTML(m.congregation || 'Sede')}${bestTag} ${tag}
                  </option>
                `;
              }).join('')}
            </select>
          </div>

          <!-- Seletor de Função -->
          <div>
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
              Função / Posição *
            </label>
            <select
              id="adjust-add-role"
              required
              class="w-full bg-slate-900/90 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none">
              <option value="">-- Escolha a função --</option>
              <optgroup label="Estações Oficiais da Mídia">
                ${state.roles.map(r => {
                  const occupiedMemberId = occupiedRoleIds.get(r.id);
                  const occupiedMember = occupiedMemberId ? getMemberById(occupiedMemberId) : null;
                  const tag = occupiedMember
                    ? `(Ocupada por ${occupiedMember.name})`
                    : `[✓ VAGA ABERTA]`;
                  return `
                    <option value="${r.id}">
                      ${escapeHTML(r.shortName)} • ${escapeHTML(r.category)} ${tag}
                    </option>
                  `;
                }).join('')}
              </optgroup>
              <optgroup label="★ Vagas Extras / Adicionais">
                <option value="extra_apoio">★ Vaga Extra: Apoio Geral de Mídia</option>
                <option value="extra_camera">★ Vaga Extra: Cinegrafista Adicional</option>
                <option value="extra_foto">★ Vaga Extra: Fotógrafo Adicional</option>
                <option value="extra_social">★ Vaga Extra: Social Media Adicional</option>
                <option value="extra_intercom">★ Vaga Extra: Operador de Intercom</option>
              </optgroup>
            </select>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <div class="flex items-center gap-2 w-full sm:w-auto">
            <label class="text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0">Status:</label>
            <select
              id="adjust-add-status"
              class="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none">
              <option value="confirmed" selected>✓ Já Confirmado (Presente)</option>
              <option value="pending">⏳ Pendente de Confirmação</option>
            </select>
          </div>

          <button
            type="submit"
            class="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition shrink-0">
            <i data-lucide="plus-circle" class="w-4 h-4"></i>
            <span>Adicionar à Escala</span>
          </button>
        </div>
      </form>
    </div>

    <!-- 2. LISTA DE VOLUNTÁRIOS ATUALMENTE ESCALADOS -->
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 px-1">
        <h4 class="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
          <i data-lucide="users" class="w-4 h-4 text-amber-400"></i>
          <span>2. Voluntários Escalados Neste Culto (${assignments.length})</span>
        </h4>

        ${assignments.length > 0 ? `
          <button
            type="button"
            onclick="clearAllVolunteersFromSchedule('${sched.id}')"
            class="text-[11px] text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1 hover:underline transition">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            <span>Limpar Todos os Voluntários</span>
          </button>
        ` : ''}
      </div>

      ${assignments.length === 0 ? `
        <div class="p-8 text-center rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
          <div class="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-300">
            <i data-lucide="users" class="w-6 h-6"></i>
          </div>
          <div>
            <h5 class="text-sm font-bold text-white">Nenhum voluntário escalado ainda</h5>
            <p class="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Utilize o formulário acima para adicionar voluntários, ou clique abaixo para auto-escalar a equipe com base nas habilidades.
            </p>
          </div>
          <button
            type="button"
            onclick="autoFillSchedule('${sched.id}'); renderAdjustScheduleModalContent('${sched.id}');"
            class="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold inline-flex items-center gap-2 transition">
            <i data-lucide="wand-2" class="w-4 h-4"></i>
            <span>Auto-Escalar Equipe Agora</span>
          </button>
        </div>
      ` : `
        <div class="space-y-2 max-h-96 overflow-y-auto pr-1">
          ${assignments.map(a => {
            const member = getMemberById(a.memberId);
            const role = getRoleById(a.roleId);
            const isConfirmed = a.status === 'confirmed';

            return `
              <div class="p-3 sm:p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition">
                <!-- Info do Membro -->
                <div class="flex items-center gap-3 min-w-0">
                  ${member ? renderMemberAvatar(member, 'w-10 h-10 rounded-xl text-xs', false) : `
                    <div class="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400">
                      <i data-lucide="user" class="w-5 h-5"></i>
                    </div>
                  `}
                  <div class="min-w-0">
                    <h5 class="text-xs sm:text-sm font-bold text-white truncate">
                      ${escapeHTML(member?.name || 'Voluntário não encontrado')}
                    </h5>
                    <p class="text-[11px] text-slate-400 flex items-center gap-1.5 flex-wrap">
                      <span class="text-cyan-300 font-medium">${escapeHTML(member?.congregation || 'Sede')}</span>
                      <span>•</span>
                      <span class="text-slate-400">${escapeHTML(member?.roleType === 'leader' ? 'Líder' : member?.roleType === 'director' ? 'Diretor' : 'Voluntário')}</span>
                      ${member?.phone ? `
                        <span>•</span>
                        <span class="font-mono text-[10px] text-slate-400">${escapeHTML(member.phone)}</span>
                      ` : ''}
                    </p>
                  </div>
                </div>

                <!-- Função e Ações de Ajuste / Remoção -->
                <div class="flex items-center gap-2 shrink-0 justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800/80">
                  <!-- Seletor de Troca Rápida de Função -->
                  <select
                    onchange="changeVolunteerRoleInSchedule('${sched.id}', '${a.roleId}', this.value)"
                    title="Trocar a função deste voluntário na escala"
                    class="bg-slate-950 border border-slate-700 focus:border-cyan-400 rounded-xl px-2.5 py-1.5 text-[11px] text-white font-semibold focus:outline-none max-w-[150px]">
                    ${state.roles.map(r => `
                      <option value="${r.id}" ${r.id === a.roleId ? 'selected' : ''}>
                        ${escapeHTML(r.shortName)}
                      </option>
                    `).join('')}
                  </select>

                  <!-- Toggle Confirmado / Pendente -->
                  <button
                    type="button"
                    onclick="toggleAssignmentStatus('${sched.id}', '${a.roleId}', '${isConfirmed ? 'pending' : 'confirmed'}'); renderAdjustScheduleModalContent('${sched.id}');"
                    title="${isConfirmed ? 'Confirmado (Clique para alterar para Pendente)' : 'Pendente (Clique para confirmar)'}"
                    class="p-2 rounded-xl border text-xs font-bold transition ${
                      isConfirmed
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                        : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                    }">
                    <i data-lucide="${isConfirmed ? 'check' : 'clock'}" class="w-3.5 h-3.5"></i>
                  </button>

                  <!-- BOTÃO REMOVER VOLUNTÁRIO DA ESCALA -->
                  <button
                    type="button"
                    onclick="removeVolunteerAssignment('${sched.id}', '${a.roleId}')"
                    title="Remover ${escapeHTML(member?.name || 'voluntário')} desta escala"
                    class="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-extrabold flex items-center gap-1.5 active:scale-95 transition">
                    <i data-lucide="user-minus" class="w-3.5 h-3.5"></i>
                    <span>Remover</span>
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
}

function addVolunteerToScheduleSubmit(event, scheduleId) {
  if (event) event.preventDefault();
  const schedule = state.schedules.find(s => s.id === scheduleId);
  if (!schedule) return;

  const memberSelect = document.getElementById('adjust-add-member');
  const roleSelect = document.getElementById('adjust-add-role');
  const statusSelect = document.getElementById('adjust-add-status');

  const memberId = memberSelect?.value;
  const roleId = roleSelect?.value;
  const status = statusSelect?.value || 'confirmed';

  if (!memberId) {
    showToast('Por favor, selecione um voluntário.', 'rose');
    return;
  }
  if (!roleId) {
    showToast('Por favor, selecione a função na escala.', 'rose');
    return;
  }

  const member = getMemberById(memberId);
  const role = getRoleById(roleId);

  // Check if someone is already in this role
  const existingAssign = schedule.assignments.find(a => a.roleId === roleId);
  if (existingAssign && existingAssign.memberId !== memberId) {
    const prevMember = getMemberById(existingAssign.memberId);
    if (!confirm(`A função "${role.shortName}" já está ocupada por ${prevMember ? prevMember.name : 'outro voluntário'}.\nDeseja substituir por ${member.name}?`)) {
      return;
    }
    existingAssign.memberId = memberId;
    existingAssign.status = status;
  } else if (existingAssign && existingAssign.memberId === memberId) {
    existingAssign.status = status;
  } else {
    // Check if member is already assigned in another role
    const dup = schedule.assignments.find(a => a.memberId === memberId);
    if (dup) {
      const dupRole = getRoleById(dup.roleId);
      if (!confirm(`${member.name} já está escalado(a) em "${dupRole.shortName}".\n\nDeseja escalar também na função "${role.shortName}"?`)) {
        return;
      }
    }
    schedule.assignments.push({
      roleId,
      memberId,
      status
    });
  }

  saveData();
  renderApp();
  renderAdjustScheduleModalContent(scheduleId);
  showToast(`${member.name} adicionado(a) à escala na função ${role.shortName}!`, 'emerald');
}

function removeVolunteerAssignment(scheduleId, roleId) {
  const schedule = state.schedules.find(s => s.id === scheduleId);
  if (!schedule) return;

  const idx = schedule.assignments.findIndex(a => a.roleId === roleId);
  if (idx !== -1) {
    const member = getMemberById(schedule.assignments[idx].memberId);
    const role = getRoleById(roleId);
    schedule.assignments.splice(idx, 1);
    saveData();
    renderApp();
    renderAdjustScheduleModalContent(scheduleId);
    showToast(`${member ? member.name : 'Voluntário'} removido(a) da escala com sucesso!`, 'amber');
  }
}

function changeVolunteerRoleInSchedule(scheduleId, oldRoleId, newRoleId) {
  if (oldRoleId === newRoleId) return;
  const schedule = state.schedules.find(s => s.id === scheduleId);
  if (!schedule) return;

  const currentAssign = schedule.assignments.find(a => a.roleId === oldRoleId);
  if (!currentAssign) return;

  const targetOccupied = schedule.assignments.find(a => a.roleId === newRoleId);
  if (targetOccupied) {
    const targetMember = getMemberById(targetOccupied.memberId);
    const newRole = getRoleById(newRoleId);
    if (!confirm(`A função "${newRole.shortName}" já está ocupada por ${targetMember ? targetMember.name : 'outro voluntário'}.\nDeseja inverter as funções entre eles?`)) {
      renderAdjustScheduleModalContent(scheduleId);
      return;
    }
    targetOccupied.roleId = oldRoleId;
    currentAssign.roleId = newRoleId;
  } else {
    currentAssign.roleId = newRoleId;
  }

  saveData();
  renderApp();
  renderAdjustScheduleModalContent(scheduleId);
  showToast('Função do voluntário na escala atualizada!', 'cyan');
}

function clearAllVolunteersFromSchedule(scheduleId) {
  const schedule = state.schedules.find(s => s.id === scheduleId);
  if (!schedule) return;

  if (schedule.assignments.length === 0) {
    showToast('A escala já está sem nenhum voluntário.', 'cyan');
    return;
  }

  if (!confirm(`Tem certeza que deseja remover TODOS os ${schedule.assignments.length} voluntários desta escala?\n\nTodas as vagas deste culto ficarão abertas.`)) {
    return;
  }

  schedule.assignments = [];
  saveData();
  renderApp();
  renderAdjustScheduleModalContent(scheduleId);
  showToast('Todos os voluntários foram removidos da escala!', 'amber');
}

function handleSaveSchedule(e) {
  e.preventDefault();
  const title = document.getElementById('sched-title').value.trim();
  const category = document.getElementById('sched-category').value;
  const date = document.getElementById('sched-date').value;
  const callTime = document.getElementById('sched-call').value;
  const startTime = document.getElementById('sched-start').value;
  const dressCode = document.getElementById('sched-dress').value.trim();
  const notes = document.getElementById('sched-notes').value.trim();
  const targetVolunteers = parseInt(document.getElementById('sched-target-volunteers')?.value, 10) || 15;
  const autoFill = document.getElementById('sched-autofill').checked;

  if (!title || !date) return;

  const newSchedule = {
    id: 's_' + Date.now(),
    title,
    category,
    date,
    callTime,
    startTime,
    targetVolunteers: targetVolunteers > 0 ? targetVolunteers : 15,
    location: 'Templo Sede — Assembleia de Deus',
    dressCode: dressCode || 'Padrão Mídia',
    notes,
    storyboard: JSON.parse(JSON.stringify(window.DEFAULT_STORYBOARD || [])),
    assignments: []
  };

  state.schedules.push(newSchedule);
  state.selectedScheduleId = newSchedule.id;

  if (autoFill) {
    autoFillSchedule(newSchedule.id);
  } else {
    saveData();
    renderApp();
  }

  closeScheduleModal();
  showToast(`Escala "${title}" criada com sucesso!`, 'emerald');
}

function getTodayIsoLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function isScheduleInHistory(sched) {
  if (!sched) return false;
  if (sched.archived === true) return true;
  if (sched.date && String(sched.date) < getTodayIsoLocal()) return true;
  return false;
}

function setScheduleListFilter(filterMode) {
  state.scheduleListFilter = filterMode === 'history' ? 'history' : 'active';
  const filtered = state.schedules.filter(s =>
    state.scheduleListFilter === 'history' ? isScheduleInHistory(s) : !isScheduleInHistory(s)
  );
  if (filtered.length > 0 && !filtered.some(s => s.id === state.selectedScheduleId)) {
    state.selectedScheduleId = filtered[0].id;
  }
  renderApp();
}

function toggleArchiveSchedule(scheduleId) {
  const sched = state.schedules.find(s => s.id === scheduleId);
  if (!sched) return;
  sched.archived = !Boolean(sched.archived);
  saveData();
  renderApp();
  showToast(
    sched.archived
      ? `📦 Escala "${sched.title}" movida para o Histórico (salva na nuvem)!`
      : `↩ Escala "${sched.title}" restaurada para Escalas Ativas!`,
    sched.archived ? 'amber' : 'emerald'
  );
}

function deleteSchedule(scheduleId) {
  const sched = state.schedules.find(s => s.id === scheduleId);
  if (!sched) return;
  if (!confirm(`Deseja EXCLUIR DEFINITIVAMENTE a escala "${sched.title}"?\n(Dica: clique em Cancelar e use "Arquivar" se quiser guardar no Histórico)`)) return;
  state.schedules = state.schedules.filter(s => s.id !== scheduleId);
  state.selectedScheduleId = state.schedules[0]?.id || null;
  saveData();
  renderApp();
  showToast('Escala excluída definitivamente.', 'rose');
}

function openMemberModal(memberId = null) {
  const logged = getLoggedInUser();
  const canManage = isPrivilegedUser(logged);

  // Privacidade: voluntário comum só pode abrir o modal para editar seu próprio perfil (foto/telefone)
  if (!canManage && (!memberId || memberId !== logged?.id)) {
    showToast('Privacidade ativa: apenas o Diretor, Líder ou Desenvolvedor podem cadastrar ou editar outros membros.', 'rose');
    return;
  }

  const modal = document.getElementById('modal-member');
  if (!modal) return;

  const member = memberId ? getMemberById(memberId) : null;
  document.getElementById('member-id').value = member ? member.id : '';
  document.getElementById('member-modal-title').textContent = member ? 'Editar Membro & Foto de Perfil' : 'Cadastrar Membro da Mídia';
  document.getElementById('member-name').value = member ? member.name : '';
  const emailField = document.getElementById('member-email');
  if (emailField) {
    emailField.value = member?.email || '';
    emailField.disabled = !canManage;
  }
  const passField = document.getElementById('member-password');
  if (passField) {
    passField.value = member?.password || 'midia123';
  }
  document.getElementById('member-title').value = member ? member.title : '';
  document.getElementById('member-phone').value = member ? member.phone : '';
  document.getElementById('member-availability').value = member ? member.availability : 'Todos os cultos';
  const congField = document.getElementById('member-congregation');
  if (congField) congField.value = member ? (member.congregation || '') : '';
  const birthField = document.getElementById('member-birthdate');
  if (birthField) birthField.value = member ? (member.birthDate || '') : '';
  const cardField = document.getElementById('member-cardnumber');
  if (cardField) cardField.value = member ? (member.memberCardNumber || '') : '';
  const roleTypeSelect = document.getElementById('member-roletype');
  if (roleTypeSelect) {
    roleTypeSelect.value = member ? member.roleType : 'member';
    roleTypeSelect.disabled = !canManage;
  }
  const starSelect = document.getElementById('member-starrating');
  if (starSelect) {
    starSelect.value = typeof member?.starRating === 'number' ? String(member.starRating) : '0';
    starSelect.disabled = !canManage;
  }
  const isAutoPrivileged = member?.roleType === 'developer' || member?.roleType === 'director' || member?.roleType === 'leader';
  const canGrantAtt = logged?.roleType === 'developer' || logged?.roleType === 'director';
  const attCheckbox = document.getElementById('member-canmarkattendance');
  if (attCheckbox) {
    attCheckbox.checked = Boolean(member?.canMarkAttendance || isAutoPrivileged);
    attCheckbox.disabled = !canGrantAtt || isAutoPrivileged;
  }
  document.getElementById('member-photo-data').value = member?.photoUrl || '';
  updateModalPhotoPreview(member?.photoUrl || '', member?.name || 'AD');

  // Render skill checkboxes
  const skillsContainer = document.getElementById('member-skills-grid');
  skillsContainer.innerHTML = state.roles.map(role => {
    const checked = member ? member.skills.includes(role.id) : false;
    return `
      <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-700/70 bg-slate-900/60 hover:border-cyan-500/40 cursor-pointer transition text-xs">
        <input type="checkbox" name="member-skill" value="${role.id}" ${checked ? 'checked' : ''} class="rounded border-slate-600 text-cyan-500 focus:ring-cyan-500 bg-slate-800">
        <span class="text-slate-200 font-medium">${escapeHTML(role.shortName)}</span>
      </label>
    `;
  }).join('');

  modal.classList.remove('hidden');
}

function closeMemberModal() {
  document.getElementById('modal-member')?.classList.add('hidden');
}

function openRoleModal(roleId = null) {
  const modal = document.getElementById('modal-role');
  if (!modal) return;

  const role = roleId ? state.roles.find(r => r.id === roleId) : null;
  document.getElementById('role-id').value = role ? role.id : '';
  document.getElementById('role-modal-title').textContent = role ? 'Editar Função da Mídia' : 'Criar Nova Função na Mídia';
  document.getElementById('role-name').value = role ? role.name : '';
  document.getElementById('role-shortname').value = role ? role.shortName : '';
  document.getElementById('role-category').value = role ? role.category : 'Digital & Pós-Produção';
  document.getElementById('role-station').value = role ? role.station : '';
  const iconSelect = document.getElementById('role-icon');
  const resolvedIcon = role ? (role.icon || inferRoleIcon(role)) : 'sparkles';
  iconSelect.value = resolvedIcon;
  if (iconSelect.value !== resolvedIcon) {
    iconSelect.value = 'sparkles';
  }
  document.getElementById('role-color').value = role ? (role.color || 'cyan') : 'fuchsia';
  document.getElementById('role-desc').value = role ? role.description : '';

  modal.classList.remove('hidden');
}

function closeRoleModal() {
  document.getElementById('modal-role')?.classList.add('hidden');
}

function handleSaveRole(e) {
  e.preventDefault();
  const id = document.getElementById('role-id').value;
  const name = document.getElementById('role-name').value.trim();
  const shortName = document.getElementById('role-shortname').value.trim() || name;
  const category = document.getElementById('role-category').value.trim() || 'Digital & Pós-Produção';
  const station = document.getElementById('role-station').value.trim() || 'Templo Sede';
  const icon = document.getElementById('role-icon').value || 'sparkles';
  const color = document.getElementById('role-color').value || 'cyan';
  const description = document.getElementById('role-desc').value.trim() || 'Função operacional da equipe de mídia.';

  if (!name) return;

  const badgeClass = ROLE_COLOR_THEMES[color] || ROLE_COLOR_THEMES.cyan;

  if (id) {
    const existing = state.roles.find(r => r.id === id);
    if (existing) {
      existing.name = name;
      existing.shortName = shortName;
      existing.category = category;
      existing.station = station;
      existing.icon = icon;
      existing.color = color;
      existing.badgeClass = badgeClass;
      existing.description = description;
    }
    showToast(`Função "${shortName}" atualizada!`, 'cyan');
  } else {
    const newRoleId = 'role_' + Date.now();
    state.roles.push({
      id: newRoleId,
      name,
      shortName,
      category,
      icon,
      color,
      badgeClass,
      station,
      description
    });
    showToast(`Nova função "${shortName}" adicionada ao sistema!`, 'emerald');
  }

  saveData();
  closeRoleModal();
  renderApp();
}

function deleteRole(roleId) {
  const role = state.roles.find(r => r.id === roleId);
  if (!role) return;
  if (!confirm(`Deseja remover a função "${role.name}" das escalas?`)) return;

  state.roles = state.roles.filter(r => r.id !== roleId);
  state.members.forEach(m => {
    m.skills = m.skills.filter(s => s !== roleId);
  });
  state.schedules.forEach(s => {
    s.assignments = s.assignments.filter(a => a.roleId !== roleId);
  });

  saveData();
  renderApp();
  showToast(`Função "${role.shortName}" removida.`, 'rose');
}

function handleSaveMember(e) {
  e.preventDefault();
  const logged = getLoggedInUser();
  const canManage = isPrivilegedUser(logged);

  const id = document.getElementById('member-id').value;
  if (!canManage && id !== logged?.id) {
    showToast('Sem permissão para alterar outros usuários.', 'rose');
    return;
  }

  const name = document.getElementById('member-name').value.trim();
  const emailInput = (document.getElementById('member-email')?.value || '').trim().toLowerCase();
  const passwordInput = (document.getElementById('member-password')?.value || '').trim() || 'midia123';
  const title = document.getElementById('member-title').value.trim();
  const phone = document.getElementById('member-phone').value.trim();
  const availability = document.getElementById('member-availability').value.trim();
  const congregation = (document.getElementById('member-congregation')?.value || '').trim();
  const birthDate = (document.getElementById('member-birthdate')?.value || '').trim();
  const memberCardNumber = (document.getElementById('member-cardnumber')?.value || '').trim();
  const roleType = document.getElementById('member-roletype').value;
  const starRatingInput = Number(document.getElementById('member-starrating')?.value || 0);
  const canMarkInput = Boolean(document.getElementById('member-canmarkattendance')?.checked);
  const canGrantAtt = logged?.roleType === 'developer' || logged?.roleType === 'director';
  const photoUrl = document.getElementById('member-photo-data').value || '';

  const skillNodes = document.querySelectorAll('input[name="member-skill"]:checked');
  const skills = Array.from(skillNodes).map(n => n.value);

  if (!name) return;
  if (skills.length === 0) {
    alert('Selecione pelo menos uma função que este voluntário exerce na mídia.');
    return;
  }

  const normalizedEmail = emailInput || `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}@gmail.com`;

  if (id) {
    const existing = getMemberById(id);
    if (existing) {
      existing.name = name;
      if (canManage) existing.email = normalizedEmail;
      existing.password = passwordInput;
      existing.title = title || 'Voluntário AD Mídia';
      existing.phone = phone;
      existing.availability = availability || 'Domingos';
      existing.congregation = congregation || existing.congregation || 'Sede';
      existing.birthDate = birthDate;
      existing.memberCardNumber = memberCardNumber;
      if (canManage) {
        existing.roleType = roleType;
        existing.starRating = Math.max(0, Math.min(10, starRatingInput));
        if (existing.starRating > 0 && !existing.validatedBy) {
          existing.validatedBy = logged?.name || 'Direção';
        }
      }
      if (canGrantAtt || roleType === 'leader') {
        existing.canMarkAttendance = existing.roleType === 'developer' || existing.roleType === 'director' || existing.roleType === 'leader' || canMarkInput;
      }
      existing.skills = skills;
      existing.photoUrl = photoUrl;
      existing.createdAt = existing.createdAt || new Date().toISOString();
    }
    showToast(`Dados salvos e sincronizados na nuvem!`, 'cyan');
  } else {
    const finalRoleType = canManage ? roleType : 'member';
    const newMember = {
      id: 'm_' + Date.now(),
      createdAt: new Date().toISOString(),
      name,
      email: normalizedEmail,
      password: passwordInput,
      roleType: finalRoleType,
      canMarkAttendance: finalRoleType === 'developer' || finalRoleType === 'director' || finalRoleType === 'leader' || (canGrantAtt && canMarkInput),
      title: title || 'Voluntário AD Mídia',
      phone: phone || '',
      skills,
      availability: availability || 'Todos os cultos',
      congregation: congregation || 'Sede',
      birthDate: birthDate || '',
      memberCardNumber: memberCardNumber || '',
      avatarColor: AVATAR_GRADIENTS[state.members.length % AVATAR_GRADIENTS.length],
      photoUrl,
      historyParticipations: 0,
      bonusXp: 0,
      starRating: canManage ? Math.max(0, Math.min(10, starRatingInput)) : 0,
      validatedBy: canManage && starRatingInput > 0 ? (logged?.name || 'Direção') : '',
      active: true
    };
    state.members.push(newMember);
    showToast(`${name} (${normalizedEmail}) cadastrado(a) no banco em nuvem!`, 'emerald');
  }

  saveData();
  closeMemberModal();
  renderApp();
}

function executeMemberDeletion(memberId, authorizedByLabel = '') {
  const member = getMemberById(memberId);
  if (!member) return;
  state.members = state.members.filter(m => m.id !== memberId);
  state.schedules.forEach(s => {
    s.assignments = (s.assignments || []).filter(a => a.memberId !== memberId);
  });
  if (state.memberExpandedIds && state.memberExpandedIds[memberId]) {
    delete state.memberExpandedIds[memberId];
  }
  if (state.activeMemberId === memberId) {
    state.activeMemberId = state.members[0]?.id || 'm1';
  }
  saveData();
  renderApp();
  showToast(
    authorizedByLabel
      ? `${member.name} removido da equipe (autorizado por ${authorizedByLabel}).`
      : `${member.name} removido da equipe.`,
    'rose'
  );
}

function closeDeleteMemberConfirmModal() {
  const modal = document.getElementById('modal-confirm-delete-member');
  if (modal) modal.classList.add('hidden');
  const pwd = document.getElementById('delete-member-auth-password');
  if (pwd) pwd.value = '';
  const err = document.getElementById('delete-member-auth-error');
  if (err) {
    err.textContent = '';
    err.classList.add('hidden');
  }
}

function openDeleteMemberConfirmModal(member) {
  const modal = document.getElementById('modal-confirm-delete-member');
  if (!modal || !member) return;
  const idEl = document.getElementById('delete-member-target-id');
  const nameEl = document.getElementById('delete-member-target-name');
  const pwdEl = document.getElementById('delete-member-auth-password');
  const errEl = document.getElementById('delete-member-auth-error');
  if (idEl) idEl.value = member.id;
  if (nameEl) nameEl.textContent = member.name;
  if (pwdEl) pwdEl.value = '';
  if (errEl) {
    errEl.textContent = '';
    errEl.classList.add('hidden');
  }
  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
  if (pwdEl) setTimeout(() => pwdEl.focus(), 30);
}

function verifyDirectorOrLeaderPassword(inputPassword) {
  const cleanPwd = String(inputPassword || '').trim();
  if (!cleanPwd) return null;
  return state.members.find(m =>
    (m.roleType === 'director' || m.roleType === 'leader') &&
    String(m.password || '').trim() === cleanPwd
  ) || null;
}

function handleConfirmDeleteMember(e) {
  e.preventDefault();
  const logged = getLoggedInUser();
  const memberId = document.getElementById('delete-member-target-id')?.value;
  const pwd = document.getElementById('delete-member-auth-password')?.value || '';
  const errEl = document.getElementById('delete-member-auth-error');

  if (!memberId) return;

  if (isDeveloperUser(logged)) {
    closeDeleteMemberConfirmModal();
    executeMemberDeletion(memberId, 'Desenvolvedor');
    return;
  }

  const authorizer = verifyDirectorOrLeaderPassword(pwd);
  if (!authorizer) {
    const msg = 'Senha incorreta. Informe a senha de um Diretor ou Líder para confirmar a exclusão.';
    if (errEl) {
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
    }
    showToast(msg, 'rose');
    return;
  }

  closeDeleteMemberConfirmModal();
  executeMemberDeletion(memberId, authorizer.name);
}

function deleteMember(memberId) {
  const logged = getLoggedInUser();
  const member = getMemberById(memberId);
  if (!member) return;

  // Desenvolvedor (Fernando Santana) tem permissão total direta, sem pedir senha
  if (isDeveloperUser(logged)) {
    if (!confirm(`Remover ${member.name} da equipe de mídia?`)) return;
    executeMemberDeletion(memberId);
    return;
  }

  if (!isPrivilegedUser(logged)) {
    showToast('Apenas o Desenvolvedor, Diretor ou Líder podem remover voluntários.', 'rose');
    return;
  }

  if (member.roleType === 'developer') {
    showToast('Não é permitido remover a conta do Desenvolvedor.', 'rose');
    return;
  }

  // Diretor ou Líder: exigir confirmação com senha de Diretor ou Líder
  openDeleteMemberConfirmModal(member);
}

function sendMemberAccessViaWhatsApp(memberId) {
  const member = getMemberById(memberId);
  if (!member) return;

  const appUrl = getAppBaseUrl();
  const callName = member.nickname || member.name.split(' ')[0];
  const roleNames = (member.skills || []).map(sId => getRoleById(sId).shortName).join(', ');
  const pass = member.password || 'midia123';

  const msgLines = [
    `🔥 *ACESSO OFICIAL — AD MÍDIA HUB* 🔥`,
    `Olá, *${callName}* (${member.name})! A paz do Senhor!`,
    ``,
    `Seu cadastro na plataforma oficial de Escalas & QR Code da Mídia já está liberado:`,
    `🌐 *Link do App:* ${appUrl}`,
    ``,
    `🔑 *SEUS DADOS DE ACESSO:*`,
    `• *Login (Gmail):* ${member.email}`,
    `• *Sua Senha:* ${pass}`,
    `• *Código do seu QR Code:* ${member.qrToken}`,
    `• *Funções vinculadas:* ${roleNames || 'Mídia'}`,
    ``,
    `✅ *O que fazer ao entrar:*`,
    `1. Acesse o link acima e entre com seu Gmail e senha.`,
    `2. Em *"Meu Perfil"*, você pode colocar sua foto e alterar sua senha se desejar.`,
    `3. Na chegada ao culto, apresente seu *QR Code Individual* para marcar sua frequência e liberar seu nome na lista da cantina!`
  ];

  const text = msgLines.join('\n');
  const rawDigits = String(member.phone || '').replace(/\D/g, '');

  if (rawDigits.length >= 10) {
    const fullPhone = rawDigits.startsWith('55') ? rawDigits : `55${rawDigits}`;
    const waUrl = `https://wa.me/${fullPhone}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank');
    showToast(`Abrindo WhatsApp de ${callName} com o acesso pronto!`, 'emerald');
  } else {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`Mensagem de acesso de ${callName} copiada! Cole no WhatsApp dele(a).`, 'amber');
    }).catch(() => {
      prompt(`Copie os dados de acesso de ${member.name}:`, text);
    });
  }
}

function copyAllMembersAccessForGroup() {
  const appUrl = getAppBaseUrl();
  const lines = [
    `🔥 *SISTEMA OFICIAL DE ESCALAS — AD MÍDIA HUB* 🔥`,
    `Olá, equipe! Nosso sistema de escalas, storyboard e check-in por QR Code já está no ar!`,
    ``,
    `🌐 *Link de Acesso:*`,
    `${appUrl}`,
    ``,
    `🔑 *SENHA INICIAL DOS VOLUNTÁRIOS:* *midia123*`,
    `_(Ao entrar, clique em "Meu Perfil" para colocar sua foto e trocar para uma senha pessoal)_`,
    ``,
    `📧 *LOGIN (GMAIL) DE CADA VOLUNTÁRIO:*`
  ];

  state.members
    .filter(m => m.roleType === 'member')
    .forEach(m => {
      const label = m.nickname ? `${m.nickname} (${m.name.split(' ')[0]})` : m.name;
      lines.push(`• *${label}:* ${m.email}`);
    });

  lines.push(``);
  lines.push(`✅ Apresente seu *QR Code* na chegada ao culto para registrar presença e entrar na lista da cantina!`);

  const fullText = lines.join('\n');
  navigator.clipboard.writeText(fullText).then(() => {
    showToast('Lista de acessos de todos os voluntários copiada para colar no grupo do WhatsApp!', 'emerald');
  }).catch(() => {
    prompt('Copie a lista abaixo para o grupo do WhatsApp:', fullText);
  });
}

// ============================================================================
// RENDERIZAÇÃO DE COMPONENTES
// ============================================================================

function renderHeader() {
  const loggedUser = getLoggedInUser();
  const logged = loggedUser;
  const activeMember = getMemberById(state.activeMemberId) || loggedUser || state.members[0];
  const effectiveUser = getEffectiveUser();

  const canManage = isPrivilegedUser(loggedUser) || isPrivilegedUser(effectiveUser);
  const canMark = canMarkAttendanceUser(effectiveUser);
  const isDirector = canManage && (state.mode === 'director' || effectiveUser?.roleType === 'leader');
  const isDev = isDeveloperUser(loggedUser);
  const cfg = getSystemConfig();

  // Calculate global stats
  const totalMembers = state.members.length;
  const totalSchedules = state.schedules.length;
  const swapAlerts = state.schedules.reduce((acc, s) => acc + s.assignments.filter(a => a.status === 'swap_requested').length, 0);

  const cloudBadge = !cfg.showCloudBadge ? '' : (
    state.cloudSyncStatus === 'synced'
      ? `<button type="button" onclick="syncFromCloud()" title="Nuvem conectada e sincronizada. Clique para sincronizar agora" class="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition cursor-pointer active:scale-95"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>Nuvem Sincronizada 🔄</button>`
      : state.cloudSyncStatus === 'syncing'
      ? `<span class="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 animate-pulse">Sincronizando Nuvem...</span>`
      : `<button type="button" onclick="syncFromCloud()" title="Clique para sincronizar com a nuvem agora" class="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition cursor-pointer active:scale-95">Sincronizar Nuvem 🔄</button>`
  );

  const brandLogoHtml = cfg.logoDataUrl
    ? `<img src="${escapeHTML(cfg.logoDataUrl)}" alt="${escapeHTML(cfg.appName)}" class="w-full h-full object-contain rounded-xl p-0.5" />`
    : `<i data-lucide="flame" class="w-6 h-6 text-amber-400"></i>`;

  const showInstallBtn = !isPwaInstalled();

  return `
    <header class="md:sticky md:top-0 z-30 border-b backdrop-blur-md shadow-md">
      <div class="app-screen-container py-3 sm:py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">
        
        <!-- Brand Identity -->
        <div class="flex items-center justify-between gap-2 min-w-0">
          <div class="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div class="relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shadow-sm overflow-visible shrink-0">
              ${brandLogoHtml}
              <span class="absolute -bottom-1 -right-1 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-emerald-400 border-2 border-[var(--bg-deep)]"></span>
            </div>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span class="font-display font-extrabold text-base sm:text-xl tracking-tight text-amber-500 dark:text-amber-400 truncate">
                  ${escapeHTML(cfg.appName || 'AD MÍDIA HUB')}
                </span>
                ${cfg.churchName ? `
                  <span class="hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full badge-theme-amber">
                    ${escapeHTML(cfg.churchName)}
                  </span>
                ` : ''}
                ${cloudBadge}
              </div>
              <p class="text-[11px] sm:text-xs text-slate-400 truncate">${escapeHTML(cfg.appSubtitle || 'Gestão de Escalas, Produção & Comunicação')}</p>
            </div>
          </div>

          <!-- Mobile Quick Actions -->
          <div class="flex items-center gap-1.5 lg:hidden shrink-0">
            ${showInstallBtn ? `
              <button
                type="button"
                onclick="triggerInstallPwa()"
                title="Instalar App direto no celular"
                class="no-btn-scale flex items-center gap-1 px-2.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 text-[11px] font-extrabold shadow-sm transition">
                <i data-lucide="download" class="w-3.5 h-3.5"></i>
                <span>Instalar</span>
              </button>
            ` : ''}
            <button
              type="button"
              onclick="toggleTheme()"
              title="${state.theme === 'dark' ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}"
              class="no-btn-scale p-2 rounded-xl border border-slate-700/80 hover:bg-slate-800/80 text-amber-400 transition">
              <i data-lucide="${state.theme === 'dark' ? 'sun' : 'moon'}" class="w-4 h-4"></i>
            </button>
            <button type="button" onclick="syncFromCloud(false)" title="Sincronizar com Banco em Nuvem" class="no-btn-scale p-2 rounded-xl border border-slate-700/80 text-slate-300 hover:bg-slate-800">
              <i data-lucide="refresh-cw" class="w-4 h-4"></i>
            </button>
          </div>
        </div>

        <!-- Mode Switcher & User Identity -->
        <div class="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 sm:gap-3">
          
          ${canManage ? `
            <!-- Role Selector Pill (Only visible to Developer / Director / Leader) -->
            <div class="grid grid-cols-2 sm:flex items-center p-1 rounded-2xl bg-slate-900/90 border border-slate-800 w-full sm:w-auto">
              <button
                onclick="setMode('director')"
                class="flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isDirector
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }">
                <i data-lucide="shield-check" class="w-4 h-4 shrink-0"></i>
                <span class="truncate">Liderança</span>
                ${swapAlerts > 0 ? `<span class="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-600 text-white">${swapAlerts}</span>` : ''}
              </button>

              <button
                onclick="setMode('team')"
                class="flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  !isDirector
                    ? 'bg-slate-800 text-slate-100 border border-slate-700 shadow-sm font-bold'
                    : 'text-slate-400 hover:text-white'
                }">
                <i data-lucide="user-check" class="w-4 h-4 shrink-0"></i>
                <span class="truncate">Equipe</span>
              </button>
            </div>
          ` : `
            <!-- Locked Privacy Badge for Regular Team Members -->
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-2xl badge-theme-cyan text-xs font-bold">
              <i data-lucide="lock" class="w-3.5 h-3.5"></i>
              <span>Acesso Individual Privado</span>
            </div>
          `}

          <!-- Logged User Box -->
          <div class="flex items-center gap-2 sm:gap-2.5 bg-slate-900/80 border border-slate-800/90 rounded-2xl px-2.5 sm:px-3 py-1.5 w-full sm:w-auto min-w-0">
            ${renderMemberAvatar(activeMember, 'w-8 h-8 rounded-xl text-[11px]', true)}
            <div class="text-left min-w-0 flex-1">
              <label class="block text-[10px] uppercase tracking-wider text-emerald-400 leading-none truncate">
                ${escapeHTML(activeMember?.email || 'Conta Gmail')}
              </label>
              ${canManage ? `
                <select
                  onchange="setActiveMember(this.value)"
                  class="bg-transparent text-xs font-semibold text-slate-100 focus:outline-none cursor-pointer pr-1 w-full max-w-[190px] sm:max-w-[220px] truncate">
                  ${state.members.map(m => `
                    <option value="${m.id}" class="bg-slate-900 text-slate-100" ${m.id === state.activeMemberId ? 'selected' : ''}>
                      ${escapeHTML(m.name)} (${getRoleTypeLabel(m.roleType)})
                    </option>
                  `).join('')}
                </select>
              ` : `
                <div class="text-xs font-bold text-white pr-1 truncate">
                  ${escapeHTML(activeMember?.name)}
                </div>
              `}
            </div>
            <button
              onclick="openMemberModal('${activeMember?.id || 'm1'}')"
              title="Editar Meu Perfil & Foto"
              class="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1 transition shrink-0">
              <i data-lucide="user-cog" class="w-3.5 h-3.5"></i>
              <span class="hidden sm:inline">Meu Perfil</span>
            </button>
            <button
              onclick="logoutGmail()"
              title="Sair da conta Gmail"
              class="p-1.5 rounded-lg bg-slate-800/90 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition shrink-0">
              <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
            </button>
          </div>

          ${showInstallBtn ? `
            <!-- Botão Instalar App (Desktop / Tablet) -->
            <button
              type="button"
              onclick="triggerInstallPwa()"
              title="Instalar aplicativo direto no dispositivo"
              class="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 text-xs font-bold shadow-sm transition">
              <i data-lucide="smartphone" class="w-3.5 h-3.5"></i>
              <span>Instalar App</span>
            </button>
          ` : ''}

          <!-- Theme Switcher (Desktop) -->
          <button
            onclick="toggleTheme()"
            title="${state.theme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}"
            class="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl border transition shadow-sm ${
              state.theme === 'dark'
                ? 'border-slate-800/90 bg-slate-900/80 text-amber-300 hover:border-amber-500/40'
                : 'border-slate-200 bg-slate-100/90 text-slate-700 hover:border-amber-500/50 hover:bg-slate-200/80'
            }">
            <i data-lucide="${state.theme === 'dark' ? 'sun' : 'moon'}" class="w-3.5 h-3.5 ${state.theme === 'dark' ? 'text-amber-400' : 'text-amber-600'}"></i>
            <span class="text-xs font-bold">${state.theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}</span>
          </button>

          <button
            onclick="syncFromCloud(false)"
            title="Atualizar dados da nuvem agora"
            class="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-800/90 bg-slate-900/60 text-xs text-slate-300 hover:text-white hover:border-slate-700 transition">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Sincronizar</span>
          </button>

          ${canManage ? `
            <button
              onclick="exportBackupJSON()"
              title="Exportar Backup JSON"
              class="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-800/90 bg-slate-900/60 text-xs text-slate-300 hover:text-emerald-300 hover:border-emerald-500/30 transition">
              <i data-lucide="download" class="w-3.5 h-3.5"></i>
              <span>Backup</span>
            </button>

            <button
              onclick="triggerImportBackup()"
              title="Importar Backup JSON"
              class="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-800/90 bg-slate-900/60 text-xs text-slate-300 hover:text-cyan-300 hover:border-cyan-500/30 transition">
              <i data-lucide="upload" class="w-3.5 h-3.5"></i>
              <span>Restaurar</span>
            </button>
          ` : ''}
        </div>
      </div>

      <!-- Navigation Bar Fluida & Sem Cortes (Computador e Celular) -->
      <div class="border-t border-slate-800/60 bg-slate-950/40">
        <div class="app-screen-container flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 py-1.5">
          <nav class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 min-w-0 flex-1 max-w-full">
            <button
              onclick="setActiveTab('dashboard')"
              class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition shrink-0 ${
                state.activeTab === 'dashboard'
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }">
              <i data-lucide="layout-dashboard" class="w-4 h-4"></i>
              <span>Dashboard</span>
            </button>

            <button
              onclick="setActiveTab('ranking')"
              class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition shrink-0 ${
                state.activeTab === 'ranking'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-amber-200 hover:bg-slate-900/50'
              }">
              <i data-lucide="trophy" class="w-4 h-4 text-amber-400"></i>
              <span>Destaques & Equipe</span>
            </button>

            <button
              onclick="setActiveTab('my_area')"
              class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition shrink-0 ${
                state.activeTab === 'my_area'
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }">
              <i data-lucide="smartphone" class="w-4 h-4"></i>
              <span>Meu Perfil & Credencial</span>
            </button>

            <button
              onclick="setActiveTab('schedules')"
              class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition shrink-0 ${
                state.activeTab === 'schedules'
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }">
              <i data-lucide="calendar-check-2" class="w-4 h-4"></i>
              <span>Escalas (${totalSchedules})</span>
            </button>

            ${canManage ? `
              <button
                onclick="setActiveTab('members')"
                class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition shrink-0 ${
                  state.activeTab === 'members'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }">
                <i data-lucide="users" class="w-4 h-4"></i>
                <span>Voluntários (${totalMembers})</span>
              </button>
            ` : ''}

            <button
              onclick="setActiveTab('roles')"
              class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition shrink-0 ${
                state.activeTab === 'roles'
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }">
              <i data-lucide="layers" class="w-4 h-4"></i>
              <span>Funções (${state.roles.length})</span>
            </button>

            <button
              onclick="setActiveTab('content_studio')"
              class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition shrink-0 ${
                state.activeTab === 'content_studio'
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }">
              <i data-lucide="clapperboard" class="w-4 h-4"></i>
              <span>Conteúdo & Storyboard</span>
            </button>

            <button
              onclick="setActiveTab('attendance')"
              class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition shrink-0 ${
                state.activeTab === 'attendance'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-emerald-200 hover:bg-slate-900/50'
              }">
              <i data-lucide="qr-code" class="w-4 h-4 text-emerald-400"></i>
              <span>Frequência & QR</span>
            </button>

            ${canManage ? `
              <button
                onclick="setActiveTab('reports')"
                class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition shrink-0 ${
                  state.activeTab === 'reports'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-amber-200 hover:bg-slate-900/50'
                }">
                <i data-lucide="file-spreadsheet" class="w-4 h-4 text-amber-400"></i>
                <span>Relatórios & Cantina</span>
              </button>
            ` : ''}

            ${isDev ? `
              <button
                onclick="setActiveTab('system_settings')"
                title="Painel Exclusivo do Desenvolvedor Fernando Santana"
                class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition shrink-0 ${
                  state.activeTab === 'system_settings'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-amber-300/90 hover:text-amber-200 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20'
                }">
                <i data-lucide="settings" class="w-4 h-4"></i>
                <span>Config. Sistema (Dev)</span>
              </button>
            ` : ''}
          </nav>

          <div class="flex items-center gap-2 py-1 shrink-0 ml-auto flex-wrap">
            <button
              type="button"
              onclick="openQuickSearchModal()"
              title="Busca Rápida Global (Ctrl+K)"
              class="no-btn-scale flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 text-xs transition shrink-0">
              <i data-lucide="search" class="w-3.5 h-3.5 text-amber-400"></i>
              <span class="hidden sm:inline">Ir para módulo...</span>
              <kbd class="hidden md:inline-block px-1.5 py-0.2 text-[10px] font-mono bg-slate-950 border border-slate-700 rounded text-slate-400">Ctrl K</kbd>
            </button>

            ${canMark ? `
              <button
                onclick="openScanAttendanceModal()"
                title="Ativar câmera para escanear QR Code e marcar frequência"
                class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-bold shadow-sm transition shrink-0 whitespace-nowrap">
                <i data-lucide="scan-line" class="w-4 h-4"></i>
                <span>Frequência Rápida</span>
              </button>
            ` : ''}

            ${isDirector ? `
              <button
                onclick="openRoleModal()"
                class="hidden xl:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition shrink-0 whitespace-nowrap">
                <i data-lucide="layers" class="w-3.5 h-3.5 text-slate-400"></i>
                <span>+ Nova Função</span>
              </button>
              <button
                onclick="openMemberModal()"
                class="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition shrink-0 whitespace-nowrap">
                <i data-lucide="user-plus" class="w-3.5 h-3.5 text-slate-400"></i>
                <span>+ Voluntário</span>
              </button>
              <button
                onclick="openNewScheduleModal()"
                class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 text-xs font-bold shadow-sm transition shrink-0 whitespace-nowrap">
                <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i>
                <span>Nova Escala</span>
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    </header>
  `;
}

// ============================================================================
// COMPONENTE REUTILIZÁVEL: STORYBOARD DO CULTO + MINI PÓDIO DE GAMIFICAÇÃO
// ============================================================================

function moveStoryboardItem(schedId, itemId, delta) {
  const sched = state.schedules.find(s => s.id === schedId);
  if (!sched || !Array.isArray(sched.storyboard)) return;
  const idx = sched.storyboard.findIndex(i => i.id === itemId);
  const nextIdx = idx + delta;
  if (idx < 0 || nextIdx < 0 || nextIdx >= sched.storyboard.length) return;
  const [moved] = sched.storyboard.splice(idx, 1);
  sched.storyboard.splice(nextIdx, 0, moved);
  saveData();
  renderApp();
}

function shareStoryboardWhatsApp(schedId) {
  const sched = state.schedules.find(s => s.id === schedId);
  if (!sched) return;
  const items = Array.isArray(sched.storyboard) ? sched.storyboard : [];
  if (items.length === 0) {
    showToast('Adicione pelo menos uma cena antes de enviar no WhatsApp.', 'amber');
    return;
  }
  const lines = [
    `🎬 *STORYBOARD DO CULTO — ${sched.title}*`,
    `📅 ${formatDateBR(sched.date).full} • ⏰ ${sched.startTime || '19:30'}`,
    '',
    ...items.map((item, idx) => {
      const rolesTxt = (item.targetRoles || []).map(rId => getRoleById(rId).shortName).join(', ');
      return `*${String(idx + 1).padStart(2, '0')}. [${item.time}] ${item.phase} — ${item.scene}*\n🎥 ${item.cameraCue}${rolesTxt ? `\n👥 Estações: ${rolesTxt}` : ''}`;
    }),
    '',
    `_Enviado via ${getSystemConfig().appName}_`
  ];
  window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
}

function renderStoryboardPanel(sched, isDirector, highlightRoleId = null) {
  if (!sched) return '';
  const items = Array.isArray(sched.storyboard) ? sched.storyboard : [];

  return `
    <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-cyan-500/30 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <i data-lucide="clapperboard" class="w-5 h-5"></i>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-base sm:text-lg font-display font-extrabold text-white">
                Storyboard & Roteiro de Produção — ${sched.title}
              </h3>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                ${items.length} Cenas
              </span>
            </div>
            <p class="text-xs text-slate-400">
              ${isDirector
                ? 'Timeline de câmeras, telão, cortes e ações de cada momento do culto. Reordene com ↑/↓ e clique no status para marcar AO VIVO.'
                : 'Acompanhe o roteiro visual do culto e veja em quais momentos sua função entra em ação.'}
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          ${items.length > 0 ? `
            <button
              type="button"
              onclick="shareStoryboardWhatsApp('${sched.id}')"
              class="no-btn-scale inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition">
              <i data-lucide="send" class="w-3.5 h-3.5"></i>
              <span>WhatsApp Roteiro</span>
            </button>
          ` : ''}
          ${isDirector ? `
            <button
              type="button"
              onclick="openStoryboardModal('${sched.id}')"
              class="no-btn-scale flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm transition">
              <i data-lucide="plus-circle" class="w-4 h-4"></i>
              <span>+ Adicionar Cena</span>
            </button>
          ` : ''}
        </div>
      </div>

      <!-- Horizontal / Grid Storyboard Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        ${items.map((item, idx) => {
          const isHighlighted = highlightRoleId && (item.targetRoles || []).includes(highlightRoleId);
          const isLive = item.status === 'live';
          const isDone = item.status === 'done';

          const statusConfig = isLive
            ? { label: '🔴 NO AR / AO VIVO', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/50 animate-pulse' }
            : isDone
            ? { label: '✓ Cena Concluída', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' }
            : { label: `Cena ${String(idx + 1).padStart(2, '0')} • Pronta`, cls: 'bg-slate-800 text-slate-300 border-slate-700' };

          return `
            <div class="rounded-2xl p-4 border transition flex flex-col justify-between gap-3 relative overflow-hidden ${
              isLive
                ? 'bg-rose-950/25 border-rose-500/60 ring-1 ring-rose-500/40'
                : isHighlighted
                ? 'bg-cyan-950/30 border-cyan-400/50 ring-1 ring-cyan-400/30'
                : isDone
                ? 'bg-slate-900/40 border-slate-800/60 opacity-75'
                : 'bg-slate-900/75 border-slate-800/90 hover:border-slate-700'
            }">
              <div>
                <div class="flex items-center justify-between gap-2 mb-2">
                  <span class="inline-flex items-center gap-1 text-xs font-display font-extrabold text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-lg border border-amber-500/25">
                    <i data-lucide="clock" class="w-3 h-3"></i>
                    ${item.time}
                  </span>

                  <div class="flex items-center gap-1">
                    <button
                      type="button"
                      onclick="cycleStoryboardStatus('${sched.id}', '${item.id}')"
                      title="Clique para alternar: Pronta -> Ao Vivo -> Concluída"
                      class="no-btn-scale text-[10px] font-bold px-2 py-0.5 rounded-full border cursor-pointer transition ${statusConfig.cls}">
                      ${statusConfig.label}
                    </button>
                    ${isDirector ? `
                      ${idx > 0 ? `
                        <button
                          type="button"
                          onclick="moveStoryboardItem('${sched.id}', '${item.id}', -1)"
                          title="Mover cena para cima"
                          class="no-btn-scale p-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300">
                          <i data-lucide="arrow-up" class="w-3 h-3"></i>
                        </button>
                      ` : ''}
                      ${idx < items.length - 1 ? `
                        <button
                          type="button"
                          onclick="moveStoryboardItem('${sched.id}', '${item.id}', 1)"
                          title="Mover cena para baixo"
                          class="no-btn-scale p-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300">
                          <i data-lucide="arrow-down" class="w-3 h-3"></i>
                        </button>
                      ` : ''}
                      <button
                        type="button"
                        onclick="openStoryboardModal('${sched.id}', '${item.id}')"
                        title="Editar cena"
                        class="no-btn-scale p-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300">
                        <i data-lucide="pencil" class="w-3 h-3"></i>
                      </button>
                      <button
                        type="button"
                        onclick="deleteStoryboardItem('${sched.id}', '${item.id}')"
                        title="Excluir cena"
                        class="no-btn-scale p-1 rounded-lg bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300">
                        <i data-lucide="trash-2" class="w-3 h-3"></i>
                      </button>
                    ` : ''}
                  </div>
                </div>

                <span class="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block">${item.phase}</span>
                <h4 class="text-sm font-display font-bold text-white mt-0.5">${item.scene}</h4>
                
                <div class="mt-2.5 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80 text-[11px] text-slate-300 leading-relaxed">
                  <strong class="text-amber-300 block text-[10px] uppercase tracking-wider mb-0.5">🎬 Direção de Câmera / Ação:</strong>
                  ${item.cameraCue}
                </div>
              </div>

              <div class="pt-2 border-t border-slate-800/70 flex flex-wrap items-center gap-1">
                ${(item.targetRoles || []).map(rId => {
                  const r = getRoleById(rId);
                  const isMyRole = rId === highlightRoleId;
                  return `
                    <span class="text-[10px] px-2 py-0.5 rounded-md border font-semibold ${
                      isMyRole ? 'bg-cyan-400 text-slate-950 border-cyan-300 font-extrabold' : r.badgeClass
                    }">
                      ${r.shortName}
                    </span>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderTopRankingBanner() {
  const rankings = getRankingsList();
  const top5 = rankings.slice(0, 5);
  const myRankIdx = rankings.findIndex(r => r.member.id === state.activeMemberId);
  const myStats = rankings[myRankIdx];

  return `
    <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-amber-500/35 relative overflow-hidden">
      <div class="absolute -left-10 -bottom-10 w-52 h-52 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
      
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <i data-lucide="trophy" class="w-6 h-6"></i>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h2 class="text-base sm:text-lg font-display font-extrabold text-white">
                Ranking de Engajamento & Gamificação AD Mídia
              </h2>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Top Participação
              </span>
            </div>
            <p class="text-xs text-slate-400">
              Os voluntários que mais participam e confirmam presença nos cultos sobem no pódio e conquistam medalhas!
            </p>
          </div>
        </div>

        <div class="flex items-center gap-3">
          ${myStats ? `
            <div class="px-3.5 py-2 rounded-2xl bg-slate-900/90 border border-cyan-500/40 flex items-center gap-2.5">
              <span class="text-xs font-extrabold text-cyan-300">#${myRankIdx + 1} no Ranking</span>
              <span class="text-xs text-slate-300">•</span>
              <span class="text-xs font-bold text-amber-300">${myStats.xp} XP (${myStats.totalParticipations} cultos)</span>
            </div>
          ` : ''}
          <button
            onclick="setActiveTab('ranking')"
            class="px-3.5 py-2 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35 text-xs font-bold flex items-center gap-1.5 transition shrink-0">
            <span>Ver Ranking Completo</span>
            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>

      <!-- Top 5 Podium Strip -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        ${top5.map((item, idx) => {
          const medals = ['🥇 1º Lugar', '🥈 2º Lugar', '🥉 3º Lugar', '🏅 4º Lugar', '🏅 5º Lugar'];
          const podiumStyles = [
            'border-amber-500/50 bg-amber-500/10 ring-1 ring-amber-500/30',
            'border-slate-400/40 bg-slate-800/60',
            'border-amber-600/40 bg-amber-600/10',
            'border-slate-800 bg-slate-900/75',
            'border-slate-800 bg-slate-900/75'
          ];
          const isMe = item.member.id === state.activeMemberId;

          return `
            <div class="rounded-2xl p-3.5 border ${podiumStyles[idx]} flex flex-col justify-between gap-2 relative">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-extrabold ${idx === 0 ? 'text-amber-300' : 'text-slate-300'}">
                  ${medals[idx]}
                </span>
                <span class="text-[11px] font-display font-extrabold text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
                  ${item.xp} XP
                </span>
              </div>

              <div class="flex items-center gap-2.5 my-1">
                ${renderMemberAvatar(item.member, 'w-10 h-10 rounded-xl text-xs', false)}
                <div class="min-w-0">
                  <div class="flex items-center gap-1">
                    <h4 class="text-xs font-bold text-white truncate">${escapeHTML(item.member.name)}</h4>
                    ${isMe ? `<span class="text-[9px] px-1 rounded bg-cyan-400 text-slate-950 font-extrabold">VOCÊ</span>` : ''}
                  </div>
                  <p class="text-[10px] text-slate-400 truncate">${escapeHTML(item.badge.title)}</p>
                </div>
              </div>

              <div class="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-300">
                <span>🔥 <strong>${item.totalParticipations}</strong> participações</span>
                <span class="text-emerald-300 font-semibold">${item.currentConfirmed} check-ins</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

// ============================================================================
// DASHBOARD DE ANIVERSARIANTES DA SEMANA
// ============================================================================

function getBirthdayData(members = state.members) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDate = now.getDate();

  // Início da semana atual (Domingo) e fim (Sábado)
  const dayOfWeek = now.getDay();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(currentDate - dayOfWeek);
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  const weekDays = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

  const birthdayList = [];
  const monthBirthdayList = [];

  members.forEach(member => {
    if (!member.birthDate) return;
    const cleanDate = String(member.birthDate).trim();
    let birthYear, birthMonth, birthDay;

    if (cleanDate.includes('/')) {
      const parts = cleanDate.split('/');
      if (parts.length === 3) {
        birthDay = parseInt(parts[0], 10);
        birthMonth = parseInt(parts[1], 10) - 1;
        birthYear = parseInt(parts[2], 10);
      }
    } else if (cleanDate.includes('-')) {
      const parts = cleanDate.split('-');
      if (parts.length === 3) {
        if (parts[0].length === 4) {
          birthYear = parseInt(parts[0], 10);
          birthMonth = parseInt(parts[1], 10) - 1;
          birthDay = parseInt(parts[2], 10);
        } else {
          birthDay = parseInt(parts[0], 10);
          birthMonth = parseInt(parts[1], 10) - 1;
          birthYear = parseInt(parts[2], 10);
        }
      }
    }

    if (isNaN(birthYear) || isNaN(birthMonth) || isNaN(birthDay)) return;
    if (birthMonth < 0 || birthMonth > 11 || birthDay < 1 || birthDay > 31) return;

    // Data de aniversário no ano atual
    const bdayThisYear = new Date(currentYear, birthMonth, birthDay);
    const dayOfWeekName = weekDays[bdayThisYear.getDay()];

    // Checar se cai na semana corrente (Domingo a Sábado)
    const isThisWeek = (bdayThisYear >= startOfWeek && bdayThisYear <= endOfWeek);

    // Diferença em dias em relação a hoje
    const todayMidnight = new Date(currentYear, currentMonth, currentDate);
    const diffTime = bdayThisYear.getTime() - todayMidnight.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    // Idade completada este ano
    const age = currentYear - birthYear;

    const entry = {
      member,
      birthDate: member.birthDate,
      day: birthDay,
      month: birthMonth + 1,
      monthName: monthNames[birthMonth],
      dayOfWeekName,
      dateFormatted: `${String(birthDay).padStart(2, '0')}/${String(birthMonth + 1).padStart(2, '0')}`,
      age,
      diffDays,
      isToday: diffDays === 0,
      isPast: diffDays < 0,
      isUpcoming: diffDays > 0,
      isThisWeek: isThisWeek || (diffDays >= 0 && diffDays <= 7),
      bdayDate: bdayThisYear
    };

    if (entry.isThisWeek) {
      birthdayList.push(entry);
    }
    if (birthMonth === currentMonth) {
      monthBirthdayList.push(entry);
    }
  });

  birthdayList.sort((a, b) => a.diffDays - b.diffDays);
  monthBirthdayList.sort((a, b) => a.day - b.day);

  return {
    birthdays: birthdayList,
    monthBirthdays: monthBirthdayList,
    currentMonthName: monthNames[currentMonth],
    startOfWeekStr: `${String(startOfWeek.getDate()).padStart(2, '0')}/${String(startOfWeek.getMonth() + 1).padStart(2, '0')}`,
    endOfWeekStr: `${String(endOfWeek.getDate()).padStart(2, '0')}/${String(endOfWeek.getMonth() + 1).padStart(2, '0')}`
  };
}

function sendBirthdayWhatsApp(memberId) {
  const member = getMemberById(memberId);
  if (!member) return;
  const firstName = member.name.split(' ')[0];
  const phone = (member.phone || '').replace(/\D/g, '');
  const text = encodeURIComponent(`🎉 Graça e Paz, ${firstName}! A equipe da AD Mídia Hub deseja a você um Feliz Aniversário! Que Deus continue abençoando ricamente sua vida e seu ministério na mídia da igreja! 🎂🎈✨`);
  if (phone) {
    const fullPhone = phone.startsWith('55') ? phone : `55${phone}`;
    window.open(`https://wa.me/${fullPhone}?text=${text}`, '_blank');
  } else {
    window.open(`https://wa.me/?text=${text}`, '_blank');
  }
}

function renderBirthdayCardCompact(item) {
  const isToday = item.isToday;
  return `
    <div class="rounded-2xl p-3.5 transition-all duration-200 relative overflow-hidden flex flex-col justify-between ${
      isToday
        ? 'bg-amber-500/12 border-2 border-amber-400/70 shadow-md'
        : 'bg-slate-900/80 border border-slate-800 hover:border-amber-500/35'
    }">
      ${isToday ? `
        <div class="absolute top-0 right-0 bg-amber-500 text-slate-950 text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-bl-xl shadow flex items-center gap-1">
          <span>🎂</span>
          <span>É HOJE!</span>
        </div>
      ` : ''}

      <div class="space-y-2.5">
        <div class="flex items-start gap-2.5">
          <div class="relative shrink-0">
            ${renderMemberAvatar(item.member, 'w-10 h-10 rounded-xl text-xs', false)}
            <span class="absolute -bottom-1 -right-1 text-xs">🎈</span>
          </div>
          <div class="min-w-0 pr-5">
            <h4 class="text-xs sm:text-sm font-display font-extrabold text-white truncate">${escapeHTML(item.member.name)}</h4>
            <p class="text-[11px] text-amber-400 font-medium truncate">${escapeHTML(item.member.title || 'Voluntário AD Mídia')}</p>
            <p class="text-[10px] text-slate-400 truncate mt-0.5">⛪ ${escapeHTML(item.member.congregation || 'Sede')}</p>
          </div>
        </div>

        <div class="px-2.5 py-2 rounded-xl bg-slate-950/75 border border-slate-800/80 flex items-center justify-between text-xs">
          <div>
            <span class="text-[9px] uppercase font-bold text-slate-400 block">${item.dayOfWeekName}</span>
            <strong class="text-amber-400 font-display text-xs sm:text-sm">${item.dateFormatted}</strong>
          </div>
          <div class="text-right">
            <span class="text-[9px] uppercase font-bold text-slate-400 block">Completando</span>
            <strong class="text-amber-300 font-display text-xs sm:text-sm">${item.age} anos 🎂</strong>
          </div>
        </div>
      </div>

      <div class="mt-2.5 pt-2 border-t border-slate-800/80">
        <button
          type="button"
          onclick="sendBirthdayWhatsApp('${item.member.id}')"
          class="no-btn-scale w-full py-1.5 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 shadow-sm transition">
          <i data-lucide="send" class="w-3 h-3"></i>
          <span>Parabéns no WhatsApp</span>
        </button>
      </div>
    </div>
  `;
}

function renderBirthdayWidget() {
  const data = getBirthdayData();
  const weekBirthdays = data.birthdays || [];
  const monthBirthdays = data.monthBirthdays || [];

  return `
    <div class="glass-panel rounded-3xl p-4 sm:p-5 border border-amber-500/30 space-y-5 relative overflow-hidden">
      <!-- Header Geral -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
            <i data-lucide="cake" class="w-5 h-5"></i>
          </div>
          <div>
            <h2 class="text-base sm:text-lg font-display font-extrabold text-white">Aniversariantes da Semana &amp; do Mês</h2>
            <p class="text-[11px] text-slate-400">
              Semana de <strong class="text-amber-400">${data.startOfWeekStr}</strong> a <strong class="text-amber-400">${data.endOfWeekStr}</strong> • Mês de <strong class="text-pink-300">${data.currentMonthName}</strong>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            🎂 Semana: ${weekBirthdays.length}
          </span>
          <span class="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-pink-500/15 text-pink-300 border border-pink-500/30">
            🗓️ ${data.currentMonthName}: ${monthBirthdays.length}
          </span>
        </div>
      </div>

      <!-- 1. Aniversariantes da Semana (Sempre à mostra) -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between px-1">
          <h3 class="text-xs font-display font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <span>🎂</span>
            <span>Aniversariantes da Semana (${weekBirthdays.length})</span>
          </h3>
          <span class="text-[11px] text-slate-500">${data.startOfWeekStr} a ${data.endOfWeekStr}</span>
        </div>

        ${weekBirthdays.length === 0 ? `
          <div class="rounded-2xl p-4 bg-slate-900/50 border border-slate-800/80 text-center text-xs text-slate-400">
            Nenhum voluntário faz aniversário nesta semana atual.
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            ${weekBirthdays.map(renderBirthdayCardCompact).join('')}
          </div>
        `}
      </div>

      <!-- 2. Aniversariantes do Mês (Sempre à mostra) -->
      <div class="space-y-2.5 pt-3 border-t border-slate-800/80">
        <div class="flex items-center justify-between px-1">
          <h3 class="text-xs font-display font-extrabold uppercase tracking-wider text-pink-300 flex items-center gap-1.5">
            <span>🗓️</span>
            <span>Aniversariantes do Mês de ${data.currentMonthName} (${monthBirthdays.length})</span>
          </h3>
        </div>

        ${monthBirthdays.length === 0 ? `
          <div class="rounded-2xl p-4 bg-slate-900/50 border border-slate-800/80 text-center text-xs text-slate-400">
            Nenhum aniversariante cadastrado para o mês de ${data.currentMonthName}.
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            ${monthBirthdays.map(renderBirthdayCardCompact).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

// ============================================================================
// ABA 1: CENTRAL DE ESCALAS (VISÃO DIRETOR & GERAL)
// ============================================================================

function renderSchedulesTab() {
  const loggedUser = getLoggedInUser();
  const effectiveUser = getEffectiveUser();
  const canManage = isPrivilegedUser(loggedUser) || isPrivilegedUser(effectiveUser);
  const canMark = canMarkAttendanceUser(effectiveUser);
  const isDirector = state.mode === 'director' || canManage;
  const cfg = getSystemConfig();

  const activeList = state.schedules.filter(s => !isScheduleInHistory(s));
  const historyList = state.schedules
    .filter(s => isScheduleInHistory(s))
    .sort((a, b) => (b.date + b.startTime).localeCompare(a.date + a.startTime));
  const listMode = state.scheduleListFilter || 'active';
  const visibleSchedules = listMode === 'history' ? historyList : activeList;

  const selected =
    state.schedules.find(s => s.id === state.selectedScheduleId) ||
    visibleSchedules[0] ||
    state.schedules[0] ||
    null;

  const totalPositions = selected ? getScheduleTargetPositions(selected) : 0;
  const filledPositions = selected ? selected.assignments.length : 0;
  const confirmedCount = selected ? selected.assignments.filter(a => a.status === 'confirmed').length : 0;
  const swapCount = selected ? selected.assignments.filter(a => a.status === 'swap_requested').length : 0;

  return `
    <div class="space-y-4 animate-view">
      <!-- Breadcrumb & Cabeçalho (Mesmo padrão limpo da tela de Voluntários) -->
      <div class="space-y-1.5">
        <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <span>${escapeHTML(cfg.appName)}</span>
          <i data-lucide="chevron-right" class="w-3 h-3"></i>
          <span class="text-slate-300">Escalas &amp; Cultos</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="text-xl sm:text-2xl font-display font-extrabold text-white flex items-center gap-2.5">
              <i data-lucide="calendar-check-2" class="w-6 h-6 text-slate-300"></i>
              <span>Escalas &amp; Cultos da Mídia</span>
            </h1>
            <p class="text-xs text-slate-400 mt-0.5">
              Gerencie cultos ativos, histórico, escalações por função, reservas e turnos • ${activeList.length} ativa(s) • ${historyList.length} no histórico
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            ${canMark ? `
              <button
                type="button"
                onclick="openScanAttendanceModal('${selected?.id || ''}')"
                class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-emerald-500/35 font-bold text-xs transition">
                <i data-lucide="scan-line" class="w-3.5 h-3.5"></i>
                <span>Frequência QR</span>
              </button>
            ` : ''}
            ${isDirector ? `
              ${selected ? `
                <button
                  type="button"
                  onclick="openAdjustScheduleModal('${selected.id}')"
                  class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs transition">
                  <i data-lucide="sliders" class="w-3.5 h-3.5 text-amber-400"></i>
                  <span>Ajustar Escala</span>
                </button>
              ` : ''}
              <button
                type="button"
                onclick="openNewScheduleModal()"
                class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm transition">
                <i data-lucide="plus" class="w-4 h-4"></i>
                <span>Nova Escala</span>
              </button>
            ` : `
              <button
                type="button"
                onclick="setActiveTab('my_area')"
                class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition">
                <i data-lucide="check-circle-2" class="w-4 h-4"></i>
                <span>Minhas Escalas</span>
              </button>
            `}
          </div>
        </div>
      </div>

      <!-- 4 KPI Cards Horizontais (Padrão Voluntários) -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onclick="setScheduleListFilter('active')"
          class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
            listMode === 'active'
              ? 'bg-slate-900/95 border-amber-500 ring-1 ring-amber-500/40 shadow'
              : 'bg-slate-900/60 border-slate-800/90 hover:border-slate-700'
          }">
          <div class="min-w-0">
            <span class="block text-[11px] font-medium text-slate-400 truncate">Escalas Ativas</span>
            <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${activeList.length}</span>
          </div>
          <span class="w-9 h-9 rounded-xl border bg-blue-500/15 border-blue-500/25 text-blue-400 flex items-center justify-center shrink-0">
            <i data-lucide="calendar-days" class="w-4 h-4"></i>
          </span>
        </button>

        <button
          type="button"
          onclick="setScheduleListFilter('history')"
          class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
            listMode === 'history'
              ? 'bg-slate-900/95 border-amber-500 ring-1 ring-amber-500/40 shadow'
              : 'bg-slate-900/60 border-slate-800/90 hover:border-slate-700'
          }">
          <div class="min-w-0">
            <span class="block text-[11px] font-medium text-slate-400 truncate">Histórico</span>
            <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${historyList.length}</span>
          </div>
          <span class="w-9 h-9 rounded-xl border bg-indigo-500/15 border-indigo-500/25 text-indigo-400 flex items-center justify-center shrink-0">
            <i data-lucide="archive" class="w-4 h-4"></i>
          </span>
        </button>

        <div class="rounded-2xl p-3.5 bg-slate-900/60 border border-slate-800/90 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <span class="block text-[11px] font-medium text-slate-400 truncate">Escalados no Culto</span>
            <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${filledPositions}/${totalPositions}</span>
          </div>
          <span class="w-9 h-9 rounded-xl border bg-emerald-500/15 border-emerald-500/25 text-emerald-400 flex items-center justify-center shrink-0">
            <i data-lucide="users" class="w-4 h-4"></i>
          </span>
        </div>

        <div class="rounded-2xl p-3.5 bg-slate-900/60 border border-slate-800/90 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <span class="block text-[11px] font-medium text-slate-400 truncate">Confirmados / Trocas</span>
            <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${confirmedCount} <span class="text-xs font-bold ${swapCount > 0 ? 'text-rose-400' : 'text-slate-500'}">(${swapCount} tr.)</span></span>
          </div>
          <span class="w-9 h-9 rounded-xl border bg-amber-500/15 border-amber-500/25 text-amber-400 flex items-center justify-center shrink-0">
            <i data-lucide="check-circle-2" class="w-4 h-4"></i>
          </span>
        </div>
      </div>

      <!-- Barra Superior Horizontal: Agenda & Histórico (No topo, 100% proporcional) -->
      <div class="glass-panel rounded-2xl p-4 border border-slate-800/90 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <i data-lucide="calendar" class="w-4 h-4 text-amber-400"></i>
            <span class="text-xs font-bold text-slate-200 uppercase tracking-wider">Agenda &amp; Histórico de Cultos</span>
          </div>

          <div class="inline-flex p-0.5 rounded-xl bg-slate-950/90 border border-slate-800">
            <button
              type="button"
              onclick="setScheduleListFilter('active')"
              class="no-btn-scale px-3 py-1 rounded-lg text-xs font-bold transition ${
                listMode === 'active' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }">
              Ativas (${activeList.length})
            </button>
            <button
              type="button"
              onclick="setScheduleListFilter('history')"
              class="no-btn-scale px-3 py-1 rounded-lg text-xs font-bold transition ${
                listMode === 'history' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }">
              Histórico (${historyList.length})
            </button>
          </div>
        </div>

        ${visibleSchedules.length > 0 ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            ${visibleSchedules.map(sched => {
              const d = formatDateBR(sched.date);
              const isSelected = selected && sched.id === selected.id;
              const confirmed = sched.assignments.filter(a => a.status === 'confirmed').length;
              const swaps = sched.assignments.filter(a => a.status === 'swap_requested').length;
              const myAssignment = sched.assignments.find(a => a.memberId === state.activeMemberId);

              return `
                <button
                  type="button"
                  onclick="selectSchedule('${sched.id}')"
                  class="no-btn-scale no-btn-upper text-left rounded-2xl p-3 border transition flex items-center gap-3 ${
                    isSelected
                      ? 'bg-slate-900 border-amber-500 ring-1 ring-amber-500/40 shadow'
                      : 'bg-slate-950/70 border-slate-800/90 hover:border-slate-700'
                  }">
                  <div class="w-12 h-13 py-1.5 rounded-xl flex flex-col items-center justify-center shrink-0 border ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-300'
                  }">
                    <span class="text-[9px] font-bold uppercase leading-none">${d.month}</span>
                    <span class="text-lg font-display font-extrabold leading-tight text-white">${d.day}</span>
                    <span class="text-[9px] text-slate-400 leading-none">${d.weekday.split('-')[0]}</span>
                  </div>

                  <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-1.5">
                      <span class="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 truncate">${escapeHTML(sched.category)}</span>
                      <span class="text-[10px] font-mono font-bold text-amber-300 shrink-0">${escapeHTML(sched.startTime)}</span>
                    </div>
                    <h3 class="font-display font-bold text-xs sm:text-sm text-white mt-1 truncate">${escapeHTML(sched.title)}</h3>
                    <div class="flex flex-wrap items-center gap-1.5 mt-1 text-[10px]">
                      <span class="text-emerald-300 font-semibold">${sched.assignments.length}/${getScheduleTargetPositions(sched)} (${confirmed} OK)</span>
                      ${swaps > 0 ? `<span class="text-rose-400 font-bold">• ${swaps} troca</span>` : ''}
                      ${myAssignment ? `<span class="text-cyan-300 font-bold">• Você</span>` : ''}
                    </div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="rounded-xl p-5 bg-slate-950/60 border border-slate-800 text-center space-y-1">
            <div class="text-xs font-bold text-slate-300">${listMode === 'history' ? 'Nenhuma escala no histórico ainda' : 'Nenhuma escala ativa'}</div>
            <p class="text-[11px] text-slate-400">${listMode === 'history' ? 'Cultos passados ou arquivados aparecerão aqui automaticamente.' : 'Crie uma nova escala ou confira o Histórico.'}</p>
          </div>
        `}
      </div>

      <!-- Detalhes da Escala Selecionada em Largura Total (100% Proporcional) -->
      <div>
        ${selected ? renderSelectedScheduleDetail(selected, isDirector, totalPositions, filledPositions, confirmedCount, swapCount) : `
          <div class="glass-panel rounded-3xl p-10 text-center space-y-4 border border-slate-800">
            <div class="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
              <i data-lucide="calendar-plus" class="w-7 h-7"></i>
            </div>
            <div>
              <h3 class="text-lg font-display font-extrabold text-white">Nenhum Culto ou Evento Cadastrado</h3>
              <p class="text-xs text-slate-400 max-w-md mx-auto mt-1">
                Crie a primeira escala de culto para escalar a equipe de mídia.
              </p>
            </div>
            ${isDirector ? `
              <button
                type="button"
                onclick="openNewScheduleModal()"
                class="no-btn-scale inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition">
                <i data-lucide="plus-circle" class="w-4 h-4"></i>
                <span>Criar Primeiro Culto / Escala</span>
              </button>
            ` : ''}
          </div>
        `}
      </div>
    </div>
  `;
}

function renderSelectedScheduleDetail(sched, isDirector, totalPositions, filledPositions, confirmedCount, swapCount) {
  const d = formatDateBR(sched.date);
  const categories = [...new Set(state.roles.map(r => r.category))];

  return `
    <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-slate-800/90 space-y-6">
      
      <!-- Service Header & Director Controls -->
      <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <div class="flex flex-wrap items-center gap-2 mb-2">
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              ${sched.category}
            </span>
            <span class="text-xs text-slate-300 font-medium flex items-center gap-1.5">
              <i data-lucide="calendar" class="w-3.5 h-3.5 text-amber-400"></i>
              ${d.full} de ${d.year}
            </span>
          </div>
          <h2 class="text-2xl font-display font-extrabold text-white">${sched.title}</h2>
          <p class="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
            <i data-lucide="map-pin" class="w-3.5 h-3.5 text-cyan-400"></i>
            ${sched.location}
          </p>
        </div>

        <!-- Quick Actions: Adjust, Auto-fill, WhatsApp Export, Delete -->
        <div class="flex flex-wrap items-center gap-2">
          ${isDirector ? `
            <button
              onclick="openAdjustScheduleModal('${sched.id}')"
              class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm transition"
              title="Adicionar ou remover voluntários desta escala com 1 clique">
              <i data-lucide="sliders" class="w-4 h-4"></i>
              <span>⚙️ Ajustar Escala</span>
            </button>
            <button
              onclick="autoFillSchedule('${sched.id}')"
              class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold transition"
              title="Preenche automaticamente todas as funções com base nas habilidades de cada voluntário">
              <i data-lucide="wand-2" class="w-4 h-4"></i>
              <span>Auto-Escalar Equipe</span>
            </button>
          ` : ''}

          <button
            onclick="copyScheduleForWhatsApp('${sched.id}')"
            class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition">
            <i data-lucide="share-2" class="w-4 h-4"></i>
            <span>Copiar p/ WhatsApp</span>
          </button>

          ${isDirector ? `
            <button
              onclick="toggleArchiveSchedule('${sched.id}')"
              class="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition"
              title="${sched.archived ? 'Restaurar para Escalas Ativas' : 'Arquivar no Histórico de Escalas'}">
              <i data-lucide="${sched.archived ? 'archive-restore' : 'archive'}" class="w-3.5 h-3.5 text-amber-400"></i>
              <span>${sched.archived ? 'Restaurar' : 'Arquivar'}</span>
            </button>
            <button
              onclick="deleteSchedule('${sched.id}')"
              class="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 transition"
              title="Excluir Escala Definitivamente">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          ` : ''}
        </div>
      </div>

      <!-- Briefing & Call Time Strip -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="p-3.5 rounded-2xl bg-slate-900/75 border border-slate-800/80">
          <span class="text-[10px] uppercase tracking-wider text-slate-400 block">Call Time (Chegada)</span>
          <span class="text-base font-display font-bold text-amber-300 mt-0.5 flex items-center gap-1.5">
            <i data-lucide="alarm-clock" class="w-4 h-4"></i>
            ${sched.callTime}
          </span>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-900/75 border border-slate-800/80">
          <span class="text-[10px] uppercase tracking-wider text-slate-400 block">Início do Culto / Live</span>
          <span class="text-base font-display font-bold text-cyan-300 mt-0.5 flex items-center gap-1.5">
            <i data-lucide="radio" class="w-4 h-4"></i>
            ${sched.startTime}
          </span>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-900/75 border border-slate-800/80">
          <span class="text-[10px] uppercase tracking-wider text-slate-400 block">Dress Code (Vestimenta)</span>
          <span class="text-xs font-semibold text-slate-200 mt-1 block truncate" title="${sched.dressCode}">
            ${sched.dressCode || 'Preto Padrão'}
          </span>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-900/75 border border-slate-800/80">
          <div class="flex items-center justify-between">
            <span class="text-[10px] uppercase tracking-wider text-slate-400 block">Status da Equipe</span>
            ${isDirector ? `
              <button
                type="button"
                onclick="openAdjustScheduleModal('${sched.id}')"
                class="text-[9px] text-cyan-300 hover:text-cyan-200 font-extrabold uppercase hover:underline">
                Ajustar Vagas
              </button>
            ` : ''}
          </div>
          <span class="text-xs font-bold text-emerald-300 mt-1 block">
            ${confirmedCount} confirmados • ${filledPositions}/${totalPositions} vagas
          </span>
        </div>
      </div>

      ${sched.notes ? `
        <div class="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3">
          <i data-lucide="megaphone" class="w-5 h-5 text-amber-400 shrink-0 mt-0.5"></i>
          <div class="text-xs text-slate-200 leading-relaxed">
            <strong class="text-amber-300 block mb-0.5">Briefing & Orientações da Direção:</strong>
            ${sched.notes}
          </div>
        </div>
      ` : ''}

      <!-- Barra de Pesquisa de Voluntário na Escala -->
      <div class="glass-panel rounded-2xl p-3.5 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-2 flex-1">
          <div class="relative flex-1">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input
              id="schedule-volunteer-search-input"
              type="text"
              placeholder="Pesquisar voluntário na escala (Ex: Wesley, Lucas, Fernando)..."
              value="${escapeHTML(state.scheduleVolunteerSearch || '')}"
              onkeydown="if(event.key === 'Enter') executeScheduleVolunteerSearch();"
              class="w-full bg-slate-950/90 border border-slate-700 focus:border-amber-400 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none">
          </div>
          <button
            type="button"
            onclick="executeScheduleVolunteerSearch()"
            class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md glow-amber transition shrink-0"
            title="Pesquisar Voluntário nesta Escala">
            <i data-lucide="search" class="w-3.5 h-3.5"></i>
            <span>Pesquisar</span>
          </button>
          ${state.scheduleVolunteerSearch ? `
            <button
              type="button"
              onclick="clearScheduleVolunteerSearch()"
              class="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold shrink-0"
              title="Limpar pesquisa na escala">
              ✕ Limpar
            </button>
          ` : ''}
        </div>
        ${state.scheduleVolunteerSearch ? `
          <div class="text-xs text-amber-300 font-semibold flex items-center gap-1.5 shrink-0">
            <i data-lucide="user-check" class="w-4 h-4"></i>
            <span>Mostrando postos de: "<strong>${escapeHTML(state.scheduleVolunteerSearch)}</strong>"</span>
          </div>
        ` : ''}
      </div>

      <!-- Role Assignments Grouped by Department -->
      <div class="space-y-6">
        ${(() => {
          const schedVolunteerQuery = (state.scheduleVolunteerSearch || '').toLowerCase().trim();
          if (schedVolunteerQuery) {
            const hasAnyMatch = sched.assignments.some(a => {
              const m = getMemberById(a.memberId);
              return m && (
                (m.name || '').toLowerCase().includes(schedVolunteerQuery) ||
                (m.nickname || '').toLowerCase().includes(schedVolunteerQuery)
              );
            });
            if (!hasAnyMatch) {
              return `
                <div class="glass-panel rounded-3xl p-6 border border-slate-800 text-center space-y-2">
                  <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto">
                    <i data-lucide="user-x" class="w-5 h-5"></i>
                  </div>
                  <h4 class="text-sm font-bold text-white">Nenhuma função atribuída</h4>
                  <p class="text-xs text-slate-400">O voluntário "${escapeHTML(state.scheduleVolunteerSearch)}" não está escalado em nenhuma função nesta data.</p>
                  <button type="button" onclick="clearScheduleVolunteerSearch()" class="px-3.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">Exibir todas as funções</button>
                </div>
              `;
            }
          }
          return categories.map(category => {
          let roles = state.roles.filter(r => r.category === category);
          if (schedVolunteerQuery) {
            roles = roles.filter(role => {
              const assign = sched.assignments.find(a => a.roleId === role.id);
              const assignedMember = assign ? getMemberById(assign.memberId) : null;
              return assignedMember && (
                (assignedMember.name || '').toLowerCase().includes(schedVolunteerQuery) ||
                (assignedMember.nickname || '').toLowerCase().includes(schedVolunteerQuery)
              );
            });
            if (roles.length === 0) return '';
          }
          const catConfirmed = roles.filter(r => sched.assignments.some(a => a.roleId === r.id && a.status === 'confirmed')).length;
          return `
            <div class="space-y-3">
              <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-800/80">
                <div class="flex items-center gap-2">
                  <span class="w-1.5 h-4 rounded-full bg-amber-400"></span>
                  <h3 class="text-xs font-display font-bold uppercase tracking-wider text-slate-200">${category}</h3>
                </div>
                <span class="text-[11px] text-slate-400 font-medium">${roles.length} ${roles.length === 1 ? 'função' : 'funções'} • <strong class="text-emerald-400">${catConfirmed} OK</strong></span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                ${roles.map(role => {
                  const assign = sched.assignments.find(a => a.roleId === role.id);
                  const assignedMember = assign ? getMemberById(assign.memberId) : null;
                  const isCurrentUser = assignedMember && assignedMember.id === state.activeMemberId;
                  const isSearchedVolunteer = schedVolunteerQuery && assignedMember && (
                    (assignedMember.name || '').toLowerCase().includes(schedVolunteerQuery) ||
                    (assignedMember.nickname || '').toLowerCase().includes(schedVolunteerQuery)
                  );

                  // Sort members alphabetically so specialists and others appear in A-Z order
                  const skilledMembers = state.members.filter(m => m.skills.includes(role.id))
                    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));
                  const otherMembers = state.members.filter(m => !m.skills.includes(role.id))
                    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));

                  const statusBadge = !assign
                    ? `<span class="text-[10px] px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 whitespace-nowrap shrink-0">Vaga Aberta</span>`
                    : assign.status === 'confirmed'
                    ? `<span class="text-[10px] px-2.5 py-0.5 rounded-full badge-theme-emerald font-bold whitespace-nowrap shrink-0">✓ Confirmado</span>`
                    : assign.status === 'swap_requested'
                    ? `<span class="text-[10px] px-2.5 py-0.5 rounded-full badge-theme-rose font-bold whitespace-nowrap shrink-0">⚠ Troca</span>`
                    : `<span class="text-[10px] px-2.5 py-0.5 rounded-full badge-theme-amber font-bold whitespace-nowrap shrink-0">⏳ Pendente</span>`;

                  return `
                    <div class="p-4 rounded-2xl border flex flex-col justify-between gap-3 transition ${
                      isSearchedVolunteer
                        ? 'bg-amber-950/30 border-amber-500/60 ring-1 ring-amber-400/40'
                        : isCurrentUser
                        ? 'bg-cyan-950/35 border-cyan-400/50 ring-1 ring-cyan-400/30'
                        : 'bg-slate-900/75 border-slate-800/90 hover:border-slate-700'
                    }">
                      <!-- Cabeçalho da Função (Título + Status em 1 linha limpa) -->
                      <div class="flex items-start justify-between gap-2">
                        <div class="flex items-center gap-2.5 min-w-0">
                          <div class="w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${role.badgeClass}">
                            <i data-lucide="${role.icon}" class="w-4 h-4"></i>
                          </div>
                          <div class="min-w-0">
                            <div class="flex items-center gap-1.5">
                              <h4 class="text-xs sm:text-sm font-display font-bold text-white truncate">${role.shortName}</h4>
                              ${isSearchedVolunteer ? `<span class="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 shrink-0">LOCALIZADO</span>` : ''}
                              ${isCurrentUser ? `<span class="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-cyan-400 text-slate-950 shrink-0">VOCÊ</span>` : ''}
                            </div>
                            <p class="text-[11px] text-slate-400 truncate">${role.station}</p>
                          </div>
                        </div>
                        ${statusBadge}
                      </div>

                      ${isDirector ? `
                        <!-- Seletor de Voluntário em Largura Total (Nome 100% Legível) -->
                        <div class="space-y-2.5">
                          <div class="flex items-center gap-2">
                            ${assignedMember ? renderMemberAvatar(assignedMember, 'w-8 h-8 rounded-xl text-[10px]', false) : ''}
                            <select
                              onchange="updateAssignment('${sched.id}', '${role.id}', this.value)"
                              class="flex-1 min-w-0 bg-slate-950/90 border border-slate-700/80 focus:border-amber-400 rounded-xl px-3 py-2 text-xs font-semibold text-slate-100 focus:outline-none">
                              <option value="">-- Selecionar Voluntário --</option>
                              <optgroup label="★ Especialistas na Função (${skilledMembers.length})">
                                ${skilledMembers.map(m => {
                                  const blk = isMemberBlockedOnDate(m, sched.date);
                                  return `
                                    <option value="${m.id}" ${assignedMember?.id === m.id ? 'selected' : ''}>
                                      ${escapeHTML(m.name)}${blk ? ` 🚫 (${escapeHTML(blk.reason)})` : ''}
                                    </option>
                                  `;
                                }).join('')}
                              </optgroup>
                              <optgroup label="Outros Membros da Equipe">
                                ${otherMembers.map(m => {
                                  const blk = isMemberBlockedOnDate(m, sched.date);
                                  return `
                                    <option value="${m.id}" ${assignedMember?.id === m.id ? 'selected' : ''}>
                                      ${escapeHTML(m.name)}${blk ? ` 🚫 (${escapeHTML(blk.reason)})` : ''}
                                    </option>
                                  `;
                                }).join('')}
                              </optgroup>
                            </select>
                          </div>

                          ${assign ? `
                            <!-- Barra de Ações Limpa e Organizada -->
                            <div class="flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
                              <button
                                type="button"
                                onclick="toggleAssignmentStatus('${sched.id}', '${role.id}', '${assign.status === 'confirmed' ? 'pending' : 'confirmed'}')"
                                title="Alternar confirmação"
                                class="no-btn-scale flex-1 py-1.5 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 transition ${
                                  assign.status === 'confirmed'
                                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                                    : 'border-slate-700 bg-slate-800/90 text-slate-200 hover:border-emerald-500/40 hover:text-emerald-300'
                                }">
                                <i data-lucide="check" class="w-3.5 h-3.5"></i>
                                <span>${assign.status === 'confirmed' ? 'Confirmado' : 'Confirmar'}</span>
                              </button>
                              ${assignedMember ? `
                                <button
                                  type="button"
                                  onclick="sendIndividualWhatsAppReminder('${sched.id}', '${role.id}', '${assignedMember.id}')"
                                  title="Enviar lembrete no WhatsApp de ${escapeHTML(assignedMember.name)}"
                                  class="no-btn-scale py-1.5 px-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 text-[11px] font-bold flex items-center gap-1 transition">
                                  <i data-lucide="send" class="w-3.5 h-3.5"></i>
                                  <span>Avisar</span>
                                </button>
                              ` : ''}
                              <button
                                type="button"
                                onclick="removeVolunteerAssignment('${sched.id}', '${role.id}')"
                                title="Remover ${escapeHTML(assignedMember ? assignedMember.name : 'voluntário')} desta função"
                                class="no-btn-scale p-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/25 transition shrink-0">
                                <i data-lucide="user-minus" class="w-3.5 h-3.5"></i>
                              </button>
                            </div>
                          ` : ''}
                        </div>
                      ` : `
                        <!-- Team Member Read/Self-Checkin View -->
                        <div class="mt-2 pt-2 border-t border-slate-800/70 flex items-center justify-between">
                          ${assignedMember ? `
                            <div class="flex items-center gap-2">
                              ${renderMemberAvatar(assignedMember, 'w-7 h-7 rounded-full text-[10px]', false)}
                              <span class="text-xs font-semibold text-slate-200">${escapeHTML(assignedMember.name)}</span>
                            </div>
                          ` : `
                            <span class="text-xs italic text-slate-500">Aguardando escalação</span>
                          `}

                          ${isCurrentUser ? `
                            <div class="flex items-center gap-1.5">
                              ${assign.status !== 'confirmed' ? `
                                <button
                                  onclick="toggleAssignmentStatus('${sched.id}', '${role.id}', 'confirmed')"
                                  class="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold text-[11px] hover:bg-emerald-400 transition">
                                  Confirmar
                                </button>
                              ` : ''}
                              <button
                                onclick="promptSwapRequest('${sched.id}', '${role.id}')"
                                class="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-amber-300 text-[11px] border border-slate-700 transition">
                                Pedir Troca
                              </button>
                            </div>
                          ` : assign?.status === 'swap_requested' ? `
                            <button
                              onclick="takeOverSwapAssignment('${sched.id}', '${role.id}')"
                              class="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] shadow-sm transition">
                              🔄 Assumir Vaga (+50 XP)
                            </button>
                          ` : ''}
                        </div>
                      `}

                      ${assign?.swapNote ? `
                        <div class="mt-2 px-2.5 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-[11px] text-rose-200 flex items-center justify-between gap-2">
                          <span><strong>Motivo da troca:</strong> ${escapeHTML(assign.swapNote)}</span>
                          ${!isCurrentUser ? `
                            <button
                              onclick="takeOverSwapAssignment('${sched.id}', '${role.id}')"
                              class="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold text-[10px] shrink-0">
                              Cobrir Escala (+50 XP)
                            </button>
                          ` : ''}
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('');
      })()}
      </div>

      <!-- Hub Operacional do Culto: Conflitos, Reservas Standby (1 Clique), Mural de Avisos e Turnos (Montagem -> Culto -> Desmontagem) -->
      ${renderScheduleOperationsHub(sched, isDirector)}
    </div>
  `;
}

// ============================================================================
// ABA 2: MINHA ESCALA & CHECK-IN (VISÃO INDIVIDUAL DO MEMBRO DA EQUIPE)
// ============================================================================

function renderMyAreaTab() {
  const loggedUser = getLoggedInUser();
  const canManage = isPrivilegedUser(loggedUser);
  const member = canManage ? (getMemberById(state.activeMemberId) || loggedUser || state.members[0]) : loggedUser;
  if (!member) return '';

  // Find all schedules where this member is assigned
  const mySchedules = [];
  state.schedules.forEach(sched => {
    sched.assignments.forEach(assign => {
      if (assign.memberId === member.id) {
        mySchedules.push({
          schedule: sched,
          assignment: assign,
          role: getRoleById(assign.roleId)
        });
      }
    });
  });

  const confirmedTotal = mySchedules.filter(item => item.assignment.status === 'confirmed').length;
  const pendingTotal = mySchedules.filter(item => item.assignment.status === 'pending').length;

  return `
    <div class="space-y-6 animate-view">
      
      <!-- Personal Futuristic Pass Card -->
      <div class="glass-panel rounded-3xl p-6 border border-cyan-500/30 relative overflow-hidden">
        <div class="absolute -right-10 -bottom-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div class="flex items-center gap-4">
            ${renderMemberAvatar(member, 'w-16 h-16 sm:w-20 sm:h-20 rounded-3xl text-2xl', true)}
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Credencial Digital AD Mídia
                </span>
                ${getRoleTypeBadge(member.roleType)}
                ${renderStarRatingWidget(member, false)}
                <button
                  onclick="openMemberModal('${member.id}')"
                  class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 transition">
                  <i data-lucide="user-cog" class="w-3 h-3"></i>
                  <span>Editar Dados do Perfil</span>
                </button>
                <button
                  onclick="openQrModal('${member.id}')"
                  class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 transition">
                  <i data-lucide="qr-code" class="w-3 h-3"></i>
                  <span>Meu QR Code</span>
                </button>
                <button
                  onclick="triggerQuickPhotoUpload('${member.id}')"
                  class="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 transition">
                  <i data-lucide="camera" class="w-3 h-3"></i>
                  <span>${member.photoUrl ? 'Atualizar Foto' : 'Subir Foto'}</span>
                </button>
                ${member.photoUrl ? `
                  <button
                    onclick="openCropperForMemberPhoto('${member.id}')"
                    title="Ajustar enquadramento e zoom da foto de perfil"
                    class="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 transition">
                    <i data-lucide="crop" class="w-3 h-3"></i>
                    <span>Redimensionar Foto</span>
                  </button>
                ` : ''}
                <span class="text-xs text-emerald-300 font-medium">${escapeHTML(member.email || '')}</span>
                ${member.phone ? `<span class="text-xs text-slate-400">• ${escapeHTML(member.phone)}</span>` : ''}
              </div>
              <h1 class="text-2xl sm:text-3xl font-display font-extrabold text-white mt-1">${escapeHTML(member.name)}</h1>
              <p class="text-xs sm:text-sm text-amber-300 font-medium">${escapeHTML(member.title)} • Disponibilidade: ${escapeHTML(member.availability)}</p>
              
              <!-- Member's registered functions -->
              <div class="flex flex-wrap gap-1.5 mt-3">
                ${member.skills.map(skillId => {
                  const r = getRoleById(skillId);
                  return `
                    <span class="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg border ${r.badgeClass}">
                      <i data-lucide="${r.icon}" class="w-3 h-3"></i>
                      ${r.shortName}
                    </span>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- Stats for this member -->
          <div class="grid grid-cols-3 gap-3 shrink-0">
            <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
              <span class="text-2xl font-display font-extrabold text-white">${mySchedules.length}</span>
              <span class="block text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">Escalas</span>
            </div>
            <div class="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center">
              <span class="text-2xl font-display font-extrabold text-emerald-300">${confirmedTotal}</span>
              <span class="block text-[10px] uppercase tracking-wider text-emerald-200/80 mt-0.5">Confirmadas</span>
            </div>
            <div class="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center">
              <span class="text-2xl font-display font-extrabold text-amber-300">${pendingTotal}</span>
              <span class="block text-[10px] uppercase tracking-wider text-amber-200/80 mt-0.5">Pendentes</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Credencial Digital QR Code (Modelo Mobile SkalaCrew) -->
      ${renderSkalaMobileQrCard(member)}

      <!-- VOLUTS FEATURE: Bloqueio de Datas / Indisponibilidade & Mural de Substituições -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        <!-- Bloqueio de Datas (Dias que NÃO posso servir) -->
        <div class="glass-panel rounded-3xl p-5 border border-rose-500/30 space-y-3.5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-300">
                <i data-lucide="calendar-x-2" class="w-5 h-5"></i>
              </div>
              <div>
                <h3 class="text-sm font-display font-extrabold text-white">Minhas Indisponibilidades (Estilo Voluts)</h3>
                <p class="text-[11px] text-slate-400">Informe datas em que você NÃO poderá servir para bloquear na escala</p>
              </div>
            </div>
            <span class="text-xs font-bold text-rose-300 bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20">
              ${(member.blockedDates || []).length} bloqueios
            </span>
          </div>

          <form onsubmit="handleAddBlockedDate(event, '${member.id}')" class="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              id="block-date-input"
              type="date"
              required
              class="sm:col-span-4 bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-400" />
            <input
              id="block-reason-input"
              type="text"
              placeholder="Motivo (Ex: Viagem, Plantão, Prova...)"
              class="sm:col-span-5 bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-400" />
            <button
              type="submit"
              class="sm:col-span-3 py-2 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/40 font-bold text-xs transition">
              + Bloquear Data
            </button>
          </form>

          <div class="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            ${(member.blockedDates || []).length === 0 ? `
              <p class="text-xs text-slate-500 italic py-2">Você está disponível para todas as datas no momento.</p>
            ` : (member.blockedDates || []).map(b => {
              const fd = formatDateBR(b.date);
              return `
                <div class="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <strong class="text-rose-300">${fd.full}/${fd.year}</strong>
                    <span class="text-slate-400 ml-1.5">— ${escapeHTML(b.reason)}</span>
                  </div>
                  <button
                    onclick="removeBlockedDate('${member.id}', '${b.id}')"
                    class="text-[11px] text-slate-400 hover:text-emerald-300 px-2 py-0.5 rounded bg-slate-800">
                    Liberar Data
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Bolsa de Substituição (Vagas abertas por pedidos de troca com +50 XP Bônus) -->
        ${(() => {
          const openSwaps = [];
          state.schedules.forEach(s => {
            s.assignments.forEach(a => {
              if (a.status === 'swap_requested' && a.memberId !== member.id) {
                openSwaps.push({ schedule: s, assign: a, role: getRoleById(a.roleId), requester: getMemberById(a.memberId) });
              }
            });
          });

          return `
            <div class="glass-panel rounded-3xl p-5 border border-amber-500/30 space-y-3.5">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2.5">
                  <div class="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300">
                    <i data-lucide="repeat" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-display font-extrabold text-white">Bolsa de Substituição (+50 XP Bônus)</h3>
                    <p class="text-[11px] text-slate-400">Colegas que pediram troca e precisam de cobertura no culto</p>
                  </div>
                </div>
                <span class="text-xs font-bold text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                  ${openSwaps.length} abertas
                </span>
              </div>

              <div class="space-y-2 max-h-48 overflow-y-auto pr-1">
                ${openSwaps.length === 0 ? `
                  <p class="text-xs text-slate-500 italic py-4 text-center">Nenhum pedido de substituição aberto no momento.</p>
                ` : openSwaps.map(item => {
                  const fd = formatDateBR(item.schedule.date);
                  return `
                    <div class="p-3 rounded-2xl bg-slate-900/80 border border-amber-500/30 flex items-center justify-between gap-2">
                      <div>
                        <span class="text-[10px] font-bold text-amber-300 uppercase block">${fd.full} • ${escapeHTML(item.schedule.title)}</span>
                        <h4 class="text-xs font-bold text-white">${escapeHTML(item.role.name)}</h4>
                        <p class="text-[11px] text-slate-400">Pedido por: ${escapeHTML(item.requester?.name || 'Voluntário')} (${escapeHTML(item.assign.swapNote || 'Troca')})</p>
                      </div>
                      <button
                        onclick="takeOverSwapAssignment('${item.schedule.id}', '${item.role.id}')"
                        class="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shrink-0 shadow-sm transition">
                        Assumir (+50 XP)
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        })()}
      </div>

      <!-- Storyboard in Team View (Highlighting the Member's Primary Role) -->
      ${(() => {
        const nextMySched = mySchedules[0]?.schedule || state.schedules[0];
        const myRoleInSched = mySchedules[0]?.role?.id || member.skills[0];
        return nextMySched ? renderStoryboardPanel(nextMySched, state.mode === 'director', myRoleInSched) : '';
      })()}

      <!-- List of Member's Upcoming Assignments -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-display font-bold text-white flex items-center gap-2">
            <i data-lucide="Sparkles" class="w-5 h-5 text-cyan-400"></i>
            <span>Onde você vai trabalhar nos próximos cultos</span>
          </h2>
          <span class="text-xs text-slate-400">
            ${canManage ? 'Modo Liderança: você pode alternar voluntários no topo' : '🔒 Visão exclusiva e privada do seu usuário'}
          </span>
        </div>

        ${mySchedules.length === 0 ? `
          <div class="glass-panel rounded-3xl p-10 text-center space-y-3">
            <div class="w-12 h-12 rounded-2xl bg-slate-800/80 flex items-center justify-center mx-auto text-slate-400">
              <i data-lucide="calendar-off" class="w-6 h-6"></i>
            </div>
            <h3 class="text-base font-bold text-white">Você ainda não está escalado(a) nos cultos atuais</h3>
            <p class="text-xs text-slate-400 max-w-md mx-auto">
              Consulte a aba "Central de Escalas" para ver o quadro completo da igreja ou fale com o Diretor de Mídia.
            </p>
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${mySchedules.map(({ schedule, assignment, role }) => {
              const d = formatDateBR(schedule.date);
              const teammates = schedule.assignments
                .filter(a => a.memberId !== member.id)
                .map(a => ({ member: getMemberById(a.memberId), role: getRoleById(a.roleId) }))
                .filter(item => item.member);

              return `
                <div class="glass-panel rounded-3xl p-5 border ${
                  assignment.status === 'confirmed'
                    ? 'border-emerald-500/35'
                    : assignment.status === 'swap_requested'
                    ? 'border-rose-500/40'
                    : 'border-cyan-500/35'
                } flex flex-col justify-between space-y-4">
                  
                  <div>
                    <!-- Top Date & Status -->
                    <div class="flex items-center justify-between gap-2 mb-3">
                      <span class="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                        <i data-lucide="calendar" class="w-3.5 h-3.5"></i>
                        ${d.full}
                      </span>
                      ${assignment.status === 'confirmed' ? `
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          ✓ Presença Confirmada
                        </span>
                      ` : assignment.status === 'swap_requested' ? `
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          ⚠ Troca Solicitada
                        </span>
                      ` : `
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          ⏳ Aguardando Seu Check-in
                        </span>
                      `}
                    </div>

                    <h3 class="text-xl font-display font-extrabold text-white">${schedule.title}</h3>
                    <p class="text-xs text-slate-400 mt-0.5">${schedule.location}</p>

                    <!-- Highlighted Assigned Role Box -->
                    <div class="mt-4 p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-start gap-3.5">
                      <div class="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${role.badgeClass}">
                        <i data-lucide="${role.icon}" class="w-5 h-5"></i>
                      </div>
                      <div>
                        <span class="text-[10px] uppercase font-bold tracking-wider text-cyan-400 block">Sua Função Escalada</span>
                        <h4 class="text-base font-display font-bold text-white">${role.name}</h4>
                        <p class="text-xs text-amber-300 font-medium mt-0.5">📍 Posição / Estação: ${role.station}</p>
                        <p class="text-[11px] text-slate-400 mt-1">${role.description}</p>
                      </div>
                    </div>

                    <!-- Schedule Timing & Dress Code -->
                    <div class="grid grid-cols-2 gap-2.5 mt-3 text-xs">
                      <div class="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
                        <span class="text-[10px] text-slate-400 block">Chegada / Briefing</span>
                        <strong class="text-amber-300">${schedule.callTime} (Início ${schedule.startTime})</strong>
                      </div>
                      <div class="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
                        <span class="text-[10px] text-slate-400 block">Dress Code</span>
                        <strong class="text-slate-200 truncate block">${schedule.dressCode}</strong>
                      </div>
                    </div>

                    <!-- Who works with you -->
                    <div class="mt-3 pt-3 border-t border-slate-800/70">
                      <span class="text-[10px] uppercase tracking-wider text-slate-400 block mb-1.5">
                        Equipe escalada com você (${teammates.length} colegas):
                      </span>
                      <div class="flex flex-wrap gap-1.5">
                        ${teammates.slice(0, 6).map(t => `
                          <span class="text-[11px] px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-800">
                            <strong>${t.role.shortName}:</strong> ${t.member.name.split(' ')[0]}
                          </span>
                        `).join('')}
                        ${teammates.length > 6 ? `<span class="text-[11px] text-cyan-400">+${teammates.length - 6} mais</span>` : ''}
                      </div>
                    </div>

                    <!-- Checklist de Equipamentos & Pós-Culto -->
                    <div class="mt-3 pt-3 border-t border-slate-800/70 space-y-1.5">
                      <span class="text-[10px] uppercase tracking-wider font-bold text-cyan-300 block">
                        📋 Checklist Operacional do Culto:
                      </span>
                      ${ROLE_CHECKLIST_ITEMS.default.map(chk => {
                        const isChecked = Array.isArray(assignment.checkedItems) && assignment.checkedItems.includes(chk.id);
                        return `
                          <label class="flex items-center gap-2 text-xs text-slate-300 cursor-pointer hover:text-white">
                            <input
                              type="checkbox"
                              ${isChecked ? 'checked' : ''}
                              onchange="toggleChecklistItem('${schedule.id}', '${role.id}', '${chk.id}')"
                              class="rounded border-slate-600 text-emerald-500 bg-slate-900" />
                            <span class="${isChecked ? 'line-through text-emerald-300' : ''}">${chk.label}</span>
                          </label>
                        `;
                      }).join('')}
                    </div>
                  </div>

                  <!-- Check-in & Swap Buttons -->
                  <div class="pt-3 border-t border-slate-800 flex items-center gap-2.5">
                    <button
                      onclick="toggleAssignmentStatus('${schedule.id}', '${role.id}', 'confirmed')"
                      class="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-xs transition ${
                        assignment.status === 'confirmed'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                      }">
                      <i data-lucide="check-circle" class="w-4 h-4"></i>
                      <span>${assignment.status === 'confirmed' ? 'Presença Confirmada' : 'Confirmar Minha Presença'}</span>
                    </button>

                    <button
                      onclick="promptSwapRequest('${schedule.id}', '${role.id}')"
                      class="py-2.5 px-3.5 rounded-xl bg-slate-800/90 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 text-xs font-semibold transition">
                      Solicitar Troca
                    </button>
                  </div>

                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

// ============================================================================
// ABA 3: DIRETÓRIO DE MEMBROS DA EQUIPE (20+ PESSOAS)
// ============================================================================

function renderMembersTab() {
  const loggedUser = getLoggedInUser();
  const logged = loggedUser;
  const effectiveUser = getEffectiveUser();
  const canManage = isPrivilegedUser(loggedUser) || isPrivilegedUser(effectiveUser);
  const canViewMembers = canManage || (typeof hasMemberPermission === 'function' && hasMemberPermission(loggedUser, 'viewMembers'));
  if (!canViewMembers) {
    return renderMyAreaTab();
  }
  const isDirector = (state.mode === 'director' && isPrivilegedUser(loggedUser)) || canManage;
  const cfg = getSystemConfig();

  const totalMembersCount = state.members.length;
  const canMarkCount = state.members.filter(m => m.canMarkAttendance || m.roleType === 'developer' || m.roleType === 'director' || m.roleType === 'leader').length;
  const evaluatedByRoleCount = state.members.filter(m => getMemberRolePerformance(m).bestRole !== null).length;
  const withPhotoCount = state.members.filter(m => Boolean(m.photoUrl)).length;
  const quickFilter = state.memberQuickFilter || 'all';

  const memQuery = (state.memberSearch || '').toLowerCase().trim();
  const filteredMembers = state.members.filter(m => {
    if (quickFilter === 'can_mark' && !(m.canMarkAttendance || m.roleType === 'developer' || m.roleType === 'director' || m.roleType === 'leader')) return false;
    if (quickFilter === 'evaluated' && !getMemberRolePerformance(m).bestRole) return false;
    if (quickFilter === 'with_photo' && !m.photoUrl) return false;

    const matchesSearch = !memQuery ||
      (m.name || '').toLowerCase().includes(memQuery) ||
      (m.nickname || '').toLowerCase().includes(memQuery) ||
      (m.title || '').toLowerCase().includes(memQuery) ||
      (m.congregation || '').toLowerCase().includes(memQuery) ||
      (m.email || '').toLowerCase().includes(memQuery);
    const matchesRole = state.roleFilter === 'all' || (m.skills || []).includes(state.roleFilter);
    return matchesSearch && matchesRole;
  });

  const sortedMembers = sortItemsByCriteria(
    filteredMembers,
    state.memberSort || 'name_asc',
    m => m.name,
    m => m.createdAt || m.id
  );

  return `
    <div class="space-y-5 animate-view">
      <!-- Breadcrumb + Título + Ações (Modelo MIEADI) -->
      <div class="space-y-2">
        <div class="text-[11px] text-slate-500 flex items-center gap-1.5">
          <span>${escapeHTML(cfg.appName || 'AD MÍDIA HUB')}</span>
          <span>›</span>
          <span class="text-slate-300 font-semibold">Voluntários</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="text-xl sm:text-2xl font-display font-extrabold text-white flex items-center gap-2.5">
              <i data-lucide="users" class="w-6 h-6 text-slate-300"></i>
              <span>Gerenciamento de Voluntários</span>
            </h1>
            <p class="text-xs text-slate-400 mt-0.5">
              Gerencie equipe, permissões, avaliações gerais e por função • ${totalMembersCount} voluntários cadastrados
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onclick="copyAllMembersAccessForGroup()"
              title="Copiar lista com link, login e senha de todos os voluntários para o grupo do WhatsApp"
              class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs transition">
              <i data-lucide="share-2" class="w-3.5 h-3.5 text-emerald-400"></i>
              <span>Copiar Acessos</span>
            </button>
            <button
              type="button"
              onclick="openMemberModal()"
              class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm transition">
              <i data-lucide="plus" class="w-4 h-4"></i>
              <span>Novo Voluntário</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Fila de Aprovação de Novos Cadastros (Lista de Espera) -->
      ${renderPendingRegistrationsPanel()}

      <!-- 5 KPI Cards Horizontais (Modelo MIEADI) -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        ${[
          { k: 'all', label: 'Total Voluntários', val: totalMembersCount, icon: 'users', tone: 'bg-blue-500/15 border-blue-500/25 text-blue-400' },
          { k: 'can_mark', label: 'Marcam Frequência', val: canMarkCount, icon: 'shield-check', tone: 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400' },
          { k: 'evaluated', label: 'Aval. por Função', val: evaluatedByRoleCount, icon: 'award', tone: 'bg-amber-500/15 border-amber-500/25 text-amber-400' },
          { k: 'with_photo', label: 'Com Foto Perfil', val: withPhotoCount, icon: 'camera', tone: 'bg-indigo-500/15 border-indigo-500/25 text-indigo-400' },
          { k: 'filtered_info', label: 'Na Tela Agora', val: sortedMembers.length, icon: 'filter', tone: 'bg-teal-500/15 border-teal-500/25 text-teal-400', readonly: true }
        ].map(kpi => `
          <button
            type="button"
            onclick="${kpi.readonly ? '' : `state.memberQuickFilter = '${kpi.k}'; renderApp();`}"
            class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
              !kpi.readonly && quickFilter === kpi.k
                ? 'bg-slate-900/95 border-amber-500 ring-1 ring-amber-500/40 shadow'
                : 'bg-slate-900/60 border-slate-800/90 hover:border-slate-700'
            }">
            <div class="min-w-0">
              <span class="block text-[11px] font-medium text-slate-400 truncate">${kpi.label}</span>
              <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${kpi.val}</span>
            </div>
            <span class="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${kpi.tone}">
              <i data-lucide="${kpi.icon}" class="w-4 h-4"></i>
            </span>
          </button>
        `).join('')}
      </div>

      <!-- Barra Filtros e Busca (Modelo MIEADI) -->
      <div class="glass-panel rounded-2xl p-4 border border-slate-800/90 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 text-xs font-bold text-slate-200">
            <i data-lucide="filter" class="w-3.5 h-3.5 text-slate-400"></i>
            <span>Filtros e Busca</span>
          </div>
          ${(state.memberSearch || state.roleFilter !== 'all' || quickFilter !== 'all') ? `
            <button
              type="button"
              onclick="state.memberSearch = ''; state.roleFilter = 'all'; state.memberQuickFilter = 'all'; renderApp();"
              class="no-btn-scale text-[11px] text-amber-400 hover:underline font-bold">
              Limpar filtros
            </button>
          ` : ''}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          <div class="md:col-span-6 flex items-center gap-1.5">
            <div class="relative flex-1">
              <i data-lucide="search" class="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"></i>
              <input
                id="member-search-input"
                type="text"
                placeholder="Buscar por nome, cargo, email ou congregação..."
                value="${escapeHTML(state.memberSearch || '')}"
                onkeydown="if(event.key === 'Enter') executeMemberSearch();"
                class="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500/60 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none">
            </div>
            <button
              type="button"
              onclick="executeMemberSearch()"
              class="no-btn-scale px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 transition shrink-0">
              <i data-lucide="search" class="w-3.5 h-3.5"></i>
              <span>Pesquisar</span>
            </button>
          </div>

          <div class="md:col-span-3">
            <select
              onchange="state.roleFilter = this.value; renderApp();"
              class="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none">
              <option value="all" ${state.roleFilter === 'all' ? 'selected' : ''}>Todas as Funções (${state.roles.length})</option>
              ${state.roles.map(r => `
                <option value="${r.id}" ${state.roleFilter === r.id ? 'selected' : ''}>${escapeHTML(r.shortName)}</option>
              `).join('')}
            </select>
          </div>

          <div class="md:col-span-3 flex items-center gap-2">
            <select
              id="member-sort-select"
              onchange="state.memberSort = this.value; renderApp();"
              class="flex-1 min-w-0 bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none font-semibold">
              <option value="name_asc" ${(state.memberSort || 'name_asc') === 'name_asc' ? 'selected' : ''}>Nome (A a Z)</option>
              <option value="name_desc" ${state.memberSort === 'name_desc' ? 'selected' : ''}>Nome (Z a A)</option>
              <option value="date_desc" ${state.memberSort === 'date_desc' ? 'selected' : ''}>Recentes</option>
              <option value="date_asc" ${state.memberSort === 'date_asc' ? 'selected' : ''}>Antigos</option>
            </select>

            <!-- Alternar Grade / Lista (Modelo MIEADI) -->
            <div class="inline-flex items-center rounded-xl bg-slate-950/90 border border-slate-800 p-0.5 shrink-0">
              <button
                type="button"
                onclick="state.memberViewMode = 'grid'; renderApp();"
                title="Visualização em Grade"
                class="no-btn-scale p-1.5 rounded-lg transition ${(state.memberViewMode || 'grid') === 'grid' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}">
                <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>
              </button>
              <button
                type="button"
                onclick="state.memberViewMode = 'list'; renderApp();"
                title="Visualização em Lista"
                class="no-btn-scale p-1.5 rounded-lg transition ${state.memberViewMode === 'list' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}">
                <i data-lucide="list" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Contador + Expandir/Recolher Todos (Modelo MIEADI) -->
      ${(() => {
        const allExpanded = sortedMembers.length > 0 && sortedMembers.every(m => !!state.memberExpandedIds[m.id]);
        const anyExpanded = sortedMembers.some(m => !!state.memberExpandedIds[m.id]);
        return `
          <div class="flex items-center justify-between px-1 text-xs text-slate-400">
            <span><strong class="text-slate-200">${sortedMembers.length}</strong> de ${totalMembersCount} voluntários encontrados</span>
            ${sortedMembers.length > 0 ? `
              <button
                type="button"
                onclick="${anyExpanded ? 'collapseAllMemberCards()' : 'expandAllMemberCards()'}"
                class="no-btn-scale inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition">
                <i data-lucide="${anyExpanded ? 'chevron-up' : 'chevron-down'}" class="w-3.5 h-3.5"></i>
                <span>${anyExpanded ? 'Recolher todos' : (allExpanded ? 'Recolher todos' : 'Expandir todos')}</span>
              </button>
            ` : ''}
          </div>
        `;
      })()}

      ${filteredMembers.length === 0 ? `
        <div class="glass-panel rounded-3xl p-8 border border-slate-800 text-center space-y-3">
          <div class="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto">
            <i data-lucide="user-x" class="w-6 h-6"></i>
          </div>
          <h3 class="text-base font-bold text-white">Nenhum voluntário encontrado</h3>
          <p class="text-xs text-slate-400">Nenhum voluntário correspondente ao termo "${escapeHTML(state.memberSearch)}" foi localizado.</p>
          <button onclick="clearMemberSearch()" class="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs">Limpar Pesquisa</button>
        </div>
      ` : ''}

      <!-- Cards Compactos Expansíveis (Modelo MIEADI) -->
      <div class="${state.memberViewMode === 'list' ? 'flex flex-col gap-2.5' : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 items-start'}">
        ${sortedMembers.map(member => {
          const isExpanded = !!state.memberExpandedIds[member.id];
          const scheduledCount = state.schedules.reduce(
            (acc, s) => acc + (s.assignments.some(a => a.memberId === member.id) ? 1 : 0),
            0
          );
          const roleLabel = member.roleType === 'developer'
            ? 'Desenvolvedor'
            : member.roleType === 'director'
              ? 'Diretor'
              : member.roleType === 'leader'
                ? 'Líder'
                : 'Voluntário';
          const shortCode = member.memberCardNumber
            ? `#${member.memberCardNumber}`
            : `${(member.skills || []).length} ${(member.skills || []).length === 1 ? 'função' : 'funções'}`;

          return `
            <div class="rounded-2xl border transition-all duration-200 ${
              isExpanded
                ? 'bg-slate-900/95 border-blue-500/60 ring-1 ring-blue-500/25 shadow-lg'
                : 'bg-slate-900/65 border-slate-800/90 hover:border-slate-700'
            }">
              <!-- Cabeçalho Compacto (Sempre visível — clique para expandir/recolher) -->
              <div
                onclick="toggleMemberCard('${member.id}')"
                role="button"
                tabindex="0"
                class="px-3.5 py-3 flex items-center justify-between gap-2.5 cursor-pointer select-none">
                <div class="flex items-center gap-3 min-w-0 flex-1">
                  <div class="shrink-0" onclick="event.stopPropagation()">
                    ${renderMemberAvatar(member, 'w-9 h-9 rounded-full text-xs', isExpanded)}
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-1.5 min-w-0">
                      <h3 class="font-display font-bold text-xs sm:text-sm text-white uppercase tracking-tight truncate">${escapeHTML(member.name)}</h3>
                    </div>
                    <div class="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 truncate">
                      <span class="inline-flex items-center gap-1 text-slate-300 font-medium">
                        <i data-lucide="user" class="w-3 h-3 text-slate-500"></i>
                        ${roleLabel}
                      </span>
                      <span class="text-slate-600">•</span>
                      <span class="font-mono text-slate-500 truncate">${escapeHTML(shortCode)}</span>
                      ${member.canMarkAttendance || member.roleType === 'developer' || member.roleType === 'director'
                        ? `<span class="text-emerald-400 font-bold" title="Autorizado a marcar frequência">✓</span>`
                        : ''}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onclick="event.stopPropagation(); toggleMemberCard('${member.id}');"
                  title="${isExpanded ? 'Recolher informações' : 'Expandir informações'}"
                  class="no-btn-scale p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition shrink-0">
                  <i data-lucide="${isExpanded ? 'chevron-up' : 'chevron-down'}" class="w-4 h-4"></i>
                </button>
              </div>

              ${isExpanded ? `
                <!-- Corpo Expandido (Detalhes, Avaliações, Funções e Ações) -->
                <div class="px-4 pb-4 pt-3 border-t border-slate-800/80 space-y-3.5">
                  <!-- Dados de Contato e Identificação -->
                  <div class="space-y-1 text-xs">
                    <div class="flex flex-wrap items-center gap-1.5 mb-1.5">
                      ${member.nickname ? `<span class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40">"${escapeHTML(member.nickname)}"</span>` : ''}
                      ${getRoleTypeBadge(member.roleType)}
                      ${member.canMarkAttendance || member.roleType === 'developer' || member.roleType === 'director'
                        ? `<span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">✓ Marca Frequência</span>`
                        : ''}
                    </div>
                    ${member.title ? `<p class="text-[11px] text-cyan-300 font-semibold">${escapeHTML(member.title)}</p>` : ''}
                    <p class="text-[11px] text-slate-300 flex items-center gap-1.5 truncate">
                      <i data-lucide="mail" class="w-3.5 h-3.5 text-slate-500 shrink-0"></i>
                      <span class="truncate">${escapeHTML(member.email || 'Sem Gmail cadastrado')}</span>
                    </p>
                    ${member.phone ? `
                      <p class="text-[11px] text-slate-300 flex items-center gap-1.5">
                        <i data-lucide="phone" class="w-3.5 h-3.5 text-slate-500 shrink-0"></i>
                        <span>${escapeHTML(member.phone)}</span>
                      </p>
                    ` : ''}
                    ${member.congregation ? `
                      <p class="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <i data-lucide="church" class="w-3.5 h-3.5 text-slate-500 shrink-0"></i>
                        <span><strong class="text-slate-200">${escapeHTML(member.congregation)}</strong> ${member.age ? `• ${escapeHTML(member.age)}` : ''} ${member.experienceTime ? `• ${escapeHTML(member.experienceTime)}` : ''}</span>
                      </p>
                    ` : ''}
                    ${member.birthDate ? `
                      <p class="text-[11px] text-pink-300 flex items-center gap-1.5">
                        <i data-lucide="cake" class="w-3.5 h-3.5 text-pink-400 shrink-0"></i>
                        <span>Nascimento: <strong>${member.birthDate.split('-').reverse().join('/')}</strong></span>
                      </p>
                    ` : ''}
                    ${member.memberCardNumber ? `
                      <p class="text-[11px] text-blue-400 font-mono font-bold flex items-center gap-1.5">
                        <i data-lucide="id-card" class="w-3.5 h-3.5 text-blue-400 shrink-0"></i>
                        <span>Credencial: ${escapeHTML(member.memberCardNumber)}</span>
                      </p>
                    ` : ''}
                  </div>

                  <!-- Barra de Ações (Modelo MIEADI) -->
                  <div class="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-slate-800/80">
                    <button
                      type="button"
                      onclick="openMemberModal('${member.id}')"
                      title="Editar dados do perfil, Gmail, senha e funções"
                      class="no-btn-scale flex-1 min-w-[90px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-100 border border-slate-700 text-xs font-bold transition">
                      <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onclick="sendMemberAccessViaWhatsApp('${member.id}')"
                      title="Enviar Login, Senha e Link direto no WhatsApp deste voluntário"
                      class="no-btn-scale inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition">
                      <i data-lucide="send" class="w-3.5 h-3.5"></i>
                      <span>WhatsApp</span>
                    </button>
                    ${canEvaluateVolunteers() ? `
                      <button
                        type="button"
                        onclick="openEvaluationModal('${member.id}')"
                        title="Avaliar Voluntário (0 a 10 Estrelas)"
                        class="no-btn-scale inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-extrabold transition">
                        <i data-lucide="star" class="w-3.5 h-3.5"></i>
                        <span>Avaliar</span>
                      </button>
                    ` : ''}
                    <button
                      type="button"
                      onclick="openQrModal('${member.id}')"
                      title="Gerar / Ver QR Code de Frequência"
                      class="no-btn-scale p-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/35 transition">
                      <i data-lucide="qr-code" class="w-3.5 h-3.5"></i>
                    </button>
                    ${isPrivilegedUser(loggedUser) ? `
                      <button
                        type="button"
                        onclick="openMemberPermissionsModal('${member.id}')"
                        title="Gerenciar permissões de frequência e telas extras para este voluntário"
                        class="no-btn-scale px-2.5 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/35 text-[11px] font-bold inline-flex items-center gap-1 transition">
                        <i data-lucide="key-round" class="w-3.5 h-3.5"></i>
                        <span>Permissões</span>
                      </button>
                    ` : ''}
                    ${(loggedUser?.roleType === 'developer' || loggedUser?.roleType === 'director') && member.roleType !== 'developer' && member.roleType !== 'director' ? `
                      <button
                        type="button"
                        onclick="toggleMemberAttendancePermission('${member.id}')"
                        title="Permitir ou bloquear marcação de frequência no QR Code"
                        class="no-btn-scale px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border inline-flex items-center gap-1 transition ${
                          member.canMarkAttendance
                            ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50 hover:bg-rose-500/20 hover:text-rose-200'
                            : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:border-emerald-400/50 hover:text-emerald-300'
                        }">
                        <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
                        <span>${member.canMarkAttendance ? '✓ Frequência' : '+ Frequência'}</span>
                      </button>
                    ` : ''}
                    ${isDirector ? `
                      <button
                        type="button"
                        onclick="deleteMember('${member.id}')"
                        title="Remover membro"
                        class="no-btn-scale p-1.5 rounded-xl bg-slate-800/90 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-700 transition">
                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                      </button>
                    ` : ''}
                  </div>

                  <!-- Avaliação Geral & Por Função -->
                  <div>
                    ${renderStarRatingWidget(member, canManage)}
                  </div>

                  <!-- Funções Habilitadas (clicáveis para avaliar por função) -->
                  <div>
                    <span class="text-[10px] uppercase tracking-wider text-slate-400 block mb-1.5">
                      ${canManage ? 'Funções Habilitadas (clique para avaliar por função):' : 'Funções Habilitadas:'}
                    </span>
                    <div class="flex flex-wrap gap-1.5">
                      ${(() => {
                        const perf = getMemberRolePerformance(member);
                        const perfById = {};
                        perf.byRole.forEach(p => { perfById[p.roleId] = p; });
                        return (member.skills || []).map(skillId => {
                          const role = getRoleById(skillId);
                          const rp = perfById[skillId];
                          const isBest = perf.bestRole && perf.bestRole.roleId === skillId;
                          const scoreLabel = rp
                            ? `<span class="ml-1 px-1.5 py-0.2 rounded bg-black/30 font-extrabold ${isBest ? 'text-emerald-300' : 'text-amber-300'}">${isBest ? '🏆 ' : '★ '}${rp.avg.toFixed(1)}</span>`
                            : (canManage ? `<span class="ml-1 opacity-75 text-[10px]">• ★</span>` : '');
                          if (canManage) {
                            return `
                              <button
                                type="button"
                                onclick="openEvaluationModal('${member.id}', 'role', '${skillId}')"
                                title="Clique para avaliar ${escapeHTML(member.name)} na função ${escapeHTML(role.shortName)}"
                                class="no-btn-scale inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg border hover:brightness-110 active:scale-95 transition cursor-pointer ${role.badgeClass}">
                                <i data-lucide="${role.icon}" class="w-3 h-3"></i>
                                <span>${escapeHTML(role.shortName)}</span>
                                ${scoreLabel}
                              </button>
                            `;
                          }
                          return `
                            <span class="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg border ${role.badgeClass}">
                              <i data-lucide="${role.icon}" class="w-3 h-3"></i>
                              <span>${escapeHTML(role.shortName)}</span>
                              ${scoreLabel}
                            </span>
                          `;
                        }).join('');
                      })()}
                    </div>
                  </div>

                  <div class="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                    <span class="text-slate-400 truncate">
                      <strong class="text-slate-200">Disponibilidade:</strong> ${escapeHTML(member.availability || 'Todos os cultos')}
                    </span>
                    <button
                      type="button"
                      onclick="setActiveMember('${member.id}', 'my_area');"
                      class="no-btn-scale text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 shrink-0 ml-2">
                      <span>${scheduledCount} escalas</span>
                      <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function toggleMemberCard(memberId) {
  if (!state.memberExpandedIds) state.memberExpandedIds = {};
  state.memberExpandedIds[memberId] = !state.memberExpandedIds[memberId];
  renderApp();
}

function expandAllMemberCards() {
  state.memberExpandedIds = {};
  state.members.forEach(m => { state.memberExpandedIds[m.id] = true; });
  renderApp();
}

function collapseAllMemberCards() {
  state.memberExpandedIds = {};
  renderApp();
}

// ============================================================================
// ABA 4: MAPA DE FUNÇÕES OPERACIONAIS DA MÍDIA
// ============================================================================

function setRoleSearch(value) {
  state.roleSearch = value || '';
  renderApp();
  const el = document.getElementById('role-search-input');
  if (el) {
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }
}

function renderRolesTab() {
  const loggedUser = getLoggedInUser();
  const isDirector = isPrivilegedUser(loggedUser) && state.mode === 'director';
  const cfg = getSystemConfig();
  const categories = [...new Set(state.roles.map(r => r.category).filter(Boolean))];
  const activeCat = state.roleCategoryFilter || 'all';
  const searchTerm = (state.roleSearch || '').trim().toLowerCase();

  const filteredRoles = state.roles.filter(r => {
    const matchCat = activeCat === 'all' || r.category === activeCat;
    const matchSearch = !searchTerm ||
      (r.name || '').toLowerCase().includes(searchTerm) ||
      (r.shortName || '').toLowerCase().includes(searchTerm) ||
      (r.station || '').toLowerCase().includes(searchTerm) ||
      (r.description || '').toLowerCase().includes(searchTerm) ||
      (r.category || '').toLowerCase().includes(searchTerm);
    return matchCat && matchSearch;
  });

  const visibleCategories = [...new Set(filteredRoles.map(r => r.category).filter(Boolean))];
  const kpiTones = [
    { icon: 'layers', tone: 'bg-blue-500/15 border-blue-500/25 text-blue-400' },
    { icon: 'radio', tone: 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400' },
    { icon: 'camera', tone: 'bg-amber-500/15 border-amber-500/25 text-amber-400' },
    { icon: 'sparkles', tone: 'bg-indigo-500/15 border-indigo-500/25 text-indigo-400' },
    { icon: 'shield', tone: 'bg-teal-500/15 border-teal-500/25 text-teal-400' }
  ];

  const kpiCards = [
    {
      key: 'all',
      label: 'Total de Funções',
      val: state.roles.length,
      icon: kpiTones[0].icon,
      tone: kpiTones[0].tone
    },
    ...categories.slice(0, 4).map((cat, idx) => ({
      key: cat,
      label: cat,
      val: state.roles.filter(r => r.category === cat).length,
      icon: kpiTones[(idx + 1) % kpiTones.length].icon,
      tone: kpiTones[(idx + 1) % kpiTones.length].tone
    }))
  ];

  return `
    <div class="space-y-4 animate-view">
      <!-- Breadcrumb & Cabeçalho (Modelo MIEADI) -->
      <div class="space-y-1.5">
        <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <span>${escapeHTML(cfg.appName)}</span>
          <i data-lucide="chevron-right" class="w-3 h-3"></i>
          <span class="text-slate-300">Funções & Estações</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="text-xl sm:text-2xl font-display font-extrabold text-white flex items-center gap-2.5">
              <i data-lucide="clapperboard" class="w-6 h-6 text-slate-300"></i>
              <span>Estações & Funções da Mídia</span>
            </h1>
            <p class="text-xs text-slate-400 mt-0.5">
              Estrutura operacional de funções, estações e atribuições da mídia • ${state.roles.length} funções em ${categories.length} categorias
            </p>
          </div>

          ${isDirector ? `
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onclick="openRoleModal()"
                class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm transition">
                <i data-lucide="plus" class="w-4 h-4"></i>
                <span>Nova Função</span>
              </button>
            </div>
          ` : ''}
        </div>
      </div>

      <!-- Fila de Aprovação de Novos Cadastros (Lista de Espera) -->
      ${renderPendingRegistrationsPanel()}

      <!-- 5 KPI Cards Horizontais (Modelo MIEADI) -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        ${kpiCards.map(kpi => {
          const isActive = activeCat === kpi.key;
          return `
            <button
              type="button"
              onclick="state.roleCategoryFilter = '${escapeHTML(kpi.key).replace(/'/g, "\\'")}'; renderApp();"
              class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
                isActive
                  ? 'bg-slate-900/95 border-amber-500 ring-1 ring-amber-500/40 shadow'
                  : 'bg-slate-900/60 border-slate-800/90 hover:border-slate-700'
              }">
              <div class="min-w-0">
                <span class="block text-[11px] font-medium text-slate-400 truncate">${escapeHTML(kpi.label)}</span>
                <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${kpi.val}</span>
              </div>
              <span class="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${kpi.tone}">
                <i data-lucide="${kpi.icon}" class="w-4 h-4"></i>
              </span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Barra Filtros e Busca (Modelo MIEADI) -->
      <div class="glass-panel rounded-2xl p-4 border border-slate-800/90 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 text-xs font-bold text-slate-200">
            <i data-lucide="filter" class="w-3.5 h-3.5 text-slate-400"></i>
            <span>Filtros e Busca</span>
          </div>
          ${(searchTerm || activeCat !== 'all') ? `
            <button
              type="button"
              onclick="state.roleSearch = ''; state.roleCategoryFilter = 'all'; renderApp();"
              class="no-btn-scale text-[11px] text-amber-400 hover:underline font-bold">
              Limpar filtros
            </button>
          ` : ''}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          <div class="md:col-span-8 relative">
            <i data-lucide="search" class="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input
              id="role-search-input"
              type="text"
              placeholder="Buscar por função, estação, categoria ou descrição..."
              value="${escapeHTML(state.roleSearch || '')}"
              oninput="setRoleSearch(this.value)"
              class="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500/60 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none">
          </div>

          <div class="md:col-span-4 flex items-center gap-2">
            <select
              onchange="state.roleCategoryFilter = this.value; renderApp();"
              class="flex-1 min-w-0 bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none">
              <option value="all" ${activeCat === 'all' ? 'selected' : ''}>Todas as Categorias (${categories.length})</option>
              ${categories.map(cat => `
                <option value="${escapeHTML(cat)}" ${activeCat === cat ? 'selected' : ''}>${escapeHTML(cat)} (${state.roles.filter(r => r.category === cat).length})</option>
              `).join('')}
            </select>

            <!-- Alternar Grade / Lista (Modelo MIEADI) -->
            <div class="inline-flex items-center rounded-xl bg-slate-950/90 border border-slate-800 p-0.5 shrink-0">
              <button
                type="button"
                onclick="state.roleViewMode = 'grid'; renderApp();"
                title="Visualização em Grade"
                class="no-btn-scale p-1.5 rounded-lg transition ${(state.roleViewMode || 'grid') === 'grid' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}">
                <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>
              </button>
              <button
                type="button"
                onclick="state.roleViewMode = 'list'; renderApp();"
                title="Visualização em Lista"
                class="no-btn-scale p-1.5 rounded-lg transition ${state.roleViewMode === 'list' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}">
                <i data-lucide="list" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Contador + Expandir/Recolher Todos (Modelo MIEADI) -->
      ${(() => {
        const anyExpanded = filteredRoles.some(r => !!(state.roleExpandedIds && state.roleExpandedIds[r.id]));
        return `
          <div class="flex items-center justify-between px-1 text-xs text-slate-400">
            <span><strong class="text-slate-200">${filteredRoles.length}</strong> de ${state.roles.length} funções encontradas</span>
            ${filteredRoles.length > 0 ? `
              <button
                type="button"
                onclick="${anyExpanded ? 'collapseAllRoleCards()' : 'expandAllRoleCards()'}"
                class="no-btn-scale inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition">
                <i data-lucide="${anyExpanded ? 'chevron-up' : 'chevron-down'}" class="w-3.5 h-3.5"></i>
                <span>${anyExpanded ? 'Recolher todos' : 'Expandir todos'}</span>
              </button>
            ` : ''}
          </div>
        `;
      })()}

      ${filteredRoles.length === 0 ? `
        <div class="glass-panel rounded-2xl p-8 border border-slate-800 text-center space-y-2">
          <div class="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto">
            <i data-lucide="search-x" class="w-6 h-6"></i>
          </div>
          <h3 class="text-sm font-bold text-white">Nenhuma função encontrada</h3>
          <p class="text-xs text-slate-400">Tente ajustar os filtros ou a busca acima.</p>
        </div>
      ` : visibleCategories.map(cat => {
        const roles = filteredRoles.filter(r => r.category === cat);
        return `
          <div class="space-y-2.5">
            <div class="flex items-center justify-between px-1">
              <h2 class="text-xs font-display font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-cyan-400"></span>
                <span>${escapeHTML(cat)}</span>
              </h2>
              <span class="text-[11px] text-slate-500 font-semibold">${roles.length} ${roles.length === 1 ? 'função' : 'funções'}</span>
            </div>

            <div class="${state.roleViewMode === 'list' ? 'flex flex-col gap-2.5' : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 items-start'}">
              ${roles.map(role => {
                const qualified = state.members.filter(m => (m.skills || []).includes(role.id));
                const isExpanded = !!(state.roleExpandedIds && state.roleExpandedIds[role.id]);
                return `
                  <div class="rounded-2xl border transition-all duration-200 ${
                    isExpanded
                      ? 'bg-slate-900/95 border-blue-500/60 ring-1 ring-blue-500/25 shadow-lg'
                      : 'bg-slate-900/65 border-slate-800/90 hover:border-slate-700'
                  }">
                    <!-- Cabeçalho Compacto (Modelo MIEADI — clique para expandir/recolher) -->
                    <div
                      onclick="toggleRoleCard('${role.id}')"
                      role="button"
                      tabindex="0"
                      class="px-3.5 py-3 flex items-center justify-between gap-2.5 cursor-pointer select-none">
                      <div class="flex items-center gap-3 min-w-0 flex-1">
                        <div class="w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${role.badgeClass}">
                          <i data-lucide="${role.icon || inferRoleIcon(role)}" class="w-4 h-4"></i>
                        </div>
                        <div class="min-w-0 flex-1">
                          <h3 class="font-display font-bold text-xs sm:text-sm text-white uppercase tracking-tight truncate">${escapeHTML(role.name)}</h3>
                          <div class="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 truncate">
                            <span class="text-amber-300/90 font-medium truncate">📍 ${escapeHTML(role.station || 'Templo Sede')}</span>
                            <span class="text-slate-600">•</span>
                            <span class="font-mono text-slate-400 shrink-0">${qualified.length} hab.</span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onclick="event.stopPropagation(); toggleRoleCard('${role.id}');"
                        title="${isExpanded ? 'Recolher informações' : 'Expandir informações'}"
                        class="no-btn-scale p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition shrink-0">
                        <i data-lucide="${isExpanded ? 'chevron-up' : 'chevron-down'}" class="w-4 h-4"></i>
                      </button>
                    </div>

                    ${isExpanded ? `
                      <!-- Corpo Expandido -->
                      <div class="px-4 pb-4 pt-3 border-t border-slate-800/80 space-y-3">
                        <p class="text-xs text-slate-300 leading-relaxed">${escapeHTML(role.description || 'Sem descrição cadastrada.')}</p>

                        ${isDirector ? `
                          <div class="pt-2.5 border-t border-slate-800/80">
                            <span class="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1.5">Equipe habilitada (${qualified.length}):</span>
                            <div class="flex flex-wrap gap-1.5">
                              ${qualified.length > 0 ? qualified.map(m => `
                                <span class="text-[11px] px-2 py-0.5 rounded-lg bg-slate-950/90 text-slate-200 border border-slate-800">
                                  ${escapeHTML(m.name)}
                                </span>
                              `).join('') : `<span class="text-[11px] italic text-slate-500">Nenhum membro vinculado ainda</span>`}
                            </div>
                          </div>

                          <div class="flex items-center gap-2 pt-2.5 border-t border-slate-800/80">
                            <button
                              type="button"
                              onclick="openRoleModal('${role.id}')"
                              title="Editar função"
                              class="no-btn-scale flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-100 border border-slate-700 text-xs font-bold transition">
                              <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                              <span>Editar</span>
                            </button>
                            <button
                              type="button"
                              onclick="deleteRole('${role.id}')"
                              title="Excluir função"
                              class="no-btn-scale p-1.5 rounded-xl bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-700 transition">
                              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                            </button>
                          </div>
                        ` : ''}
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function toggleRoleCard(roleId) {
  if (!state.roleExpandedIds) state.roleExpandedIds = {};
  state.roleExpandedIds[roleId] = !state.roleExpandedIds[roleId];
  renderApp();
}

function expandAllRoleCards() {
  state.roleExpandedIds = {};
  state.roles.forEach(r => { state.roleExpandedIds[r.id] = true; });
  renderApp();
}

function collapseAllRoleCards() {
  state.roleExpandedIds = {};
  renderApp();
}

// ============================================================================
// ABA 5: RANKING COMPLETO & GAMIFICAÇÃO DA EQUIPE
// ============================================================================

function renderRankingTab() {
  const loggedUser = getLoggedInUser();
  const canManage = isPrivilegedUser(loggedUser);
  const isDirector = canManage;
  const isDev = isDeveloperUser(loggedUser);
  const cfg = getSystemConfig();
  const rankings = getRankingsList();
  const top3 = rankings.slice(0, 3);
  const totalXp = rankings.reduce((acc, r) => acc + (r.xp || 0), 0);
  const totalPresences = rankings.reduce((acc, r) => acc + (r.presences || 0), 0);

  return `
    <div class="space-y-4 animate-view">
      <!-- Breadcrumb + Cabeçalho (Modelo MIEADI) -->
      <div class="space-y-1.5">
        <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <span>${escapeHTML(cfg.appName)}</span>
          <i data-lucide="chevron-right" class="w-3 h-3"></i>
          <span class="text-slate-300">Destaques & Equipe</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="text-xl sm:text-2xl font-display font-extrabold text-white flex items-center gap-2.5">
              <i data-lucide="trophy" class="w-6 h-6 text-amber-400"></i>
              <span>Destaques & Ranking da Equipe</span>
            </h1>
            <p class="text-xs text-slate-400 mt-0.5">
              Frequência QR (+150 XP), Check-in de Escala (+120 XP) e Avaliação por Estrelas (+30 XP/estrela)
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            ${isDev ? `
              <button
                type="button"
                onclick="openDevXpModal()"
                title="Exclusivo do Desenvolvedor Fernando Santana: alterar, somar, subtrair ou zerar XP"
                class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-extrabold text-xs shadow-sm transition">
                <i data-lucide="sliders" class="w-3.5 h-3.5"></i>
                <span>Alterar / Limpar XP (Dev)</span>
              </button>
              <button
                type="button"
                onclick="resetAllMembersXP()"
                title="Exclusivo do Desenvolvedor Fernando Santana: zerar XP, estrelas e histórico"
                class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 font-bold text-xs transition">
                <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                <span>Zerar Tudo (Dev)</span>
              </button>
            ` : ''}
          </div>
        </div>
      </div>

      <!-- 4 KPI Cards Horizontais (Modelo MIEADI) -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        ${[
          { label: 'Participantes', val: rankings.length, icon: 'users', tone: 'bg-blue-500/15 border-blue-500/25 text-blue-400' },
          { label: 'Líder Atual', val: top3[0] ? top3[0].member.name.split(' ')[0] : '—', icon: 'crown', tone: 'bg-amber-500/15 border-amber-500/25 text-amber-400' },
          { label: 'Presenças QR', val: totalPresences, icon: 'qr-code', tone: 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400' },
          { label: 'XP Acumulado', val: totalXp, icon: 'flame', tone: 'bg-indigo-500/15 border-indigo-500/25 text-indigo-400' }
        ].map(kpi => `
          <div class="rounded-2xl p-3.5 bg-slate-900/65 border border-slate-800/90 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <span class="block text-[11px] font-medium text-slate-400 truncate">${kpi.label}</span>
              <span class="block text-xl sm:text-2xl font-display font-extrabold text-white mt-1 leading-none truncate">${kpi.val}</span>
            </div>
            <span class="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${kpi.tone}">
              <i data-lucide="${kpi.icon}" class="w-4 h-4"></i>
            </span>
          </div>
        `).join('')}
      </div>

      <!-- Top 3 Podium Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
        ${top3.map((item, idx) => {
          const rankLabels = ['🥇 1º LUGAR — CAMPEÃO DE ASSIDUIDADE', '🥈 2º LUGAR — VICE-LÍDER', '🥉 3º LUGAR — DESTAQUE'];
          const cardBorders = [
            'border-amber-500/60 bg-amber-500/10 shadow',
            'border-slate-400/40 bg-slate-800/60 shadow',
            'border-amber-600/40 bg-amber-600/10 shadow'
          ];

          return `
            <div class="glass-panel rounded-3xl p-6 border ${cardBorders[idx]} flex flex-col justify-between space-y-4 relative overflow-hidden">
              <div>
                <div class="flex items-center justify-between gap-2 mb-4">
                  <span class="text-xs font-extrabold tracking-wider uppercase ${idx === 0 ? 'text-amber-300' : 'text-cyan-300'}">
                    ${rankLabels[idx]}
                  </span>
                  <span class="px-3 py-1 rounded-full text-xs font-display font-extrabold bg-slate-950/90 text-amber-300 border border-amber-500/40">
                    ${item.xp} XP
                  </span>
                </div>

                <div class="flex items-center gap-4">
                  ${renderMemberAvatar(item.member, 'w-16 h-16 rounded-2xl text-xl', true)}
                  <div>
                    <h3 class="text-lg font-display font-extrabold text-white">${escapeHTML(item.member.name)}</h3>
                    <p class="text-xs text-slate-300">${escapeHTML(item.member.title)}</p>
                    <span class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border mt-1.5 ${item.badge.color}">
                      <i data-lucide="${item.badge.icon}" class="w-3 h-3"></i>
                      ${escapeHTML(item.badge.title)}
                    </span>
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-3 gap-2 pt-3 border-t border-slate-800/80 text-center">
                <div class="p-2 rounded-xl bg-slate-950/60">
                  <span class="text-base font-display font-extrabold text-white">${item.totalParticipations}</span>
                  <span class="block text-[10px] text-slate-400">Cultos Totais</span>
                </div>
                <div class="p-2 rounded-xl bg-slate-950/60">
                  <span class="text-base font-display font-extrabold text-emerald-300">${item.currentConfirmed}</span>
                  <span class="block text-[10px] text-slate-400">Confirmados</span>
                </div>
                <div class="p-2 rounded-xl bg-slate-950/60">
                  <span class="text-base font-display font-extrabold text-cyan-300">${item.member.skills.length}</span>
                  <span class="block text-[10px] text-slate-400">Funções</span>
                </div>
              </div>

              ${isDirector ? `
                <button
                  onclick="awardBonusParticipation('${item.member.id}', 100)"
                  class="w-full py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35 text-xs font-bold flex items-center justify-center gap-1.5 transition">
                  <i data-lucide="award" class="w-3.5 h-3.5"></i>
                  <span>Premiar +1 Participação (+100 XP)</span>
                </button>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>

      <!-- Complete Leaderboard Table -->
      <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-slate-800/90 space-y-4">
        <h2 class="text-base font-display font-bold text-white flex items-center gap-2">
          <i data-lucide="list-ordered" class="w-5 h-5 text-cyan-400"></i>
          <span>Classificação Geral dos ${rankings.length} Integrantes da Mídia</span>
        </h2>

        <div class="space-y-2.5">
          ${rankings.map((item, idx) => {
            const isMe = item.member.id === state.activeMemberId;
            return `
              <div class="p-3.5 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isMe
                  ? 'bg-cyan-950/35 border-cyan-400/60 ring-1 ring-cyan-400/30'
                  : 'bg-slate-900/70 border-slate-800/80 hover:border-slate-700'
              }">
                <div class="flex items-center gap-3.5">
                  <div class="w-9 h-9 rounded-xl flex items-center justify-center font-display font-extrabold text-sm ${
                    idx === 0
                      ? 'bg-amber-400 text-slate-950'
                      : idx === 1
                      ? 'bg-slate-300 text-slate-950'
                      : idx === 2
                      ? 'bg-orange-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }">
                    #${idx + 1}
                  </div>

                  ${renderMemberAvatar(item.member, 'w-10 h-10 rounded-xl text-xs', false)}

                  <div>
                    <div class="flex flex-wrap items-center gap-2">
                      <h4 class="text-sm font-bold text-white">${escapeHTML(item.member.name)}</h4>
                      ${isMe ? `<span class="text-[9px] px-1.5 py-0.5 rounded bg-cyan-400 text-slate-950 font-extrabold">VOCÊ</span>` : ''}
                      <span class="text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.badge.color}">
                        ${escapeHTML(item.badge.title)}
                      </span>
                    </div>
                    <p class="text-xs text-slate-400">${escapeHTML(item.member.title)}</p>
                  </div>
                </div>

                <div class="flex flex-wrap items-center justify-between sm:justify-end gap-4">
                  <div class="text-right">
                    <span class="text-xs font-bold text-slate-200 block">🔥 ${item.totalParticipations} cultos participados</span>
                    <span class="text-[11px] text-emerald-300">${item.currentConfirmed} escalas confirmadas no mês</span>
                  </div>

                  <div class="px-3 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-cyan-300 font-display font-extrabold text-sm min-w-[90px] text-center">
                    ${item.xp} XP
                  </div>

                  ${isDev ? `
                    <button
                      type="button"
                      onclick="openDevXpModal('${item.member.id}')"
                      title="Exclusivo Dev Fernando: alterar ou limpar XP deste voluntário"
                      class="no-btn-scale px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1 shadow-sm transition">
                      <i data-lucide="sliders" class="w-3.5 h-3.5"></i>
                      <span>XP</span>
                    </button>
                  ` : ''}

                  ${canEvaluateVolunteers() ? `
                    <button
                      type="button"
                      onclick="openEvaluationModal('${item.member.id}')"
                      title="Avaliar Voluntário (0 a 10 Estrelas)"
                      class="no-btn-scale px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-extrabold flex items-center gap-1 transition">
                      <i data-lucide="star" class="w-3.5 h-3.5"></i>
                      <span>Avaliar</span>
                    </button>
                  ` : ''}
                  ${isDirector ? `
                    <button
                      onclick="awardBonusParticipation('${item.member.id}', 100)"
                      title="Dar +1 participação e +100 XP"
                      class="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition">
                      +100 XP
                    </button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

// ============================================================================
// ABA 6: CONTROLE DE FREQUÊNCIA POR QR CODE (GERADOR & LEITOR)
// ============================================================================

function renderAttendanceTab() {
  const loggedUser = getLoggedInUser();
  const logged = loggedUser;
  const effectiveUser = getEffectiveUser();
  const canManage = isPrivilegedUser(loggedUser) || isPrivilegedUser(effectiveUser);
  const canMark = canMarkAttendanceUser(effectiveUser);
  const myMember = effectiveUser || loggedUser || state.members[0];

  // Collect all attendance logs across members
  const allLogs = [];
  state.members.forEach(m => {
    (m.attendanceLogs || []).forEach(log => {
      allLogs.push({ member: m, log });
    });
  });
  allLogs.sort((a, b) => (b.log.id || '').localeCompare(a.log.id || ''));

  const visibleLogs = (canMark || canManage) ? allLogs : allLogs.filter(item => item.member.id === myMember?.id);

  const attQuery = (state.attendanceVolunteerSearch || '').toLowerCase().trim();
  const attSort = state.attendanceSort || 'name_asc';

  let displayedAttendanceMembers = attQuery
    ? state.members.filter(m =>
        (m.name || '').toLowerCase().includes(attQuery) ||
        (m.nickname || '').toLowerCase().includes(attQuery) ||
        (m.qrToken || '').toLowerCase().includes(attQuery) ||
        (m.title || '').toLowerCase().includes(attQuery)
      )
    : [...state.members];

  displayedAttendanceMembers = sortItemsByCriteria(
    displayedAttendanceMembers,
    attSort,
    m => m.name,
    m => m.createdAt || m.id
  );

  let displayedHistoryLogs = attQuery
    ? visibleLogs.filter(item =>
        (item.member?.name || '').toLowerCase().includes(attQuery) ||
        (item.member?.nickname || '').toLowerCase().includes(attQuery) ||
        (item.log?.eventTitle || '').toLowerCase().includes(attQuery)
      )
    : [...visibleLogs];

  displayedHistoryLogs = sortItemsByCriteria(
    displayedHistoryLogs,
    attSort,
    item => item.member?.name,
    item => (item.log?.date ? `${item.log.date}T${item.log.time || '00:00'}` : item.member?.createdAt)
  );

  const cfg = getSystemConfig();
  const todayIso = getTodayIsoLocal();
  const todayCount = visibleLogs.filter(item => (item.log?.date || '').startsWith(todayIso)).length;

  return `
    <div class="space-y-4 animate-view">
      <!-- Breadcrumb + Cabeçalho (Modelo MIEADI) -->
      <div class="space-y-1.5">
        <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <span>${escapeHTML(cfg.appName)}</span>
          <i data-lucide="chevron-right" class="w-3 h-3"></i>
          <span class="text-slate-300">Frequência & QR Code</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="text-xl sm:text-2xl font-display font-extrabold text-white flex items-center gap-2.5">
              <i data-lucide="qr-code" class="w-6 h-6 text-emerald-400"></i>
              <span>Controle de Frequência por QR Code</span>
            </h1>
            <p class="text-xs text-slate-400 mt-0.5">
              Check-in digital vinculado ao culto selecionado • +150 XP por presença registrada
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onclick="openQrModal('${myMember.id}')"
              class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs transition">
              <i data-lucide="qr-code" class="w-3.5 h-3.5 text-amber-400"></i>
              <span>Meu QR Code</span>
            </button>
            ${canMark ? `
              <button
                type="button"
                onclick="openScanAttendanceModal()"
                class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs shadow-sm transition">
                <i data-lucide="scan-line" class="w-4 h-4"></i>
                <span>Ativar Câmera QR</span>
              </button>
            ` : ''}
          </div>
        </div>
      </div>

      <!-- 4 KPI Cards Horizontais (Modelo MIEADI) -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        ${[
          { label: 'Presentes Hoje', val: todayCount, icon: 'user-check', tone: 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400' },
          { label: 'Total Registros', val: visibleLogs.length, icon: 'clipboard-check', tone: 'bg-blue-500/15 border-blue-500/25 text-blue-400' },
          { label: 'Equipe Cadastrada', val: state.members.length, icon: 'users', tone: 'bg-amber-500/15 border-amber-500/25 text-amber-400' },
          { label: 'XP por Presença', val: '+150', icon: 'zap', tone: 'bg-indigo-500/15 border-indigo-500/25 text-indigo-400' }
        ].map(kpi => `
          <div class="rounded-2xl p-3.5 bg-slate-900/65 border border-slate-800/90 flex items-center justify-between gap-2">
            <div>
              <span class="block text-[11px] font-medium text-slate-400">${kpi.label}</span>
              <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${kpi.val}</span>
            </div>
            <span class="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${kpi.tone}">
              <i data-lucide="${kpi.icon}" class="w-4 h-4"></i>
            </span>
          </div>
        `).join('')}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <!-- Left Column: My Personal QR Pass Card -->
        <div class="lg:col-span-5 xl:col-span-4 space-y-4">
          <div class="glass-panel rounded-3xl p-6 border border-amber-500/30 text-center space-y-4">
            <div class="flex items-center justify-center gap-3">
              ${renderMemberAvatar(myMember, 'w-12 h-12 rounded-2xl text-sm', false)}
              <div class="text-left">
                <span class="text-[10px] uppercase tracking-wider text-amber-400 font-bold block">Credencial do Voluntário</span>
                <h3 class="text-lg font-display font-extrabold text-white">${escapeHTML(myMember.name)}</h3>
                <p class="text-xs text-slate-400">${escapeHTML(myMember.title)}</p>
              </div>
            </div>

            <div class="p-4 rounded-2xl bg-white border-4 border-amber-400/80 inline-block mx-auto shadow-2xl">
              <img
                src="${getQrCodeImageUrl(myMember.qrToken, 240)}"
                alt="QR Code ${escapeHTML(myMember.name)}"
                class="w-48 h-48 mx-auto rounded-lg block" />
            </div>

            <div>
              <span class="text-[10px] uppercase tracking-wider text-slate-400 block">Código Único do Voluntário</span>
              <code class="text-xs font-mono font-bold text-amber-300 bg-slate-900 px-3 py-1 rounded-lg border border-slate-800 inline-block mt-1">
                ${escapeHTML(myMember.qrToken)}
              </code>
            </div>

            <button
              type="button"
              onclick="downloadMemberQrBadgeImage('${myMember.id}')"
              class="w-full py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition">
              <i data-lucide="download" class="w-4 h-4"></i>
              <span>Salvar Cartão de Credencial (PNG)</span>
            </button>

            <p class="text-xs text-slate-400">
              Apresente este QR Code ao líder na chegada ao culto para registrar sua presença e pontualidade no evento.
            </p>
          </div>
        </div>

        <!-- Right Column: Scanner & Attendance Control (For Director / Leader / Authorized) or Personal Log -->
        <div class="lg:col-span-7 xl:col-span-8 space-y-6">
          ${canMark ? `
            <div class="glass-panel rounded-3xl p-6 border border-amber-500/35 space-y-4">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div>
                  <h2 class="text-lg font-display font-extrabold text-white flex items-center gap-2">
                    <i data-lucide="scan-line" class="w-5 h-5 text-amber-400"></i>
                    <span>Leitor de QR Code (Exclusivo Direção / Autorizados)</span>
                  </h2>
                  <p class="text-xs text-slate-400">Selecione o culto do dia e escaneie ou valide o QR Code dos voluntários</p>
                </div>

                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    onclick="startCameraQrScanner()"
                    class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-lg transition">
                    <i data-lucide="camera" class="w-4 h-4"></i>
                    <span>Abrir Câmera QR</span>
                  </button>
                  <button
                    type="button"
                    onclick="stopCameraQrScanner()"
                    class="px-2.5 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs">
                    Fechar
                  </button>
                </div>
              </div>

              <!-- Camera Viewport -->
              <div id="qr-camera-reader" class="hidden rounded-2xl overflow-hidden border border-cyan-500/40 bg-black max-w-sm mx-auto"></div>

              <!-- Select Culto/Evento Reference (OBRIGATÓRIO) -->
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Culto / Evento do Dia (Obrigatório)</span>
                  <span class="text-[10px] text-amber-400 font-semibold">* Presença vinculada ao evento</span>
                </label>
                <select
                  id="attendance-schedule-select"
                  class="w-full bg-slate-900/90 border border-amber-500/40 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400">
                  ${state.schedules.length === 0 ? '<option value="">Nenhum culto cadastrado ainda</option>' : ''}
                  ${state.schedules.map(s => `
                    <option value="${s.id}" ${s.id === state.selectedScheduleId ? 'selected' : ''}>
                      ${escapeHTML(s.title)} — ${s.date} (${s.startTime})
                    </option>
                  `).join('')}
                </select>
              </div>

              <!-- Manual / USB Barcode Scanner Input -->
              <form onsubmit="handleManualQrSubmit(event)" class="flex gap-2">
                <input
                  id="manual-qr-token-input"
                  type="text"
                  placeholder="Ler código QR (Ex: ADMIDIA-M1-FERNANDO) ou Gmail..."
                  class="flex-1 bg-slate-900/90 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400" />
                <button
                  type="submit"
                  class="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shrink-0 transition">
                  Confirmar QR
                </button>
              </form>

              <!-- Quick 1-Click QR Check-in & Evaluation List for All Members -->
              <div class="pt-3 border-t border-slate-800/80 space-y-2.5">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] uppercase tracking-wider font-bold text-cyan-300 block">
                    Cartões QR dos Voluntários Cadastrados (${displayedAttendanceMembers.length}${attQuery ? ` de ${state.members.length}` : ''}):
                  </span>
                </div>

                <!-- Barra de Pesquisa e Filtro de Ordenação da Frequência -->
                <div class="flex flex-col sm:flex-row sm:items-center gap-2">
                  <div class="flex items-center gap-2 flex-1">
                    <div class="relative flex-1">
                      <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
                      <input
                        id="attendance-volunteer-search-input"
                        type="text"
                        placeholder="Pesquisar voluntário na frequência (Ex: Wesley, Lucas)..."
                        value="${escapeHTML(state.attendanceVolunteerSearch || '')}"
                        onkeydown="if(event.key === 'Enter') executeAttendanceVolunteerSearch();"
                        class="w-full bg-slate-900/90 border border-slate-700 focus:border-emerald-400 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none">
                    </div>
                    <button
                      type="button"
                      onclick="executeAttendanceVolunteerSearch()"
                      class="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md glow-emerald transition shrink-0"
                      title="Pesquisar Voluntário na Frequência">
                      <i data-lucide="search" class="w-3.5 h-3.5"></i>
                      <span>Pesquisar</span>
                    </button>
                    ${state.attendanceVolunteerSearch ? `
                      <button
                        type="button"
                        onclick="clearAttendanceVolunteerSearch()"
                        class="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold shrink-0"
                        title="Limpar pesquisa na frequência">
                        ✕ Limpar
                      </button>
                    ` : ''}
                  </div>

                  <!-- Filtro de Ordenação da Frequência: A-Z, Z-A e Data de Registro -->
                  <div class="flex items-center gap-1.5 shrink-0">
                    <label for="attendance-sort-select" class="text-xs font-bold text-slate-400 hidden md:inline">Ordenar:</label>
                    <select
                      id="attendance-sort-select"
                      onchange="state.attendanceSort = this.value; renderApp();"
                      class="bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400 font-semibold"
                      title="Ordenar Lista de Frequência">
                      <option value="name_asc" ${(state.attendanceSort || 'name_asc') === 'name_asc' ? 'selected' : ''}>Ordem Alfabética (A a Z)</option>
                      <option value="name_desc" ${state.attendanceSort === 'name_desc' ? 'selected' : ''}>Ordem Alfabética (Z a A)</option>
                      <option value="date_desc" ${state.attendanceSort === 'date_desc' ? 'selected' : ''}>Data de Registro (Mais recentes)</option>
                      <option value="date_asc" ${state.attendanceSort === 'date_asc' ? 'selected' : ''}>Data de Registro (Mais antigos)</option>
                    </select>
                  </div>
                </div>

                ${state.attendanceVolunteerSearch ? `
                  <div class="text-[11px] text-emerald-300 font-semibold">
                    Filtrando por: "<strong>${escapeHTML(state.attendanceVolunteerSearch)}</strong>" (${displayedAttendanceMembers.length} voluntários)
                  </div>
                ` : ''}

                <div class="space-y-2 max-h-72 overflow-y-auto pr-1">
                  ${displayedAttendanceMembers.length === 0 ? `
                    <p class="text-xs text-slate-500 italic py-4 text-center">
                      Nenhum voluntário encontrado para "${escapeHTML(state.attendanceVolunteerSearch)}".
                    </p>
                  ` : displayedAttendanceMembers.map(m => {
                    const logsCount = Array.isArray(m.attendanceLogs) ? m.attendanceLogs.length : 0;
                    return `
                      <div class="p-3 rounded-2xl bg-slate-900/75 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2.5 min-w-0">
                          ${renderMemberAvatar(m, 'w-9 h-9 rounded-xl text-xs', false)}
                          <div class="min-w-0">
                            <h4 class="text-xs font-bold text-white truncate">${escapeHTML(m.name)}</h4>
                            <span class="text-[10px] font-mono text-emerald-300 block">${escapeHTML(m.qrToken)} • ${logsCount} presenças</span>
                          </div>
                        </div>

                        <div class="flex items-center gap-1.5">
                          <button
                            onclick="openQrModal('${m.id}')"
                            title="Ver QR Code do Voluntário"
                            class="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs">
                            <i data-lucide="qr-code" class="w-3.5 h-3.5"></i>
                          </button>
                          ${canEvaluateVolunteers() ? `
                            <button
                              type="button"
                              onclick="openEvaluationModal('${m.id}')"
                              class="no-btn-scale px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[11px] font-bold flex items-center gap-1">
                              <i data-lucide="star" class="w-3 h-3"></i>
                              <span>Avaliar (${m.starRating || 0}/10)</span>
                            </button>
                          ` : ''}
                          <button
                            onclick="markAttendanceByQrToken('${m.qrToken}')"
                            class="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[11px] flex items-center gap-1">
                            <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>
                            <span>Marcar Presença</span>
                          </button>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          ` : `
            <div class="glass-panel rounded-3xl p-6 border border-slate-800 text-center space-y-3">
              <div class="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                <i data-lucide="shield-alert" class="w-6 h-6"></i>
              </div>
              <h3 class="text-base font-bold text-white">Registro de Presença Restrito</h3>
              <p class="text-xs text-slate-400 max-w-md mx-auto">
                Apenas o Diretor Geral <strong>Lucas Henrique</strong>, o Desenvolvedor <strong>Fernando</strong> ou voluntários que receberam autorização expressa do Diretor podem registrar frequência via QR Code. Apresente seu QR Code ao lado na recepção do culto!
              </p>
            </div>
          `}

          <!-- Attendance History Log -->
          <div class="glass-panel rounded-3xl p-6 border border-slate-800/90 space-y-3">
            <h3 class="text-sm font-display font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <i data-lucide="history" class="w-4 h-4 text-emerald-400"></i>
              <span>Histórico de Frequências Registradas via QR Code (${displayedHistoryLogs.length})</span>
            </h3>

            ${displayedHistoryLogs.length === 0 ? `
              <p class="text-xs text-slate-500 italic py-4 text-center">
                ${attQuery ? `Nenhum registro de frequência encontrado para "${escapeHTML(state.attendanceVolunteerSearch)}".` : 'Nenhuma frequência registrada via QR Code ainda.'}
              </p>
            ` : `
              <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
                ${displayedHistoryLogs.map(({ member, log }) => `
                  <div class="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-2 text-xs">
                    <div class="flex items-center gap-2.5">
                      ${renderMemberAvatar(member, 'w-8 h-8 rounded-lg text-[10px]', false)}
                      <div>
                        <strong class="text-white block">${escapeHTML(member.name)}</strong>
                        <span class="text-[11px] text-slate-400">${escapeHTML(log.eventTitle)}</span>
                      </div>
                    </div>
                    <div class="text-right">
                      <span class="text-emerald-300 font-bold block">✓ +150 XP</span>
                      <span class="text-[10px] text-slate-400">${escapeHTML(log.date)} às ${escapeHTML(log.time)}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>

      </div>

      <!-- Relatório de Frequência & Lista para Cantina (PDF & Excel) -->
      ${canManage ? renderCanteenAndAttendanceReportGenerator() : ''}
    </div>
  `;
}

// ============================================================================
// TELA DE LOGIN VIA CONTA GMAIL (COM PRIVACIDADE DE USUÁRIOS)
// ============================================================================

function renderGmailLoginScreen() {
  const cfg = getSystemConfig();
  const loginLogoHtml = cfg.logoDataUrl
    ? `<img src="${escapeHTML(cfg.logoDataUrl)}" alt="${escapeHTML(cfg.appName)}" class="w-12 h-12 object-contain rounded-xl" />`
    : `<i data-lucide="flame" class="w-8 h-8 text-amber-400"></i>`;

  return `
    <div class="min-h-screen flex items-center justify-center p-4">
      <div class="glass-panel rounded-3xl max-w-md w-full p-7 sm:p-8 border border-cyan-500/35 space-y-6 animate-view relative overflow-hidden">
        <div class="absolute -right-12 -top-12 w-48 h-48 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none"></div>

        <div class="text-center space-y-2">
          <div class="w-16 h-16 rounded-3xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400 overflow-hidden p-1">
            ${loginLogoHtml}
          </div>
          ${cfg.churchName ? `
            <span class="inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              ${escapeHTML(cfg.churchName)}
            </span>
          ` : ''}
          <h1 class="text-2xl font-display font-extrabold text-white">${escapeHTML(cfg.appName || 'AD MÍDIA HUB')}</h1>
          <p class="text-xs text-slate-400">
            Conectado ao <strong>Banco de Dados em Nuvem</strong>. Entre com seu Gmail ou faça seu cadastro inicial na equipe.
          </p>
        </div>

        <!-- BOX 1: LOGIN CONTA GOOGLE (OAUTH) + GMAIL E SENHA -->
        <div id="gmail-login-box" class="space-y-4">
          <!-- Botão Oficial Google Sign-In (Novos e Existentes) -->
          <div class="space-y-2">
            <div id="google-oauth-btn-container" class="flex justify-center">
              <button
                type="button"
                onclick="handleGoogleFallbackClick()"
                class="w-full py-2.5 px-4 rounded-full bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs sm:text-sm shadow border border-slate-200 flex items-center justify-center gap-2.5 transition">
                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/>
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"/>
                  <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.4 0 10.6 0 12s.6 3.6 1.6 5.6l3.7-2.8z"/>
                  <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 19.9 7.4 23 12 23z"/>
                </svg>
                <span>Continuar com Conta Google</span>
              </button>
            </div>
            <div class="flex items-center gap-2.5">
              <div class="h-px flex-1 bg-slate-800"></div>
              <span class="text-[10px] uppercase tracking-wider text-slate-500 font-bold">ou entre com e-mail e senha</span>
              <div class="h-px flex-1 bg-slate-800"></div>
            </div>
          </div>

          <form onsubmit="handleGmailLogin(event)" class="space-y-3.5">
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Seu E-mail Google (Gmail)
              </label>
              <div class="relative">
                <i data-lucide="mail" class="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
                <input
                  id="gmail-login-input"
                  type="email"
                  required
                  placeholder="seuemail@gmail.com"
                  class="w-full bg-slate-900/90 border border-slate-700 focus:border-cyan-400 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Sua Senha de Acesso
              </label>
              <div class="relative">
                <i data-lucide="lock" class="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
                <input
                  id="gmail-password-input"
                  type="password"
                  required
                  autocomplete="current-password"
                  placeholder="Digite sua senha"
                  class="w-full bg-slate-900/90 border border-slate-700 focus:border-amber-400 rounded-xl pl-10 pr-11 py-3 text-sm text-white focus:outline-none" />
                <button
                  type="button"
                  onclick="toggleLoginPasswordVisibility()"
                  title="Mostrar ou ocultar senha"
                  class="no-btn-scale absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-white transition">
                  <i id="gmail-pass-eye-icon" data-lucide="eye" class="w-4 h-4"></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              class="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-extrabold text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2.5 transition">
              <svg class="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/>
                <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"/>
                <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.4 0 10.6 0 12s.6 3.6 1.6 5.6l3.7-2.8z"/>
                <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 19.9 7.4 23 12 23z"/>
              </svg>
              <span>Entrar no Sistema</span>
            </button>
          </form>

          <button
            type="button"
            onclick="toggleLoginRegisterView(true)"
            class="w-full py-2.5 px-4 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/35 font-bold text-xs transition">
            Novo por aqui? Solicitar Cadastro na Equipe de Voluntários
          </button>

          ${state.lastSubmittedRegistration ? `
            <div class="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/45 space-y-2 text-left">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                  <i data-lucide="clock" class="w-4 h-4"></i>
                  <span>Solicitação na Lista de Espera</span>
                </span>
                <button type="button" onclick="state.lastSubmittedRegistration = null; renderApp();" class="text-xs text-slate-400 hover:text-white">✕</button>
              </div>
              <p class="text-xs text-slate-200 leading-relaxed">
                Olá, <strong>${escapeHTML(state.lastSubmittedRegistration.name)}</strong>! Sua solicitação (<code>${escapeHTML(state.lastSubmittedRegistration.email)}</code>) foi enviada para a <strong>lista de espera e aprovação</strong> da liderança (Diretor, Líder ou Desenvolvedor). Assim que for aprovada, você poderá acessar normalmente!
              </p>
            </div>
          ` : ''}
        </div>

        <!-- BOX 2: SOLICITAÇÃO DE CADASTRO (FILA DE APROVAÇÃO) -->
        <div id="gmail-register-box" class="hidden space-y-4">
          <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 leading-relaxed">
            ⏳ <strong>Lista de Espera &amp; Aprovação:</strong> após enviar seus dados, sua solicitação será analisada pelo Desenvolvedor, Diretor ou Líder para liberar seu acesso à equipe de voluntários.
          </div>
          <form onsubmit="handleSelfRegister(event)" class="space-y-3.5">
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">Nome Completo *</label>
              <input
                id="reg-name-input"
                type="text"
                required
                placeholder="Ex: Lucas Henrique"
                class="w-full bg-slate-900/90 border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1">Seu Gmail *</label>
                <input
                  id="reg-gmail-input"
                  type="email"
                  required
                  placeholder="seuemail@gmail.com"
                  class="w-full bg-slate-900/90 border border-slate-700 focus:border-emerald-400 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-1">Crie sua Senha *</label>
                <input
                  id="reg-password-input"
                  type="password"
                  required
                  placeholder="Sua senha"
                  class="w-full bg-slate-900/90 border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">WhatsApp</label>
              <input
                id="reg-phone-input"
                type="text"
                placeholder="(11) 99999-9999"
                class="w-full bg-slate-900/90 border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none" />
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-cyan-300 mb-1.5">
                Suas Funções na Mídia (Marque 1 ou mais) *
              </label>
              <div class="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
                ${state.roles.map(role => `
                  <label class="flex items-center gap-2 p-2 rounded-xl border border-slate-700/70 bg-slate-900/60 hover:border-cyan-500/40 cursor-pointer text-[11px]">
                    <input type="checkbox" name="reg-skill" value="${role.id}" class="rounded border-slate-600 text-cyan-500 bg-slate-800">
                    <span class="text-slate-200 font-medium truncate">${escapeHTML(role.shortName)}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <button
              type="submit"
              class="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs sm:text-sm shadow-sm transition">
              Enviar Solicitação de Cadastro
            </button>
          </form>

          <button
            type="button"
            onclick="toggleLoginRegisterView(false)"
            class="w-full py-2 text-xs text-slate-400 hover:text-white transition">
            ← Voltar para Login
          </button>
        </div>

        <div class="pt-4 border-t border-slate-800/80 text-center space-y-2">
          <div class="inline-flex items-center gap-1.5 text-[11px] text-emerald-300 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/25">
            <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
            <span>Acesso Individual Protegido & Banco em Nuvem</span>
          </div>
          <p class="text-[11px] text-slate-500">
            Por privacidade, cada voluntário acessa exclusivamente sua própria conta e não pode alternar para outros usuários.
          </p>
        </div>
      </div>
    </div>
  `;
}

// ============================================================================
// ABA 7: CENTRAL DE RELATÓRIOS OFICIAIS & LISTA DA CANTINA
// ============================================================================

function renderReportsAndCanteenTab() {
  const loggedUser = getLoggedInUser();
  const logged = loggedUser;
  const effectiveUser = getEffectiveUser();
  const canManage = isPrivilegedUser(loggedUser) || isPrivilegedUser(effectiveUser);
  const canViewReports = canManage || (typeof hasMemberPermission === 'function' && hasMemberPermission(loggedUser, 'viewReports'));
  if (!canViewReports) {
    return renderMyAreaTab();
  }
  const cfg = getSystemConfig();

  return `
    <div class="space-y-4 animate-view">
      <!-- Breadcrumb + Cabeçalho (Modelo MIEADI) -->
      <div class="space-y-1.5">
        <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <span>${escapeHTML(cfg.appName)}</span>
          <i data-lucide="chevron-right" class="w-3 h-3"></i>
          <span class="text-slate-300">Relatórios & Cantina</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="text-xl sm:text-2xl font-display font-extrabold text-white flex items-center gap-2.5">
              <i data-lucide="file-spreadsheet" class="w-6 h-6 text-amber-400"></i>
              <span>Relatórios Oficiais & Lista da Cantina</span>
            </h1>
            <p class="text-xs text-slate-400 mt-0.5">
              Gere e imprima em PDF ou exporte em Excel a Lista da Cantina com assinatura e o Relatório de Frequência
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onclick="exportCanteenReportPDF()"
              class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm transition">
              <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
              <span>PDF Cantina</span>
            </button>
            <button
              type="button"
              onclick="exportAttendanceReportPDF()"
              class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs shadow-sm transition">
              <i data-lucide="clipboard-check" class="w-3.5 h-3.5"></i>
              <span>PDF Frequência</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Central Executiva de 8 Relatórios (PDF + Excel) -->
      ${renderExecutiveReportsCatalog()}

      <!-- Relatórios e Lista da Cantina -->
      ${renderCanteenAndAttendanceReportGenerator()}
    </div>
  `;
}

// ============================================================================
// ABA 8: PAINEL DE CONFIGURAÇÕES DO SISTEMA (EXCLUSIVO DESENVOLVEDOR FERNANDO SANTANA)
// ============================================================================

function guardDeveloperAction() {
  if (!isDeveloperUser(getLoggedInUser())) {
    showToast('Acesso restrito: apenas o Desenvolvedor Fernando Santana pode alterar configurações do sistema.', 'rose');
    return false;
  }
  return true;
}

function updateSystemConfigOption(field, value, labelMsg = '') {
  if (!guardDeveloperAction()) return;
  const cfg = getSystemConfig();
  cfg[field] = value;
  if (field === 'defaultTheme') {
    applyTheme(value);
  }
  applySystemConfig();
  saveData();
  renderApp();
  if (labelMsg) {
    showToast(labelMsg, 'emerald');
  }
}

function previewCustomAccentColor(rawHex) {
  if (!isDeveloperUser(getLoggedInUser())) return;
  const hex = normalizeHexColor(rawHex, getSystemConfig().customAccentHex || '#f59e0b');
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('data-accent', 'custom');
  }
  applyCustomColorVars(hex);
  const hexInput = document.getElementById('dev-cfg-custom-hex');
  if (hexInput && document.activeElement !== hexInput) {
    hexInput.value = hex.toUpperCase();
  }
  const colorInput = document.getElementById('dev-cfg-custom-color');
  if (colorInput && document.activeElement !== colorInput) {
    colorInput.value = hex;
  }
  const badge = document.getElementById('dev-cfg-custom-hex-badge');
  if (badge) {
    badge.textContent = hex.toUpperCase();
    badge.style.backgroundColor = hex;
    badge.style.color = getContrastTextForHex(hex);
  }
}

function applyCustomAccentColor(rawHex) {
  if (!guardDeveloperAction()) return;
  const inputHex = rawHex || document.getElementById('dev-cfg-custom-hex')?.value || document.getElementById('dev-cfg-custom-color')?.value;
  const hex = normalizeHexColor(inputHex, '');
  if (!hex) {
    showToast('Digite um código de cor hexadecimal válido (Ex: #3B82F6).', 'rose');
    return;
  }
  const cfg = getSystemConfig();
  cfg.accentColor = 'custom';
  cfg.customAccentHex = hex;
  applySystemConfig();
  saveData();
  renderApp();
  showToast(`🎨 Cor personalizada ${hex.toUpperCase()} aplicada em todo o sistema e sincronizada!`, 'emerald');
}

function handleSaveSystemBranding(event) {
  if (event) event.preventDefault();
  if (!guardDeveloperAction()) return;
  const cfg = getSystemConfig();
  const appNameEl = document.getElementById('dev-cfg-app-name');
  const churchEl = document.getElementById('dev-cfg-church-name');
  const subtitleEl = document.getElementById('dev-cfg-subtitle');
  const logoUrlEl = document.getElementById('dev-cfg-logo-url');

  if (appNameEl) cfg.appName = (appNameEl.value || '').trim() || 'AD MÍDIA HUB';
  if (churchEl) cfg.churchName = (churchEl.value || '').trim();
  if (subtitleEl) cfg.appSubtitle = (subtitleEl.value || '').trim() || 'Gestão de Escalas, Produção & Comunicação';
  if (logoUrlEl && logoUrlEl.value.trim()) {
    cfg.logoDataUrl = logoUrlEl.value.trim();
  }

  applySystemConfig();
  saveData();
  renderApp();
  showToast('✅ Identidade, nome e logo do sistema salvos e sincronizados na nuvem!', 'emerald');
}

function handleSaveGoogleAuthConfig(event) {
  if (event) event.preventDefault();
  if (!guardDeveloperAction()) return;
  const cfg = getSystemConfig();
  const input = document.getElementById('dev-cfg-google-client-id');
  cfg.googleClientId = (input?.value || '').trim();
  saveData();
  renderApp();
  showToast(
    cfg.googleClientId
      ? '✅ Google Sign-In OAuth 2.0 ativado e sincronizado na nuvem!'
      : 'Google Client ID removido (login por Gmail e senha continua ativo).',
    cfg.googleClientId ? 'emerald' : 'amber'
  );
}

function handleUploadSystemLogo(event) {
  if (!guardDeveloperAction()) return;
  const file = event?.target?.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('Selecione um arquivo de imagem válido (PNG, JPG, WebP ou SVG).', 'rose');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const rawDataUrl = e.target.result;
    // Se for SVG pequeno, salva diretamente; caso contrário redimensiona via Canvas preservando transparência
    if (file.type === 'image/svg+xml' && rawDataUrl.length < 40000) {
      const cfg = getSystemConfig();
      cfg.logoDataUrl = rawDataUrl;
      applySystemConfig();
      saveData();
      renderApp();
      showToast('✅ Logo SVG carregada e sincronizada com sucesso!', 'emerald');
      return;
    }

    const img = new Image();
    img.onload = function() {
      const maxDim = 240;
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w >= h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const compressed = canvas.toDataURL('image/png');
      const cfg = getSystemConfig();
      cfg.logoDataUrl = compressed;
      applySystemConfig();
      saveData();
      renderApp();
      showToast('✅ Logo da plataforma atualizada e sincronizada na nuvem!', 'emerald');
    };
    img.onerror = function() {
      showToast('Não foi possível processar esta imagem de logo.', 'rose');
    };
    img.src = rawDataUrl;
  };
  reader.readAsDataURL(file);
}

function removeSystemLogo() {
  if (!guardDeveloperAction()) return;
  const cfg = getSystemConfig();
  cfg.logoDataUrl = '';
  applySystemConfig();
  saveData();
  renderApp();
  showToast('Logo removida. Ícone padrão restaurado.', 'amber');
}

function handleSaveSystemMessages(event) {
  if (event) event.preventDefault();
  if (!guardDeveloperAction()) return;
  const cfg = getSystemConfig();
  if (!cfg.messages) cfg.messages = Object.assign({}, DEFAULT_SYSTEM_CONFIG.messages);

  const gHeader = document.getElementById('dev-msg-group-header');
  const gFooter = document.getElementById('dev-msg-group-footer');
  const iGreet = document.getElementById('dev-msg-ind-greeting');
  const iHeader = document.getElementById('dev-msg-ind-header');
  const iFooter = document.getElementById('dev-msg-ind-footer');
  const dress = document.getElementById('dev-msg-dress-code');
  const appUrl = document.getElementById('dev-msg-custom-url');

  if (gHeader) cfg.messages.groupHeader = gHeader.value.trim() || DEFAULT_SYSTEM_CONFIG.messages.groupHeader;
  if (gFooter) cfg.messages.groupFooter = gFooter.value.trim() || DEFAULT_SYSTEM_CONFIG.messages.groupFooter;
  if (iGreet) cfg.messages.individualGreeting = iGreet.value.trim() || DEFAULT_SYSTEM_CONFIG.messages.individualGreeting;
  if (iHeader) cfg.messages.individualHeader = iHeader.value.trim() || DEFAULT_SYSTEM_CONFIG.messages.individualHeader;
  if (iFooter) cfg.messages.individualFooter = iFooter.value.trim() || DEFAULT_SYSTEM_CONFIG.messages.individualFooter;
  if (dress) cfg.messages.defaultDressCode = dress.value.trim() || DEFAULT_SYSTEM_CONFIG.messages.defaultDressCode;
  if (appUrl) cfg.messages.customAppUrl = appUrl.value.trim();

  saveData();
  renderApp();
  showToast('✅ Modelos de mensagens do WhatsApp salvos e sincronizados!', 'emerald');
}

function updateLiveDevMessagePreview() {
  const box = document.getElementById('dev-msg-live-preview');
  if (!box) return;
  const cfg = getSystemConfig();
  const appName = (document.getElementById('dev-cfg-app-name')?.value || cfg.appName || 'AD MÍDIA HUB').trim();
  const iGreet = (document.getElementById('dev-msg-ind-greeting')?.value || cfg.messages.individualGreeting)
    .replace(/\{NOME\}/g, 'FERNANDO SANTANA')
    .replace(/\{APP_NAME\}/g, appName);
  const iHeader = (document.getElementById('dev-msg-ind-header')?.value || cfg.messages.individualHeader)
    .replace(/\{NOME\}/g, 'FERNANDO SANTANA')
    .replace(/\{APP_NAME\}/g, appName);
  const iFooter = (document.getElementById('dev-msg-ind-footer')?.value || cfg.messages.individualFooter)
    .replace(/\{NOME\}/g, 'FERNANDO SANTANA')
    .replace(/\{APP_NAME\}/g, appName);
  const dress = (document.getElementById('dev-msg-dress-code')?.value || cfg.messages.defaultDressCode || 'All Black').trim();
  const customUrl = (document.getElementById('dev-msg-custom-url')?.value || '').trim().replace(/\/+$/, '');
  const baseUrl = customUrl || 'https://ad-midia-hub.vercel.app';

  const previewText =
    `${iGreet}\n\n` +
    `${iHeader}\n` +
    `⛪ *Culto:* Culto da Família & Celebração\n` +
    `📅 *Data:* Domingo, 29 de Nov\n` +
    `⏰ *Horário de Chegada:* 17:15 | *Início:* 18:00\n` +
    `🎯 *Sua Função:* Projeção & Telão\n` +
    `👔 *Dress Code:* ${dress}\n\n` +
    `📲 *Confirme sua presença no App:* ${baseUrl}/\n\n` +
    `${iFooter}`;

  box.textContent = previewText;
}

function applyLayoutPreset(presetKey) {
  if (!guardDeveloperAction()) return;
  const presets = {
    ministerial: {
      name: 'Ministerial Âmbar (Padrão)',
      accentColor: 'amber',
      buttonSize: 'md',
      buttonShape: 'rounded',
      buttonUppercase: false,
      layoutWidth: 'wide',
      cardStyle: 'glass',
      cardRadius: 'lg',
      fontScale: 'md'
    },
    corporativo: {
      name: 'Corporativo Azul Celeste',
      accentColor: 'sky',
      buttonSize: 'md',
      buttonShape: 'sharp',
      buttonUppercase: false,
      layoutWidth: 'wide',
      cardStyle: 'solid',
      cardRadius: 'md',
      fontScale: 'md'
    },
    esmeralda: {
      name: 'Moderno Esmeralda Pílula',
      accentColor: 'emerald',
      buttonSize: 'lg',
      buttonShape: 'pill',
      buttonUppercase: false,
      layoutWidth: 'full',
      cardStyle: 'glass',
      cardRadius: 'lg',
      fontScale: 'md'
    },
    editorial: {
      name: 'Editorial Minimalista Compacto',
      accentColor: 'slate',
      buttonSize: 'sm',
      buttonShape: 'sharp',
      buttonUppercase: true,
      layoutWidth: 'compact',
      cardStyle: 'bordered',
      cardRadius: 'sm',
      fontScale: 'sm'
    }
  };

  const preset = presets[presetKey];
  if (!preset) return;
  const cfg = getSystemConfig();
  Object.assign(cfg, {
    accentColor: preset.accentColor,
    buttonSize: preset.buttonSize,
    buttonShape: preset.buttonShape,
    buttonUppercase: preset.buttonUppercase,
    layoutWidth: preset.layoutWidth,
    cardStyle: preset.cardStyle,
    cardRadius: preset.cardRadius,
    fontScale: preset.fontScale
  });

  applySystemConfig();
  saveData();
  renderApp();
  showToast(`🎨 Preset "${preset.name}" aplicado em toda a plataforma!`, 'emerald');
}

function exportPlatformLayoutJSON() {
  if (!guardDeveloperAction()) return;
  const cfg = getSystemConfig();
  const payload = {
    type: 'ad_midia_hub_layout_config',
    version: 1,
    exportedAt: new Date().toISOString(),
    exportedBy: 'Fernando Santana (Desenvolvedor)',
    systemConfig: cfg
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = (cfg.appName || 'ad-midia-hub').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  a.href = url;
  a.download = `${slug}-layout-config.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('📦 Arquivo de Layout & Configurações (.json) exportado!', 'emerald');
}

function triggerImportPlatformLayout() {
  if (!guardDeveloperAction()) return;
  const input = document.getElementById('dev-import-layout-file');
  if (input) {
    input.value = '';
    input.click();
  }
}

function handleImportPlatformLayoutFile(event) {
  if (!guardDeveloperAction()) return;
  const file = event?.target?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const parsed = JSON.parse(e.target.result);
      let importedCfg = null;
      if (parsed && parsed.systemConfig && typeof parsed.systemConfig === 'object') {
        importedCfg = parsed.systemConfig;
      } else if (parsed && (parsed.appName || parsed.buttonSize || parsed.layoutWidth || parsed.accentColor || parsed.messages)) {
        importedCfg = parsed;
      }
      if (!importedCfg) {
        showToast('Arquivo JSON inválido: nenhuma configuração de layout encontrada.', 'rose');
        return;
      }
      state.systemConfig = mergeSystemConfig(importedCfg);
      if (state.systemConfig.defaultTheme) {
        applyTheme(state.systemConfig.defaultTheme);
      }
      applySystemConfig();
      saveData();
      renderApp();
      showToast('🚀 Layout da plataforma importado, aplicado e sincronizado com a nuvem!', 'emerald');
    } catch (err) {
      console.error('Erro ao importar layout JSON:', err);
      showToast('Erro ao ler o arquivo JSON de layout. Verifique a formatação.', 'rose');
    }
  };
  reader.readAsText(file);
}

function resetSystemConfigToFactory() {
  if (!guardDeveloperAction()) return;
  if (!confirm('Restaurar todas as configurações de marca, logo, botões, layout e mensagens para o padrão original de fábrica?')) {
    return;
  }
  state.systemConfig = mergeSystemConfig(null);
  applyTheme('dark');
  applySystemConfig();
  saveData();
  renderApp();
  showToast('🔄 Configurações do sistema restauradas ao padrão de fábrica.', 'amber');
}

function renderSystemSettingsTab() {
  if (!isDeveloperUser(getLoggedInUser())) {
    return `
      <div class="glass-panel rounded-3xl p-8 text-center border border-rose-500/30 space-y-3 animate-view">
        <div class="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
          <i data-lucide="shield-alert" class="w-7 h-7"></i>
        </div>
        <h2 class="text-xl font-display font-extrabold text-white">Área Restrita ao Desenvolvedor</h2>
        <p class="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
          Este painel de configurações globais da plataforma é exclusivo do desenvolvedor <strong>Fernando Santana</strong>.
        </p>
      </div>
    `;
  }

  const cfg = getSystemConfig();
  const msg = cfg.messages || DEFAULT_SYSTEM_CONFIG.messages;

  const accents = [
    { key: 'amber', label: 'Âmbar Nobre', swatch: '#f59e0b' },
    { key: 'emerald', label: 'Esmeralda', swatch: '#10b981' },
    { key: 'sky', label: 'Azul Celeste', swatch: '#0ea5e9' },
    { key: 'indigo', label: 'Índigo', swatch: '#6366f1' },
    { key: 'rose', label: 'Carmim', swatch: '#f43f5e' },
    { key: 'slate', label: 'Ardósia', swatch: '#475569' }
  ];

  const previewSampleMsg =
    `${(msg.individualGreeting || '').replace(/\{NOME\}/g, 'FERNANDO SANTANA').replace(/\{APP_NAME\}/g, cfg.appName)}\n\n` +
    `${(msg.individualHeader || '').replace(/\{NOME\}/g, 'FERNANDO SANTANA').replace(/\{APP_NAME\}/g, cfg.appName)}\n` +
    `⛪ *Culto:* Culto da Família & Celebração\n` +
    `📅 *Data:* Domingo, 29 de Nov\n` +
    `⏰ *Horário de Chegada:* 17:15 | *Início:* 18:00\n` +
    `🎯 *Sua Função:* Projeção & Telão\n` +
    `👔 *Dress Code:* ${msg.defaultDressCode || 'All Black'}\n\n` +
    `📲 *Confirme sua presença no App:* ${getAppBaseUrl()}/\n\n` +
    `${(msg.individualFooter || '').replace(/\{NOME\}/g, 'FERNANDO SANTANA').replace(/\{APP_NAME\}/g, cfg.appName)}`;

  return `
    <div class="space-y-6 animate-view">
      <input
        id="dev-import-layout-file"
        type="file"
        accept=".json,application/json"
        class="hidden"
        onchange="handleImportPlatformLayoutFile(event)" />

      <!-- Cofre Master de Acessos, Senhas & Auditoria (Exclusivo Dev Fernando Santana) -->
      ${renderDevMasterVaultSection()}

      <!-- Banner Exclusivo do Desenvolvedor -->
      <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-amber-500/40 relative overflow-hidden">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="flex items-start gap-3.5">
            <div class="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400 shrink-0">
              <i data-lucide="sliders-horizontal" class="w-6 h-6"></i>
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider badge-theme-amber">
                  Exclusivo Desenvolvedor • Fernando Santana
                </span>
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase badge-theme-emerald">
                  Sincronização em Nuvem Ativa
                </span>
              </div>
              <h1 class="text-xl sm:text-2xl font-display font-extrabold text-white">
                Painel de Configurações Globais do Sistema
              </h1>
              <p class="text-xs sm:text-sm text-slate-400 mt-1">
                Personalize nome, logo, botões, tamanhos, layout, presets, mensagens automáticas do WhatsApp e importe/exporte configurações completas da plataforma.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onclick="triggerImportPlatformLayout()"
              class="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm transition">
              <i data-lucide="upload" class="w-4 h-4"></i>
              <span>Importar Layout (.json)</span>
            </button>
            <button
              type="button"
              onclick="exportPlatformLayoutJSON()"
              class="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-bold text-xs transition">
              <i data-lucide="download" class="w-4 h-4"></i>
              <span>Exportar Layout</span>
            </button>
            <button
              type="button"
              onclick="resetSystemConfigToFactory()"
              class="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 font-bold text-xs transition">
              <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
              <span>Padrão de Fábrica</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Grade Principal: 2 Colunas -->
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">

        <!-- 1. IDENTIDADE DO SISTEMA & LOGO -->
        <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-slate-800 space-y-5">
          <div class="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <div class="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <i data-lucide="badge-check" class="w-5 h-5"></i>
            </div>
            <div>
              <h2 class="text-base font-display font-extrabold text-white">1. Nome do Sistema & Logotipo</h2>
              <p class="text-[11px] text-slate-400">Altere o nome oficial, subtítulo e carregue a logo da igreja ou ministério</p>
            </div>
          </div>

          <form onsubmit="handleSaveSystemBranding(event)" class="space-y-4">
            <!-- Upload / Preview da Logo -->
            <div class="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col sm:flex-row items-center gap-4">
              <div class="w-20 h-20 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                ${cfg.logoDataUrl
                  ? `<img src="${escapeHTML(cfg.logoDataUrl)}" alt="Logo" class="w-full h-full object-contain rounded-xl" />`
                  : `<i data-lucide="flame" class="w-9 h-9 text-amber-400"></i>`}
              </div>
              <div class="flex-1 text-center sm:text-left space-y-2">
                <div class="text-xs font-bold uppercase tracking-wider text-amber-300">Logotipo da Plataforma</div>
                <p class="text-[11px] text-slate-400">
                  Envie uma imagem PNG (fundo transparente recomendado), JPG ou SVG. Redimensionada automaticamente para máxima velocidade.
                </p>
                <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer transition">
                    <i data-lucide="image-plus" class="w-3.5 h-3.5"></i>
                    <span>Enviar Logo</span>
                    <input type="file" accept="image/*" class="hidden" onchange="handleUploadSystemLogo(event)" />
                  </label>
                  ${cfg.logoDataUrl ? `
                    <button
                      type="button"
                      onclick="removeSystemLogo()"
                      class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-bold transition">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                      <span>Remover Logo</span>
                    </button>
                  ` : ''}
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                  Nome do Sistema *
                </label>
                <input
                  id="dev-cfg-app-name"
                  type="text"
                  required
                  value="${escapeHTML(cfg.appName || '')}"
                  oninput="updateLiveDevMessagePreview()"
                  placeholder="Ex: AD MÍDIA HUB"
                  class="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400" />
              </div>

              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                  Selo / Nome da Igreja
                </label>
                <input
                  id="dev-cfg-church-name"
                  type="text"
                  value="${escapeHTML(cfg.churchName || '')}"
                  placeholder="Ex: Assembleia de Deus"
                  class="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400" />
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                Subtítulo no Cabeçalho
              </label>
              <input
                id="dev-cfg-subtitle"
                type="text"
                value="${escapeHTML(cfg.appSubtitle || '')}"
                placeholder="Ex: Gestão de Escalas, Produção & Comunicação"
                class="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400" />
            </div>

            <div>
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                Ou URL Externa da Logo (Opcional)
              </label>
              <input
                id="dev-cfg-logo-url"
                type="url"
                value="${cfg.logoDataUrl && cfg.logoDataUrl.startsWith('http') ? escapeHTML(cfg.logoDataUrl) : ''}"
                placeholder="https://exemplo.com/sua-logo.png"
                class="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400" />
            </div>

            <div class="flex justify-end pt-1">
              <button
                type="submit"
                class="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm flex items-center gap-2 transition">
                <i data-lucide="save" class="w-4 h-4"></i>
                <span>Salvar Nome & Marca</span>
              </button>
            </div>
          </form>
        </div>

        <!-- 2. CONFIGURAÇÃO DE BOTÕES & TAMANHOS -->
        <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-slate-800 space-y-5">
          <div class="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <div class="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <i data-lucide="mouse-pointer-click" class="w-5 h-5"></i>
            </div>
            <div>
              <h2 class="text-base font-display font-extrabold text-white">2. Configuração de Botões & Tamanhos</h2>
              <p class="text-[11px] text-slate-400">Defina tamanho, formato, cor principal e estilo de todos os botões do sistema</p>
            </div>
          </div>

          <!-- Tamanho dos Botões -->
          <div class="space-y-2">
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Tamanho Global dos Botões
            </label>
            <div class="grid grid-cols-3 gap-2">
              ${[
                { k: 'sm', title: 'Compacto', desc: 'Mais itens na tela' },
                { k: 'md', title: 'Padrão', desc: 'Equilíbrio ideal' },
                { k: 'lg', title: 'Grande', desc: 'Toque confortável' }
              ].map(opt => `
                <button
                  type="button"
                  onclick="updateSystemConfigOption('buttonSize', '${opt.k}', 'Tamanho dos botões alterado para ${opt.title}!')"
                  class="no-btn-scale p-3 rounded-xl border text-left transition ${
                    cfg.buttonSize === opt.k
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                  }">
                  <div class="text-xs font-extrabold">${opt.title}</div>
                  <div class="text-[10px] text-slate-400 mt-0.5">${opt.desc}</div>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Formato dos Botões -->
          <div class="space-y-2">
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Formato / Arredondamento dos Botões
            </label>
            <div class="grid grid-cols-3 gap-2">
              ${[
                { k: 'sharp', title: 'Quadrado Suave', previewCls: 'rounded-md' },
                { k: 'rounded', title: 'Arredondado', previewCls: 'rounded-xl' },
                { k: 'pill', title: 'Pílula Total', previewCls: 'rounded-full' }
              ].map(opt => `
                <button
                  type="button"
                  onclick="updateSystemConfigOption('buttonShape', '${opt.k}', 'Formato dos botões alterado para ${opt.title}!')"
                  class="no-btn-scale no-btn-shape p-3 ${opt.previewCls} border text-center transition ${
                    cfg.buttonShape === opt.k
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-extrabold'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600 font-semibold'
                  } text-xs">
                  ${opt.title}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Cor Principal de Destaque -->
          <div class="space-y-3">
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Cor Principal dos Botões & Destaques
            </label>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              ${accents.map(ac => `
                <button
                  type="button"
                  onclick="updateSystemConfigOption('accentColor', '${ac.key}', 'Cor principal alterada para ${ac.label}!')"
                  class="no-btn-scale flex items-center gap-2.5 p-2.5 rounded-xl border transition ${
                    cfg.accentColor === ac.key
                      ? 'bg-slate-800 border-amber-500 text-white font-bold'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                  } text-xs">
                  <span class="w-4 h-4 rounded-full shrink-0 border border-white/20" style="background:${ac.swatch}"></span>
                  <span class="truncate">${ac.label}</span>
                </button>
              `).join('')}
            </div>

            <!-- Painel de Cor Padrão Livre (Qualquer Cor do Espectro) -->
            <div class="p-3.5 rounded-2xl bg-slate-900/70 border ${cfg.accentColor === 'custom' ? 'border-amber-500' : 'border-slate-800'} space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <div class="text-xs font-bold text-white flex items-center gap-1.5">
                    <i data-lucide="pipette" class="w-3.5 h-3.5 text-amber-400"></i>
                    <span>Escolher Qualquer Cor (Painel de Cor Padrão)</span>
                  </div>
                  <div class="text-[10px] text-slate-400">Clique no seletor abaixo para abrir a paleta completa de cores com contraste automático</div>
                </div>
                <span
                  id="dev-cfg-custom-hex-badge"
                  class="px-2 py-0.5 rounded-md text-[10px] font-mono font-extrabold shrink-0 border border-white/15"
                  style="background:${escapeHTML(normalizeHexColor(cfg.customAccentHex))}; color:${getContrastTextForHex(normalizeHexColor(cfg.customAccentHex))}">
                  ${escapeHTML(normalizeHexColor(cfg.customAccentHex).toUpperCase())}
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-2.5">
                <label
                  title="Abrir painel de cor padrão do sistema"
                  class="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer transition shrink-0">
                  <input
                    id="dev-cfg-custom-color"
                    type="color"
                    value="${escapeHTML(normalizeHexColor(cfg.customAccentHex))}"
                    oninput="previewCustomAccentColor(this.value)"
                    onchange="applyCustomAccentColor(this.value)"
                    class="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0" />
                  <span class="text-xs font-bold text-slate-200">Abrir Paleta</span>
                </label>

                <input
                  id="dev-cfg-custom-hex"
                  type="text"
                  maxlength="7"
                  value="${escapeHTML(normalizeHexColor(cfg.customAccentHex).toUpperCase())}"
                  oninput="if(/^#?[0-9a-fA-F]{6}$/.test(this.value.trim())) previewCustomAccentColor(this.value)"
                  placeholder="#F59E0B"
                  class="w-28 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white uppercase focus:outline-none focus:border-amber-400" />

                <button
                  type="button"
                  onclick="applyCustomAccentColor()"
                  class="no-btn-scale px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm transition">
                  Aplicar Cor
                </button>
              </div>
            </div>
          </div>

          <!-- Toggle Caixa Alta -->
          <div class="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800">
            <div>
              <div class="text-xs font-bold text-white">Texto em Caixa Alta nos Botões</div>
              <div class="text-[11px] text-slate-400">Exibe rótulos de botões em MAIÚSCULAS</div>
            </div>
            <button
              type="button"
              onclick="updateSystemConfigOption('buttonUppercase', ${!cfg.buttonUppercase}, 'Estilo de texto dos botões atualizado!')"
              class="no-btn-scale px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                cfg.buttonUppercase
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 text-slate-300 border border-slate-700'
              }">
              ${cfg.buttonUppercase ? 'ATIVADO' : 'Desativado'}
            </button>
          </div>

          <!-- Preview Ao Vivo dos Botões -->
          <div class="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2.5">
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Pré-visualização ao vivo</span>
            <div class="flex flex-wrap items-center gap-2.5">
              <button type="button" class="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-sm">
                Botão Principal
              </button>
              <button type="button" class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-sm">
                Confirmar Ação
              </button>
              <button type="button" class="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs">
                Botão Secundário
              </button>
            </div>
          </div>
        </div>

        <!-- 3. LAYOUT DA PLATAFORMA & PRESETS / IMPORTAÇÃO -->
        <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-slate-800 space-y-5">
          <div class="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <div class="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <i data-lucide="layout-dashboard" class="w-5 h-5"></i>
            </div>
            <div>
              <h2 class="text-base font-display font-extrabold text-white">3. Layout da Plataforma & Presets</h2>
              <p class="text-[11px] text-slate-400">Controle largura, estilo de cartões, tipografia, tema padrão e importe layouts prontos</p>
            </div>
          </div>

          <!-- Tema Padrão & Largura -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300">Tema Padrão</label>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onclick="updateSystemConfigOption('defaultTheme', 'dark', 'Tema padrão definido para Modo Escuro!')"
                  class="no-btn-scale py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                    cfg.defaultTheme === 'dark' ? 'bg-amber-500/15 border-amber-500 text-amber-300' : 'bg-slate-900/70 border-slate-800 text-slate-300'
                  }">
                  🌙 Escuro
                </button>
                <button
                  type="button"
                  onclick="updateSystemConfigOption('defaultTheme', 'light', 'Tema padrão definido para Modo Claro!')"
                  class="no-btn-scale py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                    cfg.defaultTheme === 'light' ? 'bg-amber-500/15 border-amber-500 text-amber-300' : 'bg-slate-900/70 border-slate-800 text-slate-300'
                  }">
                  ☀️ Claro
                </button>
              </div>
            </div>

            <div class="space-y-2">
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300">Largura da Tela (Desktop)</label>
              <div class="grid grid-cols-3 gap-1.5">
                ${[
                  { k: 'compact', l: 'Compacto' },
                  { k: 'wide', l: 'Amplo' },
                  { k: 'full', l: 'Tela Cheia' }
                ].map(opt => `
                  <button
                    type="button"
                    onclick="updateSystemConfigOption('layoutWidth', '${opt.k}', 'Largura do layout alterada para ${opt.l}!')"
                    class="no-btn-scale py-2.5 px-2 rounded-xl border text-[11px] font-bold transition ${
                      cfg.layoutWidth === opt.k ? 'bg-amber-500/15 border-amber-500 text-amber-300' : 'bg-slate-900/70 border-slate-800 text-slate-300'
                    }">
                    ${opt.l}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Estilo dos Cards & Arredondamento -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300">Estilo dos Painéis / Cards</label>
              <div class="grid grid-cols-3 gap-1.5">
                ${[
                  { k: 'glass', l: 'Vidro' },
                  { k: 'solid', l: 'Sólido' },
                  { k: 'bordered', l: 'Borda' }
                ].map(opt => `
                  <button
                    type="button"
                    onclick="updateSystemConfigOption('cardStyle', '${opt.k}', 'Estilo dos cards alterado para ${opt.l}!')"
                    class="no-btn-scale py-2.5 px-2 rounded-xl border text-[11px] font-bold transition ${
                      cfg.cardStyle === opt.k ? 'bg-amber-500/15 border-amber-500 text-amber-300' : 'bg-slate-900/70 border-slate-800 text-slate-300'
                    }">
                    ${opt.l}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="space-y-2">
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300">Cantos dos Cards</label>
              <div class="grid grid-cols-3 gap-1.5">
                ${[
                  { k: 'sm', l: 'Reto' },
                  { k: 'md', l: 'Médio' },
                  { k: 'lg', l: 'Suave' }
                ].map(opt => `
                  <button
                    type="button"
                    onclick="updateSystemConfigOption('cardRadius', '${opt.k}', 'Arredondamento dos cards atualizado!')"
                    class="no-btn-scale py-2.5 px-2 rounded-xl border text-[11px] font-bold transition ${
                      cfg.cardRadius === opt.k ? 'bg-amber-500/15 border-amber-500 text-amber-300' : 'bg-slate-900/70 border-slate-800 text-slate-300'
                    }">
                    ${opt.l}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Escala de Fonte & Selo Nuvem -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300">Tamanho da Fonte</label>
              <div class="grid grid-cols-3 gap-1.5">
                ${[
                  { k: 'sm', l: 'Pequena' },
                  { k: 'md', l: 'Normal' },
                  { k: 'lg', l: 'Grande' }
                ].map(opt => `
                  <button
                    type="button"
                    onclick="updateSystemConfigOption('fontScale', '${opt.k}', 'Escala de fonte alterada para ${opt.l}!')"
                    class="no-btn-scale py-2 px-2 rounded-xl border text-[11px] font-bold transition ${
                      cfg.fontScale === opt.k ? 'bg-amber-500/15 border-amber-500 text-amber-300' : 'bg-slate-900/70 border-slate-800 text-slate-300'
                    }">
                    ${opt.l}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="space-y-2">
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300">Selo de Nuvem no Topo</label>
              <button
                type="button"
                onclick="updateSystemConfigOption('showCloudBadge', ${!cfg.showCloudBadge}, 'Visibilidade do selo de nuvem atualizada!')"
                class="no-btn-scale w-full py-2 px-3 rounded-xl border text-xs font-bold transition ${
                  cfg.showCloudBadge ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'bg-slate-900/70 border-slate-800 text-slate-400'
                }">
                ${cfg.showCloudBadge ? '✓ Visível no Cabeçalho' : '✕ Oculto no Cabeçalho'}
              </button>
            </div>
          </div>

          <!-- Presets Prontos de Layout -->
          <div class="space-y-2.5 pt-2 border-t border-slate-800">
            <label class="block text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Presets Prontos de Layout da Plataforma (1 Clique)
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button type="button" onclick="applyLayoutPreset('ministerial')" class="no-btn-scale p-3 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-left transition">
                <div class="text-xs font-extrabold text-amber-300">✨ Ministerial Âmbar</div>
                <div class="text-[10px] text-slate-400">Vidro translúcido, botões padrão, amplo</div>
              </button>
              <button type="button" onclick="applyLayoutPreset('corporativo')" class="no-btn-scale p-3 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-left transition">
                <div class="text-xs font-extrabold text-sky-300">💼 Corporativo Celeste</div>
                <div class="text-[10px] text-slate-400">Cards sólidos, botões quadrados suaves</div>
              </button>
              <button type="button" onclick="applyLayoutPreset('esmeralda')" class="no-btn-scale p-3 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-left transition">
                <div class="text-xs font-extrabold text-emerald-300">🌿 Esmeralda Tela Cheia</div>
                <div class="text-[10px] text-slate-400">Botões grandes em pílula, largura 100%</div>
              </button>
              <button type="button" onclick="applyLayoutPreset('editorial')" class="no-btn-scale p-3 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-left transition">
                <div class="text-xs font-extrabold text-slate-200">📐 Editorial Compacto</div>
                <div class="text-[10px] text-slate-400">Minimalista com borda, botões compactos</div>
              </button>
            </div>
          </div>
        </div>

        <!-- 4. CONFIGURAÇÃO DE MENSAGENS (WHATSAPP & CONFIRMAÇÃO) -->
        <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-slate-800 space-y-5">
          <div class="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <div class="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <i data-lucide="message-square-text" class="w-5 h-5"></i>
            </div>
            <div>
              <h2 class="text-base font-display font-extrabold text-white">4. Configuração de Mensagens (WhatsApp)</h2>
              <p class="text-[11px] text-slate-400">Personalize os textos enviados ao grupo e no lembrete individual. Use <code class="px-1 rounded">{NOME}</code> e <code class="px-1 rounded">{APP_NAME}</code>.</p>
            </div>
          </div>

          <form onsubmit="handleSaveSystemMessages(event)" class="space-y-3.5">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                  Saudação Individual ({NOME})
                </label>
                <input
                  id="dev-msg-ind-greeting"
                  type="text"
                  value="${escapeHTML(msg.individualGreeting || '')}"
                  oninput="updateLiveDevMessagePreview()"
                  class="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400" />
              </div>
              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                  Título Lembrete Individual ({APP_NAME})
                </label>
                <input
                  id="dev-msg-ind-header"
                  type="text"
                  value="${escapeHTML(msg.individualHeader || '')}"
                  oninput="updateLiveDevMessagePreview()"
                  class="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400" />
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                Rodapé do Lembrete Individual
              </label>
              <input
                id="dev-msg-ind-footer"
                type="text"
                value="${escapeHTML(msg.individualFooter || '')}"
                oninput="updateLiveDevMessagePreview()"
                class="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                  Cabeçalho da Escala no Grupo
                </label>
                <input
                  id="dev-msg-group-header"
                  type="text"
                  value="${escapeHTML(msg.groupHeader || '')}"
                  class="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400" />
              </div>
              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                  Rodapé da Escala no Grupo
                </label>
                <input
                  id="dev-msg-group-footer"
                  type="text"
                  value="${escapeHTML(msg.groupFooter || '')}"
                  class="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                  Dress Code Padrão
                </label>
                <input
                  id="dev-msg-dress-code"
                  type="text"
                  value="${escapeHTML(msg.defaultDressCode || '')}"
                  oninput="updateLiveDevMessagePreview()"
                  class="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400" />
              </div>
              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                  Link do App nas Mensagens (Opcional)
                </label>
                <input
                  id="dev-msg-custom-url"
                  type="url"
                  value="${escapeHTML(msg.customAppUrl || '')}"
                  oninput="updateLiveDevMessagePreview()"
                  placeholder="https://ad-midia-hub.vercel.app"
                  class="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400" />
              </div>
            </div>

            <!-- Preview WhatsApp -->
            <div class="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
              <span class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                Pré-visualização do Lembrete WhatsApp
              </span>
              <pre id="dev-msg-live-preview" class="text-[11px] text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">${escapeHTML(previewSampleMsg)}</pre>
            </div>

            <div class="flex justify-end pt-1">
              <button
                type="submit"
                class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs shadow-sm flex items-center gap-2 transition">
                <i data-lucide="save" class="w-4 h-4"></i>
                <span>Salvar Mensagens & Sincronizar</span>
              </button>
            </div>
          </form>
        </div>

      </div>

      <!-- 5. LOGIN OFICIAL COM CONTA GOOGLE (OAUTH 2.0) -->
      <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-slate-800 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-white/10 border border-slate-700 flex items-center justify-center">
              <svg class="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/>
                <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"/>
                <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.4 0 10.6 0 12s.6 3.6 1.6 5.6l3.7-2.8z"/>
                <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 19.9 7.4 23 12 23z"/>
              </svg>
            </div>
            <div>
              <h2 class="text-base font-display font-extrabold text-white">5. Login com Conta Google (OAuth 2.0)</h2>
              <p class="text-[11px] text-slate-400">Permite entrar com 1 clique via Google para usuários existentes e novos cadastros automáticos (sem alterar os logins já cadastrados)</p>
            </div>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${cfg.googleClientId ? 'badge-theme-emerald' : 'badge-theme-amber'}">
            ${cfg.googleClientId ? '✓ OAuth Ativo' : 'Aguardando Client ID'}
          </span>
        </div>

        <form onsubmit="handleSaveGoogleAuthConfig(event)" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div class="lg:col-span-9">
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
              Google OAuth 2.0 Web Client ID
            </label>
            <input
              id="dev-cfg-google-client-id"
              type="text"
              value="${escapeHTML(cfg.googleClientId || '')}"
              placeholder="Ex: 123456789012-abcdefg.apps.googleusercontent.com"
              class="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-amber-400" />
            <p class="text-[11px] text-slate-400 mt-1.5">
              No <strong>Google Cloud Console → APIs & Serviços → Credenciais → ID do Cliente OAuth (Aplicativo da Web)</strong>, adicione em <em>Origens JavaScript autorizadas</em>: <code class="px-1.5 py-0.5 rounded">https://ad-midia-hub.vercel.app</code> e cole o Client ID acima.
            </p>
          </div>
          <div class="lg:col-span-3 flex justify-end">
            <button
              type="submit"
              class="w-full lg:w-auto px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm transition">
              Salvar Google Auth
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// ============================================================================
// ABA 0: DASHBOARD EXECUTIVO EXCLUSIVO (VISÃO GERAL LIMPA & CENTRALIZADA)
// ============================================================================

function closeDashboardPopup() {
  document.getElementById('modal-dashboard-popup')?.classList.add('hidden');
}

function openDashboardPopup(section) {
  const modal = document.getElementById('modal-dashboard-popup');
  const titleEl = document.getElementById('dashboard-popup-title');
  const subtitleEl = document.getElementById('dashboard-popup-subtitle');
  const iconWrap = document.getElementById('dashboard-popup-icon');
  const bodyEl = document.getElementById('dashboard-popup-body');
  if (!modal || !bodyEl) return;

  const loggedUser = getLoggedInUser();
  const effectiveUser = getEffectiveUser();
  const canManage = isPrivilegedUser(loggedUser) || isPrivilegedUser(effectiveUser);

  if (section === 'team_roles') {
    if (titleEl) titleEl.textContent = 'Equipe & Distribuição por Funções';
    if (subtitleEl) subtitleEl.textContent = `${state.members.length} voluntários cadastrados em ${state.roles.length} funções oficiais`;
    if (iconWrap) iconWrap.innerHTML = `<i data-lucide="users" class="w-5 h-5"></i>`;
    bodyEl.innerHTML = renderVolunteersRolesStoryboard();
  } else if (section === 'next_schedule') {
    const nextSchedule = state.schedules[0] || null;
    if (titleEl) titleEl.textContent = nextSchedule ? `Próximo Culto: ${nextSchedule.title}` : 'Próximo Culto';
    if (subtitleEl) subtitleEl.textContent = nextSchedule ? `${formatDateBR(nextSchedule.date).full} • Chegada ${nextSchedule.callTime} | Início ${nextSchedule.startTime}` : 'Nenhuma escala programada';
    if (iconWrap) iconWrap.innerHTML = `<i data-lucide="calendar-check-2" class="w-5 h-5"></i>`;

    if (!nextSchedule) {
      bodyEl.innerHTML = `<p class="text-xs text-slate-400 text-center py-6">Nenhum culto programado no momento.</p>`;
    } else {
      const target = getScheduleTargetPositions(nextSchedule);
      const confirmed = nextSchedule.assignments.filter(a => a.status === 'confirmed').length;
      const pending = nextSchedule.assignments.filter(a => a.status === 'pending').length;
      const swaps = nextSchedule.assignments.filter(a => a.status === 'swap_requested').length;

      bodyEl.innerHTML = `
        <div class="grid grid-cols-3 gap-2.5">
          <div class="p-3 rounded-2xl bg-slate-900/70 border border-slate-800 text-center">
            <div class="text-lg font-display font-extrabold text-white">${nextSchedule.assignments.length}/${target}</div>
            <div class="text-[10px] text-slate-400 uppercase font-bold">Escalados</div>
          </div>
          <div class="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center">
            <div class="text-lg font-display font-extrabold text-emerald-300">${confirmed}</div>
            <div class="text-[10px] text-emerald-300/80 uppercase font-bold">Confirmados</div>
          </div>
          <div class="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center">
            <div class="text-lg font-display font-extrabold text-amber-300">${pending + swaps}</div>
            <div class="text-[10px] text-amber-300/80 uppercase font-bold">Pendentes / Troca</div>
          </div>
        </div>

        <div class="space-y-1.5 max-h-72 overflow-y-auto pr-1">
          ${nextSchedule.assignments.map(a => {
            const m = getMemberById(a.memberId);
            const r = getRoleById(a.roleId);
            const statusCls = a.status === 'confirmed' ? 'badge-theme-emerald' : a.status === 'swap_requested' ? 'badge-theme-rose' : 'badge-theme-amber';
            const statusLabel = a.status === 'confirmed' ? 'Confirmado' : a.status === 'swap_requested' ? 'Troca' : 'Pendente';
            return `
              <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-xs">
                <div class="min-w-0">
                  <span class="font-bold text-white truncate block">${escapeHTML(m?.name || 'Voluntário')}</span>
                  <span class="text-[11px] text-slate-400">${escapeHTML(r?.shortName || a.roleId)}</span>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${statusCls}">${statusLabel}</span>
              </div>
            `;
          }).join('')}
        </div>

        <div class="flex justify-end">
          <button
            type="button"
            onclick="closeDashboardPopup(); selectSchedule('${nextSchedule.id}'); setActiveTab('schedules');"
            class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition">
            Abrir Escala Completa →
          </button>
        </div>
      `;
    }
  } else if (section === 'birthdays') {
    if (titleEl) titleEl.textContent = 'Aniversariantes da Semana';
    if (subtitleEl) subtitleEl.textContent = 'Celebre e envie parabéns no WhatsApp com 1 clique';
    if (iconWrap) iconWrap.innerHTML = `<i data-lucide="cake" class="w-5 h-5"></i>`;
    const bWidget = renderBirthdayWidget();
    bodyEl.innerHTML = bWidget || `<p class="text-xs text-slate-400 text-center py-6">Nenhum aniversariante registrado nesta semana.</p>`;
  } else if (section === 'ranking') {
    if (titleEl) titleEl.textContent = 'Ranking de Engajamento & Top 5';
    if (subtitleEl) subtitleEl.textContent = 'Voluntários com maior pontuação e assiduidade na temporada';
    if (iconWrap) iconWrap.innerHTML = `<i data-lucide="trophy" class="w-5 h-5"></i>`;
    bodyEl.innerHTML = renderTopRankingBanner();
  } else if (section === 'performance') {
    if (titleEl) titleEl.textContent = 'Mapa de Melhor Rendimento por Função';
    if (subtitleEl) subtitleEl.textContent = 'Veja em qual posição cada voluntário rende melhor para escalar com precisão';
    if (iconWrap) iconWrap.innerHTML = `<i data-lucide="award" class="w-5 h-5"></i>`;

    const rows = state.members
      .map(m => ({ member: m, perf: getMemberRolePerformance(m) }))
      .sort((a, b) => {
        const scoreA = a.perf.bestRole ? a.perf.bestRole.avg : -1;
        const scoreB = b.perf.bestRole ? b.perf.bestRole.avg : -1;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return (b.member.starRating || 0) - (a.member.starRating || 0);
      });

    bodyEl.innerHTML = `
      <div class="space-y-2 max-h-96 overflow-y-auto pr-1">
        ${rows.map(({ member, perf }) => `
          <div class="p-3 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <div class="min-w-0">
              <div class="text-xs font-bold text-white truncate">${escapeHTML(member.name)}</div>
              <div class="flex flex-wrap items-center gap-1.5 mt-1">
                <span class="px-2 py-0.5 rounded-md text-[10px] font-bold badge-theme-amber">
                  ⭐ Geral: ${member.starRating || 0}/10
                </span>
                ${perf.bestRole ? `
                  <span class="px-2 py-0.5 rounded-md text-[10px] font-bold badge-theme-emerald">
                    🏆 Melhor: ${escapeHTML(perf.bestRole.roleName)} (${perf.bestRole.avg.toFixed(1)}★ • ${perf.bestRole.count}x)
                  </span>
                ` : `<span class="text-[10px] text-slate-400">Sem avaliação por função ainda</span>`}
              </div>
            </div>
            ${canManage ? `
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onclick="closeDashboardPopup(); openEvaluationModal('${member.id}', 'role')"
                  class="no-btn-scale px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] transition">
                  Avaliar
                </button>
                <button
                  type="button"
                  onclick="closeDashboardPopup(); openEvaluationModal('${member.id}', 'history')"
                  class="no-btn-scale px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-[11px] transition">
                  Histórico
                </button>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

function setDashboardView(viewKey) {
  state.dashboardView = viewKey || 'members';
  renderApp();
}

function setDashboardSearch(val) {
  state.dashboardSearch = (val || '').trim();
  renderApp();
  const inp = document.getElementById('dashboard-search-input');
  if (inp) {
    inp.focus();
    const len = inp.value.length;
    try { inp.setSelectionRange(len, len); } catch (_) {}
  }
}

function setDashboardRoleFilter(val) {
  state.dashboardRoleFilter = val || 'all';
  renderApp();
}

function setDashboardSort(val) {
  state.dashboardSort = val || 'name_asc';
  renderApp();
}

function toggleDashboardCard(cardKey) {
  if (!state.dashboardExpandedIds || typeof state.dashboardExpandedIds !== 'object') {
    state.dashboardExpandedIds = {};
  }
  state.dashboardExpandedIds[cardKey] = !state.dashboardExpandedIds[cardKey];
  renderApp();
}

function toggleAllDashboardCards(expandAll, keysList) {
  state.dashboardExpandedIds = {};
  if (expandAll && Array.isArray(keysList)) {
    keysList.forEach(k => { state.dashboardExpandedIds[k] = true; });
  }
  renderApp();
}

function renderDashboardTab() {
  const loggedUser = getLoggedInUser();
  const effectiveUser = getEffectiveUser();
  const canManage = isPrivilegedUser(loggedUser) || isPrivilegedUser(effectiveUser);
  const canMark = canMarkAttendanceUser(effectiveUser);
  const isDirector = canManage && (state.mode === 'director' || effectiveUser?.roleType === 'leader');
  const cfg = getSystemConfig();

  const view = state.dashboardView || 'members';
  const query = (state.dashboardSearch || '').toLowerCase().trim();
  const roleFilter = state.dashboardRoleFilter || 'all';
  const sortMode = state.dashboardSort || 'name_asc';
  const expandedMap = state.dashboardExpandedIds || {};

  const nextSchedule = state.schedules[0] || null;
  const nextDate = nextSchedule ? formatDateBR(nextSchedule.date) : null;
  const nextConfirmed = nextSchedule ? nextSchedule.assignments.filter(a => a.status === 'confirmed').length : 0;
  const nextTarget = nextSchedule ? getScheduleTargetPositions(nextSchedule) : 0;
  const evaluatedMembers = state.members.filter(m => getMemberRolePerformance(m).bestRole !== null);
  const bdayData = typeof getBirthdayData === 'function' ? getBirthdayData() : { birthdays: [] };
  const bdayCount = Array.isArray(bdayData.birthdays) ? bdayData.birthdays.length : 0;

  // Presentes Hoje em Tempo Real (data local YYYY-MM-DD)
  const nowLocal = new Date();
  const todayIso = `${nowLocal.getFullYear()}-${String(nowLocal.getMonth() + 1).padStart(2, '0')}-${String(nowLocal.getDate()).padStart(2, '0')}`;
  const todayBR = `${String(nowLocal.getDate()).padStart(2, '0')}/${String(nowLocal.getMonth() + 1).padStart(2, '0')}/${nowLocal.getFullYear()}`;
  const todayPresentList = [];
  state.members.forEach(m => {
    const logsToday = (Array.isArray(m.attendanceLogs) ? m.attendanceLogs : []).filter(l => {
      const d = String(l.date || '').trim();
      return d === todayIso || d === todayBR || d.startsWith(todayIso);
    });
    if (logsToday.length > 0) {
      todayPresentList.push({ member: m, log: logsToday[0] });
    }
  });
  todayPresentList.sort((a, b) => String(b.log.time || '').localeCompare(String(a.log.time || '')));

  // Pendências de Confirmação & Pedidos de Troca nas Escalas
  const pendingItems = [];
  state.schedules.forEach(s => {
    (s.assignments || []).forEach(a => {
      if (a.status === 'pending' || a.status === 'swap_requested') {
        const m = getMemberById(a.memberId);
        const r = getRoleById(a.roleId);
        if (m) {
          pendingItems.push({ schedule: s, assign: a, member: m, role: r });
        }
      }
    });
  });

  // Filtragem & Ordenação de Voluntários para a grade principal (modelo MIEADI)
  const filterAndSortMembers = (sourceList) => {
    let list = sourceList.filter(m => {
      const matchesRole = roleFilter === 'all' || (Array.isArray(m.skills) && m.skills.includes(roleFilter));
      if (!matchesRole) return false;
      if (!query) return true;
      return (
        (m.name || '').toLowerCase().includes(query) ||
        (m.nickname || '').toLowerCase().includes(query) ||
        (m.email || '').toLowerCase().includes(query) ||
        (m.phone || '').toLowerCase().includes(query) ||
        (m.congregation || '').toLowerCase().includes(query) ||
        (m.memberCardNumber || '').toLowerCase().includes(query)
      );
    });

    if (sortMode === 'name_desc') {
      list = sortItemsByCriteria(list, 'name_desc', m => m.name);
    } else if (sortMode === 'rating_desc') {
      list = [...list].sort((a, b) => {
        const pa = getMemberRolePerformance(a).bestRole?.avg || 0;
        const pb = getMemberRolePerformance(b).bestRole?.avg || 0;
        if (pb !== pa) return pb - pa;
        return (b.starRating || 0) - (a.starRating || 0);
      });
    } else if (sortMode === 'xp_desc') {
      list = [...list].sort((a, b) => (getMemberGamificationStats(b).xp || 0) - (getMemberGamificationStats(a).xp || 0));
    } else {
      list = sortItemsByCriteria(list, 'name_asc', m => m.name);
    }
    return list;
  };

  // Renderizador de Card de Voluntário no Dashboard (sempre visível, sem botão de expansão)
  const renderExpandableMemberCard = (member, extraSubtitle = '') => {
    const perf = getMemberRolePerformance(member);
    const cardCode = member.memberCardNumber || member.qrToken || member.id.toUpperCase();
    const roleLabel = getRoleTypeLabel(member.roleType);
    const initials = getInitials(member.name);

    return `
      <div class="rounded-2xl border bg-slate-900/75 border-slate-800/90 hover:border-slate-700 transition flex flex-col justify-between">
        <!-- Cabeçalho do Voluntário -->
        <div class="px-3.5 py-3 flex items-center gap-2.5 min-w-0">
          ${member.photoUrl
            ? `<img src="${escapeHTML(member.photoUrl)}" alt="${escapeHTML(member.name)}" class="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0" />`
            : `<span class="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 text-slate-200 font-display font-bold text-xs flex items-center justify-center shrink-0">${initials}</span>`}
          <div class="min-w-0 flex-1">
            <div class="text-xs font-display font-bold text-white uppercase tracking-wide truncate">
              ${escapeHTML(member.name)}
            </div>
            <div class="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400 mt-0.5">
              <span>${escapeHTML(roleLabel)}</span>
              <span>•</span>
              <span class="font-mono">#${escapeHTML(cardCode)}</span>
              ${perf.bestRole ? `<span class="text-emerald-400 font-bold">• 🏆 ${escapeHTML(perf.bestRole.roleName)} (${perf.bestRole.avg.toFixed(1)}★)</span>` : ''}
              ${extraSubtitle ? `<span class="text-amber-300 font-semibold">• ${extraSubtitle}</span>` : ''}
            </div>
          </div>
        </div>

        <!-- Conteúdo Direto (Sempre Visível) -->
        <div class="px-3.5 pb-3.5 pt-2 border-t border-slate-800/80 space-y-2.5 text-xs">
          <div class="space-y-1 text-[11px] text-slate-300">
            ${member.email ? `
              <div class="flex items-center gap-2 truncate">
                <i data-lucide="mail" class="w-3.5 h-3.5 text-slate-500 shrink-0"></i>
                <span class="truncate">${escapeHTML(member.email)}</span>
              </div>
            ` : ''}
            ${member.phone ? `
              <div class="flex items-center gap-2">
                <i data-lucide="phone" class="w-3.5 h-3.5 text-slate-500 shrink-0"></i>
                <span>${escapeHTML(member.phone)}</span>
              </div>
            ` : ''}
            ${member.congregation ? `
              <div class="flex items-center gap-2 truncate">
                <i data-lucide="map-pin" class="w-3.5 h-3.5 text-slate-500 shrink-0"></i>
                <span class="truncate">Cong. ${escapeHTML(member.congregation)}${member.age ? ` • ${escapeHTML(member.age)}` : ''}</span>
              </div>
            ` : ''}
            <div class="flex items-center gap-2">
              <i data-lucide="credit-card" class="w-3.5 h-3.5 text-amber-400 shrink-0"></i>
              <button
                type="button"
                onclick="openQrModal('${member.id}')"
                class="no-btn-scale text-amber-400 hover:underline font-semibold text-[11px]">
                Credencial QR: ${escapeHTML(cardCode)}
              </button>
            </div>
          </div>

          <!-- Funções & Avaliação -->
          <div class="flex flex-wrap items-center gap-1 pt-1">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold badge-theme-amber">
              ⭐ Geral: ${member.starRating || 0}/10
            </span>
            ${(member.skills || []).slice(0, 4).map(sid => {
              const r = getRoleById(sid);
              const rp = perf.byRole.find(p => p.roleId === sid);
              return `
                <button
                  type="button"
                  onclick="${canManage ? `openEvaluationModal('${member.id}', 'role', '${sid}')` : ''}"
                  class="no-btn-scale px-2 py-0.5 rounded-md text-[10px] font-semibold border ${r.badgeClass}">
                  ${escapeHTML(r.shortName)}${rp ? ` ★${rp.avg.toFixed(1)}` : ''}
                </button>
              `;
            }).join('')}
          </div>

          <!-- Barra Inferior de Ações do Card -->
          <div class="flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
            ${canManage ? `
              <button
                type="button"
                onclick="openMemberModal('${member.id}')"
                class="no-btn-scale flex-1 py-1.5 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-semibold text-[11px] flex items-center justify-center gap-1.5 transition">
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                <span>Editar</span>
              </button>
              ${canEvaluateVolunteers() ? `
                <button
                  type="button"
                  onclick="openEvaluationModal('${member.id}', 'role')"
                  title="Avaliar por Função & Ver Histórico"
                  class="no-btn-scale py-1.5 px-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35 font-bold text-[11px] flex items-center gap-1 transition">
                  <i data-lucide="star" class="w-3.5 h-3.5"></i>
                  <span>Avaliar</span>
                </button>
              ` : ''}
              <button
                type="button"
                onclick="sendMemberAccessViaWhatsApp('${member.id}')"
                title="Enviar acesso no WhatsApp"
                class="no-btn-scale p-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition">
                <i data-lucide="send" class="w-3.5 h-3.5"></i>
              </button>
            ` : `
              <button
                type="button"
                onclick="openQrModal('${member.id}')"
                class="no-btn-scale flex-1 py-1.5 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-semibold text-[11px] flex items-center justify-center gap-1.5 transition">
                <i data-lucide="qr-code" class="w-3.5 h-3.5"></i>
                <span>Ver Credencial QR</span>
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  };

  // Montar conteúdo da seção ativa (conforme o KPI clicado)
  let mainSectionHtml = '';

  if (view === 'members' || view === 'performance') {
    const baseList = view === 'performance' ? evaluatedMembers : state.members;
    const filtered = filterAndSortMembers(baseList);

    mainSectionHtml = `
      <!-- Barra Filtros e Busca (Estilo MIEADI) -->
      <div class="glass-panel rounded-2xl p-4 border border-slate-800/90 space-y-3">
        <div class="flex items-center gap-2 text-xs font-bold text-slate-200">
          <i data-lucide="filter" class="w-3.5 h-3.5 text-slate-400"></i>
          <span>Filtros e Busca</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          <div class="md:col-span-6 relative">
            <i data-lucide="search" class="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input
              id="dashboard-search-input"
              type="text"
              value="${escapeHTML(state.dashboardSearch || '')}"
              oninput="setDashboardSearch(this.value)"
              placeholder="Buscar por nome, email, telefone, congregação..."
              class="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500/60 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none" />
          </div>
          <div class="md:col-span-3">
            <select
              onchange="setDashboardRoleFilter(this.value)"
              class="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none">
              <option value="all" ${roleFilter === 'all' ? 'selected' : ''}>Todas as Funções</option>
              ${state.roles.map(r => `<option value="${r.id}" ${roleFilter === r.id ? 'selected' : ''}>${escapeHTML(r.shortName)}</option>`).join('')}
            </select>
          </div>
          <div class="md:col-span-3">
            <select
              onchange="setDashboardSort(this.value)"
              class="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none">
              <option value="name_asc" ${sortMode === 'name_asc' ? 'selected' : ''}>Nome (A–Z)</option>
              <option value="name_desc" ${sortMode === 'name_desc' ? 'selected' : ''}>Nome (Z–A)</option>
              <option value="rating_desc" ${sortMode === 'rating_desc' ? 'selected' : ''}>Melhor Rendimento</option>
              <option value="xp_desc" ${sortMode === 'xp_desc' ? 'selected' : ''}>Mais XP no Ranking</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Contador -->
      <div class="flex items-center justify-between px-1 text-xs text-slate-400">
        <span><strong class="text-slate-200">${filtered.length}</strong> de ${baseList.length} ${view === 'performance' ? 'avaliados por função' : 'voluntários'} encontrados</span>
      </div>

      <!-- Grade 3 Colunas de Cards Diretos -->
      ${filtered.length > 0 ? `
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          ${filtered.map(m => renderExpandableMemberCard(m)).join('')}
        </div>
      ` : `
        <div class="glass-panel rounded-2xl p-8 text-center border border-slate-800 space-y-2">
          <p class="text-sm font-bold text-slate-300">
            ${view === 'performance' ? 'Nenhum voluntário avaliado por função ainda.' : 'Nenhum voluntário encontrado com esse filtro.'}
          </p>
          ${view === 'performance' ? `<p class="text-xs text-slate-400">Clique no card <strong>Total Voluntários</strong> e clique em <strong>Avaliar</strong> para registrar notas por função.</p>` : ''}
        </div>
      `}
    `;
  } else if (view === 'roles') {
    mainSectionHtml = `
      <div class="flex items-center justify-between px-1 text-xs text-slate-400">
        <span><strong class="text-slate-200">${state.roles.length}</strong> funções oficiais da mídia</span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        ${state.roles.map(role => {
          const qualified = state.members.filter(m => Array.isArray(m.skills) && m.skills.includes(role.id));
          return `
            <div class="rounded-2xl border bg-slate-900/75 border-slate-800/90 hover:border-slate-700 transition">
              <div class="px-3.5 py-3 flex items-center gap-2.5 min-w-0">
                <span class="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${role.badgeClass}">
                  <i data-lucide="${role.icon}" class="w-4 h-4"></i>
                </span>
                <div class="min-w-0">
                  <div class="text-xs font-display font-bold text-white uppercase tracking-wide truncate">${escapeHTML(role.shortName)}</div>
                  <div class="text-[10px] text-slate-400 truncate mt-0.5">${escapeHTML(role.category)} • ${qualified.length} habilitados</div>
                </div>
              </div>
              <div class="px-3.5 pb-3.5 pt-2 border-t border-slate-800/80 space-y-2 text-xs">
                <p class="text-[11px] text-slate-400">📍 ${escapeHTML(role.station || 'Templo Sede')}</p>
                <div class="flex flex-wrap gap-1.5">
                  ${qualified.length > 0 ? qualified.map(m => `
                    <span class="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 text-[10px] font-semibold">
                      ${escapeHTML(m.name)}
                    </span>
                  `).join('') : `<span class="text-[11px] text-slate-500 italic">Nenhum voluntário vinculado</span>`}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else if (view === 'schedule') {
    mainSectionHtml = !nextSchedule
      ? `<div class="glass-panel rounded-2xl p-8 text-center text-xs text-slate-400">Nenhum culto programado no momento.</div>`
      : `
        <div class="glass-panel rounded-2xl p-4 border border-slate-800/90 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-xs font-bold text-amber-400 uppercase">${nextDate.full} • ${nextSchedule.callTime} chegada | ${nextSchedule.startTime} início</div>
            <h2 class="text-base font-display font-extrabold text-white mt-0.5">${escapeHTML(nextSchedule.title)}</h2>
            <p class="text-xs text-slate-400">${nextSchedule.assignments.length}/${nextTarget} escalados • ${nextConfirmed} confirmados</p>
          </div>
          <button
            type="button"
            onclick="selectSchedule('${nextSchedule.id}'); setActiveTab('schedules');"
            class="no-btn-scale px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition">
            Gerenciar Escala Completa →
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 items-start">
          ${nextSchedule.assignments.map(a => {
            const m = getMemberById(a.memberId);
            const r = getRoleById(a.roleId);
            if (!m) return '';
            const st = a.status === 'confirmed' ? '✅ OK' : a.status === 'swap_requested' ? '⚠️ Troca' : '⏳ Pendente';
            return renderExpandableMemberCard(m, `${r?.shortName || a.roleId} (${st})`);
          }).join('')}
        </div>
      `;
  } else if (view === 'present_today') {
    mainSectionHtml = `
      <div class="glass-panel rounded-2xl p-4 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Presença em Tempo Real • Hoje (${todayBR})</span>
          </div>
          <h2 class="text-base font-display font-extrabold text-white mt-0.5">
            ${todayPresentList.length} de ${state.members.length} voluntários presentes hoje
          </h2>
          <p class="text-xs text-slate-400">Atualizado automaticamente conforme as leituras de QR Code são registradas na nuvem.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          ${canMark ? `
            <button
              type="button"
              onclick="openScanAttendanceModal()"
              class="no-btn-scale px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition">
              <i data-lucide="scan-line" class="w-3.5 h-3.5"></i>
              <span>Marcar Presença QR</span>
            </button>
          ` : ''}
          <button
            type="button"
            onclick="syncFromCloud(false)"
            class="no-btn-scale px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs flex items-center gap-1.5 transition">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Atualizar Agora</span>
          </button>
        </div>
      </div>

      ${todayPresentList.length > 0 ? `
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 items-start">
          ${todayPresentList.map(({ member, log }) =>
            renderExpandableMemberCard(member, `✓ ${log.time || 'Hoje'} (${log.verifiedBy || 'QR'})`)
          ).join('')}
        </div>
      ` : `
        <div class="glass-panel rounded-2xl p-8 text-center border border-slate-800 space-y-2">
          <div class="text-sm font-bold text-slate-300">Nenhuma presença registrada hoje (${todayBR}) ainda.</div>
          <p class="text-xs text-slate-400">Assim que os voluntários passarem o QR Code na chegada, eles aparecerão aqui em tempo real.</p>
        </div>
      `}
    `;
  } else if (view === 'pending') {
    mainSectionHtml = `
      <div class="glass-panel rounded-2xl p-4 border border-amber-500/30 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="text-xs font-bold text-amber-400 uppercase">Atenção da Liderança</div>
          <h2 class="text-base font-display font-extrabold text-white mt-0.5">
            ${pendingItems.length} pendência(s) de confirmação ou pedido(s) de troca
          </h2>
          <p class="text-xs text-slate-400">Confirme ou envie lembrete no WhatsApp com 1 clique diretamente daqui.</p>
        </div>
        <button
          type="button"
          onclick="setActiveTab('schedules')"
          class="no-btn-scale px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-bold text-xs transition">
          Abrir Tela de Escalas →
        </button>
      </div>

      ${pendingItems.length > 0 ? `
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          ${pendingItems.map(({ schedule, assign, member, role }) => {
            const isSwap = assign.status === 'swap_requested';
            return `
              <div class="rounded-2xl p-3.5 bg-slate-900/75 border ${isSwap ? 'border-rose-500/45' : 'border-slate-800/90'} flex flex-col justify-between gap-3">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <div class="text-xs font-display font-bold text-white uppercase truncate">${escapeHTML(member.name)}</div>
                    <div class="text-[11px] text-amber-300 font-semibold truncate mt-0.5">${escapeHTML(role?.shortName || assign.roleId)} • ${escapeHTML(schedule.title)}</div>
                    ${assign.swapNote ? `<div class="text-[10px] text-rose-300 mt-1 italic">"${escapeHTML(assign.swapNote)}"</div>` : ''}
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${isSwap ? 'badge-theme-rose' : 'badge-theme-amber'}">
                    ${isSwap ? '⚠ Troca' : '⏳ Pendente'}
                  </span>
                </div>
                ${isDirector ? `
                  <div class="flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
                    <button
                      type="button"
                      onclick="toggleAssignmentStatus('${schedule.id}', '${assign.roleId}', 'confirmed')"
                      class="no-btn-scale flex-1 py-1.5 px-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/35 text-[11px] font-bold transition">
                      ✓ Confirmar
                    </button>
                    <button
                      type="button"
                      onclick="sendIndividualWhatsAppReminder('${schedule.id}', '${assign.roleId}', '${member.id}')"
                      class="no-btn-scale py-1.5 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold flex items-center gap-1 transition">
                      <i data-lucide="send" class="w-3 h-3"></i>
                      <span>Avisar</span>
                    </button>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="glass-panel rounded-2xl p-8 text-center border border-emerald-500/25 space-y-1">
          <div class="text-sm font-bold text-emerald-300">✅ Tudo confirmado!</div>
          <p class="text-xs text-slate-400">Nenhuma confirmação pendente ou pedido de troca nas escalas ativas.</p>
        </div>
      `}
    `;
  } else if (view === 'highlights') {
    mainSectionHtml = `
      <div class="space-y-4">
        ${renderTopRankingBanner()}
      </div>
    `;
  }

  return `
    <div class="space-y-4 animate-view">
      <!-- Breadcrumb + Título + Ações (Estilo MIEADI) -->
      <div class="space-y-2">
        <div class="text-[11px] text-slate-500 flex items-center gap-1.5">
          <span>${escapeHTML(cfg.appName || 'AD MÍDIA HUB')}</span>
          <span>›</span>
          <span class="text-slate-300 font-semibold">Dashboard Geral</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="text-xl sm:text-2xl font-display font-extrabold text-white flex items-center gap-2.5">
              <i data-lucide="layout-dashboard" class="w-6 h-6 text-slate-300"></i>
              <span>Dashboard Geral</span>
            </h1>
            <p class="text-xs text-slate-400 mt-0.5">
              Central em tempo real • <strong>${state.members.length}</strong> voluntários • <strong class="text-emerald-400">${todayPresentList.length} presente(s) hoje</strong>
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            ${canMark ? `
              <button
                type="button"
                onclick="openScanAttendanceModal()"
                class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs shadow-sm transition">
                <i data-lucide="scan-line" class="w-3.5 h-3.5"></i>
                <span>Frequência QR</span>
              </button>
            ` : ''}
            ${isDirector ? `
              <button
                type="button"
                onclick="openNewScheduleModal()"
                class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs transition">
                <i data-lucide="calendar-plus" class="w-3.5 h-3.5 text-amber-400"></i>
                <span>Nova Escala</span>
              </button>
              <button
                type="button"
                onclick="openMemberModal()"
                class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm transition">
                <i data-lucide="plus" class="w-4 h-4"></i>
                <span>Novo Voluntário</span>
              </button>
            ` : ''}
          </div>
        </div>
      </div>

      <!-- 6 KPI Cards Horizontais em Linha Única (Com Presentes Hoje AO VIVO & Pendências) -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <!-- KPI 1: Total Voluntários -->
        <button
          type="button"
          onclick="setDashboardView('members')"
          class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
            view === 'members'
              ? 'bg-slate-900/95 border-amber-500 ring-1 ring-amber-500/40 shadow'
              : 'bg-slate-900/60 border-slate-800/90 hover:border-slate-700'
          }">
          <div class="min-w-0">
            <span class="block text-[11px] font-medium text-slate-400 truncate">Total Voluntários</span>
            <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${state.members.length}</span>
          </div>
          <span class="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/25 text-blue-400 flex items-center justify-center shrink-0">
            <i data-lucide="users" class="w-4 h-4"></i>
          </span>
        </button>

        <!-- KPI 2: Presentes Hoje em Tempo Real -->
        <button
          type="button"
          onclick="setDashboardView('present_today')"
          class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
            view === 'present_today'
              ? 'bg-slate-900/95 border-emerald-500 ring-1 ring-emerald-500/40 shadow'
              : 'bg-slate-900/60 border-slate-800/90 hover:border-emerald-500/40'
          }">
          <div class="min-w-0">
            <span class="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 truncate">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
              <span>Presentes Hoje</span>
            </span>
            <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${todayPresentList.length}</span>
          </div>
          <span class="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center shrink-0">
            <i data-lucide="user-check" class="w-4 h-4"></i>
          </span>
        </button>

        <!-- KPI 3: Próximo Culto -->
        <button
          type="button"
          onclick="setDashboardView('schedule')"
          class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
            view === 'schedule'
              ? 'bg-slate-900/95 border-amber-500 ring-1 ring-amber-500/40 shadow'
              : 'bg-slate-900/60 border-slate-800/90 hover:border-slate-700'
          }">
          <div class="min-w-0">
            <span class="block text-[11px] font-medium text-slate-400 truncate">Próx. Culto</span>
            <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${nextSchedule ? `${nextSchedule.assignments.length}/${nextTarget}` : '0'}</span>
          </div>
          <span class="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/25 text-cyan-400 flex items-center justify-center shrink-0">
            <i data-lucide="calendar-check-2" class="w-4 h-4"></i>
          </span>
        </button>

        <!-- KPI 4: Pendências & Trocas -->
        <button
          type="button"
          onclick="setDashboardView('pending')"
          class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
            view === 'pending'
              ? 'bg-slate-900/95 border-amber-500 ring-1 ring-amber-500/40 shadow'
              : 'bg-slate-900/60 border-slate-800/90 hover:border-slate-700'
          }">
          <div class="min-w-0">
            <span class="block text-[11px] font-medium text-slate-400 truncate">Pendências</span>
            <span class="block text-2xl font-display font-extrabold ${pendingItems.length > 0 ? 'text-amber-300' : 'text-emerald-400'} mt-1 leading-none">${pendingItems.length}</span>
          </div>
          <span class="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/25 text-rose-400 flex items-center justify-center shrink-0">
            <i data-lucide="bell-ring" class="w-4 h-4"></i>
          </span>
        </button>

        <!-- KPI 5: Funções & Avaliações -->
        <button
          type="button"
          onclick="setDashboardView('roles')"
          class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
            view === 'roles'
              ? 'bg-slate-900/95 border-amber-500 ring-1 ring-amber-500/40 shadow'
              : 'bg-slate-900/60 border-slate-800/90 hover:border-slate-700'
          }">
          <div class="min-w-0">
            <span class="block text-[11px] font-medium text-slate-400 truncate">Funções</span>
            <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${state.roles.length}</span>
          </div>
          <span class="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center shrink-0">
            <i data-lucide="layers" class="w-4 h-4"></i>
          </span>
        </button>

        <!-- KPI 6: Aniversariantes & Top 5 -->
        <button
          type="button"
          onclick="setDashboardView('highlights')"
          class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
            view === 'highlights'
              ? 'bg-slate-900/95 border-amber-500 ring-1 ring-amber-500/40 shadow'
              : 'bg-slate-900/60 border-slate-800/90 hover:border-slate-700'
          }">
          <div class="min-w-0">
            <span class="block text-[11px] font-medium text-slate-400 truncate">Anivers. / Top</span>
            <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${bdayCount}</span>
          </div>
          <span class="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/25 text-amber-400 flex items-center justify-center shrink-0">
            <i data-lucide="trophy" class="w-4 h-4"></i>
          </span>
        </button>
      </div>

      <!-- Barra Compacta de Acesso Rápido (1 Tela Só) -->
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onclick="setDashboardView('performance')"
          class="no-btn-scale inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition ${
            view === 'performance'
              ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
              : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
          }">
          <i data-lucide="award" class="w-3.5 h-3.5 text-emerald-400"></i>
          <span>Avaliados p/ Função (${evaluatedMembers.length})</span>
        </button>
        ${canManage ? `
          <button
            type="button"
            onclick="exportCanteenReportPDF()"
            class="no-btn-scale inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-[11px] font-semibold transition">
            <i data-lucide="file-text" class="w-3.5 h-3.5 text-amber-400"></i>
            <span>Lista Cantina (PDF)</span>
          </button>
          <button
            type="button"
            onclick="exportAttendanceReportPDF()"
            class="no-btn-scale inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-[11px] font-semibold transition">
            <i data-lucide="clipboard-check" class="w-3.5 h-3.5 text-emerald-400"></i>
            <span>Relatório Frequência</span>
          </button>
        ` : ''}
        <button
          type="button"
          onclick="setActiveTab('schedules')"
          class="no-btn-scale inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-[11px] font-semibold transition">
          <i data-lucide="calendar-days" class="w-3.5 h-3.5 text-cyan-400"></i>
          <span>Todas as Escalas</span>
        </button>
        <button
          type="button"
          onclick="syncFromCloud(false)"
          class="no-btn-scale inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-[11px] font-semibold transition ml-auto">
          <i data-lucide="refresh-cw" class="w-3.5 h-3.5 text-emerald-400"></i>
          <span>Sincronizar Agora</span>
        </button>
      </div>

      <!-- Fila de Aprovação de Novos Cadastros (se houver pendentes) -->
      ${renderPendingRegistrationsPanel()}

      <!-- Torre de Controle Ao Vivo (Modelo SkalaCrew: Efetivo, QR, Cautelas, Setores e Telemetria) -->
      ${renderControlTowerPanel()}

      <!-- Aniversariantes da Semana e do Mês (Sempre à mostra, sem ocultar) -->
      ${renderBirthdayWidget()}

      <!-- Conteúdo Principal Dinâmico (Busca + Cards) -->
      ${mainSectionHtml}
    </div>
  `;
}

// ============================================================================
// ABA DEDICADA: MAPA DE CONTEÚDO & STORYBOARD DE PRODUÇÃO
// ============================================================================

function setContentTab(tab) {
  const allowed = ['logistics', 'org_trello', 'map', 'storyboard'];
  state.contentTab = allowed.includes(tab) ? tab : 'logistics';
  renderApp();
}

function setContentSearch(val) {
  state.contentSearch = (val || '').trim();
  renderApp();
  const inp = document.getElementById('content-search-input');
  if (inp) {
    inp.focus();
    try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (_) {}
  }
}

function setContentStatusFilter(val) {
  state.contentStatusFilter = val || 'all';
  renderApp();
}

function closeContentItemModal() {
  document.getElementById('modal-content-item')?.classList.add('hidden');
}

function openContentItemModal(itemId = null) {
  const modal = document.getElementById('modal-content-item');
  if (!modal) return;
  const item = itemId ? (state.contentMap || []).find(c => c.id === itemId) : null;

  const titleEl = document.getElementById('content-modal-title');
  if (titleEl) titleEl.textContent = item ? 'Editar Item do Mapa de Conteúdo' : 'Novo Item no Mapa de Conteúdo';
  document.getElementById('content-item-id').value = item ? item.id : '';
  document.getElementById('content-item-title').value = item ? item.title : '';
  document.getElementById('content-item-format').value = item ? item.format : 'Reels / Vídeo Vertical';
  document.getElementById('content-item-date').value = item ? (item.date || '') : getTodayIsoLocal();
  document.getElementById('content-item-status').value = item ? (item.status || 'idea') : 'idea';
  document.getElementById('content-item-notes').value = item ? (item.notes || '') : '';

  const channelEl = document.getElementById('content-item-channel');
  if (channelEl) channelEl.value = item ? (item.channel || 'Instagram Reels') : 'Instagram Reels';
  const linkEl = document.getElementById('content-item-link');
  if (linkEl) linkEl.value = item ? (item.link || '') : '';

  const schedSel = document.getElementById('content-item-schedule');
  if (schedSel) {
    schedSel.innerHTML = `<option value="">-- Geral / Sem culto específico --</option>` + (state.schedules || []).map(s =>
      `<option value="${s.id}" ${item && item.scheduleId === s.id ? 'selected' : ''}>${formatDateBR(s.date).short} — ${escapeHTML(s.title)}</option>`
    ).join('');
  }

  const ownerSel = document.getElementById('content-item-owner');
  if (ownerSel) {
    const sorted = sortItemsByCriteria(state.members, 'name_asc', m => m.name);
    ownerSel.innerHTML = `<option value="">-- A definir --</option>` + sorted.map(m =>
      `<option value="${m.id}" ${item && item.ownerId === m.id ? 'selected' : ''}>${escapeHTML(m.name)}</option>`
    ).join('');
  }

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

function handleSaveContentItem(e) {
  e.preventDefault();
  if (!Array.isArray(state.contentMap)) state.contentMap = [];

  const id = document.getElementById('content-item-id').value;
  const title = document.getElementById('content-item-title').value.trim();
  const format = document.getElementById('content-item-format').value;
  const date = document.getElementById('content-item-date').value;
  const ownerId = document.getElementById('content-item-owner').value;
  const status = document.getElementById('content-item-status').value || 'idea';
  const scheduleId = document.getElementById('content-item-schedule')?.value || '';
  const channel = document.getElementById('content-item-channel')?.value || 'Instagram Reels';
  const link = (document.getElementById('content-item-link')?.value || '').trim();
  const notes = document.getElementById('content-item-notes').value.trim();

  if (!title) return;

  if (id) {
    const existing = state.contentMap.find(c => c.id === id);
    if (existing) {
      Object.assign(existing, { title, format, date, ownerId, status, scheduleId, channel, link, notes, updatedAt: new Date().toISOString() });
    }
    showToast(`Conteúdo "${title}" atualizado!`, 'emerald');
  } else {
    state.contentMap.unshift({
      id: 'cnt_' + Date.now(),
      title,
      format,
      date,
      ownerId,
      status,
      scheduleId,
      channel,
      link,
      notes,
      createdAt: new Date().toISOString()
    });
    showToast(`Conteúdo "${title}" adicionado ao Mapa de Conteúdo!`, 'emerald');
  }

  saveData();
  closeContentItemModal();
  renderApp();
}

function setContentItemStatus(itemId, nextStatus) {
  const item = (state.contentMap || []).find(c => c.id === itemId);
  if (!item) return;
  item.status = nextStatus;
  item.updatedAt = new Date().toISOString();
  saveData();
  renderApp();
}

function applyDefaultWorshipContentTemplate() {
  if (!Array.isArray(state.contentMap)) state.contentMap = [];
  const targetSched = state.schedules.find(s => s.id === state.contentScheduleFilter)
    || state.schedules.find(s => s.id === state.selectedScheduleId)
    || state.schedules[0]
    || null;
  const baseDate = targetSched?.date || getTodayIsoLocal();
  const schedLabel = targetSched ? targetSched.title : 'Culto';
  const schedId = targetSched ? targetSched.id : '';

  const templateItems = [
    {
      title: `Stories Bastidores & Chegada — ${schedLabel}`,
      format: 'Stories',
      channel: 'Instagram Stories',
      notes: 'Mostrar equipe montando câmeras, passagem de som, telão e boas-vindas aos irmãos.'
    },
    {
      title: `Stories Louvor & Adoração — ${schedLabel}`,
      format: 'Stories',
      channel: 'Instagram Stories',
      notes: 'Captar 3 a 4 sequências verticais do louvor com áudio limpo e reação da igreja.'
    },
    {
      title: `Stories Palavra & Frase de Impacto — ${schedLabel}`,
      format: 'Stories',
      channel: 'Instagram Stories',
      notes: 'Registrar trecho marcante da pregação + texto bíblico principal na tela.'
    },
    {
      title: `Reels Resumo 48h — ${schedLabel}`,
      format: 'Reels / Vídeo Vertical',
      channel: 'Instagram Reels',
      notes: 'Edição dinâmica (30-45s) com melhores momentos do louvor, altar e ministração da palavra.'
    },
    {
      title: `Carrossel de Fotos Oficiais — ${schedLabel}`,
      format: 'Carrossel / Post',
      channel: 'Instagram Feed',
      notes: 'Seleção das 8 melhores fotos tratadas (capa de impacto + louvor + palavra + comunhão).'
    }
  ];

  const baseTs = Date.now();
  templateItems.reverse().forEach((tpl, idx) => {
    state.contentMap.unshift({
      id: `cnt_${baseTs}_${idx}`,
      title: tpl.title,
      format: tpl.format,
      channel: tpl.channel,
      date: baseDate,
      ownerId: '',
      status: 'idea',
      scheduleId: schedId,
      link: '',
      notes: tpl.notes,
      createdAt: new Date().toISOString()
    });
  });

  saveData();
  renderApp();
  showToast(`Pacote padrão de 5 entregas criado para "${schedLabel}"!`, 'emerald');
}

function shareContentMapWhatsApp() {
  const items = Array.isArray(state.contentMap) ? state.contentMap : [];
  const filtered = items.filter(i => {
    const matchSched = !state.contentScheduleFilter || state.contentScheduleFilter === 'all' || i.scheduleId === state.contentScheduleFilter;
    const matchStatus = !state.contentStatusFilter || state.contentStatusFilter === 'all' || (i.status || 'idea') === state.contentStatusFilter;
    return matchSched && matchStatus;
  });

  if (filtered.length === 0) {
    showToast('Nenhuma pauta para enviar no WhatsApp.', 'amber');
    return;
  }

  const labels = { idea: '💡 Ideia', production: '🎬 Em Produção', approved: '✅ Aprovado', published: '🚀 Publicado' };
  const lines = [
    `📋 *MAPA DE CONTEÚDO — ${getSystemConfig().appName}*`,
    `Total de pautas: ${filtered.length}`,
    '',
    ...filtered.map((item, idx) => {
      const owner = item.ownerId ? getMemberById(item.ownerId)?.name : 'A definir';
      const dateLabel = item.date ? item.date.split('-').reverse().join('/') : 'Sem data';
      return `*${idx + 1}. ${item.title}*\n   ${labels[item.status] || '💡 Ideia'} • ${item.channel || item.format}\n   📅 ${dateLabel} • 👤 ${owner}${item.link ? `\n   🔗 ${item.link}` : ''}`;
    })
  ];
  window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
}

function cycleContentItemStatus(itemId) {
  const item = (state.contentMap || []).find(c => c.id === itemId);
  if (!item) return;
  const order = ['idea', 'production', 'approved', 'published'];
  const idx = order.indexOf(item.status || 'idea');
  item.status = order[(idx + 1) % order.length];
  saveData();
  renderApp();
}

function deleteContentItem(itemId) {
  const item = (state.contentMap || []).find(c => c.id === itemId);
  if (!item) return;
  if (!confirm(`Remover "${item.title}" do Mapa de Conteúdo?`)) return;
  state.contentMap = (state.contentMap || []).filter(c => c.id !== itemId);
  saveData();
  renderApp();
  showToast('Item removido do Mapa de Conteúdo.', 'amber');
}

function renderContentAndStoryboardTab() {
  const loggedUser = getLoggedInUser();
  const effectiveUser = getEffectiveUser();
  const canManage = isPrivilegedUser(loggedUser) || isPrivilegedUser(effectiveUser);
  const isDirector = canManage && (state.mode === 'director' || effectiveUser?.roleType === 'leader');
  const cfg = getSystemConfig();

  const subTab = state.contentTab || 'map';
  const viewMode = state.contentViewMode || 'grid';
  const schedFilter = state.contentScheduleFilter || 'all';
  const items = Array.isArray(state.contentMap) ? state.contentMap : [];
  const query = (state.contentSearch || '').toLowerCase().trim();
  const statusFilter = state.contentStatusFilter || 'all';

  const statusMeta = {
    idea: { label: '💡 Ideia / Pauta', short: 'Ideia', cls: 'badge-theme-cyan', colBorder: 'border-cyan-500/30' },
    production: { label: '🎬 Em Produção', short: 'Produção', cls: 'badge-theme-amber', colBorder: 'border-amber-500/30' },
    approved: { label: '✅ Aprovado', short: 'Aprovado', cls: 'badge-theme-emerald', colBorder: 'border-emerald-500/30' },
    published: { label: '🚀 Publicado', short: 'Publicado', cls: 'badge-theme-purple', colBorder: 'border-purple-500/30' }
  };

  const countByStatus = {
    idea: items.filter(i => (i.status || 'idea') === 'idea').length,
    production: items.filter(i => i.status === 'production').length,
    approved: items.filter(i => i.status === 'approved').length,
    published: items.filter(i => i.status === 'published').length
  };

  const filteredItems = items.filter(i => {
    const matchStatus = statusFilter === 'all' || (i.status || 'idea') === statusFilter;
    if (!matchStatus) return false;
    const matchSched = schedFilter === 'all' || i.scheduleId === schedFilter;
    if (!matchSched) return false;
    if (!query) return true;
    const owner = i.ownerId ? getMemberById(i.ownerId) : null;
    return (
      (i.title || '').toLowerCase().includes(query) ||
      (i.format || '').toLowerCase().includes(query) ||
      (i.channel || '').toLowerCase().includes(query) ||
      (i.notes || '').toLowerCase().includes(query) ||
      (owner?.name || '').toLowerCase().includes(query)
    );
  });

  const selectedSchedule = state.schedules.find(s => s.id === state.selectedScheduleId) || state.schedules[0] || null;

  const renderContentCard = (item, compact = false) => {
    const st = statusMeta[item.status] || statusMeta.idea;
    const owner = item.ownerId ? getMemberById(item.ownerId) : null;
    const sched = item.scheduleId ? state.schedules.find(s => s.id === item.scheduleId) : null;
    const dateLabel = item.date ? item.date.split('-').reverse().join('/') : 'Sem data';
    return `
      <div class="rounded-2xl ${compact ? 'p-3' : 'p-4'} bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 transition flex flex-col justify-between gap-2.5">
        <div class="space-y-2">
          <div class="flex items-start justify-between gap-1.5">
            <div class="flex flex-wrap items-center gap-1 min-w-0">
              <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-800 text-slate-200 border border-slate-700 truncate">
                ${escapeHTML(item.channel || item.format || 'Conteúdo')}
              </span>
              ${sched ? `
                <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/25 truncate max-w-[140px]">
                  📅 ${escapeHTML(sched.title)}
                </span>
              ` : ''}
            </div>
            ${!compact ? `
              <button
                type="button"
                onclick="${canManage ? `cycleContentItemStatus('${item.id}')` : ''}"
                title="${canManage ? 'Clique para avançar o status' : ''}"
                class="no-btn-scale px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${st.cls}">
                ${st.label}
              </button>
            ` : ''}
          </div>
          <h3 class="${compact ? 'text-xs' : 'text-sm'} font-display font-bold text-white leading-snug">${escapeHTML(item.title)}</h3>
          ${item.notes ? `<p class="text-[11px] text-slate-300 leading-relaxed whitespace-pre-line ${compact ? 'line-clamp-3' : ''}">${escapeHTML(item.notes)}</p>` : ''}
          ${item.link ? `<div>${renderRefLinkBadge(item.link)}</div>` : ''}
        </div>

        <div class="space-y-2 pt-2 border-t border-slate-800/80">
          <div class="flex items-center justify-between text-[11px] text-slate-400">
            <span>📅 ${dateLabel}</span>
            <span class="truncate ml-2">👤 <strong class="text-slate-200">${escapeHTML(owner ? owner.name : 'A definir')}</strong></span>
          </div>
          ${canManage ? `
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                onclick="openContentItemModal('${item.id}')"
                class="no-btn-scale flex-1 py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1 transition">
                <i data-lucide="pencil" class="w-3 h-3"></i>
                <span>Editar</span>
              </button>
              <button
                type="button"
                onclick="cycleContentItemStatus('${item.id}')"
                title="Avançar para próxima etapa"
                class="no-btn-scale py-1.5 px-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35 text-[11px] font-bold transition">
                ${compact ? 'Mover →' : 'Avançar →'}
              </button>
              <button
                type="button"
                onclick="deleteContentItem('${item.id}')"
                title="Excluir pauta"
                class="no-btn-scale p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 transition">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  };

  return `
    <div class="space-y-5 animate-view">
      <!-- Breadcrumb + Título + Sub-abas (Estilo MIEADI) -->
      <div class="space-y-2">
        <div class="text-[11px] text-slate-500 flex items-center gap-1.5">
          <span>${escapeHTML(cfg.appName || 'AD MÍDIA HUB')}</span>
          <span>›</span>
          <span class="text-slate-300 font-semibold">Mapa de Conteúdo & Storyboard</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="text-xl sm:text-2xl font-display font-extrabold text-white flex items-center gap-2.5">
              <i data-lucide="clapperboard" class="w-6 h-6 text-slate-300"></i>
              <span>Mapa de Conteúdo & Storyboard</span>
            </h1>
            <p class="text-xs text-slate-400 mt-0.5">
              Planeje pautas de Reels, Posts, Stories, Avisos e controle o roteiro visual (Storyboard) de cada culto.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <div class="inline-flex flex-wrap p-1 rounded-xl bg-slate-900/90 border border-slate-800 gap-1">
              <button
                type="button"
                onclick="setContentTab('logistics')"
                class="no-btn-scale px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  subTab === 'logistics' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }">
                🎬 Logística de Conteúdo
              </button>
              <button
                type="button"
                onclick="setContentTab('org_trello')"
                class="no-btn-scale px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  subTab === 'org_trello' ? 'bg-orange-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                }">
                🏗️ Organograma &amp; Trello
              </button>
              <button
                type="button"
                onclick="setContentTab('map')"
                class="no-btn-scale px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  subTab === 'map' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                }">
                📋 Pautas (${items.length})
              </button>
              <button
                type="button"
                onclick="setContentTab('storyboard')"
                class="no-btn-scale px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  subTab === 'storyboard' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                }">
                🎥 Storyboard Culto
              </button>
            </div>

            ${subTab === 'map' ? `
              ${items.length > 0 ? `
                <button
                  type="button"
                  onclick="shareContentMapWhatsApp()"
                  title="Enviar pautas no WhatsApp"
                  class="no-btn-scale inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition">
                  <i data-lucide="send" class="w-3.5 h-3.5"></i>
                  <span class="hidden sm:inline">WhatsApp</span>
                </button>
              ` : ''}
              ${canManage ? `
                <button
                  type="button"
                  onclick="applyDefaultWorshipContentTemplate()"
                  title="Criar automaticamente o pacote padrão de 5 entregas de cobertura de culto"
                  class="no-btn-scale inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/35 font-bold text-xs transition">
                  <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                  <span>Modelo de Culto</span>
                </button>
                <button
                  type="button"
                  onclick="openContentItemModal()"
                  class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-sm transition">
                  <i data-lucide="plus" class="w-4 h-4"></i>
                  <span>Novo Conteúdo</span>
                </button>
              ` : ''}
            ` : ''}
          </div>
        </div>
      </div>

      ${subTab === 'logistics' ? renderLogisticsBoardSubTab(canManage) : subTab === 'org_trello' ? renderOrgAndTrelloSubTab(canManage) : subTab === 'map' ? `
        <!-- 4 KPI Cards do Mapa de Conteúdo (Estilo MIEADI) -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          ${[
            { k: 'all', label: 'Total de Pautas', val: items.length, icon: 'layout-list', tone: 'bg-blue-500/15 border-blue-500/25 text-blue-400' },
            { k: 'production', label: 'Em Produção', val: countByStatus.production, icon: 'clapperboard', tone: 'bg-amber-500/15 border-amber-500/25 text-amber-400' },
            { k: 'approved', label: 'Aprovados', val: countByStatus.approved, icon: 'check-circle-2', tone: 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400' },
            { k: 'published', label: 'Publicados', val: countByStatus.published, icon: 'rocket', tone: 'bg-indigo-500/15 border-indigo-500/25 text-indigo-400' }
          ].map(kpi => `
            <button
              type="button"
              onclick="setContentStatusFilter('${kpi.k}')"
              class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
                statusFilter === kpi.k
                  ? 'bg-slate-900/95 border-amber-500 ring-1 ring-amber-500/40 shadow'
                  : 'bg-slate-900/60 border-slate-800/90 hover:border-slate-700'
              }">
              <div>
                <span class="block text-[11px] font-medium text-slate-400">${kpi.label}</span>
                <span class="block text-2xl font-display font-extrabold text-white mt-1 leading-none">${kpi.val}</span>
              </div>
              <span class="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${kpi.tone}">
                <i data-lucide="${kpi.icon}" class="w-4 h-4"></i>
              </span>
            </button>
          `).join('')}
        </div>

        <!-- Filtros, Busca e Toggle Grade/Kanban -->
        <div class="glass-panel rounded-2xl p-4 border border-slate-800/90 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          <div class="md:col-span-5 relative">
            <i data-lucide="search" class="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input
              id="content-search-input"
              type="text"
              value="${escapeHTML(state.contentSearch || '')}"
              oninput="setContentSearch(this.value)"
              placeholder="Buscar pauta, canal, responsável ou roteiro..."
              class="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500/60 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none" />
          </div>
          <div class="md:col-span-3">
            <select
              onchange="state.contentScheduleFilter = this.value; renderApp();"
              class="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none">
              <option value="all" ${schedFilter === 'all' ? 'selected' : ''}>Todos os Cultos</option>
              ${(state.schedules || []).map(s => `
                <option value="${s.id}" ${schedFilter === s.id ? 'selected' : ''}>${formatDateBR(s.date).short} — ${escapeHTML(s.title)}</option>
              `).join('')}
            </select>
          </div>
          <div class="md:col-span-2">
            <select
              onchange="setContentStatusFilter(this.value)"
              class="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none">
              <option value="all" ${statusFilter === 'all' ? 'selected' : ''}>Todos Status</option>
              <option value="idea" ${statusFilter === 'idea' ? 'selected' : ''}>💡 Ideia</option>
              <option value="production" ${statusFilter === 'production' ? 'selected' : ''}>🎬 Produção</option>
              <option value="approved" ${statusFilter === 'approved' ? 'selected' : ''}>✅ Aprovado</option>
              <option value="published" ${statusFilter === 'published' ? 'selected' : ''}>🚀 Publicado</option>
            </select>
          </div>
          <div class="md:col-span-2 flex justify-end">
            <div class="inline-flex items-center rounded-xl bg-slate-950/90 border border-slate-800 p-0.5 w-full sm:w-auto justify-center">
              <button
                type="button"
                onclick="state.contentViewMode = 'grid'; renderApp();"
                title="Visualização em Grade"
                class="no-btn-scale flex-1 sm:flex-none px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition ${viewMode === 'grid' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}">
                <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>
                <span>Grade</span>
              </button>
              <button
                type="button"
                onclick="state.contentViewMode = 'kanban'; renderApp();"
                title="Visualização Kanban por Status"
                class="no-btn-scale flex-1 sm:flex-none px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition ${viewMode === 'kanban' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}">
                <i data-lucide="columns-3" class="w-3.5 h-3.5"></i>
                <span>Kanban</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Conteúdo: Grade OU Kanban -->
        ${filteredItems.length > 0 ? (
          viewMode === 'kanban' ? `
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 items-start">
              ${['idea', 'production', 'approved', 'published'].map(colKey => {
                const colMeta = statusMeta[colKey];
                const colItems = filteredItems.filter(i => (i.status || 'idea') === colKey);
                return `
                  <div class="glass-panel rounded-2xl p-3 border ${colMeta.colBorder} space-y-2.5">
                    <div class="flex items-center justify-between px-1 pb-2 border-b border-slate-800/80">
                      <span class="text-xs font-display font-extrabold text-white">${colMeta.label}</span>
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">${colItems.length}</span>
                    </div>
                    <div class="space-y-2.5">
                      ${colItems.length > 0
                        ? colItems.map(item => renderContentCard(item, true)).join('')
                        : `<div class="rounded-xl p-4 border border-dashed border-slate-800 text-center text-[11px] text-slate-500">Nenhuma pauta aqui</div>`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              ${filteredItems.map(item => renderContentCard(item, false)).join('')}
            </div>
          `
        ) : `
          <div class="glass-panel rounded-2xl p-8 text-center border border-slate-800 space-y-3">
            <div class="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
              <i data-lucide="clapperboard" class="w-6 h-6"></i>
            </div>
            <div>
              <h3 class="text-sm font-display font-bold text-white">Mapa de Conteúdo pronto para usar!</h3>
              <p class="text-xs text-slate-400 max-w-md mx-auto mt-1">
                Crie uma pauta individual ou clique em <strong>Modelo de Culto</strong> para gerar automaticamente o pacote de 5 entregas da cobertura.
              </p>
            </div>
            ${canManage ? `
              <div class="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onclick="applyDefaultWorshipContentTemplate()"
                  class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/35 font-bold text-xs transition">
                  <i data-lucide="sparkles" class="w-4 h-4"></i>
                  <span>Aplicar Modelo de Culto (5 Pautas)</span>
                </button>
                <button
                  type="button"
                  onclick="openContentItemModal()"
                  class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition">
                  <i data-lucide="plus" class="w-4 h-4"></i>
                  <span>Criar Primeira Pauta</span>
                </button>
              </div>
            ` : ''}
          </div>
        `}
      ` : `
        <!-- SUB-ABA 2: STORYBOARD DE PRODUÇÃO DO CULTO -->
        <div class="space-y-4">
          ${state.schedules.length > 0 ? `
            <div class="glass-panel rounded-2xl p-4 border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="text-xs text-slate-300 font-semibold">Selecione o culto para visualizar ou ajustar o Storyboard:</div>
              <select
                onchange="selectSchedule(this.value)"
                class="bg-slate-950/90 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white font-semibold focus:outline-none focus:border-amber-400">
                ${state.schedules.map(s => `
                  <option value="${s.id}" ${selectedSchedule && s.id === selectedSchedule.id ? 'selected' : ''}>
                    ${formatDateBR(s.date).full} — ${escapeHTML(s.title)}
                  </option>
                `).join('')}
              </select>
            </div>
            ${selectedSchedule ? renderStoryboardPanel(selectedSchedule, isDirector) : ''}
          ` : `
            <div class="glass-panel rounded-2xl p-8 text-center border border-slate-800 space-y-2">
              <div class="text-sm font-bold text-white">Nenhuma escala cadastrada para montar Storyboard</div>
              <p class="text-xs text-slate-400">Crie uma escala de culto primeiro e o Storyboard ficará pronto para editar cada cena e corte de câmera.</p>
            </div>
          `}
        </div>
      `}
    </div>
  `;
}

// ============================================================================
// RENDERIZAÇÃO PRINCIPAL
// ============================================================================

function toggleMobileSidebar(forceState = null) {
  state.mobileSidebarOpen = forceState === null ? !state.mobileSidebarOpen : Boolean(forceState);
  renderApp();
}

function selectSidebarTab(tabId) {
  state.mobileSidebarOpen = false;
  setActiveTab(tabId);
}

function renderSkalaSidebarContent() {
  const loggedUser = getLoggedInUser();
  const effectiveUser = getEffectiveUser();
  const activeMember = getMemberById(state.activeMemberId) || loggedUser || state.members[0];
  const canManage = isPrivilegedUser(loggedUser) || isPrivilegedUser(effectiveUser);
  const isDirector = canManage && (state.mode === 'director' || effectiveUser?.roleType === 'leader');
  const isDev = isDeveloperUser(loggedUser);
  const cfg = getSystemConfig();

  const totalMembers = state.members.length;
  const totalSchedules = state.schedules.length;
  const todayIso = getTodayIsoLocal();
  const todayPresentCount = state.members.filter(m =>
    (m.attendanceLogs || []).some(log => (log.date || '').startsWith(todayIso))
  ).length;
  const swapAlerts = state.schedules.reduce((acc, s) => acc + (s.assignments || []).filter(a => a.status === 'swap_requested').length, 0);

  const brandLogoHtml = cfg.logoDataUrl
    ? `<img src="${escapeHTML(cfg.logoDataUrl)}" alt="${escapeHTML(cfg.appName)}" class="w-full h-full object-contain rounded-lg p-0.5" />`
    : `<i data-lucide="flame" class="w-5 h-5 text-emerald-400"></i>`;

  const navItem = (id, label, icon, opts = {}) => {
    const active = state.activeTab === id;
    return `
      <button
        type="button"
        onclick="selectSidebarTab('${id}')"
        class="no-btn-scale w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition ${
          active
            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 shadow-sm'
            : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
        }">
        <span class="flex items-center gap-2.5 min-w-0">
          <i data-lucide="${icon}" class="w-4 h-4 shrink-0 ${active ? 'text-emerald-400' : (opts.iconColor || 'text-slate-500')}"></i>
          <span class="truncate">${label}</span>
        </span>
        ${opts.livePill ? `
          <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shrink-0">AO VIVO</span>
        ` : typeof opts.count === 'number' ? `
          <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800/90 text-slate-300 min-w-[22px] text-center shrink-0">${opts.count}</span>
        ` : opts.badgeText ? `
          <span class="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/35 shrink-0">${opts.badgeText}</span>
        ` : ''}
      </button>
    `;
  };

  const cloudStatusPill = state.cloudSyncStatus === 'synced'
    ? `<button type="button" onclick="syncFromCloud(false)" class="no-btn-scale w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider transition"><span class="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span><span class="truncate">Dados Atualizados</span></button>`
    : state.cloudSyncStatus === 'syncing'
    ? `<div class="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[10px] font-extrabold uppercase tracking-wider animate-pulse"><span class="w-2 h-2 rounded-full bg-cyan-400 shrink-0"></span><span class="truncate">Sincronizando...</span></div>`
    : `<button type="button" onclick="syncFromCloud(false)" class="no-btn-scale w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider transition"><span class="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span><span class="truncate">Sincronizar Nuvem</span></button>`;

  return `
    <div class="flex flex-col h-full">
      <!-- Topo: Logo + Nome -->
      <div class="px-4 pt-4 pb-3 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-indigo-500/20 border border-emerald-500/35 flex items-center justify-center shrink-0">
            ${brandLogoHtml}
          </div>
          <div class="min-w-0">
            <div class="font-display font-extrabold text-sm text-white tracking-tight truncate">${escapeHTML(cfg.appName || 'AD MÍDIA HUB')}</div>
            <div class="text-[9px] font-bold uppercase tracking-widest text-slate-500 truncate">Painel de Gestão</div>
          </div>
        </div>
        <button type="button" onclick="toggleMobileSidebar(false)" class="md:hidden p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <!-- Card da Igreja / Modo (Estilo SkalaCrew) -->
      <div class="px-3 pb-3">
        <div class="rounded-2xl p-3 bg-slate-900/90 border border-slate-800/90 space-y-2">
          <div class="flex items-center justify-between gap-1 text-[9px] font-bold uppercase tracking-wider">
            <span class="text-slate-500">Ministério</span>
            <span class="text-emerald-400">AD Mídia Pro</span>
          </div>
          <div class="text-xs font-extrabold text-white leading-tight truncate">${escapeHTML(cfg.churchName || 'Assembleia de Deus')}</div>
          ${canManage ? `
            <div class="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-slate-950/90 border border-slate-800">
              <button
                type="button"
                onclick="setMode('director')"
                class="no-btn-scale py-1 rounded-lg text-[10px] font-bold transition ${
                  isDirector ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }">
                Liderança${swapAlerts > 0 ? ` (${swapAlerts})` : ''}
              </button>
              <button
                type="button"
                onclick="setMode('team')"
                class="no-btn-scale py-1 rounded-lg text-[10px] font-bold transition ${
                  !isDirector ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                }">
                Equipe
              </button>
            </div>
          ` : `
            <div class="text-[10px] text-cyan-400 font-semibold flex items-center gap-1">
              <i data-lucide="lock" class="w-3 h-3"></i>
              <span>Acesso Individual</span>
            </div>
          `}
        </div>
      </div>

      <!-- Navegação Categorizada (Rolável) -->
      <div id="skala-sidebar-scroll" class="flex-1 overflow-y-auto px-3 space-y-4 pb-4">
        ${(() => {
          const perm = (k) => canManage || (typeof hasMemberPermission === 'function' && hasMemberPermission(effectiveUser, k));
          const canSeeDash = perm('viewDashboard');
          const canSeeContent = perm('viewContentStudio') || perm('manageContent');
          const canSeeMembers = perm('viewMembers');
          const canSeeEquip = perm('viewEquipments') || perm('manageEquipments');
          const canSeeReports = perm('viewReports');
          const canSeeRegistrations = isPrivilegedUser(loggedUser) || perm('approveRegistrations');
          const canSeePermissions = isPrivilegedUser(loggedUser);
          const pendingRegCount = (state.pendingRegistrations || []).length;
          return `
            <div class="space-y-1">
              <div class="px-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Dia a Dia</div>
              ${canSeeDash ? navItem('dashboard', 'Visão Geral', 'layout-dashboard', { livePill: true }) : ''}
              ${navItem('ranking', 'Destaques & Equipe', 'trophy', { iconColor: 'text-amber-400' })}
              ${navItem('schedules', 'Escalas & Cultos', 'calendar-check-2', { count: totalSchedules })}
              ${navItem('attendance', 'Presenças (quem chegou)', 'map-pin', { count: todayPresentCount, iconColor: 'text-emerald-400' })}
              ${canSeeContent ? navItem('content_studio', 'Conteúdo & Storyboard', 'clapperboard', { iconColor: 'text-purple-400' }) : ''}
            </div>

            <div class="space-y-1">
              <div class="px-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Cadastros</div>
              ${canSeeMembers ? navItem('members', 'Voluntários', 'users', { count: totalMembers }) : ''}
              ${canSeeRegistrations ? navItem('registrations', 'Solicitações de Cadastro', 'user-plus', { count: pendingRegCount, iconColor: pendingRegCount > 0 ? 'text-amber-400' : 'text-cyan-400' }) : ''}
              ${navItem('roles', 'Funções & Estações', 'layers', { count: state.roles.length })}
              ${canSeeEquip ? navItem('equipments', 'Equipamentos & Cautela', 'package', { count: (state.equipments || []).length, iconColor: 'text-amber-400' }) : ''}
              ${navItem('my_area', 'Meu Perfil & Credencial', 'smartphone')}
            </div>

            ${canSeeReports || canSeePermissions || isDev ? `
              <div class="space-y-1">
                <div class="px-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Gestão &amp; Resultados</div>
                ${canSeeReports ? navItem('reports', 'Relatórios & Cantina', 'file-spreadsheet', { iconColor: 'text-amber-400' }) : ''}
                ${canSeePermissions ? navItem('permissions', 'Permissões', 'shield-check', { iconColor: 'text-emerald-400' }) : ''}
                ${isDev ? navItem('system_settings', 'Config. Sistema', 'settings', { badgeText: 'DEV', iconColor: 'text-amber-400' }) : ''}
              </div>
            ` : ''}
          `;
        })()}
      </div>

      <!-- Rodapé Fixo: Status Nuvem + Usuário Logado -->
      <div class="p-3 border-t border-slate-800/80 space-y-2.5 bg-slate-950/60">
        ${cloudStatusPill}

        <div class="flex items-center gap-2 p-2 rounded-xl bg-slate-900/90 border border-slate-800">
          <div class="shrink-0 cursor-pointer" onclick="openMemberModal('${activeMember?.id || 'm1'}')" title="Editar Meu Perfil">
            ${renderMemberAvatar(activeMember, 'w-8 h-8 rounded-full text-[11px]', false)}
          </div>
          <div class="min-w-0 flex-1">
            ${canManage ? `
              <select
                onchange="setActiveMember(this.value)"
                class="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer w-full truncate">
                ${state.members.map(m => `
                  <option value="${m.id}" class="bg-slate-900 text-slate-100" ${m.id === state.activeMemberId ? 'selected' : ''}>
                    ${escapeHTML(m.name)}
                  </option>
                `).join('')}
              </select>
            ` : `
              <div class="text-xs font-bold text-white truncate">${escapeHTML(activeMember?.name || 'Usuário')}</div>
            `}
            <div class="text-[10px] text-slate-400 truncate">${escapeHTML(activeMember?.email || '')}</div>
          </div>
          <button
            type="button"
            onclick="logoutGmail()"
            title="Sair da conta"
            class="no-btn-scale px-2 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-[10px] font-bold flex items-center gap-1 transition shrink-0">
            <i data-lucide="log-out" class="w-3 h-3"></i>
            <span>Sair</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderSkalaTopBar() {
  const loggedUser = getLoggedInUser();
  const effectiveUser = getEffectiveUser();
  const canManage = isPrivilegedUser(loggedUser) || isPrivilegedUser(effectiveUser);
  const canMark = canMarkAttendanceUser(effectiveUser);
  const isDirector = canManage && (state.mode === 'director' || effectiveUser?.roleType === 'leader');
  const cfg = getSystemConfig();
  const showInstallBtn = !isPwaInstalled();

  const tabTitles = {
    dashboard: 'Visão Geral / Panorama Consolidado',
    ranking: 'Destaques & Ranking da Equipe',
    schedules: 'Escalas & Histórico de Cultos',
    attendance: 'Presenças & Check-in por QR Code',
    content_studio: 'Conteúdo, Organograma & Storyboard',
    members: 'Gerenciamento de Voluntários',
    registrations: 'Solicitações de Cadastro (Lista de Espera)',
    roles: 'Estações & Funções da Mídia',
    equipments: 'Equipamentos & Cautela de Patrimônio',
    my_area: 'Meu Perfil & Credencial Digital',
    reports: 'Relatórios Oficiais & Lista da Cantina',
    permissions: 'Controle de Permissões por Voluntário',
    system_settings: 'Configurações do Sistema (Desenvolvedor)'
  };
  const pageTitle = tabTitles[state.activeTab] || 'Painel de Gestão';

  return `
    <header class="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090f1d]/90 backdrop-blur-md">
      <div class="px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <!-- Esquerda: Menu Mobile + Título da Página -->
        <div class="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onclick="toggleMobileSidebar(true)"
            aria-label="Abrir menu"
            class="md:hidden no-btn-scale p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:text-white shrink-0">
            <i data-lucide="menu" class="w-5 h-5"></i>
          </button>
          <div class="min-w-0">
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
              ${escapeHTML(cfg.appName || 'AD MÍDIA HUB')} • ${escapeHTML(cfg.churchName || 'Assembleia de Deus')}
            </div>
            <h2 class="text-sm sm:text-base font-display font-extrabold text-white truncate">${pageTitle}</h2>
          </div>
        </div>

        <!-- Direita: Ações Rápidas (Estilo SkalaCrew) -->
        <div class="flex items-center gap-2 flex-wrap justify-end">
          <button
            type="button"
            onclick="openQuickSearchModal()"
            title="Busca Rápida Global (Ctrl+K)"
            class="no-btn-scale flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 text-xs transition">
            <i data-lucide="search" class="w-3.5 h-3.5 text-emerald-400"></i>
            <span class="hidden lg:inline">Buscar...</span>
            <kbd class="hidden xl:inline-block px-1.5 py-0.2 text-[10px] font-mono bg-slate-950 border border-slate-700 rounded text-slate-400">Ctrl K</kbd>
          </button>

          ${canMark ? `
            <button
              type="button"
              onclick="openScanAttendanceModal()"
              title="Escanear QR Code e marcar frequência"
              class="no-btn-scale inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-emerald-500/35 text-xs font-bold transition">
              <i data-lucide="scan-line" class="w-3.5 h-3.5"></i>
              <span class="hidden sm:inline">Frequência QR</span>
            </button>
          ` : ''}

          ${isDirector ? `
            <button
              type="button"
              onclick="openNewScheduleModal()"
              class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 text-xs font-extrabold shadow-sm transition">
              <i data-lucide="plus" class="w-4 h-4"></i>
              <span>Nova Escala</span>
            </button>
          ` : ''}

          ${canManage ? `
            <button
              type="button"
              onclick="exportBackupJSON()"
              title="Exportar Backup JSON"
              class="hidden xl:inline-flex no-btn-scale p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition">
              <i data-lucide="download" class="w-4 h-4"></i>
            </button>
            <button
              type="button"
              onclick="triggerImportBackup()"
              title="Importar Backup JSON"
              class="hidden xl:inline-flex no-btn-scale p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition">
              <i data-lucide="upload" class="w-4 h-4"></i>
            </button>
          ` : ''}

          ${showInstallBtn ? `
            <button
              type="button"
              onclick="triggerInstallPwa()"
              title="Instalar App"
              class="hidden sm:inline-flex no-btn-scale items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition">
              <i data-lucide="smartphone" class="w-3.5 h-3.5"></i>
              <span class="hidden lg:inline">Instalar</span>
            </button>
          ` : ''}

          <button
            type="button"
            onclick="toggleTheme()"
            title="${state.theme === 'dark' ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}"
            class="no-btn-scale p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-400 transition">
            <i data-lucide="${state.theme === 'dark' ? 'sun' : 'moon'}" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
    </header>
  `;
}

function renderApp() {
  const root = document.getElementById('app-root');
  if (!root) return;

  const prevSidebarScroll = document.getElementById('skala-sidebar-scroll')?.scrollTop || 0;
  const prevWinScrollY = typeof window !== 'undefined' ? (window.scrollY || 0) : 0;

  enforcePrivacyState();
  applySystemConfig();

  if (!state.authEmail || !getLoggedInUser()) {
    root.innerHTML = renderGmailLoginScreen();
    if (window.lucide) window.lucide.createIcons();
    initGoogleSignInWidget();
    try {
      if (typeof window !== 'undefined' && window.location && String(window.location.search || '').includes('cadastro=1')) {
        toggleLoginRegisterView(true);
      }
    } catch (_) {}
    return;
  }

  let mainContent = '';
  if (state.activeTab === 'dashboard') {
    mainContent = renderDashboardTab();
  } else if (state.activeTab === 'schedules') {
    mainContent = renderSchedulesTab();
  } else if (state.activeTab === 'my_area') {
    mainContent = renderMyAreaTab();
  } else if (state.activeTab === 'members') {
    mainContent = renderMembersTab();
  } else if (state.activeTab === 'registrations') {
    mainContent = renderRegistrationsTab();
  } else if (state.activeTab === 'roles') {
    mainContent = renderRolesTab();
  } else if (state.activeTab === 'equipments') {
    mainContent = renderEquipmentsTab();
  } else if (state.activeTab === 'content_studio') {
    mainContent = renderContentAndStoryboardTab();
  } else if (state.activeTab === 'attendance') {
    mainContent = renderAttendanceTab();
  } else if (state.activeTab === 'reports') {
    mainContent = renderReportsAndCanteenTab();
  } else if (state.activeTab === 'permissions') {
    mainContent = renderPermissionsTab();
  } else if (state.activeTab === 'ranking') {
    mainContent = renderRankingTab();
  } else if (state.activeTab === 'system_settings') {
    mainContent = renderSystemSettingsTab();
  }

  const loggedUser = getLoggedInUser();
  const effectiveUser = getEffectiveUser();
  const canManage = isPrivilegedUser(loggedUser) || isPrivilegedUser(effectiveUser);
  const canMark = canMarkAttendanceUser(effectiveUser);
  const isDev = isDeveloperUser(loggedUser);
  const cfg = getSystemConfig();
  const showMobileInstallBanner = !isPwaInstalled() && !pwaBannerDismissed;

  const mobileNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
    { id: 'schedules', label: 'Escalas', icon: 'calendar-check-2' },
    canManage
      ? { id: 'members', label: 'Equipe', icon: 'users' }
      : { id: 'my_area', label: 'Perfil', icon: 'smartphone' },
    { id: 'attendance', label: 'QR Code', icon: 'qr-code' },
    isDev
      ? { id: 'system_settings', label: 'Config', icon: 'settings' }
      : { id: 'ranking', label: 'Destaques', icon: 'trophy' }
  ];

  root.innerHTML = `
    <div class="min-h-screen flex bg-[var(--bg-deep)]">
      <!-- Sidebar Fixa Desktop (Modelo SkalaCrew) -->
      <aside class="hidden md:flex md:flex-col w-64 shrink-0 sticky top-0 h-screen bg-[#070b14] border-r border-slate-800/80 z-30">
        ${renderSkalaSidebarContent()}
      </aside>

      <!-- Drawer Sidebar Mobile -->
      ${state.mobileSidebarOpen ? `
        <div onclick="if(event.target === this) toggleMobileSidebar(false)" class="md:hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex">
          <aside class="w-72 max-w-[85vw] h-full bg-[#070b14] border-r border-slate-800 shadow-2xl animate-view">
            ${renderSkalaSidebarContent()}
          </aside>
        </div>
      ` : ''}

      <!-- Área Principal (Top Bar + Conteúdo) -->
      <div class="flex-1 min-w-0 flex flex-col">
        ${renderSkalaTopBar()}

        <main class="flex-1 px-4 sm:px-6 py-4 sm:py-6 pb-28 md:pb-12 max-w-[1600px] w-full mx-auto">
          ${showMobileInstallBanner ? `
            <div class="sm:hidden mb-4 p-3.5 rounded-2xl glass-panel border border-amber-500/35 flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                  <i data-lucide="smartphone" class="w-4 h-4"></i>
                </div>
                <div class="min-w-0">
                  <div class="text-xs font-extrabold text-white truncate">Instalar ${escapeHTML(cfg.appName || 'AD MÍDIA HUB')}</div>
                  <div class="text-[11px] text-slate-400 truncate">Abra direto da tela inicial do celular</div>
                </div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onclick="triggerInstallPwa()"
                  class="no-btn-scale px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-extrabold text-[11px] shadow-sm transition">
                  Instalar
                </button>
                <button
                  type="button"
                  onclick="dismissPwaBanner()"
                  aria-label="Fechar aviso"
                  class="no-btn-scale p-1.5 rounded-lg text-slate-400 hover:text-white">
                  <i data-lucide="x" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
          ` : ''}
          ${mainContent}
        </main>
      </div>
    </div>

    ${canMark ? `
      <!-- Botão Flutuante Mobile: Marcar Frequência QR Code (acima da barra inferior) -->
      <button
        onclick="openScanAttendanceModal()"
        title="Marcar Frequência QR Code com a Câmera"
        aria-label="Marcar Frequência QR Code"
        class="no-btn-scale no-btn-shape md:hidden fixed bottom-24 right-4 z-40 w-13 h-13 p-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-xl active:scale-90 transition border-2 border-emerald-400">
        <i data-lucide="scan-line" class="w-6 h-6"></i>
      </button>
    ` : ''}

    <!-- Barra de Navegação Inferior Fixa no Celular (App Nativo) -->
    <nav class="md:hidden fixed bottom-0 left-0 right-0 z-40 mobile-bottom-nav">
      <div class="grid grid-cols-5 items-center px-1.5 py-1.5">
        ${mobileNavItems.map(item => {
          const isActive = state.activeTab === item.id;
          return `
            <button
              type="button"
              onclick="setActiveTab('${item.id}')"
              class="no-btn-scale no-btn-shape no-btn-upper flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition ${
                isActive
                  ? 'text-amber-400 bg-amber-500/10 font-bold'
                  : 'text-slate-400 hover:text-slate-200 font-medium'
              }">
              <i data-lucide="${item.icon}" class="w-5 h-5"></i>
              <span class="text-[10px] leading-tight truncate max-w-full">${item.label}</span>
            </button>
          `;
        }).join('')}
      </div>
    </nav>
  `;

  if (window.lucide) {
    window.lucide.createIcons();
  }
  const sbScroll = document.getElementById('skala-sidebar-scroll');
  if (sbScroll && prevSidebarScroll > 0) sbScroll.scrollTop = prevSidebarScroll;
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function' && prevWinScrollY > 0) {
    window.scrollTo(0, prevWinScrollY);
  }
}

// ============================================================================
// BUSCA RÁPIDA GLOBAL (CTRL+K / CMD+K — MODELO MIEADI)
// ============================================================================

function openQuickSearchModal() {
  const modal = document.getElementById('modal-quick-search');
  const inp = document.getElementById('quick-search-input');
  if (!modal) return;
  modal.classList.remove('hidden');
  if (inp) {
    inp.value = '';
    setTimeout(() => inp.focus(), 20);
  }
  renderQuickSearchResults('');
  if (window.lucide) window.lucide.createIcons();
}

function closeQuickSearchModal() {
  document.getElementById('modal-quick-search')?.classList.add('hidden');
}

function runQuickSearchAction(type, id) {
  closeQuickSearchModal();
  if (type === 'tab') {
    setActiveTab(id);
  } else if (type === 'member') {
    state.activeTab = 'members';
    const m = getMemberById(id);
    state.memberSearch = m ? m.name : '';
    if (!state.memberExpandedIds) state.memberExpandedIds = {};
    state.memberExpandedIds[id] = true;
    renderApp();
  } else if (type === 'role') {
    state.activeTab = 'roles';
    const r = state.roles.find(x => x.id === id);
    state.roleSearch = r ? r.name : '';
    if (!state.roleExpandedIds) state.roleExpandedIds = {};
    state.roleExpandedIds[id] = true;
    renderApp();
  } else if (type === 'schedule') {
    state.selectedScheduleId = id;
    setActiveTab('schedules');
  } else if (type === 'content') {
    state.contentTab = 'map';
    setActiveTab('content_studio');
  }
}

function renderQuickSearchResults(rawQuery = '') {
  const box = document.getElementById('quick-search-results');
  if (!box) return;
  const q = (rawQuery || '').trim().toLowerCase();
  const loggedUser = getLoggedInUser();
  const canManage = isPrivilegedUser(loggedUser);
  const isDev = isDeveloperUser(loggedUser);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard Geral', sub: 'Painel em tempo real + Aniversariantes', icon: 'layout-dashboard' },
    { id: 'ranking', label: 'Destaques & Equipe', sub: 'Ranking, XP e gamificação', icon: 'trophy' },
    { id: 'schedules', label: 'Escalas & Histórico', sub: 'Cultos ativos e histórico', icon: 'calendar-check-2' },
    ...(canManage ? [{ id: 'members', label: 'Voluntários', sub: 'Equipe, credenciais e avaliações', icon: 'users' }] : []),
    { id: 'roles', label: 'Funções & Estações', sub: 'Estrutura operacional da mídia', icon: 'layers' },
    { id: 'equipments', label: 'Equipamentos & Cautela', sub: 'Patrimônio, retiradas e devoluções', icon: 'package' },
    { id: 'content_studio', label: 'Conteúdo & Storyboard', sub: 'Logística de Conteúdo, Organograma, Trello e Storyboard', icon: 'clapperboard' },
    { id: 'attendance', label: 'Frequência & QR', sub: 'Presenças em tempo real e scanner', icon: 'qr-code' },
    ...(canManage ? [{ id: 'reports', label: 'Relatórios & Cantina', sub: 'PDFs e listas oficiais', icon: 'file-spreadsheet' }] : []),
    ...(isPrivilegedUser(loggedUser) ? [{ id: 'permissions', label: 'Permissões', sub: 'Gerenciar acessos e telas por voluntário', icon: 'shield-check' }] : []),
    { id: 'my_area', label: 'Meu Perfil & Credencial', sub: 'Minhas escalas e QR pessoal', icon: 'smartphone' },
    ...(isDev ? [{ id: 'system_settings', label: 'Config. Sistema (Dev)', sub: 'Personalização, OAuth e Auditoria', icon: 'settings' }] : [])
  ].filter(t => !q || t.label.toLowerCase().includes(q) || t.sub.toLowerCase().includes(q));

  const matchedMembers = q && canManage
    ? state.members.filter(m =>
        (m.name || '').toLowerCase().includes(q) ||
        (m.nickname || '').toLowerCase().includes(q) ||
        (m.congregation || '').toLowerCase().includes(q)
      ).slice(0, 5)
    : [];

  const matchedRoles = q
    ? state.roles.filter(r =>
        (r.name || '').toLowerCase().includes(q) ||
        (r.station || '').toLowerCase().includes(q)
      ).slice(0, 4)
    : [];

  const matchedSchedules = q
    ? state.schedules.filter(s =>
        (s.title || '').toLowerCase().includes(q) ||
        (s.date || '').includes(q)
      ).slice(0, 4)
    : [];

  let html = '';

  if (tabs.length > 0) {
    html += `<div class="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Módulos do Sistema</div>`;
    html += tabs.map(t => `
      <button
        type="button"
        onclick="runQuickSearchAction('tab', '${t.id}')"
        class="no-btn-scale w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800/90 text-left transition">
        <span class="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 text-amber-400 flex items-center justify-center shrink-0">
          <i data-lucide="${t.icon}" class="w-4 h-4"></i>
        </span>
        <div class="min-w-0 flex-1">
          <div class="text-xs font-bold text-white truncate">${escapeHTML(t.label)}</div>
          <div class="text-[11px] text-slate-400 truncate">${escapeHTML(t.sub)}</div>
        </div>
      </button>
    `).join('');
  }

  if (matchedMembers.length > 0) {
    html += `<div class="px-2 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Voluntários</div>`;
    html += matchedMembers.map(m => `
      <button
        type="button"
        onclick="runQuickSearchAction('member', '${m.id}')"
        class="no-btn-scale w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800/90 text-left transition">
        ${renderMemberAvatar(m, 'w-8 h-8 rounded-full text-[11px]', false)}
        <div class="min-w-0 flex-1">
          <div class="text-xs font-bold text-white truncate">${escapeHTML(m.name)}</div>
          <div class="text-[11px] text-slate-400 truncate">${escapeHTML(m.congregation || m.title || 'Voluntário')}</div>
        </div>
      </button>
    `).join('');
  }

  if (matchedRoles.length > 0) {
    html += `<div class="px-2 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Funções</div>`;
    html += matchedRoles.map(r => `
      <button
        type="button"
        onclick="runQuickSearchAction('role', '${r.id}')"
        class="no-btn-scale w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800/90 text-left transition">
        <span class="w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${r.badgeClass}">
          <i data-lucide="${r.icon || inferRoleIcon(r)}" class="w-4 h-4"></i>
        </span>
        <div class="min-w-0 flex-1">
          <div class="text-xs font-bold text-white truncate">${escapeHTML(r.name)}</div>
          <div class="text-[11px] text-slate-400 truncate">📍 ${escapeHTML(r.station || 'Templo Sede')}</div>
        </div>
      </button>
    `).join('');
  }

  if (matchedSchedules.length > 0) {
    html += `<div class="px-2 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Escalas & Cultos</div>`;
    html += matchedSchedules.map(s => `
      <button
        type="button"
        onclick="runQuickSearchAction('schedule', '${s.id}')"
        class="no-btn-scale w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800/90 text-left transition">
        <span class="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 flex items-center justify-center shrink-0">
          <i data-lucide="calendar" class="w-4 h-4"></i>
        </span>
        <div class="min-w-0 flex-1">
          <div class="text-xs font-bold text-white truncate">${escapeHTML(s.title)}</div>
          <div class="text-[11px] text-slate-400 truncate">${formatDateBR(s.date).full}</div>
        </div>
      </button>
    `).join('');
  }

  if (!html) {
    html = `<div class="py-8 text-center text-xs text-slate-400">Nenhum resultado encontrado para "${escapeHTML(rawQuery)}".</div>`;
  }

  box.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();
}

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const modal = document.getElementById('modal-quick-search');
    if (modal && !modal.classList.contains('hidden')) {
      closeQuickSearchModal();
    } else {
      openQuickSearchModal();
    }
  } else if (e.key === 'Escape') {
    closeQuickSearchModal();
    closeDevXpModal();
    closeDeleteMemberConfirmModal();
    closeLogisticsCardModal();
    closeOrgNodeModal();
    closeTrelloCardModal();
    closeEquipmentModal();
    closeEquipmentCheckoutModal();
    closeMemberPermissionsModal();
  }
});

window.addEventListener('DOMContentLoaded', () => {
  applyTheme(state.theme);
  loadData();
  renderApp();
  syncFromCloud(true);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(err => {
      console.warn('Service Worker registro opcional:', err);
    });
  }
});
