type JsonSchemaReference = { $ref: string }

type JsonExample = {
    summary: string
    value: Record<string, unknown>
}

type ApiResponse = {
    description: string
    content?: {
        'application/json': {
            schema: JsonSchemaReference
            examples?: Record<string, JsonExample>
        }
    }
}

type OperationOptions = {
    id: string
    tag: string
    summary: string
    description: string
    successStatus: number
    successSchema?: string
    requestSchema?: string
    parameters?: object[]
    errors?: number[]
    secured?: boolean
}

const errorDescriptions: Record<number, string> = {
    400: 'Dados inválidos ou parâmetros fora do formato esperado.',
    401: 'Autenticação ausente, inválida ou credenciais inválidas.',
    403: 'O perfil autenticado não tem permissão para esta operação.',
    404: 'O recurso solicitado não foi encontrado.',
    409: 'Conflito com um recurso ou relacionamento existente.',
    429: 'Limite de requisições excedido.',
    500: 'Erro interno do servidor.',
}

const errorExamples: Record<number, Record<string, JsonExample>> = {
    400: {
        invalidBody: {
            summary: 'Corpo da requisição inválido',
            value: {
                error: 'O corpo da requisição deve ser um objeto JSON.',
            },
        },
        invalidPagination: {
            summary: 'Parâmetro de paginação inválido',
            value: { error: 'page deve ser um número inteiro positivo.' },
        },
        invalidId: {
            summary: 'Identificador inválido',
            value: { error: 'Identificador de paciente inválido.' },
        },
    },
    401: {
        missingToken: {
            summary: 'Token ausente',
            value: { error: 'Token não informado.' },
        },
        invalidToken: {
            summary: 'Token inválido ou expirado',
            value: { error: 'Token inválido ou expirado.' },
        },
        invalidCredentials: {
            summary: 'Credenciais inválidas',
            value: { error: 'Credenciais inválidas.' },
        },
    },
    403: {
        insufficientPermission: {
            summary: 'Perfil sem permissão',
            value: {
                error: 'Acesso negado. Você não tem permissão para acessar este recurso.',
            },
        },
    },
    404: {
        missingRoute: {
            summary: 'Rota inexistente',
            value: { error: 'Rota não encontrada.' },
        },
        missingResource: {
            summary: 'Registro inexistente',
            value: { error: 'Paciente não encontrado.' },
        },
        missingSpecialty: {
            summary: 'Especialidade inexistente',
            value: { error: 'Especialidade não encontrada.' },
        },
    },
    409: {
        duplicateSpecialty: {
            summary: 'Especialidade duplicada',
            value: {
                error: 'Já existe uma especialidade com esse nome.',
            },
        },
        duplicateDoctorCrm: {
            summary: 'CRM já cadastrado',
            value: { error: 'Já existe um médico com esse CRM.' },
        },
        duplicatePatientCpf: {
            summary: 'CPF já cadastrado',
            value: { error: 'Já existe um paciente com esse CPF.' },
        },
        scheduleConflict: {
            summary: 'Conflito de horário',
            value: {
                error: 'O médico já possui uma consulta agendada nesse horário.',
            },
        },
        relatedRecords: {
            summary: 'Registro possui vínculos',
            value: {
                error: 'Não é possível remover uma especialidade com médicos vinculados.',
            },
        },
    },
    429: {
        globalLimit: {
            summary: 'Limite global atingido (valores padrão)',
            value: {
                error: 'Você atingiu o limite de 100 requisições. Tente novamente em 15 minutos.',
                limit: 100,
                windowMs: 900000,
            },
        },
        authLimit: {
            summary: 'Limite de autenticação atingido (valores padrão)',
            value: {
                error: 'Você atingiu o limite de 5 requisições. Tente novamente em 15 minutos.',
                limit: 5,
                windowMs: 900000,
            },
        },
    },
    500: {
        unexpectedError: {
            summary: 'Falha inesperada',
            value: { error: 'Erro interno do servidor.' },
        },
    },
}

