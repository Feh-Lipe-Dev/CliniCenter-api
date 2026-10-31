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
