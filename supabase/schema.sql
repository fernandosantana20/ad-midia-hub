-- ============================================================================
-- AD MÍDIA HUB — SCHEMA RELACIONAL SUPABASE (POSTGRESQL + REALTIME + STORAGE)
-- Zero sobrescrita: cada entidade e alocação é gravada individualmente (ACID)
-- ============================================================================

-- 1. FUNÇÕES DA EQUIPE (MEDIA_ROLES)
create table if not exists public.roles (
  id text primary key,
  name text not null,
  short_name text,
  category text,
  icon text,
  color text,
  badge_class text,
  station text,
  description text,
  sort_order integer default 0,
  updated_at timestamptz not null default now()
);

-- 2. VOLUNTÁRIOS / MEMBROS
create table if not exists public.members (
  id text primary key,
  name text not null,
  nickname text,
  email text not null unique,
  secondary_emails jsonb not null default '[]'::jsonb,
  password_hash text not null,
  role_type text not null default 'member', -- developer | director | leader | member
  title text,
  phone text,
  skills jsonb not null default '[]'::jsonb,
  availability text,
  avatar_color text,
  photo_url text default '',
  qr_token text unique,
  congregation text default 'Sede',
  experience_time text,
  birth_date text,
  member_card_number text,
  active boolean not null default true,
  can_mark_attendance boolean not null default false,
  permissions jsonb not null default '{}'::jsonb,
  blocked_dates jsonb not null default '[]'::jsonb,
  attendance_logs jsonb not null default '[]'::jsonb,
  history_participations integer not null default 0,
  bonus_xp integer not null default 0,
  star_rating numeric(4,2) not null default 0,
  validated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_members_role_type on public.members (role_type);
create index if not exists idx_members_active on public.members (active);

-- 3. SOLICITAÇÕES DE CADASTRO PENDENTES
create table if not exists public.pending_registrations (
  id text primary key,
  name text not null,
  email text not null,
  password_hash text not null,
  phone text default '',
  photo_url text default '',
  skills jsonb not null default '[]'::jsonb,
  via_google boolean not null default false,
  status text not null default 'pending', -- pending | approved | rejected
  requested_at timestamptz not null default now()
);

create index if not exists idx_pending_reg_email on public.pending_registrations (lower(email));

-- 4. ESCALAS DE CULTOS / EVENTOS
create table if not exists public.schedules (
  id text primary key,
  title text not null,
  category text,
  event_date date not null,
  call_time text,
  start_time text,
  location text,
  dress_code text,
  notes text default '',
  storyboard jsonb not null default '[]'::jsonb,
  extra_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_schedules_date on public.schedules (event_date desc);

-- 5. ALOCAÇÕES / CONFIRMAÇÕES POR VOLUNTÁRIO (RESOLVE CONFLITO DE 60 PESSOAS SIMULTÂNEAS)
create table if not exists public.schedule_assignments (
  id text primary key,
  schedule_id text not null references public.schedules(id) on delete cascade,
  role_id text not null references public.roles(id) on delete restrict,
  member_id text references public.members(id) on delete set null,
  status text not null default 'pending', -- pending | confirmed | declined | checked_in
  checked_in_at timestamptz,
  notes text default '',
  updated_by text,
  updated_at timestamptz not null default now(),
  unique (schedule_id, role_id, member_id)
);

create index if not exists idx_assignments_schedule on public.schedule_assignments (schedule_id);
create index if not exists idx_assignments_member on public.schedule_assignments (member_id);

-- 6. EQUIPAMENTOS
create table if not exists public.equipments (
  id text primary key,
  name text not null,
  category text,
  serial_number text,
  status text not null default 'available', -- available | in_use | maintenance
  assigned_member_id text references public.members(id) on delete set null,
  notes text default '',
  metadata jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 7. MAPAS MENTAIS & CONTEÚDOS (COM REFERÊNCIAS DE FOTOS E LINKS)
create table if not exists public.content_maps (
  id text primary key,
  title text not null,
  subtitle text default '',
  event_date date,
  schedule_id text references public.schedules(id) on delete set null,
  map_type text not null default 'mindmap', -- mindmap | logistics | trello
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Nós/Cartões do Mapa Mental e da Logística de Conteúdo
create table if not exists public.content_nodes (
  id text primary key,
  map_id text not null references public.content_maps(id) on delete cascade,
  parent_node_id text references public.content_nodes(id) on delete cascade,
  phase text default '',
  title text not null,
  description text default '',
  format text default '',
  convert_to text default '',
  pillar text default '',
  owner_role text default '',
  alert_text text default '',
  position_x numeric default 0,
  position_y numeric default 0,
  sort_order integer default 0,
  metadata jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_content_nodes_map on public.content_nodes (map_id);
create index if not exists idx_content_nodes_parent on public.content_nodes (parent_node_id);

-- Anexos de Referência (Múltiplas fotos no Supabase Storage + Links YouTube/IG/TikTok/Drive)
create table if not exists public.content_references (
  id text primary key,
  node_id text not null references public.content_nodes(id) on delete cascade,
  ref_type text not null, -- 'image' | 'link' | 'video_link'
  label text default '',
  url text not null, -- URL pública/assinada do Supabase Storage ou link externo
  storage_path text, -- Caminho no bucket 'media' (ex: content-refs/evt_1/ref.webp)
  sort_order integer default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_content_refs_node on public.content_references (node_id);

-- 8. ESTÚDIO DE CONTEÚDO (ORGANOGRAMA, QUADROS TRELLO E CONFIGURAÇÕES)
create table if not exists public.content_studio_state (
  key text primary key, -- 'orgChart' | 'trelloBoards' | 'logisticsEvents'
  payload jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now()
);

-- 9. CONFIGURAÇÕES GLOBAIS DO SISTEMA
create table if not exists public.system_config (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now()
);

-- 10. TRILHA DE AUDITORIA PERMANENTE (SEM LIMITE DE 30 ITENS)
create table if not exists public.audit_logs (
  id bigserial primary key,
  entity text not null,
  entity_id text,
  action text not null,
  actor text not null default 'system',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created on public.audit_logs (created_at desc);

-- ============================================================================
-- REALTIME: ATIVA ATUALIZAÇÃO INSTANTÂNEA PARA OS 50-60 VOLUNTÁRIOS
-- ============================================================================
alter publication supabase_realtime add table public.schedules;
alter publication supabase_realtime add table public.schedule_assignments;
alter publication supabase_realtime add table public.members;
alter publication supabase_realtime add table public.pending_registrations;
alter publication supabase_realtime add table public.content_maps;
alter publication supabase_realtime add table public.content_nodes;
alter publication supabase_realtime add table public.content_references;
alter publication supabase_realtime add table public.equipments;

-- ============================================================================
-- STORAGE: BUCKET DE FOTOS E REFERÊNCIAS DE MAPAS MENTAIS (1 GB GRÁTIS)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;
