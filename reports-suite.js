// ============================================================================
// AD MÍDIA HUB — CENTRAL EXECUTIVA DE RELATÓRIOS (8 RELATÓRIOS PDF + EXCEL/CSV)
// ============================================================================

function openPrintableReportHTML(title, subtitle, kpiCards, headers, rows) {
  const cfg = getSystemConfig();
  const nowStr = new Date().toLocaleString('pt-BR');
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHTML(title)} — ${escapeHTML(cfg.appName || 'AD MÍDIA HUB')}</title>
  <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700;900&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; font-family: 'Roboto', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    body { margin: 24px; color: #0f172a; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 16px; }
    .brand { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #b45309; }
    h1 { margin: 4px 0 2px; font-size: 20px; color: #0f172a; }
    .sub { font-size: 12px; color: #475569; margin: 0; }
    .meta { text-align: right; font-size: 11px; color: #475569; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
    .kpi { border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 12px; background: #f8fafc; }
    .kpi-label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748b; }
    .kpi-val { font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th { background: #0f172a; color: #fff; text-align: left; padding: 7px 8px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; }
    td { border-bottom: 1px solid #e2e8f0; padding: 6px 8px; vertical-align: top; }
    tr:nth-child(even) td { background: #f8fafc; }
    .footer { margin-top: 20px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; }
    .no-print { margin-bottom: 14px; display: flex; gap: 8px; }
    .btn { padding: 8px 14px; border-radius: 8px; border: none; font-weight: 700; cursor: pointer; font-size: 12px; }
    .btn-primary { background: #0f172a; color: #fff; }
    .btn-sec { background: #e2e8f0; color: #0f172a; }
    @media print { .no-print { display: none !important; } body { margin: 10px; } }
  </style>
</head>
<body>
  <div class="no-print">
    <button class="btn btn-primary" onclick="window.print()">🖨️ Imprimir / Salvar PDF</button>
    <button class="btn btn-sec" onclick="window.close()">Fechar</button>
  </div>
  <div class="header">
    <div>
      <div class="brand">${escapeHTML(cfg.appName || 'AD MÍDIA HUB')} • ${escapeHTML(cfg.churchName || 'Assembleia de Deus')}</div>
      <h1>${escapeHTML(title)}</h1>
      <p class="sub">${escapeHTML(subtitle)}</p>
    </div>
    <div class="meta">
      <div><strong>Emitido em:</strong> ${nowStr}</div>
      <div><strong>Total de registros:</strong> ${rows.length}</div>
    </div>
  </div>
  ${kpiCards && kpiCards.length ? `
    <div class="kpis">
      ${kpiCards.map(k => `<div class="kpi"><div class="kpi-label">${escapeHTML(k.label)}</div><div class="kpi-val">${escapeHTML(String(k.val))}</div></div>`).join('')}
    </div>
  ` : ''}
  <table>
    <thead><tr>${headers.map(h => `<th>${escapeHTML(h)}</th>`).join('')}</tr></thead>
    <tbody>
      ${rows.length === 0
        ? `<tr><td colspan="${headers.length}" style="text-align:center;padding:18px;color:#64748b;">Nenhum registro encontrado.</td></tr>`
        : rows.map(r => `<tr>${r.map(cell => `<td>${escapeHTML(String(cell ?? ''))}</td>`).join('')}</tr>`).join('')}
    </tbody>
  </table>
  <div class="footer">
    <span>${escapeHTML(cfg.appName || 'AD MÍDIA HUB')} — Relatório Gerencial Oficial</span>
    <span>Gerado automaticamente pelo sistema</span>
  </div>
</body>
</html>`;

  const w = window.open('', '_blank');
  if (!w) {
    showToast('Libere pop-ups no navegador para abrir o PDF.', 'amber');
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
}

function downloadReportSpreadsheet(filenameBase, headers, rows) {
  try {
    if (window.XLSX && window.XLSX.utils) {
      const ws = window.XLSX.utils.aoa_to_sheet([headers, ...rows]);
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, 'Relatorio');
      window.XLSX.writeFile(wb, `${filenameBase}_${getTodayIsoLocal()}.xlsx`);
      showToast('Planilha Excel (.xlsx) exportada com sucesso!', 'emerald');
      return;
    }
  } catch (_) {}

  // Fallback CSV UTF-8 com BOM (abre perfeitamente no Excel)
  const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '\uFEFF' + [headers.map(csvEsc).join(';'), ...rows.map(r => r.map(csvEsc).join(';'))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenameBase}_${getTodayIsoLocal()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Arquivo CSV exportado com sucesso!', 'emerald');
}

function buildExecutiveReportDataset(reportKey) {
  const members = state.members || [];
  const roles = state.roles || [];
  const schedules = state.schedules || [];
  const equipments = state.equipments || [];

  // 1. Relatório Geral da Equipe & Voluntários
  if (reportKey === 'team_directory') {
    const sorted = sortItemsByCriteria(members, 'name_asc', m => m.name);
    const activeCount = sorted.filter(m => m.active !== false).length;
    const withPhoto = sorted.filter(m => m.photoUrl).length;
    const canMarkCount = sorted.filter(m => canMarkAttendanceUser(m)).length;
    return {
      file: 'relatorio_equipe_voluntarios',
      title: 'Relatório Geral da Equipe & Voluntários',
      subtitle: 'Diretório completo de voluntários, congregações, credenciais, funções e permissões',
      kpis: [
        { label: 'Total Voluntários', val: sorted.length },
        { label: 'Ativos', val: activeCount },
        { label: 'Com Foto Perfil', val: withPhoto },
        { label: 'Marcam Frequência', val: canMarkCount }
      ],
      headers: ['Nome', 'Nível', 'Congregação', 'Cartão Nº', 'Telefone', 'E-mail', 'Funções Habilitadas', 'Marca Freq.'],
      rows: sorted.map(m => [
        m.name,
        getRoleTypeLabel(m.roleType),
        m.congregation || '--',
        m.memberCardNumber || '--',
        m.phone || '--',
        m.email || '--',
        (m.skills || []).map(sid => getRoleById(sid).shortName).join(', ') || 'Nenhuma',
        canMarkAttendanceUser(m) ? 'Sim' : 'Não'
      ])
    };
  }

  // 2. Relatório de Desempenho, Avaliações por Função & Ranking XP
  if (reportKey === 'performance_ranking') {
    const rankings = getRankingsList();
    const totalXp = rankings.reduce((a, r) => a + (r.xp || 0), 0);
    const evaluatedCount = members.filter(m => (m.starRating || 0) > 0 || (m.roleEvaluations || []).length > 0).length;
    const totalPres = rankings.reduce((a, r) => a + (r.qrCount || 0), 0);
    return {
      file: 'relatorio_desempenho_avaliacoes_xp',
      title: 'Relatório de Desempenho, Avaliações por Função & Ranking XP',
      subtitle: 'Ranking oficial, assiduidade, nota geral e melhor função avaliada de cada voluntário',
      kpis: [
        { label: 'Voluntários no Ranking', val: rankings.length },
        { label: 'Avaliados', val: evaluatedCount },
        { label: 'Presenças QR', val: totalPres },
        { label: 'XP Acumulado', val: totalXp }
      ],
      headers: ['#', 'Voluntário', 'XP Total', 'Presenças QR', 'Escalas Conf.', 'Nota Geral', 'Melhor Função', 'Avaliações p/ Função'],
      rows: rankings.map((item, idx) => {
        const perf = getMemberRolePerformance(item.member);
        const byRoleTxt = perf.byRole.map(p => `${p.roleName}: ${p.avg.toFixed(1)} (${p.count}x)`).join(' | ');
        return [
          `#${idx + 1}`,
          item.member.name,
          item.xp,
          item.qrCount || 0,
          item.currentConfirmed || 0,
          `${item.member.starRating || 0}/10`,
          perf.bestRole ? `${perf.bestRole.roleName} (${perf.bestRole.avg.toFixed(1)})` : '--',
          byRoleTxt || 'Sem avaliação'
        ];
      })
    };
  }

  // 3. Relatório de Escalas, Cobertura & Histórico de Cultos
  if (reportKey === 'schedules_coverage') {
    const activeCount = schedules.filter(s => !isScheduleInHistory(s)).length;
    const histCount = schedules.filter(s => isScheduleInHistory(s)).length;
    const totalAssign = schedules.reduce((a, s) => a + (s.assignments || []).length, 0);
    const totalConf = schedules.reduce((a, s) => a + (s.assignments || []).filter(x => x.status === 'confirmed').length, 0);
    const rate = totalAssign > 0 ? Math.round((totalConf / totalAssign) * 100) : 0;
    return {
      file: 'relatorio_escalas_cobertura',
      title: 'Relatório de Escalas, Cobertura & Histórico de Cultos',
      subtitle: 'Resumo operacional de cultos ativos e arquivados, taxa de confirmação, trocas e reservas Standby',
      kpis: [
        { label: 'Total Escalas', val: schedules.length },
        { label: 'Ativas / Histórico', val: `${activeCount} / ${histCount}` },
        { label: 'Vagas Escaladas', val: totalAssign },
        { label: 'Taxa Confirmação', val: `${rate}%` }
      ],
      headers: ['Data', 'Horário', 'Culto / Evento', 'Status', 'Escalados / Meta', 'Confirmados', 'Pedidos Troca', 'Reservas Standby'],
      rows: schedules.map(s => {
        const target = getScheduleTargetPositions(s);
        const conf = (s.assignments || []).filter(a => a.status === 'confirmed').length;
        const swaps = (s.assignments || []).filter(a => a.status === 'swap_requested').length;
        return [
          formatDateBR(s.date).short,
          s.startTime || '--',
          s.title,
          isScheduleInHistory(s) ? 'Histórico' : 'Ativa',
          `${(s.assignments || []).length}/${target}`,
          conf,
          swaps,
          (s.standby || []).length
        ];
      })
    };
  }

  // 4. Relatório de Patrimônio & Cautela de Equipamentos
  if (reportKey === 'equipments_inventory') {
    const avail = equipments.filter(e => e.status === 'available').length;
    const inUse = equipments.filter(e => e.status === 'in_use').length;
    const maint = equipments.filter(e => e.status === 'maintenance').length;
    const stMap = { available: 'Disponível', in_use: 'Em Campo', maintenance: 'Manutenção' };
    return {
      file: 'relatorio_patrimonio_equipamentos',
      title: 'Relatório de Patrimônio & Cautela de Equipamentos',
      subtitle: 'Inventário de câmeras, lentes, rádios, gimbals e crachás com posse atual e histórico',
      kpis: [
        { label: 'Total Itens', val: equipments.length },
        { label: 'Disponíveis', val: avail },
        { label: 'Em Campo', val: inUse },
        { label: 'Manutenção', val: maint }
      ],
      headers: ['Código PAT', 'Equipamento', 'Categoria', 'Status', 'Com (Responsável)', 'Retirado em', 'Observações'],
      rows: equipments.map(eq => {
        const holder = eq.checkedOutBy ? getMemberById(eq.checkedOutBy)?.name : '--';
        return [
          eq.code || '--',
          eq.name,
          eq.category || '--',
          stMap[eq.status] || eq.status,
          holder || '--',
          eq.checkedOutAt || '--',
          eq.notes || '--'
        ];
      })
    };
  }

  // 5. Relatório de Aniversariantes (Calendário Anual)
  if (reportKey === 'birthdays_annual') {
    const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const curYear = new Date().getFullYear();
    const curMonth = new Date().getMonth() + 1;
    const parsed = [];
    members.forEach(m => {
      if (!m.birthDate) return;
      const parts = String(m.birthDate).includes('-') ? String(m.birthDate).split('-') : String(m.birthDate).split('/').reverse();
      if (parts.length !== 3) return;
      const y = parseInt(parts[0], 10), mo = parseInt(parts[1], 10), d = parseInt(parts[2], 10);
      if (isNaN(y) || isNaN(mo) || isNaN(d)) return;
      parsed.push({ member: m, month: mo, day: d, age: curYear - y });
    });
    parsed.sort((a, b) => (a.month !== b.month ? a.month - b.month : a.day - b.day));
    const thisMonthCount = parsed.filter(p => p.month === curMonth).length;
    return {
      file: 'relatorio_aniversariantes_anual',
      title: 'Relatório de Aniversariantes — Calendário Anual',
      subtitle: 'Todos os aniversariantes da equipe ordenados por mês e dia para planejamento de homenagens',
      kpis: [
        { label: 'Com Data Cadastrada', val: parsed.length },
        { label: 'Sem Data no Perfil', val: members.length - parsed.length },
        { label: `No Mês (${monthNames[curMonth - 1]})`, val: thisMonthCount },
        { label: 'Total Equipe', val: members.length }
      ],
      headers: ['Mês', 'Dia/Mês', 'Voluntário', 'Idade no Ano', 'Congregação', 'WhatsApp'],
      rows: parsed.map(p => [
        monthNames[p.month - 1] || p.month,
        `${String(p.day).padStart(2, '0')}/${String(p.month).padStart(2, '0')}`,
        p.member.name,
        `${p.age} anos`,
        p.member.congregation || '--',
        p.member.phone || '--'
      ])
    };
  }

  // 6. Relatório de Produção, Conteúdo & Trello
  if (reportKey === 'content_production') {
    const studio = getContentStudio();
    const rows = [];
    (studio.logisticsEvents || []).forEach(ev => {
      (ev.cards || []).forEach(c => {
        rows.push([
          `Logística: ${ev.title}`,
          c.phase,
          c.title,
          `${c.format}${c.convert ? ` → ${c.convert}` : ''}`,
          [c.captacao ? `Cap: ${c.captacao}` : '', c.edicao ? `Ed: ${c.edicao}` : '', c.publicacao ? `Pub: ${c.publicacao}` : ''].filter(Boolean).join(' | ') || '--',
          c.ref1 || c.ref2 || '--'
        ]);
      });
    });
    (studio.trelloBoards?.cards || []).forEach(t => {
      rows.push([
        `Trello: ${t.board.toUpperCase()}`,
        t.col.toUpperCase(),
        t.title,
        t.board.toUpperCase(),
        t.owner || '--',
        t.refLink || '--'
      ]);
    });
    (state.contentMap || []).forEach(cm => {
      const owner = cm.ownerId ? getMemberById(cm.ownerId)?.name : '--';
      rows.push(['Mapa Geral', (cm.status || 'idea').toUpperCase(), cm.title, cm.channel || cm.format || '--', owner || '--', cm.link || '--']);
    });
    return {
      file: 'relatorio_producao_conteudo',
      title: 'Relatório de Produção, Logística de Conteúdo & Trello',
      subtitle: 'Consolidado de todas as entregas planejadas (Stories, Reels, Carrosséis e Pautas)',
      kpis: [
        { label: 'Total Entregas', val: rows.length },
        { label: 'Eventos Logística', val: (studio.logisticsEvents || []).length },
        { label: 'Cards Trello', val: (studio.trelloBoards?.cards || []).length },
        { label: 'Pautas Mapa', val: (state.contentMap || []).length }
      ],
      headers: ['Origem', 'Fase / Etapa', 'Título da Entrega', 'Formato', 'Responsáveis', 'Link Referência'],
      rows
    };
  }

  // 7. Relatório de Cobertura por Função (Gargalos da Equipe)
  if (reportKey === 'roles_gaps') {
    const roleStats = roles.map(r => {
      const qualified = members.filter(m => (m.skills || []).includes(r.id));
      const status = qualified.length === 0 ? 'CRÍTICO (0)' : qualified.length <= 2 ? 'ATENÇÃO (Poucos)' : 'SAUDÁVEL';
      return { role: r, qualified, status };
    }).sort((a, b) => a.qualified.length - b.qualified.length);
    const criticalCount = roleStats.filter(x => x.qualified.length <= 2).length;
    return {
      file: 'relatorio_cobertura_funcoes_gargalos',
      title: 'Relatório de Cobertura por Função & Gargalos de Treinamento',
      subtitle: 'Identifica quais estações da mídia têm poucos voluntários habilitados e precisam de treinamento',
      kpis: [
        { label: 'Total Funções', val: roles.length },
        { label: 'Funções Críticas (≤2)', val: criticalCount },
        { label: 'Funções Saudáveis', val: roles.length - criticalCount },
        { label: 'Total Voluntários', val: members.length }
      ],
      headers: ['Função', 'Categoria', 'Estação', 'Qtd Habilitados', 'Situação', 'Voluntários Habilitados'],
      rows: roleStats.map(rs => [
        rs.role.name,
        rs.role.category || '--',
        rs.role.station || '--',
        rs.qualified.length,
        rs.status,
        rs.qualified.map(m => m.name).join(', ') || 'Nenhum'
      ])
    };
  }

  // 8. Relatório de Auditoria & Segurança da Nuvem
  const audit = Array.isArray(state.cloudAuditLog) ? state.cloudAuditLog : [];
  const privileged = members.filter(m => isPrivilegedUser(m) || m.canMarkAttendance);
  return {
    file: 'relatorio_auditoria_seguranca',
    title: 'Relatório de Auditoria & Segurança da Nuvem',
    subtitle: 'Trilha das últimas gravações no banco em nuvem Vercel Blob e usuários com permissão elevada',
    kpis: [
      { label: 'Versão Nuvem Atual', val: `v${state.cloudVersion || 0}` },
      { label: 'Eventos Auditoria', val: audit.length },
      { label: 'Usuários Privilegiados', val: privileged.length },
      { label: 'Provedor', val: state.cloudStorageProvider || 'vercel-blob' }
    ],
    headers: ['Versão', 'Data / Hora', 'Responsável pela Alteração', 'Voluntários', 'Funções', 'Escalas', 'Pautas'],
    rows: audit.map(a => [
      `v${a.version}`,
      a.at ? new Date(a.at).toLocaleString('pt-BR') : '--',
      a.by || 'system',
      a.membersCount ?? '--',
      a.rolesCount ?? '--',
      a.schedulesCount ?? '--',
      a.contentCount ?? '--'
    ])
  };
}

function generateExecutiveReportPDF(reportKey) {
  const ds = buildExecutiveReportDataset(reportKey);
  openPrintableReportHTML(ds.title, ds.subtitle, ds.kpis, ds.headers, ds.rows);
}

function generateExecutiveReportExcel(reportKey) {
  const ds = buildExecutiveReportDataset(reportKey);
  downloadReportSpreadsheet(ds.file, ds.headers, ds.rows);
}

function renderExecutiveReportsCatalog() {
  const catalog = [
    { key: 'team_directory', title: 'Geral da Equipe & Voluntários', desc: 'Diretório completo com congregação, cartão, contatos, funções e permissões.', icon: 'users', tone: 'text-blue-400 bg-blue-500/15 border-blue-500/30' },
    { key: 'performance_ranking', title: 'Desempenho, Avaliações & XP', desc: 'Ranking XP, presenças QR, nota geral e médias por função avaliada.', icon: 'trophy', tone: 'text-amber-400 bg-amber-500/15 border-amber-500/30' },
    { key: 'schedules_coverage', title: 'Escalas, Cobertura & Histórico', desc: 'Taxa de confirmação, vagas preenchidas, pedidos de troca e reservas Standby.', icon: 'calendar-check-2', tone: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30' },
    { key: 'equipments_inventory', title: 'Patrimônio & Cautela', desc: 'Inventário de câmeras, rádios, gimbals e quem está com cada item em campo.', icon: 'package', tone: 'text-orange-400 bg-orange-500/15 border-orange-500/30' },
    { key: 'birthdays_annual', title: 'Aniversariantes (Anual)', desc: 'Calendário anual de aniversariantes ordenados por mês/dia com WhatsApp.', icon: 'cake', tone: 'text-pink-400 bg-pink-500/15 border-pink-500/30' },
    { key: 'content_production', title: 'Produção, Conteúdo & Trello', desc: 'Todas as entregas de Stories, Reels, Carrosséis, responsáveis e links.', icon: 'clapperboard', tone: 'text-purple-400 bg-purple-500/15 border-purple-500/30' },
    { key: 'roles_gaps', title: 'Cobertura por Função (Gargalos)', desc: 'Identifica estações críticas com poucos voluntários habilitados para treinar.', icon: 'layers', tone: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30' },
    { key: 'audit_security', title: 'Auditoria & Segurança Nuvem', desc: 'Trilha de alterações no banco em nuvem (quem salvou, quando e versão).', icon: 'shield-check', tone: 'text-rose-400 bg-rose-500/15 border-rose-500/30' }
  ];

  return `
    <div class="glass-panel rounded-3xl p-5 border border-slate-800/90 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div>
          <h2 class="text-base sm:text-lg font-display font-extrabold text-white flex items-center gap-2">
            <i data-lucide="bar-chart-3" class="w-5 h-5 text-emerald-400"></i>
            <span>Central Completa de Relatórios Gerenciais (8 Relatórios)</span>
          </h2>
          <p class="text-xs text-slate-400 mt-0.5">
            Todos os dados do sistema prontos para imprimir em PDF ou exportar em Excel (.xlsx / .csv) em 1 clique.
          </p>
        </div>
        <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 self-start sm:self-auto">
          PDF + Excel
        </span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        ${catalog.map(rep => `
          <div class="rounded-2xl p-4 bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between gap-3">
            <div class="space-y-2">
              <div class="w-9 h-9 rounded-xl border flex items-center justify-center ${rep.tone}">
                <i data-lucide="${rep.icon}" class="w-4 h-4"></i>
              </div>
              <h3 class="text-xs sm:text-sm font-display font-extrabold text-white leading-snug">${rep.title}</h3>
              <p class="text-[11px] text-slate-400 leading-relaxed">${rep.desc}</p>
            </div>
            <div class="flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onclick="generateExecutiveReportPDF('${rep.key}')"
                class="no-btn-scale flex-1 py-1.5 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-[11px] flex items-center justify-center gap-1 transition">
                <i data-lucide="printer" class="w-3 h-3"></i>
                <span>PDF</span>
              </button>
              <button
                type="button"
                onclick="generateExecutiveReportExcel('${rep.key}')"
                class="no-btn-scale flex-1 py-1.5 px-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/35 font-bold text-[11px] flex items-center justify-center gap-1 transition">
                <i data-lucide="file-spreadsheet" class="w-3 h-3"></i>
                <span>Excel</span>
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
