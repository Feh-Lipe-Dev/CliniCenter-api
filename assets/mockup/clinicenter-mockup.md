# CliniCenter — Guia de design e especificação de telas

Este documento é a fonte de orientação para qualquer pessoa ou IA que crie mockups, protótipos ou o frontend do CliniCenter. O produto é um sistema web de gestão de clínica médica conectado à API CliniCenter.

As telas devem ser simples de entender, bonitas, responsivas, acessíveis e consistentes entre si. A API e o OpenAPI do repositório são a fonte de verdade para campos, operações e permissões. Não invente funcionalidades, dados ou regras de negócio que não estejam descritos aqui ou no contrato atual da API.

## 1. Princípios de produto

- Interface em português do Brasil (`pt-BR`).
- Priorizar tarefas frequentes da recepção: localizar pacientes, consultar agenda, agendar e atualizar consultas.
- ADMIN e ATENDENTE usam a mesma aplicação, mas veem ações e relatórios conforme suas permissões.
- Não exibir dados clínicos ou pessoais fictícios como se fossem reais. Em protótipos, usar conteúdo claramente demonstrativo.
- Nunca incluir credenciais, tokens ou dados reais de pacientes em mockups, screenshots, prompts ou dados de demonstração.
- Não representar ações como concluídas antes de a API confirmar sucesso.
- Manter a navegação e os controles consistentes em desktop, tablet e celular.
- Evitar gráficos, contagens ou pesquisa global sem dados disponíveis na API. Não simular números como se viessem do servidor.

## 2. Marca e direção visual

### Nome e tom

- Nome do produto na interface: **CliniCenter**.
- Tagline aprovada: **“Sua clínica, conectada.”**
- “API” identifica o serviço técnico; não precisa fazer parte do logotipo ou do título visível da aplicação.
- Tom: profissional, acolhedor, claro e confiável. Evitar linguagem alarmista ou jargão técnico.

### Símbolo

A referência de marca descreve dois “C” conectados, com uma cruz médica em espaço negativo. Usar os arquivos de marca fornecidos pelo projeto quando estiverem disponíveis. Não redesenhar ou afirmar que um símbolo gerado é o logotipo oficial. Se o ativo não estiver disponível, usar temporariamente um wordmark tipográfico simples “CliniCenter”, sem inventar um símbolo proprietário.

### Paleta de cores

Usar tokens semânticos; componentes não devem escolher cores arbitrárias.

| Token | Valor | Uso |
| --- | --- | --- |
| `brand-900` | `#0C2428` | Sidebar, texto ou áreas de marca escuras |
| `brand-700` | `#0B7A75` | Ação primária, foco de marca, links importantes |
| `brand-500` | `#149E9E` | Realce, seleção e hover; não usar como texto pequeno sem verificar contraste |
| `canvas` | `#F4F7F6` | Fundo geral |
| `surface` | `#FFFFFF` | Cards, tabelas, campos e modais |
| `text-primary` | `#1E293B` | Texto e títulos principais |
| `text-secondary` | `#64748B` | Texto auxiliar, rótulos e metadados |
| `border` | `#D8E1E0` | Divisórias, contornos e limites de campos |
| `focus` | `#0B7A75` | Indicador de foco visível |
| `status-scheduled` | `#0369A1` | Consulta agendada |
| `status-completed` | `#15803D` | Consulta realizada |
| `status-cancelled` | `#B91C1C` | Consulta cancelada e erros |
| `status-warning` | `#B45309` | Avisos e confirmações necessárias |

Status sempre deve incluir texto; cor sozinha não comunica estado. Em badges coloridos, escolher texto e fundo com contraste legível. Validar contraste WCAG AA (4.5:1 para texto normal e 3:1 para texto grande e elementos gráficos relevantes).

### Tipografia

- Preferida: Inter; alternativa: fonte sans-serif de sistema.
- Escala sugerida: `12`, `14`, `16`, `18`, `20`, `24`, `30`, `36` px.
- Corpo padrão: 16 px / line-height 1.5.
- Texto de tabela e controles: 14–16 px / line-height 1.4–1.5.
- Título de página: 30 px desktop e 24 px mobile, line-height 1.2, peso 600–700.
- Título de seção: 20 px, line-height 1.3, peso 600.
- Subtítulos: 18 px; texto auxiliar: 14 px; metadados: 12 px.
- Metadados e labels: no mínimo 12 px, sem usar caixa alta extensa.
- Evitar fontes finas, linhas longas e textos de baixo contraste.

