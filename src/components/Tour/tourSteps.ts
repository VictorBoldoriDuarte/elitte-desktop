export interface TourStep {
  /** CSS selector using [data-tour='...'] attribute */
  target: string;
  /** Group label shown as a chip above the title */
  section: string;
  /** Emoji icon shown next to the section chip */
  icon: string;
  title: string;
  description: string;
  tip?: string;
  /**
   * Route to navigate to before showing this step.
   * '__turma__' resolves to the first turma in localStorage.
   * If the route is '__turma__' and no turmas exist, the step is skipped.
   */
  route?: string;
  /**
   * Custom event detail dispatched as 'elitte:tour:activate-tab'
   * before measuring this step's target element.
   * Pages listen for this event and switch to the relevant tab.
   * Format: 'settings:backup' | 'turma:certificados' | etc.
   */
  activateTab?: string;
}

const TOUR_STEPS: TourStep[] = [
  // ═══════════════════════════════════════════════════════════════════
  // SECTION 1 — NAVEGAÇÃO (sidebar always visible on every route)
  // ═══════════════════════════════════════════════════════════════════
  {
    target: "[data-tour='sidebar-brand']",
    section: 'Visão Geral',
    icon: '🏠',
    title: 'Elitte Certificados',
    description:
      'Este é o sistema completo de gestão de treinamentos de brigada de incêndio. Aqui você registra turmas, gerencia alunos, emite certificados e acompanha históricos — tudo localmente, sem internet.',
    tip: 'O nome da empresa exibido aqui pode ser personalizado em Configurações › Sistema.',
  },
  {
    target: "[data-tour='nova-turma-cta']",
    section: 'Navegação',
    icon: '🧭',
    title: 'Nova Turma — Ação Principal',
    description:
      'Este botão é o ponto de partida de tudo. Clique em Nova Turma para registrar um treinamento: escolha a empresa contratante, data do curso, cidade, estado, carga horária, tipo de curso e validade dos certificados.',
    tip: 'O sistema sugere automaticamente "Formação" ou "Reciclagem" com base no histórico do CPF de cada aluno.',
  },
  {
    target: "[data-tour='nav-dashboard']",
    section: 'Navegação',
    icon: '🧭',
    title: 'Dashboard — Painel Principal',
    description:
      'O Dashboard exibe uma visão geral do sistema com estatísticas em tempo real: turmas criadas, alunos treinados, empresas cadastradas, certificados emitidos, gráfico mensal e ranking das empresas que mais utilizam o sistema.',
  },
  {
    target: "[data-tour='nav-turmas']",
    section: 'Navegação',
    icon: '🧭',
    title: 'Turmas — Gestão de Treinamentos',
    description:
      'Em Turmas você visualiza e acessa todos os treinamentos registrados. O badge numérico aparece automaticamente quando há turmas com certificados vencidos (vermelho) ou próximos do vencimento (amarelo).',
    tip: 'As turmas são armazenadas localmente no seu computador — sem necessidade de internet.',
  },
  {
    target: "[data-tour='nav-alunos']",
    section: 'Navegação',
    icon: '🧭',
    title: 'Alunos — Cadastro e Histórico',
    description:
      'A seção Alunos consolida todos os participantes em um único lugar. Pesquise por nome ou CPF para ver o histórico completo de formações e reciclagens de qualquer aluno cadastrado.',
    tip: 'Alunos reconhecidos pelo CPF no banco de dados são vinculados automaticamente ao histórico quando adicionados a novas turmas.',
  },
  {
    target: "[data-tour='nav-configuracoes']",
    section: 'Navegação',
    icon: '🧭',
    title: 'Configurações — Personalização',
    description:
      'Em Configurações você define os dados que aparecem nos certificados: nome do instrutor, empresa, cidade e carga horária padrão. Também é onde você cadastra empresas, gerencia modelos de certificado e faz backup do banco de dados.',
    tip: 'Configure seus dados antes de criar a primeira turma para que os PDFs sejam gerados corretamente.',
  },
  {
    target: "[data-tour='sidebar-turmas-list']",
    section: 'Navegação',
    icon: '🧭',
    title: 'Acesso Rápido — Lista de Turmas',
    description:
      'Esta área exibe suas turmas mais recentes diretamente na barra lateral para acesso imediato. Cada item mostra a empresa, data do curso e número de alunos. Pontos coloridos indicam o status de validade.',
    tip: 'Use o campo de busca acima da lista para filtrar por empresa ou cidade. Clique na seta no rodapé para recolher a sidebar e ter mais espaço de trabalho.',
  },

  // ═══════════════════════════════════════════════════════════════════
  // SECTION 2 — DASHBOARD (route: /dashboard)
  // ═══════════════════════════════════════════════════════════════════
  {
    target: "[data-tour='dashboard-stats']",
    section: 'Dashboard',
    icon: '📊',
    title: 'Indicadores Principais',
    description:
      'Os quatro cards exibem os números mais importantes: total de turmas criadas, alunos nas turmas ativas, empresas cadastradas no sistema e certificados emitidos pelo banco de dados local.',
    tip: 'Os números animam ao carregar. O total de certificados emitidos cresce conforme você gera PDFs.',
    route: '/dashboard',
  },
  {
    target: "[data-tour='dashboard-chart']",
    section: 'Dashboard',
    icon: '📊',
    title: 'Histórico Mensal e Top Empresas',
    description:
      'O gráfico de barras exibe a evolução dos treinamentos realizados nos últimos 6 meses — quantos alunos foram treinados em cada período. O ranking ao lado mostra as empresas com mais treinamentos registrados.',
    tip: 'Os dados do gráfico vêm do banco local quando há certificados emitidos, ou das turmas cadastradas quando ainda não há histórico no banco.',
    route: '/dashboard',
  },

  // ═══════════════════════════════════════════════════════════════════
  // SECTION 3 — TURMAS (route: /)
  // ═══════════════════════════════════════════════════════════════════
  {
    target: "[data-tour='turmas-filtros']",
    section: 'Turmas',
    icon: '🎓',
    title: 'Filtros e Busca de Turmas',
    description:
      'Use a barra de busca para encontrar turmas por empresa ou cidade. Filtre por mês de realização ou empresa específica. A contagem mostra quantas turmas correspondem aos filtros aplicados.',
    route: '/',
  },
  {
    target: "[data-tour='view-toggle']",
    section: 'Turmas',
    icon: '🎓',
    title: 'Modos de Visualização',
    description:
      'Alterne entre modo grade (cards visuais com foto e indicadores) e modo lista (tabela compacta, ideal quando há muitas turmas). A preferência é salva automaticamente.',
    route: '/',
  },
  {
    target: "[data-tour='turmas-lista']",
    section: 'Turmas',
    icon: '🎓',
    title: 'Cards de Turma — Status de Validade',
    description:
      'Cada card mostra a empresa, data do curso, número de alunos e o status de validade calculado automaticamente: verde (válido), amarelo (vencendo em menos de 30 dias) ou vermelho (vencido). A barra colorida à esquerda indica o status visualmente.',
    tip: 'Clique em qualquer card para abrir a turma e gerenciar alunos, gerar certificados ou editar os dados. Passe o mouse sobre o card para ver opções de Editar, Duplicar e Excluir.',
    route: '/',
  },

  // ═══════════════════════════════════════════════════════════════════
  // SECTION 4 — TURMA DETALHE (route: /turma/:id — dynamic)
  // ═══════════════════════════════════════════════════════════════════
  {
    target: "[data-tour='turma-header']",
    section: 'Detalhe de Turma',
    icon: '📋',
    title: 'Cabeçalho da Turma',
    description:
      'O cabeçalho exibe todas as informações do treinamento: empresa, data, cidade/estado, carga horária, número de alunos e o status de validade dos certificados. Os botões Editar, Duplicar e Excluir ficam no canto superior direito.',
    tip: 'Duplicar cria uma nova turma com os mesmos dados de configuração, mas sem alunos — ideal para treinamentos recorrentes com a mesma empresa.',
    route: '__turma__',
  },
  {
    target: "[data-tour='turma-tabs']",
    section: 'Detalhe de Turma',
    icon: '📋',
    title: 'Abas da Turma',
    description:
      'A turma tem três abas: Alunos (adicionar, editar e remover participantes), Certificados (gerar e visualizar PDFs de cada aluno) e Configurações (editar empresa, data, tipo e outros dados da turma).',
    tip: 'O badge numérico na aba Alunos mostra quantos participantes estão cadastrados na turma.',
    route: '__turma__',
  },
  {
    target: "[data-tour='turma-add-student']",
    section: 'Aba Alunos',
    icon: '👤',
    title: 'Adicionar Alunos',
    description:
      'Preencha nome, CPF, função e tipo de curso (Formação ou Reciclagem) para adicionar um aluno à turma. O sistema reconhece automaticamente alunos já cadastrados pelo CPF e sugere o tipo de curso com base no histórico.',
    tip: 'Use o botão Importar (planilha Excel/CSV) para adicionar vários alunos de uma vez — ideal para turmas grandes.',
    route: '__turma__',
  },
  {
    target: "[data-tour='turma-student-table']",
    section: 'Aba Alunos',
    icon: '👤',
    title: 'Lista de Alunos — Ações',
    description:
      'A tabela lista todos os participantes com nome, CPF e tipo de curso. Os botões de ação permitem editar (lápis) ou excluir (lixeira — requer duplo clique para confirmar). O ícone verde ao lado do nome indica que o PDF já foi gerado.',
    tip: 'Use os botões da barra superior para ordenar por nome (A→Z) e exportar a lista em planilha Excel.',
    route: '__turma__',
  },
  {
    target: "[data-tour='turma-gerar-todos']",
    section: 'Certificados',
    icon: '📜',
    title: 'Geração de Certificados em Lote',
    description:
      'Na aba Certificados você tem três opções: "Todos em 1 PDF" gera um documento único com todos os certificados, "ZIP (PDFs individuais)" cria um arquivo compactado com um PDF por aluno, e "Lista de Presença" gera uma lista formal do treinamento com espaço para assinatura.',
    tip: 'Cada certificado inclui QR Code com os dados do treinamento. Clique em "Preview" ao lado de um aluno para ver a visualização do certificado antes de gerar.',
    route: '__turma__',
    activateTab: 'turma:certificados',
  },
  {
    target: "[data-tour='turma-config-empresa']",
    section: 'Configurações da Turma',
    icon: '⚙️',
    title: 'Alterar Empresa Vinculada',
    description:
      'Na aba Configurações da turma você pode trocar a empresa contratante. Clique em "Alterar" para abrir o seletor de empresas com busca em tempo real. Selecione "Sem empresa" para desvincular.',
    tip: 'As alterações só são salvas quando você clicar em "Salvar Alterações" no final da página.',
    route: '__turma__',
    activateTab: 'turma:configuracoes',
  },
  {
    target: "[data-tour='turma-conteudos']",
    section: 'Configurações da Turma',
    icon: '⚙️',
    title: 'Conteúdos Ministrados e Instrutores',
    description:
      'Selecione os conteúdos do treinamento (combate a incêndio, evacuação, etc.) clicando nos itens. Use "Selecionar Todos" ou "Limpar" para seleção em massa. Você pode adicionar conteúdos personalizados no campo de texto abaixo da grade.',
    tip: 'Logo abaixo dos conteúdos está a seção de Responsáveis/Instrutores — selecione quem ministrou o curso para que o nome apareça nos certificados.',
    route: '__turma__',
    activateTab: 'turma:configuracoes',
  },

  // ═══════════════════════════════════════════════════════════════════
  // SECTION 5 — ALUNOS (route: /alunos)
  // ═══════════════════════════════════════════════════════════════════
  {
    target: "[data-tour='alunos-search']",
    section: 'Alunos',
    icon: '👥',
    title: 'Busca e Filtros de Alunos',
    description:
      'Busque por nome ou CPF para encontrar qualquer aluno cadastrado. Os filtros de validade (Todos, Válido, Vencendo, Vencido) facilitam identificar quem precisa de reciclagem. O contador mostra o resultado da busca.',
    route: '/alunos',
  },
  {
    target: "[data-tour='alunos-lista']",
    section: 'Alunos',
    icon: '👥',
    title: 'Histórico e Reimpressão de Certificados',
    description:
      'Cada aluno exibe nome, CPF e o badge de origem (banco de dados, turmas locais ou ambos). Clique em um aluno para expandir o histórico detalhado — aqui você vê cada curso realizado com data, carga horária, empresa e validade. O botão "Reimprimir" permite gerar novamente qualquer certificado anterior.',
    tip: 'Alunos marcados como "ambos" aparecem tanto no banco de dados quanto nas turmas locais — seus históricos são combinados automaticamente.',
    route: '/alunos',
  },

  // ═══════════════════════════════════════════════════════════════════
  // SECTION 6 — CONFIGURAÇÕES (route: /configuracoes)
  // ═══════════════════════════════════════════════════════════════════
  {
    target: "[data-tour='config-tabs']",
    section: 'Configurações',
    icon: '⚙️',
    title: 'Abas de Configurações',
    description:
      'As configurações estão divididas em quatro abas: Empresas (cadastrar clientes), Modelos de Certificado (criar layouts personalizados), Sistema (dados do instrutor e padrões) e Backup (exportar/importar o banco de dados).',
    route: '/configuracoes',
  },
  {
    target: "[data-tour='config-sistema-form']",
    section: 'Configurações',
    icon: '⚙️',
    title: 'Dados do Sistema e Instrutor',
    description:
      'Preencha aqui o nome da empresa, nome do instrutor, cidade padrão, estado (UF) e carga horária padrão. Esses valores são pré-preenchidos automaticamente ao criar novas turmas e aparecem em todos os certificados emitidos.',
    tip: 'Configure esses dados antes de criar a primeira turma para que os PDFs sejam gerados com as informações corretas.',
    route: '/configuracoes',
    activateTab: 'settings:sistema',
  },
  {
    target: "[data-tour='config-empresas-content']",
    section: 'Configurações',
    icon: '🏢',
    title: 'Aba Empresas — Gestão de Clientes',
    description:
      'Cadastre aqui todas as empresas contratantes: nome, CNPJ, responsável, telefone e e-mail. As empresas cadastradas ficam disponíveis para seleção ao criar ou editar turmas. Você pode editar e excluir registros pela tabela abaixo.',
    tip: 'Exporte a lista de empresas em Excel clicando no botão de exportação na tabela. Empresas excluídas não afetam as turmas que já as tinham vinculadas.',
    route: '/configuracoes',
    activateTab: 'settings:empresas',
  },
  {
    target: "[data-tour='config-modelos-grid']",
    section: 'Configurações',
    icon: '🖼️',
    title: 'Modelos de Certificado — Galeria',
    description:
      'Aqui ficam todos os templates disponíveis para os certificados. Clique em um card para selecioná-lo. Passe o mouse sobre qualquer modelo para revelar dois botões ocultos: "Personalizar" (engrenagem dourada) abre o editor de posições e cores, e o ícone de lixeira remove modelos personalizados.',
    tip: 'O modelo oficial não pode ser excluído. Você pode criar quantos modelos personalizados quiser com suas próprias imagens de frente e verso.',
    route: '/configuracoes',
    activateTab: 'settings:modelos',
  },
  {
    target: "[data-tour='config-modelos-add']",
    section: 'Configurações',
    icon: '🖼️',
    title: 'Personalizar Posições e Cores — Editor',
    description:
      'O botão "Personalizar" (visível ao passar o mouse sobre um modelo) abre o editor completo. Nele você ajusta a posição Y de cada texto, tamanho da fonte, cor e família tipográfica para frente e verso — com preview em tempo real à direita. Use "Redefinir" para voltar aos padrões.',
    tip: 'Abaixo da galeria, o formulário "Adicionar Novo Modelo" permite criar um template próprio: dê um nome e faça upload das imagens de frente e verso (PNG recomendado).',
    route: '/configuracoes',
    activateTab: 'settings:modelos',
  },
  {
    target: "[data-tour='config-backup-section']",
    section: 'Configurações',
    icon: '💾',
    title: 'Backup e Restauração do Banco',
    description:
      'Na aba Backup você pode exportar o banco SQLite completo para um arquivo .db no seu computador — clique em "Criar Backup" e escolha onde salvar. Para restaurar, clique em "Restaurar Backup", selecione o arquivo e confirme. Atenção: restaurar substitui todos os dados atuais.',
    tip: 'Faça backup regularmente! Os dados são armazenados localmente no seu computador. Um backup protege contra perda acidental de informações.',
    route: '/configuracoes',
    activateTab: 'settings:backup',
  },

  // ═══════════════════════════════════════════════════════════════════
  // SECTION 7 — AJUDA (route: /configuracoes › sistema)
  // ═══════════════════════════════════════════════════════════════════
  {
    target: "[data-tour='tour-restart-btn']",
    section: 'Ajuda',
    icon: '❓',
    title: 'Ver o Guia Novamente + Busca de Ajuda',
    description:
      'Este botão reinicia o tour interativo a qualquer momento. E lembre-se: o botão "Ajuda" (canto inferior direito da tela) ou o atalho Ctrl+K abrem a busca de ajuda rápida — pesquise qualquer funcionalidade e o sistema vai te levar até ela.',
    tip: 'O guia sempre pode ser iniciado a qualquer momento, independente de quantas vezes já foi visto.',
    route: '/configuracoes',
    activateTab: 'settings:sistema',
  },
];

export default TOUR_STEPS;
