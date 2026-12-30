# Código-fonte de `src`

Referência integral dos arquivos de código em `src`, organizada por caminho. Cada seção informa o caminho relativo e contém o arquivo completo em um bloco `typescript`.

## Índice de arquivos

### src/config
- `src/config/logger.ts`
- `src/config/swagger.ts`

### src/controllers
- `src/controllers/AdminController.ts`
- `src/controllers/AppointmentController.ts`
- `src/controllers/AuthController.ts`
- `src/controllers/DoctorController.ts`
- `src/controllers/PatientController.ts`
- `src/controllers/ReportController.ts`
- `src/controllers/SpecialtyController.ts`
- `src/controllers/UserController.ts`

### src/database
- `src/database/data-source.ts`

### src/database/migrations
- `src/database/migrations/1789234608008-CriarTabelaUsuarios.ts`
- `src/database/migrations/1792946661167-AlinharRoleEnumUsuarios.ts`
- `src/database/migrations/1792961212467-CriarTabelaEspecialidades.ts`
- `src/database/migrations/1792961212468-CriarTabelaMedicos.ts`
- `src/database/migrations/1792961212469-CriarTabelaPacientes.ts`
- `src/database/migrations/1792961212470-CriarTabelaConsultas.ts`

### src/database/seeds
- `src/database/seeds/admin.seed.ts`

### src/dtos
- `src/dtos/CompleteAppointmentDTO.ts`
- `src/dtos/CreateAppointmentDTO.ts`
- `src/dtos/CreateDoctorDTO.ts`
- `src/dtos/CreatePatientDTO.ts`
- `src/dtos/CreateSpecialtyDTO.ts`
- `src/dtos/LoginDTO.ts`
- `src/dtos/PatientValidators.ts`
- `src/dtos/RegisterUserDTO.ts`
- `src/dtos/UpdateDoctorDTO.ts`
- `src/dtos/UpdatePatientDTO.ts`
- `src/dtos/UpdateSpecialtyDTO.ts`

### src/entities
- `src/entities/Appointment.ts`
- `src/entities/Doctor.ts`
- `src/entities/Patient.ts`
- `src/entities/Specialty.ts`
- `src/entities/User.ts`

### src/middlewares
- `src/middlewares/authMiddleware.ts`
- `src/middlewares/cors.ts`
- `src/middlewares/errorHandler.ts`
- `src/middlewares/notFound.ts`
- `src/middlewares/rateLimit.ts`
- `src/middlewares/requestLogger.ts`
- `src/middlewares/roleMiddleware.ts`

### src/repositories
- `src/repositories/AppointmentRepository.ts`
- `src/repositories/DoctorRepository.ts`
- `src/repositories/PatientRepository.ts`
- `src/repositories/ReportRepository.ts`
- `src/repositories/SpecialtyRepository.ts`
- `src/repositories/UserRepository.ts`

### src/routes
- `src/routes/admin.routes.ts`
- `src/routes/appointments.routes.ts`
- `src/routes/auth.routes.ts`
- `src/routes/doctors.routes.ts`
- `src/routes/index.ts`
- `src/routes/patients.routes.ts`
- `src/routes/reports.routes.ts`
- `src/routes/specialties.routes.ts`
- `src/routes/users.routes.ts`

### src/
- `src/server.ts`

### src/services
- `src/services/AppointmentService.ts`
- `src/services/AuthService.ts`
- `src/services/DoctorService.ts`
- `src/services/PatientService.ts`
- `src/services/ReportService.ts`
- `src/services/SpecialtyService.ts`
- `src/services/UserService.ts`

### src/types
- `src/types/express.d.ts`

### src/utils
- `src/utils/bcrypt.ts`
- `src/utils/jwt.ts`
- `src/utils/listQuery.ts`
- `src/utils/validateDto.ts`

## Conteúdo dos arquivos

### `src/config/logger.ts`

````typescript
import path from 'node:path'
import winston from 'winston'

const logLevel = process.env.LOG_LEVEL ?? 'info'
const supportedLevels = ['error', 'warn', 'info', 'http', 'debug']

if (!supportedLevels.includes(logLevel)) {
    throw new Error(
        `LOG_LEVEL deve ser um destes valores: ${supportedLevels.join(', ')}.`
    )
}

const logDirectory = path.join(process.cwd(), 'logs')
const jsonFormat = winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
)

export const logger = winston.createLogger({
    levels: {
        error: 0,
        warn: 1,
        http: 2,
        info: 3,
        debug: 4,
    },
    level: logLevel,
    defaultMeta: { service: 'clinicenter-api' },
    format: jsonFormat,
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({
            filename: path.join(logDirectory, 'combined.log'),
        }),
        new winston.transports.File({
            filename: path.join(logDirectory, 'error.log'),
            level: 'error',
        }),
    ],
})
````

### `src/config/swagger.ts`

````typescript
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
                    'Cadastra um usuário com perfil ATENDENTE. O perfil é definido pelo servidor; use o seed para criar o administrador inicial.',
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
````

### `src/controllers/AdminController.ts`

````typescript
import { Request, Response } from 'express'

export class AdminController {
    async ping(_req: Request, res: Response) {
        return res.status(200).json({ message: 'pong' })
    }
}
````

### `src/controllers/AppointmentController.ts`

````typescript
import { Request, Response } from 'express'
import { ApiError } from '../middlewares/errorHandler'
import { AppointmentService } from '../services/AppointmentService'
import { parsePaginationQuery } from '../utils/listQuery'

const appointmentService = new AppointmentService()

export class AppointmentController {
    async list(req: Request, res: Response) {
        const pagination = parsePaginationQuery(req.query)
        const appointments = await appointmentService.list(req.query, pagination)
        return res.status(200).json(appointments)
    }

    async getById(req: Request, res: Response) {
        const appointment = await appointmentService.getById(this.getId(req))
        return res.status(200).json(appointment)
    }

    async schedule(req: Request, res: Response) {
        const appointment = await appointmentService.schedule(req.body)
        return res.status(201).json(appointment)
    }

    async complete(req: Request, res: Response) {
        const appointment = await appointmentService.complete(
            this.getId(req),
            req.body
        )
        return res.status(200).json(appointment)
    }

    async cancel(req: Request, res: Response) {
        const appointment = await appointmentService.cancel(this.getId(req))
        return res.status(200).json(appointment)
    }

    private getId(req: Request): string {
        const id = req.params.id

        if (typeof id !== 'string') {
            throw new ApiError(400, 'Identificador de consulta inválido.')
        }

        return id
    }
}
````

### `src/controllers/AuthController.ts`

````typescript
import { Request, Response } from 'express'
import { AuthService } from '../services/AuthService'

const authService = new AuthService()

export class AuthController {
    async register(req: Request, res: Response) {
        const user = await authService.registerUser(req.body)

        return res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        })
    }

    async login(req: Request, res: Response) {
        const result = await authService.login(req.body)

        return res.status(200).json(result)
    }
}
````

### `src/controllers/DoctorController.ts`

````typescript
import { Request, Response } from 'express'
import { ApiError } from '../middlewares/errorHandler'
import { DoctorService } from '../services/DoctorService'
import { parsePaginationQuery } from '../utils/listQuery'

const doctorService = new DoctorService()

export class DoctorController {
    async list(req: Request, res: Response) {
        const pagination = parsePaginationQuery(req.query)
        const doctors = await doctorService.list(req.query, pagination)
        return res.status(200).json(doctors)
    }

    async getById(req: Request, res: Response) {
        const doctor = await doctorService.getById(this.getId(req))
        return res.status(200).json(doctor)
    }

    async create(req: Request, res: Response) {
        const doctor = await doctorService.create(req.body)
        return res.status(201).json(doctor)
    }

    async update(req: Request, res: Response) {
        const doctor = await doctorService.update(this.getId(req), req.body)
        return res.status(200).json(doctor)
    }

    async remove(req: Request, res: Response) {
        await doctorService.remove(this.getId(req))
        return res.status(204).send()
    }

    private getId(req: Request): string {
        const id = req.params.id

        if (typeof id !== 'string') {
            throw new ApiError(400, 'Identificador de médico inválido.')
        }

        return id
    }
}
````

### `src/controllers/PatientController.ts`

````typescript
import { Request, Response } from 'express'
import { ApiError } from '../middlewares/errorHandler'
import { PatientService } from '../services/PatientService'
import { parsePaginationQuery } from '../utils/listQuery'

const patientService = new PatientService()

export class PatientController {
    async list(req: Request, res: Response) {
        const pagination = parsePaginationQuery(req.query)
        const patients = await patientService.list(req.query, pagination)
        return res.status(200).json(patients)
    }

    async getById(req: Request, res: Response) {
        const patient = await patientService.getById(this.getId(req))
        return res.status(200).json(patient)
    }

    async create(req: Request, res: Response) {
        const patient = await patientService.create(req.body)
        return res.status(201).json(patient)
    }

    async update(req: Request, res: Response) {
        const patient = await patientService.update(this.getId(req), req.body)
        return res.status(200).json(patient)
    }

    async remove(req: Request, res: Response) {
        await patientService.remove(this.getId(req))
        return res.status(204).send()
    }

    private getId(req: Request): string {
        const id = req.params.id

        if (typeof id !== 'string') {
            throw new ApiError(400, 'Identificador de paciente inválido.')
        }

        return id
    }
}
````

### `src/controllers/ReportController.ts`

````typescript
import { Request, Response } from 'express'
import { ReportService } from '../services/ReportService'

const reportService = new ReportService()

export class ReportController {
    async appointmentsByStatus(_req: Request, res: Response) {
        const data = await reportService.appointmentsByStatus()
        return res.status(200).json({ data })
    }

    async appointmentsByDoctor(_req: Request, res: Response) {
        const data = await reportService.appointmentsByDoctor()
        return res.status(200).json({ data })
    }

    async doctorsBySpecialty(_req: Request, res: Response) {
        const data = await reportService.doctorsBySpecialty()
        return res.status(200).json({ data })
    }

    async patientsWithScheduledAppointments(_req: Request, res: Response) {
        const data = await reportService.patientsWithScheduledAppointments()
        return res.status(200).json({ data })
    }
}
````

### `src/controllers/SpecialtyController.ts`

````typescript
import { Request, Response } from 'express'
import { ApiError } from '../middlewares/errorHandler'
import { SpecialtyService } from '../services/SpecialtyService'
import { parsePaginationQuery } from '../utils/listQuery'

const specialtyService = new SpecialtyService()

export class SpecialtyController {
    async list(req: Request, res: Response) {
        const pagination = parsePaginationQuery(req.query)
        const specialties = await specialtyService.list(pagination)
        return res.status(200).json(specialties)
    }

    async getById(req: Request, res: Response) {
        const specialty = await specialtyService.getById(this.getId(req))
        return res.status(200).json(specialty)
    }

    async create(req: Request, res: Response) {
        const specialty = await specialtyService.create(req.body)
        return res.status(201).json(specialty)
    }

    async update(req: Request, res: Response) {
        const specialty = await specialtyService.update(this.getId(req), req.body)
        return res.status(200).json(specialty)
    }

    async remove(req: Request, res: Response) {
        await specialtyService.remove(this.getId(req))
        return res.status(204).send()
    }

    private getId(req: Request): string {
        const id = req.params.id

        if (typeof id !== 'string') {
            throw new ApiError(400, 'Identificador de especialidade inválido.')
        }

        return id
    }
}
````

### `src/controllers/UserController.ts`

````typescript
import { Request, Response } from 'express'
import { ApiError } from '../middlewares/errorHandler'
import { UserService } from '../services/UserService'

const userService = new UserService()

export class UserController {
    async getProfile(req: Request, res: Response) {
        const id = req.user?.id

        if (!id) {
            throw new ApiError(401, 'Token not provided.')
        }

        const user = await userService.getProfile(id)

        return res.status(200).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        })
    }
}
````