## 3. Design system

### Espaçamento, grid e forma

- Base de espaçamento: múltiplos de 4 px (`4`, `8`, `12`, `16`, `24`, `32`, `40`, `48`, `64`).
- Desktop: conteúdo em grid de 12 colunas, largura fluida e limite de leitura confortável.
- Sidebar desktop: cerca de 240 px; pode recolher em larguras intermediárias.
- Tablet: reduzir colunas e priorizar conteúdo; filtros secundários podem ficar em painel recolhível.
- Mobile: uma coluna, navegação em drawer ou barra compacta, ações principais acessíveis sem rolagem horizontal.
- Raio: 8 px para campos/botões; 12 px para cards e modais.
- Bordas discretas; sombras leves apenas para elevação de menus, cards destacados e modais.
- Evitar tabelas que exijam rolagem horizontal no celular. Converter linhas em cards/resumos responsivos, mantendo informação e ações disponíveis.

### Tokens de layout e interação

Usar estes valores como padrão. Ajustes pontuais são permitidos somente quando melhorarem a legibilidade ou a adaptação do conteúdo.

| Grupo | Tokens recomendados |
| --- | --- |
| Breakpoints | `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px` |
| Conteúdo | padding da página `24px` desktop, `16px` tablet, `16px` mobile; largura máxima opcional `1440px` |
| Navegação | sidebar `240px` desktop; sidebar recolhida `72px` quando os rótulos puderem ser acessados |
| Altura de controle | campos e botões padrão `44px`; controles compactos não menores que `36px` |
| Raio | `4px` para chips pequenos, `8px` controles, `12px` cards, `16px` modal grande |
| Elevação | `shadow-sm: 0 1px 3px rgba(15, 23, 42, .08)`; `shadow-md: 0 8px 24px rgba(15, 23, 42, .12)` |
| Movimento | transições entre `120ms` e `200ms`, easing suave; evitar animações decorativas contínuas |
| Camadas | conteúdo `0`, menu/popover `10`, cabeçalho fixo `20`, overlay `30`, modal `40`, toast `50` |

Respeitar `prefers-reduced-motion`; não depender de movimento para comunicar estado. Em celular, filtros devem poder ser recolhidos e a ação principal deve continuar fácil de encontrar. Evitar elementos fixos que cubram campos, mensagens ou botões.

### Componentes e estados

Projetar estes componentes reutilizáveis:

- Botões: primário, secundário, contorno, texto, perigo e ícone com tooltip/label acessível.
- Campos: texto, email, senha com mostrar/ocultar, CPF, data, data/hora e select/autocomplete.
- Navegação: sidebar, drawer mobile, breadcrumb quando útil e indicação clara da página ativa.
- Dados: tabela responsiva, paginação, filtros, badge de status, avatar/identificação por iniciais.
- Feedback: alerta inline, toast, confirmação de ação destrutiva e resumo de erros do formulário.
- Superfícies: card, modal/dialog, menu, skeleton/loading, estado vazio e estado de erro com ação de tentar novamente.

Todo componente interativo deve ter estados normal, hover, focus-visible, pressionado, desabilitado e carregando quando aplicável. Não depender apenas de hover; oferecer controles tocáveis e feedback para teclado.

### Acessibilidade e conteúdo

- Contraste WCAG AA, foco de teclado sempre visível e ordem de tabulação lógica.
- Usar labels persistentes; placeholder não substitui label.
- Associar mensagens de validação ao campo e anunciar resultados/erros a tecnologias assistivas.
- Ícones decorativos não devem substituir rótulos em ações importantes.
- Alvos de toque de pelo menos 44 × 44 px em telas touch.
- Datas na interface em `dd/MM/yyyy`; data/hora em formato local `dd/MM/yyyy HH:mm`. Enviar datas conforme contrato ISO da API.
- Informar fuso horário ao agendar se a região do usuário puder ser ambígua.

## 4. Estrutura e navegação da aplicação

### Área autenticada

Shell comum após login:

