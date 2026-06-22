import { triggerTourStart } from '../Tour/TourEngine';

export interface HelpEntry {
  id: string;
  category: string;
  icon: string;
  title: string;
  description: string;
  tags: string[];
  route?: string;
  routeState?: Record<string, string>;
  action?: () => void;
  featured?: boolean;
}

// ── All help entries ──────────────────────────────────────────────────────────

const ENTRIES: HelpEntry[] = [
  // ═══════════════════════════════════════════════════════════════════
  // AÇÕES RÁPIDAS (always featured)
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'action-nova-turma',
    category: 'Ações Rápidas',
    icon: '➕',
    title: 'Criar nova turma',
    description: 'Registrar um treinamento: empresa, data, tipo, validade e alunos',
    tags: ['novo', 'criar', 'registrar', 'treinamento', 'formação', 'reciclagem', 'brigada'],
    route: '/turma/nova',
    featured: true,
  },
  {
    id: 'action-dashboard',
    category: 'Ações Rápidas',
    icon: '📊',
    title: 'Ir para o Dashboard',
    description: 'Painel com indicadores, gráficos e alertas do sistema',
    tags: ['painel', 'início', 'home', 'overview', 'estatísticas', 'números', 'resumo'],
    route: '/dashboard',
    featured: true,
  },
  {
    id: 'action-alunos',
    category: 'Ações Rápidas',
    icon: '👥',
    title: 'Pesquisar alunos',
    description: 'Buscar por nome ou CPF e ver histórico completo de cursos',
    tags: ['buscar aluno', 'pesquisar', 'cpf', 'nome', 'histórico', 'participante'],
    route: '/alunos',
    featured: true,
  },
  {
    id: 'action-configuracoes',
    category: 'Ações Rápidas',
    icon: '⚙️',
    title: 'Abrir Configurações',
    description: 'Dados do instrutor, empresa, modelos de certificado e backup',
    tags: ['preferências', 'ajustes', 'sistema', 'opções', 'instrutor'],
    route: '/configuracoes',
    featured: true,
  },
  {
    id: 'action-tour',
    category: 'Ações Rápidas',
    icon: '🗺️',
    title: 'Iniciar tour guiado',
    description: 'Ver o guia interativo passo a passo de todas as funcionalidades',
    tags: ['ajuda', 'tutorial', 'guia', 'aprender', 'como usar', 'apresentação'],
    action: triggerTourStart,
    featured: true,
  },

  // ═══════════════════════════════════════════════════════════════════
  // NOVA TURMA / WIZARD
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'turma-criar',
    category: 'Nova Turma',
    icon: '🎓',
    title: 'Como criar uma turma (passo a passo)',
    description: 'Wizard com 4 etapas: Empresa → Dados do Curso → Alunos → Revisão',
    tags: ['criar turma', 'nova turma', 'registrar', 'brigada', 'incêndio', 'formulário', 'wizard', 'passo a passo'],
    route: '/turma/nova',
  },
  {
    id: 'turma-passo-empresa',
    category: 'Nova Turma',
    icon: '🏢',
    title: 'Etapa 1 — Selecionar Empresa',
    description: 'Escolha a empresa contratante. Pode deixar em branco e vincular depois na aba Configurações da turma',
    tags: ['empresa', 'contratante', 'cliente', 'passo 1', 'etapa 1', 'selecionar'],
    route: '/turma/nova',
  },
  {
    id: 'turma-passo-curso',
    category: 'Nova Turma',
    icon: '📅',
    title: 'Etapa 2 — Dados do Curso',
    description: 'Preencha cidade, estado, data, carga horária e validade em meses dos certificados',
    tags: ['cidade', 'estado', 'data', 'carga horária', 'validade', 'meses', 'passo 2', 'etapa 2'],
    route: '/turma/nova',
  },
  {
    id: 'turma-passo-alunos',
    category: 'Nova Turma',
    icon: '👤',
    title: 'Etapa 3 — Adicionar Alunos',
    description: 'Insira alunos individualmente ou importe planilha Excel/CSV',
    tags: ['alunos', 'passo 3', 'etapa 3', 'importar', 'adicionar', 'planilha'],
    route: '/turma/nova',
  },
  {
    id: 'turma-passo-revisao',
    category: 'Nova Turma',
    icon: '✅',
    title: 'Etapa 4 — Revisão e Salvar',
    description: 'Confira todos os dados antes de salvar. Pode voltar a qualquer etapa anterior',
    tags: ['revisão', 'conferir', 'salvar turma', 'confirmar', 'passo 4', 'etapa 4'],
    route: '/turma/nova',
  },

  // ═══════════════════════════════════════════════════════════════════
  // TURMAS — GERENCIAMENTO
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'turma-filtrar',
    category: 'Turmas',
    icon: '🔎',
    title: 'Filtrar e buscar turmas',
    description: 'Pesquisar por empresa, cidade, mês de realização ou empresa específica',
    tags: ['pesquisar turma', 'filtro', 'busca', 'encontrar', 'mês', 'empresa'],
    route: '/',
  },
  {
    id: 'turma-visualizacao',
    category: 'Turmas',
    icon: '👁️',
    title: 'Alternar modo de visualização',
    description: 'Mudar entre grade (cards visuais) e lista (tabela compacta)',
    tags: ['grade', 'lista', 'cards', 'tabela', 'layout', 'visualização', 'modo', 'grid'],
    route: '/',
  },
  {
    id: 'turma-status-validade',
    category: 'Turmas',
    icon: '🚦',
    title: 'Status de validade — cores dos cards',
    description: 'Verde = válido · Amarelo = vence em ≤30 dias · Vermelho = vencido. O brilho do card muda conforme o status',
    tags: ['validade', 'vencimento', 'vencido', 'vencendo', 'prazo', 'status', 'expirado', 'verde', 'amarelo', 'vermelho', 'cor', 'glow'],
    route: '/',
  },
  {
    id: 'turma-editar',
    category: 'Turmas',
    icon: '✏️',
    title: 'Editar turma',
    description: 'Alterar empresa, data, cidade, tipo, validade e outros dados do treinamento',
    tags: ['editar', 'alterar', 'modificar', 'corrigir', 'atualizar', 'mudar', 'dados turma'],
    route: '/',
  },
  {
    id: 'turma-duplicar',
    category: 'Turmas',
    icon: '📋',
    title: 'Duplicar turma',
    description: 'Criar cópia com os mesmos dados, mas sem alunos — ideal para treinamentos recorrentes',
    tags: ['duplicar', 'copiar', 'clonar', 'reaproveitar', 'recorrente', 'mesmo cliente'],
    route: '/',
  },
  {
    id: 'turma-excluir',
    category: 'Turmas',
    icon: '🗑️',
    title: 'Excluir turma',
    description: 'Remover permanentemente uma turma (exige senha de administrador)',
    tags: ['excluir', 'apagar', 'deletar', 'remover', 'senha', 'administrador'],
    route: '/',
  },
  {
    id: 'turma-sidebar',
    category: 'Turmas',
    icon: '⚡',
    title: 'Acesso rápido pela barra lateral',
    description: 'A sidebar lista as turmas mais recentes com busca integrada para acesso instantâneo',
    tags: ['sidebar', 'lateral', 'atalho', 'rápido', 'recentes', 'acesso direto'],
    route: '/',
  },

  // ═══════════════════════════════════════════════════════════════════
  // TURMA — ABA ALUNOS
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'aluno-adicionar',
    category: 'Aba Alunos (Turma)',
    icon: '👤',
    title: 'Adicionar aluno à turma',
    description: 'Inserir participante com nome, CPF, função e tipo de curso (Formação ou Reciclagem)',
    tags: ['adicionar', 'novo aluno', 'inserir', 'cadastrar', 'cpf', 'nome', 'função', 'cargo'],
    route: '/',
  },
  {
    id: 'aluno-cpf-lookup',
    category: 'Aba Alunos (Turma)',
    icon: '🔍',
    title: 'CPF — reconhecimento automático do histórico',
    description: 'Ao digitar um CPF válido completo, o sistema busca o histórico e sugere automaticamente Formação ou Reciclagem',
    tags: ['cpf', 'automático', 'histórico', 'sugestão', 'formação', 'reciclagem', 'busca cpf', 'reconhecimento'],
    route: '/',
  },
  {
    id: 'aluno-importar',
    category: 'Aba Alunos (Turma)',
    icon: '📥',
    title: 'Importar alunos por planilha Excel/CSV',
    description: 'Carregar arquivo .xlsx ou .csv com vários alunos de uma só vez — ideal para turmas grandes',
    tags: ['importar', 'planilha', 'excel', 'xlsx', 'csv', 'importação', 'lote', 'massa', 'vários'],
    route: '/',
  },
  {
    id: 'aluno-tabela-ordenar',
    category: 'Aba Alunos (Turma)',
    icon: '↕️',
    title: 'Ordenar e exportar lista de alunos',
    description: 'O botão de ordenação alterna: sem ordenação → A→Z → Z→A. O botão de exportação baixa planilha Excel',
    tags: ['ordenar', 'order', 'a-z', 'z-a', 'exportar', 'excel', 'planilha', 'download', 'lista'],
    route: '/',
  },
  {
    id: 'aluno-editar-rapido',
    category: 'Aba Alunos (Turma)',
    icon: '✏️',
    title: 'Edição rápida de aluno (modal)',
    description: 'Clique no ícone de lápis na linha do aluno para abrir o modal de edição rápida (nome, CPF, tipo de curso)',
    tags: ['editar aluno', 'modal', 'rapido', 'lápis', 'ícone', 'nome', 'cpf', 'tipo'],
    route: '/',
  },
  {
    id: 'aluno-excluir-duplo',
    category: 'Aba Alunos (Turma)',
    icon: '🗑️',
    title: 'Excluir aluno — duplo clique de segurança',
    description: 'O 1º clique destaca o botão em vermelho. O 2º clique (em até 3 segundos) confirma a exclusão. Após 3s, o botão reseta',
    tags: ['excluir aluno', 'lixeira', 'deletar', 'confirmar', 'duplo clique', 'segurança', 'remover'],
    route: '/',
  },
  {
    id: 'aluno-busca-turma',
    category: 'Aba Alunos (Turma)',
    icon: '🔎',
    title: 'Buscar aluno dentro da turma',
    description: 'Com 5 ou mais alunos, aparece campo de busca acima da tabela para filtrar por nome ou CPF',
    tags: ['buscar', 'filtrar', 'nome', 'cpf', 'pesquisar na turma', 'campo busca'],
    route: '/',
  },
  {
    id: 'aluno-pdf-badge',
    category: 'Aba Alunos (Turma)',
    icon: '✅',
    title: 'Indicador de PDF gerado',
    description: 'Ícone verde aparece ao lado do nome dos alunos que já tiveram o certificado gerado na sessão atual',
    tags: ['pdf gerado', 'certificado', 'ícone verde', 'indicador', 'badge', 'gerado'],
    route: '/',
  },

  // ═══════════════════════════════════════════════════════════════════
  // TURMA — ABA CERTIFICADOS
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'cert-gerar-pdf',
    category: 'Certificados',
    icon: '📄',
    title: 'Gerar certificado individual em PDF',
    description: 'Na aba Certificados da turma, clique em "Gerar PDF" ao lado do aluno desejado',
    tags: ['gerar', 'pdf', 'certificado', 'individual', 'imprimir', 'emitir', 'documento', 'aba certificados'],
    route: '/',
  },
  {
    id: 'cert-preview',
    category: 'Certificados',
    icon: '👁️',
    title: 'Visualizar certificado antes de gerar',
    description: 'Clique em "Preview" ao lado de um aluno na aba Certificados para ver frente e verso antes de gerar o PDF',
    tags: ['preview', 'visualizar', 'pré-visualização', 'frente', 'verso', 'antes de gerar', 'conferir'],
    route: '/',
  },
  {
    id: 'cert-zip',
    category: 'Certificados',
    icon: '📦',
    title: 'Baixar todos os certificados em ZIP',
    description: 'Gera um PDF por aluno e compacta tudo em um arquivo .zip para download',
    tags: ['zip', 'lote', 'todos', 'compactar', 'download', 'massa', 'bulk', 'pdfs'],
    route: '/',
  },
  {
    id: 'cert-unico-pdf',
    category: 'Certificados',
    icon: '📚',
    title: 'Gerar todos em um único PDF',
    description: 'Concatena todos os certificados da turma em um só documento PDF — ideal para imprimir de uma vez',
    tags: ['único', 'um pdf', 'todos', 'concatenar', 'lote', 'compilar', 'documento único'],
    route: '/',
  },
  {
    id: 'cert-lista-presenca',
    category: 'Certificados',
    icon: '📋',
    title: 'Gerar lista de presença do treinamento',
    description: 'Cria documento formal com nome, CPF e espaço para assinatura. Inclui cabeçalho com dados do curso',
    tags: ['lista presença', 'presença', 'formal', 'assinatura', 'documento', 'registro', 'lista alunos'],
    route: '/',
  },
  {
    id: 'cert-qrcode',
    category: 'Certificados',
    icon: '📱',
    title: 'QR Code automático nos certificados',
    description: 'Cada certificado gerado inclui QR Code automático com dados do treinamento para verificação',
    tags: ['qr code', 'qrcode', 'validação', 'verificação', 'código', 'scanear', 'automático'],
    route: '/',
  },
  {
    id: 'cert-reprint',
    category: 'Certificados',
    icon: '🔁',
    title: 'Reimprimir certificado anterior',
    description: 'Na página de Alunos, expanda o histórico e clique em "Reimprimir" — escolha o modelo e gere o PDF novamente',
    tags: ['reimprimir', 'reemitir', 'segunda via', 'histórico', 'anterior', 'impressão'],
    route: '/alunos',
  },
  {
    id: 'cert-reprint-modelo',
    category: 'Certificados',
    icon: '🖼️',
    title: 'Escolher modelo ao reimprimir',
    description: 'Ao reimprimir, o modal permite selecionar qual template usar e mostra preview de frente e verso antes de gerar',
    tags: ['reimprimir', 'modelo', 'template', 'escolher', 'preview', 'frente', 'verso'],
    route: '/alunos',
  },

  // ═══════════════════════════════════════════════════════════════════
  // TURMA — ABA CONFIGURAÇÕES
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'turma-config-empresa',
    category: 'Configurações da Turma',
    icon: '🏢',
    title: 'Trocar empresa vinculada à turma',
    description: 'Na aba Configurações da turma, clique em "Alterar" para trocar ou desvincular a empresa contratante',
    tags: ['trocar empresa', 'alterar empresa', 'vincular', 'desvincular', 'sem empresa', 'contratante'],
    route: '/',
  },
  {
    id: 'turma-config-conteudos',
    category: 'Configurações da Turma',
    icon: '📝',
    title: 'Conteúdos ministrados do treinamento',
    description: 'Selecione os tópicos (combate a incêndio, evacuação, etc.). Use "Selecionar Todos" ou "Limpar" para seleção em massa',
    tags: ['conteúdos', 'tópicos', 'incêndio', 'evacuação', 'primeiros socorros', 'seleção', 'selecionar todos', 'limpar'],
    route: '/',
  },
  {
    id: 'turma-config-conteudo-personalizado',
    category: 'Configurações da Turma',
    icon: '✍️',
    title: 'Adicionar conteúdo personalizado',
    description: 'No campo "Novo conteúdo ministrado..." adicione tópicos extras que não estão na lista padrão',
    tags: ['conteúdo personalizado', 'adicionar tópico', 'novo conteúdo', 'customizar', 'personalizar'],
    route: '/',
  },
  {
    id: 'turma-config-instrutores',
    category: 'Configurações da Turma',
    icon: '👨‍🏫',
    title: 'Selecionar responsáveis / instrutores',
    description: 'Abaixo dos conteúdos, selecione quem ministrou o curso. Nome, SRTE e CPF do instrutor aparecem nos certificados',
    tags: ['instrutor', 'responsável', 'selecionar instrutor', 'srte', 'cpf instrutor', 'brigada', 'certificado instrutor'],
    route: '/',
  },
  {
    id: 'turma-config-texto-legal',
    category: 'Configurações da Turma',
    icon: '⚖️',
    title: 'Texto legal e normativo',
    description: 'Campo opcional para inserir a norma técnica (NR 23, IT-16, etc.) que embasou o treinamento — aparece nos certificados',
    tags: ['texto legal', 'normativo', 'nr', 'nr23', 'it-16', 'norma', 'regulamentação', 'lei'],
    route: '/',
  },

  // ═══════════════════════════════════════════════════════════════════
  // ALUNOS (página principal)
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'aluno-buscar',
    category: 'Alunos',
    icon: '🔎',
    title: 'Buscar aluno por CPF ou nome',
    description: 'Na página Alunos, encontre qualquer participante cadastrado e consulte seu histórico completo de cursos',
    tags: ['buscar', 'pesquisar', 'cpf', 'nome', 'localizar', 'encontrar aluno'],
    route: '/alunos',
  },
  {
    id: 'aluno-historico',
    category: 'Alunos',
    icon: '📜',
    title: 'Ver histórico completo de cursos',
    description: 'Clique no aluno para expandir e ver todos os cursos com data, carga horária, empresa, tipo e status de validade',
    tags: ['histórico', 'cursos anteriores', 'formação', 'reciclagem', 'cronologia', 'registro', 'expandir'],
    route: '/alunos',
  },
  {
    id: 'aluno-formacao-reciclagem',
    category: 'Alunos',
    icon: '🔄',
    title: 'Formação vs Reciclagem — diferença',
    description: 'O sistema sugere automaticamente o tipo com base no histórico: primeiro curso = Formação, renovações = Reciclagem',
    tags: ['formação', 'reciclagem', 'tipo', 'diferença', 'automático', 'sugestão', 'cpf', 'histórico'],
    route: '/alunos',
  },
  {
    id: 'aluno-validade',
    category: 'Alunos',
    icon: '⏰',
    title: 'Filtrar alunos por validade do certificado',
    description: 'Use os botões de filtro (Válido, Vencendo, Vencido) para identificar quem precisa de reciclagem',
    tags: ['validade', 'vencimento', 'filtro', 'vencendo', 'vencido', 'prazo', 'reciclagem', 'renovar'],
    route: '/alunos',
  },
  {
    id: 'aluno-badge-origem',
    category: 'Alunos',
    icon: '🏷️',
    title: 'Badge de origem do aluno',
    description: 'Cada aluno exibe: "histórico" (só no banco), "em turma" (só local), ou "histórico + turma" (ambos)',
    tags: ['origem', 'badge', 'banco de dados', 'turma local', 'histórico', 'em turma', 'ambos'],
    route: '/alunos',
  },

  // ═══════════════════════════════════════════════════════════════════
  // EMPRESAS
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'emp-cadastrar',
    category: 'Empresas',
    icon: '🏢',
    title: 'Cadastrar empresa',
    description: 'Registrar nome, CNPJ, responsável, telefone e e-mail da empresa contratante',
    tags: ['cadastrar empresa', 'nova empresa', 'adicionar', 'cnpj', 'cliente', 'contratante', 'razão social'],
    route: '/configuracoes',
    routeState: { tab: 'empresas' },
  },
  {
    id: 'emp-editar',
    category: 'Empresas',
    icon: '✏️',
    title: 'Editar dados de uma empresa',
    description: 'Clique no ícone de lápis na tabela de empresas para atualizar nome, CNPJ, responsável, telefone ou e-mail',
    tags: ['editar empresa', 'alterar', 'atualizar', 'modificar', 'cnpj', 'dados empresa'],
    route: '/configuracoes',
    routeState: { tab: 'empresas' },
  },
  {
    id: 'emp-excluir',
    category: 'Empresas',
    icon: '🗑️',
    title: 'Excluir empresa cadastrada',
    description: 'Remover uma empresa do cadastro. As turmas que já tinham esta empresa não são afetadas',
    tags: ['excluir empresa', 'deletar', 'remover empresa', 'apagar'],
    route: '/configuracoes',
    routeState: { tab: 'empresas' },
  },
  {
    id: 'emp-exportar',
    category: 'Empresas',
    icon: '📤',
    title: 'Exportar lista de empresas',
    description: 'Baixar planilha Excel com todas as empresas cadastradas no sistema',
    tags: ['exportar', 'planilha', 'excel', 'lista empresas', 'download', 'baixar'],
    route: '/configuracoes',
    routeState: { tab: 'empresas' },
  },

  // ═══════════════════════════════════════════════════════════════════
  // MODELOS DE CERTIFICADO
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'cert-modelo-selecionar',
    category: 'Modelos de Certificado',
    icon: '🖼️',
    title: 'Selecionar modelo de certificado',
    description: 'Na aba Modelos, clique em um template para selecioná-lo. O modelo ativo é usado em todos os certificados gerados',
    tags: ['modelo', 'template', 'selecionar', 'ativo', 'escolher', 'certificado'],
    route: '/configuracoes',
    routeState: { tab: 'modelos' },
  },
  {
    id: 'cert-modelo-personalizar',
    category: 'Modelos de Certificado',
    icon: '🎨',
    title: 'Personalizar posições e cores do certificado',
    description: 'Passe o mouse sobre um modelo para revelar o botão "Personalizar" (engrenagem dourada). Abre editor com controles de posição Y, tamanho de fonte, cor e tipografia para frente e verso',
    tags: ['personalizar', 'personalização', 'posição', 'fonte', 'cor', 'editor', 'hover', 'engrenagem', 'customizar', 'escondido', 'oculto'],
    route: '/configuracoes',
    routeState: { tab: 'modelos' },
  },
  {
    id: 'cert-modelo-editor-frente',
    category: 'Modelos de Certificado',
    icon: '🎨',
    title: 'Editor — ajustes da Frente do certificado',
    description: 'No editor (Personalizar), a aba Frente permite ajustar: posição Y do "Certificamos que", nome do aluno, corpo do texto e linha de cidade/data. Cada elemento tem controles de posição, tamanho, cor e fonte',
    tags: ['frente', 'editor frente', 'certificamos que', 'nome aluno', 'corpo texto', 'posição y', 'fonte', 'cor'],
    route: '/configuracoes',
    routeState: { tab: 'modelos' },
  },
  {
    id: 'cert-modelo-editor-verso',
    category: 'Modelos de Certificado',
    icon: '🎨',
    title: 'Editor — ajustes do Verso do certificado',
    description: 'No editor, a aba Verso controla: posição X das colunas esquerda e direita, posição e estilo da lista de conteúdos, e carga horária',
    tags: ['verso', 'editor verso', 'colunas', 'conteúdos verso', 'carga horária verso', 'posição x'],
    route: '/configuracoes',
    routeState: { tab: 'modelos' },
  },
  {
    id: 'cert-modelo-preview-tempo-real',
    category: 'Modelos de Certificado',
    icon: '👁️',
    title: 'Preview em tempo real no editor',
    description: 'O editor exibe à direita uma pré-visualização com aluno exemplo que atualiza em tempo real conforme você ajusta os controles',
    tags: ['preview', 'tempo real', 'visualização', 'editor', 'exemplo', 'aluno exemplo'],
    route: '/configuracoes',
    routeState: { tab: 'modelos' },
  },
  {
    id: 'cert-modelo-redefinir',
    category: 'Modelos de Certificado',
    icon: '↩️',
    title: 'Redefinir ajustes do modelo para padrão',
    description: 'No editor, o botão "Redefinir" (ícone de seta circular) reverte todos os ajustes de posição e cor de volta ao padrão original',
    tags: ['redefinir', 'resetar', 'padrão', 'desfazer', 'voltar', 'default'],
    route: '/configuracoes',
    routeState: { tab: 'modelos' },
  },
  {
    id: 'cert-modelo-adicionar',
    category: 'Modelos de Certificado',
    icon: '➕',
    title: 'Adicionar modelo com imagem própria',
    description: 'Abaixo da galeria, preencha o nome e faça upload das imagens de Frente e Verso (PNG) para criar um template visual personalizado',
    tags: ['adicionar modelo', 'upload', 'frente', 'verso', 'imagem', 'png', 'personalizado', 'custom'],
    route: '/configuracoes',
    routeState: { tab: 'modelos' },
  },
  {
    id: 'cert-modelo-excluir',
    category: 'Modelos de Certificado',
    icon: '🗑️',
    title: 'Excluir modelo personalizado',
    description: 'Passe o mouse sobre o modelo na galeria para revelar o ícone de lixeira (vermelho, canto superior direito). O modelo oficial não pode ser excluído',
    tags: ['excluir modelo', 'apagar template', 'remover modelo', 'lixeira', 'hover', 'canto'],
    route: '/configuracoes',
    routeState: { tab: 'modelos' },
  },

  // ═══════════════════════════════════════════════════════════════════
  // CONFIGURAÇÕES — SISTEMA
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'cfg-instrutor',
    category: 'Configurações',
    icon: '👤',
    title: 'Definir nome do instrutor',
    description: 'O nome definido aqui aparece automaticamente em todos os certificados emitidos',
    tags: ['instrutor', 'nome', 'responsável', 'assinatura', 'certificado', 'dados padrão'],
    route: '/configuracoes',
    routeState: { tab: 'sistema' },
  },
  {
    id: 'cfg-empresa-padrao',
    category: 'Configurações',
    icon: '🏢',
    title: 'Nome da empresa nos PDFs',
    description: 'Personalizar o nome da empresa que aparece nos certificados gerados',
    tags: ['empresa certificado', 'nome empresa', 'personalizar', 'pdf', 'display', 'cabeçalho'],
    route: '/configuracoes',
    routeState: { tab: 'sistema' },
  },
  {
    id: 'cfg-cidade-padrao',
    category: 'Configurações',
    icon: '📍',
    title: 'Cidade e estado padrão',
    description: 'Pré-preencher automaticamente cidade e UF ao criar novas turmas',
    tags: ['cidade', 'estado', 'uf', 'padrão', 'localização', 'preenchimento', 'automático'],
    route: '/configuracoes',
    routeState: { tab: 'sistema' },
  },
  {
    id: 'cfg-carga-horaria',
    category: 'Configurações',
    icon: '⏱️',
    title: 'Carga horária padrão',
    description: 'Valor default de horas que é pré-preenchido ao criar novas turmas',
    tags: ['carga horária', 'horas', 'duração', 'padrão', 'horas aula', 'workload'],
    route: '/configuracoes',
    routeState: { tab: 'sistema' },
  },
  {
    id: 'cfg-dados-teste',
    category: 'Configurações',
    icon: '🧪',
    title: 'Carregar dados de demonstração',
    description: 'Popular o sistema com empresas, alunos e turmas de exemplo para explorar todas as funcionalidades',
    tags: ['dados teste', 'demonstração', 'demo', 'exemplo', 'seed', 'popular', 'teste'],
    route: '/configuracoes',
    routeState: { tab: 'sistema' },
  },

  // ═══════════════════════════════════════════════════════════════════
  // BACKUP
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'cfg-backup',
    category: 'Backup',
    icon: '💾',
    title: 'Fazer backup do banco de dados',
    description: 'Exportar cópia do banco SQLite para arquivo .db no seu computador — escolha onde salvar',
    tags: ['backup', 'salvar dados', 'exportar banco', 'cópia segurança', 'exportar', 'db', 'sqlite'],
    route: '/configuracoes',
    routeState: { tab: 'backup' },
  },
  {
    id: 'cfg-restaurar',
    category: 'Backup',
    icon: '🔄',
    title: 'Restaurar backup do banco',
    description: 'Importar arquivo .db para recuperar dados de uma cópia anterior. Atenção: substitui todos os dados atuais',
    tags: ['restaurar', 'importar banco', 'recuperar', 'restore', 'backup', 'db', 'cuidado'],
    route: '/configuracoes',
    routeState: { tab: 'backup' },
  },
  {
    id: 'cfg-backup-frequencia',
    category: 'Backup',
    icon: '📅',
    title: 'Quando fazer backup?',
    description: 'Recomendado: antes de reinstalar, após criar muitas turmas, ou semanalmente. Os dados ficam apenas no seu computador',
    tags: ['frequência backup', 'quando', 'recomendação', 'periodicidade', 'boas práticas'],
    route: '/configuracoes',
    routeState: { tab: 'backup' },
  },

  // ═══════════════════════════════════════════════════════════════════
  // DASHBOARD
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'dash-indicadores',
    category: 'Dashboard',
    icon: '📊',
    title: 'Indicadores e números do sistema',
    description: 'Total de turmas, alunos treinados, empresas cadastradas e certificados emitidos',
    tags: ['indicadores', 'kpi', 'total', 'números', 'quantidade', 'resumo', 'cards'],
    route: '/dashboard',
  },
  {
    id: 'dash-grafico',
    category: 'Dashboard',
    icon: '📈',
    title: 'Gráfico de treinamentos mensais',
    description: 'Evolução dos treinamentos realizados nos últimos 6 meses — alunos por mês',
    tags: ['gráfico', 'histórico', 'mensal', 'evolução', 'meses', 'barras', 'chart'],
    route: '/dashboard',
  },
  {
    id: 'dash-ranking',
    category: 'Dashboard',
    icon: '🏆',
    title: 'Ranking de empresas',
    description: 'Quais empresas têm mais treinamentos e alunos registrados. Medalhas 🥇🥈🥉 para as top 3',
    tags: ['top empresas', 'ranking', 'mais treinamentos', 'comparativo', 'líderes', 'medalha'],
    route: '/dashboard',
  },
  {
    id: 'dash-alertas',
    category: 'Dashboard',
    icon: '⚠️',
    title: 'Alertas de vencimento no Dashboard',
    description: 'Turmas com certificados vencendo em breve ou já vencidos aparecem em destaque na seção de alertas',
    tags: ['alerta', 'vencendo', 'vencido', 'prazo', 'urgente', 'renovar', 'reciclagem', 'notificação'],
    route: '/dashboard',
  },
  {
    id: 'dash-turmas-recentes',
    category: 'Dashboard',
    icon: '🕐',
    title: 'Turmas recentes no Dashboard',
    description: 'O Dashboard exibe as 6 turmas mais recentes com acesso direto — clique para abrir',
    tags: ['turmas recentes', 'acesso direto', 'últimas', 'dashboard', 'recente'],
    route: '/dashboard',
  },
  {
    id: 'dash-tipos-curso',
    category: 'Dashboard',
    icon: '📉',
    title: 'Breakdown de tipos de curso e carga horária',
    description: 'Seção com proporção Formação vs Reciclagem, total de horas de treinamento e quantidade de cursos realizados',
    tags: ['formação', 'reciclagem', 'proporção', 'carga horária total', 'horas', 'breakdown'],
    route: '/dashboard',
  },

  // ═══════════════════════════════════════════════════════════════════
  // AJUDA
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'help-tour',
    category: 'Ajuda',
    icon: '🗺️',
    title: 'Tour interativo do sistema',
    description: 'Guia visual com 28 passos cobrindo cada aba e funcionalidade do sistema',
    tags: ['tour', 'guia', 'tutorial', 'ajuda', 'aprender', 'como usar', 'apresentação', 'passo a passo'],
    action: triggerTourStart,
  },
  {
    id: 'help-atalhos',
    category: 'Ajuda',
    icon: '⌨️',
    title: 'Atalhos de teclado',
    description: 'Ctrl+K — abre esta busca · Esc — fecha · ↑↓ — navega resultados · Enter — seleciona',
    tags: ['atalho', 'teclado', 'shortcut', 'ctrl', 'tecla', 'hotkey', 'ctrl+k'],
    action: () => {},
  },
  {
    id: 'help-offline',
    category: 'Ajuda',
    icon: '💻',
    title: 'Sistema funciona 100% offline',
    description: 'Todos os dados são armazenados localmente no computador — nenhuma conexão com internet é necessária',
    tags: ['offline', 'local', 'internet', 'sem conexão', 'dados locais', 'privacidade', 'segurança'],
    route: '/dashboard',
  },
  {
    id: 'help-retomar-tour',
    category: 'Ajuda',
    icon: '🔁',
    title: 'Reiniciar o tour guiado',
    description: 'Vá em Configurações › Sistema e clique em "Ver guia novamente" para reiniciar o tour a qualquer momento',
    tags: ['reiniciar tour', 'ver novamente', 'guia novamente', 'repetir', 'tour novamente'],
    route: '/configuracoes',
    routeState: { tab: 'sistema' },
  },
];

export default ENTRIES;

// ── Search engine ─────────────────────────────────────────────────────────────

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchEntries(query: string): HelpEntry[] {
  const q = normalize(query);
  if (!q) return ENTRIES.filter((e) => e.featured);

  const words = q.split(' ').filter(Boolean);

  const scored = ENTRIES.map((entry) => {
    const titleN = normalize(entry.title);
    const descN  = normalize(entry.description);
    const tagsN  = entry.tags.map(normalize);

    let score = 0;
    for (const word of words) {
      if (titleN.includes(word))               score += 5;
      if (tagsN.some((t) => t === word))       score += 4;
      if (tagsN.some((t) => t.includes(word))) score += 2;
      if (descN.includes(word))                score += 1;
    }
    return { entry, score };
  });

  return scored
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => entry);
}

export function groupByCategory(entries: HelpEntry[]): { category: string; entries: HelpEntry[] }[] {
  const map = new Map<string, HelpEntry[]>();
  for (const entry of entries) {
    if (!map.has(entry.category)) map.set(entry.category, []);
    map.get(entry.category)!.push(entry);
  }
  return Array.from(map.entries()).map(([category, items]) => ({ category, entries: items }));
}
