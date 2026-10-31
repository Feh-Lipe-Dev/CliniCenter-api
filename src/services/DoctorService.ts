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
        if (!(error instanceof QueryFailedError)) {
            return false
        }

        const code = this.getPostgresErrorCode(error)
        return code === '23503' || code === '23001'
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