### `src/database/data-source.ts`

````typescript
import 'reflect-metadata'
import { DataSource } from 'typeorm'
import dotenv from 'dotenv'
import { User } from '../entities/User'
import { Specialty } from '../entities/Specialty'
import { Doctor } from '../entities/Doctor'
import { Patient } from '../entities/Patient'
import { Appointment } from '../entities/Appointment'

dotenv.config()

export const AppDataSource = new DataSource({
    type: "postgres",
    url: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    synchronize: false,
    logging: false,
    migrations: [`${__dirname}/migrations/*{.ts,.js}`],
    migrationsTableName: "migrations_history",

    entities: [User, Specialty, Doctor, Patient, Appointment]
})
````

### `src/database/migrations/1789234608008-CriarTabelaUsuarios.ts`

````typescript
import { MigrationInterface, QueryRunner } from 'typeorm'

export class CriarTabelaUsuarios implements MigrationInterface {
    name = 'CriarTabelaUsuarios1789234608008'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`)
        await queryRunner.query(
            `CREATE TYPE usuarios_role_enum AS ENUM ('ATENDENTE', 'ADMIN')`
        )
        await queryRunner.query(`
            CREATE TABLE usuarios (
                id uuid NOT NULL DEFAULT uuid_generate_v4(),
                nome character varying NOT NULL,
                email character varying NOT NULL,
                senha character varying NOT NULL,
                role usuarios_role_enum NOT NULL DEFAULT 'ATENDENTE',
                "criadoEm" timestamp NOT NULL DEFAULT now(),
                CONSTRAINT "PK_usuarios" PRIMARY KEY (id),
                CONSTRAINT "UQ_usuarios_email" UNIQUE (email)
            )
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS usuarios`)
        await queryRunner.query(`DROP TYPE IF EXISTS usuarios_role_enum`)
    }
}
````

### `src/database/migrations/1792946661167-AlinharRoleEnumUsuarios.ts`

````typescript
import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlinharRoleEnumUsuarios1792946661167 implements MigrationInterface {
    name = 'AlinharRoleEnumUsuarios1792946661167'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TYPE usuarios_role_enum ADD VALUE IF NOT EXISTS 'ATENDENTE'`
        )
        await queryRunner.query(
            `ALTER TYPE usuarios_role_enum ADD VALUE IF NOT EXISTS 'ADMIN'`
        )
    }

    public async down(): Promise<void> {
        throw new Error(
            'PostgreSQL enum values cannot be removed safely by this migration.'
        )
    }
}
````

### `src/database/migrations/1792961212467-CriarTabelaEspecialidades.ts`

````typescript
import { MigrationInterface, QueryRunner } from 'typeorm'

export class CriarTabelaEspecialidades1792961212467 implements MigrationInterface {
    name = 'CriarTabelaEspecialidades1792961212467'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE especialidades (
                id uuid NOT NULL DEFAULT uuid_generate_v4(),
                nome character varying NOT NULL,
                descricao character varying,
                CONSTRAINT "PK_especialidades" PRIMARY KEY (id),
                CONSTRAINT "UQ_especialidades_nome" UNIQUE (nome)
            )
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS especialidades`)
    }
}
````

### `src/database/migrations/1792961212468-CriarTabelaMedicos.ts`

````typescript
import { MigrationInterface, QueryRunner } from 'typeorm'

export class CriarTabelaMedicos1792961212468 implements MigrationInterface {
    name = 'CriarTabelaMedicos1792961212468'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE medicos (
                id uuid NOT NULL DEFAULT uuid_generate_v4(),
                nome character varying NOT NULL,
                crm character varying NOT NULL,
                email character varying NOT NULL,
                telefone character varying,
                "especialidadeId" uuid NOT NULL,
                CONSTRAINT "PK_medicos" PRIMARY KEY (id),
                CONSTRAINT "UQ_medicos_crm" UNIQUE (crm),
                CONSTRAINT "FK_medicos_especialidades" FOREIGN KEY ("especialidadeId")
                    REFERENCES especialidades(id)
                    ON DELETE RESTRICT
                    ON UPDATE NO ACTION
            )
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS medicos`)
    }
}
````

### `src/database/migrations/1792961212469-CriarTabelaPacientes.ts`

````typescript
import { MigrationInterface, QueryRunner } from 'typeorm'

export class CriarTabelaPacientes1792961212469 implements MigrationInterface {
    name = 'CriarTabelaPacientes1792961212469'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE pacientes (
                id uuid NOT NULL DEFAULT uuid_generate_v4(),
                nome character varying NOT NULL,
                cpf character varying NOT NULL,
                "dataNascimento" date NOT NULL,
                email character varying NOT NULL,
                telefone character varying,
                CONSTRAINT "PK_pacientes" PRIMARY KEY (id),
                CONSTRAINT "UQ_pacientes_cpf" UNIQUE (cpf)
            )
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS pacientes`)
    }
}
````

### `src/database/migrations/1792961212470-CriarTabelaConsultas.ts`

````typescript
import { MigrationInterface, QueryRunner } from 'typeorm'

export class CriarTabelaConsultas1792961212470 implements MigrationInterface {
    name = 'CriarTabelaConsultas1792961212470'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TYPE consultas_status_enum AS ENUM (
                'agendada',
                'realizada',
                'cancelada'
            )
        `)
        await queryRunner.query(`
            CREATE TABLE consultas (
                id uuid NOT NULL DEFAULT uuid_generate_v4(),
                "medicoId" uuid NOT NULL,
                "pacienteId" uuid NOT NULL,
                "dataHora" timestamp NOT NULL,
                status consultas_status_enum NOT NULL DEFAULT 'agendada',
                observacoes character varying,
                CONSTRAINT "PK_consultas" PRIMARY KEY (id),
                CONSTRAINT "FK_consultas_medicos" FOREIGN KEY ("medicoId")
                    REFERENCES medicos(id)
                    ON DELETE RESTRICT
                    ON UPDATE NO ACTION,
                CONSTRAINT "FK_consultas_pacientes" FOREIGN KEY ("pacienteId")
                    REFERENCES pacientes(id)
                    ON DELETE RESTRICT
                    ON UPDATE NO ACTION
            )
        `)
        await queryRunner.query(`
            CREATE UNIQUE INDEX "UQ_consultas_medico_dataHora_agendada"
            ON consultas ("medicoId", "dataHora")
            WHERE status = 'agendada'
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS consultas`)
        await queryRunner.query(`DROP TYPE IF EXISTS consultas_status_enum`)
    }
}
````

### `src/database/seeds/admin.seed.ts`

````typescript
import { isEmail } from 'class-validator'
import { AppDataSource } from '../data-source'
import { User, UserRole } from '../../entities/User'
import { hashPassword } from '../../utils/bcrypt'
import { logger } from '../../config/logger'

function getAdminSeedConfig(): {
    name: string
    email: string
    password: string
} {
    const name = process.env.ADMIN_NAME?.trim()
    const email = process.env.ADMIN_EMAIL?.trim()
    const password = process.env.ADMIN_PASSWORD

    if (!name || !email || !password) {
        throw new Error(
            'Configure ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD antes de executar o seed.'
        )
    }

    if (name.length < 3 || name.length > 50) {
        throw new Error('ADMIN_NAME deve ter entre 3 e 50 caracteres.')
    }

    if (!isEmail(email)) {
        throw new Error('ADMIN_EMAIL deve conter um e-mail válido.')
    }

    if (password.length < 6 || password.length > 72) {
        throw new Error('ADMIN_PASSWORD deve ter entre 6 e 72 caracteres.')
    }

    return { name, email, password }
}

async function seedAdmin(): Promise<void> {
    const config = getAdminSeedConfig()
    let initialized = false

    try {
        await AppDataSource.initialize()
        initialized = true

        const userRepository = AppDataSource.getRepository(User)
        const existingUser = await userRepository.findOneBy({
            email: config.email,
        })

        if (existingUser) {
            if (existingUser.role !== UserRole.ADMIN) {
                throw new Error(
                    'O e-mail informado já pertence a um usuário que não é administrador.'
                )
            }

            logger.info('Initial administrator already exists')
            return
        }

        const admin = userRepository.create({
            name: config.name,
            email: config.email,
            password: await hashPassword(config.password),
            role: UserRole.ADMIN,
        })

        await userRepository.save(admin)
        logger.info('Initial administrator created')
    } finally {
        if (initialized) {
            await AppDataSource.destroy()
        }
    }
}

seedAdmin().catch((error: unknown) => {
    logger.error('Initial administrator seed failed', {
        errorType: error instanceof Error ? error.constructor.name : 'UnknownError',
    })
    process.exitCode = 1
})
````

### `src/dtos/CompleteAppointmentDTO.ts`

````typescript
import { Transform } from 'class-transformer'
import { IsNotEmpty, IsOptional, IsString } from 'class-validator'

export class CompleteAppointmentDTO {
    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'observacoes deve ser um texto.' })
    @IsNotEmpty({ message: 'observacoes não pode ser vazio.' })
    observations?: string | null
}
````

### `src/dtos/CreateAppointmentDTO.ts`

````typescript
import { Transform } from 'class-transformer'
import {
    IsDateString,
    IsUUID,
    registerDecorator,
    ValidationOptions,
} from 'class-validator'

function isDateTime(value: unknown): boolean {
    if (
        typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?$/.test(
            value
        )
    ) {
        return false
    }

    const [, year, month, day] = value.match(/^(\d{4})-(\d{2})-(\d{2})T/) ?? []
    const calendarDate = new Date(
        Date.UTC(Number(year), Number(month) - 1, Number(day))
    )

    return (
        calendarDate.getUTCFullYear() === Number(year) &&
        calendarDate.getUTCMonth() === Number(month) - 1 &&
        calendarDate.getUTCDate() === Number(day) &&
        !Number.isNaN(Date.parse(value))
    )
}

function IsDateTime(validationOptions?: ValidationOptions): PropertyDecorator {
    return (object, propertyName) => {
        registerDecorator({
            name: 'isDateTime',
            target: object.constructor,
            propertyName: propertyName.toString(),
            options: validationOptions,
            validator: {
                validate: isDateTime,
            },
        })
    }
}

export class CreateAppointmentDTO {
    @IsUUID('4', { message: 'medicoId deve ser um UUID válido.' })
    doctorId!: string

    @IsUUID('4', { message: 'pacienteId deve ser um UUID válido.' })
    patientId!: string

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsDateString({}, { message: 'dataHora deve ser uma data válida.' })
    @IsDateTime({
        message: 'dataHora deve incluir data e horário em formato ISO 8601.',
    })
    dateTime!: string
}
````

### `src/dtos/CreateDoctorDTO.ts`

````typescript
import { Transform } from 'class-transformer'
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
} from 'class-validator'

export class CreateDoctorDTO {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'nome deve ser um texto.' })
    @IsNotEmpty({ message: 'nome é obrigatório.' })
    name!: string

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'CRM deve ser um texto.' })
    @IsNotEmpty({ message: 'CRM é obrigatório.' })
    crm!: string

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsEmail({}, { message: 'e-mail em formato inválido.' })
    email!: string

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'telefone deve ser um texto.' })
    phone?: string | null

    @IsUUID('4', { message: 'especialidadeId deve ser um UUID válido.' })
    specialtyId!: string
}
````

### `src/dtos/CreatePatientDTO.ts`

````typescript
import { Transform } from 'class-transformer'
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
} from 'class-validator'
import { IsCpf, IsValidBirthDate } from './PatientValidators'