- Sidebar com Dashboard, Consultas, Pacientes, Médicos, Especialidades e, somente para ADMIN, Relatórios.
- Área superior com título da página, ação principal contextual e menu do usuário.
- Menu do usuário pode abrir Meu perfil e Sair. Perfil usa `GET /users/me`.
- Exibir nome/email e papel quando disponíveis; a resposta de login contém `token`, `id` e `role`, portanto buscar o nome usando `GET /users/me`.
- Não exibir notificações, busca global ou atalhos sem comportamento implementado.

### Acesso por papel

| Área/ação | ADMIN | ATENDENTE |
| --- | --- | --- |
| Dashboard | Sim | Sim |
| Consultar/criar consultas; atender/cancelar | Sim | Sim |
| Listar/consultar pacientes; cadastrar/editar | Sim | Sim |
| Excluir pacientes | Sim | Não |
| Listar/consultar médicos e especialidades | Sim | Sim |
| Criar/editar/excluir médicos e especialidades | Sim | Não |
| Relatórios | Sim | Não |
| Meu perfil | Sim | Sim |

Esconder ações não autorizadas e ainda tratar respostas `401`/`403` da API. Não criar fluxo de promoção de usuário a ADMIN na interface.
O cadastro público de usuário fica fora da área autenticada e cria somente o papel `ATENDENTE`.

## 5. Telas e comportamento funcional

### 5.1 Login

- Campos: e-mail e senha; botão Entrar; alternância de visibilidade da senha.
- Enviar `POST /auth/login`; guardar o token de forma apropriada à arquitetura do frontend e enviá-lo como `Authorization: Bearer <token>` nas rotas protegidas.
- Após login, carregar `GET /users/me` e direcionar para o Dashboard.
- Tratar credenciais inválidas, limite `429`, erro de rede e carregamento sem revelar detalhes internos.
- Não incluir “Esqueci minha senha”: a API não possui recuperação/reset de senha.

### 5.2 Cadastro de atendente

- Formulário de nome, e-mail e senha; chama `POST /auth/register`.
- O perfil é definido pelo servidor como ATENDENTE; não oferecer seletor de papel.
- Tratar validação, email já cadastrado (`409`), rate limit (`429`) e estados de submissão.
- Não permitir cadastro de ADMIN pelo formulário.

### 5.3 Dashboard

- Visão simples com próximos passos e atalhos para Consultas, Pacientes, Médicos e Especialidades.
- A API atual não oferece um endpoint de dashboard agregado nem métricas “hoje”, totais gerais ou notificações. Não inventar cards numéricos nem gráficos.
- Pode apresentar uma lista de consultas apenas se os dados forem carregados de `GET /consultas` com filtros de data/status; indicar claramente o período e tratar lista vazia.
- Relatórios de ADMIN podem ser apresentados como resumo apenas usando os quatro endpoints descritos na seção Relatórios.

### 5.4 Consultas

- Listagem paginada via `GET /consultas`; filtros disponíveis: `from`, `to`, `status`, `doctorId`, `patientId`, `page`, `limit` (máximo 100).
- Status válidos: `agendada`, `realizada`, `cancelada`.
- Colunas em desktop: data/hora, paciente, médico, especialidade quando incluída na resposta, status e ações permitidas.
- Em mobile, cada consulta vira card com status, data/hora, paciente e médico; ações ficam em menu ou área expandível.
- Agendar via `POST /consultas`, escolhendo paciente, médico e data/hora futura. A API impede horário passado e conflito de horário para o mesmo médico.
- Atender via `PATCH /consultas/:id/atendimento`; oferecer observações opcionais.
- Cancelar via `PATCH /consultas/:id/cancelamento`; pedir confirmação antes de enviar.
- Somente consulta `agendada` pode ser atendida ou cancelada. Após sucesso, atualizar os dados recebidos da API.
- Consultas não têm fluxo de edição geral ou motivo de cancelamento no contrato atual. Não inventar esses campos/ações.

### 5.5 Pacientes

- Listar e paginar via `GET /pacientes`; busca disponível por `name`, além de `page` e `limit`.
- Criar via `POST /pacientes`; editar via `PUT /pacientes/:id`; consultar via `GET /pacientes/:id`; excluir via `DELETE /pacientes/:id` (ADMIN).
- Campos: nome, CPF, data de nascimento, email, telefone opcional.
- Validar CPF no formato permitido (11 dígitos, com ou sem pontuação) e mostrar erro de duplicidade (`409`) de forma útil.
- Data de nascimento deve ser válida e não futura.
- Confirmar exclusão; se houver consultas vinculadas, explicar que a API impede excluir o paciente.
- Proteger informações pessoais: mostrar apenas o necessário e não usar CPF/email em exemplos visuais ou logs de interface.

