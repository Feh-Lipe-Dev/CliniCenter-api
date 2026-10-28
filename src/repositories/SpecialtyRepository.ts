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