export class CreatePatientDTO {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'nome deve ser um texto.' })
    @IsNotEmpty({ message: 'nome é obrigatório.' })
    name!: string

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsCpf({ message: 'CPF inválido.' })
    cpf!: string

    @IsValidBirthDate({
        message: 'data de nascimento deve ser válida e não pode ser futura.',
    })
    birthDate!: string

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsEmail({}, { message: 'e-mail em formato inválido.' })
    email!: string

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'telefone deve ser um texto.' })
    phone?: string | null
}
````

### `src/dtos/CreateSpecialtyDTO.ts`

````typescript
import { Transform } from 'class-transformer'
import { IsNotEmpty, IsOptional, IsString } from 'class-validator'

export class CreateSpecialtyDTO {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'nome deve ser um texto.' })
    @IsNotEmpty({ message: 'nome é obrigatório.' })
    name!: string

    @IsOptional()
    @IsString({ message: 'descrição deve ser um texto.' })
    description?: string | null
}
````

### `src/dtos/LoginDTO.ts`

````typescript
import { IsEmail, IsNotEmpty } from 'class-validator'

export class LoginDTO {
    @IsNotEmpty({ message: 'e-mail é obrigatório.' })
    @IsEmail({}, { message: 'e-mail em formato inválido.' })
    email!: string

    @IsNotEmpty({ message: 'senha é obrigatória.' })
    password!: string
}
````

### `src/dtos/PatientValidators.ts`

````typescript
import {
    registerDecorator,
    ValidationOptions,
} from 'class-validator'

function hasValidCpfChecksum(cpf: string): boolean {
    const digits = cpf.replace(/\D/g, '')

    if (!/^\d{11}$/.test(digits) || /^(\d)\1{10}$/.test(digits)) {
        return false
    }

    const calculateDigit = (length: number): number => {
        const sum = digits
            .slice(0, length)
            .split('')
            .reduce(
                (total, digit, index) =>
                    total + Number(digit) * (length + 1 - index),
                0
            )
        const remainder = (sum * 10) % 11
        return remainder === 10 ? 0 : remainder
    }

    return (
        calculateDigit(9) === Number(digits[9]) &&
        calculateDigit(10) === Number(digits[10])
    )
}

export function IsCpf(validationOptions?: ValidationOptions): PropertyDecorator {
    return (object, propertyName) => {
        registerDecorator({
            name: 'isCpf',
            target: object.constructor,
            propertyName: propertyName.toString(),
            options: validationOptions,
            validator: {
                validate(value: unknown): boolean {
                    if (typeof value !== 'string') {
                        return false
                    }

                    const validFormat =
                        /^\d{11}$/.test(value) ||
                        /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(value)

                    return validFormat && hasValidCpfChecksum(value)
                },
            },
        })
    }
}

function isValidBirthDate(value: unknown): boolean {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false
    }

    const date = new Date(`${value}T00:00:00.000Z`)

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value &&
        value <= new Date().toISOString().slice(0, 10)
    )
}

export function IsValidBirthDate(
    validationOptions?: ValidationOptions
): PropertyDecorator {
    return (object, propertyName) => {
        registerDecorator({
            name: 'isValidBirthDate',
            target: object.constructor,
            propertyName: propertyName.toString(),
            options: validationOptions,
            validator: {
                validate: isValidBirthDate,
            },
        })
    }
}
````

### `src/dtos/RegisterUserDTO.ts`

````typescript
import { IsEmail, IsNotEmpty, Length } from 'class-validator'

export class RegisterUserDTO {
    @IsNotEmpty({ message: 'nome é obrigatório' })
    @Length(3, 50, { message: 'nome deve ter entre 3 e 50 caracteres' })
    name!: string

    @IsNotEmpty({ message: 'e-mail é obrigatório' })
    @IsEmail({}, { message: 'e-mail em formato inválido' })
    email!: string

    @IsNotEmpty({ message: 'senha é obrigatória' })
    @Length(6, 72, { message: 'senha deve ter entre 6 e 72 caracteres' })
    password!: string
}
````

### `src/dtos/UpdateDoctorDTO.ts`

````typescript
import { Transform } from 'class-transformer'
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    ValidateIf,
} from 'class-validator'

export class UpdateDoctorDTO {
    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'nome deve ser um texto.' })
    @IsNotEmpty({ message: 'nome não pode ser vazio.' })
    name?: string

    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'CRM deve ser um texto.' })
    @IsNotEmpty({ message: 'CRM não pode ser vazio.' })
    crm?: string

    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsEmail({}, { message: 'e-mail em formato inválido.' })
    email?: string

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'telefone deve ser um texto.' })
    phone?: string | null

    @ValidateIf((_object, value) => value !== undefined)
    @IsUUID('4', { message: 'especialidadeId deve ser um UUID válido.' })
    specialtyId?: string
}
````

### `src/dtos/UpdatePatientDTO.ts`

````typescript
import { Transform } from 'class-transformer'
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    ValidateIf,
} from 'class-validator'
import { IsCpf, IsValidBirthDate } from './PatientValidators'

export class UpdatePatientDTO {
    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'nome deve ser um texto.' })
    @IsNotEmpty({ message: 'nome não pode ser vazio.' })
    name?: string

    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsCpf({ message: 'CPF inválido.' })
    cpf?: string

    @ValidateIf((_object, value) => value !== undefined)
    @IsValidBirthDate({
        message: 'data de nascimento deve ser válida e não pode ser futura.',
    })
    birthDate?: string

    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsEmail({}, { message: 'e-mail em formato inválido.' })
    email?: string

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'telefone deve ser um texto.' })
    phone?: string | null
}
````

### `src/dtos/UpdateSpecialtyDTO.ts`

````typescript
import { Transform } from 'class-transformer'
import {
    IsNotEmpty,
    IsString,
    ValidateIf,
    IsOptional,
} from 'class-validator'

export class UpdateSpecialtyDTO {
    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'nome deve ser um texto.' })
    @IsNotEmpty({ message: 'nome não pode ser vazio.' })
    name?: string

    @IsOptional()
    @IsString({ message: 'descrição deve ser um texto.' })
    description?: string | null
}
````

### `src/entities/Appointment.ts`

````typescript
import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm'
import { Doctor } from './Doctor'
import { Patient } from './Patient'

export enum AppointmentStatus {
    AGENDADA = 'agendada',
    REALIZADA = 'realizada',
    CANCELADA = 'cancelada',
}

@Entity('consultas')
export class Appointment {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ type: 'uuid', name: 'medicoId' })
    doctorId!: string

    @ManyToOne(() => Doctor, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'medicoId' })
    doctor!: Doctor

    @Column({ type: 'uuid', name: 'pacienteId' })
    patientId!: string

    @ManyToOne(() => Patient, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'pacienteId' })
    patient!: Patient

    @Column({ type: 'timestamp', name: 'dataHora' })
    dateTime!: Date

    @Column({
        type: 'enum',
        enum: AppointmentStatus,
        enumName: 'consultas_status_enum',
        default: AppointmentStatus.AGENDADA,
    })
    status!: AppointmentStatus

    @Column({ type: 'varchar', name: 'observacoes', nullable: true })
    observations!: string | null
}
````

### `src/entities/Doctor.ts`

````typescript
import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
} from 'typeorm'
import { Specialty } from './Specialty'
import { Appointment } from './Appointment'

@Entity('medicos')
export class Doctor {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ type: 'varchar', name: 'nome' })
    name!: string

    @Column({ type: 'varchar', name: 'crm', unique: true })
    crm!: string

    @Column({ type: 'varchar', name: 'email' })
    email!: string

    @Column({ type: 'varchar', name: 'telefone', nullable: true })
    phone!: string | null

    @Column({ type: 'uuid', name: 'especialidadeId' })
    specialtyId!: string

    @ManyToOne(() => Specialty, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'especialidadeId' })
    specialty!: Specialty

    @OneToMany(() => Appointment, (appointment) => appointment.doctor)
    appointments!: Appointment[]
}
````

### `src/entities/Patient.ts`

````typescript
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm'
import { Appointment } from './Appointment'

@Entity('pacientes')
export class Patient {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ type: 'varchar', name: 'nome' })
    name!: string

    @Column({ type: 'varchar', name: 'cpf', unique: true })
    cpf!: string

    @Column({ type: 'date', name: 'dataNascimento' })
    birthDate!: string

    @Column({ type: 'varchar', name: 'email' })
    email!: string

    @Column({ type: 'varchar', name: 'telefone', nullable: true })
    phone!: string | null

    @OneToMany(() => Appointment, (appointment) => appointment.patient)
    appointments!: Appointment[]
}
````

### `src/entities/Specialty.ts`

````typescript
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm'
import { Doctor } from './Doctor'

@Entity('especialidades')
export class Specialty {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ type: 'varchar', name: 'nome', unique: true })
    name!: string

    @Column({ type: 'varchar', name: 'descricao', nullable: true })
    description!: string | null

    @OneToMany(() => Doctor, (doctor) => doctor.specialty)
    doctors!: Doctor[]
}
````

### `src/entities/User.ts`

````typescript
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn
} from 'typeorm';

export enum UserRole {
    ATENDENTE = "ATENDENTE",
    ADMIN = "ADMIN"
}

@Entity("usuarios")
export class User {
    @PrimaryGeneratedColumn("uuid")
    id!: string

    @Column({ type: "varchar", name: "nome" })
    name!: string

    @Column({ type: "varchar", unique: true })
    email!: string

    @Column({ type: "varchar", name: "senha" })
    password!: string

    @Column({
        type: "enum",
        enum: UserRole,
        default: UserRole.ATENDENTE
    })
    role!: UserRole

    @CreateDateColumn({ name: "criadoEm" })
    createdAt!: Date
}
````

### `src/middlewares/authMiddleware.ts`

````typescript
import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../utils/jwt'
import { ApiError } from './errorHandler'
import { logger } from '../config/logger'

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const header = req.headers.authorization

    if (!header) {
        logger.warn('Authentication denied', {
            event: 'auth.denied',
            reason: 'missing_token',
            method: req.method,
            route: req.baseUrl || 'unmatched',
        })
        throw new ApiError(401, 'Token não informado.')
    }

    const [type, token] = header.split(' ')

    if (type !== 'Bearer' || !token) {
        logger.warn('Authentication denied', {
            event: 'auth.denied',
            reason: 'invalid_authorization_header',
            method: req.method,
            route: req.baseUrl || 'unmatched',
        })
        throw new ApiError(401, 'Token não informado.')
    }

    try {
        const payload = verifyToken(token)
        req.user = payload
        next()
    } catch {
        logger.warn('Authentication denied', {
            event: 'auth.denied',
            reason: 'invalid_or_expired_token',
            method: req.method,
            route: req.baseUrl || 'unmatched',
        })
        throw new ApiError(401, 'Token inválido ou expirado.')
    }
}
````

### `src/middlewares/cors.ts`

````typescript
import cors from 'cors'
import { NextFunction, Request, Response } from 'express'
import { ApiError } from './errorHandler'

const allowedMethods = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE']
const allowedHeaders = ['Content-Type', 'Authorization']

export function createCorsMiddleware() {
    const configuredOrigins =
        process.env.CORS_ORIGINS ?? 'http://localhost:5173'
    const allowedOrigins = configuredOrigins
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)

    if (allowedOrigins.length === 0 || allowedOrigins.includes('*')) {
        throw new Error(
            'CORS_ORIGINS deve conter uma lista explícita de origens permitidas.'
        )
    }

    return (req: Request, res: Response, next: NextFunction) => {
        const apiOrigin = `${req.protocol}://${req.get('host')}`

        return cors({
            origin(origin, callback) {
                if (
                    !origin ||
                    origin === apiOrigin ||
                    allowedOrigins.includes(origin)
                ) {
                    return callback(null, true)
                }

                return callback(
                    new ApiError(403, 'Origem não autorizada pelo CORS.')
                )
            },
            methods: allowedMethods,
            allowedHeaders,
        })(req, res, next)
    }
}
````