function jsonResponse(
    description: string,
    schema: string,
    examples?: Record<string, JsonExample>
): ApiResponse {
    return {
        description,
        content: {
            'application/json': {
                schema: { $ref: `#/components/schemas/${schema}` },
                ...(examples ? { examples } : {}),
            },
        },
    }
}

function buildOperation(options: OperationOptions) {
    const responses: Record<string, ApiResponse> = {
        [options.successStatus]: options.successStatus === 204
            ? { description: 'Operação concluída sem conteúdo na resposta.' }
            : jsonResponse(
                  'Operação concluída com sucesso.',
                  options.successSchema ?? 'ErrorResponse'
              ),
    }

    for (const status of options.errors ?? [400, 401, 403, 404, 409, 429, 500]) {
        responses[status] = jsonResponse(
            errorDescriptions[status],
            status === 429 ? 'RateLimitError' : 'ErrorResponse',
            errorExamples[status]
        )
    }

    return {
        tags: [options.tag],
        operationId: options.id,
        summary: options.summary,
        description: options.description,
        ...(options.secured ? { security: [{ bearerAuth: [] }] } : {}),
        ...(options.parameters ? { parameters: options.parameters } : {}),
        ...(options.requestSchema
            ? {
                  requestBody: {
                      required: true,
                      content: {
                          'application/json': {
                              schema: {
                                  $ref: `#/components/schemas/${options.requestSchema}`,
                              },
                          },
                      },
                  },
              }
            : {}),
        responses,
    }
}

function pathIdParameter(description: string) {
    return {
        name: 'id',
        in: 'path',
        required: true,
        description,
        schema: { type: 'string', format: 'uuid' },
    }
}

function queryParameter(
    name: string,
    description: string,
    schema: Record<string, unknown>
) {
    return {
        name,
        in: 'query',
        required: false,
        description,
        schema,
    }
}

const paginationParameters = [
    queryParameter('page', 'Página iniciando em 1.', {
        type: 'integer',
        minimum: 1,
        default: 1,
    }),
    queryParameter('limit', 'Registros por página (máximo 100).', {
        type: 'integer',
        minimum: 1,
        maximum: 100,
        default: 10,
    }),
]

const idErrors = [400, 401, 403, 404, 409, 429, 500]
const idReadErrors = [400, 401, 403, 404, 429, 500]
const readErrors = [401, 403, 429, 500]
const writeErrors = [400, 401, 403, 404, 409, 429, 500]

