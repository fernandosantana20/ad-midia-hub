// ============================================================================
// AD MÍDIA HUB — HUB OPERACIONAL AVANÇADO (EQUIPAMENTOS, STANDBY, CONFLITOS, AVISOS, TURNOS)
// ============================================================================

function getDefaultEquipmentsSeed() {
  return [
    { id: 'eq_1', code: 'PAT-001', name: 'Câmera Principal (Câm 1)', category: 'Câmera', status: 'available', notes: 'Tripé Central + Lente Tele', checkedOutBy: '', checkedOutAt: '', scheduleId: '', history: [] },
    { id: 'eq_2', code: 'PAT-002', name: 'Câmera Gimbal (Câm 2)', category: 'Câmera', status: 'available', notes: 'Gimbal Estabilizador + Bateria', checkedOutBy: '', checkedOutAt: '', scheduleId: '', history: [] },
    { id: 'eq_3', code: 'PAT-003', name: 'Kit Rádio Intercom (4 un.)', category: 'Comunicação', status: 'available', notes: 'Ilha Master / Direção / Câmeras', checkedOutBy: '', checkedOutAt: '', scheduleId: '', history: [] },
    { id: 'eq_4', code: 'PAT-004', name: 'Cartões SD 128GB + Case', category: 'Armazenamento', status: 'available', notes: 'Formatar antes do culto', checkedOutBy: '', checkedOutAt: '', scheduleId: '', history: [] },
    { id: 'eq_5', code: 'PAT-005', name: 'Kit Crachás Oficiais Mídia', category: 'Identificação', status: 'available', notes: 'Uso obrigatório no templo', checkedOutBy: '', checkedOutAt: '', scheduleId: '', history: [] }
  ];
}

// ============================================================================
// 1. CONTROLE DE EQUIPAMENTOS / PATRIMÔNIO (CAUTELA)
// ============================================================================