### `src/middlewares/errorHandler.ts`

````typescript
import { Request, Response, NextFunction } from 'express'
import { QueryFailedError } from 'typeorm'
import { logger } from '../config/logger'

export class ApiError extends Error {
    statusCode: number

    constructor(statusCode: number, message: string) {
        super(message)
        this.statusCode = statusCode
        this.name = 'ApiError'
    }
}

export function errorHandler(
    err: unknown,
    req: Request,
    res: Response,
    _next: NextFunction
) {
    if (err instanceof ApiError) {
        logger.warn('Request rejected', {
            method: req.method,
            route: getSafeRoute(req),
            statusCode: err.statusCode,
            message: err.message,
        })
        return res.status(err.statusCode).json({ error: err.message })
    }

    if (isMalformedJsonError(err)) {
        logger.warn('Request rejected', {
            method: req.method,
            route: getSafeRoute(req),
            statusCode: 400,
            reason: 'malformed_json',
        })
        return res.status(400).json({
            error: 'O corpo da requisição contém um JSON inválido.',
        })
    }

    if (err instanceof QueryFailedError) {
        const statusCode = getDatabaseErrorStatus(err)

        if (statusCode !== undefined) {
            logger.warn('Database request rejected', {
                method: req.method,
                route: getSafeRoute(req),
                statusCode,
                databaseErrorCode: getDatabaseErrorCode(err),
            })
            return res.status(statusCode).json({
                error:
                    statusCode === 409
                        ? 'Não foi possível concluir a operação devido a um conflito com os dados existentes.'
                        : 'Os dados informados são inválidos.',
            })
        }
    }

    if (getStatusCode(err) === 429) {
        logger.warn('Request rejected', {
            method: req.method,
            route: getSafeRoute(req),
            statusCode: 429,
            reason: 'rate_limit',
        })
        return res.status(429).json({
            error: 'Muitas requisições. Tente novamente mais tarde.',
        })
    }

    logger.error('Unhandled request error', {
        method: req.method,
        route: getSafeRoute(req),
        statusCode: 500,
        errorType: err instanceof Error ? err.constructor.name : 'UnknownError',
    })
    return res.status(500).json({ error: 'Erro interno do servidor.' })
}

function getSafeRoute(req: Request): string {
    if (req.route?.path) {
        return `${req.baseUrl}${req.route.path}`
    }

    return req.baseUrl || 'unmatched'
}

function isMalformedJsonError(error: unknown): boolean {
    return (
        typeof error === 'object' &&
        error !== null &&
        'type' in error &&
        error.type === 'entity.parse.failed'
    )
}

function getDatabaseErrorStatus(error: QueryFailedError): number | undefined {
    const code = getDatabaseErrorCode(error)

    if (code === '23505' || code === '23503' || code === '23001') {
        return 409
    }

    if (
        code === '23502' ||
        code === '23514' ||
        code === '22P02' ||
        code === '22007' ||
        code === '22008'
    ) {
        return 400
    }

    return undefined
}

function getDatabaseErrorCode(error: QueryFailedError): string | undefined {
    const driverError: unknown = error.driverError

    if (
        typeof driverError === 'object' &&
        driverError !== null &&
        'code' in driverError &&
        typeof driverError.code === 'string'
    ) {
        return driverError.code
    }

    return undefined
}

function getStatusCode(error: unknown): number | undefined {
    if (typeof error !== 'object' || error === null) {
        return undefined
    }

    if ('statusCode' in error && error.statusCode === 429) {
        return 429
    }

    if ('status' in error && error.status === 429) {
        return 429
    }
    return undefined
}
````

### `src/middlewares/notFound.ts`

````typescript
import { Request, Response } from 'express'

export function notFound(_req: Request, res: Response) {
    res.status(404).json({ error: 'Route not found.' })
}
````

### `src/middlewares/rateLimit.ts`

````typescript
import rateLimit from 'express-rate-limit'
import { Request, Response } from 'express'
import { logger } from '../config/logger'

function readPositiveInteger(name: string, defaultValue: number): number {
    const configuredValue = process.env[name]

    if (configuredValue === undefined) {
        return defaultValue
    }

    const value = Number(configuredValue)
    if (!Number.isSafeInteger(value) || value <= 0) {
        throw new Error(`${name} deve ser um número inteiro positivo.`)
    }

    return value
}

function createLimiter(windowMs: number, limit: number, routeLabel: string) {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: true,
        legacyHeaders: false,
        handler(_req: Request, res: Response) {
            const retryAfterMinutes = Math.ceil(windowMs / 60000)
            const timeUnit = retryAfterMinutes === 1 ? 'minuto' : 'minutos'

            logger.warn('Rate limit exceeded', {
                route: routeLabel,
                limit,
                windowMs,
            })

            return res.status(429).json({
                error: `Você atingiu o limite de ${limit} requisições. Tente novamente em ${retryAfterMinutes} ${timeUnit}.`,
                limit,
                windowMs,
            })
        },
    })
}

const globalWindowMs = readPositiveInteger(
    'RATE_LIMIT_WINDOW_MS',
    15 * 60 * 1000
)
const globalLimit = readPositiveInteger('RATE_LIMIT_MAX', 100)
const authWindowMs = readPositiveInteger(
    'AUTH_RATE_LIMIT_WINDOW_MS',
    15 * 60 * 1000
)
const authLimit = readPositiveInteger('AUTH_RATE_LIMIT_MAX', 5)

export const globalRateLimit = createLimiter(
    globalWindowMs,
    globalLimit,
    'todas as rotas'
)

export const authRateLimit = createLimiter(
    authWindowMs,
    authLimit,
    'rotas de autenticação'
)
````

### `src/middlewares/requestLogger.ts`

````typescript
import { NextFunction, Request, Response } from 'express'
import { logger } from '../config/logger'

export function requestLogger(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const startedAt = process.hrtime.bigint()

    res.on('finish', () => {
        const durationMs =
            Number(process.hrtime.bigint() - startedAt) / 1_000_000
        const route = getSafeRoute(req)

        logger.http('HTTP request completed', {
            method: req.method,
            route,
            statusCode: res.statusCode,
            durationMs: Number(durationMs.toFixed(2)),
        })
    })

    next()
}

function getSafeRoute(req: Request): string {
    if (req.route?.path) {
        return `${req.baseUrl}${req.route.path}`
    }

    return req.baseUrl || 'unmatched'
}
````

### `src/middlewares/roleMiddleware.ts`

````typescript
import { Request, Response, NextFunction } from 'express'
import { UserRole } from '../entities/User'
import { ApiError } from './errorHandler'
import { logger } from '../config/logger'

export function requireRole(...roles: UserRole[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        const { role } = req.user ?? {}

        if (!role) {
            logger.warn('Authorization denied', {
                event: 'authz.denied',
                reason: 'missing_role',
                method: req.method,
                route: req.baseUrl || 'unmatched',
            })
            throw new ApiError(401, 'Token não informado.')
        }

        if (!roles.includes(role)) {
            logger.warn('Authorization denied', {
                event: 'authz.denied',
                reason: 'insufficient_role',
                method: req.method,
                route: req.baseUrl || 'unmatched',
                role,
                requiredRoles: roles,
            })
            throw new ApiError(403, 'Acesso negado. Você não tem permissão para acessar este recurso.')
        }

        next()
    }
}
````

### `src/repositories/AppointmentRepository.ts`

````typescript
import { AppDataSource } from '../database/data-source'
import { Appointment, AppointmentStatus } from '../entities/Appointment'
import { PaginationOptions } from '../utils/listQuery'

export interface AppointmentFilters {
    from?: Date
    to?: Date
    status?: AppointmentStatus
    doctorId?: string
    patientId?: string
}

const appointmentRepository = AppDataSource.getRepository(Appointment)

export const appointmentRepositoryMethods = {
    findAll(
        filters: AppointmentFilters,
        pagination: PaginationOptions
    ): Promise<[Appointment[], number]> {
        const query = appointmentRepository
            .createQueryBuilder('appointment')
            .leftJoinAndSelect('appointment.doctor', 'doctor')
            .leftJoinAndSelect('appointment.patient', 'patient')
            .orderBy('appointment.dateTime', 'ASC')
            .skip((pagination.page - 1) * pagination.limit)
            .take(pagination.limit)

        if (filters.from) {
            query.andWhere('appointment.dateTime >= :from', {
                from: filters.from,
            })
        }

        if (filters.to) {
            query.andWhere('appointment.dateTime <= :to', { to: filters.to })
        }

        if (filters.status) {
            query.andWhere('appointment.status = :status', {
                status: filters.status,
            })
        }

        if (filters.doctorId) {
            query.andWhere('appointment.doctorId = :doctorId', {
                doctorId: filters.doctorId,
            })
        }

        if (filters.patientId) {
            query.andWhere('appointment.patientId = :patientId', {
                patientId: filters.patientId,
            })
        }

        return query.getManyAndCount()
    },

    findById(id: string): Promise<Appointment | null> {
        return appointmentRepository.findOne({
            where: { id },
            relations: { doctor: true, patient: true },
        })
    },

    findScheduledByDoctorAndDateTime(
        doctorId: string,
        dateTime: Date
    ): Promise<Appointment | null> {
        return appointmentRepository.findOneBy({
            doctorId,
            dateTime,
            status: AppointmentStatus.AGENDADA,
        })
    },

    create(data: Partial<Appointment>): Appointment {
        return appointmentRepository.create(data)
    },

    save(appointment: Appointment): Promise<Appointment> {
        return appointmentRepository.save(appointment)
    },

    async updateScheduledStatus(
        id: string,
        status: AppointmentStatus.REALIZADA | AppointmentStatus.CANCELADA,
        observations?: string
    ): Promise<boolean> {
        const update = await appointmentRepository.update(
            { id, status: AppointmentStatus.AGENDADA },
            { status, ...(observations !== undefined ? { observations } : {}) }
        )

        return (update.affected ?? 0) > 0
    },
}
````

### `src/repositories/DoctorRepository.ts`

````typescript
import { AppDataSource } from '../database/data-source'
import { Doctor } from '../entities/Doctor'
import { PaginationOptions } from '../utils/listQuery'

export interface DoctorFilters {
    name?: string
    specialtyId?: string
    specialty?: string
}

const doctorRepository = AppDataSource.getRepository(Doctor)

export const doctorRepositoryMethods = {
    findAll(
        filters: DoctorFilters,
        pagination: PaginationOptions
    ): Promise<[Doctor[], number]> {
        const query = doctorRepository
            .createQueryBuilder('doctor')
            .leftJoinAndSelect('doctor.specialty', 'specialty')
            .orderBy('doctor.name', 'ASC')
            .skip((pagination.page - 1) * pagination.limit)
            .take(pagination.limit)

        if (filters.name) {
            query.andWhere('doctor.name ILIKE :name', {
                name: `%${filters.name}%`,
            })
        }

        if (filters.specialtyId) {
            query.andWhere('specialty.id = :specialtyId', {
                specialtyId: filters.specialtyId,
            })
        }

        if (filters.specialty) {
            query.andWhere('specialty.name ILIKE :specialty', {
                specialty: `%${filters.specialty}%`,
            })
        }

        return query.getManyAndCount()
    },

    findById(id: string): Promise<Doctor | null> {
        return doctorRepository.findOne({
            where: { id },
            relations: { specialty: true },
        })
    },

    findByCrm(crm: string): Promise<Doctor | null> {
        return doctorRepository.findOneBy({ crm })
    },

    create(data: Partial<Doctor>): Doctor {
        return doctorRepository.create(data)
    },

    save(doctor: Doctor): Promise<Doctor> {
        return doctorRepository.save(doctor)
    },

    async delete(id: string): Promise<void> {
        await doctorRepository.delete(id)
    },
}
````