export const openApiSpec = {
    openapi: '3.0.3',
    info: {
        title: 'CliniCenter API',
        version: '1.1.0',
        description:
            'API de gestão de clínicas médicas. As rotas protegidas utilizam JWT Bearer; as operações administrativas requerem o perfil ADMIN.',
    },
    servers: [{ url: '/', description: 'Servidor atual' }],
    tags: [
        { name: 'Autenticação', description: 'Cadastro e login de usuários.' },
        { name: 'Usuários', description: 'Perfil do usuário autenticado.' },
        { name: 'Especialidades', description: 'Cadastro e consulta de especialidades médicas.' },
        { name: 'Médicos', description: 'Cadastro e consulta de médicos.' },
        { name: 'Pacientes', description: 'Cadastro e consulta de pacientes.' },
        { name: 'Consultas', description: 'Agendamento e gerenciamento de consultas.' },
        { name: 'Relatórios', description: 'Relatórios gerenciais exclusivos para ADMIN.' },
        { name: 'Administração', description: 'Verificação de acesso administrativo.' },
    ],
    paths: {
        '/auth/register': {
            post: buildOperation({
                id: 'registerUser',
                tag: 'Autenticação',
                summary: 'Cadastrar usuário',
                description:
                    'Cadastra um usuário. O perfil é ATENDENTE por padrão; somente ADMIN pode ser informado como role.',
                successStatus: 201,
                successSchema: 'UserProfile',
                requestSchema: 'RegisterUserRequest',
                errors: [400, 409, 429, 500],
            }),
        },
        '/auth/login': {
            post: buildOperation({
                id: 'login',
                tag: 'Autenticação',
                summary: 'Entrar',
                description:
                    'Autentica as credenciais e retorna um token JWT. Login e cadastro compartilham um limite de tentativas por IP.',
                successStatus: 200,
                successSchema: 'LoginResponse',
                requestSchema: 'LoginRequest',
                errors: [400, 401, 429, 500],
            }),
        },
        '/users/me': {
            get: buildOperation({
                id: 'getCurrentUser',
                tag: 'Usuários',
                summary: 'Consultar meu perfil',
                description: 'Retorna os dados do usuário associado ao token.',
                successStatus: 200,
                successSchema: 'UserProfile',
                errors: [401, 404, 429, 500],
                secured: true,
            }),
        },
        '/especialidades': {
            get: buildOperation({
                id: 'listSpecialties',
                tag: 'Especialidades',
                summary: 'Listar especialidades',
                description: 'ADMIN e ATENDENTE podem consultar a lista paginada.',
                successStatus: 200,
                successSchema: 'PaginatedSpecialties',
                parameters: paginationParameters,
                errors: readErrors,
                secured: true,
            }),
            post: buildOperation({
                id: 'createSpecialty',
                tag: 'Especialidades',
                summary: 'Cadastrar especialidade',
                description: 'Operação exclusiva para ADMIN.',
                successStatus: 201,
                successSchema: 'Specialty',
                requestSchema: 'CreateSpecialtyRequest',
                errors: writeErrors,
                secured: true,
            }),
        },
        '/especialidades/{id}': {
            get: buildOperation({
                id: 'getSpecialty',
                tag: 'Especialidades',
                summary: 'Consultar especialidade',
                description: 'ADMIN e ATENDENTE podem consultar pelo UUID.',
                successStatus: 200,
                successSchema: 'Specialty',
                parameters: [pathIdParameter('UUID da especialidade.')],
                errors: idReadErrors,
                secured: true,
            }),
            put: buildOperation({
                id: 'updateSpecialty',
                tag: 'Especialidades',
                summary: 'Atualizar especialidade',
                description: 'Operação exclusiva para ADMIN. Envie ao menos um campo.',
                successStatus: 200,
                successSchema: 'Specialty',
                requestSchema: 'UpdateSpecialtyRequest',
                parameters: [pathIdParameter('UUID da especialidade.')],
                errors: writeErrors,
                secured: true,
            }),
            delete: buildOperation({
                id: 'deleteSpecialty',
                tag: 'Especialidades',
                summary: 'Excluir especialidade',
                description:
                    'Operação exclusiva para ADMIN. Especialidades vinculadas a médicos não podem ser excluídas.',
                successStatus: 204,
                parameters: [pathIdParameter('UUID da especialidade.')],
                errors: idErrors,
                secured: true,
            }),
        },
        '/medicos': {
            get: buildOperation({
                id: 'listDoctors',
                tag: 'Médicos',
                summary: 'Listar médicos',
                description: 'ADMIN e ATENDENTE podem consultar e filtrar a lista paginada.',
                successStatus: 200,
                successSchema: 'PaginatedDoctors',
                parameters: [
                    ...paginationParameters,
                    queryParameter('name', 'Filtra por parte do nome.', {
                        type: 'string',
                    }),
                    queryParameter('specialtyId', 'Filtra pelo UUID da especialidade.', {
                        type: 'string',
                        format: 'uuid',
                    }),
                    queryParameter('specialty', 'Filtra por parte do nome da especialidade.', {
                        type: 'string',
                    }),
                ],
                errors: readErrors.concat(400),
                secured: true,
            }),
            post: buildOperation({
                id: 'createDoctor',
                tag: 'Médicos',
                summary: 'Cadastrar médico',
                description: 'Operação exclusiva para ADMIN.',
                successStatus: 201,
                successSchema: 'Doctor',
                requestSchema: 'CreateDoctorRequest',
                errors: writeErrors,
                secured: true,
            }),
        },
        '/medicos/{id}': {
            get: buildOperation({
                id: 'getDoctor',
                tag: 'Médicos',
                summary: 'Consultar médico',
                description: 'ADMIN e ATENDENTE podem consultar pelo UUID.',
                successStatus: 200,
                successSchema: 'Doctor',
                parameters: [pathIdParameter('UUID do médico.')],
                errors: idReadErrors,
                secured: true,
            }),
            put: buildOperation({
                id: 'updateDoctor',
                tag: 'Médicos',
                summary: 'Atualizar médico',
                description: 'Operação exclusiva para ADMIN. Envie ao menos um campo.',
                successStatus: 200,
                successSchema: 'Doctor',
                requestSchema: 'UpdateDoctorRequest',
                parameters: [pathIdParameter('UUID do médico.')],
                errors: writeErrors,
                secured: true,
            }),
            delete: buildOperation({
                id: 'deleteDoctor',
                tag: 'Médicos',
                summary: 'Excluir médico',
                description:
                    'Operação exclusiva para ADMIN. Médicos vinculados a consultas não podem ser excluídos.',
                successStatus: 204,
                parameters: [pathIdParameter('UUID do médico.')],
                errors: idErrors,
                secured: true,
            }),
        },
        '/pacientes': {
            get: buildOperation({
                id: 'listPatients',
                tag: 'Pacientes',
                summary: 'Listar pacientes',
                description: 'ADMIN e ATENDENTE podem consultar e filtrar a lista paginada.',
                successStatus: 200,
                successSchema: 'PaginatedPatients',
                parameters: [
                    ...paginationParameters,
                    queryParameter('name', 'Filtra por parte do nome.', {
                        type: 'string',
                    }),
                ],
                errors: readErrors.concat(400),
                secured: true,
            }),
            post: buildOperation({
                id: 'createPatient',
                tag: 'Pacientes',
                summary: 'Cadastrar paciente',
                description: 'ADMIN e ATENDENTE podem cadastrar pacientes.',
                successStatus: 201,
                successSchema: 'Patient',
                requestSchema: 'CreatePatientRequest',
                errors: writeErrors,
                secured: true,
            }),
        },
        '/pacientes/{id}': {
            get: buildOperation({
                id: 'getPatient',
                tag: 'Pacientes',
                summary: 'Consultar paciente',
                description: 'ADMIN e ATENDENTE podem consultar pelo UUID.',
                successStatus: 200,
                successSchema: 'Patient',
                parameters: [pathIdParameter('UUID do paciente.')],
                errors: idReadErrors,
                secured: true,
            }),
            put: buildOperation({
                id: 'updatePatient',
                tag: 'Pacientes',
                summary: 'Atualizar paciente',
                description: 'ADMIN e ATENDENTE podem atualizar. Envie ao menos um campo.',
                successStatus: 200,
                successSchema: 'Patient',
                requestSchema: 'UpdatePatientRequest',
                parameters: [pathIdParameter('UUID do paciente.')],
                errors: writeErrors,
                secured: true,
            }),
            delete: buildOperation({
                id: 'deletePatient',
                tag: 'Pacientes',
                summary: 'Excluir paciente',
                description:
                    'Operação exclusiva para ADMIN. Pacientes vinculados a consultas não podem ser excluídos.',
                successStatus: 204,
                parameters: [pathIdParameter('UUID do paciente.')],
                errors: idErrors,
                secured: true,
            }),
        },
        '/consultas': {
            get: buildOperation({
                id: 'listAppointments',
                tag: 'Consultas',
                summary: 'Listar consultas',
                description: 'ADMIN e ATENDENTE podem filtrar e paginar a lista.',
                successStatus: 200,
                successSchema: 'PaginatedAppointments',
                parameters: [
                    ...paginationParameters,
                    queryParameter('from', 'Data ou data/hora inicial em formato ISO 8601.', {
                        type: 'string',
                    }),
                    queryParameter('to', 'Data ou data/hora final em formato ISO 8601; data sem horário inclui o dia inteiro.', {
                        type: 'string',
                    }),
                    queryParameter('status', 'Status da consulta.', {
                        type: 'string',
                        enum: ['agendada', 'realizada', 'cancelada'],
                    }),
                    queryParameter('doctorId', 'UUID do médico.', {
                        type: 'string',
                        format: 'uuid',
                    }),
                    queryParameter('patientId', 'UUID do paciente.', {
                        type: 'string',
                        format: 'uuid',
                    }),
                ],
                errors: readErrors.concat(400),
                secured: true,
            }),
            post: buildOperation({
                id: 'scheduleAppointment',
                tag: 'Consultas',
                summary: 'Agendar consulta',
                description:
                    'ADMIN e ATENDENTE podem agendar consultas futuras. Um médico não pode ter duas consultas no mesmo horário.',
                successStatus: 201,
                successSchema: 'Appointment',
                requestSchema: 'CreateAppointmentRequest',
                errors: writeErrors,
                secured: true,
            }),
        },
        '/consultas/{id}': {
            get: buildOperation({
                id: 'getAppointment',
                tag: 'Consultas',
                summary: 'Consultar consulta',
                description: 'ADMIN e ATENDENTE podem consultar pelo UUID.',
                successStatus: 200,
                successSchema: 'Appointment',
                parameters: [pathIdParameter('UUID da consulta.')],
                errors: idReadErrors,
                secured: true,
            }),
        },
        '/consultas/{id}/atendimento': {
            patch: buildOperation({
                id: 'completeAppointment',
                tag: 'Consultas',
                summary: 'Registrar atendimento',
                description:
                    'ADMIN e ATENDENTE podem registrar o atendimento de uma consulta agendada. O corpo pode ser vazio ou conter observações.',
                successStatus: 200,
                successSchema: 'Appointment',
                requestSchema: 'CompleteAppointmentRequest',
                parameters: [pathIdParameter('UUID da consulta.')],
                errors: idErrors,
                secured: true,
            }),
        },
        '/consultas/{id}/cancelamento': {
            patch: buildOperation({
                id: 'cancelAppointment',
                tag: 'Consultas',
                summary: 'Cancelar consulta',
                description:
                    'ADMIN e ATENDENTE podem cancelar uma consulta agendada. Consultas realizadas ou já canceladas não podem ser alteradas.',
                successStatus: 200,
                successSchema: 'Appointment',
                parameters: [pathIdParameter('UUID da consulta.')],
                errors: idErrors,
                secured: true,
            }),
        },
        '/relatorios/consultas-por-status': {
            get: buildOperation({
                id: 'reportAppointmentsByStatus',
                tag: 'Relatórios',
                summary: 'Consultas por status',
                description: 'Relatório exclusivo para ADMIN.',
                successStatus: 200,
                successSchema: 'AppointmentsByStatusReport',
                errors: [401, 403, 429, 500],
                secured: true,
            }),
        },
        '/relatorios/consultas-por-medico': {
            get: buildOperation({
                id: 'reportAppointmentsByDoctor',
                tag: 'Relatórios',
                summary: 'Consultas por médico',
                description: 'Relatório exclusivo para ADMIN.',
                successStatus: 200,
                successSchema: 'AppointmentsByDoctorReport',
                errors: [401, 403, 429, 500],
                secured: true,
            }),
        },
        '/relatorios/medicos-por-especialidade': {
            get: buildOperation({
                id: 'reportDoctorsBySpecialty',
                tag: 'Relatórios',
                summary: 'Médicos por especialidade',
                description: 'Relatório exclusivo para ADMIN.',
                successStatus: 200,
                successSchema: 'DoctorsBySpecialtyReport',
                errors: [401, 403, 429, 500],
                secured: true,
            }),
        },
        '/relatorios/pacientes-com-consultas-agendadas': {
            get: buildOperation({
                id: 'reportPatientsWithScheduledAppointments',
                tag: 'Relatórios',
                summary: 'Pacientes com consultas agendadas',
                description: 'Relatório exclusivo para ADMIN.',
                successStatus: 200,
                successSchema: 'PatientsWithScheduledAppointmentsReport',
                errors: [401, 403, 429, 500],
                secured: true,
            }),
        },
        '/admin/ping': {
            get: buildOperation({
                id: 'adminPing',
                tag: 'Administração',
                summary: 'Verificar acesso administrativo',
                description: 'Endpoint de verificação exclusivo para ADMIN.',
                successStatus: 200,
                successSchema: 'PingResponse',
                errors: [401, 403, 429, 500],
                secured: true,
            }),
        },
    },
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Informe o token JWT obtido em POST /auth/login.',
            },
        },
        schemas: {
            ErrorResponse: {
                type: 'object',
                required: ['error'],
                properties: {
                    error: {
                        type: 'string',
                        description: 'Mensagem correspondente ao erro ocorrido.',
                    },
                },
            },
            RateLimitError: {
                type: 'object',
                required: ['error', 'limit', 'windowMs'],
                properties: {
                    error: {
                        type: 'string',
                        description:
                            'Mensagem do limite atingido; o número e o tempo variam conforme a configuração.',
                    },
                    limit: {
                        type: 'integer',
                        description: 'Número máximo de requisições na janela.',
                        example: 100,
                    },
                    windowMs: {
                        type: 'integer',
                        description: 'Duração da janela em milissegundos.',
                        example: 900000,
                    },
                },
            },
            UserRole: {
                type: 'string',
                enum: ['ADMIN', 'ATENDENTE'],
            },
            LoginRequest: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                    email: { type: 'string', format: 'email', example: 'admin@example.com' },
                    password: { type: 'string', format: 'password', example: 'senha-segura' },
                },
            },
            RegisterUserRequest: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                    name: { type: 'string', minLength: 3, maxLength: 50, example: 'Maria Silva' },
                    email: { type: 'string', format: 'email', example: 'maria@example.com' },
                    password: { type: 'string', format: 'password', minLength: 6, maxLength: 72 },
                    role: { $ref: '#/components/schemas/UserRole' },
                },
            },
            LoginResponse: {
                type: 'object',
                required: ['token', 'id', 'role'],
                properties: {
                    token: { type: 'string', description: 'JWT para usar no esquema Bearer.' },
                    id: { type: 'string', format: 'uuid' },
                    role: { $ref: '#/components/schemas/UserRole' },
                },
            },
            UserProfile: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    name: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    role: { $ref: '#/components/schemas/UserRole' },
                    createdAt: { type: 'string', format: 'date-time' },
                },
            },
            Specialty: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    name: { type: 'string' },
                    description: { type: 'string', nullable: true },
                },
            },
            CreateSpecialtyRequest: {
                type: 'object',
                required: ['name'],
                properties: {
                    name: { type: 'string', example: 'Cardiologia' },
                    description: { type: 'string', nullable: true },
                },
            },
            UpdateSpecialtyRequest: {
                type: 'object',
                minProperties: 1,
                properties: {
                    name: { type: 'string' },
                    description: { type: 'string', nullable: true },
                },
            },
            Doctor: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    name: { type: 'string' },
                    crm: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    phone: { type: 'string', nullable: true },
                    specialtyId: { type: 'string', format: 'uuid' },
                    specialty: { $ref: '#/components/schemas/Specialty' },
                },
            },
            CreateDoctorRequest: {
                type: 'object',
                required: ['name', 'crm', 'email', 'specialtyId'],
                properties: {
                    name: { type: 'string' },
                    crm: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    phone: { type: 'string', nullable: true },
                    specialtyId: { type: 'string', format: 'uuid' },
                },
            },
            UpdateDoctorRequest: {
                type: 'object',
                minProperties: 1,
                properties: {
                    name: { type: 'string' },
                    crm: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    phone: { type: 'string', nullable: true },
                    specialtyId: { type: 'string', format: 'uuid' },
                },
            },
            Patient: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    name: { type: 'string' },
                    cpf: { type: 'string', example: '52998224725' },
                    birthDate: { type: 'string', format: 'date' },
                    email: { type: 'string', format: 'email' },
                    phone: { type: 'string', nullable: true },
                },
            },
            CreatePatientRequest: {
                type: 'object',
                required: ['name', 'cpf', 'birthDate', 'email'],
                properties: {
                    name: { type: 'string' },
                    cpf: { type: 'string', description: 'CPF válido, com ou sem pontuação.' },
                    birthDate: { type: 'string', format: 'date' },
                    email: { type: 'string', format: 'email' },
                    phone: { type: 'string', nullable: true },
                },
            },
            UpdatePatientRequest: {
                type: 'object',
                minProperties: 1,
                properties: {
                    name: { type: 'string' },
                    cpf: { type: 'string' },
                    birthDate: { type: 'string', format: 'date' },
                    email: { type: 'string', format: 'email' },
                    phone: { type: 'string', nullable: true },
                },
            },
            CreateAppointmentRequest: {
                type: 'object',
                required: ['doctorId', 'patientId', 'dateTime'],
                properties: {
                    doctorId: { type: 'string', format: 'uuid' },
                    patientId: { type: 'string', format: 'uuid' },
                    dateTime: { type: 'string', format: 'date-time' },
                },
            },
            CompleteAppointmentRequest: {
                type: 'object',
                properties: {
                    observations: { type: 'string', nullable: true },
                },
            },
            Appointment: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    doctorId: { type: 'string', format: 'uuid' },
                    doctor: { $ref: '#/components/schemas/Doctor' },
                    patientId: { type: 'string', format: 'uuid' },
                    patient: { $ref: '#/components/schemas/Patient' },
                    dateTime: { type: 'string', format: 'date-time' },
                    status: { type: 'string', enum: ['agendada', 'realizada', 'cancelada'] },
                    observations: { type: 'string', nullable: true },
                },
            },
            PaginationMetadata: {
                type: 'object',
                properties: {
                    totalRecords: { type: 'integer' },
                    currentPage: { type: 'integer' },
                    limit: { type: 'integer' },
                    totalPages: { type: 'integer' },
                },
            },
            PaginatedSpecialties: {
                type: 'object',
                properties: {
                    data: { type: 'array', items: { $ref: '#/components/schemas/Specialty' } },
                    meta: { $ref: '#/components/schemas/PaginationMetadata' },
                },
            },
            PaginatedDoctors: {
                type: 'object',
                properties: {
                    data: { type: 'array', items: { $ref: '#/components/schemas/Doctor' } },
                    meta: { $ref: '#/components/schemas/PaginationMetadata' },
                },
            },
            PaginatedPatients: {
                type: 'object',
                properties: {
                    data: { type: 'array', items: { $ref: '#/components/schemas/Patient' } },
                    meta: { $ref: '#/components/schemas/PaginationMetadata' },
                },
            },
            PaginatedAppointments: {
                type: 'object',
                properties: {
                    data: { type: 'array', items: { $ref: '#/components/schemas/Appointment' } },
                    meta: { $ref: '#/components/schemas/PaginationMetadata' },
                },
            },
            AppointmentsByStatusReport: {
                type: 'object',
                properties: {
                    data: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                status: { type: 'string', enum: ['agendada', 'realizada', 'cancelada'] },
                                count: { type: 'integer' },
                            },
                        },
                    },
                },
            },
            AppointmentsByDoctorReport: {
                type: 'object',
                properties: {
                    data: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                doctorId: { type: 'string', format: 'uuid' },
                                doctorName: { type: 'string' },
                                crm: { type: 'string' },
                                appointmentCount: { type: 'integer' },
                            },
                        },
                    },
                },
            },
            DoctorsBySpecialtyReport: {
                type: 'object',
                properties: {
                    data: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                specialtyId: { type: 'string', format: 'uuid' },
                                specialtyName: { type: 'string' },
                                doctorCount: { type: 'integer' },
                            },
                        },
                    },
                },
            },
            PatientsWithScheduledAppointmentsReport: {
                type: 'object',
                properties: {
                    data: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                patientId: { type: 'string', format: 'uuid' },
                                patientName: { type: 'string' },
                                scheduledAppointmentCount: { type: 'integer' },
                            },
                        },
                    },
                },
            },
            PingResponse: {
                type: 'object',
                properties: {
                    message: { type: 'string', example: 'pong' },
                },
            },
        },
    },
}
