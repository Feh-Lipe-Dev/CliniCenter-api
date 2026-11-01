import { Appointment, AppointmentStatus } from '../../src/entities/Appointment'
import { Doctor } from '../../src/entities/Doctor'
import { Patient } from '../../src/entities/Patient'
import { Specialty } from '../../src/entities/Specialty'
import { appointmentRepositoryMethods } from '../../src/repositories/AppointmentRepository'
import { doctorRepositoryMethods } from '../../src/repositories/DoctorRepository'
import { patientRepositoryMethods } from '../../src/repositories/PatientRepository'
import { AppointmentService } from '../../src/services/AppointmentService'

jest.mock('../../src/repositories/AppointmentRepository', () => ({
    appointmentRepositoryMethods: {
        findAll: jest.fn(),
        findById: jest.fn(),
        findScheduledByDoctorAndDateTime: jest.fn(),
        create: jest.fn((data) => data),
        save: jest.fn(),
        updateScheduledStatus: jest.fn(),
    },
}))

jest.mock('../../src/repositories/DoctorRepository', () => ({
    doctorRepositoryMethods: {
        findById: jest.fn(),
    },
}))

jest.mock('../../src/repositories/PatientRepository', () => ({
    patientRepositoryMethods: {
        findById: jest.fn(),
    },
}))

jest.mock('../../src/config/logger', () => ({
    logger: {
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
    },
}))

const service = new AppointmentService()
const appointments = jest.mocked(appointmentRepositoryMethods)
const doctors = jest.mocked(doctorRepositoryMethods)
const patients = jest.mocked(patientRepositoryMethods)

const doctorId = 'c3420af4-45f2-4f2e-8bcb-2edacfe8ef0c'
const patientId = 'd15679f5-4db4-4966-8a55-aa638799f909'
const appointmentId = '12df47b7-4a2d-4c06-b5cd-34a64ef023e4'

function createDoctor(): Doctor {
    return Object.assign(new Doctor(), {
        id: doctorId,
        name: 'Dra. Mariana Costa',
        crm: 'CRM-SP-123456',
        email: 'mariana@example.com',
        phone: null,
        specialtyId: '4a190df6-52bb-4d25-82e8-c665b1b1782b',
        specialty: Object.assign(new Specialty(), {
            id: '4a190df6-52bb-4d25-82e8-c665b1b1782b',
            name: 'Neurologia',
            description: null,
            doctors: [],
        }),
        appointments: [],
    })
}

function createPatient(): Patient {
    return Object.assign(new Patient(), {
        id: patientId,
        name: 'Lucas Almeida',
        cpf: '12345678909',
        birthDate: '1990-04-15',
        email: 'lucas@example.com',
        phone: null,
        appointments: [],
    })
}

function createAppointment(
    status: AppointmentStatus = AppointmentStatus.AGENDADA,
    overrides: Partial<Appointment> = {}
): Appointment {
    return Object.assign(new Appointment(), {
        id: appointmentId,
        doctorId,
        doctor: createDoctor(),
        patientId,
        patient: createPatient(),
        dateTime: new Date(Date.now() + 60_000),
        status,
        observations: null,
        ...overrides,
    })
}

function createSchedulePayload(dateTime = new Date(Date.now() + 60_000).toISOString()) {
    return { doctorId, patientId, dateTime }
}