### `src/repositories/PatientRepository.ts`

````typescript
import { AppDataSource } from '../database/data-source'
import { Patient } from '../entities/Patient'
import { PaginationOptions } from '../utils/listQuery'

const patientRepository = AppDataSource.getRepository(Patient)

export const patientRepositoryMethods = {
    findAll(
        name: string | undefined,
        pagination: PaginationOptions
    ): Promise<[Patient[], number]> {
        const query = patientRepository
            .createQueryBuilder('patient')
            .orderBy('patient.name', 'ASC')
            .skip((pagination.page - 1) * pagination.limit)
            .take(pagination.limit)

        if (name) {
            query.where('patient.name ILIKE :name', { name: `%${name}%` })
        }

        return query.getManyAndCount()
    },

    findById(id: string): Promise<Patient | null> {
        return patientRepository.findOneBy({ id })
    },

    findByCpf(cpf: string): Promise<Patient | null> {
        return patientRepository.findOneBy({ cpf })
    },

    hasAppointments(id: string): Promise<boolean> {
        return AppDataSource.query(
            'SELECT EXISTS (SELECT 1 FROM consultas WHERE "pacienteId" = $1) AS exists',
            [id]
        ).then((rows: { exists: boolean }[]) => rows[0].exists)
    },

    create(data: Partial<Patient>): Patient {
        return patientRepository.create(data)
    },

    save(patient: Patient): Promise<Patient> {
        return patientRepository.save(patient)
    },

    async delete(id: string): Promise<void> {
        await patientRepository.delete(id)
    },
}
````

### `src/repositories/ReportRepository.ts`

````typescript
import { AppDataSource } from '../database/data-source'
import { Appointment } from '../entities/Appointment'
import { Doctor } from '../entities/Doctor'
import { Patient } from '../entities/Patient'
import { Specialty } from '../entities/Specialty'

export interface CountByStatusRow {
    status: string
    count: string
}

export interface AppointmentCountByDoctorRow {
    doctorId: string
    doctorName: string
    crm: string
    appointmentCount: string
}

export interface DoctorCountBySpecialtyRow {
    specialtyId: string
    specialtyName: string
    doctorCount: string
}

export interface PatientWithScheduledAppointmentsRow {
    patientId: string
    patientName: string
    scheduledAppointmentCount: string
}

const appointmentRepository = AppDataSource.getRepository(Appointment)
const doctorRepository = AppDataSource.getRepository(Doctor)
const specialtyRepository = AppDataSource.getRepository(Specialty)
const patientRepository = AppDataSource.getRepository(Patient)

export const reportRepository = {
    appointmentsByStatus(): Promise<CountByStatusRow[]> {
        return appointmentRepository
            .createQueryBuilder('appointment')
            .select('appointment.status', 'status')
            .addSelect('COUNT(appointment.id)', 'count')
            .groupBy('appointment.status')
            .orderBy('appointment.status', 'ASC')
            .getRawMany<CountByStatusRow>()
    },

    appointmentsByDoctor(): Promise<AppointmentCountByDoctorRow[]> {
        return doctorRepository
            .createQueryBuilder('doctor')
            .leftJoin('doctor.appointments', 'appointment')
            .select('doctor.id', 'doctorId')
            .addSelect('doctor.name', 'doctorName')
            .addSelect('doctor.crm', 'crm')
            .addSelect('COUNT(appointment.id)', 'appointmentCount')
            .groupBy('doctor.id')
            .addGroupBy('doctor.name')
            .addGroupBy('doctor.crm')
            .orderBy('COUNT(appointment.id)', 'DESC')
            .addOrderBy('doctor.name', 'ASC')
            .getRawMany<AppointmentCountByDoctorRow>()
    },

    doctorsBySpecialty(): Promise<DoctorCountBySpecialtyRow[]> {
        return specialtyRepository
            .createQueryBuilder('specialty')
            .leftJoin('specialty.doctors', 'doctor')
            .select('specialty.id', 'specialtyId')
            .addSelect('specialty.name', 'specialtyName')
            .addSelect('COUNT(doctor.id)', 'doctorCount')
            .groupBy('specialty.id')
            .addGroupBy('specialty.name')
            .orderBy('specialty.name', 'ASC')
            .getRawMany<DoctorCountBySpecialtyRow>()
    },

    patientsWithScheduledAppointments(): Promise<
        PatientWithScheduledAppointmentsRow[]
    > {
        return patientRepository
            .createQueryBuilder('patient')
            .innerJoin(
                'patient.appointments',
                'appointment',
                'appointment.status = :status',
                { status: 'agendada' }
            )
            .select('patient.id', 'patientId')
            .addSelect('patient.name', 'patientName')
            .addSelect('COUNT(appointment.id)', 'scheduledAppointmentCount')
            .groupBy('patient.id')
            .addGroupBy('patient.name')
            .orderBy('COUNT(appointment.id)', 'DESC')
            .addOrderBy('patient.name', 'ASC')
            .getRawMany<PatientWithScheduledAppointmentsRow>()
    },
}
````

### `src/repositories/SpecialtyRepository.ts`

````typescript
import { AppDataSource } from '../database/data-source'
import { Specialty } from '../entities/Specialty'
import { PaginationOptions } from '../utils/listQuery'

const specialtyRepository = AppDataSource.getRepository(Specialty)

export const specialtyRepositoryMethods = {
    findAll(pagination: PaginationOptions): Promise<[Specialty[], number]> {
        return specialtyRepository.findAndCount({
            order: { name: 'ASC' },
            skip: (pagination.page - 1) * pagination.limit,
            take: pagination.limit,
        })
    },

    findById(id: string): Promise<Specialty | null> {
        return specialtyRepository.findOneBy({ id })
    },

    findByName(name: string): Promise<Specialty | null> {
        return specialtyRepository.findOneBy({ name })
    },

    hasDoctors(id: string): Promise<boolean> {
        return AppDataSource.query(
            'SELECT EXISTS (SELECT 1 FROM medicos WHERE "especialidadeId" = $1) AS exists',
            [id]
        ).then((rows: { exists: boolean }[]) => rows[0].exists)
    },

    create(data: Partial<Specialty>): Specialty {
        return specialtyRepository.create(data)
    },

    save(specialty: Specialty): Promise<Specialty> {
        return specialtyRepository.save(specialty)
    },

    async delete(id: string): Promise<void> {
        await specialtyRepository.delete(id)
    },
}
````

### `src/repositories/UserRepository.ts`

````typescript
import { Repository } from 'typeorm'
import { AppDataSource } from '../database/data-source'
import { User } from '../entities/User'

export const userRepository = AppDataSource.getRepository(User)
````

### `src/routes/admin.routes.ts`

````typescript
import { Router } from 'express'
import { AdminController } from '../controllers/AdminController'
import { UserRole } from '../entities/User'
import { authMiddleware } from '../middlewares/authMiddleware'
import { requireRole } from '../middlewares/roleMiddleware'

const adminRoutes = Router()
const adminController = new AdminController()

adminRoutes.get(
    '/ping',
    authMiddleware,
    requireRole(UserRole.ADMIN),
    (req, res) => adminController.ping(req, res)
)

export { adminRoutes }
````

### `src/routes/appointments.routes.ts`

````typescript
import { Router } from 'express'
import { AppointmentController } from '../controllers/AppointmentController'
import { UserRole } from '../entities/User'
import { authMiddleware } from '../middlewares/authMiddleware'
import { requireRole } from '../middlewares/roleMiddleware'

const appointmentsRoutes = Router()
const appointmentController = new AppointmentController()
const clinicRoles = [UserRole.ADMIN, UserRole.ATENDENTE]

appointmentsRoutes.use(authMiddleware)

appointmentsRoutes.get(
    '/',
    requireRole(...clinicRoles),
    (req, res) => appointmentController.list(req, res)
)
appointmentsRoutes.get(
    '/:id',
    requireRole(...clinicRoles),
    (req, res) => appointmentController.getById(req, res)
)
appointmentsRoutes.post(
    '/',
    requireRole(...clinicRoles),
    (req, res) => appointmentController.schedule(req, res)
)
appointmentsRoutes.patch(
    '/:id/atendimento',
    requireRole(...clinicRoles),
    (req, res) => appointmentController.complete(req, res)
)
appointmentsRoutes.patch(
    '/:id/cancelamento',
    requireRole(...clinicRoles),
    (req, res) => appointmentController.cancel(req, res)
)

export { appointmentsRoutes }
````

### `src/routes/auth.routes.ts`

````typescript
import { Router } from 'express'
import { AuthController } from '../controllers/AuthController'
import { authRateLimit } from '../middlewares/rateLimit'

const authRoutes = Router()
const authController = new AuthController()

authRoutes.post(
    '/register',
    authRateLimit,
    (req, res) => authController.register(req, res)
)

authRoutes.post(
    '/login',
    authRateLimit,
    (req, res) => authController.login(req, res)
)

export { authRoutes }
````

### `src/routes/doctors.routes.ts`

````typescript
import { Router } from 'express'
import { DoctorController } from '../controllers/DoctorController'
import { UserRole } from '../entities/User'
import { authMiddleware } from '../middlewares/authMiddleware'
import { requireRole } from '../middlewares/roleMiddleware'

const doctorsRoutes = Router()
const doctorController = new DoctorController()

doctorsRoutes.use(authMiddleware)

doctorsRoutes.get(
    '/',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => doctorController.list(req, res)
)
doctorsRoutes.get(
    '/:id',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => doctorController.getById(req, res)
)
doctorsRoutes.post(
    '/',
    requireRole(UserRole.ADMIN),
    (req, res) => doctorController.create(req, res)
)
doctorsRoutes.put(
    '/:id',
    requireRole(UserRole.ADMIN),
    (req, res) => doctorController.update(req, res)
)
doctorsRoutes.delete(
    '/:id',
    requireRole(UserRole.ADMIN),
    (req, res) => doctorController.remove(req, res)
)

export { doctorsRoutes }
````

### `src/routes/index.ts`

````typescript
import { Router } from 'express'
import { adminRoutes } from './admin.routes'
import { authRoutes } from './auth.routes'
import { usersRoutes } from './users.routes'
import { specialtiesRoutes } from './specialties.routes'
import { doctorsRoutes } from './doctors.routes'
import { patientsRoutes } from './patients.routes'
import { appointmentsRoutes } from './appointments.routes'
import { reportsRoutes } from './reports.routes'

const routes = Router()

routes.use('/auth', authRoutes)
routes.use('/users', usersRoutes)
routes.use('/especialidades', specialtiesRoutes)
routes.use('/medicos', doctorsRoutes)
routes.use('/pacientes', patientsRoutes)
routes.use('/consultas', appointmentsRoutes)
routes.use('/relatorios', reportsRoutes)
routes.use('/admin', adminRoutes)

export { routes }
````

### `src/routes/patients.routes.ts`

````typescript
import { Router } from 'express'
import { PatientController } from '../controllers/PatientController'
import { UserRole } from '../entities/User'
import { authMiddleware } from '../middlewares/authMiddleware'
import { requireRole } from '../middlewares/roleMiddleware'

const patientsRoutes = Router()
const patientController = new PatientController()

patientsRoutes.use(authMiddleware)

patientsRoutes.get(
    '/',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => patientController.list(req, res)
)
patientsRoutes.get(
    '/:id',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => patientController.getById(req, res)
)
patientsRoutes.post(
    '/',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => patientController.create(req, res)
)
patientsRoutes.put(
    '/:id',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => patientController.update(req, res)
)
patientsRoutes.delete(
    '/:id',
    requireRole(UserRole.ADMIN),
    (req, res) => patientController.remove(req, res)
)

export { patientsRoutes }
````

### `src/routes/reports.routes.ts`

