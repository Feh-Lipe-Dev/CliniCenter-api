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
