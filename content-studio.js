// ============================================================================
// AD MÍDIA HUB — ESTÚDIO DE CONTEÚDO (RÉPLICA EDITÁVEL DOS 2 MODELOS PDF)
// 1) Logística de Conteúdo (Eventos, Fases 1..6, Stories/Reels/Carrossel, Links YT/IG/TikTok)
// 2) Estruturação da Equipe (Organograma 3 Níveis) + Logística Trello (Reels & Carrossel)
// ============================================================================

window.TRELLO_BOARD_DEFS = {
  reels: {
    key: 'reels',
    defaultTitle: 'REELS - DIA 1 - ABERTURA',
    headerClass: 'bg-orange-600 text-white',
    columns: [
      { id: 'captacao', label: 'CAPTAÇÃO', tone: 'bg-slate-800 text-slate-200 border-slate-700' },
      { id: 'edicao', label: 'EDIÇÃO', tone: 'bg-slate-800 text-slate-200 border-slate-700' },
      { id: 'aprovacao', label: 'APROVAÇÃO', tone: 'bg-slate-800 text-slate-200 border-slate-700' },
      { id: 'publicacao', label: 'PUBLICAÇÃO', tone: 'bg-slate-800 text-slate-200 border-slate-700' },
      { id: 'finalizados', label: 'FINALIZADOS', tone: 'bg-emerald-600/85 text-white border-emerald-500' },
      { id: 'abortados', label: 'ABORTADOS', tone: 'bg-rose-700/85 text-white border-rose-500' }
    ]
  },
  carrossel: {
    key: 'carrossel',
    defaultTitle: 'CARROSSEL - DIA 1 - ABERTURA',
    headerClass: 'bg-blue-600 text-white',
    columns: [
      { id: 'captacao', label: 'CAPTAÇÃO', tone: 'bg-slate-800 text-slate-200 border-slate-700' },
      { id: 'selecao', label: 'SELEÇÃO', tone: 'bg-slate-800 text-slate-200 border-slate-700' },
      { id: 'edicao_fv', label: 'EDIÇÃO FOTO/VÍDEO', tone: 'bg-slate-800 text-slate-200 border-slate-700' },
      { id: 'design_pendente', label: 'DESIGN - PENDENTE', tone: 'bg-blue-600/85 text-white border-blue-500' },
      { id: 'design_producao', label: 'DESIGN - PRODUÇÃO', tone: 'bg-purple-600/85 text-white border-purple-500' },
      { id: 'aprovacao', label: 'APROVAÇÃO', tone: 'bg-slate-800 text-slate-200 border-slate-700' },
      { id: 'publicacao', label: 'PUBLICAÇÃO', tone: 'bg-slate-800 text-slate-200 border-slate-700' },
      { id: 'finalizados', label: 'FINALIZADOS', tone: 'bg-emerald-600/85 text-white border-emerald-500' },
      { id: 'abortados', label: 'ABORTADOS', tone: 'bg-rose-700/85 text-white border-rose-500' }
    ]
  }
};