````typescript
import { Router } from 'express'
import { ReportController } from '../controllers/ReportController'
import { UserRole } from '../entities/User'
import { authMiddleware } from '../middlewares/authMiddleware'
import { requireRole } from '../middlewares/roleMiddleware'

const reportsRoutes = Router()
const reportController = new ReportController()

reportsRoutes.use(authMiddleware, requireRole(UserRole.ADMIN))

reportsRoutes.get('/consultas-por-status', (req, res) =>
    reportController.appointmentsByStatus(req, res)
)
reportsRoutes.get('/consultas-por-medico', (req, res) =>
    reportController.appointmentsByDoctor(req, res)
)
reportsRoutes.get('/medicos-por-especialidade', (req, res) =>
    reportController.doctorsBySpecialty(req, res)
)
reportsRoutes.get('/pacientes-com-consultas-agendadas', (req, res) =>
    reportController.patientsWithScheduledAppointments(req, res)
)

export { reportsRoutes }
````

### `src/routes/specialties.routes.ts`

````typescript
import { Router } from 'express'
import { SpecialtyController } from '../controllers/SpecialtyController'
import { authMiddleware } from '../middlewares/authMiddleware'
import { requireRole } from '../middlewares/roleMiddleware'
import { UserRole } from '../entities/User'

const specialtiesRoutes = Router()
const specialtyController = new SpecialtyController()

specialtiesRoutes.use(authMiddleware)

specialtiesRoutes.get(
    '/',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => specialtyController.list(req, res)
)
specialtiesRoutes.get(
    '/:id',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => specialtyController.getById(req, res)
)
specialtiesRoutes.post(
    '/',
    requireRole(UserRole.ADMIN),
    (req, res) => specialtyController.create(req, res)
)
specialtiesRoutes.put(
    '/:id',
    requireRole(UserRole.ADMIN),
    (req, res) => specialtyController.update(req, res)
)
specialtiesRoutes.delete(
    '/:id',
    requireRole(UserRole.ADMIN),
    (req, res) => specialtyController.remove(req, res)
)

export { specialtiesRoutes }
````

### `src/routes/users.routes.ts`

````typescript
import { Router } from 'express'
import { UserController } from '../controllers/UserController'
import { authMiddleware } from '../middlewares/authMiddleware'

const usersRoutes = Router()
const userController = new UserController()

usersRoutes.get('/me', authMiddleware, (req, res) =>
    userController.getProfile(req, res)
)

export { usersRoutes }
````

### `src/server.ts`

````typescript
import 'reflect-metadata'
import 'dotenv/config'
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import { AppDataSource } from './database/data-source'
import { routes } from './routes'
import { notFound } from './middlewares/notFound'
import { errorHandler } from './middlewares/errorHandler'
import { createCorsMiddleware } from './middlewares/cors'
import { globalRateLimit } from './middlewares/rateLimit'
import { requestLogger } from './middlewares/requestLogger'
import { logger } from './config/logger'
import { openApiSpec } from './config/swagger'

const app = express()
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0)

if (!Number.isSafeInteger(trustProxyHops) || trustProxyHops < 0) {
    throw new Error('TRUST_PROXY_HOPS deve ser um número inteiro não negativo.')
}

app.set('trust proxy', trustProxyHops)
app.use(requestLogger)
app.use(createCorsMiddleware())
app.get('/health', async (_req, res) => {
    try {
        await AppDataSource.query('SELECT 1')
        return res.status(200).json({ status: 'ok', database: 'connected' })
    } catch {
        return res.status(503).json({ status: 'error', database: 'disconnected' })
    }
})
app.get('/api-docs.json', (_req, res) => res.json(openApiSpec))
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
        customSiteTitle: 'CliniCenter API - Documentação',
    })
)
app.use(globalRateLimit)
app.use(express.json())
app.use(routes)

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 3000

AppDataSource.initialize()
    .then(() => {
        logger.info('Database connection established')
        app.listen(PORT, () => {
            logger.info('CliniCenter API started', { port: PORT })
        })
    })
    .catch((error: unknown) => {
        logger.error('Database initialization failed', {
            errorType:
                error instanceof Error ? error.constructor.name : 'UnknownError',
        })
    })
````

### `src/services/AppointmentService.ts`

````typescript
import { QueryFailedError } from 'typeorm'
import { CompleteAppointmentDTO } from '../dtos/CompleteAppointmentDTO'
import { CreateAppointmentDTO } from '../dtos/CreateAppointmentDTO'
import { Appointment, AppointmentStatus } from '../entities/Appointment'
import { ApiError } from '../middlewares/errorHandler'
import { appointmentRepositoryMethods } from '../repositories/AppointmentRepository'
import { doctorRepositoryMethods } from '../repositories/DoctorRepository'
import { patientRepositoryMethods } from '../repositories/PatientRepository'
import { validateDto } from '../utils/validateDto'
import {
    buildPaginatedResult,
    PaginatedResult,
    PaginationOptions,
    parseOptionalDateQuery,
    parseOptionalQueryString,
    parseOptionalUuidQuery,
} from '../utils/listQuery'
import { AppointmentFilters } from '../repositories/AppointmentRepository'
import { logger } from '../config/logger'

type AppointmentPayload = Record<string, unknown>

export class AppointmentService {
    async list(
        query: Record<string, unknown>,
        pagination: PaginationOptions
    ): Promise<PaginatedResult<Appointment>> {
        const status = parseOptionalQueryString(query, 'status')
        if (
            status !== undefined &&
            !Object.values(AppointmentStatus).includes(status as AppointmentStatus)
        ) {
            throw new ApiError(
                400,
                'status deve ser agendada, realizada ou cancelada.'
            )
        }

        const filters: AppointmentFilters = {
            from: parseOptionalDateQuery(query, 'from'),
            to: parseOptionalDateQuery(query, 'to'),
            status: status as AppointmentStatus | undefined,
            doctorId: parseOptionalUuidQuery(query, 'doctorId'),
            patientId: parseOptionalUuidQuery(query, 'patientId'),
        }

        if (filters.from && filters.to && filters.from > filters.to) {
            throw new ApiError(400, 'from não pode ser posterior a to.')
        }

        const result = await appointmentRepositoryMethods.findAll(
            filters,
            pagination
        )
        return buildPaginatedResult(result, pagination)
    }

    async getById(id: string): Promise<Appointment> {
        this.validateId(id)
        const appointment = await appointmentRepositoryMethods.findById(id)

        if (!appointment) {
            throw new ApiError(404, 'Consulta não encontrada.')
        }

        return appointment
    }

    async schedule(payload: AppointmentPayload): Promise<Appointment> {
        const dto = await validateDto(CreateAppointmentDTO, payload)
        const dateTime = new Date(dto.dateTime)

        if (dateTime.getTime() <= Date.now()) {
            throw new ApiError(400, 'A data e o horário da consulta devem ser futuros.')
        }

        const doctor = await doctorRepositoryMethods.findById(dto.doctorId)
        if (!doctor) {
            throw new ApiError(404, 'Médico não encontrado.')
        }

        const patient = await patientRepositoryMethods.findById(dto.patientId)
        if (!patient) {
            throw new ApiError(404, 'Paciente não encontrado.')
        }

        const existing = await appointmentRepositoryMethods.findScheduledByDoctorAndDateTime(
            dto.doctorId,
            dateTime
        )
        if (existing) {
            throw new ApiError(409, 'O médico já possui uma consulta agendada nesse horário.')
        }

        const appointment = appointmentRepositoryMethods.create({
            doctorId: dto.doctorId,
            patientId: dto.patientId,
            dateTime,
            status: AppointmentStatus.AGENDADA,
            observations: null,
        })

        try {
            const saved = await appointmentRepositoryMethods.save(appointment)
            const scheduledAppointment = await this.getById(saved.id)
            logger.info('Appointment scheduled', {
                event: 'appointment.scheduled',
            })
            return scheduledAppointment
        } catch (error) {
            if (this.isUniqueConstraintViolation(error)) {
                throw new ApiError(409, 'O médico já possui uma consulta agendada nesse horário.')
            }

            if (this.isForeignKeyConstraintViolation(error)) {
                throw new ApiError(404, 'Médico ou paciente não encontrado.')
            }

            throw error
        }
    }

    async complete(
        id: string,
        payload: AppointmentPayload
    ): Promise<Appointment> {
        const appointment = await this.getById(id)
        this.ensureScheduled(appointment)
        const dto = await validateDto(CompleteAppointmentDTO, payload)

        const updated = await appointmentRepositoryMethods.updateScheduledStatus(
            id,
            AppointmentStatus.REALIZADA,
            dto.observations ?? undefined
        )

        if (!updated) {
            await this.ensureStillScheduled(id)
        }

        const completedAppointment = await this.getById(id)
        logger.info('Appointment completed', {
            event: 'appointment.completed',
        })
        return completedAppointment
    }

    async cancel(id: string): Promise<Appointment> {
        const appointment = await this.getById(id)
        this.ensureScheduled(appointment)

        const updated = await appointmentRepositoryMethods.updateScheduledStatus(
            id,
            AppointmentStatus.CANCELADA
        )

        if (!updated) {
            await this.ensureStillScheduled(id)
        }

        const cancelledAppointment = await this.getById(id)
        logger.info('Appointment cancelled', {
            event: 'appointment.cancelled',
        })
        return cancelledAppointment
    }

    private async ensureStillScheduled(id: string): Promise<void> {
        const current = await this.getById(id)
        this.ensureScheduled(current)
    }

    private ensureScheduled(appointment: Appointment): void {
        if (appointment.status !== AppointmentStatus.AGENDADA) {
            throw new ApiError(
                409,
                'Somente consultas agendadas podem ser atendidas ou canceladas.'
            )
        }
    }

    private validateId(id: string): void {
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            throw new ApiError(400, 'Identificador de consulta inválido.')
        }
    }

    private isUniqueConstraintViolation(error: unknown): boolean {
        return (
            error instanceof QueryFailedError &&
            this.getPostgresErrorCode(error) === '23505'
        )
    }

    private isForeignKeyConstraintViolation(error: unknown): boolean {
        return (
            error instanceof QueryFailedError &&
            this.getPostgresErrorCode(error) === '23503'
        )
    }

    private getPostgresErrorCode(error: QueryFailedError): string | undefined {
        const driverError: unknown = error.driverError

        if (
            typeof driverError === 'object' &&
            driverError !== null &&
            'code' in driverError &&
            typeof driverError.code === 'string'
        ) {
            return driverError.code
        }

        return undefined
    }
}
````

### `src/services/AuthService.ts`

````typescript
import { LoginDTO } from '../dtos/LoginDTO'
import { RegisterUserDTO } from '../dtos/RegisterUserDTO'
import { User, UserRole } from '../entities/User'
import { ApiError } from '../middlewares/errorHandler'
import { userRepository } from '../repositories/UserRepository'
import { comparePassword, hashPassword } from '../utils/bcrypt'
import { generateToken } from '../utils/jwt'
import { validateDto } from '../utils/validateDto'
import { logger } from '../config/logger'

type RegisterUserPayload = Record<string, unknown>

export interface LoginResponse {
    token: string
    id: string
    role: UserRole
}

