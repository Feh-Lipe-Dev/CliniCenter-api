import { AppDataSource } from '../database/data-source'
import { Appointment, AppointmentStatus } from '../entities/Appointment'

const appointmentRepository = AppDataSource.getRepository(Appointment)

export const appointmentRepositoryMethods = {
    findAll(): Promise<Appointment[]> {
        return appointmentRepository.find({
            relations: { doctor: true, patient: true },
            order: { dateTime: 'ASC' },
        })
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