describe('AppointmentService', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('agenda consulta quando médico, paciente e horário estão disponíveis', async () => {
        const appointment = createAppointment()
        doctors.findById.mockResolvedValue(createDoctor())
        patients.findById.mockResolvedValue(createPatient())
        appointments.findScheduledByDoctorAndDateTime.mockResolvedValue(null)
        appointments.create.mockReturnValue(appointment)
        appointments.save.mockResolvedValue(appointment)
        appointments.findById.mockResolvedValue(appointment)

        await expect(
            service.schedule(createSchedulePayload())
        ).resolves.toBe(appointment)

        expect(appointments.save).toHaveBeenCalledWith(appointment)
    })

    it('rejeita agendamento com data no passado', async () => {
        await expect(
            service.schedule(
                createSchedulePayload('2020-01-01T10:00:00.000Z')
            )
        ).rejects.toMatchObject({ statusCode: 400 })

        expect(doctors.findById).not.toHaveBeenCalled()
    })

    it('retorna 404 quando o médico não existe', async () => {
        doctors.findById.mockResolvedValue(null)

        await expect(
            service.schedule(createSchedulePayload())
        ).rejects.toMatchObject({ statusCode: 404 })

        expect(patients.findById).not.toHaveBeenCalled()
    })

    it('retorna 404 quando o paciente não existe', async () => {
        doctors.findById.mockResolvedValue(createDoctor())
        patients.findById.mockResolvedValue(null)

        await expect(
            service.schedule(createSchedulePayload())
        ).rejects.toMatchObject({ statusCode: 404 })

        expect(appointments.save).not.toHaveBeenCalled()
    })

    it('retorna 409 quando o médico já tem consulta nesse horário', async () => {
        doctors.findById.mockResolvedValue(createDoctor())
        patients.findById.mockResolvedValue(createPatient())
        appointments.findScheduledByDoctorAndDateTime.mockResolvedValue(
            createAppointment()
        )

        await expect(
            service.schedule(createSchedulePayload())
        ).rejects.toMatchObject({ statusCode: 409 })

        expect(appointments.save).not.toHaveBeenCalled()
    })

    it('rejeita agendamento com IDs inválidos', async () => {
        await expect(
            service.schedule({
                ...createSchedulePayload(),
                doctorId: 'invalid-id',
            })
        ).rejects.toMatchObject({ statusCode: 400 })

        expect(doctors.findById).not.toHaveBeenCalled()
    })

    it('conclui consulta agendada e registra observações', async () => {
        const scheduled = createAppointment()
        const completed = createAppointment(AppointmentStatus.REALIZADA, {
            observations: 'Paciente atendido; avaliação concluída.',
        })
        appointments.findById
            .mockResolvedValueOnce(scheduled)
            .mockResolvedValueOnce(completed)
        appointments.updateScheduledStatus.mockResolvedValue(true)

        await expect(
            service.complete(appointmentId, {
                observations: 'Paciente atendido; avaliação concluída.',
            })
        ).resolves.toBe(completed)

        expect(appointments.updateScheduledStatus).toHaveBeenCalledWith(
            appointmentId,
            AppointmentStatus.REALIZADA,
            'Paciente atendido; avaliação concluída.'
        )
    })

    it('não permite concluir consulta que já foi cancelada', async () => {
        appointments.findById.mockResolvedValue(
            createAppointment(AppointmentStatus.CANCELADA)
        )

        await expect(
            service.complete(appointmentId, { observations: 'Atendida.' })
        ).rejects.toMatchObject({ statusCode: 409 })

        expect(appointments.updateScheduledStatus).not.toHaveBeenCalled()
    })

    it('cancela consulta agendada', async () => {
        const scheduled = createAppointment()
        const cancelled = createAppointment(AppointmentStatus.CANCELADA)
        appointments.findById
            .mockResolvedValueOnce(scheduled)
            .mockResolvedValueOnce(cancelled)
        appointments.updateScheduledStatus.mockResolvedValue(true)

        await expect(service.cancel(appointmentId)).resolves.toBe(cancelled)

        expect(appointments.updateScheduledStatus).toHaveBeenCalledWith(
            appointmentId,
            AppointmentStatus.CANCELADA
        )
    })

    it('não permite cancelar consulta já realizada', async () => {
        appointments.findById.mockResolvedValue(
            createAppointment(AppointmentStatus.REALIZADA)
        )

        await expect(
            service.cancel(appointmentId)
        ).rejects.toMatchObject({ statusCode: 409 })

        expect(appointments.updateScheduledStatus).not.toHaveBeenCalled()
    })

    it('retorna conflito se outra operação alterar o status antes da conclusão', async () => {
        appointments.findById
            .mockResolvedValueOnce(createAppointment())
            .mockResolvedValueOnce(
                createAppointment(AppointmentStatus.CANCELADA)
            )
        appointments.updateScheduledStatus.mockResolvedValue(false)

        await expect(
            service.complete(appointmentId, { observations: 'Atendida.' })
        ).rejects.toMatchObject({ statusCode: 409 })
    })
})