### 5.6 Médicos

- Listar/paginar via `GET /medicos`; filtros existentes: `name`, `specialtyId`, `specialty`, `page`, `limit`.
- Consultar por id; ADMIN pode criar, editar e excluir.
- Campos: nome, CRM, email, telefone opcional e especialidade obrigatória.
- Carregar opções de especialidade pela API; lidar com lista vazia antes do cadastro.
- Duplicidade e relações que impedem exclusão devem ser comunicadas conforme resposta da API.

### 5.7 Especialidades

- Listar/paginar via `GET /especialidades`, com filtro por `name` e paginação.
- Consultar por id; ADMIN pode criar, editar e excluir.
- Campos: nome obrigatório e descrição opcional.
- Confirmar exclusão e explicar conflitos se a API informar que há médicos vinculados.

### 5.8 Relatórios (ADMIN)

Usar os endpoints reais:

1. `GET /relatorios/consultas-por-status`
2. `GET /relatorios/consultas-por-medico`
3. `GET /relatorios/medicos-por-especialidade`
4. `GET /relatorios/pacientes-com-consultas-agendadas`

Apresentar gráficos ou tabelas somente com os dados retornados. Incluir título, legenda, resumo textual acessível e estado vazio. Não presumir filtro por datas: esses endpoints não documentam query parameters.

## 6. Contrato da API e regras de integração

- Base local usual: `http://localhost:3000`; produção usa a URL configurada no ambiente.
- Swagger: `/api-docs`; OpenAPI JSON: `/api-docs.json`; health check público: `GET /health`.
- Login: `POST /auth/login` → `{ token, id, role }`.
- Perfil: `GET /users/me`.
- Todas as rotas de negócio, salvo login/registro e health/docs, exigem JWT conforme API atual.
- Paginação retorna `{ data, meta }`; usar `meta.totalRecords`, `currentPage`, `limit` e `totalPages` para paginação. Respeitar o máximo de 100 itens.
- Tratar códigos comuns: `400` validação/parâmetro, `401` sessão ausente/inválida, `403` permissão insuficiente, `404` não encontrado, `409` conflito, `429` limite e `500` falha inesperada.
- Mensagem da API pode vir em `{ error }`; exibir uma mensagem clara sem mostrar stack trace ou detalhes internos.
- Não assumir que ausência de dados significa falha; distinguir lista vazia de erro de rede.
- Sempre validar a especificação OpenAPI atual antes de alterar campos, payloads, query params ou permissões.

## 7. Prompt-base para geração de telas

Copie este prompt e acrescente qual tela ou fluxo deseja gerar:

> Crie a tela **[NOME DA TELA/FLUXO]** do CliniCenter, sistema web de gestão de clínica médica. Siga integralmente `clinicenter-mockup.md` e o contrato OpenAPI atual do projeto. Interface em português do Brasil, visual profissional, acolhedor, simples e responsivo; use os tokens de cor, tipografia, espaçamento e componentes documentados. Não invente endpoints, campos, métricas, permissões nem funções ausentes da API. Inclua versões desktop, tablet e mobile, navegação por teclado, foco visível, contraste WCAG AA e labels acessíveis. Especifique estados de carregamento, vazio, sucesso, validação, erro de rede e erro da API. Use dados estritamente demonstrativos, claramente fictícios e sem informações pessoais reais. Entregue uma interface consistente com o restante do sistema e descreva qualquer suposição em vez de apresentá-la como funcionalidade existente.

## 8. Critérios de aceite de cada tela

- [ ] Segue os tokens e padrões deste documento.
- [ ] Corresponde a um papel e a endpoints/permissões reais.
- [ ] Funciona em desktop, tablet e celular sem perder ações ou conteúdo.
- [ ] Tem estados loading, vazio, erro, validação e sucesso relevantes.
- [ ] Formulários mostram labels, campos obrigatórios e erros específicos.
- [ ] Ações destrutivas ou irreversíveis pedem confirmação.
- [ ] Status e alertas não dependem apenas de cor.
- [ ] Não contém dados pessoais, segredos ou estatísticas inventadas.
- [ ] Pode ser usada por teclado e tem contraste legível.