function createDefaultContentStudio() {
  return {
    orgChart: [
      { id: 'org_dir', level: 'estrategico', color: 'amber', role: 'Líder e Diretores (Estratégico)', people: ['Direção Geral da Mídia'] },
      { id: 'org_c1', level: 'tatico', color: 'teal', role: 'Coord. de Transmissão', people: ['Coordenador Transmissão'] },
      { id: 'org_c2', level: 'tatico', color: 'teal', role: 'Coord. de Conteúdo e Redação', people: ['Coordenador Conteúdo'] },
      { id: 'org_c3', level: 'tatico', color: 'teal', role: 'Coord. de Realtime', people: ['Coordenador Realtime'] },
      { id: 'org_c4', level: 'tatico', color: 'teal', role: 'Coord. de Vídeo', people: ['Coordenador Vídeo'] },
      { id: 'org_c5', level: 'tatico', color: 'teal', role: 'Coord. de Fotografia', people: ['Coordenador Fotografia'] },
      { id: 'org_op1', level: 'operacional', color: 'blue', role: 'Time de Transmissão', people: ['Equipe Transmissão', 'Corte de Live', 'Câmeras'] },
      { id: 'org_op2', level: 'operacional', color: 'blue', role: 'Redação & Publicação', people: ['Redação / Copy', 'Publicação e Disparo'] },
      { id: 'org_op3', level: 'operacional', color: 'rose', role: 'Jornalista / Entrevistador', people: ['Entrevistador 1', 'Entrevistador 2'] },
      { id: 'org_op4', level: 'operacional', color: 'blue', role: 'Storiemakers de Campo', people: ['Storymaker 1', 'Storymaker 2', 'Storymaker 3'] },
      { id: 'org_op5', level: 'operacional', color: 'blue', role: 'Videomakers de Campo', people: ['Videomaker 1', 'Videomaker 2'] },
      { id: 'org_op6', level: 'operacional', color: 'blue', role: 'Edição de Vídeos', people: ['Editor 1', 'Editor 2'] },
      { id: 'org_op7', level: 'operacional', color: 'blue', role: 'Fotógrafos de Campo', people: ['Fotógrafo 1', 'Fotógrafo 2'] },
      { id: 'org_op8', level: 'operacional', color: 'blue', role: 'Decupagem e Edição de Fotos', people: ['Tratamento de Fotos'] },
      { id: 'org_op9', level: 'operacional', color: 'blue', role: 'Designers', people: ['Designer 1', 'Designer 2'] },
      { id: 'org_ap1', level: 'apoio', color: 'blue', role: 'Rádio / TV', people: ['Equipe Rádio/TV'] },
      { id: 'org_ap2', level: 'apoio', color: 'blue', role: 'Técnicos de Áudio', people: ['Técnico de Som'] },
      { id: 'org_ap3', level: 'apoio', color: 'blue', role: 'Operador de Telão', people: ['Operador Projeção'] },
      { id: 'org_ap4', level: 'apoio', color: 'purple', role: 'Logística', people: ['Apoio Logístico'] },
      { id: 'org_ap5', level: 'apoio', color: 'rose', role: 'Coletores', people: ['(A definir)'] }
    ],
    trelloBoards: {
      reelsTitle: 'REELS - DIA 1 - ABERTURA',
      carrosselTitle: 'CARROSSEL - DIA 1 - ABERTURA',
      cards: [
        { id: 'tr_1', board: 'reels', col: 'captacao', title: 'Corte Ministração Principal', owner: 'Equipe Vídeo', tag: 'emerald', refLink: '' },
        { id: 'tr_2', board: 'reels', col: 'captacao', title: 'Entrevista — Liderança', owner: 'Jornalista', tag: 'fuchsia', refLink: '' },
        { id: 'tr_3', board: 'reels', col: 'captacao', title: 'Resumo Narrado do Culto', owner: 'Storymaker', tag: 'amber', refLink: '' },
        { id: 'tr_4', board: 'carrossel', col: 'captacao', title: 'CRS Ministração Principal', owner: 'Fotografia', tag: 'emerald', refLink: '' },
        { id: 'tr_5', board: 'carrossel', col: 'design_pendente', title: 'CRS Recap do Dia — Abertura', owner: 'Designers', tag: 'cyan', refLink: '' }
      ]
    },
    logisticsEvents: [
      {
        id: 'evt_abertura',
        title: 'ABERTURA',
        subtitle: 'Logística de Conteúdo • Culto / Evento Principal',
        cards: [
          {
            id: 'lc_1', phase: '1. DUMP DE START', title: 'ARTE', format: 'STORIES', convert: '', pillar: 'Consciência',
            desc: 'Vamos iniciar a programação / culto de hoje.', ref1: '', ref2: '',
            coord: 'Coordenação', part: '', captacao: '', edicao: '', design: 'Designer', publicacao: 'Social Media', alert: '', qty: ''
          },
          {
            id: 'lc_2', phase: '1. DUMP DE START', title: 'MOTION', format: 'STORIES', convert: '', pillar: 'Consciência',
            desc: 'Programação completa com horários e atrações do dia.', ref1: '', ref2: '',
            coord: 'Coordenação', part: '', captacao: '', edicao: 'Motion', design: '', publicacao: 'Social Media', alert: '', qty: ''
          },
          {
            id: 'lc_3', phase: '1. DUMP DE START', title: 'CHAMADA DE ABERTURA', format: 'STORIES', convert: 'VIRAR REELS', pillar: 'Engajamento',
            desc: 'Jornalista/apresentador falando o que vai acontecer na abertura.', ref1: '', ref2: '',
            coord: 'Coordenação', part: 'Jornalista', captacao: 'Videomaker', edicao: 'Editor', design: '', publicacao: 'Social Media', alert: 'ENVOLVE JORNALISTA', qty: ''
          },
          {
            id: 'lc_4', phase: '2. ORGANIZAÇÃO EQUIPES', title: 'ASMR DAS EQUIPES', format: 'STORIES', convert: 'VIRAR REELS', pillar: 'Engajamento',
            desc: 'Vídeo com vários takes e áudio ambiente das equipes se organizando.', ref1: '', ref2: '',
            coord: 'Coordenação', part: '', captacao: 'Storymaker', edicao: 'Storymaker', design: '', publicacao: 'Social Media', alert: '', qty: ''
          },
          {
            id: 'lc_5', phase: '2. ORGANIZAÇÃO EQUIPES', title: 'FOTOS POSADAS', format: 'STORIES', convert: 'VIRAR CARROSSEL', pillar: 'Pertencimento',
            desc: 'Fotos com tag com nome ou arroba dos voluntários em ação.', ref1: '', ref2: '',
            coord: 'Coordenação', part: '', captacao: 'Fotógrafo', edicao: 'Edição Foto', design: 'Designer', publicacao: 'Social Media', alert: 'ENVOLVE OUTRA EQUIPE', qty: ''
          },
          {
            id: 'lc_6', phase: '2. ORGANIZAÇÃO EQUIPES', title: 'TOUR PELO TEMPLO', format: 'STORIES', convert: 'VIRAR REELS', pillar: 'Consciência',
            desc: 'Apresentador com microfone mostrando onde será cada ambiente e acesso.', ref1: '', ref2: '',
            coord: 'Coordenação', part: 'Jornalista', captacao: 'Storymaker', edicao: 'Editor', design: '', publicacao: 'Social Media', alert: '', qty: ''
          },
          {
            id: 'lc_7', phase: '3. CHECK-IN - CREDENCIAMENTO', title: 'TIME-LAPSE', format: 'STORIES', convert: 'VIRAR REELS', pillar: 'Engajamento',
            desc: 'Pessoas chegando, preenchendo os bancos e entrando no templo.', ref1: '', ref2: '',
            coord: 'Coordenação', part: '', captacao: 'Storymaker', edicao: 'Editor', design: '', publicacao: 'Social Media', alert: '', qty: ''
          },
          {
            id: 'lc_8', phase: '3. CHECK-IN - CREDENCIAMENTO', title: 'EXPERIÊNCIA EM PRIMEIRA PESSOA', format: 'STORIES', convert: 'VIRAR REELS', pillar: 'Pertencimento',
            desc: 'Vídeo simulando a experiência de quem chega na recepção e credenciamento.', ref1: '', ref2: '',
            coord: 'Coordenação', part: '', captacao: 'Videomaker', edicao: 'Editor', design: '', publicacao: 'Social Media', alert: '', qty: ''
          },
          {
            id: 'lc_9', phase: '3. CHECK-IN - CREDENCIAMENTO', title: 'ASMR DO CREDENCIAMENTO', format: 'STORIES', convert: 'VIRAR REELS', pillar: 'Engajamento',
            desc: 'Sons ambientes: crachá, pulseira, aperto de mãos, páginas do material.', ref1: '', ref2: '',
            coord: 'Coordenação', part: '', captacao: 'Storymaker', edicao: 'Editor', design: '', publicacao: 'Social Media', alert: '', qty: ''
          },
          {
            id: 'lc_10', phase: '4. CERIMÔNIA DE ABERTURA', title: 'MOMENTO DA PALAVRA DE ABERTURA', format: 'STORIES', convert: 'VIRAR REELS', pillar: 'Pertencimento',
            desc: 'Vídeo do momento oficial da abertura e oração inicial.', ref1: '', ref2: '',
            coord: 'Coordenação', part: '', captacao: 'Videomaker', edicao: 'Editor', design: '', publicacao: 'Social Media', alert: '', qty: ''
          },
          {
            id: 'lc_11', phase: '5. LITURGIA E MINISTRAÇÃO', title: 'STORIES CURTOS DAS OPORTUNIDADES', format: 'STORIES', convert: '', pillar: 'Engajamento',
            desc: 'Vídeos curtos de cada oportunidade/louvor com inserções do público.', ref1: '', ref2: '',
            coord: 'Coordenação', part: '', captacao: 'Storymaker', edicao: 'Storymaker', design: '', publicacao: 'Social Media', alert: '', qty: ''
          },
          {
            id: 'lc_12', phase: '5. LITURGIA E MINISTRAÇÃO', title: 'COLAGENS DE VÍDEOS', format: 'STORIES', convert: 'VIRAR REELS', pillar: 'Pertencimento',
            desc: 'Sequência com colagem de vários vídeos da igreja adorando e acenando.', ref1: '', ref2: '',
            coord: 'Coordenação', part: '', captacao: 'Storymaker', edicao: 'Editor', design: '', publicacao: 'Social Media', alert: '', qty: ''
          },
          {
            id: 'lc_13', phase: '6. FINAL E CONSIDERAÇÕES', title: 'RESUMO DO DIA', format: 'STORIES', convert: 'VIRAR REELS', pillar: 'Consciência',
            desc: 'Jornalista falando dos principais momentos com inserções de takes avulsos.', ref1: '', ref2: '',
            coord: 'Coordenação', part: 'Jornalista', captacao: 'Videomaker', edicao: 'Editor', design: '', publicacao: 'Social Media', alert: 'ENVOLVE JORNALISTA', qty: ''
          },
          {
            id: 'lc_14', phase: '6. FINAL E CONSIDERAÇÕES', title: 'SÉRIE DE ENTREVISTAS', format: 'STORIES', convert: 'VIRAR REELS', pillar: 'Pertencimento',
            desc: 'Entrevistas dinâmicas com pastores, líderes e convidados.', ref1: '', ref2: '',
            coord: 'Coordenação', part: 'Jornalista', captacao: 'Storymaker', edicao: 'Editor', design: '', publicacao: 'Social Media', alert: 'ENVOLVE OUTRA EQUIPE', qty: '3 entrevistas'
          }
        ]
      }
    ]
  };
}