function openEquipmentModal(eqId = null) {
  const modal = document.getElementById('modal-equipment');
  if (!modal) return;
  const eq = eqId ? (state.equipments || []).find(e => e.id === eqId) : null;
  document.getElementById('equipment-modal-title').textContent = eq ? 'Editar Equipamento' : 'Novo Equipamento / Patrimônio';
  document.getElementById('eq-id').value = eq ? eq.id : '';
  document.getElementById('eq-code').value = eq ? (eq.code || '') : `PAT-${String((state.equipments || []).length + 1).padStart(3, '0')}`;
  document.getElementById('eq-name').value = eq ? eq.name : '';
  document.getElementById('eq-category').value = eq ? (eq.category || 'Câmera') : 'Câmera';
  document.getElementById('eq-status').value = eq ? (eq.status || 'available') : 'available';
  document.getElementById('eq-notes').value = eq ? (eq.notes || '') : '';
  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

function closeEquipmentModal() {
  document.getElementById('modal-equipment')?.classList.add('hidden');
}

function handleSaveEquipment(e) {
  e.preventDefault();
  if (!Array.isArray(state.equipments)) state.equipments = [];
  const id = document.getElementById('eq-id').value;
  const code = document.getElementById('eq-code').value.trim().toUpperCase();
  const name = document.getElementById('eq-name').value.trim();
  const category = document.getElementById('eq-category').value || 'Câmera';
  const status = document.getElementById('eq-status').value || 'available';
  const notes = document.getElementById('eq-notes').value.trim();
  if (!name) return;

  if (id) {
    const existing = state.equipments.find(x => x.id === id);
    if (existing) {
      Object.assign(existing, { code, name, category, status, notes });
      if (status === 'available') {
        existing.checkedOutBy = '';
        existing.checkedOutAt = '';
        existing.scheduleId = '';
      }
    }
    showToast(`Equipamento "${name}" atualizado!`, 'emerald');
  } else {
    state.equipments.push({
      id: 'eq_' + Date.now(),
      code,
      name,
      category,
      status,
      notes,
      checkedOutBy: '',
      checkedOutAt: '',
      scheduleId: '',
      history: []
    });
    showToast(`Equipamento "${name}" cadastrado!`, 'emerald');
  }

  saveData();
  closeEquipmentModal();
  renderApp();
}

function openEquipmentCheckoutModal(eqId) {
  const modal = document.getElementById('modal-equipment-checkout');
  if (!modal) return;
  const eq = (state.equipments || []).find(e => e.id === eqId);
  if (!eq) return;

  document.getElementById('eq-checkout-id').value = eq.id;
  document.getElementById('eq-checkout-name').textContent = `${eq.code ? `[${eq.code}] ` : ''}${eq.name}`;

  const memSel = document.getElementById('eq-checkout-member');
  if (memSel) {
    const sorted = sortItemsByCriteria(state.members, 'name_asc', m => m.name);
    memSel.innerHTML = sorted.map(m => `<option value="${m.id}">${escapeHTML(m.name)}</option>`).join('');
  }

  const schedSel = document.getElementById('eq-checkout-schedule');
  if (schedSel) {
    schedSel.innerHTML = `<option value="">-- Uso Geral / Sem culto específico --</option>` +
      (state.schedules || []).map(s => `<option value="${s.id}">${formatDateBR(s.date).short} — ${escapeHTML(s.title)}</option>`).join('');
  }

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

function closeEquipmentCheckoutModal() {
  document.getElementById('modal-equipment-checkout')?.classList.add('hidden');
}

function handleConfirmEquipmentCheckout(e) {
  e.preventDefault();
  const eqId = document.getElementById('eq-checkout-id').value;
  const memberId = document.getElementById('eq-checkout-member').value;
  const scheduleId = document.getElementById('eq-checkout-schedule').value;
  const eq = (state.equipments || []).find(x => x.id === eqId);
  const member = getMemberById(memberId);
  if (!eq || !member) return;

  const nowStr = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  eq.status = 'in_use';
  eq.checkedOutBy = member.id;
  eq.checkedOutAt = nowStr;
  eq.scheduleId = scheduleId || '';
  if (!Array.isArray(eq.history)) eq.history = [];
  eq.history.unshift({ action: 'Retirado', by: member.name, at: nowStr });
  eq.history = eq.history.slice(0, 15);

  saveData();
  closeEquipmentCheckoutModal();
  renderApp();
  showToast(`Cautela registrada: ${eq.name} com ${member.name}!`, 'amber');
}

function returnEquipment(eqId) {
  const eq = (state.equipments || []).find(x => x.id === eqId);
  if (!eq) return;
  const holder = eq.checkedOutBy ? getMemberById(eq.checkedOutBy)?.name : 'Voluntário';
  const nowStr = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  eq.status = 'available';
  eq.checkedOutBy = '';
  eq.checkedOutAt = '';
  eq.scheduleId = '';
  if (!Array.isArray(eq.history)) eq.history = [];
  eq.history.unshift({ action: 'Devolvido', by: holder || 'Equipe', at: nowStr });
  eq.history = eq.history.slice(0, 15);
  saveData();
  renderApp();
  showToast(`"${eq.name}" devolvido e disponível no almoxarifado!`, 'emerald');
}

function deleteEquipment(eqId) {
  const eq = (state.equipments || []).find(x => x.id === eqId);
  if (!eq || !confirm(`Excluir "${eq.name}" do patrimônio?`)) return;
  state.equipments = (state.equipments || []).filter(x => x.id !== eqId);
  saveData();
  renderApp();
  showToast('Equipamento removido.', 'amber');
}

function setEquipmentSearch(val) {
  state.equipmentSearch = val || '';
  renderApp();
  const inp = document.getElementById('equipment-search-input');
  if (inp) {
    inp.focus();
    try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (_) {}
  }
}

function renderEquipmentsTab() {
  const loggedUser = getLoggedInUser();
  const effectiveUser = getEffectiveUser();
  const canManage = isPrivilegedUser(loggedUser) || isPrivilegedUser(effectiveUser);
  const cfg = getSystemConfig();
  const list = Array.isArray(state.equipments) ? state.equipments : [];
  const q = (state.equipmentSearch || '').trim().toLowerCase();
  const stFilter = state.equipmentStatusFilter || 'all';

  const availCount = list.filter(e => e.status === 'available').length;
  const inUseCount = list.filter(e => e.status === 'in_use').length;
  const maintCount = list.filter(e => e.status === 'maintenance').length;

  const filtered = list.filter(e => {
    if (stFilter !== 'all' && e.status !== stFilter) return false;
    if (!q) return true;
    const holder = e.checkedOutBy ? getMemberById(e.checkedOutBy)?.name : '';
    return (
      (e.name || '').toLowerCase().includes(q) ||
      (e.code || '').toLowerCase().includes(q) ||
      (e.category || '').toLowerCase().includes(q) ||
      (e.notes || '').toLowerCase().includes(q) ||
      (holder || '').toLowerCase().includes(q)
    );
  });

  const statusMeta = {
    available: { label: '✓ Disponível', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35' },
    in_use: { label: '📡 Em Campo', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/40' },
    maintenance: { label: '🔧 Manutenção', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/35' }
  };

  return `
    <div class="space-y-4 animate-view">
      <!-- Breadcrumb + Header -->
      <div class="space-y-1.5">
        <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <span>${escapeHTML(cfg.appName)}</span>
          <i data-lucide="chevron-right" class="w-3 h-3"></i>
          <span class="text-slate-300">Equipamentos &amp; Cautela</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="text-xl sm:text-2xl font-display font-extrabold text-white flex items-center gap-2.5">
              <i data-lucide="package" class="w-6 h-6 text-amber-400"></i>
              <span>Equipamentos &amp; Cautela de Patrimônio</span>
            </h1>
            <p class="text-xs text-slate-400 mt-0.5">
              Controle quem retirou e devolveu câmeras, lentes, gimbals, rádios intercom, cartões SD e crachás
            </p>
          </div>
          ${canManage ? `
            <button
              type="button"
              onclick="openEquipmentModal()"
              class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-sm transition shrink-0">
              <i data-lucide="plus" class="w-4 h-4"></i>
              <span>Novo Equipamento</span>
            </button>
          ` : ''}
        </div>
      </div>

      <!-- 4 KPI Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        ${[
          { k: 'all', label: 'Patrimônio Total', val: list.length, icon: 'package', tone: 'bg-blue-500/15 border-blue-500/25 text-blue-400' },
          { k: 'available', label: 'Disponíveis', val: availCount, icon: 'check-circle-2', tone: 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400' },
          { k: 'in_use', label: 'Em Campo (Cautela)', val: inUseCount, icon: 'radio', tone: 'bg-amber-500/15 border-amber-500/25 text-amber-400' },
          { k: 'maintenance', label: 'Manutenção', val: maintCount, icon: 'wrench', tone: 'bg-rose-500/15 border-rose-500/25 text-rose-400' }
        ].map(kpi => `
          <button
            type="button"
            onclick="state.equipmentStatusFilter = '${kpi.k}'; renderApp();"
            class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
              stFilter === kpi.k
                ? 'bg-slate-900/95 border-amber-500 ring-1 ring-amber-500/40 shadow'
                : 'bg-slate-900/65 border-slate-800/90 hover:border-slate-700'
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

      <!-- Busca e Filtro -->
      <div class="glass-panel rounded-2xl p-4 border border-slate-800/90 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
        <div class="md:col-span-8 relative">
          <i data-lucide="search" class="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"></i>
          <input
            id="equipment-search-input"
            type="text"
            value="${escapeHTML(state.equipmentSearch || '')}"
            oninput="setEquipmentSearch(this.value)"
            placeholder="Buscar por código PAT, equipamento, categoria ou responsável..."
            class="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500/60 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none" />
        </div>
        <div class="md:col-span-4">
          <select
            onchange="state.equipmentStatusFilter = this.value; renderApp();"
            class="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none">
            <option value="all" ${stFilter === 'all' ? 'selected' : ''}>Todos os Status (${list.length})</option>
            <option value="available" ${stFilter === 'available' ? 'selected' : ''}>✓ Disponíveis (${availCount})</option>
            <option value="in_use" ${stFilter === 'in_use' ? 'selected' : ''}>📡 Em Campo (${inUseCount})</option>
            <option value="maintenance" ${stFilter === 'maintenance' ? 'selected' : ''}>🔧 Manutenção (${maintCount})</option>
          </select>
        </div>
      </div>

      <!-- Grade de Equipamentos -->
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        ${filtered.map(eq => {
          const st = statusMeta[eq.status] || statusMeta.available;
          const holder = eq.checkedOutBy ? getMemberById(eq.checkedOutBy) : null;
          const sched = eq.scheduleId ? state.schedules.find(s => s.id === eq.scheduleId) : null;
          const lastHist = (eq.history || [])[0];

          return `
            <div class="rounded-2xl p-4 bg-slate-900/75 border border-slate-800/90 hover:border-slate-700 transition flex flex-col justify-between gap-3">
              <div class="space-y-2">
                <div class="flex items-start justify-between gap-2">
                  <div class="flex items-center gap-1.5">
                    <span class="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-950 text-cyan-300 border border-slate-800">${escapeHTML(eq.code || 'PAT')}</span>
                    <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-300">${escapeHTML(eq.category || 'Mídia')}</span>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${st.cls}">${st.label}</span>
                </div>

                <h3 class="text-sm font-display font-extrabold text-white">${escapeHTML(eq.name)}</h3>
                ${eq.notes ? `<p class="text-[11px] text-slate-400">${escapeHTML(eq.notes)}</p>` : ''}

                ${eq.status === 'in_use' && holder ? `
                  <div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] space-y-0.5">
                    <div class="text-amber-300 font-bold">👤 Com: ${escapeHTML(holder.name)}</div>
                    <div class="text-slate-300 text-[10px]">⏰ Retirado em ${escapeHTML(eq.checkedOutAt || 'hoje')}${sched ? ` • ${escapeHTML(sched.title)}` : ''}</div>
                  </div>
                ` : lastHist ? `
                  <div class="text-[10px] text-slate-500">Último registro: ${escapeHTML(lastHist.action)} por ${escapeHTML(lastHist.by)} (${escapeHTML(lastHist.at)})</div>
                ` : ''}
              </div>

              ${canManage ? `
                <div class="flex items-center gap-1.5 pt-2.5 border-t border-slate-800/80">
                  ${eq.status === 'in_use' ? `
                    <button
                      type="button"
                      onclick="returnEquipment('${eq.id}')"
                      class="no-btn-scale flex-1 py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs transition">
                      ✓ Registrar Devolução
                    </button>
                  ` : eq.status === 'available' ? `
                    <button
                      type="button"
                      onclick="openEquipmentCheckoutModal('${eq.id}')"
                      class="no-btn-scale flex-1 py-1.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition">
                      📤 Retirar p/ Culto
                    </button>
                  ` : `
                    <button
                      type="button"
                      onclick="returnEquipment('${eq.id}')"
                      class="no-btn-scale flex-1 py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-bold text-xs transition">
                      ✓ Liberar da Manutenção
                    </button>
                  `}
                  <button
                    type="button"
                    onclick="openEquipmentModal('${eq.id}')"
                    title="Editar equipamento"
                    class="no-btn-scale p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition">
                    <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                  </button>
                  <button
                    type="button"
                    onclick="deleteEquipment('${eq.id}')"
                    title="Excluir equipamento"
                    class="no-btn-scale p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 transition">
                    <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                  </button>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

// ============================================================================
// 3. BLOQUEIO DE CHOQUE DE HORÁRIO + INDISPONIBILIDADE NO CALENDÁRIO
// ============================================================================

function getMemberSchedulingConflict(memberId, targetSched) {
  if (!memberId || !targetSched) return null;
  const member = getMemberById(memberId);
  if (!member) return null;

  const targetDate = String(targetSched.date || '').trim();
  if (targetDate && Array.isArray(member.blockedDates) && member.blockedDates.includes(targetDate)) {
    return { type: 'unavailable', label: 'Indisponível nesta data' };
  }

  // Checar choque de horário: escalado em outro culto na mesma data
  const otherSched = (state.schedules || []).find(s =>
    s.id !== targetSched.id &&
    !s.archived &&
    s.date === targetDate &&
    (s.assignments || []).some(a => a.memberId === memberId)
  );
  if (otherSched) {
    return { type: 'clash', label: `Choque: já escalado em "${otherSched.title}"` };
  }
  return null;
}

function addMemberBlockedDate(memberId) {
  const inp = document.getElementById('member-block-date-input');
  const dateVal = inp ? inp.value : '';
  if (!dateVal) {
    showToast('Escolha uma data no calendário primeiro.', 'amber');
    return;
  }
  const member = getMemberById(memberId);
  if (!member) return;
  if (!Array.isArray(member.blockedDates)) member.blockedDates = [];
  if (!member.blockedDates.includes(dateVal)) {
    member.blockedDates.push(dateVal);
    member.blockedDates.sort();
    saveData();
    renderApp();
    showToast(`Data ${dateVal.split('-').reverse().join('/')} marcada como indisponível!`, 'emerald');
  } else {
    showToast('Esta data já está marcada como indisponível.', 'amber');
  }
}

function removeMemberBlockedDate(memberId, dateVal) {
  const member = getMemberById(memberId);
  if (!member || !Array.isArray(member.blockedDates)) return;
  member.blockedDates = member.blockedDates.filter(d => d !== dateVal);
  saveData();
  renderApp();
  showToast('Data liberada novamente para escalas!', 'cyan');
}

function renderMemberBlockedDatesCard(member) {
  if (!member) return '';
  const dates = Array.isArray(member.blockedDates) ? [...member.blockedDates].sort() : [];
  return `
    <div class="glass-panel rounded-3xl p-5 border border-amber-500/30 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <div>
          <h3 class="text-sm font-display font-extrabold text-white flex items-center gap-2">
            <i data-lucide="calendar-off" class="w-4 h-4 text-amber-400"></i>
            <span>Minhas Datas de Indisponibilidade</span>
          </h3>
          <p class="text-[11px] text-slate-400 mt-0.5">
            Informe os dias em que você não poderá servir — o sistema avisa a liderança automaticamente ao montar a escala.
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <input
          id="member-block-date-input"
          type="date"
          min="${getTodayIsoLocal()}"
          class="bg-slate-950/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400" />
        <button
          type="button"
          onclick="addMemberBlockedDate('${member.id}')"
          class="no-btn-scale px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition">
          + Bloquear Data
        </button>
      </div>

      <div class="flex flex-wrap gap-1.5">
        ${dates.length > 0 ? dates.map(d => `
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-500/15 text-rose-200 border border-rose-500/35 text-xs font-bold">
            <span>🚫 ${d.split('-').reverse().join('/')}</span>
            <button type="button" onclick="removeMemberBlockedDate('${member.id}', '${d}')" title="Remover indisponibilidade" class="hover:text-white">✕</button>
          </span>
        `).join('') : `<span class="text-xs text-slate-500 italic">Nenhuma data bloqueada — disponível para todos os cultos.</span>`}
      </div>
    </div>
  `;
}

// ============================================================================
// 2, 5, 6. PAINEL OPERACIONAL DO CULTO (STANDBY + AVISOS OFICIAIS + TURNOS)
// ============================================================================

function addStandbyMember(schedId) {
  const sched = state.schedules.find(s => s.id === schedId);
  if (!sched) return;
  const memId = document.getElementById('standby-member-select')?.value;
  const roleId = document.getElementById('standby-role-select')?.value || '';
  if (!memId) return;
  if (!Array.isArray(sched.standby)) sched.standby = [];
  if (sched.standby.some(st => st.memberId === memId)) {
    showToast('Este voluntário já está na lista de reservas deste culto.', 'amber');
    return;
  }
  sched.standby.push({ id: 'stb_' + Date.now(), memberId: memId, roleId });
  saveData();
  renderApp();
  showToast('Voluntário adicionado à Equipe de Reserva (Standby)!', 'emerald');
}

function removeStandbyMember(schedId, standbyId) {
  const sched = state.schedules.find(s => s.id === schedId);
  if (!sched || !Array.isArray(sched.standby)) return;
  sched.standby = sched.standby.filter(st => st.id !== standbyId);
  saveData();
  renderApp();
}

function activateStandbyInOneClick(schedId, standbyId) {
  const sched = state.schedules.find(s => s.id === schedId);
  if (!sched || !Array.isArray(sched.standby)) return;
  const stb = sched.standby.find(x => x.id === standbyId);
  if (!stb) return;
  const member = getMemberById(stb.memberId);
  if (!member) return;

  // Tenta substituir automaticamente uma vaga com pedido de troca, ou uma vaga vazia da função sugerida
  const swapTarget = (sched.assignments || []).find(a => a.status === 'swap_requested' && (!stb.roleId || a.roleId === stb.roleId))
    || (sched.assignments || []).find(a => a.status === 'swap_requested');

  let roleName = 'Mídia';
  if (swapTarget) {
    swapTarget.memberId = member.id;
    swapTarget.status = 'confirmed';
    swapTarget.swapNote = '';
    roleName = getRoleById(swapTarget.roleId).shortName;
  } else {
    const roleId = stb.roleId || (member.skills && member.skills[0]) || state.roles[0]?.id || 'extra_apoio';
    if (!Array.isArray(sched.assignments)) sched.assignments = [];
    sched.assignments.push({
      roleId,
      memberId: member.id,
      status: 'confirmed'
    });
    roleName = getRoleById(roleId).shortName;
  }

  sched.standby = sched.standby.filter(x => x.id !== standbyId);
  saveData();
  renderApp();
  showToast(`⚡ ${member.name} acionado da Reserva para "${roleName}"!`, 'emerald');

  // Abre convocação imediata no WhatsApp
  const phone = String(member.phone || '').replace(/\D/g, '');
  const msg = encodeURIComponent(
    `⚡ *CONVOCAÇÃO DE RESERVA — ${getSystemConfig().appName}*\n\n` +
    `Graça e Paz, *${member.nickname || member.name.split(' ')[0]}*! 🙏\n` +
    `Você foi acionado(a) da Equipe de Reserva para atuar em *${roleName}* no culto *${sched.title}* (${formatDateBR(sched.date).full} às ${sched.startTime || '19:30'}).\n\n` +
    `Call Time: ${sched.callTime || '18:45'} • Contamos com você! 🔥`
  );
  const fullPhone = phone ? (phone.startsWith('55') ? phone : `55${phone}`) : '';
  window.open(`https://wa.me/${fullPhone}?text=${msg}`, '_blank');
}

function addScheduleNotice(schedId) {
  const sched = state.schedules.find(s => s.id === schedId);
  const inp = document.getElementById('schedule-notice-input');
  const text = (inp?.value || '').trim();
  if (!sched || !text) return;
  const logged = getLoggedInUser();
  if (!Array.isArray(sched.notices)) sched.notices = [];
  sched.notices.unshift({
    id: 'ntc_' + Date.now(),
    text,
    author: logged ? logged.name : 'Liderança',
    pinned: true,
    at: new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
  });
  saveData();
  renderApp();
  showToast('Aviso oficial publicado no mural do culto!', 'emerald');
}

function deleteScheduleNotice(schedId, noticeId) {
  const sched = state.schedules.find(s => s.id === schedId);
  if (!sched || !Array.isArray(sched.notices)) return;
  sched.notices = sched.notices.filter(n => n.id !== noticeId);
  saveData();
  renderApp();
}

function shareNoticeWhatsApp(schedId, noticeId) {
  const sched = state.schedules.find(s => s.id === schedId);
  const notice = (sched?.notices || []).find(n => n.id === noticeId);
  if (!sched || !notice) return;
  const msg = encodeURIComponent(
    `📢 *AVISO OFICIAL — ${sched.title}*\n` +
    `📅 ${formatDateBR(sched.date).full}\n\n` +
    `${notice.text}\n\n` +
    `— _${notice.author} (${getSystemConfig().appName})_`
  );
  window.open(`https://wa.me/?text=${msg}`, '_blank');
}

function ensureOperationBlocks(sched) {
  if (!sched.operationBlocks || typeof sched.operationBlocks !== 'object') {
    sched.operationBlocks = {
      montagem: { time: '17:30 - 18:45', memberIds: [] },
      culto: { time: `${sched.startTime || '19:30'} - 21:30`, memberIds: [] },
      desmontagem: { time: '21:30 - 22:15', memberIds: [] }
    };
  }
  return sched.operationBlocks;
}

function updateOperationBlockTime(schedId, blockKey, val) {
  const sched = state.schedules.find(s => s.id === schedId);
  if (!sched) return;
  const blocks = ensureOperationBlocks(sched);
  if (blocks[blockKey]) {
    blocks[blockKey].time = val;
    saveData();
  }
}

function addOperationBlockMember(schedId, blockKey) {
  const sched = state.schedules.find(s => s.id === schedId);
  const sel = document.getElementById(`op-block-sel-${blockKey}`);
  const memId = sel?.value;
  if (!sched || !memId) return;
  const blocks = ensureOperationBlocks(sched);
  if (!Array.isArray(blocks[blockKey].memberIds)) blocks[blockKey].memberIds = [];
  if (!blocks[blockKey].memberIds.includes(memId)) {
    blocks[blockKey].memberIds.push(memId);
    saveData();
    renderApp();
  }
}

function removeOperationBlockMember(schedId, blockKey, memId) {
  const sched = state.schedules.find(s => s.id === schedId);
  if (!sched) return;
  const blocks = ensureOperationBlocks(sched);
  blocks[blockKey].memberIds = (blocks[blockKey].memberIds || []).filter(id => id !== memId);
  saveData();
  renderApp();
}

function renderScheduleOperationsHub(sched, isDirector) {
  if (!sched) return '';
  const standbyList = Array.isArray(sched.standby) ? sched.standby : [];
  const notices = Array.isArray(sched.notices) ? sched.notices : [];
  const blocks = ensureOperationBlocks(sched);
  const sortedMembers = sortItemsByCriteria(state.members, 'name_asc', m => m.name);

  // Alerta automático de conflitos / indisponibilidade nesta escala
  const conflicts = [];
  (sched.assignments || []).forEach(a => {
    const conf = getMemberSchedulingConflict(a.memberId, sched);
    if (conf) {
      const m = getMemberById(a.memberId);
      const r = getRoleById(a.roleId);
      conflicts.push({ memberName: m?.name || 'Voluntário', roleName: r.shortName, label: conf.label });
    }
  });

  const blockDefs = [
    { key: 'montagem', label: '1. Montagem', icon: 'wrench', tone: 'border-amber-500/35 bg-amber-500/5 text-amber-300' },
    { key: 'culto', label: '2. Operação no Culto', icon: 'radio', tone: 'border-emerald-500/35 bg-emerald-500/5 text-emerald-300' },
    { key: 'desmontagem', label: '3. Desmontagem', icon: 'package-check', tone: 'border-cyan-500/35 bg-cyan-500/5 text-cyan-300' }
  ];

  return `
    <div class="space-y-4">
      ${conflicts.length > 0 ? `
        <div class="rounded-2xl p-4 bg-rose-500/15 border border-rose-500/45 space-y-1.5">
          <div class="text-xs font-extrabold text-rose-300 flex items-center gap-1.5">
            <i data-lucide="alert-triangle" class="w-4 h-4"></i>
            <span>Alerta de Conflito / Indisponibilidade nesta Escala (${conflicts.length})</span>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${conflicts.map(c => `
              <span class="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-rose-500/35 text-[11px] text-rose-200 font-semibold">
                ⚠️ <strong>${escapeHTML(c.memberName)}</strong> (${escapeHTML(c.roleName)}): ${escapeHTML(c.label)}
              </span>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- ITEM 2: EQUIPE DE RESERVA (STANDBY) + 1 CLIQUE -->
        <div class="glass-panel rounded-3xl p-4 sm:p-5 border border-amber-500/30 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-display font-extrabold text-white flex items-center gap-2">
                <i data-lucide="shield-plus" class="w-4 h-4 text-amber-400"></i>
                <span>Equipe de Reserva (Standby)</span>
              </h3>
              <p class="text-[11px] text-slate-400">Acione um reserva em 1 clique com convocação imediata no WhatsApp.</p>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">${standbyList.length} reservas</span>
          </div>

          ${isDirector ? `
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <select id="standby-member-select" class="sm:col-span-5 bg-slate-950/90 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white">
                ${sortedMembers.map(m => {
                  const c = getMemberSchedulingConflict(m.id, sched);
                  return `<option value="${m.id}">${escapeHTML(m.name)}${c ? ' ⚠️' : ''}</option>`;
                }).join('')}
              </select>
              <select id="standby-role-select" class="sm:col-span-4 bg-slate-950/90 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white">
                <option value="">Qualquer função</option>
                ${state.roles.map(r => `<option value="${r.id}">${escapeHTML(r.shortName)}</option>`).join('')}
              </select>
              <button type="button" onclick="addStandbyMember('${sched.id}')" class="no-btn-scale sm:col-span-3 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition">+ Reserva</button>
            </div>
          ` : ''}

          <div class="space-y-2">
            ${standbyList.length === 0 ? `
              <div class="text-xs text-slate-500 italic py-2">Nenhum reserva escalado para este culto ainda.</div>
            ` : standbyList.map(st => {
              const m = getMemberById(st.memberId);
              const r = st.roleId ? getRoleById(st.roleId) : null;
              if (!m) return '';
              return `
                <div class="p-2.5 rounded-xl bg-slate-900/85 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    ${renderMemberAvatar(m, 'w-8 h-8 rounded-full text-[11px]', false)}
                    <div class="min-w-0">
                      <div class="text-xs font-bold text-white truncate">${escapeHTML(m.name)}</div>
                      <div class="text-[10px] text-amber-300 truncate">${r ? `Função: ${escapeHTML(r.shortName)}` : 'Reserva Geral'}</div>
                    </div>
                  </div>
                  ${isDirector ? `
                    <div class="flex items-center gap-1.5">
                      <button
                        type="button"
                        onclick="activateStandbyInOneClick('${sched.id}', '${st.id}')"
                        class="no-btn-scale px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] flex items-center gap-1 transition">
                        <i data-lucide="zap" class="w-3 h-3"></i>
                        <span>Acionar (1 Clique)</span>
                      </button>
                      <button
                        type="button"
                        onclick="removeStandbyMember('${sched.id}', '${st.id}')"
                        class="no-btn-scale p-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition">
                        <i data-lucide="x" class="w-3.5 h-3.5"></i>
                      </button>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- ITEM 5: MURAL DE AVISOS OFICIAIS DO CULTO -->
        <div class="glass-panel rounded-3xl p-4 sm:p-5 border border-cyan-500/30 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-display font-extrabold text-white flex items-center gap-2">
                <i data-lucide="megaphone" class="w-4 h-4 text-cyan-400"></i>
                <span>Mural de Avisos Oficiais</span>
              </h3>
              <p class="text-[11px] text-slate-400">Comunicados fixados para toda a equipe escalada neste culto.</p>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">${notices.length} avisos</span>
          </div>

          ${isDirector ? `
            <div class="flex items-center gap-2">
              <input
                id="schedule-notice-input"
                type="text"
                placeholder="Ex: Passagem de som 18:30, todos de roupa preta + crachá..."
                class="flex-1 bg-slate-950/90 border border-slate-800 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none" />
              <button
                type="button"
                onclick="addScheduleNotice('${sched.id}')"
                class="no-btn-scale px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs transition shrink-0">
                Publicar
              </button>
            </div>
          ` : ''}

          <div class="space-y-2 max-h-56 overflow-y-auto">
            ${notices.length === 0 ? `
              <div class="text-xs text-slate-500 italic py-2">Nenhum aviso oficial publicado para este culto ainda.</div>
            ` : notices.map(n => `
              <div class="p-3 rounded-xl bg-slate-900/85 border border-cyan-500/25 space-y-1.5">
                <p class="text-xs text-slate-100 leading-relaxed">${escapeHTML(n.text)}</p>
                <div class="flex items-center justify-between gap-2 text-[10px] text-slate-400">
                  <span>📌 ${escapeHTML(n.author)} • ${escapeHTML(n.at)}</span>
                  <div class="flex items-center gap-1.5">
                    <button type="button" onclick="shareNoticeWhatsApp('${sched.id}', '${n.id}')" class="no-btn-scale text-emerald-400 hover:underline font-bold">WhatsApp</button>
                    ${isDirector ? `
                      <button type="button" onclick="deleteScheduleNotice('${sched.id}', '${n.id}')" class="no-btn-scale text-rose-400 hover:underline font-bold">Excluir</button>
                    ` : ''}
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- ITEM 6: DIVISÃO EM BLOCOS (MONTAGEM → CULTO → DESMONTAGEM) -->
      <div class="glass-panel rounded-3xl p-4 sm:p-5 border border-slate-800/90 space-y-3">
        <div>
          <h3 class="text-sm font-display font-extrabold text-white flex items-center gap-2">
            <i data-lucide="clock-3" class="w-4 h-4 text-emerald-400"></i>
            <span>Turnos da Operação: Montagem → Culto → Desmontagem</span>
          </h3>
          <p class="text-[11px] text-slate-400">Organize horários e equipes separadas para montagem, operação ao vivo e desmontagem.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          ${blockDefs.map(b => {
            const blk = blocks[b.key] || { time: '', memberIds: [] };
            return `
              <div class="rounded-2xl p-3.5 border ${b.tone} space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-display font-extrabold flex items-center gap-1.5">
                    <i data-lucide="${b.icon}" class="w-3.5 h-3.5"></i>
                    <span>${b.label}</span>
                  </span>
                  ${isDirector ? `
                    <input
                      type="text"
                      value="${escapeHTML(blk.time || '')}"
                      onchange="updateOperationBlockTime('${sched.id}', '${b.key}', this.value)"
                      placeholder="Horário"
                      class="w-28 bg-slate-950/90 border border-slate-800 rounded-lg px-2 py-0.5 text-[10px] font-mono text-white text-center" />
                  ` : `<span class="text-[10px] font-mono text-slate-300">${escapeHTML(blk.time || '')}</span>`}
                </div>

                <div class="flex flex-wrap gap-1.5 min-h-[28px]">
                  ${(blk.memberIds || []).length > 0 ? blk.memberIds.map(mid => {
                    const m = getMemberById(mid);
                    if (!m) return '';
                    return `
                      <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-950/90 border border-slate-800 text-[11px] text-slate-200 font-semibold">
                        <span>${escapeHTML(m.name.split(' ')[0])}</span>
                        ${isDirector ? `<button type="button" onclick="removeOperationBlockMember('${sched.id}', '${b.key}', '${mid}')" class="text-slate-500 hover:text-rose-400">✕</button>` : ''}
                      </span>
                    `;
                  }).join('') : `<span class="text-[11px] text-slate-500 italic">Sem equipe atribuída</span>`}
                </div>

                ${isDirector ? `
                  <div class="flex items-center gap-1.5 pt-1">
                    <select id="op-block-sel-${b.key}" class="flex-1 min-w-0 bg-slate-950/90 border border-slate-800 rounded-lg px-2 py-1 text-[11px] text-white">
                      ${sortedMembers.map(m => `<option value="${m.id}">${escapeHTML(m.name)}</option>`).join('')}
                    </select>
                    <button type="button" onclick="addOperationBlockMember('${sched.id}', '${b.key}')" class="no-btn-scale px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold">+</button>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

// ============================================================================
// COFRE MASTER DO DESENVOLVEDOR (SENHAS, PERMISSÕES, AUDITORIA & SAÚDE)
// ============================================================================

function setDevVaultSearch(val) {
  state.devVaultSearch = val || '';
  renderApp();
  const inp = document.getElementById('dev-vault-search');
  if (inp) {
    inp.focus();
    try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (_) {}
  }
}

function devChangeMemberPassword(memberId, presetPassword = null) {
  if (!isDeveloperUser(getLoggedInUser())) {
    showToast('Acesso restrito ao Desenvolvedor Fernando Santana.', 'rose');
    return;
  }
  const member = getMemberById(memberId);
  if (!member) return;
  const nextPwd = presetPassword !== null
    ? presetPassword
    : prompt(`Nova senha para ${member.name} (${member.email}):`, member.password === '__PROTECTED__' ? '' : (member.password || 'midia123'));
  if (!nextPwd || !String(nextPwd).trim()) return;
  member.password = String(nextPwd).trim();
  saveData();
  renderApp();
  showToast(`🔑 Senha de ${member.name} atualizada com sucesso!`, 'emerald');
}

function devChangeMemberRoleType(memberId, newRoleType) {
  if (!isDeveloperUser(getLoggedInUser())) {
    showToast('Acesso restrito ao Desenvolvedor Fernando Santana.', 'rose');
    return;
  }
  const member = getMemberById(memberId);
  if (!member) return;
  if (member.id === 'm1' && newRoleType !== 'developer') {
    showToast('A conta principal do Desenvolvedor não pode ser rebaixada.', 'amber');
    renderApp();
    return;
  }
  member.roleType = newRoleType;
  if (newRoleType === 'director' || newRoleType === 'leader' || newRoleType === 'developer') {
    member.canMarkAttendance = true;
  }
  saveData();
  renderApp();
  showToast(`Nível de ${member.name} alterado para ${getRoleTypeLabel(newRoleType)}!`, 'emerald');
}

function renderDevMasterVaultSection() {
  if (!isDeveloperUser(getLoggedInUser())) return '';

  const q = (state.devVaultSearch || '').trim().toLowerCase();
  const sorted = sortItemsByCriteria(state.members || [], 'name_asc', m => m.name);
  const filtered = q
    ? sorted.filter(m =>
        (m.name || '').toLowerCase().includes(q) ||
        (m.email || '').toLowerCase().includes(q) ||
        (m.congregation || '').toLowerCase().includes(q) ||
        (m.phone || '').includes(q)
      )
    : sorted;

  const audit = Array.isArray(state.cloudAuditLog) ? state.cloudAuditLog.slice(0, 10) : [];
  const base64Photos = (state.members || []).filter(m => String(m.photoUrl || '').startsWith('data:image/')).length;
  const blobPhotos = (state.members || []).filter(m => String(m.photoUrl || '').startsWith('/api/upload')).length;
  const approxKb = Math.round((JSON.stringify({ r: state.roles, m: state.members, s: state.schedules, c: state.contentMap }).length) / 1024);
  const cfg = getSystemConfig();
  const fontOptsHtml = (selected, includeInherit = false) => {
    const inheritOpt = includeInherit
      ? `<option value="inherit" ${(!selected || selected === 'inherit') ? 'selected' : ''}>Usar Fonte Global (${escapeHTML(cfg.fontGlobal || 'Roboto')})</option>`
      : '';
    return inheritOpt + (typeof AVAILABLE_SYSTEM_FONTS !== 'undefined' ? AVAILABLE_SYSTEM_FONTS : []).map(f =>
      `<option value="${f.key}" ${selected === f.key ? 'selected' : ''}>${escapeHTML(f.label)}</option>`
    ).join('');
  };

  return `
    <div class="space-y-5">
      <!-- TIPOGRAFIA & FONTES DO SISTEMA (GLOBAL + POR PARTE — EXCLUSIVO DEV) -->
      <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-indigo-500/35 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h2 class="text-base sm:text-lg font-display font-extrabold text-white flex items-center gap-2">
              <i data-lucide="type" class="w-5 h-5 text-indigo-400"></i>
              <span>Configuração de Fontes (Global &amp; Por Parte)</span>
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Altere a fonte de todo o sistema ou personalize separadamente Títulos, Textos, Botões e Menu Lateral.
            </p>
          </div>
          <button
            type="button"
            onclick="resetDevFontsToRoboto()"
            class="no-btn-scale px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition shrink-0">
            Restaurar Roboto
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-1">🌐 Todo o Sistema (Global)</label>
            <select onchange="updateDevFontSetting('fontGlobal', this.value)" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-semibold">
              ${fontOptsHtml(cfg.fontGlobal || 'Roboto', false)}
            </select>
          </div>
          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-300 mb-1">📰 Títulos &amp; Cabeçalhos</label>
            <select onchange="updateDevFontSetting('fontHeadings', this.value)" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
              ${fontOptsHtml(cfg.fontHeadings || 'inherit', true)}
            </select>
          </div>
          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-300 mb-1">📝 Textos &amp; Telas</label>
            <select onchange="updateDevFontSetting('fontBody', this.value)" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
              ${fontOptsHtml(cfg.fontBody || 'inherit', true)}
            </select>
          </div>
          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-300 mb-1">🔘 Botões</label>
            <select onchange="updateDevFontSetting('fontButtons', this.value)" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
              ${fontOptsHtml(cfg.fontButtons || 'inherit', true)}
            </select>
          </div>
          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-300 mb-1">🧭 Menu Lateral</label>
            <select onchange="updateDevFontSetting('fontSidebar', this.value)" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
              ${fontOptsHtml(cfg.fontSidebar || 'inherit', true)}
            </select>
          </div>
        </div>

        <div class="p-3.5 rounded-2xl bg-slate-950/75 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 class="text-sm font-display font-extrabold text-white">Prévia de Título — AD Mídia Hub</h4>
            <p class="text-xs text-slate-400">Exemplo de leitura de parágrafo, datas e descrições nas telas do sistema.</p>
          </div>
          <button type="button" class="no-btn-scale px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shrink-0">Prévia de Botão</button>
        </div>
      </div>
      <!-- COFRE MASTER DE ACESSOS & SENHAS (EXCLUSIVO DEV) -->
      <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-emerald-500/35 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h2 class="text-base sm:text-lg font-display font-extrabold text-white flex items-center gap-2">
              <i data-lucide="key-round" class="w-5 h-5 text-emerald-400"></i>
              <span>Cofre Master de Acessos &amp; Recuperação de Senhas (Exclusivo Dev)</span>
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Apenas você (Fernando Santana) visualiza todas as senhas, redefine acessos perdidos e altera permissões. Outros usuários recebem senhas mascaradas do servidor.
            </p>
          </div>
          <button
            type="button"
            onclick="openDevXpModal()"
            class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition shrink-0">
            <i data-lucide="sliders" class="w-3.5 h-3.5"></i>
            <span>Gerenciar XP (Dev)</span>
          </button>
        </div>

        <div class="relative">
          <i data-lucide="search" class="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"></i>
          <input
            id="dev-vault-search"
            type="text"
            value="${escapeHTML(state.devVaultSearch || '')}"
            oninput="setDevVaultSearch(this.value)"
            placeholder="Buscar voluntário por nome, Gmail, congregação ou telefone..."
            class="w-full bg-slate-950/90 border border-slate-800 focus:border-emerald-400 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none" />
        </div>

        <div class="max-h-[420px] overflow-y-auto space-y-2 pr-1">
          ${filtered.map(m => {
            const pwdDisplay = (!m.password || m.password === '__PROTECTED__') ? '•••••• (sincronize p/ destravar)' : m.password;
            return `
              <div class="p-3 rounded-2xl bg-slate-900/85 border border-slate-800 hover:border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <strong class="text-xs sm:text-sm text-white">${escapeHTML(m.name)}</strong>
                    <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-emerald-300 border border-slate-800">${escapeHTML(m.email || 'Sem Gmail')}</span>
                    <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">🔑 ${escapeHTML(pwdDisplay)}</span>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                  <select
                    onchange="devChangeMemberRoleType('${m.id}', this.value)"
                    class="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-200">
                    <option value="member" ${(m.roleType || 'member') === 'member' ? 'selected' : ''}>Voluntário</option>
                    <option value="leader" ${m.roleType === 'leader' ? 'selected' : ''}>Líder</option>
                    <option value="director" ${m.roleType === 'director' ? 'selected' : ''}>Diretor</option>
                    <option value="developer" ${m.roleType === 'developer' ? 'selected' : ''}>Desenvolvedor</option>
                  </select>
                  <button
                    type="button"
                    onclick="devChangeMemberPassword('${m.id}')"
                    class="no-btn-scale px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/35 text-[11px] font-bold transition">
                    Alterar Senha
                  </button>
                  <button
                    type="button"
                    onclick="devChangeMemberPassword('${m.id}', 'midia123')"
                    title="Redefinir senha para midia123"
                    class="no-btn-scale px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[10px] font-bold transition">
                    Reset
                  </button>
                  <button
                    type="button"
                    onclick="sendMemberAccessViaWhatsApp('${m.id}')"
                    title="Enviar login e senha no WhatsApp"
                    class="no-btn-scale px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition">
                    WhatsApp
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- SAÚDE DO SISTEMA & AUDITORIA DA NUVEM -->
      <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-cyan-500/30 space-y-4">
        <div class="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <h2 class="text-base font-display font-extrabold text-white flex items-center gap-2">
            <i data-lucide="activity" class="w-5 h-5 text-cyan-400"></i>
            <span>Diagnóstico Técnico &amp; Trilha de Auditoria da Nuvem</span>
          </h2>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
            Versão Nuvem: v${state.cloudVersion || 0}
          </span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
            <span class="text-[10px] uppercase font-bold text-slate-400 block">Tamanho Banco</span>
            <strong class="text-lg font-display text-white">~${approxKb} KB</strong>
          </div>
          <div class="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
            <span class="text-[10px] uppercase font-bold text-slate-400 block">Fotos no Blob</span>
            <strong class="text-lg font-display text-emerald-400">${blobPhotos}</strong>
          </div>
          <div class="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
            <span class="text-[10px] uppercase font-bold text-slate-400 block">Fotos Base64</span>
            <strong class="text-lg font-display text-amber-400">${base64Photos}</strong>
          </div>
          <div class="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
            <span class="text-[10px] uppercase font-bold text-slate-400 block">Sessão HMAC</span>
            <strong class="text-lg font-display ${getSessionToken() ? 'text-emerald-400' : 'text-amber-300'}">${getSessionToken() ? 'Ativa' : 'Local'}</strong>
          </div>
        </div>

        <div class="space-y-1.5">
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Últimas gravações no Vercel Blob</div>
          ${audit.length === 0 ? `
            <div class="text-xs text-slate-500 italic">Os próximos salvamentos na nuvem aparecerão registrados aqui automaticamente.</div>
          ` : `
            <div class="space-y-1.5 max-h-48 overflow-y-auto">
              ${audit.map(a => `
                <div class="px-3 py-2 rounded-xl bg-slate-950/75 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span class="font-mono font-bold text-cyan-300">v${a.version}</span>
                  <span class="text-slate-200 font-semibold flex-1 truncate">${escapeHTML(a.by || 'system')}</span>
                  <span class="text-slate-400">${a.membersCount ?? 0} vol • ${a.schedulesCount ?? 0} esc</span>
                  <span class="text-slate-500 font-mono text-[10px]">${a.at ? new Date(a.at).toLocaleString('pt-BR') : ''}</span>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

// ============================================================================
// FILA DE APROVAÇÃO DE NOVOS CADASTROS (DESENVOLVEDOR, DIRETOR OU LÍDER)
// ============================================================================

function canApproveRegistrations(user) {
  return isPrivilegedUser(user) || (typeof hasMemberPermission === 'function' && hasMemberPermission(user, 'approveRegistrations'));
}

function closeApproveRegistrationModal() {
  const el = document.getElementById('modal-approve-registration');
  if (el) el.remove();
}

function openApproveRegistrationModal(reqId) {
  const logged = getLoggedInUser();
  if (!canApproveRegistrations(logged)) {
    showToast('Apenas o Desenvolvedor, Diretor, Líder ou quem tem permissão podem aprovar novos cadastros.', 'rose');
    return;
  }
  const list = Array.isArray(state.pendingRegistrations) ? state.pendingRegistrations : [];
  const req = list.find(r => r.id === reqId);
  if (!req) return;

  closeApproveRegistrationModal();

  const reqSkills = new Set(Array.isArray(req.skills) ? req.skills : []);
  const canGrantLeadership = isDeveloperUser(logged) || logged?.roleType === 'director';
  const defs = Array.isArray(window.MEMBER_PERMISSION_DEFS) ? window.MEMBER_PERMISSION_DEFS : [];
  const opDefs = defs.filter(d => d.group === 'Operação');
  const screenDefs = defs.filter(d => d.group === 'Telas');

  const modal = document.createElement('div');
  modal.id = 'modal-approve-registration';
  modal.className = 'fixed inset-0 z-[95] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4';
  modal.innerHTML = `
    <div class="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-slate-900 border border-emerald-500/40 shadow-2xl p-5 sm:p-6 space-y-5">
      <div class="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
        <div class="min-w-0">
          <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/15 text-amber-300 border border-amber-500/35 mb-1.5">
            ⏳ Revisão &amp; Permissões Antes de Aprovar
          </div>
          <h3 class="text-lg font-display font-extrabold text-white truncate">${escapeHTML(req.name)}</h3>
          <p class="text-xs text-slate-400 truncate">
            ${escapeHTML(req.email)}${req.phone ? ` • 📱 ${escapeHTML(req.phone)}` : ''}
          </p>
        </div>
        <button type="button" onclick="closeApproveRegistrationModal()" class="no-btn-scale p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <!-- Cargo / Nível -->
      <div class="space-y-1.5">
        <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-300">Nível de Acesso Inicial</label>
        <select id="approve-reg-roletype" class="w-full bg-slate-950 border border-slate-700 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none">
          <option value="member" selected>Voluntário Padrão (Acesso Individual — sem Dashboard/Gestão)</option>
          ${canGrantLeadership ? `<option value="leader">Líder de Equipe (Acesso à Liderança)</option>` : ''}
        </select>
        <p class="text-[11px] text-slate-400">
          Por padrão, o novo voluntário entra com acesso individual (Meu Perfil, Escalas e Presença) e <strong>sem acesso ao Dashboard</strong>. Marque abaixo apenas as permissões extras que desejar liberar.
        </p>
      </div>

      <!-- Funções na Mídia -->
      <div class="space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-cyan-300">Funções na Mídia (pode ajustar antes de aprovar)</div>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto pr-1">
          ${(state.roles || []).map(role => `
            <label class="flex items-center gap-2 p-2 rounded-xl border border-slate-800 bg-slate-950/70 hover:border-cyan-500/40 cursor-pointer text-[11px]">
              <input type="checkbox" name="approve-reg-skill" value="${role.id}" ${reqSkills.has(role.id) ? 'checked' : ''} class="rounded border-slate-600 text-cyan-500 bg-slate-800">
              <span class="text-slate-200 font-medium truncate">${escapeHTML(role.shortName || role.name)}</span>
            </label>
          `).join('')}
        </div>
      </div>

      <!-- Permissões Operacionais -->
      <div class="space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Permissões Operacionais Extras (opcional)</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${opDefs.map(def => `
            <label class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-emerald-500/40 cursor-pointer">
              <input type="checkbox" name="approve-reg-perm" value="${def.key}" class="mt-0.5 rounded border-slate-600 text-emerald-500 bg-slate-800">
              <span class="min-w-0">
                <span class="block text-xs font-bold text-white">${escapeHTML(def.label)}</span>
                <span class="block text-[10px] text-slate-400 leading-snug">${escapeHTML(def.desc)}</span>
              </span>
            </label>
          `).join('')}
        </div>
      </div>

      <!-- Telas Extras Liberadas -->
      <div class="space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-amber-300">Telas Extras que Este Voluntário Poderá Ver (opcional)</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${screenDefs.map(def => `
            <label class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-amber-500/40 cursor-pointer">
              <input type="checkbox" name="approve-reg-perm" value="${def.key}" class="mt-0.5 rounded border-slate-600 text-amber-500 bg-slate-800">
              <span class="min-w-0">
                <span class="block text-xs font-bold text-white">${escapeHTML(def.label)}</span>
                <span class="block text-[10px] text-slate-400 leading-snug">${escapeHTML(def.desc)}</span>
              </span>
            </label>
          `).join('')}
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-800">
        <button
          type="button"
          onclick="closeApproveRegistrationModal()"
          class="no-btn-scale px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition">
          Cancelar
        </button>
        <button
          type="button"
          onclick="confirmApprovePendingRegistration('${req.id}')"
          class="no-btn-scale px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-lg transition flex items-center gap-1.5">
          <i data-lucide="shield-check" class="w-4 h-4"></i>
          <span>Salvar Permissões &amp; Aprovar Voluntário</span>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  if (window.lucide) window.lucide.createIcons();
}

function confirmApprovePendingRegistration(reqId) {
  const roleTypeEl = document.getElementById('approve-reg-roletype');
  const chosenRoleType = roleTypeEl ? roleTypeEl.value : 'member';
  const skillNodes = document.querySelectorAll('input[name="approve-reg-skill"]:checked');
  const chosenSkills = Array.from(skillNodes).map(n => n.value);
  const permNodes = document.querySelectorAll('input[name="approve-reg-perm"]:checked');
  const checkedPerms = new Set(Array.from(permNodes).map(n => n.value));

  const permsObj = {};
  (window.MEMBER_PERMISSION_DEFS || []).forEach(def => {
    permsObj[def.key] = checkedPerms.has(def.key);
  });

  closeApproveRegistrationModal();
  approvePendingRegistration(reqId, {
    roleType: chosenRoleType === 'leader' ? 'leader' : 'member',
    skills: chosenSkills,
    permissions: permsObj
  });
}

function approvePendingRegistration(reqId, customOpts = null) {
  const logged = getLoggedInUser();
  if (!canApproveRegistrations(logged)) {
    showToast('Apenas o Desenvolvedor, Diretor, Líder ou quem tem permissão podem aprovar novos cadastros.', 'rose');
    return;
  }
  const list = Array.isArray(state.pendingRegistrations) ? state.pendingRegistrations : [];
  const req = list.find(r => r.id === reqId);
  if (!req) return;

  const chosenRoleType = customOpts && customOpts.roleType === 'leader' ? 'leader' : 'member';
  const chosenSkills = customOpts && Array.isArray(customOpts.skills) && customOpts.skills.length > 0
    ? customOpts.skills
    : (Array.isArray(req.skills) && req.skills.length > 0 ? req.skills : (state.roles[0] ? [state.roles[0].id] : []));
  const chosenPerms = customOpts && customOpts.permissions && typeof customOpts.permissions === 'object'
    ? customOpts.permissions
    : {};
  const activePermsCount = Object.values(chosenPerms).filter(Boolean).length;

  const newId = 'm_' + Date.now();
  const slug = (req.name || 'USER').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'USER';
  const nextCardNum = `ADM-${String((state.members || []).length + 1).padStart(4, '0')}`;
  const newMember = {
    id: newId,
    name: req.name,
    nickname: (req.name || '').split(' ')[0],
    email: req.email,
    password: req.password || 'midia123',
    roleType: chosenRoleType,
    title: chosenRoleType === 'leader' ? 'Líder de Equipe' : 'Voluntário AD Mídia',
    congregation: req.congregation || 'Templo Sede',
    phone: req.phone || '',
    photoUrl: req.photoUrl || '',
    skills: chosenSkills,
    availability: 'Todos os cultos',
    avatarColor: AVATAR_GRADIENTS[(state.members || []).length % AVATAR_GRADIENTS.length],
    qrToken: `ADMIDIA-${newId.toUpperCase()}-${slug}`,
    memberCardNumber: nextCardNum,
    historyParticipations: 0,
    bonusXp: 0,
    starRating: 0,
    validatedBy: logged.name,
    attendanceLogs: [],
    blockedDates: [],
    roleEvaluations: [],
    permissions: chosenPerms,
    canMarkAttendance: Boolean(chosenPerms.markAttendance),
    active: true,
    createdAt: new Date().toISOString()
  };

  state.members.push(newMember);
  state.pendingRegistrations = list.filter(r => r.id !== reqId);
  saveData();
  renderApp();
  showToast(
    `✅ ${newMember.name} aprovado(a) com ${activePermsCount} permissão(ões) extra(s)!`,
    'emerald'
  );
}

function rejectPendingRegistration(reqId) {
  const logged = getLoggedInUser();
  if (!canApproveRegistrations(logged)) {
    showToast('Apenas o Desenvolvedor, Diretor, Líder ou quem tem permissão podem recusar solicitações.', 'rose');
    return;
  }
  const list = Array.isArray(state.pendingRegistrations) ? state.pendingRegistrations : [];
  const req = list.find(r => r.id === reqId);
  if (!req || !confirm(`Recusar e remover a solicitação de ${req.name}?`)) return;
  state.pendingRegistrations = list.filter(r => r.id !== reqId);
  saveData();
  renderApp();
  showToast(`Solicitação de ${req.name} recusada.`, 'amber');
}

function renderPendingRegistrationsPanel() {
  if (!canApproveRegistrations(getLoggedInUser())) return '';
  const list = Array.isArray(state.pendingRegistrations) ? state.pendingRegistrations : [];
  if (list.length === 0) return '';

  return `
    <div class="glass-panel rounded-3xl p-4 sm:p-5 border border-amber-500/45 bg-amber-500/5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center shrink-0">
            <i data-lucide="user-plus" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-display font-extrabold text-white">
              Solicitações de Cadastro na Lista de Espera (${list.length})
            </h3>
            <p class="text-[11px] text-amber-200/80">
              Novos voluntários aguardando aprovação de Diretor, Líder ou Desenvolvedor para entrar na equipe.
            </p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        ${list.map(req => `
          <div class="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between gap-2.5">
            <div class="space-y-1">
              <div class="flex items-center justify-between gap-2">
                <strong class="text-xs sm:text-sm text-white truncate">${escapeHTML(req.name)}</strong>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
                  Aguardando
                </span>
              </div>
              <div class="text-[11px] text-emerald-300 truncate">${escapeHTML(req.email)}</div>
              ${req.phone ? `<div class="text-[11px] text-slate-300">📱 ${escapeHTML(req.phone)}</div>` : ''}
              <div class="flex flex-wrap gap-1 pt-1">
                ${(req.skills || []).map(sid => `
                  <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-200 border border-slate-700">
                    ${escapeHTML(getRoleById(sid).shortName)}
                  </span>
                `).join('')}
              </div>
            </div>

            <div class="flex items-center gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onclick="openApproveRegistrationModal('${req.id}')"
                class="no-btn-scale flex-1 py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs transition flex items-center justify-center gap-1.5">
                <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
                <span>Permissões &amp; Aprovar</span>
              </button>
              <button
                type="button"
                onclick="rejectPendingRegistration('${req.id}')"
                class="no-btn-scale py-1.5 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 font-bold text-xs transition">
                ✕ Recusar
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ============================================================================
// TORRE DE CONTROLE AO VIVO (DASHBOARD — MODELO SKALACREW)
// ============================================================================

function renderControlTowerPanel() {
  const activeSchedules = (state.schedules || []).filter(s => !isScheduleInHistory(s));
  const focusSched = activeSchedules[0] || (state.schedules || [])[0] || null;
  const cfg = getSystemConfig();

  const assignedCount = focusSched ? (focusSched.assignments || []).length : 0;
  const targetCount = focusSched ? getScheduleTargetPositions(focusSched) : (state.roles || []).length;
  const standbyCount = focusSched ? (focusSched.standby || []).length : 0;

  const todayIso = getTodayIsoLocal();
  const presentToday = (state.members || []).filter(m =>
    (m.attendanceLogs || []).some(l => (l.date || '').startsWith(todayIso))
  );
  const presentPct = assignedCount > 0 ? Math.min(100, Math.round((presentToday.length / assignedCount) * 100)) : 0;

  const eqList = Array.isArray(state.equipments) ? state.equipments : [];
  const activeCautelas = eqList.filter(e => e.status === 'in_use');
  const availEqCount = eqList.filter(e => e.status === 'available').length;

  const studio = getContentStudio();
  const activeEvt = (studio.logisticsEvents || [])[0];
  const logCards = activeEvt ? (activeEvt.cards || []) : [];
  const logDone = logCards.filter(c => c.done).length;
  const logPct = logCards.length > 0 ? Math.round((logDone / logCards.length) * 100) : 0;

  // Ocupação por Setor / Categoria de Função
  const categories = [...new Set((state.roles || []).map(r => r.category).filter(Boolean))];
  const sectorRows = categories.map(cat => {
    const catRoles = (state.roles || []).filter(r => r.category === cat);
    const catRoleIds = new Set(catRoles.map(r => r.id));
    const filled = focusSched
      ? (focusSched.assignments || []).filter(a => catRoleIds.has(a.roleId) && a.memberId).length
      : 0;
    const total = catRoles.length || 1;
    const pct = Math.min(100, Math.round((filled / total) * 100));
    return { cat, filled, total, pct };
  });

  // Telemetria de Campo (QR Code + Cautelas + Confirmações)
  const telemetry = [];
  (state.members || []).forEach(m => {
    (m.attendanceLogs || []).slice(-3).forEach(l => {
      telemetry.push({
        member: m,
        name: m.name,
        detail: `Check-in QR Code • ${l.eventTitle || 'Culto'}`,
        time: l.time || (l.date ? l.date.slice(0, 10) : 'hoje'),
        sortKey: `${l.date || ''} ${l.time || ''}`,
        tone: 'text-emerald-400'
      });
    });
  });
  eqList.forEach(eq => {
    (eq.history || []).slice(0, 3).forEach(h => {
      telemetry.push({
        member: (state.members || []).find(m => m.name === h.by) || null,
        name: h.by || 'Equipe',
        detail: `${h.action === 'Retirado' ? 'Cautela vinculada' : 'Cautela devolvida'} • ${eq.name}`,
        time: h.at || '',
        sortKey: h.at || '',
        tone: h.action === 'Retirado' ? 'text-amber-300' : 'text-cyan-300'
      });
    });
  });
  if (focusSched) {
    (focusSched.assignments || []).filter(a => a.status === 'confirmed').slice(0, 4).forEach(a => {
      const m = getMemberById(a.memberId);
      const r = getRoleById(a.roleId);
      if (m) {
        telemetry.push({
          member: m,
          name: m.name,
          detail: `Escala confirmada • ${r.shortName}`,
          time: focusSched.startTime || 'Confirmado',
          sortKey: focusSched.date || '',
          tone: 'text-purple-300'
        });
      }
    });
  }
  const feedItems = telemetry.slice(0, 5);

  return `
    <div class="rounded-3xl p-4 sm:p-5 bg-[#090f1d] border border-slate-800/90 shadow-lg space-y-4">
      <!-- Cabeçalho Torre de Controle -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pb-3 border-b border-slate-800/80">
        <div>
          <div class="flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider">
            <span class="text-emerald-400">OPERAÇÃO ATIVA • ${escapeHTML(cfg.churchName || 'ASSEMBLEIA DE DEUS')}</span>
            <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">● EM CAMPO</span>
          </div>
          <h2 class="text-base sm:text-lg font-display font-extrabold text-white mt-1">
            Torre de Controle — ${focusSched ? escapeHTML(focusSched.title) : 'Efetivo, Presenças QR & Cautelas'}
          </h2>
        </div>

        ${focusSched ? `
          <div class="flex items-center gap-2 shrink-0">
            <span class="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] font-bold">
              ● ${formatDateBR(focusSched.date).short} • ${escapeHTML(focusSched.startTime || '19:30')}
            </span>
          </div>
        ` : ''}
      </div>

      <!-- 4 KPIs Ao Vivo (Estilo SkalaCrew) -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button type="button" onclick="setActiveTab('schedules')" class="no-btn-scale no-btn-upper text-left rounded-2xl p-3.5 bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition">
          <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Voluntários Escalados</span>
          <div class="text-2xl font-display font-extrabold text-white mt-1 leading-none">${assignedCount} / ${targetCount}</div>
          <span class="block text-[11px] text-emerald-400 font-semibold mt-1.5">+${standbyCount} em Reserva (Standby)</span>
        </button>

        <button type="button" onclick="setActiveTab('attendance')" class="no-btn-scale no-btn-upper text-left rounded-2xl p-3.5 bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition">
          <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Em Posto (QR Code)</span>
          <div class="flex items-baseline gap-1.5 mt-1">
            <span class="text-2xl font-display font-extrabold text-emerald-400 leading-none">${presentToday.length}</span>
            <span class="text-xs font-bold text-emerald-300/80">(${presentPct}%)</span>
          </div>
          <span class="block text-[11px] text-slate-400 mt-1.5">Presenças registradas hoje</span>
        </button>

        <button type="button" onclick="setActiveTab('equipments')" class="no-btn-scale no-btn-upper text-left rounded-2xl p-3.5 bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 transition">
          <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Cautelas em Campo</span>
          <div class="flex items-baseline gap-1.5 mt-1">
            <span class="text-2xl font-display font-extrabold text-amber-400 leading-none">${activeCautelas.length}</span>
            <span class="text-xs font-bold text-slate-300">ativos</span>
          </div>
          <span class="block text-[11px] text-cyan-400 mt-1.5">${availEqCount} disponíveis no patrimônio</span>
        </button>

        <button type="button" onclick="setActiveTab('content_studio')" class="no-btn-scale no-btn-upper text-left rounded-2xl p-3.5 bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-purple-500/40 transition">
          <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Conteúdo &amp; Logística</span>
          <div class="flex items-baseline gap-1.5 mt-1">
            <span class="text-2xl font-display font-extrabold text-emerald-300 leading-none">${logDone} / ${logCards.length}</span>
          </div>
          <span class="block text-[11px] text-purple-300 mt-1.5">${logPct}% das entregas concluídas</span>
        </button>
      </div>

      <!-- Painel Inferior: Ocupação por Setor + Telemetria de Campo em Tempo Real -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        <!-- Esquerda: Ocupação por Setor (Barras Verdes Neon) -->
        <div class="lg:col-span-6 rounded-2xl p-4 bg-slate-900/70 border border-slate-800 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-200">Ocupação por Setor &amp; Categoria</span>
            <span class="text-[10px] font-bold uppercase text-emerald-400">${sectorRows.length} setores monitorados</span>
          </div>

          <div class="space-y-3">
            ${sectorRows.map(s => `
              <div class="space-y-1">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-slate-200 truncate">${escapeHTML(s.cat)}</span>
                  <span class="font-mono text-[11px] font-bold ${s.pct >= 80 ? 'text-emerald-400' : 'text-amber-300'} shrink-0 ml-2">${s.filled} / ${s.total} (${s.pct}%)</span>
                </div>
                <div class="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800/80">
                  <div class="h-full rounded-full transition-all duration-500 ${s.pct >= 80 ? 'bg-gradient-to-r from-emerald-500 to-teal-300' : 'bg-gradient-to-r from-amber-500 to-emerald-400'}" style="width: ${s.pct}%"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Direita: Telemetria de Campo (QR Code + Cautelas) -->
        <div class="lg:col-span-6 rounded-2xl p-4 bg-slate-900/70 border border-slate-800 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-200">Telemetria de Campo (QR Code + Cautelas)</span>
            <span class="text-[10px] font-bold uppercase text-cyan-400">● Tempo Real</span>
          </div>

          <div class="space-y-2">
            ${feedItems.length === 0 ? `
              <div class="text-xs text-slate-500 italic py-4 text-center">Os registros de QR Code, cautelas de equipamentos e confirmações aparecerão aqui ao vivo.</div>
            ` : feedItems.map(ev => `
              <div class="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-slate-950/75 border border-slate-800/80">
                <div class="flex items-center gap-2.5 min-w-0">
                  ${ev.member ? renderMemberAvatar(ev.member, 'w-8 h-8 rounded-full text-[10px]', false) : `<div class="w-8 h-8 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-[10px] font-bold shrink-0">EQ</div>`}
                  <div class="min-w-0">
                    <div class="text-xs font-bold text-white truncate">${escapeHTML(ev.name)}</div>
                    <div class="text-[11px] text-slate-400 truncate">${escapeHTML(ev.detail)}</div>
                  </div>
                </div>
                <span class="font-mono text-[10px] font-bold shrink-0 ${ev.tone}">${escapeHTML(ev.time)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============================================================================
// CREDENCIAL DIGITAL QR CODE (ESTILO MOBILE SKALACREW — MEU PERFIL)
// ============================================================================

function renderSkalaMobileQrCard(member) {
  if (!member) return '';
  const activeCautelas = (state.equipments || []).filter(e => e.status === 'in_use' && e.checkedOutBy === member.id);
  const qrUrl = getQrCodeImageUrl(member.qrToken || `ADMIDIA-${member.id}`, 220);

  return `
    <div class="rounded-3xl p-5 bg-[#090f1d] border border-emerald-500/35 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-5">
      <div class="space-y-2.5 text-center sm:text-left flex-1 min-w-0">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider">
          <span>●</span>
          <span>Credencial Digital Oficial • QR Code</span>
        </div>
        <h3 class="text-lg sm:text-xl font-display font-extrabold text-white truncate">${escapeHTML(member.name)}</h3>
        ${activeCautelas.length > 0 ? `
          <div class="inline-flex flex-wrap items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-cyan-200 text-xs font-bold">
            <i data-lucide="package" class="w-3.5 h-3.5 text-cyan-400"></i>
            <span>Em posse: ${activeCautelas.map(e => escapeHTML(e.name)).join(' + ')}</span>
          </div>
        ` : `
          <p class="text-xs text-slate-400">Apresente este QR Code na chegada ao culto para registrar sua presença (+150 XP) e liberar a lista da cantina.</p>
        `}
        <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
          <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 font-mono text-[11px] font-bold text-emerald-300">
            ${escapeHTML(member.qrToken || 'ADMIDIA-QR')}
          </span>
          <button
            type="button"
            onclick="openQrModal('${member.id}')"
            class="no-btn-scale px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition">
            Ampliar / Baixar QR
          </button>
        </div>
      </div>

      <div class="p-3 rounded-2xl bg-white shadow-xl border-4 border-emerald-500/40 shrink-0 cursor-pointer" onclick="openQrModal('${member.id}')" title="Clique para ampliar">
        <img src="${qrUrl}" alt="QR Code de ${escapeHTML(member.name)}" class="w-32 h-32 sm:w-36 sm:h-36 object-contain" />
      </div>
    </div>
  `;
}

// ============================================================================
// SISTEMA GRANULAR DE PERMISSÕES POR VOLUNTÁRIO (GESTÃO > PERMISSÕES)
// Acessível para Desenvolvedor, Diretor e Líder
// ============================================================================

window.MEMBER_PERMISSION_DEFS = [
  { key: 'markAttendance', group: 'Operação', label: 'Marcar Frequência (QR Code / Lista)', desc: 'Permite escanear QR Code e registrar presença de outros voluntários.', icon: 'qr-code' },
  { key: 'manageEquipments', group: 'Operação', label: 'Gerenciar Equipamentos (Cautela)', desc: 'Permite registrar retirada e devolução de câmeras, rádios e itens.', icon: 'package' },
  { key: 'manageContent', group: 'Operação', label: 'Editar Conteúdo & Storyboard', desc: 'Permite criar/editar pautas, Logística de Conteúdo, Organograma e Trello.', icon: 'clapperboard' },
  { key: 'manageSchedules', group: 'Operação', label: 'Editar Escalas & Cultos', desc: 'Permite ajustar escalas, reservas Standby, avisos e turnos.', icon: 'calendar-check-2' },
  { key: 'approveRegistrations', group: 'Operação', label: 'Aprovar Novos Cadastros', desc: 'Permite aprovar ou recusar voluntários na lista de espera.', icon: 'user-check' },
  { key: 'viewDashboard', group: 'Telas', label: 'Ver Visão Geral (Torre de Controle)', desc: 'Libera acesso ao Dashboard em tempo real e indicadores da equipe.', icon: 'layout-dashboard' },
  { key: 'viewMembers', group: 'Telas', label: 'Ver Tela de Voluntários', desc: 'Libera visualização da lista de voluntários e suas funções.', icon: 'users' },
  { key: 'viewReports', group: 'Telas', label: 'Ver Relatórios & Cantina', desc: 'Libera acesso aos relatórios gerenciais e lista da cantina.', icon: 'file-spreadsheet' },
  { key: 'viewEquipments', group: 'Telas', label: 'Ver Tela de Equipamentos', desc: 'Libera visualização do inventário de patrimônio e cautelas.', icon: 'package' },
  { key: 'viewContentStudio', group: 'Telas', label: 'Ver Tela de Conteúdo & Storyboard', desc: 'Libera acesso à aba de Conteúdo, Organograma e Storyboard.', icon: 'clapperboard' }
];

function hasMemberPermission(member, permKey) {
  if (!member) return false;
  // Desenvolvedor, Diretor e Líder têm todas as permissões operacionais e de telas
  if (member.roleType === 'developer' || member.roleType === 'director' || member.roleType === 'leader') {
    return true;
  }
  const perms = (member.permissions && typeof member.permissions === 'object') ? member.permissions : {};
  if (permKey === 'markAttendance') {
    return Boolean(member.canMarkAttendance || perms.markAttendance);
  }
  return Boolean(perms[permKey]);
}

function getMemberActivePermissionCount(member) {
  if (!member) return 0;
  if (member.roleType === 'developer' || member.roleType === 'director' || member.roleType === 'leader') {
    return window.MEMBER_PERMISSION_DEFS.length;
  }
  return window.MEMBER_PERMISSION_DEFS.filter(d => hasMemberPermission(member, d.key)).length;
}

function setPermissionsSearch(val) {
  state.permissionsSearch = val || '';
  renderApp();
  const inp = document.getElementById('perm-search-input');
  if (inp) {
    inp.focus();
    try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (_) {}
  }
}

function openMemberPermissionsModal(memberId) {
  const logged = getLoggedInUser();
  if (!isPrivilegedUser(logged)) {
    showToast('Apenas o Desenvolvedor, Diretor ou Líder podem editar permissões.', 'rose');
    return;
  }
  const member = getMemberById(memberId);
  const modal = document.getElementById('modal-member-permissions');
  if (!member || !modal) return;

  document.getElementById('perm-member-id').value = member.id;
  document.getElementById('perm-member-name').textContent = member.name;
  document.getElementById('perm-member-sub').textContent = `${getRoleTypeLabel(member.roleType)} • ${member.congregation || 'Templo Sede'} • Nota ${member.starRating || 0}/10`;

  const grid = document.getElementById('perm-checkboxes-container');
  const isPrivTarget = isPrivilegedUser(member);
  const groups = ['Operação', 'Telas'];

  if (grid) {
    grid.innerHTML = (isPrivTarget ? `
      <div class="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 font-semibold">
        ✓ ${escapeHTML(member.name)} possui cargo de <strong>${getRoleTypeLabel(member.roleType)}</strong> e já tem acesso completo a todas as permissões abaixo automaticamente.
      </div>
    ` : '') + groups.map(grp => `
      <div class="space-y-2">
        <div class="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 px-1">Permissões de ${grp}</div>
        <div class="space-y-1.5">
          ${window.MEMBER_PERMISSION_DEFS.filter(d => d.group === grp).map(def => {
            const checked = hasMemberPermission(member, def.key);
            return `
              <label class="flex items-start gap-3 p-2.5 rounded-xl bg-slate-900/90 border ${checked ? 'border-emerald-500/45 bg-emerald-500/5' : 'border-slate-800'} hover:border-slate-700 cursor-pointer transition">
                <input
                  type="checkbox"
                  name="member-perm-chk"
                  value="${def.key}"
                  ${checked ? 'checked' : ''}
                  ${isPrivTarget ? 'disabled' : ''}
                  class="mt-0.5 rounded border-slate-600 text-emerald-500 bg-slate-800" />
                <div class="min-w-0 flex-1">
                  <div class="text-xs font-bold text-white">${escapeHTML(def.label)}</div>
                  <div class="text-[11px] text-slate-400">${escapeHTML(def.desc)}</div>
                </div>
              </label>
            `;
          }).join('')}
        </div>
      </div>
    `).join('');
  }

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

function closeMemberPermissionsModal() {
  document.getElementById('modal-member-permissions')?.classList.add('hidden');
}

function handleSaveMemberPermissions(e) {
  e.preventDefault();
  const logged = getLoggedInUser();
  if (!isPrivilegedUser(logged)) {
    showToast('Acesso restrito à liderança.', 'rose');
    return;
  }
  const memberId = document.getElementById('perm-member-id')?.value;
  const member = getMemberById(memberId);
  if (!member) return;

  if (isPrivilegedUser(member)) {
    closeMemberPermissionsModal();
    return;
  }

  const checked = new Set(Array.from(document.querySelectorAll('input[name="member-perm-chk"]:checked')).map(n => n.value));
  const perms = {};
  window.MEMBER_PERMISSION_DEFS.forEach(def => {
    perms[def.key] = checked.has(def.key);
  });

  member.permissions = perms;
  member.canMarkAttendance = Boolean(perms.markAttendance);

  saveData();
  closeMemberPermissionsModal();
  renderApp();
  showToast(`🔐 Permissões de ${member.name} atualizadas (${checked.size} ativas)!`, 'emerald');
}

function renderPermissionsTab() {
  const logged = getLoggedInUser();
  if (!isPrivilegedUser(logged)) {
    return renderMyAreaTab();
  }
  const cfg = getSystemConfig();
  const q = (state.permissionsSearch || '').trim().toLowerCase();
  const filterMode = state.permissionsFilter || 'all';

  const sorted = sortItemsByCriteria(state.members || [], 'name_asc', m => m.name);
  const withPermsCount = sorted.filter(m => !isPrivilegedUser(m) && getMemberActivePermissionCount(m) > 0).length;
  const canMarkCount = sorted.filter(m => hasMemberPermission(m, 'markAttendance')).length;
  const leadershipCount = sorted.filter(m => isPrivilegedUser(m)).length;

  const filtered = sorted.filter(m => {
    if (filterMode === 'delegated' && (isPrivilegedUser(m) || getMemberActivePermissionCount(m) === 0)) return false;
    if (filterMode === 'can_mark' && !hasMemberPermission(m, 'markAttendance')) return false;
    if (filterMode === 'standard' && (isPrivilegedUser(m) || getMemberActivePermissionCount(m) > 0)) return false;
    if (!q) return true;
    return (
      (m.name || '').toLowerCase().includes(q) ||
      (m.email || '').toLowerCase().includes(q) ||
      (m.congregation || '').toLowerCase().includes(q)
    );
  });

  return `
    <div class="space-y-4 animate-view">
      <!-- Breadcrumb & Cabeçalho -->
      <div class="space-y-1.5">
        <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <span>${escapeHTML(cfg.appName)}</span>
          <i data-lucide="chevron-right" class="w-3 h-3"></i>
          <span class="text-slate-300">Gestão &amp; Permissões</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="text-xl sm:text-2xl font-display font-extrabold text-white flex items-center gap-2.5">
              <i data-lucide="shield-check" class="w-6 h-6 text-emerald-400"></i>
              <span>Controle de Permissões por Voluntário</span>
            </h1>
            <p class="text-xs text-slate-400 mt-0.5">
              Escolha um voluntário e clique em <strong>Editar Permissões</strong> para liberar marcação de frequência ou acesso a telas extras conforme o desempenho.
            </p>
          </div>
        </div>
      </div>

      <!-- 4 KPI Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        ${[
          { k: 'all', label: 'Total Voluntários', val: sorted.length, icon: 'users', tone: 'bg-blue-500/15 border-blue-500/25 text-blue-400' },
          { k: 'delegated', label: 'Com Permissões Extras', val: withPermsCount, icon: 'key-round', tone: 'bg-amber-500/15 border-amber-500/25 text-amber-400' },
          { k: 'can_mark', label: 'Marcam Frequência', val: canMarkCount, icon: 'qr-code', tone: 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400' },
          { k: 'standard', label: 'Acesso Padrão', val: sorted.length - leadershipCount - withPermsCount, icon: 'lock', tone: 'bg-slate-700/30 border-slate-700 text-slate-300' }
        ].map(kpi => `
          <button
            type="button"
            onclick="state.permissionsFilter = '${kpi.k}'; renderApp();"
            class="no-btn-scale no-btn-upper rounded-2xl p-3.5 text-left border transition flex items-center justify-between gap-2 ${
              filterMode === kpi.k
                ? 'bg-slate-900/95 border-emerald-500 ring-1 ring-emerald-500/35 shadow'
                : 'bg-slate-900/65 border-slate-800/90 hover:border-slate-700'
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

      <!-- Busca -->
      <div class="glass-panel rounded-2xl p-4 border border-slate-800/90 flex flex-col sm:flex-row items-center gap-2.5">
        <div class="relative flex-1 w-full">
          <i data-lucide="search" class="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"></i>
          <input
            id="perm-search-input"
            type="text"
            value="${escapeHTML(state.permissionsSearch || '')}"
            oninput="setPermissionsSearch(this.value)"
            placeholder="Buscar voluntário por nome, Gmail ou congregação..."
            class="w-full bg-slate-950/90 border border-slate-800 focus:border-emerald-400 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none" />
        </div>
        ${(q || filterMode !== 'all') ? `
          <button type="button" onclick="state.permissionsSearch = ''; state.permissionsFilter = 'all'; renderApp();" class="no-btn-scale text-xs font-bold text-amber-400 hover:underline shrink-0">Limpar filtros</button>
        ` : ''}
      </div>

      <!-- Grade de Voluntários com Botão Editar Permissões -->
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        ${filtered.map(m => {
          const isPriv = isPrivilegedUser(m);
          const activePerms = window.MEMBER_PERMISSION_DEFS.filter(d => hasMemberPermission(m, d.key));
          const stats = getMemberGamificationStats(m.id);

          return `
            <div class="rounded-2xl p-4 bg-slate-900/75 border ${isPriv ? 'border-emerald-500/35' : activePerms.length > 0 ? 'border-amber-500/35' : 'border-slate-800/90'} flex flex-col justify-between gap-3">
              <div class="space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                  <div class="flex items-center gap-2.5 min-w-0">
                    ${renderMemberAvatar(m, 'w-10 h-10 rounded-full text-xs', false)}
                    <div class="min-w-0">
                      <h3 class="text-sm font-display font-bold text-white truncate">${escapeHTML(m.name)}</h3>
                      <div class="flex items-center gap-1.5 text-[11px] text-slate-400">
                        <span>${getRoleTypeLabel(m.roleType)}</span>
                        <span>•</span>
                        <span class="text-amber-300 font-bold">★ ${m.starRating || 0}/10</span>
                        <span>•</span>
                        <span class="text-cyan-300 font-mono">${stats ? stats.xp : 0} XP</span>
                      </div>
                    </div>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                    isPriv
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                      : activePerms.length > 0
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }">
                    ${isPriv ? 'Total' : `${activePerms.length} perm.`}
                  </span>
                </div>

                <div class="flex flex-wrap gap-1">
                  ${isPriv ? `
                    <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">✓ Acesso completo da liderança</span>
                  ` : activePerms.length > 0 ? activePerms.map(p => `
                    <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-950 text-emerald-300 border border-emerald-500/25">${escapeHTML(p.label)}</span>
                  `).join('') : `
                    <span class="text-[11px] text-slate-500 italic">Apenas acesso padrão de voluntário</span>
                  `}
                </div>
              </div>

              <div class="pt-2.5 border-t border-slate-800/80">
                <button
                  type="button"
                  onclick="openMemberPermissionsModal('${m.id}')"
                  class="no-btn-scale w-full py-2 px-3 rounded-xl ${isPriv ? 'bg-slate-800 text-slate-300' : 'bg-emerald-600 hover:bg-emerald-500 text-white'} font-bold text-xs flex items-center justify-center gap-1.5 transition">
                  <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
                  <span>${isPriv ? 'Ver Permissões (Cargo)' : 'Editar Permissões'}</span>
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

// ============================================================================
// ABA DEDICADA: SOLICITAÇÕES DE CADASTRO (SEMPRE VISÍVEL + LINK DIRETO)
// ============================================================================

function getPublicRegistrationInviteUrl() {
  return `${getAppBaseUrl()}/?cadastro=1`;
}

function copyRegistrationInviteLink() {
  const url = getPublicRegistrationInviteUrl();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => {
      showToast('🔗 Link de Solicitação de Cadastro copiado!', 'emerald');
    }).catch(() => {
      prompt('Copie o link de solicitação de cadastro:', url);
    });
  } else {
    prompt('Copie o link de solicitação de cadastro:', url);
  }
}

function shareRegistrationInviteWhatsApp() {
  const cfg = getSystemConfig();
  const url = getPublicRegistrationInviteUrl();
  const msg = encodeURIComponent(
    `🙌 *SOLICITAÇÃO DE CADASTRO — ${cfg.appName || 'AD MÍDIA HUB'}*\n\n` +
    `Quer fazer parte da equipe de voluntários da Mídia da ${cfg.churchName || 'Assembleia de Deus'}?\n\n` +
    `Clique no link abaixo, preencha seus dados e escolha suas funções:\n` +
    `🔗 ${url}\n\n` +
    `_Após enviar, seu cadastro entrará na lista de espera para aprovação da liderança._`
  );
  window.open(`https://wa.me/?text=${msg}`, '_blank');
}

function renderRegistrationsTab() {
  const logged = getLoggedInUser();
  const canApprove = isPrivilegedUser(logged) || (typeof hasMemberPermission === 'function' && hasMemberPermission(logged, 'approveRegistrations'));
  if (!canApprove) {
    return renderMyAreaTab();
  }
  const cfg = getSystemConfig();
  const list = Array.isArray(state.pendingRegistrations) ? state.pendingRegistrations : [];
  const inviteUrl = getPublicRegistrationInviteUrl();

  return `
    <div class="space-y-4 animate-view">
      <!-- Breadcrumb & Cabeçalho -->
      <div class="space-y-1.5">
        <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <span>${escapeHTML(cfg.appName)}</span>
          <i data-lucide="chevron-right" class="w-3 h-3"></i>
          <span class="text-slate-300">Solicitações de Cadastro</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="text-xl sm:text-2xl font-display font-extrabold text-white flex items-center gap-2.5">
              <i data-lucide="user-plus" class="w-6 h-6 text-amber-400"></i>
              <span>Solicitações de Cadastro (Lista de Espera)</span>
            </h1>
            <p class="text-xs text-slate-400 mt-0.5">
              Aprove ou recuse novos voluntários que solicitaram entrada na equipe • ${list.length} aguardando aprovação
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onclick="copyRegistrationInviteLink()"
              class="no-btn-scale inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs transition">
              <i data-lucide="copy" class="w-3.5 h-3.5 text-cyan-400"></i>
              <span>Copiar Link Cadastro</span>
            </button>
            <button
              type="button"
              onclick="shareRegistrationInviteWhatsApp()"
              class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-sm transition">
              <i data-lucide="send" class="w-3.5 h-3.5"></i>
              <span>Enviar Link no WhatsApp</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Card Link Direto para Novos Voluntários -->
      <div class="glass-panel rounded-2xl p-4 border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="text-[11px] font-bold uppercase tracking-wider text-cyan-300">🔗 Link Direto de Solicitação de Cadastro</div>
          <div class="text-xs font-mono text-slate-200 truncate mt-0.5">${escapeHTML(inviteUrl)}</div>
        </div>
        <button
          type="button"
          onclick="copyRegistrationInviteLink()"
          class="no-btn-scale px-3.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/35 text-xs font-bold shrink-0 transition">
          Copiar Link
        </button>
      </div>

      ${list.length > 0 ? renderPendingRegistrationsPanel() : `
        <div class="glass-panel rounded-3xl p-10 text-center border border-slate-800 space-y-3">
          <div class="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
            <i data-lucide="check-circle-2" class="w-7 h-7"></i>
          </div>
          <div>
            <h3 class="text-base font-display font-extrabold text-white">Nenhuma solicitação pendente no momento</h3>
            <p class="text-xs text-slate-400 max-w-md mx-auto mt-1">
              Quando um novo voluntário preencher o formulário de cadastro, o nome, WhatsApp e funções escolhidas aparecerão aqui para você aprovar ou recusar.
            </p>
          </div>
          <button
            type="button"
            onclick="shareRegistrationInviteWhatsApp()"
            class="no-btn-scale inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition">
            <i data-lucide="send" class="w-3.5 h-3.5"></i>
            <span>Enviar Convite de Cadastro no WhatsApp</span>
          </button>
        </div>
      `}
    </div>
  `;
}
