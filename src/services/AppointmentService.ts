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
