import { Doctor } from '../../src/entities/Doctor'
import { Specialty } from '../../src/entities/Specialty'
import { doctorRepositoryMethods } from '../../src/repositories/DoctorRepository'
import { specialtyRepositoryMethods } from '../../src/repositories/SpecialtyRepository'
import { DoctorService } from '../../src/services/DoctorService'

jest.mock('../../src/repositories/DoctorRepository', () => ({
    doctorRepositoryMethods: {
        findAll: jest.fn(),
        findById: jest.fn(),
        findByCrm: jest.fn(),
        create: jest.fn((data) => data),
        save: jest.fn(),
        delete: jest.fn(),
    },
}))

jest.mock('../../src/repositories/SpecialtyRepository', () => ({
    specialtyRepositoryMethods: {
        findAll: jest.fn(),
        findById: jest.fn(),
        create: jest.fn(),
        save: jest.fn(),
        delete: jest.fn(),
    },
}))

const service = new DoctorService()
const doctors = jest.mocked(doctorRepositoryMethods)
const specialties = jest.mocked(specialtyRepositoryMethods)
const specialtyId = '4a190df6-52bb-4d25-82e8-c665b1b1782b'

function createSpecialty(): Specialty {
    return Object.assign(new Specialty(), {
        id: specialtyId,
        name: 'Neurologia',
        description: null,
        doctors: [],
    })
}

function createDoctor(): Doctor {
    return Object.assign(new Doctor(), {
        id: 'c3420af4-45f2-4f2e-8bcb-2edacfe8ef0c',
        name: 'Dra. Mariana Costa',
        crm: 'CRM-SP-123456',
        email: 'mariana@example.com',
        phone: null,
        specialtyId,
        specialty: createSpecialty(),
        appointments: [],
    })
}

describe('DoctorService', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('cria médico vinculado a uma especialidade existente', async () => {
        const doctor = createDoctor()
        specialties.findById.mockResolvedValue(createSpecialty())
        doctors.create.mockReturnValue(doctor)
        doctors.save.mockResolvedValue(doctor)

        await expect(
            service.create({
                name: doctor.name,
                crm: doctor.crm,
                email: doctor.email,
                specialtyId,
            })
        ).resolves.toBe(doctor)

        expect(doctors.create).toHaveBeenCalledWith({
            name: doctor.name,
            crm: doctor.crm,
            email: doctor.email,
            phone: null,
            specialtyId,
        })
    })

    it('rejeita criação quando a especialidade não existe', async () => {
        specialties.findById.mockResolvedValue(null)

        await expect(
            service.create({
                name: 'Dra. Mariana Costa',
                crm: 'CRM-SP-123456',
                email: 'mariana@example.com',
                specialtyId,
            })
        ).rejects.toMatchObject({ statusCode: 404 })

        expect(doctors.save).not.toHaveBeenCalled()
    })

    it('rejeita e-mail inválido antes de consultar repositórios', async () => {
        await expect(
            service.create({
                name: 'Dra. Mariana Costa',
                crm: 'CRM-SP-123456',
                email: 'invalid-email',
                specialtyId,
            })
        ).rejects.toMatchObject({ statusCode: 400 })

        expect(specialties.findById).not.toHaveBeenCalled()
    })
})
