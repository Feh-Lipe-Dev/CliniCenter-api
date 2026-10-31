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
