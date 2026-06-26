(function(){
  const LS_THEME = 'tm_theme';
  const LS_LANG = 'tm_lang';
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  function applyTheme(theme){
    document.documentElement.classList.toggle('theme-light', theme === 'light');
    document.documentElement.classList.toggle('theme-dark', theme === 'dark');
    localStorage.setItem(LS_THEME, theme);
  }
  function initTheme(){
    const saved = localStorage.getItem(LS_THEME);
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));
  }

  function localDateAndTimeToISO(dateStr, timeStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = (timeStr || '12:00').split(':').map(Number);
    return new Date(y, m - 1, d, hh, mm, 0, 0).toISOString();
  }

  async function parseApiErrorResponse(r) {
    const text = await r.text();
    try {
      const j = JSON.parse(text);
      return j.message || j.error || text || ('HTTP ' + r.status);
    } catch {
      if (r.status === 404) return 'Recurso não encontrado';
      if (r.status >= 500) return 'Erro no servidor';
      return text || ('HTTP ' + r.status);
    }
  }

  const dict = {
    en: {
      dashboard: 'Dashboard', connections: 'Connections', login: 'Login',
      finops: 'DevOps & FinOps', cloud_costs: 'Manage cloud costs',
      soc2: 'SOC 2', coming_soon: 'Coming soon',
      finops_costs: 'FinOps - Costs', add_cost: 'Add Cost',
      total_overall: 'Total Overall', this_month: 'This Month', daily_average: 'Daily Average',
      date: 'Date', provider: 'Provider', amount: 'Amount', currency: 'Currency', description: 'Description', actions: 'Actions',
      add_cost: 'Add Cost', edit_cost: 'Edit Cost', cancel: 'Cancel', save: 'Save', select_provider: 'Select a provider', optional_description: 'Optional cost description', metadata_json: 'Metadata (JSON)', metadata_placeholder: '{"orgName": "My Org", "region": "us-east-1"}',
      team: 'Team Management', performance: 'Team performance', oneonones: '1 on 1s', teamMgmt: 'Team management', members: 'Members', raw_members: 'Raw Members', teams: 'Teams', retrospectives: 'Retrospectives', time_off: 'Time Off',
      managed_members: 'Managed Members',
      'managed_members.name': 'Name',
      'managed_members.raw_members': 'Raw Members',
      'managed_members.name_placeholder': 'Real user name',
      'managed_members.members': 'Members',
      'managed_members.created_at': 'Created at',
      'managed_members.actions': 'Actions',
      new_managed_member: 'New Managed Member',
      edit_managed_member: 'Edit Managed Member',
      create: 'Create',
      managed_member_activities: 'Managed Member Activities',
      back_to_managed_members: 'Back to Managed Members',
      no_activities_found: 'No activities found',
      managed_member: 'Member',
      add_connection: 'New Connection',
      provider: 'Provider',
      status: 'Status',
      last_sync: 'Last sync',
      footer_never_synced: 'Never synced',
      footer_no_connections: 'No connections configured',
      connection_name: 'Connection Name',
      access_token: 'Access Token',
      active_connection: 'Active Connection',
      filter: 'Filter',
      'dashboard.typical_day': 'Typical day — busiest hours (7d)',
      'dashboard.managed_member_weekly': 'Managed Member Weekly',
      'dashboard.team_weekly': 'Team Weekly',
      'dashboard.no_activities_member': 'No activities for this managed member in last 7 days',
      'dashboard.no_activities_team': 'No activities for this team in last 7 days',
      'dashboard.new_raw_users': 'New raw users (7d)',
      'dashboard.view_raw_members': 'View in Raw Members',
      search_raw_members: 'Search by name or email...',
      profile: 'Profile',
      profile_connected_tools: 'Connected tools',
      profile_no_tools: 'No connected tools',
      profile_no_teams: 'Not in any team',
      profile_no_retros: 'No retrospectives',
      configurations: 'Configurations', organizations: 'Organizations', notifications: 'Notifications', plans: 'Plans', users: 'Users',
      addConnection: 'Add connection', cancel: 'Cancel', continue: 'Continue',
      period: 'Period', from: 'From', to: 'To', apply: 'Apply',
      language: 'Language', theme: 'Theme',
      'member.weeklyChart': 'Last 7 days',
      'oneon1.title': '1 on 1', 'oneon1.new': 'New 1 on 1', 'oneon1.edit': 'Edit 1 on 1', 'oneon1.view': 'View 1 on 1',
      member: 'Member', date: 'Date', notes: 'Notes', actions: 'Actions', save: 'Save', new: 'New', teamLabel: 'Team', items: 'Items', add_item: 'Add item',
      'retro.title': 'Retrospectives', 'retro.new': 'New retrospective', 'retro.edit': 'Edit retrospective', 'retro.view': 'View retrospective',
      view: 'View', edit: 'Edit', delete: 'Delete', export: 'Export',
      access_mgmt: 'Access Management',
      'top.member.week': 'Top contributor (7d) — Member',
      'top.team.week': 'Top contributor (7d) — Team',
      one_on_ones: '1:1 Meetings',
      create_one_on_one: 'Create',
      date_time: 'Date & Time',
      notes_optional: 'Notes (optional)',
      created_by: 'Created By',
      select_member: 'Select a member...',
      schedule_one_on_one: 'Schedule 1:1',
      edit_one_on_one: 'Edit 1:1',
      member_and_date_required: 'Member and date are required.',
      no_one_on_ones_scheduled: 'No 1:1 meetings scheduled',
      confirm_delete_one_on_one: 'Delete this 1:1 meeting?',
      meeting_agenda_placeholder: 'Meeting agenda, topics to discuss...',
      create_retrospective: 'Create',
      schedule_retrospective: 'Schedule Retrospective',
      edit_retrospective: 'Edit Retrospective',
      new_time_off_request: 'New Time Off Request',
      create_time_off_request: 'Create Time Off Request',
      edit_time_off_request: 'Edit Time Off Request',
      no_time_off_requests: 'No time off requests found',
      start_date: 'Start Date',
      end_date: 'End Date',
      days: 'Days',
      day: 'day',
      pto: 'PTO',
      vacation: 'Vacation',
      pending: 'Pending',
      approved: 'Approved',
      rejected: 'Rejected',
      cancelled: 'Cancelled',
      time_clock_title: 'Time clock',
      time_clock_description: 'Register clock-in and clock-out for managed members. When not set, the first and last event of the day are used as estimate.',
      time_clock_apply: 'Apply',
      time_clock_entrada: 'Clock-in',
      time_clock_saida: 'Clock-out',
      time_clock_origin: 'Source',
      time_clock_manual: 'Manual',
      time_clock_estimated: 'Estimated',
      time_clock_register: 'Register / edit',
      time_clock_no_data: 'No records in this period.',
      time_clock_require_one: 'Enter at least clock-in or clock-out.',
      time_clock_register_header: 'Register time clock',
      time_clock_modal_title: 'Register time clock',
      time_clock_member_label: 'Member',
      time_clock_date_label: 'Date',
      time_clock_time_label: 'Time',
      time_clock_mark_start: 'Mark start of shift',
      time_clock_mark_end: 'Mark end of shift',
      time_clock_location_hint: 'When you mark, the browser will ask for permission to use your location.',
      time_clock_see_all: 'View all records',
      time_clock_select_member: 'Select member...',
      time_clock_select_member_required: 'Please select member and date.',
      close: 'Close',
      date_from: 'From',
      date_to: 'To',
      invalid_date_range: 'From date must be before to date.',
      all: 'All',
      select_type: 'Select type...',
      previous: 'Previous',
      next: 'Next',
      showing: 'Showing',
      of: 'of',
      fill_required_fields: 'Please fill in all required fields',
      end_date_after_start: 'End date must be after start date',
      confirm_delete_time_off: 'Are you sure you want to delete this time off request?',
      loading: 'Loading...',
      name: 'Name',
      email: 'Email',
      role: 'Role',
      synced_from: 'Synced from',
      members: 'Members',
      type: 'Type',
      description: 'Description',
      activities: 'Activities',
      leaders: 'Leaders',
      team_leaders: 'Team leaders',
      create_team: 'Create team',
      edit_team: 'Edit team',
      new_team: 'New team',
      select_leaders: 'Select leaders',
      select_members: 'Select members',
      team_name_required: 'Team name is required.',
      scroll_to_load_more: 'Scroll to load more...',
      search_members: 'Search members...',
      use_ctrl_multiple: 'Use Ctrl/Cmd for multiple selection. Search to filter.',
      delete_team_confirm: 'Delete this team?',
      back: 'Back'
    },
    es: {
      date_time: 'Fecha y hora',
      notes_optional: 'Notas (opcional)',
      created_by: 'Creado por',
      select_member: 'Seleccionar un miembro...',
      schedule_one_on_one: 'Programar 1:1',
      edit_one_on_one: 'Editar 1:1',
      member_and_date_required: 'Miembro y fecha son requeridos.',
      no_one_on_ones_scheduled: 'No hay 1:1 programados',
      meeting_agenda_placeholder: 'Agenda de la reunión, temas a discutir...',
      one_on_ones: '1:1s',
      new_time_off_request: 'Nueva Solicitud de Tiempo Libre',
      create_time_off_request: 'Crear Solicitud de Tiempo Libre',
      edit_time_off_request: 'Editar Solicitud de Tiempo Libre',
      no_time_off_requests: 'No se encontraron solicitudes de tiempo libre',
      start_date: 'Fecha de Inicio',
      end_date: 'Fecha de Fin',
      days: 'Días',
      day: 'día',
      pto: 'PTO',
      vacation: 'Vacaciones',
      pending: 'Pendiente',
      approved: 'Aprobado',
      rejected: 'Rechazado',
      cancelled: 'Cancelado',
      all: 'Todos',
      select_type: 'Seleccionar tipo...',
      previous: 'Anterior',
      next: 'Siguiente',
      showing: 'Mostrando',
      of: 'de',
      fill_required_fields: 'Por favor complete todos los campos requeridos',
      end_date_after_start: 'La fecha de fin debe ser posterior a la fecha de inicio',
      confirm_delete_time_off: '¿Está seguro de que desea eliminar esta solicitud de tiempo libre?',
      time_clock_title: 'Control de punto',
      time_clock_description: 'Registre entrada y salida de los managed members. Sin registro manual, se usa la estimación por el primer y último evento del día.',
      time_clock_apply: 'Actualizar',
      time_clock_entrada: 'Entrada',
      time_clock_saida: 'Salida',
      time_clock_origin: 'Origen',
      time_clock_manual: 'Registrado',
      time_clock_estimated: 'Estimado',
      time_clock_register: 'Registrar / editar',
      time_clock_register_header: 'Registrar punto',
      time_clock_modal_title: 'Registrar punto',
      time_clock_member_label: 'Colaborador',
      time_clock_date_label: 'Fecha',
      time_clock_time_label: 'Hora',
      time_clock_mark_start: 'Marcar inicio de expediente',
      time_clock_mark_end: 'Marcar fin de expediente',
      time_clock_location_hint: 'Al marcar, el navegador solicitará permiso para usar tu ubicación.',
      time_clock_see_all: 'Ver todos los registros',
      time_clock_select_member: 'Seleccionar colaborador...',
      time_clock_select_member_required: 'Seleccione colaborador y fecha.',
      close: 'Cerrar',
      time_clock_no_data: 'Ningún registro en el período.',
      time_clock_require_one: 'Indique al menos entrada o salida.',
      date_from: 'Desde',
      date_to: 'Hasta',
      invalid_date_range: 'La fecha inicial debe ser anterior a la final.',
      loading: 'Cargando...',
      create_one_on_one: 'Crear 1:1',
      edit_one_on_one: 'Editar 1:1',
      member_and_date_required: 'Miembro y fecha son requeridos.',
      no_one_on_ones_scheduled: 'No hay 1:1 programados',
      meeting_agenda_placeholder: 'Agenda de la reunión, temas a discutir...',
      dashboard: 'Tablero', connections: 'Conexiones', login: 'Iniciar sesión',
      finops: 'DevOps y FinOps', cloud_costs: 'Gestionar costos de nube',
      soc2: 'SOC 2', coming_soon: 'Próximamente',
      finops_costs: 'FinOps - Costos', add_cost: 'Agregar Costo',
      total_overall: 'Total General', this_month: 'Este Mes', daily_average: 'Promedio Diario',
      date: 'Fecha', provider: 'Proveedor', amount: 'Cantidad', currency: 'Moneda', description: 'Descripcion', actions: 'Acciones',
      add_cost: 'Agregar Costo', edit_cost: 'Editar Costo', cancel: 'Cancelar', save: 'Guardar', select_provider: 'Seleccionar un proveedor', optional_description: 'Descripcion opcional del costo', metadata_json: 'Metadatos (JSON)', metadata_placeholder: '{"orgName": "Mi Org", "region": "us-east-1"}',
      team: 'Gestión del equipo', performance: 'Rendimiento del equipo', oneonones: '1 a 1', teamMgmt: 'Gestión del equipo', members: 'Miembros', raw_members: 'Miembros Raw', teams: 'Equipos', retrospectives: 'Retrospectivas', time_off: 'Tiempo Libre',
      managed_members: 'Miembros Gestionados',
      'managed_members.name': 'Nombre',
      'managed_members.raw_members': 'Miembros Raw',
      'managed_members.name_placeholder': 'Nombre real del usuario',
      'managed_members.members': 'Miembros',
      'managed_members.created_at': 'Creado en',
      'managed_members.actions': 'Acciones',
      new_managed_member: 'Nuevo Miembro Gestionado',
      edit_managed_member: 'Editar Miembro Gestionado',
      create: 'Crear',
      managed_member_activities: 'Actividades del Miembro Gestionado',
      back_to_managed_members: 'Volver a Miembros Gestionados',
      no_activities_found: 'No se encontraron actividades',
      managed_member: 'Miembro',
      add_connection: 'Nueva Conexión',
      provider: 'Proveedor',
      status: 'Estado',
      last_sync: 'Última sincronización',
      footer_never_synced: 'Nunca sincronizado',
      footer_no_connections: 'Sin conexiones configuradas',
      connection_name: 'Nombre de Conexión',
      access_token: 'Token de Acceso',
      active_connection: 'Conexión Activa',
      filter: 'Filtrar',
      'dashboard.typical_day': 'Día típico — horas más ocupadas (7d)',
      'dashboard.managed_member_weekly': 'Miembro Gestionado Semanal',
      'dashboard.team_weekly': 'Equipo Semanal',
      'dashboard.no_activities_member': 'Sin actividades para este miembro en los últimos 7 días',
      'dashboard.no_activities_team': 'Sin actividades para este equipo en los últimos 7 días',
      'dashboard.new_raw_users': 'Nuevos raw users (7d)',
      'dashboard.view_raw_members': 'Ver en Raw Members',
      search_raw_members: 'Buscar por nombre o email...',
      profile: 'Perfil',
      profile_connected_tools: 'Herramientas conectadas',
      profile_no_tools: 'Sin herramientas conectadas',
      profile_no_teams: 'No está en ningún equipo',
      profile_no_retros: 'Sin retrospectivas',
      configurations: 'Configuraciones', organizations: 'Organizaciones', notifications: 'Notificaciones', plans: 'Planes', users: 'Usuarios',
      addConnection: 'Agregar conexión', cancel: 'Cancelar', continue: 'Continuar',
      period: 'Período', from: 'Desde', to: 'Hasta', apply: 'Aplicar',
      language: 'Idioma', theme: 'Tema',
      'member.weeklyChart': 'Últimos 7 días',
      'oneon1.title': '1 a 1', 'oneon1.new': 'Nuevo 1 a 1', 'oneon1.edit': 'Editar 1 a 1', 'oneon1.view': 'Ver 1 a 1',
      member: 'Miembro', date: 'Fecha', notes: 'Notas', actions: 'Acciones', save: 'Guardar', new: 'Nuevo', teamLabel: 'Equipo', items: 'Ítems', add_item: 'Agregar ítem',
      'retro.title': 'Retrospectivas', 'retro.new': 'Nueva retrospectiva', 'retro.edit': 'Editar retrospectiva', 'retro.view': 'Ver retrospectiva',
      view: 'Ver', edit: 'Editar', delete: 'Eliminar', export: 'Exportar',
      access_mgmt: 'Gestión de Acceso',
      'top.member.week': 'Mejor colaborador (7d) — Miembro',
      'top.team.week': 'Mejor colaborador (7d) — Equipo',
      create_retrospective: 'Crear',
      schedule_retrospective: 'Programar Retrospectiva',
      edit_retrospective: 'Editar Retrospectiva',
      one_on_ones: '1:1 Meetings',
      create_one_on_one: 'Crear',
      date_time: 'Fecha y hora',
      notes_optional: 'Notas (opcional)',
      created_by: 'Creado por',
      select_member: 'Seleccionar un miembro...',
      schedule_one_on_one: 'Programar 1:1',
      edit_one_on_one: 'Editar 1:1',
      member_and_date_required: 'Miembro y fecha son requeridos.',
      no_one_on_ones_scheduled: 'No hay 1:1 programados',
      confirm_delete_one_on_one: '¿Eliminar esta reunión 1:1?',
      meeting_agenda_placeholder: 'Agenda de la reunión, temas a discutir...',
      select_team: 'Seleccionar un equipo...',
      leaders: 'Líderes',
      team_leaders: 'Líderes del equipo',
      create_team: 'Crear equipo',
      edit_team: 'Editar equipo',
      new_team: 'Nuevo equipo',
      select_leaders: 'Seleccionar líderes',
      select_members: 'Seleccionar miembros',
      team_name_required: 'El nombre del equipo es obligatorio.',
      scroll_to_load_more: 'Desplazar para cargar más...',
      search_members: 'Buscar miembros...',
      use_ctrl_multiple: 'Use Ctrl/Cmd para selección múltiple. Busque para filtrar.',
      delete_team_confirm: '¿Eliminar este equipo?',
      back: 'Atrás',
      name: 'Nombre',
      created_by: 'Creado por',
      actions: 'Acciones'
    },
    pt: {
      dashboard: 'Dashboard', connections: 'Conexões', login: 'Login',
      finops: 'DevOps e FinOps', cloud_costs: 'Gerenciar custos de cloud',
      soc2: 'SOC 2', coming_soon: 'Em breve',
      finops_costs: 'FinOps - Custos', add_cost: 'Adicionar Custo',
      total_overall: 'Total Geral', this_month: 'Este Mês', daily_average: 'Média Diária',
      date: 'Data', provider: 'Provedor', amount: 'Valor', currency: 'Moeda', description: 'Descrição', actions: 'Ações',
      add_cost: 'Adicionar Custo', edit_cost: 'Editar Custo', cancel: 'Cancelar', save: 'Salvar', select_provider: 'Selecione uma fonte', optional_description: 'Descrição opcional do custo', metadata_json: 'Metadados (JSON)', metadata_placeholder: '{"orgName": "Minha Org", "region": "us-east-1"}',
      team: 'Gestão de equipes', performance: 'Desempenho da equipe', oneonones: '1 a 1', teamMgmt: 'Gestão da equipe', members: 'Membros', raw_members: 'Raw Members', teams: 'Equipes', retrospectives: 'Retrospectivas', time_off: 'Afastamentos',
      managed_members: 'Managed Members',
      'managed_members.name': 'Nome',
      'managed_members.raw_members': 'Membros Raw',
      'managed_members.name_placeholder': 'Nome real do usuário',
      'managed_members.members': 'Membros',
      'managed_members.created_at': 'Criado em',
      'managed_members.actions': 'Ações',
      new_managed_member: 'Novo Managed Member',
      edit_managed_member: 'Editar Managed Member',
      create: 'Criar',
      managed_member_activities: 'Atividades do Managed Member',
      back_to_managed_members: 'Voltar aos Managed Members',
      no_activities_found: 'Nenhuma atividade encontrada',
      managed_member: 'Membro',
      add_connection: 'Nova Conexão',
      provider: 'Provedor',
      status: 'Status',
      last_sync: 'Última sincronização',
      footer_never_synced: 'Nunca sincronizado',
      footer_no_connections: 'Nenhuma conexão configurada',
      connection_name: 'Nome da Conexão',
      access_token: 'Token de Acesso',
      active_connection: 'Conexão Ativa',
      filter: 'Filtrar',
      'dashboard.typical_day': 'Dia típico — horas mais ocupadas (7d)',
      'dashboard.managed_member_weekly': 'Managed Member Semanal',
      'dashboard.team_weekly': 'Equipe Semanal',
      'dashboard.no_activities_member': 'Sem atividades para este managed member nos últimos 7 dias',
      'dashboard.no_activities_team': 'Sem atividades para esta equipe nos últimos 7 dias',
      'dashboard.new_raw_users': 'Novos raw users (7d)',
      'dashboard.view_raw_members': 'Ver em Raw Members',
      search_raw_members: 'Pesquisar por nome ou email...',
      profile: 'Perfil',
      profile_connected_tools: 'Ferramentas conectadas',
      profile_no_tools: 'Nenhuma ferramenta conectada',
      profile_no_teams: 'Não está em nenhuma equipe',
      profile_no_retros: 'Nenhuma retrospectiva',
      configurations: 'Configurações', organizations: 'Organizações', notifications: 'Notificações', plans: 'Planos', users: 'Usuários',
      addConnection: 'Adicionar conexão', cancel: 'Cancelar', continue: 'Continuar',
      period: 'Período', from: 'De', to: 'Até', apply: 'Aplicar',
      language: 'Idioma', theme: 'Tema',
      'member.weeklyChart': 'Últimos 7 dias',
      'oneon1.title': '1 a 1', 'oneon1.new': 'Novo 1 a 1', 'oneon1.edit': 'Editar 1 a 1', 'oneon1.view': 'Ver 1 a 1',
      member: 'Membro', date: 'Data', notes: 'Anotações', actions: 'Ações', save: 'Salvar', new: 'Novo', teamLabel: 'Equipe', items: 'Itens', add_item: 'Adicionar item',
      'retro.title': 'Retrospectivas', 'retro.new': 'Nova retrospectiva', 'retro.edit': 'Editar retrospectiva', 'retro.view': 'Ver retrospectiva',
      view: 'Ver', edit: 'Editar', delete: 'Excluir', export: 'Exportar',
      access_mgmt: 'Gestão de Acesso',
      'top.member.week': 'Top contributor (7d) — Membro',
      'top.team.week': 'Top contributor (7d) — Equipe',
      create_retrospective: 'Criar',
      schedule_retrospective: 'Agendar Retrospectiva',
      edit_retrospective: 'Editar Retrospectiva',
      one_on_ones: '1:1 Meetings',
      create_one_on_one: 'Criar',
      date_time: 'Data e Hora',
      notes_optional: 'Notas (opcional)',
      created_by: 'Criado Por',
      select_member: 'Selecionar um membro...',
      schedule_one_on_one: 'Agendar 1:1',
      edit_one_on_one: 'Editar 1:1',
      member_and_date_required: 'Membro e data são obrigatórios.',
      no_one_on_ones_scheduled: 'Nenhuma reunião 1:1 agendada',
      confirm_delete_one_on_one: 'Excluir esta reunião 1:1?',
      meeting_agenda_placeholder: 'Agenda da reunião, tópicos para discutir...',
      select_team: 'Selecionar uma equipe...',
      new_time_off_request: 'Nova Solicitação de Afastamento',
      create_time_off_request: 'Criar Solicitação de Afastamento',
      edit_time_off_request: 'Editar Solicitação de Afastamento',
      no_time_off_requests: 'Nenhuma solicitação de afastamento encontrada',
      start_date: 'Data de Início',
      end_date: 'Data de Término',
      days: 'Dias',
      day: 'dia',
      pto: 'PTO',
      vacation: 'Férias',
      pending: 'Pendente',
      approved: 'Aprovado',
      rejected: 'Rejeitado',
      cancelled: 'Cancelado',
      all: 'Todos',
      select_type: 'Selecionar tipo...',
      previous: 'Anterior',
      next: 'Próximo',
      showing: 'Mostrando',
      of: 'de',
      fill_required_fields: 'Preencha todos os campos obrigatórios',
      end_date_after_start: 'A data de término deve ser posterior à data de início',
      confirm_delete_time_off: 'Tem certeza de que deseja excluir esta solicitação de afastamento?',
      time_clock_title: 'Controle de ponto',
      time_clock_description: 'Registre entrada e saída dos managed members. Sem registro manual, é usada a estimativa pelo primeiro e último evento do dia.',
      time_clock_apply: 'Atualizar',
      time_clock_entrada: 'Entrada',
      time_clock_saida: 'Saída',
      time_clock_origin: 'Origem',
      time_clock_manual: 'Registrado',
      time_clock_estimated: 'Estimado',
      time_clock_register: 'Registrar / editar',
      time_clock_register_header: 'Registrar ponto',
      time_clock_modal_title: 'Registrar ponto',
      time_clock_member_label: 'Colaborador',
      time_clock_date_label: 'Data',
      time_clock_time_label: 'Horário',
      time_clock_mark_start: 'Marcar início de expediente',
      time_clock_mark_end: 'Marcar fim de expediente',
      time_clock_location_hint: 'Ao marcar, o navegador solicitará permissão para usar sua localização.',
      time_clock_see_all: 'Ver todos os registros',
      time_clock_select_member: 'Selecione o colaborador...',
      time_clock_select_member_required: 'Selecione o colaborador e a data.',
      close: 'Fechar',
      time_clock_no_data: 'Nenhum registro no período.',
      time_clock_require_one: 'Informe pelo menos entrada ou saída.',
      date_from: 'De',
      date_to: 'Até',
      invalid_date_range: 'Data inicial deve ser anterior à data final.',
      loading: 'Carregando...',
      leaders: 'Líderes',
      team_leaders: 'Líderes da equipe',
      create_team: 'Criar equipe',
      edit_team: 'Editar equipe',
      new_team: 'Nova equipe',
      select_leaders: 'Selecionar líderes',
      select_members: 'Selecionar membros',
      team_name_required: 'O nome da equipe é obrigatório.',
      scroll_to_load_more: 'Role para carregar mais...',
      search_members: 'Pesquisar membros...',
      use_ctrl_multiple: 'Use Ctrl/Cmd para seleção múltipla. Pesquise para filtrar.',
      delete_team_confirm: 'Excluir esta equipe?',
      back: 'Voltar',
      name: 'Nome',
      created_by: 'Criado por',
      actions: 'Ações'
    }
  };
  function t(key){
    const lang = localStorage.getItem(LS_LANG) || 'en';
    return (dict[lang] && dict[lang][key]) || key;
  }
  function applyLang(){
    const lang = localStorage.getItem(LS_LANG) || 'en';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      el.textContent = t(k);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const k = el.getAttribute('data-i18n-placeholder');
      if (k) el.placeholder = t(k);
    });
    const select = document.querySelector('select.lang');
    if (select) select.value = lang;
  }

  const PUBLIC_AUTH_PATHS = ['/login.html', '/onboarding.html'];

  function isPublicAuthPage() {
    const p = window.location.pathname;
    if (PUBLIC_AUTH_PATHS.some((pub) => p === pub || p.endsWith(pub))) return true;
    if (p.startsWith('/invite/')) return true;
    return false;
  }

  function redirectToLogin() {
    if (isPublicAuthPage()) return;
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.replace('/login.html?next=' + next);
  }

  /** On login/invite pages: hide app chrome; redirect to app if already authenticated. */
  function applyPublicPageHeader(headerRoot, logged) {
    if (!headerRoot || !isPublicAuthPage()) return;
    const hide = (sel) => {
      const el = headerRoot.querySelector(sel);
      if (el) el.style.display = 'none';
    };
    hide('#btn-menu');
    hide('#org-switcher');
    hide('#btn-header-time-clock');
    hide('#btn-notifications');
    hide('#btn-login');
    hide('#user-menu');
    hide('#btn-logout');
    const sb = document.getElementById('sb');
    if (sb) sb.style.display = 'none';
    if (logged) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('logged_out') === '1') return;
      const next = params.get('next');
      window.location.replace(next || '/dashboard/');
    }
  }

  function clearSidCookie() {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `sid=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
  }

  async function logoutSession() {
    try {
      await fetch('/logout', { method: 'POST', credentials: 'include' });
    } catch (e) {
      console.error('[logout]', e);
    }
    clearSidCookie();
  }

  async function ensureAuthenticated() {
    if (isPublicAuthPage()) return true;
    try {
      const r = await fetch('/api/me', { credentials: 'include' });
      if (r.status === 401) {
        redirectToLogin();
        return false;
      }
      const j = await r.json().catch(() => ({}));
      const user = j?.user || j;
      if (!(user && (user.id || user.email))) {
        redirectToLogin();
        return false;
      }
      return true;
    } catch {
      redirectToLogin();
      return false;
    }
  }

  class TMHeader extends HTMLElement {
    connectedCallback(){
      if (!document.getElementById('ms-font')) {
        const link = document.createElement('link');
        link.id = 'ms-font';
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200';
        document.head.appendChild(link);
      }
      
      if (!document.getElementById('user-menu-css')) {
        const link = document.createElement('link');
        link.id = 'user-menu-css';
        link.rel = 'stylesheet';
        link.href = '/assets/user-menu.css';
        document.head.appendChild(link);
      }
      this.innerHTML = `
        <div class="topbar">
          <div class="left-actions">
            <button class="icon" id="btn-menu" title="Menu"><span class="material-symbols-outlined">menu</span></button>
            <a class="brand" href="/dashboard/"><span class="logo"></span><span>TinyManager</span></a>
            <button class="icon" id="btn-login" title="Login" style="display:none;"><span class="material-symbols-outlined">login</span></button>
          </div>
          <div class="top-actions">
            <div class="org-switcher" id="org-switcher" style="display:none;">
              <select id="org-select" class="org-select">
                <option value="">Loading...</option>
              </select>
              <span class="org-role" id="org-role"></span>
            </div>
            <button type="button" class="icon header-time-clock-link" id="btn-header-time-clock" title="Registrar ponto" style="display:none;"><span class="material-symbols-outlined">schedule</span><span class="header-time-clock-label" data-i18n="time_clock_register_header">Registrar ponto</span></button>
            <button class="icon notifications-btn" id="btn-notifications" title="Notificações">
              <span class="material-symbols-outlined">notifications</span>
              <span class="notification-badge" id="notification-badge" style="display:none;">0</span>
            </button>
            <button class="icon" id="btn-theme" title="Theme"><span class="material-symbols-outlined">dark_mode</span></button>
            <div id="user-menu" style="display:none;" class="user-info-container">
              <span id="user-name-display" class="user-name-display"></span>
              <div class="user-menu-container" style="display:none;">
                <button class="user-menu-button" id="user-menu-btn">
                  <span class="user-avatar" id="user-avatar"></span>
                </button>
                <div class="user-menu-dropdown" id="user-menu-dropdown" style="display:none;">
                  <div class="user-menu-header">
                    <div class="user-menu-name" id="user-menu-name"></div>
                    <div class="user-menu-email" id="user-menu-email"></div>
                  </div>
                  <div class="user-menu-divider"></div>
                  <button class="user-menu-item" id="user-menu-profile">
                    <span class="material-symbols-outlined">person</span>
                    Profile
                  </button>
                  <button class="user-menu-item" id="user-menu-settings">
                    <span class="material-symbols-outlined">settings</span>
                    Settings
                  </button>
                </div>
              </div>
            </div>
            <select class="lang" id="lang">
              <option value="en">EN</option>
              <option value="es">ES</option>
              <option value="pt">PT</option>
            </select>
            <button class="icon logout-btn" id="btn-logout" title="Sair" style="display:none;">
              <span class="material-symbols-outlined">logout</span>
            </button>
          </div>
        </div>
        <div id="registrar-ponto-modal" class="registrar-ponto-overlay" style="display:none;">
          <div class="registrar-ponto-modal-content">
            <h3 class="registrar-ponto-title" data-i18n="time_clock_modal_title">Registrar ponto</h3>
            <div class="registrar-ponto-form">
              <div class="registrar-ponto-row">
                <label data-i18n="time_clock_member_label">Colaborador</label>
                <select id="rp-member-id" class="registrar-ponto-select"></select>
              </div>
              <div class="registrar-ponto-row">
                <label data-i18n="time_clock_date_label">Data</label>
                <input type="date" id="rp-date" class="registrar-ponto-input" />
              </div>
              <div class="registrar-ponto-row">
                <label data-i18n="time_clock_time_label">Horário</label>
                <input type="time" id="rp-time" class="registrar-ponto-input" />
              </div>
            </div>
            <p class="registrar-ponto-location-hint" data-i18n="time_clock_location_hint">Ao marcar, o navegador solicitará permissão para usar sua localização.</p>
            <div class="registrar-ponto-actions">
              <button type="button" class="btn registrar-ponto-btn start" id="rp-btn-inicio"><span class="material-symbols-outlined">login</span><span data-i18n="time_clock_mark_start">Marcar início de expediente</span></button>
              <button type="button" class="btn registrar-ponto-btn end" id="rp-btn-fim"><span class="material-symbols-outlined">logout</span><span data-i18n="time_clock_mark_end">Marcar fim de expediente</span></button>
            </div>
            <div class="registrar-ponto-footer">
              <a href="/team/time-clock.html" data-i18n="time_clock_see_all">Ver todos os registros</a>
              <button type="button" class="btn-ghost" id="rp-close" data-i18n="close">Fechar</button>
            </div>
          </div>
        </div>`;

      this.querySelector('#btn-menu')?.addEventListener('click', () => {
        const sb = document.getElementById('sb');
        if (sb) {
          sb.classList.toggle('open');
          // Manage pointer events based on sidebar state
          if (sb.classList.contains('open')) {
            sb.style.pointerEvents = 'none'; // Don't intercept menu button clicks
            // Enable pointer events only on nav links
            const links = sb.querySelectorAll('nav a');
            links.forEach(link => {
              link.style.pointerEvents = 'auto';
            });
          } else {
            sb.style.pointerEvents = 'none';
            // Disable pointer events on nav links when closed
            const links = sb.querySelectorAll('nav a');
            links.forEach(link => {
              link.style.pointerEvents = 'none';
            });
          }
        }
      });
      this.querySelector('#btn-theme')?.addEventListener('click', () => {
        const cur = document.documentElement.classList.contains('theme-light') ? 'light' : 'dark';
        applyTheme(cur === 'light' ? 'dark' : 'light');
      });
      const langSel = this.querySelector('#lang');
      langSel?.addEventListener('change', (e) => { localStorage.setItem(LS_LANG, e.target.value); applyLang(); });

      const btnLogin = this.querySelector('#btn-login');
      const userMenuBtn = this.querySelector('#user-menu-btn');
      const userMenuDropdown = this.querySelector('#user-menu-dropdown');
      const userMenuProfile = this.querySelector('#user-menu-profile');
      const userMenuSettings = this.querySelector('#user-menu-settings');
      const btnLogout = this.querySelector('#btn-logout');
      
      btnLogin?.addEventListener('click', () => { window.location.href = '/login.html'; });
      
      btnLogout?.addEventListener('click', async () => {
        await logoutSession();
        window.location.replace('/login.html?logged_out=1');
      });
      
      // User menu toggle (for avatar dropdown)
      userMenuBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = userMenuDropdown.style.display === 'block';
        userMenuDropdown.style.display = isOpen ? 'none' : 'block';
      });
      
      // Close user menu when clicking outside
      document.addEventListener('click', () => {
        if (userMenuDropdown) userMenuDropdown.style.display = 'none';
      });
      
      // User menu actions
      userMenuProfile?.addEventListener('click', () => { 
        window.location.href = '/settings/profile.html'; 
        userMenuDropdown.style.display = 'none';
      });
      userMenuSettings?.addEventListener('click', () => { 
        window.location.href = '/settings/profile.html'; 
        userMenuDropdown.style.display = 'none';
      });

      const btnHeaderTimeClock = this.querySelector('#btn-header-time-clock');
      const rpModal = this.querySelector('#registrar-ponto-modal');
      const rpDate = this.querySelector('#rp-date');
      const rpTime = this.querySelector('#rp-time');
      const rpMemberId = this.querySelector('#rp-member-id');
      const rpBtnInicio = this.querySelector('#rp-btn-inicio');
      const rpBtnFim = this.querySelector('#rp-btn-fim');
      const rpClose = this.querySelector('#rp-close');

      function setRpNow() {
        const now = new Date();
        if (rpDate) rpDate.value = now.toISOString().slice(0, 10);
        if (rpTime) rpTime.value = now.toTimeString().slice(0, 5);
      }
      async function loadRpMembers() {
        if (!rpMemberId) return;
        try {
          const r = await fetch('/api/managed-members?pageSize=500', { credentials: 'include' });
          if (!r.ok) return;
          const j = await r.json();
          const items = j.items || [];
          rpMemberId.innerHTML = '<option value="">' + (typeof TM !== 'undefined' && TM.t ? TM.t('time_clock_select_member') : 'Selecione...') + '</option>' + items.map(m => '<option value="' + m.id + '">' + (m.name || m.id) + '</option>').join('');
        } catch (e) { console.error(e); }
      }
      function openRegistrarPontoModal() {
        setRpNow();
        loadRpMembers();
        if (rpModal) rpModal.style.display = 'flex';
        applyLang();
      }
      function closeRegistrarPontoModal() {
        if (rpModal) rpModal.style.display = 'none';
      }
      function getLocation() {
        return new Promise((resolve) => {
          if (!navigator.geolocation) { resolve(null); return; }
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracy: pos.coords.accuracy }),
            () => resolve(null),
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
          );
        });
      }
      async function rpSave(clockIn) {
        const memberId = rpMemberId?.value;
        const date = rpDate?.value;
        const time = rpTime?.value;
        if (!memberId || !date) { alert(typeof TM !== 'undefined' && TM.t ? TM.t('time_clock_select_member_required') : 'Selecione o colaborador e a data.'); return; }
        const dateTime = localDateAndTimeToISO(date, time || '12:00');
        const btn = clockIn ? rpBtnInicio : rpBtnFim;
        if (btn) btn.disabled = true;
        try {
          const loc = await getLocation();
          const body = clockIn
            ? { date, clockInAt: dateTime, ...(loc && { latitude: loc.latitude, longitude: loc.longitude, accuracy: loc.accuracy }) }
            : { date, clockOutAt: dateTime, ...(loc && { latitude: loc.latitude, longitude: loc.longitude, accuracy: loc.accuracy }) };
          const r = await fetch('/api/managed-members/' + encodeURIComponent(memberId) + '/time-clock', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
          if (!r.ok) throw new Error(await parseApiErrorResponse(r));
          closeRegistrarPontoModal();
        } catch (e) { alert(e.message || 'Erro ao salvar'); } finally { if (btn) btn.disabled = false; }
      }

      btnHeaderTimeClock?.addEventListener('click', (e) => { e.preventDefault(); openRegistrarPontoModal(); });
      rpModal?.addEventListener('click', (e) => { if (e.target === rpModal) closeRegistrarPontoModal(); });
      rpClose?.addEventListener('click', closeRegistrarPontoModal);
      rpBtnInicio?.addEventListener('click', () => rpSave(true));
      rpBtnFim?.addEventListener('click', () => rpSave(false));

      // Some pages instantiate <tm-header> before the custom element is upgraded;
      // make auth UI refresh callable and also run it after initial render.
      this.refreshAuthUI?.();

      applyLang();
    }

    async refreshAuthUI() {
      const btnLogin = this.querySelector('#btn-login');
      const userMenu = this.querySelector('#user-menu');
      const btnLogout = this.querySelector('#btn-logout');
      const btnTimeClock = this.querySelector('#btn-header-time-clock');

      if (isPublicAuthPage()) {
        applyPublicPageHeader(this, false);
      }

      try {
        // Use the canonical endpoint (/api/me). It returns either {user: ...} or the user object depending on backend version.
        const r = await fetch('/api/me', { credentials: 'include' });
        if (r.status === 401) {
          if (isPublicAuthPage()) {
            applyPublicPageHeader(this, false);
            return;
          }
          if (btnLogin) btnLogin.style.display = 'inline-flex';
          if (userMenu) userMenu.style.display = 'none';
          if (btnLogout) btnLogout.style.display = 'none';
          if (btnTimeClock) btnTimeClock.style.display = 'none';
          redirectToLogin();
          return;
        }
        const j = await r.json().catch(() => ({}));
        const user = j?.user || j;
        const logged = !!(user && (user.id || user.email));
        if (isPublicAuthPage()) {
          applyPublicPageHeader(this, logged);
          return;
        }
        const userNameDisplay = this.querySelector('#user-name-display');
        const userAvatar = this.querySelector('#user-avatar');
        const userMenuName = this.querySelector('#user-menu-name');
        const userMenuEmail = this.querySelector('#user-menu-email');

        if (btnLogin) btnLogin.style.display = logged ? 'none' : 'inline-flex';
        if (userMenu) userMenu.style.display = logged ? 'flex' : 'none';
        if (btnLogout) btnLogout.style.display = logged ? 'inline-flex' : 'none';
        if (btnTimeClock) btnTimeClock.style.display = logged ? 'inline-flex' : 'none';

        if (logged) {
          const name = user.name || user.email || 'User';
          const email = user.email || '';
          const initial = String(name).charAt(0).toUpperCase();
          if (userNameDisplay) userNameDisplay.textContent = name;
          if (userAvatar) userAvatar.textContent = initial;
          if (userMenuName) userMenuName.textContent = name;
          if (userMenuEmail) userMenuEmail.textContent = email;
          this.loadOrganizations();
        }
      } catch {
        if (isPublicAuthPage()) {
          applyPublicPageHeader(this, false);
          return;
        }
        if (btnLogin) btnLogin.style.display = 'inline-flex';
        if (userMenu) userMenu.style.display = 'none';
        if (btnLogout) btnLogout.style.display = 'none';
        if (btnTimeClock) btnTimeClock.style.display = 'none';
      }
    }

    async loadOrganizations() {
      try {
        const response = await fetch('/api/orgs', { credentials: 'include' });
        if (response.status === 401) {
          // User not authenticated, don't load organizations
          return;
        }
        const data = await response.json();
        
        const orgSwitcher = document.getElementById('org-switcher');
        const orgSelect = document.getElementById('org-select');
        const orgRole = document.getElementById('org-role');
        
        if (!orgSwitcher || !orgSelect || !orgRole) return;
        
        if (data.items && data.items.length > 0) {
          orgSwitcher.style.display = 'flex';
          
          // Clear existing options
          orgSelect.innerHTML = '';
          
          // Add organizations to select
          data.items.forEach(org => {
            const option = document.createElement('option');
            option.value = org.id;
            option.textContent = org.name;
            if (org.isCurrent) {
              option.selected = true;
              orgRole.textContent = org.role;
              orgRole.className = `org-role role-${org.role.toLowerCase()}`;
            }
            orgSelect.appendChild(option);
          });
          
          // Handle org switching
          orgSelect.addEventListener('change', async (e) => {
            const orgId = e.target.value;
            if (orgId) {
              await this.switchOrganization(orgId);
            }
          });
        } else {
          // No organizations, redirect to login
          window.location.href = '/login.html';
        }
      } catch (error) {
        console.error('Error loading organizations:', error);
      }
    }

    async switchOrganization(orgId) {
      try {
        const response = await fetch(`/api/orgs/${orgId}/select`, {
          method: 'POST',
          credentials: 'include'
        });
        
        if (response.ok) {
          // Reload the page to update the context
          window.location.reload();
        } else {
          console.error('Failed to switch organization');
        }
      } catch (error) {
        console.error('Error switching organization:', error);
      }
    }
  }
  customElements.define('tm-header', TMHeader);

  function buildSidebar(active){
    const sb = document.querySelector('#sidebar');
    if (!sb) return;
    sb.innerHTML = `
      <div class="sidebar" id="sb">
        <div class="sidebar-header">
          <div class="sidebar-title">TinyManager</div>
        </div>
        <nav>
          <a href="/dashboard/" ${active==='dashboard'?'class="active"':''} data-i18n="dashboard">Dashboard</a>
          <div class="sep" data-i18n="finops">DevOps & FinOps</div>
          <a href="/finops/costs.html" ${active==='finops-costs'?'class\u003d\"active\"':''} data-i18n="cloud_costs">Manage cloud costs</a>
          <a href="/access/index.html" ${active==='access'?'class\u003d\"active\"':''} data-i18n="access_mgmt">Access Management</a>
          <div class="sep sep-with-badge">
            <span data-i18n="soc2">SOC 2</span>
            <span class="nav-badge" data-i18n="coming_soon">Coming soon</span>
          </div>
          <div class="sep" data-i18n="team">Team Management</div>
          <a href="/team/raw-members.html" ${active==='team-raw-members'?'class\u003d\"active\"':''} data-i18n="raw_members">Raw Members</a>
          <a href="/team/managed-members.html" ${active==='team-managed-members'?'class\u003d\"active\"':''} data-i18n="managed_members">Managed Members</a>
          <a href="/team/teams.html" ${active==='team-teams'?'class\u003d\"active\"':''} data-i18n="teams">Teams</a>
          <a href="/team/oneonones.html" ${active==='team-1on1s'?'class\u003d\"active\"':''} data-i18n="oneonones">1 on 1s</a>
          <a href="/team/retrospectives.html" ${active==='team-retrospectives'?'class\u003d\"active\"':''} data-i18n="retrospectives">Retrospectives</a>
          <a href="/team/timeoff.html" ${active==='team-timeoff'?'class\u003d\"active\"':''} data-i18n="time_off">Time Off</a>
          <a href="/team/time-clock.html" ${active==='team-time-clock'?'class\u003d\"active\"':''} data-i18n="time_clock_title">Controle de ponto</a>
          <div class="sep" data-i18n="configurations">Configurations</div>
          <a href="/configurations/connections.html" ${active==='configurations-connections'?'class\u003d\"active\"':''} data-i18n="connections">Connections</a>
          <a href="/configurations/organizations.html" ${active==='configurations-organizations'?'class\u003d\"active\"':''} data-i18n="organizations">Organizations</a>
          <a href="/configurations/notifications.html" ${active==='configurations-notifications'?'class\u003d\"active\"':''} data-i18n="notifications">Notifications</a>
          <a href="/configurations/plans.html" ${active==='configurations-plans'?'class\u003d\"active\"':''} data-i18n="plans">Plans</a>
          <a href="/configurations/users.html" ${active==='configurations-users'?'class\u003d\"active\"':''} data-i18n="users">Users</a>
        </nav>
      </div>`;
    
    // Ensure sidebar is closed by default and doesn't intercept events
    const sidebar = document.getElementById('sb');
    if (sidebar) {
      sidebar.classList.remove('open');
      sidebar.style.pointerEvents = 'none';
      // Also disable pointer events on all links when closed
      const links = sidebar.querySelectorAll('a');
      links.forEach(link => {
        link.style.pointerEvents = 'none';
      });
    }
  }

  async function initShell(active){
    if (!isPublicAuthPage()) {
      const ok = await ensureAuthenticated();
      if (!ok) return;
    }
    buildSidebar(active);
    applyLang();
    if (!document.getElementById('tm-footer')) {
      const div = document.createElement('div');
      div.id = 'tm-footer';
      div.innerHTML = `
        <div class="footer footer-status" id="footer-el">
          <div class="footer-status-inner">
            <span class="material-symbols-outlined footer-status-icon">sync</span>
            <span class="footer-status-label"><span data-i18n="last_sync">Last sync</span>: <strong id="tm-last-sync-value">—</strong></span>
          </div>
        </div>`;
      document.body.appendChild(div);
    }
    if (!isPublicAuthPage()) refreshFooterLastSync();
  }

  function formatLastSyncLabel(isoDate) {
    if (!isoDate) return null;
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return null;
    const now = Date.now();
    const diffMs = now - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    const lang = localStorage.getItem(LS_LANG) || 'en';
    if (diffMins < 1) {
      if (lang === 'pt') return 'agora';
      if (lang === 'es') return 'ahora';
      return 'just now';
    }
    if (diffMins < 60) {
      if (lang === 'pt') return `há ${diffMins} min`;
      if (lang === 'es') return `hace ${diffMins} min`;
      return `${diffMins} min ago`;
    }
    if (diffHours < 48) {
      if (lang === 'pt') return `há ${diffHours} h`;
      if (lang === 'es') return `hace ${diffHours} h`;
      return `${diffHours} h ago`;
    }
    if (diffDays < 14) {
      if (lang === 'pt') return `há ${diffDays} dias`;
      if (lang === 'es') return `hace ${diffDays} días`;
      return `${diffDays} days ago`;
    }
    return d.toLocaleString(lang === 'pt' ? 'pt-BR' : lang === 'es' ? 'es' : 'en');
  }

  async function refreshFooterLastSync() {
    const el = document.getElementById('tm-last-sync-value');
    if (!el) return;
    try {
      const r = await fetch('/connections', { credentials: 'include' });
      if (r.status === 401) {
        el.textContent = '—';
        return;
      }
      const data = await r.json().catch(() => ({}));
      const items = data?.items || [];
      if (!items.length) {
        el.textContent = t('footer_no_connections');
        return;
      }
      let latest = null;
      let anySynced = false;
      for (const c of items) {
        if (!c.lastSyncedAt) continue;
        anySynced = true;
        const tms = new Date(c.lastSyncedAt).getTime();
        if (!latest || tms > latest.tms) latest = { tms, iso: c.lastSyncedAt };
      }
      if (!anySynced) {
        el.textContent = t('footer_never_synced');
        return;
      }
      el.textContent = formatLastSyncLabel(latest.iso) || new Date(latest.iso).toLocaleString();
    } catch {
      el.textContent = '—';
    }
  }

  function appendLog(line) {
    if (typeof console !== 'undefined' && console.debug) console.debug('[log]', line);
  }

  window.appendLog = appendLog;
  window.refreshFooterLastSync = refreshFooterLastSync;

  // Sistema de Notificações
  class NotificationSystem {
    constructor() {
      this.notifications = [];
      this.badge = document.getElementById('notification-badge');
      this.btn = document.getElementById('btn-notifications');
      this.ws = null;
      this.userId = null;
      this.setupEventListeners();
      this.loadNotifications();
      this.connectWebSocket();
    }

    setupEventListeners() {
      if (this.btn) {
        this.btn.addEventListener('click', () => this.showNotifications());
      }
    }

    connectWebSocket() {
      // Tentar obter userId da sessão atual
      this.getCurrentUserId().then(userId => {
        if (userId) {
          this.userId = userId;
          this.ws = new WebSocket(`ws://localhost:8080?userId=${userId}`);
          
          this.ws.onopen = () => {
            console.log('[notifications] WebSocket connected');
          };
          
          this.ws.onmessage = (event) => {
            try {
              const message = JSON.parse(event.data);
              if (message.type === 'notification') {
                console.log('[notifications] Received notification via WebSocket:', message.data);
                // Garantir que a notificação seja adicionada e salva
                const addedNotification = this.addNotification(message.data);
                // Atualizar badge imediatamente
                this.updateBadge();
                // Salvar notificações
                this.saveNotifications();
                console.log('[notifications] Notification added to list:', addedNotification);
              }
            } catch (error) {
              console.error('[notifications] Error processing WebSocket message:', error);
            }
          };
          
          this.ws.onclose = () => {
            console.log('[notifications] WebSocket disconnected, reconnecting...');
            setTimeout(() => this.connectWebSocket(), 5000);
          };
          
          this.ws.onerror = (error) => {
            console.error('[notifications] WebSocket error:', error);
          };
        }
      });
    }

    async getCurrentUserId() {
      try {
        const response = await fetch('/api/me');
        if (response.status === 401) {
          // User not authenticated
          return null;
        }
        if (response.ok) {
          const user = await response.json();
          return user.id;
        }
      } catch (error) {
        console.log('[notifications] Could not get user ID, using fallback');
      }
      return null;
    }

    async loadNotifications() {
      // Carregar notificações do localStorage
      const stored = localStorage.getItem('tm-notifications');
      if (stored) {
        try {
          this.notifications = JSON.parse(stored);
          console.log('[notifications] Loaded notifications from localStorage:', this.notifications.length);
        } catch (error) {
          console.error('[notifications] Error parsing stored notifications:', error);
          this.notifications = [];
        }
      }

      // Carregar convites pendentes e criar notificações
      try {
        const response = await fetch('/api/invites/pending', {
          credentials: 'include'
        });
        
        if (response.ok) {
          const data = await response.json();
          const pendingInvites = data.items || [];
          console.log('[notifications] Found pending invites:', pendingInvites.length);
          
          // Adicionar notificação para cada convite pendente que ainda não está nas notificações
          pendingInvites.forEach(invite => {
            const existingNotif = this.notifications.find(n => 
              n.action && n.action.inviteId === invite.id
            );
            
            if (!existingNotif) {
              console.log('[notifications] Creating notification for invite:', invite.id);
              this.addNotification({
                type: 'invite',
                title: 'Novo Convite',
                message: `Você foi convidado para se juntar à organização "${invite.organization.name}"`,
                action: {
                  type: 'invite',
                  url: '/invite/index.html',
                  inviteId: invite.id
                },
                timestamp: invite.createdAt || new Date().toISOString()
              });
            } else {
              console.log('[notifications] Notification already exists for invite:', invite.id);
            }
          });
          
          // Salvar após adicionar todas as notificações de convites
          this.saveNotifications();
        } else if (response.status === 401) {
          console.log('[notifications] User not authenticated, skipping invite check');
        }
      } catch (error) {
        console.log('[notifications] Could not load pending invites:', error);
      }
      
      this.updateBadge();
      console.log('[notifications] Total notifications after load:', this.notifications.length);
    }

    saveNotifications() {
      localStorage.setItem('tm-notifications', JSON.stringify(this.notifications));
    }

    addNotification(notification) {
      // Verificar se a notificação já existe (evitar duplicatas)
      const existingIndex = this.notifications.findIndex(n => 
        n.action && notification.action && 
        n.action.type === notification.action.type &&
        n.action.inviteId === notification.action.inviteId
      );

      // Se já existe, atualizar em vez de duplicar
      if (existingIndex !== -1) {
        console.log('[notifications] Notification already exists, updating:', this.notifications[existingIndex]);
        const existing = this.notifications[existingIndex];
        // Atualizar se ainda não foi lida
        if (!existing.read) {
          existing.title = notification.title || existing.title;
          existing.message = notification.message || existing.message;
          existing.timestamp = notification.timestamp || existing.timestamp;
        }
        this.saveNotifications();
        this.updateBadge();
        return existing;
      }

      const newNotification = {
        id: Date.now() + Math.random(),
        type: notification.type || 'info',
        title: notification.title,
        message: notification.message,
        timestamp: notification.timestamp || new Date().toISOString(),
        read: false,
        action: notification.action || null
      };
      
      this.notifications.unshift(newNotification);
      this.saveNotifications();
      this.updateBadge();
      this.showToast(newNotification);
      
      console.log('[notifications] New notification added:', newNotification);
      return newNotification;
    }

    updateBadge() {
      if (!this.badge) return;
      
      const unreadCount = this.notifications.filter(n => !n.read).length;
      
      if (unreadCount > 0) {
        this.badge.textContent = unreadCount > 99 ? '99+' : unreadCount.toString();
        this.badge.style.display = 'flex';
      } else {
        this.badge.style.display = 'none';
      }
    }

    showNotifications() {
      // Criar modal de notificações
      const modal = document.createElement('div');
      modal.className = 'notifications-modal';
      modal.innerHTML = `
        <div class="notifications-overlay" onclick="this.parentElement.remove()"></div>
        <div class="notifications-panel">
          <div class="notifications-header">
            <h3>Notificações</h3>
            <button onclick="this.closest('.notifications-modal').remove()" class="close-btn">×</button>
          </div>
          <div class="notifications-list">
            ${this.notifications.map(notif => `
              <div class="notification-item ${notif.read ? 'read' : 'unread'}" data-id="${notif.id}">
                <div class="notification-icon">
                  <span class="material-symbols-outlined">
                    ${this.getNotificationIcon(notif.type)}
                  </span>
                </div>
                <div class="notification-content" ${notif.action && notif.action.type === 'invite' ? `onclick="window.location.href='${notif.action.url}'" style="cursor: pointer;"` : ''}>
                  <div class="notification-title">${notif.title}</div>
                  <div class="notification-message">${notif.message}</div>
                  <div class="notification-time">${this.formatTime(notif.timestamp)}</div>
                  ${notif.action && notif.action.type === 'invite' ? '<div style="margin-top: 8px; font-size: 12px; color: var(--brand);">Clique para ver convite →</div>' : ''}
                </div>
                ${!notif.read ? '<div class="notification-dot"></div>' : ''}
              </div>
            `).join('')}
          </div>
        </div>
      `;
      
      // Adicionar CSS para o modal
      if (!document.getElementById('notifications-css')) {
        const style = document.createElement('style');
        style.id = 'notifications-css';
        style.textContent = `
          .notifications-modal {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 1000;
            display: flex;
            align-items: flex-start;
            justify-content: flex-end;
            padding: 60px 20px 20px;
          }
          .notifications-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.5);
          }
          .notifications-panel {
            position: relative;
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 12px;
            width: 400px;
            max-height: 500px;
            overflow: hidden;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
          }
          .notifications-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 16px 20px;
            border-bottom: 1px solid var(--border);
          }
          .notifications-header h3 {
            margin: 0;
            font-size: 18px;
            font-weight: 600;
          }
          .close-btn {
            background: none;
            border: none;
            font-size: 24px;
            cursor: pointer;
            color: var(--muted);
            padding: 0;
            width: 30px;
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .notifications-list {
            max-height: 400px;
            overflow-y: auto;
          }
          .notification-item {
            display: flex;
            align-items: flex-start;
            padding: 16px 20px;
            border-bottom: 1px solid var(--border);
            cursor: pointer;
            position: relative;
            transition: background 0.2s;
          }
          .notification-item:hover {
            background: rgba(0,0,0,0.05);
          }
          .notification-item.unread {
            background: rgba(59, 130, 246, 0.05);
          }
          .notification-icon {
            margin-right: 12px;
            margin-top: 2px;
          }
          .notification-content {
            flex: 1;
          }
          .notification-title {
            font-weight: 600;
            margin-bottom: 4px;
            color: var(--text);
          }
          .notification-message {
            color: var(--muted);
            font-size: 14px;
            line-height: 1.4;
            margin-bottom: 4px;
          }
          .notification-time {
            font-size: 12px;
            color: var(--muted);
          }
          .notification-dot {
            position: absolute;
            top: 20px;
            right: 20px;
            width: 8px;
            height: 8px;
            background: var(--brand);
            border-radius: 50%;
          }
        `;
        document.head.appendChild(style);
      }
      
      document.body.appendChild(modal);
      
      // Adicionar event listeners para marcar como lida
      modal.querySelectorAll('.notification-item').forEach(item => {
        item.addEventListener('click', () => {
          const id = parseInt(item.dataset.id);
          this.markAsRead(id);
          item.classList.remove('unread');
          item.classList.add('read');
          item.querySelector('.notification-dot')?.remove();
        });
      });
    }

    getNotificationIcon(type) {
      const icons = {
        'info': 'info',
        'success': 'check_circle',
        'warning': 'warning',
        'error': 'error',
        'invite': 'person_add',
        'organization': 'business'
      };
      return icons[type] || 'notifications';
    }

    formatTime(timestamp) {
      const date = new Date(timestamp);
      const now = new Date();
      const diff = now - date;
      
      if (diff < 60000) return 'Agora';
      if (diff < 3600000) return `${Math.floor(diff / 60000)}min atrás`;
      if (diff < 86400000) return `${Math.floor(diff / 3600000)}h atrás`;
      return date.toLocaleDateString();
    }

    markAsRead(id) {
      const notification = this.notifications.find(n => n.id === id);
      if (notification) {
        notification.read = true;
        this.saveNotifications();
        this.updateBadge();
      }
    }

    showToast(notification) {
      const toast = document.createElement('div');
      toast.className = 'notification-toast';
      toast.innerHTML = `
        <div class="toast-icon">
          <span class="material-symbols-outlined">${this.getNotificationIcon(notification.type)}</span>
        </div>
        <div class="toast-content">
          <div class="toast-title">${notification.title}</div>
          <div class="toast-message">${notification.message}</div>
        </div>
      `;
      
      // Adicionar CSS para toast
      if (!document.getElementById('toast-css')) {
        const style = document.createElement('style');
        style.id = 'toast-css';
        style.textContent = `
          .notification-toast {
            position: fixed;
            top: 80px;
            right: 20px;
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 8px;
            padding: 16px;
            display: flex;
            align-items: center;
            gap: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1001;
            max-width: 350px;
            animation: slideIn 0.3s ease-out;
          }
          @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
          .toast-icon {
            color: var(--brand);
            font-size: 20px;
          }
          .toast-title {
            font-weight: 600;
            margin-bottom: 4px;
            color: var(--text);
          }
          .toast-message {
            color: var(--muted);
            font-size: 14px;
          }
        `;
        document.head.appendChild(style);
      }
      
      document.body.appendChild(toast);
      
      // Remover após 5 segundos
      setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => toast.remove(), 300);
      }, 5000);
    }
  }

  // Inicializar sistema de notificações
  let notificationSystem;
  document.addEventListener('DOMContentLoaded', () => {
    // Ensure header auth UI renders even if <tm-header> was upgraded late.
    try {
      document.querySelectorAll('tm-header').forEach((h) => h.refreshAuthUI?.());
    } catch {}

    // Trello OAuth: Trello redireciona com o token no hash (#token=...).
    // Como o token no hash não vai para o servidor, precisamos capturar via JS.
    // Caso o usuário não esteja autenticado (401), guardamos o token em sessionStorage
    // e redirecionamos para login com `next=/configurations/connections.html`.
    (async () => {
      const STORAGE_KEY = 'tm_trello_token_pending';
      try {
        const hash = (window.location.hash || '').replace(/^#/, '');
        const params = hash ? new URLSearchParams(hash) : null;
        const tokenFromHash = params ? params.get('token') : null;

        const tokenFromStorage = (() => {
          try { return sessionStorage.getItem(STORAGE_KEY); } catch { return null; }
        })();

        const token = tokenFromHash || tokenFromStorage;
        if (!token) return;

        // Persist token before any redirect/cleanup
        try { sessionStorage.setItem(STORAGE_KEY, token); } catch {}

        // limpar hash da URL (evita reprocessar em reload / não expõe token na barra)
        if (tokenFromHash) {
          try {
            window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
          } catch {}
        }

        const r = await fetch('/auth/trello/save-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ token })
        });

        if (r.ok) {
          try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
          window.location.href = '/configurations/connections.html';
          return;
        }

        if (r.status === 401 || r.status === 403) {
          // ainda não logado: vai pro login e volta para connections depois
          const msg = encodeURIComponent('Faça login para finalizar a conexão com o Trello.');
          const next = encodeURIComponent('/configurations/connections.html');
          window.location.href = `/login.html?msg=${msg}&next=${next}`;
          return;
        }

        // qualquer falha "hard" (token inválido, etc.): limpar storage para não tentar em loop
        try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
        const txt = await r.text().catch(() => '');
        console.error('[Trello OAuth] Failed to save token:', r.status, txt);
      } catch (e) {
        console.error('[Trello OAuth] handler error:', e);
      }
    })();

    notificationSystem = new NotificationSystem();
  });

  // Função global para adicionar notificações
  window.addNotification = (notification) => {
    if (notificationSystem) {
      return notificationSystem.addNotification(notification);
    }
  };

  window.TM = { initTheme, initShell, ensureAuthenticated, isPublicAuthPage, redirectToLogin, refreshFooterLastSync, t, appendLog, addNotification, buildSidebar };
})();
