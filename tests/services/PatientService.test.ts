import { Patient } from '../../src/entities/Patient'
import { patientRepositoryMethods } from '../../src/repositories/PatientRepository'
import { PatientService } from '../../src/services/PatientService'

jest.mock('../../src/repositories/PatientRepository', () => ({
    patientRepositoryMethods: {
        findAll: jest.fn(),
        findById: jest.fn(),
        findByCpf: jest.fn(),
        hasAppointments: jest.fn(),
        create: jest.fn((data) => data),
        save: jest.fn(),
        delete: jest.fn(),
    },
}))

const service = new PatientService()
const patients = jest.mocked(patientRepositoryMethods)

function createPatient(overrides: Partial<Patient> = {}): Patient {
    return Object.assign(new Patient(), {
        id: 'd15679f5-4db4-4966-8a55-aa638799f909',
        name: 'Lucas Almeida',
        cpf: '12345678909',
        birthDate: '1990-04-15',
        email: 'lucas@example.com',
        phone: null,
        appointments: [],
        ...overrides,
    })
}

describe('PatientService', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('cria paciente e normaliza CPF para somente dígitos', async () => {
        const patient = createPatient()
        patients.findByCpf.mockResolvedValue(null)
        patients.create.mockReturnValue(patient)
        patients.save.mockResolvedValue(patient)

        await expect(
            service.create({
                name: patient.name,
                cpf: '123.456.789-09',
                birthDate: patient.birthDate,
                email: patient.email,
            })
        ).resolves.toBe(patient)

        expect(patients.findByCpf).toHaveBeenCalledWith('12345678909')
        expect(patients.create).toHaveBeenCalledWith({
            name: patient.name,
            cpf: '12345678909',
            birthDate: patient.birthDate,
            email: patient.email,
            phone: null,
        })
    })

    it('rejeita CPF inválido antes de consultar o repositório', async () => {
        await expect(
            service.create({
                name: 'Lucas Almeida',
                cpf: '11111111111',
                birthDate: '1990-04-15',
                email: 'lucas@example.com',
            })
        ).rejects.toMatchObject({ statusCode: 400 })

        expect(patients.findByCpf).not.toHaveBeenCalled()
    })

    it('rejeita cadastro quando o CPF já está em uso', async () => {
        patients.findByCpf.mockResolvedValue(createPatient())

        await expect(
            service.create({
                name: 'Outro Paciente',
                cpf: '12345678909',
                birthDate: '1992-08-08',
                email: 'outro@example.com',
            })
        ).rejects.toMatchObject({ statusCode: 409 })

        expect(patients.save).not.toHaveBeenCalled()
    })
})