function mergeContentStudio(raw) {
  const def = createDefaultContentStudio();
  if (!raw || typeof raw !== 'object') return def;
  return {
    orgChart: Array.isArray(raw.orgChart) && raw.orgChart.length > 0 ? raw.orgChart : def.orgChart,
    trelloBoards: {
      reelsTitle: raw.trelloBoards?.reelsTitle || def.trelloBoards.reelsTitle,
      carrosselTitle: raw.trelloBoards?.carrosselTitle || def.trelloBoards.carrosselTitle,
      cards: Array.isArray(raw.trelloBoards?.cards) ? raw.trelloBoards.cards : def.trelloBoards.cards
    },
    logisticsEvents: Array.isArray(raw.logisticsEvents) && raw.logisticsEvents.length > 0 ? raw.logisticsEvents : def.logisticsEvents
  };
}

function getContentStudio() {
  if (!state.contentStudio) {
    state.contentStudio = mergeContentStudio(null);
  }
  return state.contentStudio;
}

// ============================================================================
// DETECTOR INTELIGENTE DE LINKS DE REFERÊNCIA (YOUTUBE / INSTAGRAM / TIKTOK)
// ============================================================================

function detectRefPlatform(url) {
  const u = String(url || '').toLowerCase();
  if (u.includes('youtube.com') || u.includes('youtu.be')) {
    return { name: 'YouTube', icon: 'youtube', cls: 'bg-red-500/15 text-red-300 border-red-500/35 hover:bg-red-500/25' };
  }
  if (u.includes('instagram.com') || u.includes('instagr.am')) {
    return { name: 'Instagram', icon: 'instagram', cls: 'bg-pink-500/15 text-pink-300 border-pink-500/35 hover:bg-pink-500/25' };
  }
  if (u.includes('tiktok.com')) {
    return { name: 'TikTok', icon: 'music-2', cls: 'bg-cyan-500/15 text-cyan-200 border-cyan-500/35 hover:bg-cyan-500/25' };
  }
  if (u.includes('drive.google.com')) {
    return { name: 'Google Drive', icon: 'hard-drive', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/25' };
  }
  if (u.includes('canva.com')) {
    return { name: 'Canva', icon: 'palette', cls: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35 hover:bg-indigo-500/25' };
  }
  return { name: 'Referência', icon: 'external-link', cls: 'bg-blue-500/15 text-blue-300 border-blue-500/35 hover:bg-blue-500/25' };
}

function renderRefLinkBadge(url, idxLabel = '') {
  const clean = String(url || '').trim();
  if (!clean) return '';
  const safeUrl = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
  const plat = detectRefPlatform(safeUrl);
  return `
    <a
      href="${escapeHTML(safeUrl)}"
      target="_blank"
      rel="noopener noreferrer"
      onclick="event.stopPropagation()"
      class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-bold transition ${plat.cls}">
      <i data-lucide="${plat.icon}" class="w-3 h-3 shrink-0"></i>
      <span>${plat.name}${idxLabel ? ` ${idxLabel}` : ''}</span>
    </a>
  `;
}

// ============================================================================
// CRUD — LOGÍSTICA DE CONTEÚDO (PDF 2)
// ============================================================================

function selectLogisticsEvent(evtId) {
  state.selectedLogisticsEventId = evtId;
  renderApp();
}

function createNewLogisticsEvent() {
  const title = prompt('Nome do novo Evento / Turno (Ex: DIA 2 - TARDE - MULHERES, CULTO DE DOMINGO):');
  if (!title || !title.trim()) return;
  const studio = getContentStudio();
  const newId = 'evt_' + Date.now();
  studio.logisticsEvents.push({
    id: newId,
    title: title.trim().toUpperCase(),
    subtitle: 'Logística de Conteúdo • Cobertura Editável',
    cards: []
  });
  state.selectedLogisticsEventId = newId;
  saveData();
  renderApp();
  showToast(`Evento "${title.trim()}" criado!`, 'emerald');
}

function renameLogisticsEvent(evtId) {
  const studio = getContentStudio();
  const evt = studio.logisticsEvents.find(e => e.id === evtId);
  if (!evt) return;
  const nextTitle = prompt('Novo nome do Evento / Turno:', evt.title);
  if (!nextTitle || !nextTitle.trim()) return;
  evt.title = nextTitle.trim().toUpperCase();
  saveData();
  renderApp();
  showToast('Nome do evento atualizado!', 'emerald');
}

function duplicateLogisticsEvent(evtId) {
  const studio = getContentStudio();
  const src = studio.logisticsEvents.find(e => e.id === evtId);
  if (!src) return;
  const nextTitle = prompt('Nome da cópia (Ex: DIA 2 - NOITE):', `${src.title} (CÓPIA)`);
  if (!nextTitle || !nextTitle.trim()) return;
  const clone = JSON.parse(JSON.stringify(src));
  clone.id = 'evt_' + Date.now();
  clone.title = nextTitle.trim().toUpperCase();
  clone.cards = (clone.cards || []).map((c, i) => Object.assign({}, c, { id: `lc_${Date.now()}_${i}` }));
  studio.logisticsEvents.push(clone);
  state.selectedLogisticsEventId = clone.id;
  saveData();
  renderApp();
  showToast(`Evento "${clone.title}" duplicado com todos os cards!`, 'emerald');
}

function deleteLogisticsEvent(evtId) {
  const studio = getContentStudio();
  if (studio.logisticsEvents.length <= 1) {
    showToast('Mantenha pelo menos 1 evento na Logística de Conteúdo.', 'amber');
    return;
  }
  const evt = studio.logisticsEvents.find(e => e.id === evtId);
  if (!evt || !confirm(`Excluir o evento "${evt.title}" e todos os seus cards?`)) return;
  studio.logisticsEvents = studio.logisticsEvents.filter(e => e.id !== evtId);
  state.selectedLogisticsEventId = studio.logisticsEvents[0].id;
  saveData();
  renderApp();
  showToast('Evento removido.', 'amber');
}

function openLogisticsCardModal(evtId, cardId = null, defaultPhase = '') {
  const modal = document.getElementById('modal-logistics-card');
  if (!modal) return;
  const studio = getContentStudio();
  const evt = studio.logisticsEvents.find(e => e.id === evtId) || studio.logisticsEvents[0];
  if (!evt) return;
  const card = cardId ? (evt.cards || []).find(c => c.id === cardId) : null;

  document.getElementById('logistics-card-modal-title').textContent = card ? 'Editar Card — Logística de Conteúdo' : 'Novo Card — Logística de Conteúdo';
  document.getElementById('log-card-id').value = card ? card.id : '';
  document.getElementById('log-card-event-id').value = evt.id;
  document.getElementById('log-card-phase').value = card ? card.phase : (defaultPhase || '1. DUMP DE START');
  document.getElementById('log-card-title').value = card ? card.title : '';
  document.getElementById('log-card-format').value = card ? (card.format || 'STORIES') : 'STORIES';
  document.getElementById('log-card-convert').value = card ? (card.convert || '') : '';
  document.getElementById('log-card-pillar').value = card ? (card.pillar || 'Consciência') : 'Consciência';
  document.getElementById('log-card-desc').value = card ? (card.desc || '') : '';
  document.getElementById('log-card-ref1').value = card ? (card.ref1 || '') : '';
  document.getElementById('log-card-ref2').value = card ? (card.ref2 || '') : '';
  document.getElementById('log-card-coord').value = card ? (card.coord || '') : '';
  document.getElementById('log-card-part').value = card ? (card.part || '') : '';
  document.getElementById('log-card-captacao').value = card ? (card.captacao || '') : '';
  document.getElementById('log-card-edicao').value = card ? (card.edicao || '') : '';
  document.getElementById('log-card-design').value = card ? (card.design || '') : '';
  document.getElementById('log-card-publicacao').value = card ? (card.publicacao || '') : '';
  document.getElementById('log-card-alert').value = card ? (card.alert || '') : '';
  document.getElementById('log-card-qty').value = card ? (card.qty || '') : '';

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

function closeLogisticsCardModal() {
  document.getElementById('modal-logistics-card')?.classList.add('hidden');
}

function handleSaveLogisticsCard(e) {
  e.preventDefault();
  const studio = getContentStudio();
  const evtId = document.getElementById('log-card-event-id').value;
  const evt = studio.logisticsEvents.find(x => x.id === evtId) || studio.logisticsEvents[0];
  if (!evt) return;
  if (!Array.isArray(evt.cards)) evt.cards = [];

  const cardId = document.getElementById('log-card-id').value;
  const payload = {
    phase: document.getElementById('log-card-phase').value.trim().toUpperCase() || '1. DUMP DE START',
    title: document.getElementById('log-card-title').value.trim().toUpperCase(),
    format: document.getElementById('log-card-format').value || 'STORIES',
    convert: document.getElementById('log-card-convert').value || '',
    pillar: document.getElementById('log-card-pillar').value || 'Consciência',
    desc: document.getElementById('log-card-desc').value.trim(),
    ref1: document.getElementById('log-card-ref1').value.trim(),
    ref2: document.getElementById('log-card-ref2').value.trim(),
    coord: document.getElementById('log-card-coord').value.trim(),
    part: document.getElementById('log-card-part').value.trim(),
    captacao: document.getElementById('log-card-captacao').value.trim(),
    edicao: document.getElementById('log-card-edicao').value.trim(),
    design: document.getElementById('log-card-design').value.trim(),
    publicacao: document.getElementById('log-card-publicacao').value.trim(),
    alert: document.getElementById('log-card-alert').value.trim().toUpperCase(),
    qty: document.getElementById('log-card-qty').value.trim()
  };

  if (!payload.title) return;

  if (cardId) {
    const existing = evt.cards.find(c => c.id === cardId);
    if (existing) Object.assign(existing, payload);
    showToast(`Card "${payload.title}" atualizado!`, 'emerald');
  } else {
    evt.cards.push(Object.assign({ id: 'lc_' + Date.now() }, payload));
    showToast(`Card "${payload.title}" adicionado em ${payload.phase}!`, 'emerald');
  }

  saveData();
  closeLogisticsCardModal();
  renderApp();
}

function toggleLogisticsCardDone(evtId, cardId) {
  const studio = getContentStudio();
  const evt = studio.logisticsEvents.find(x => x.id === evtId);
  if (!evt) return;
  const card = (evt.cards || []).find(c => c.id === cardId);
  if (!card) return;
  card.done = !card.done;
  saveData();
  renderApp();
}

function moveLogisticsCard(evtId, cardId, delta) {
  const studio = getContentStudio();
  const evt = studio.logisticsEvents.find(x => x.id === evtId);
  if (!evt || !Array.isArray(evt.cards)) return;
  const idx = evt.cards.findIndex(c => c.id === cardId);
  const nextIdx = idx + delta;
  if (idx < 0 || nextIdx < 0 || nextIdx >= evt.cards.length) return;
  const [moved] = evt.cards.splice(idx, 1);
  evt.cards.splice(nextIdx, 0, moved);
  saveData();
  renderApp();
}

function setLogisticsSearch(val) {
  state.logisticsSearch = val || '';
  renderApp();
  const inp = document.getElementById('logistics-search-input');
  if (inp) {
    inp.focus();
    try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (_) {}
  }
}

function shareOrgChartWhatsApp() {
  const studio = getContentStudio();
  const levels = [
    { key: 'estrategico', label: '🟡 ESTRATÉGICO' },
    { key: 'tatico', label: '🟢 TÁTICO (COORDENADORES)' },
    { key: 'operacional', label: '🔵 OPERACIONAL (CAMPO)' },
    { key: 'apoio', label: '🟣 APOIO & TRANSMISSÃO' }
  ];
  const lines = [`🏗️ *ESTRUTURAÇÃO DA EQUIPE — ${getSystemConfig().appName}*`, ''];
  levels.forEach(lv => {
    const nodes = (studio.orgChart || []).filter(n => n.level === lv.key);
    if (nodes.length === 0) return;
    lines.push(`*${lv.label}*`);
    nodes.forEach(n => {
      lines.push(`• *${n.role}:* ${(n.people || []).join(', ')}`);
    });
    lines.push('');
  });
  window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
}

function deleteLogisticsCard(evtId, cardId) {
  const studio = getContentStudio();
  const evt = studio.logisticsEvents.find(x => x.id === evtId);
  if (!evt) return;
  const card = (evt.cards || []).find(c => c.id === cardId);
  if (!card || !confirm(`Excluir o card "${card.title}"?`)) return;
  evt.cards = evt.cards.filter(c => c.id !== cardId);
  saveData();
  renderApp();
  showToast('Card removido.', 'amber');
}

function shareLogisticsEventWhatsApp(evtId) {
  const studio = getContentStudio();
  const evt = studio.logisticsEvents.find(x => x.id === evtId) || studio.logisticsEvents[0];
  if (!evt) return;
  const phases = [...new Set((evt.cards || []).map(c => c.phase))];
  const lines = [
    `🎬 *LOGÍSTICA DE CONTEÚDO — ${evt.title}*`,
    `Total: ${(evt.cards || []).length} entregas`,
    ''
  ];
  phases.forEach(ph => {
    lines.push(`*${ph}*`);
    evt.cards.filter(c => c.phase === ph).forEach(c => {
      const team = [
        c.part ? `Part: ${c.part}` : '',
        c.captacao ? `Captação: ${c.captacao}` : '',
        c.edicao ? `Edição: ${c.edicao}` : '',
        c.design ? `Design: ${c.design}` : '',
        c.publicacao ? `Pub: ${c.publicacao}` : ''
      ].filter(Boolean).join(' | ');
      lines.push(`• *${c.title}* [${c.format}${c.convert ? ` → ${c.convert}` : ''}]`);
      if (c.desc) lines.push(`  _${c.desc}_`);
      if (team) lines.push(`  👥 ${team}`);
      if (c.ref1) lines.push(`  🔗 Ref 1: ${c.ref1}`);
      if (c.ref2) lines.push(`  🔗 Ref 2: ${c.ref2}`);
    });
    lines.push('');
  });
  window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
}

// ============================================================================
// CRUD — ORGANOGRAMA DA EQUIPE & LOGÍSTICA TRELLO (PDF 1)
// ============================================================================

function openOrgNodeModal(nodeId = null, defaultLevel = 'operacional') {
  const modal = document.getElementById('modal-org-node');
  if (!modal) return;
  const studio = getContentStudio();
  const node = nodeId ? studio.orgChart.find(n => n.id === nodeId) : null;

  document.getElementById('org-node-modal-title').textContent = node ? 'Editar Bloco do Organograma' : 'Novo Bloco no Organograma';
  document.getElementById('org-node-id').value = node ? node.id : '';
  document.getElementById('org-node-level').value = node ? node.level : defaultLevel;
  document.getElementById('org-node-color').value = node ? (node.color || 'blue') : (defaultLevel === 'estrategico' ? 'amber' : defaultLevel === 'tatico' ? 'teal' : 'blue');
  document.getElementById('org-node-role').value = node ? node.role : '';
  document.getElementById('org-node-people').value = node ? (node.people || []).join('\n') : '';

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

function closeOrgNodeModal() {
  document.getElementById('modal-org-node')?.classList.add('hidden');
}

function handleSaveOrgNode(e) {
  e.preventDefault();
  const studio = getContentStudio();
  const id = document.getElementById('org-node-id').value;
  const level = document.getElementById('org-node-level').value || 'operacional';
  const color = document.getElementById('org-node-color').value || 'blue';
  const role = document.getElementById('org-node-role').value.trim();
  const people = document.getElementById('org-node-people').value
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);

  if (!role || people.length === 0) return;

  if (id) {
    const existing = studio.orgChart.find(n => n.id === id);
    if (existing) Object.assign(existing, { level, color, role, people });
    showToast(`Bloco "${role}" atualizado!`, 'emerald');
  } else {
    studio.orgChart.push({ id: 'org_' + Date.now(), level, color, role, people });
    showToast(`Bloco "${role}" adicionado ao organograma!`, 'emerald');
  }

  saveData();
  closeOrgNodeModal();
  renderApp();
}

function deleteOrgNode(nodeId) {
  const studio = getContentStudio();
  const node = studio.orgChart.find(n => n.id === nodeId);
  if (!node || !confirm(`Remover o bloco "${node.role}" do organograma?`)) return;
  studio.orgChart = studio.orgChart.filter(n => n.id !== nodeId);
  saveData();
  renderApp();
  showToast('Bloco removido do organograma.', 'amber');
}

function renameTrelloBoard(boardKey) {
  const studio = getContentStudio();
  const field = boardKey === 'reels' ? 'reelsTitle' : 'carrosselTitle';
  const cur = studio.trelloBoards[field];
  const next = prompt('Novo título do quadro:', cur);
  if (!next || !next.trim()) return;
  studio.trelloBoards[field] = next.trim().toUpperCase();
  saveData();
  renderApp();
}

function syncTrelloColumnOptions(selectedCol = '') {
  const boardSel = document.getElementById('trello-card-board');
  const colSel = document.getElementById('trello-card-col');
  if (!boardSel || !colSel) return;
  const def = window.TRELLO_BOARD_DEFS[boardSel.value] || window.TRELLO_BOARD_DEFS.reels;
  colSel.innerHTML = def.columns.map(c =>
    `<option value="${c.id}" ${c.id === selectedCol ? 'selected' : ''}>${c.label}</option>`
  ).join('');
}

function openTrelloCardModal(boardKey = 'reels', cardId = null, defaultCol = '') {
  const modal = document.getElementById('modal-trello-card');
  if (!modal) return;
  const studio = getContentStudio();
  const card = cardId ? (studio.trelloBoards.cards || []).find(c => c.id === cardId) : null;

  document.getElementById('trello-card-modal-title').textContent = card ? 'Editar Card — Logística Trello' : 'Novo Card — Logística Trello';
  document.getElementById('trello-card-id').value = card ? card.id : '';
  document.getElementById('trello-card-board').value = card ? card.board : boardKey;
  syncTrelloColumnOptions(card ? card.col : (defaultCol || 'captacao'));
  document.getElementById('trello-card-title').value = card ? card.title : '';
  document.getElementById('trello-card-owner').value = card ? (card.owner || '') : '';
  document.getElementById('trello-card-tag').value = card ? (card.tag || 'emerald') : 'emerald';
  document.getElementById('trello-card-ref').value = card ? (card.refLink || '') : '';

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

function closeTrelloCardModal() {
  document.getElementById('modal-trello-card')?.classList.add('hidden');
}

function handleSaveTrelloCard(e) {
  e.preventDefault();
  const studio = getContentStudio();
  const id = document.getElementById('trello-card-id').value;
  const payload = {
    board: document.getElementById('trello-card-board').value || 'reels',
    col: document.getElementById('trello-card-col').value || 'captacao',
    title: document.getElementById('trello-card-title').value.trim(),
    owner: document.getElementById('trello-card-owner').value.trim(),
    tag: document.getElementById('trello-card-tag').value || 'emerald',
    refLink: document.getElementById('trello-card-ref').value.trim()
  };
  if (!payload.title) return;

  if (id) {
    const existing = studio.trelloBoards.cards.find(c => c.id === id);
    if (existing) Object.assign(existing, payload);
    showToast(`Card "${payload.title}" atualizado!`, 'emerald');
  } else {
    studio.trelloBoards.cards.push(Object.assign({ id: 'tr_' + Date.now() }, payload));
    showToast(`Card "${payload.title}" adicionado!`, 'emerald');
  }

  saveData();
  closeTrelloCardModal();
  renderApp();
}

function moveTrelloCard(cardId, delta) {
  const studio = getContentStudio();
  const card = studio.trelloBoards.cards.find(c => c.id === cardId);
  if (!card) return;
  const def = window.TRELLO_BOARD_DEFS[card.board] || window.TRELLO_BOARD_DEFS.reels;
  const idx = def.columns.findIndex(c => c.id === card.col);
  const nextIdx = idx + delta;
  if (idx < 0 || nextIdx < 0 || nextIdx >= def.columns.length) return;
  card.col = def.columns[nextIdx].id;
  saveData();
  renderApp();
}

function deleteTrelloCard(cardId) {
  const studio = getContentStudio();
  const card = studio.trelloBoards.cards.find(c => c.id === cardId);
  if (!card || !confirm(`Excluir o card "${card.title}"?`)) return;
  studio.trelloBoards.cards = studio.trelloBoards.cards.filter(c => c.id !== cardId);
  saveData();
  renderApp();
}

// ============================================================================
// RENDERIZAÇÃO — SUB-ABA 1: LOGÍSTICA DE CONTEÚDO (RÉPLICA PDF 2)
// ============================================================================

function renderLogisticsBoardSubTab(canManage) {
  const studio = getContentStudio();
  const events = studio.logisticsEvents || [];
  const activeEvt = events.find(e => e.id === state.selectedLogisticsEventId) || events[0];
  if (!activeEvt) return '';

  const cards = activeEvt.cards || [];
  const logQuery = (state.logisticsSearch || '').trim().toLowerCase();
  const logFilter = state.logisticsFilter || 'all';
  const doneCount = cards.filter(c => c.done).length;
  const pctDone = cards.length > 0 ? Math.round((doneCount / cards.length) * 100) : 0;

  const filteredCards = cards.filter(c => {
    if (logFilter === 'pending' && c.done) return false;
    if (logFilter === 'done' && !c.done) return false;
    if (logFilter === 'reels' && !(c.convert || '').includes('REELS') && c.format !== 'REELS') return false;
    if (logFilter === 'carrossel' && !(c.convert || '').includes('CARROSSEL') && c.format !== 'CARROSSEL') return false;
    if (!logQuery) return true;
    return [c.title, c.phase, c.desc, c.part, c.captacao, c.edicao, c.design, c.publicacao, c.alert]
      .some(f => String(f || '').toLowerCase().includes(logQuery));
  });

  const phases = [...new Set(filteredCards.map(c => c.phase))];
  const reelsCount = cards.filter(c => (c.convert || '').includes('REELS') || c.format === 'REELS').length;
  const carrosselCount = cards.filter(c => (c.convert || '').includes('CARROSSEL') || c.format === 'CARROSSEL').length;
  const refsCount = cards.filter(c => c.ref1 || c.ref2).length;

  return `
    <div class="space-y-5">
      <!-- Seletor de Eventos / Turnos + Ações -->
      <div class="glass-panel rounded-2xl p-4 border border-purple-500/30 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          ${events.map(ev => `
            <button
              type="button"
              onclick="selectLogisticsEvent('${ev.id}')"
              class="no-btn-scale px-3.5 py-2 rounded-xl text-xs font-extrabold transition border ${
                ev.id === activeEvt.id
                  ? 'bg-purple-600 text-white border-purple-400 shadow'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
              }">
              ${escapeHTML(ev.title)} (${(ev.cards || []).length})
            </button>
          `).join('')}
          ${canManage ? `
            <button
              type="button"
              onclick="createNewLogisticsEvent()"
              class="no-btn-scale px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-dashed border-cyan-500/40 text-xs font-bold transition">
              + Novo Evento / Dia
            </button>
          ` : ''}
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onclick="shareLogisticsEventWhatsApp('${activeEvt.id}')"
            class="no-btn-scale inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition">
            <i data-lucide="send" class="w-3.5 h-3.5"></i>
            <span>WhatsApp</span>
          </button>
          ${canManage ? `
            <button
              type="button"
              onclick="renameLogisticsEvent('${activeEvt.id}')"
              title="Renomear evento"
              class="no-btn-scale p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition">
              <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
            </button>
            <button
              type="button"
              onclick="duplicateLogisticsEvent('${activeEvt.id}')"
              title="Duplicar evento para outro dia/turno"
              class="no-btn-scale p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            </button>
            ${events.length > 1 ? `
              <button
                type="button"
                onclick="deleteLogisticsEvent('${activeEvt.id}')"
                title="Excluir evento"
                class="no-btn-scale p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 transition">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            ` : ''}
            <button
              type="button"
              onclick="openLogisticsCardModal('${activeEvt.id}')"
              class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-sm transition">
              <i data-lucide="plus" class="w-4 h-4"></i>
              <span>Novo Card</span>
            </button>
          ` : ''}
        </div>
      </div>

      <!-- Cabeçalho do Evento + Barra de Progresso + Busca/Filtro -->
      <div class="glass-panel rounded-2xl p-4 border border-slate-800/90 space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-purple-300">Logística de Conteúdo</span>
            <h2 class="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">${escapeHTML(activeEvt.title)}</h2>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <span class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">✓ ${doneCount}/${cards.length} (${pctDone}%)</span>
            <span class="px-2.5 py-1 rounded-lg bg-pink-500/15 text-pink-300 border border-pink-500/30 font-bold">🔥 ${reelsCount} Reels</span>
            <span class="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-300 border border-blue-500/30 font-bold">🖼️ ${carrosselCount} Carrossel</span>
            <span class="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-bold">🔗 ${refsCount} Refs</span>
          </div>
        </div>

        <div class="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
          <div class="h-full bg-gradient-to-r from-purple-500 to-emerald-400 transition-all duration-300" style="width: ${pctDone}%"></div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
          <div class="md:col-span-7 relative">
            <i data-lucide="search" class="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input
              id="logistics-search-input"
              type="text"
              value="${escapeHTML(state.logisticsSearch || '')}"
              oninput="setLogisticsSearch(this.value)"
              placeholder="Buscar card, fase, responsável (Captação, Edição, Publicação)..."
              class="w-full bg-slate-950/90 border border-slate-800 focus:border-purple-400 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none" />
          </div>
          <div class="md:col-span-5 flex flex-wrap items-center gap-1.5 justify-end">
            ${[
              { k: 'all', label: 'Todos' },
              { k: 'pending', label: 'Pendentes' },
              { k: 'done', label: '✓ Entregues' },
              { k: 'reels', label: 'Reels' },
              { k: 'carrossel', label: 'Carrossel' }
            ].map(f => `
              <button
                type="button"
                onclick="state.logisticsFilter = '${f.k}'; renderApp();"
                class="no-btn-scale px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                  logFilter === f.k
                    ? 'bg-purple-600 text-white border-purple-400'
                    : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:text-white'
                }">
                ${f.label}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Blocos Numerados por Fase (Réplica Fiel do PDF 2) -->
      ${phases.length === 0 ? `
        <div class="glass-panel rounded-2xl p-8 text-center border border-slate-800 space-y-3">
          <p class="text-sm font-bold text-white">Nenhum card cadastrado neste evento ainda.</p>
          ${canManage ? `
            <button type="button" onclick="openLogisticsCardModal('${activeEvt.id}')" class="no-btn-scale px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs">+ Criar Primeiro Card</button>
          ` : ''}
        </div>
      ` : phases.map(phase => {
        const phaseCards = filteredCards.filter(c => c.phase === phase);
        return `
          <div class="space-y-2.5">
            <div class="flex items-center justify-between gap-2 px-1">
              <div class="flex items-center gap-2">
                <h3 class="text-sm font-display font-extrabold uppercase tracking-wide text-white">${escapeHTML(phase)}</h3>
                <span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-purple-600/80 text-white">STORIES • ${phaseCards.length}</span>
              </div>
              ${canManage ? `
                <button
                  type="button"
                  onclick="openLogisticsCardModal('${activeEvt.id}', null, '${escapeHTML(phase).replace(/'/g, "\\'")}')"
                  class="no-btn-scale text-[11px] font-bold text-amber-400 hover:underline">
                  + Adicionar nesta fase
                </button>
              ` : ''}
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 items-start">
              ${phaseCards.map(card => {
                const hasTeam = card.coord || card.part || card.captacao || card.edicao || card.design || card.publicacao || card.qty;
                return `
                  <div class="rounded-2xl overflow-hidden bg-slate-900/85 border border-slate-800 hover:border-purple-500/45 transition flex flex-col shadow-sm">
                    <!-- Faixa Superior Roxa (STORIES) + Checkbox Feito + Badge VIRAR REELS / CARROSSEL -->
                    <div class="${card.done ? 'bg-emerald-700/90' : 'bg-purple-700/90'} px-3 py-1.5 flex items-center justify-between gap-1.5 transition">
                      <button
                        type="button"
                        onclick="toggleLogisticsCardDone('${activeEvt.id}', '${card.id}')"
                        title="${card.done ? 'Marcar como pendente' : 'Marcar como entregue/concluído'}"
                        class="no-btn-scale inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-white hover:opacity-90">
                        <span>${card.done ? '✓ FEITO' : escapeHTML(card.format || 'STORIES')}</span>
                      </button>
                      <div class="flex items-center gap-1">
                        ${card.convert ? `
                          <span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                            card.convert.includes('CARROSSEL') && !card.convert.includes('REELS')
                              ? 'bg-blue-500 text-white'
                              : 'bg-pink-500 text-white'
                          }">${escapeHTML(card.convert)}</span>
                        ` : ''}
                        ${canManage ? `
                          <button
                            type="button"
                            onclick="openLogisticsCardModal('${activeEvt.id}', '${card.id}')"
                            title="Editar card"
                            class="no-btn-scale p-1 rounded bg-black/25 hover:bg-black/45 text-white transition">
                            <i data-lucide="pencil" class="w-3 h-3"></i>
                          </button>
                          <button
                            type="button"
                            onclick="deleteLogisticsCard('${activeEvt.id}', '${card.id}')"
                            title="Excluir card"
                            class="no-btn-scale p-1 rounded bg-black/25 hover:bg-rose-600 text-white transition">
                            <i data-lucide="trash-2" class="w-3 h-3"></i>
                          </button>
                        ` : ''}
                      </div>
                    </div>

                    <!-- Título em faixa escura + Descrição -->
                    <div class="p-3 space-y-2.5 flex-1">
                      <div class="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-center">
                        <h4 class="text-xs font-display font-extrabold text-white tracking-wide">${escapeHTML(card.title)}</h4>
                      </div>

                      ${card.desc ? `<p class="text-[11px] text-slate-300 leading-relaxed">${escapeHTML(card.desc)}</p>` : ''}

                      <!-- Links de Referência (YouTube / Instagram / TikTok) -->
                      <div class="flex flex-wrap items-center gap-1.5">
                        ${card.ref1 ? renderRefLinkBadge(card.ref1, card.ref2 ? '1' : '') : ''}
                        ${card.ref2 ? renderRefLinkBadge(card.ref2, '2') : ''}
                        ${!card.ref1 && !card.ref2 && canManage ? `
                          <button
                            type="button"
                            onclick="openLogisticsCardModal('${activeEvt.id}', '${card.id}')"
                            class="no-btn-scale text-[10px] text-slate-500 hover:text-cyan-300 border border-dashed border-slate-700 rounded-lg px-2 py-0.5 transition">
                            + Link Ref (YT / IG / TikTok)
                          </button>
                        ` : ''}
                      </div>

                      <!-- Quadro Azul de Responsáveis (Réplica PDF 2) -->
                      ${hasTeam ? `
                        <div class="rounded-xl p-2.5 bg-blue-950/45 border border-blue-500/30 text-[11px] space-y-0.5">
                          ${card.coord ? `<div class="text-[10px] font-bold text-blue-300 border-b border-blue-500/20 pb-1 mb-1">👤 ${escapeHTML(card.coord)}</div>` : ''}
                          ${card.qty ? `<div class="text-amber-300 font-bold">Qtd: ${escapeHTML(card.qty)}</div>` : ''}
                          ${card.part ? `<div class="text-slate-200"><span class="text-slate-400">Part:</span> <strong>${escapeHTML(card.part)}</strong></div>` : ''}
                          ${card.captacao ? `<div class="text-slate-200"><span class="text-slate-400">Captação:</span> <strong>${escapeHTML(card.captacao)}</strong></div>` : ''}
                          ${card.edicao ? `<div class="text-slate-200"><span class="text-slate-400">Edição:</span> <strong>${escapeHTML(card.edicao)}</strong></div>` : ''}
                          ${card.design ? `<div class="text-slate-200"><span class="text-slate-400">Design:</span> <strong>${escapeHTML(card.design)}</strong></div>` : ''}
                          ${card.publicacao ? `<div class="text-slate-200"><span class="text-slate-400">Publicação:</span> <strong>${escapeHTML(card.publicacao)}</strong></div>` : ''}
                        </div>
                      ` : ''}

                      <!-- Alerta Especial + Pilar -->
                      <div class="flex flex-wrap items-center justify-between gap-1.5 pt-1">
                        ${card.pillar ? `
                          <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                            ${escapeHTML(card.pillar)}
                          </span>
                        ` : ''}
                        ${card.alert ? `
                          <span class="px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase bg-rose-600/85 text-white">
                            ⚠ ${escapeHTML(card.alert)}
                          </span>
                        ` : ''}
                      </div>
                    </div>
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

// ============================================================================
// RENDERIZAÇÃO — SUB-ABA 2: ORGANOGRAMA + LOGÍSTICA TRELLO (RÉPLICA PDF 1)
// ============================================================================

function renderOrgNodeCard(node, canManage) {
  const colorMap = {
    amber: 'bg-amber-500/90 text-slate-950 border-amber-400',
    teal: 'bg-teal-600/90 text-white border-teal-400',
    blue: 'bg-blue-600/90 text-white border-blue-400',
    rose: 'bg-rose-800/90 text-white border-rose-500',
    purple: 'bg-purple-700/90 text-white border-purple-500'
  };
  const boxCls = colorMap[node.color] || colorMap.blue;

  return `
    <div class="rounded-2xl overflow-hidden border border-slate-800 bg-slate-900/85 shadow-sm flex flex-col">
      <div class="px-3 py-2.5 ${boxCls} relative">
        ${canManage ? `
          <div class="absolute top-1.5 right-1.5 flex items-center gap-1">
            <button type="button" onclick="openOrgNodeModal('${node.id}')" title="Editar nomes e função" class="no-btn-scale p-1 rounded bg-black/20 hover:bg-black/40 transition">
              <i data-lucide="pencil" class="w-3 h-3"></i>
            </button>
            <button type="button" onclick="deleteOrgNode('${node.id}')" title="Remover bloco" class="no-btn-scale p-1 rounded bg-black/20 hover:bg-rose-600 transition">
              <i data-lucide="trash-2" class="w-3 h-3"></i>
            </button>
          </div>
        ` : ''}
        <div class="space-y-0.5 pr-12 text-xs font-bold leading-snug">
          ${(node.people || []).map(p => `<div>${escapeHTML(p)}</div>`).join('')}
        </div>
      </div>
      <div class="px-3 py-1.5 bg-slate-950/90 text-center text-[11px] font-semibold text-slate-300 border-t border-slate-800">
        ${escapeHTML(node.role)}
      </div>
    </div>
  `;
}

function renderTrelloBoardBlock(boardKey, canManage) {
  const studio = getContentStudio();
  const def = window.TRELLO_BOARD_DEFS[boardKey];
  const title = boardKey === 'reels' ? studio.trelloBoards.reelsTitle : studio.trelloBoards.carrosselTitle;
  const boardCards = (studio.trelloBoards.cards || []).filter(c => c.board === boardKey);
  const tagDot = {
    emerald: 'bg-emerald-400',
    amber: 'bg-amber-400',
    fuchsia: 'bg-fuchsia-400',
    cyan: 'bg-cyan-400',
    rose: 'bg-rose-400'
  };

  return `
    <div class="glass-panel rounded-2xl overflow-hidden border border-slate-800/90">
      <div class="${def.headerClass} px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <h3 class="text-xs sm:text-sm font-display font-extrabold tracking-wide">${escapeHTML(title)}</h3>
          <span class="px-2 py-0.5 rounded-full bg-black/25 text-[10px] font-bold">${boardCards.length} cards</span>
        </div>
        ${canManage ? `
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              onclick="renameTrelloBoard('${boardKey}')"
              class="no-btn-scale px-2.5 py-1 rounded-lg bg-black/20 hover:bg-black/35 text-white text-[11px] font-bold transition">
              ✎ Renomear
            </button>
            <button
              type="button"
              onclick="openTrelloCardModal('${boardKey}')"
              class="no-btn-scale px-3 py-1 rounded-lg bg-white text-slate-950 hover:bg-slate-100 text-[11px] font-extrabold transition">
              + Novo Card
            </button>
          </div>
        ` : ''}
      </div>

      <div class="p-3 overflow-x-auto">
        <div class="flex gap-2.5 min-w-max pb-1">
          ${def.columns.map((col, colIdx) => {
            const colCards = boardCards.filter(c => c.col === col.id);
            return `
              <div class="w-48 shrink-0 rounded-xl bg-slate-950/75 border border-slate-800/90 flex flex-col">
                <div class="px-2.5 py-1.5 rounded-t-xl border-b text-[10px] font-extrabold uppercase tracking-wider flex items-center justify-between ${col.tone}">
                  <span class="truncate">${col.label}</span>
                  <span class="opacity-80 ml-1">${colCards.length}</span>
                </div>
                <div class="p-2 space-y-2 flex-1 min-h-[90px]">
                  ${colCards.map(card => `
                    <div class="rounded-xl p-2.5 bg-slate-900 border border-slate-800 hover:border-slate-600 transition space-y-1.5">
                      <div class="flex items-start justify-between gap-1.5">
                        <span class="text-[11px] font-bold text-white leading-snug">${escapeHTML(card.title)}</span>
                        <span class="w-2.5 h-2.5 rounded-full shrink-0 mt-0.5 ${tagDot[card.tag] || tagDot.emerald}"></span>
                      </div>
                      ${card.owner ? `<div class="text-[10px] text-slate-400">👤 ${escapeHTML(card.owner)}</div>` : ''}
                      ${card.refLink ? `<div>${renderRefLinkBadge(card.refLink)}</div>` : ''}
                      ${canManage ? `
                        <div class="flex items-center justify-between gap-1 pt-1.5 border-t border-slate-800/80">
                          <div class="flex items-center gap-1">
                            ${colIdx > 0 ? `
                              <button type="button" onclick="moveTrelloCard('${card.id}', -1)" title="Voltar etapa" class="no-btn-scale px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold">←</button>
                            ` : ''}
                            ${colIdx < def.columns.length - 1 ? `
                              <button type="button" onclick="moveTrelloCard('${card.id}', 1)" title="Avançar etapa" class="no-btn-scale px-1.5 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 text-[10px] font-bold">→</button>
                            ` : ''}
                          </div>
                          <div class="flex items-center gap-1">
                            <button type="button" onclick="openTrelloCardModal('${boardKey}', '${card.id}')" title="Editar" class="no-btn-scale p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300">
                              <i data-lucide="pencil" class="w-3 h-3"></i>
                            </button>
                            <button type="button" onclick="deleteTrelloCard('${card.id}')" title="Excluir" class="no-btn-scale p-1 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300">
                              <i data-lucide="trash-2" class="w-3 h-3"></i>
                            </button>
                          </div>
                        </div>
                      ` : ''}
                    </div>
                  `).join('')}
                  ${canManage ? `
                    <button
                      type="button"
                      onclick="openTrelloCardModal('${boardKey}', null, '${col.id}')"
                      class="no-btn-scale w-full py-1 rounded-lg border border-dashed border-slate-800 hover:border-slate-600 text-[10px] text-slate-500 hover:text-slate-300 transition">
                      + Card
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

function renderOrgAndTrelloSubTab(canManage) {
  const studio = getContentStudio();
  const org = studio.orgChart || [];
  const tiers = [
    { key: 'estrategico', title: 'Estratégico', sub: 'Líder e Diretores', badge: 'bg-amber-500 text-slate-950' },
    { key: 'tatico', title: 'Tático', sub: 'Coordenadores', badge: 'bg-teal-600 text-white' },
    { key: 'operacional', title: 'Operacional', sub: 'Equipe de Campo', badge: 'bg-blue-600 text-white' },
    { key: 'apoio', title: 'Apoio & Transmissão', sub: 'Rádio/TV, Áudio, Telão, Logística', badge: 'bg-purple-600 text-white' }
  ];

  return `
    <div class="space-y-6">
      <!-- 1. ESTRUTURAÇÃO DA EQUIPE (ORGANOGRAMA EDITÁVEL — PDF 1) -->
      <div class="glass-panel rounded-3xl p-5 border border-slate-800/90 space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h2 class="text-lg font-display font-extrabold text-white flex items-center gap-2">
              <i data-lucide="network" class="w-5 h-5 text-cyan-400"></i>
              <span>Estruturação da Equipe (Hierarquia Editável)</span>
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Clique no lápis em qualquer bloco para editar os nomes e funções da sua equipe de cobertura.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onclick="shareOrgChartWhatsApp()"
              class="no-btn-scale inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition">
              <i data-lucide="send" class="w-3.5 h-3.5"></i>
              <span>WhatsApp Equipe</span>
            </button>
            ${canManage ? `
              <button
                type="button"
                onclick="openOrgNodeModal()"
                class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-sm transition">
                <i data-lucide="plus" class="w-4 h-4"></i>
                <span>Novo Bloco / Função</span>
              </button>
            ` : ''}
          </div>
        </div>

        <div class="space-y-5">
          ${tiers.map(tier => {
            const nodes = org.filter(n => n.level === tier.key);
            return `
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                <div class="lg:col-span-2">
                  <div class="rounded-xl px-3 py-2.5 text-center font-display font-extrabold text-xs shadow-sm ${tier.badge}">
                    ${tier.title}
                  </div>
                  <div class="text-[10px] text-slate-400 text-center mt-1">${tier.sub}</div>
                </div>
                <div class="lg:col-span-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
                  ${nodes.map(n => renderOrgNodeCard(n, canManage)).join('')}
                  ${canManage ? `
                    <button
                      type="button"
                      onclick="openOrgNodeModal(null, '${tier.key}')"
                      class="no-btn-scale rounded-2xl p-4 border border-dashed border-slate-700 hover:border-amber-500/60 text-slate-400 hover:text-amber-300 text-xs font-bold flex flex-col items-center justify-center gap-1 min-h-[76px] transition">
                      <i data-lucide="plus-circle" class="w-4 h-4"></i>
                      <span>Adicionar</span>
                    </button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- 2. LOGÍSTICA TRELLO — REELS & CARROSSEL (PDF 1) -->
      <div class="space-y-4">
        <div class="flex items-center justify-between px-1">
          <div>
            <h2 class="text-lg font-display font-extrabold text-white flex items-center gap-2">
              <i data-lucide="kanban" class="w-5 h-5 text-orange-400"></i>
              <span>Logística Trello — Fluxo de Produção (Reels &amp; Carrossel)</span>
            </h2>
            <p class="text-xs text-slate-400">Mova os cards entre as etapas com ← / → e adicione links de referência do YouTube, Instagram ou TikTok.</p>
          </div>
        </div>

        ${renderTrelloBoardBlock('reels', canManage)}
        ${renderTrelloBoardBlock('carrossel', canManage)}
      </div>
    </div>
  `;
}