export class AuthService {
    async registerUser(payload: RegisterUserPayload): Promise<User> {
        try {
            const dto = await validateDto(RegisterUserDTO, payload)

            if (Object.prototype.hasOwnProperty.call(payload, 'role')) {
                throw new ApiError(
                    400,
                    'O perfil do usuário é definido automaticamente como ATENDENTE.'
                )
            }

            const existingEmail = await userRepository.findOneBy({
                email: dto.email,
            })

            if (existingEmail) {
                throw new ApiError(409, 'Email já cadastrado.')
            }

            const passwordHash = await hashPassword(dto.password)
            const user = userRepository.create({
                name: dto.name,
                email: dto.email,
                password: passwordHash,
                role: UserRole.ATENDENTE,
            })

            const savedUser = await userRepository.save(user)
            logger.info('User registration succeeded', {
                event: 'auth.register',
                outcome: 'success',
            })
            return savedUser
        } catch (error) {
            if (error instanceof ApiError && error.statusCode < 500) {
                logger.warn('User registration failed', {
                    event: 'auth.register',
                    outcome: 'failure',
                    statusCode: error.statusCode,
                })
            } else {
                logger.error('User registration failed due to a system error', {
                    event: 'auth.register',
                    errorType:
                        error instanceof Error
                            ? error.constructor.name
                            : 'UnknownError',
                })
            }

            throw error
        }
    }

    async login(payload: RegisterUserPayload): Promise<LoginResponse> {
        try {
            const dto = await validateDto(LoginDTO, payload)
            const user = await userRepository.findOneBy({ email: dto.email })

            if (!user) {
                throw new ApiError(401, 'Credenciais inválidas.')
            }

            const validPassword = await comparePassword(
                dto.password,
                user.password
            )

            if (!validPassword) {
                throw new ApiError(401, 'Credenciais inválidas.')
            }

            const result = {
                token: generateToken({ id: user.id, role: user.role }),
                id: user.id,
                role: user.role,
            }
            logger.info('User login succeeded', {
                event: 'auth.login',
                outcome: 'success',
            })
            return result
        } catch (error) {
            if (error instanceof ApiError && error.statusCode < 500) {
                logger.warn('User login failed', {
                    event: 'auth.login',
                    outcome: 'failure',
                    statusCode: error.statusCode,
                })
            } else {
                logger.error('User login failed due to a system error', {
                    event: 'auth.login',
                    errorType:
                        error instanceof Error
                            ? error.constructor.name
                            : 'UnknownError',
                })
            }

            throw error
        }
    }
}
````

### `src/services/DoctorService.ts`

````typescript
import { QueryFailedError } from 'typeorm'
import { CreateDoctorDTO } from '../dtos/CreateDoctorDTO'
import { UpdateDoctorDTO } from '../dtos/UpdateDoctorDTO'
import { Doctor } from '../entities/Doctor'
import { ApiError } from '../middlewares/errorHandler'
import { doctorRepositoryMethods } from '../repositories/DoctorRepository'
import { specialtyRepositoryMethods } from '../repositories/SpecialtyRepository'
import { validateDto } from '../utils/validateDto'
import {
    buildPaginatedResult,
    PaginatedResult,
    PaginationOptions,
    parseOptionalQueryString,
    parseOptionalUuidQuery,
} from '../utils/listQuery'
import { DoctorFilters } from '../repositories/DoctorRepository'

type DoctorPayload = Record<string, unknown>

export class DoctorService {
    async list(
        query: Record<string, unknown>,
        pagination: PaginationOptions
    ): Promise<PaginatedResult<Doctor>> {
        const filters: DoctorFilters = {
            name: parseOptionalQueryString(query, 'name'),
            specialtyId: parseOptionalUuidQuery(query, 'specialtyId'),
            specialty: parseOptionalQueryString(query, 'specialty'),
        }
        const result = await doctorRepositoryMethods.findAll(filters, pagination)
        return buildPaginatedResult(result, pagination)
    }

    async getById(id: string): Promise<Doctor> {
        this.validateId(id)
        const doctor = await doctorRepositoryMethods.findById(id)

        if (!doctor) {
            throw new ApiError(404, 'Médico não encontrado.')
        }

        return doctor
    }

    async create(payload: DoctorPayload): Promise<Doctor> {
        const dto = await validateDto(CreateDoctorDTO, payload)
        await this.ensureSpecialtyExists(dto.specialtyId)

        const doctor = doctorRepositoryMethods.create({
            name: dto.name,
            crm: dto.crm,
            email: dto.email,
            phone: dto.phone ?? null,
            specialtyId: dto.specialtyId,
        })

        try {
            return await doctorRepositoryMethods.save(doctor)
        } catch (error) {
            if (this.isUniqueConstraintViolation(error)) {
                throw new ApiError(409, 'Já existe um médico com esse CRM.')
            }

            if (this.isForeignKeyConstraintViolation(error)) {
                throw new ApiError(404, 'Especialidade não encontrada.')
            }

            throw error
        }
    }

    async update(id: string, payload: DoctorPayload): Promise<Doctor> {
        const doctor = await this.getById(id)
        const dto = await validateDto(UpdateDoctorDTO, payload)

        if (
            dto.name === undefined &&
            dto.crm === undefined &&
            dto.email === undefined &&
            dto.phone === undefined &&
            dto.specialtyId === undefined
        ) {
            throw new ApiError(400, 'Informe ao menos um campo para atualização.')
        }

        if (dto.crm !== undefined && dto.crm !== doctor.crm) {
            const existing = await doctorRepositoryMethods.findByCrm(dto.crm)

            if (existing) {
                throw new ApiError(409, 'Já existe um médico com esse CRM.')
            }

            doctor.crm = dto.crm
        }

        if (dto.specialtyId !== undefined) {
            await this.ensureSpecialtyExists(dto.specialtyId)
            doctor.specialtyId = dto.specialtyId
        }

        if (dto.name !== undefined) doctor.name = dto.name
        if (dto.email !== undefined) doctor.email = dto.email
        if (dto.phone !== undefined) doctor.phone = dto.phone

        try {
            return await doctorRepositoryMethods.save(doctor)
        } catch (error) {
            if (this.isUniqueConstraintViolation(error)) {
                throw new ApiError(409, 'Já existe um médico com esse CRM.')
            }

            if (this.isForeignKeyConstraintViolation(error)) {
                throw new ApiError(404, 'Especialidade não encontrada.')
            }

            throw error
        }
    }

    async remove(id: string): Promise<void> {
        await this.getById(id)

        try {
            await doctorRepositoryMethods.delete(id)
        } catch (error) {
            if (this.isForeignKeyConstraintViolation(error)) {
                throw new ApiError(
                    409,
                    'Não é possível remover um médico com consultas vinculadas.'
                )
            }

            throw error
        }
    }

    private async ensureSpecialtyExists(id: string): Promise<void> {
        const specialty = await specialtyRepositoryMethods.findById(id)

        if (!specialty) {
            throw new ApiError(404, 'Especialidade não encontrada.')
        }
    }

    private validateId(id: string): void {
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            throw new ApiError(400, 'Identificador de médico inválido.')
        }
    }

    private isUniqueConstraintViolation(error: unknown): boolean {
        return (
            error instanceof QueryFailedError &&
            this.getPostgresErrorCode(error) === '23505'
        )
    }

    private isForeignKeyConstraintViolation(error: unknown): boolean {
        return (
            error instanceof QueryFailedError &&
            this.getPostgresErrorCode(error) === '23503'
        )
    }

    private getPostgresErrorCode(error: QueryFailedError): string | undefined {
        const driverError: unknown = error.driverError

        if (
            typeof driverError === 'object' &&
            driverError !== null &&
            'code' in driverError &&
            typeof driverError.code === 'string'
        ) {
            return driverError.code
        }

        return undefined
    }
}
````

### `src/services/PatientService.ts`

````typescript
import { QueryFailedError } from 'typeorm'
import { CreatePatientDTO } from '../dtos/CreatePatientDTO'
import { UpdatePatientDTO } from '../dtos/UpdatePatientDTO'
import { Patient } from '../entities/Patient'
import { ApiError } from '../middlewares/errorHandler'
import { patientRepositoryMethods } from '../repositories/PatientRepository'
import { validateDto } from '../utils/validateDto'
import {
    buildPaginatedResult,
    PaginatedResult,
    PaginationOptions,
    parseOptionalQueryString,
} from '../utils/listQuery'

type PatientPayload = Record<string, unknown>

export class PatientService {
    async list(
        query: Record<string, unknown>,
        pagination: PaginationOptions
    ): Promise<PaginatedResult<Patient>> {
        const name = parseOptionalQueryString(query, 'name')
        const result = await patientRepositoryMethods.findAll(name, pagination)
        return buildPaginatedResult(result, pagination)
    }

    async getById(id: string): Promise<Patient> {
        this.validateId(id)
        const patient = await patientRepositoryMethods.findById(id)

        if (!patient) {
            throw new ApiError(404, 'Paciente não encontrado.')
        }

        return patient
    }

    async create(payload: PatientPayload): Promise<Patient> {
        const dto = await validateDto(CreatePatientDTO, payload)
        const cpf = this.normalizeCpf(dto.cpf)
        const existing = await patientRepositoryMethods.findByCpf(cpf)

        if (existing) {
            throw new ApiError(409, 'Já existe um paciente com esse CPF.')
        }

        const patient = patientRepositoryMethods.create({
            name: dto.name,
            cpf,
            birthDate: dto.birthDate,
            email: dto.email,
            phone: dto.phone ?? null,
        })

        try {
            return await patientRepositoryMethods.save(patient)
        } catch (error) {
            if (this.isUniqueConstraintViolation(error)) {
                throw new ApiError(409, 'Já existe um paciente com esse CPF.')
            }

            throw error
        }
    }

    async update(id: string, payload: PatientPayload): Promise<Patient> {
        const patient = await this.getById(id)
        const dto = await validateDto(UpdatePatientDTO, payload)

        if (
            dto.name === undefined &&
            dto.cpf === undefined &&
            dto.birthDate === undefined &&
            dto.email === undefined &&
            dto.phone === undefined
        ) {
            throw new ApiError(400, 'Informe ao menos um campo para atualização.')
        }

        if (dto.cpf !== undefined) {
            const cpf = this.normalizeCpf(dto.cpf)

            if (cpf !== patient.cpf) {
                const existing = await patientRepositoryMethods.findByCpf(cpf)

                if (existing) {
                    throw new ApiError(409, 'Já existe um paciente com esse CPF.')
                }

                patient.cpf = cpf
            }
        }

        if (dto.name !== undefined) patient.name = dto.name
        if (dto.birthDate !== undefined) patient.birthDate = dto.birthDate
        if (dto.email !== undefined) patient.email = dto.email
        if (dto.phone !== undefined) patient.phone = dto.phone

        try {
            return await patientRepositoryMethods.save(patient)
        } catch (error) {
            if (this.isUniqueConstraintViolation(error)) {
                throw new ApiError(409, 'Já existe um paciente com esse CPF.')
            }

            throw error
        }
    }

    async remove(id: string): Promise<void> {
        await this.getById(id)

        if (await patientRepositoryMethods.hasAppointments(id)) {
            throw new ApiError(
                409,
                'Não é possível remover um paciente com consultas vinculadas.'
            )
        }

        try {
            await patientRepositoryMethods.delete(id)
        } catch (error) {
            if (this.isForeignKeyConstraintViolation(error)) {
                throw new ApiError(
                    409,
                    'Não é possível remover um paciente com consultas vinculadas.'
                )
            }

            throw error
        }
    }

    private normalizeCpf(cpf: string): string {
        return cpf.replace(/\D/g, '')
    }

    private validateId(id: string): void {
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            throw new ApiError(400, 'Identificador de paciente inválido.')
        }
    }

    private isUniqueConstraintViolation(error: unknown): boolean {
        return (
            error instanceof QueryFailedError &&
            this.getPostgresErrorCode(error) === '23505'
        )
    }

    private isForeignKeyConstraintViolation(error: unknown): boolean {
        return (
            error instanceof QueryFailedError &&
            this.getPostgresErrorCode(error) === '23503'
        )
    }

    private getPostgresErrorCode(error: QueryFailedError): string | undefined {
        const driverError: unknown = error.driverError

        if (
            typeof driverError === 'object' &&
            driverError !== null &&
            'code' in driverError &&
            typeof driverError.code === 'string'
        ) {
            return driverError.code
        }

        return undefined
    }
}
````

### `src/services/ReportService.ts`

````typescript
import { AppointmentStatus } from '../entities/Appointment'
import { reportRepository } from '../repositories/ReportRepository'

export class ReportService {
    async appointmentsByStatus() {
        const rows = await reportRepository.appointmentsByStatus()
        const counts = new Map(rows.map((row) => [row.status, Number(row.count)]))

        return Object.values(AppointmentStatus).map((status) => ({
            status,
            count: counts.get(status) ?? 0,
        }))
    }

    async appointmentsByDoctor() {
        const rows = await reportRepository.appointmentsByDoctor()

        return rows.map((row) => ({
            doctorId: row.doctorId,
            doctorName: row.doctorName,
            crm: row.crm,
            appointmentCount: Number(row.appointmentCount),
        }))
    }

    async doctorsBySpecialty() {
        const rows = await reportRepository.doctorsBySpecialty()

        return rows.map((row) => ({
            specialtyId: row.specialtyId,
            specialtyName: row.specialtyName,
            doctorCount: Number(row.doctorCount),
        }))
    }

    async patientsWithScheduledAppointments() {
        const rows = await reportRepository.patientsWithScheduledAppointments()

        return rows.map((row) => ({
            patientId: row.patientId,
            patientName: row.patientName,
            scheduledAppointmentCount: Number(row.scheduledAppointmentCount),
        }))
    }
}
````

### `src/services/SpecialtyService.ts`

````typescript
import { QueryFailedError } from 'typeorm'
import { CreateSpecialtyDTO } from '../dtos/CreateSpecialtyDTO'
import { UpdateSpecialtyDTO } from '../dtos/UpdateSpecialtyDTO'
import { Specialty } from '../entities/Specialty'
import { ApiError } from '../middlewares/errorHandler'
import { specialtyRepositoryMethods } from '../repositories/SpecialtyRepository'
import { validateDto } from '../utils/validateDto'
import {
    buildPaginatedResult,
    PaginatedResult,
    PaginationOptions,
} from '../utils/listQuery'

type SpecialtyPayload = Record<string, unknown>

export class SpecialtyService {
    async list(pagination: PaginationOptions): Promise<PaginatedResult<Specialty>> {
        const result = await specialtyRepositoryMethods.findAll(pagination)
        return buildPaginatedResult(result, pagination)
    }

    async getById(id: string): Promise<Specialty> {
        this.validateId(id)
        const specialty = await specialtyRepositoryMethods.findById(id)

        if (!specialty) {
            throw new ApiError(404, 'Especialidade não encontrada.')
        }

        return specialty
    }

    async create(payload: SpecialtyPayload): Promise<Specialty> {
        const dto = await validateDto(CreateSpecialtyDTO, payload)
        const existing = await specialtyRepositoryMethods.findByName(dto.name)

        if (existing) {
            throw new ApiError(409, 'Já existe uma especialidade com esse nome.')
        }

        const specialty = specialtyRepositoryMethods.create({
            name: dto.name,
            description: dto.description ?? null,
        })

        try {
            return await specialtyRepositoryMethods.save(specialty)
        } catch (error) {
            if (this.isUniqueConstraintViolation(error)) {
                throw new ApiError(409, 'Já existe uma especialidade com esse nome.')
            }

            throw error
        }
    }

    async update(id: string, payload: SpecialtyPayload): Promise<Specialty> {
        const specialty = await this.getById(id)
        const dto = await validateDto(UpdateSpecialtyDTO, payload)

        if (dto.name === undefined && dto.description === undefined) {
            throw new ApiError(400, 'Informe ao menos um campo para atualização.')
        }

        if (dto.name !== undefined && dto.name !== specialty.name) {
            const existing = await specialtyRepositoryMethods.findByName(dto.name)

            if (existing) {
                throw new ApiError(409, 'Já existe uma especialidade com esse nome.')
            }

            specialty.name = dto.name
        }

        if (dto.description !== undefined) {
            specialty.description = dto.description
        }

        try {
            return await specialtyRepositoryMethods.save(specialty)
        } catch (error) {
            if (this.isUniqueConstraintViolation(error)) {
                throw new ApiError(409, 'Já existe uma especialidade com esse nome.')
            }

            throw error
        }
    }

    async remove(id: string): Promise<void> {
        await this.getById(id)

        if (await specialtyRepositoryMethods.hasDoctors(id)) {
            throw new ApiError(
                409,
                'Não é possível remover uma especialidade com médicos vinculados.'
            )
        }

        try {
            await specialtyRepositoryMethods.delete(id)
        } catch (error) {
            if (this.isForeignKeyConstraintViolation(error)) {
                throw new ApiError(
                    409,
                    'Não é possível remover uma especialidade com médicos vinculados.'
                )
            }

            throw error
        }
    }

    private validateId(id: string): void {
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            throw new ApiError(400, 'Identificador de especialidade inválido.')
        }
    }

    private isUniqueConstraintViolation(error: unknown): boolean {
        return (
            error instanceof QueryFailedError &&
            this.getPostgresErrorCode(error) === '23505'
        )
    }

    private isForeignKeyConstraintViolation(error: unknown): boolean {
        return (
            error instanceof QueryFailedError &&
            this.getPostgresErrorCode(error) === '23503'
        )
    }

    private getPostgresErrorCode(error: QueryFailedError): string | undefined {
        const driverError: unknown = error.driverError

        if (
            typeof driverError === 'object' &&
            driverError !== null &&
            'code' in driverError &&
            typeof driverError.code === 'string'
        ) {
            return driverError.code
        }

        return undefined
    }
}
````

### `src/services/UserService.ts`

````typescript
import { User } from '../entities/User'
import { ApiError } from '../middlewares/errorHandler'
import { userRepository } from '../repositories/UserRepository'

export class UserService {
    async getProfile(id: string): Promise<User> {
        const user = await userRepository.findOneBy({ id })

        if (!user) {
            throw new ApiError(404, 'User not found.')
        }

        return user
    }
}
````

### `src/types/express.d.ts`

````typescript
import { TokenPayload } from '../utils/jwt'

declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload
        }
    }
}

export {}
````

### `src/utils/bcrypt.ts`

````typescript
import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 10

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash)
}
````

### `src/utils/jwt.ts`

````typescript
import jwt from 'jsonwebtoken'
import { UserRole } from '../entities/User'

export interface TokenPayload {
    id: string
    role: UserRole
}

const SECRET = process.env.JWT_SECRET
const EXPIRES_IN = (process.env.JWT_EXPIRES_IN || '1d') as jwt.SignOptions['expiresIn']

export function generateToken(payload: TokenPayload): string {
    if (!SECRET) {
        throw new Error('JWT_SECRET is not configured.')
    }

    return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN })
}

export function verifyToken(token: string): TokenPayload {
    if (!SECRET) {
        throw new Error('JWT_SECRET is not configured.')
    }

    return jwt.verify(token, SECRET) as TokenPayload
}
````

### `src/utils/listQuery.ts`

````typescript
import { ApiError } from '../middlewares/errorHandler'

export const DEFAULT_PAGE = 1
export const DEFAULT_LIMIT = 10
export const MAX_LIMIT = 100

export interface PaginationOptions {
    page: number
    limit: number
}

export interface PaginationMetadata {
    totalRecords: number
    currentPage: number
    limit: number
    totalPages: number
}

export interface PaginatedResult<T> {
    data: T[]
    meta: PaginationMetadata
}

export function parsePaginationQuery(
    query: Record<string, unknown>
): PaginationOptions {
    const page = parsePositiveInteger(query.page, 'page', DEFAULT_PAGE)
    const limit = parsePositiveInteger(query.limit, 'limit', DEFAULT_LIMIT)

    if (limit > MAX_LIMIT) {
        throw new ApiError(400, `limit não pode ser maior que ${MAX_LIMIT}.`)
    }

    if ((page - 1) * limit > Number.MAX_SAFE_INTEGER) {
        throw new ApiError(400, 'page e limit excedem o intervalo permitido.')
    }

    return { page, limit }
}

export function parseOptionalQueryString(
    query: Record<string, unknown>,
    key: string
): string | undefined {
    const value = query[key]

    if (value === undefined) {
        return undefined
    }

    if (typeof value !== 'string' || value.trim().length === 0) {
        throw new ApiError(400, `${key} deve conter um único valor não vazio.`)
    }

    return value.trim()
}

export function parseOptionalUuidQuery(
    query: Record<string, unknown>,
    key: string
): string | undefined {
    const value = parseOptionalQueryString(query, key)

    if (value !== undefined && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
        throw new ApiError(400, `${key} deve ser um UUID válido.`)
    }

    return value
}

export function parseOptionalDateQuery(
    query: Record<string, unknown>,
    key: string
): Date | undefined {
    const value = parseOptionalQueryString(query, key)

    if (value === undefined) {
        return undefined
    }

    const match = value.match(
        /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/
    )
    if (!match) {
        throw new ApiError(400, `${key} deve ser uma data ISO 8601 válida.`)
    }

    const [, year, month, day, hour, minute, second, timezone] = match
    const calendarDate = new Date(
        Date.UTC(Number(year), Number(month) - 1, Number(day))
    )
    const dateIsValid =
        calendarDate.getUTCFullYear() === Number(year) &&
        calendarDate.getUTCMonth() === Number(month) - 1 &&
        calendarDate.getUTCDate() === Number(day)
    const timeIsValid =
        hour === undefined ||
        (Number(hour) <= 23 &&
            Number(minute) <= 59 &&
            (second === undefined || Number(second) <= 59))
    const timezoneIsValid =
        timezone === undefined ||
        timezone === 'Z' ||
        (Number(timezone.slice(1, 3)) <= 14 &&
            Number(timezone.slice(4, 6)) <= 59 &&
            (Number(timezone.slice(1, 3)) < 14 ||
                Number(timezone.slice(4, 6)) === 0))

    if (!dateIsValid || !timeIsValid || !timezoneIsValid) {
        throw new ApiError(400, `${key} deve ser uma data ISO 8601 válida.`)
    }

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
        throw new ApiError(400, `${key} deve ser uma data ISO 8601 válida.`)
    }

    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
    if (dateOnly && key === 'to') {
        date.setUTCHours(23, 59, 59, 999)
    }

    return date
}

export function buildPaginatedResult<T>(
    [data, totalRecords]: [T[], number],
    pagination: PaginationOptions
): PaginatedResult<T> {
    return {
        data,
        meta: {
            totalRecords,
            currentPage: pagination.page,
            limit: pagination.limit,
            totalPages: Math.ceil(totalRecords / pagination.limit),
        },
    }
}

function parsePositiveInteger(
    value: unknown,
    key: string,
    defaultValue: number
): number {
    if (value === undefined) {
        return defaultValue
    }

    if (
        typeof value !== 'string' ||
        !/^[1-9]\d*$/.test(value) ||
        !Number.isSafeInteger(Number(value))
    ) {
        throw new ApiError(400, `${key} deve ser um número inteiro positivo.`)
    }

    return Number(value)
}
````

### `src/utils/validateDto.ts`

````typescript
import { ClassConstructor, plainToInstance } from 'class-transformer'
import { validate } from 'class-validator'
import { ApiError } from '../middlewares/errorHandler'

export async function validateDto<T extends object>(
    dtoClass: ClassConstructor<T>,
    payload: Record<string, unknown>
): Promise<T> {
    const dto = plainToInstance(dtoClass, payload)
    const errors = await validate(dto)

    if (errors.length > 0) {
        const messages = errors.flatMap((error) =>
            Object.values(error.constraints ?? {})
        )
        throw new ApiError(400, messages.join('; '))
    }

    return dto
}
````

