import { AppDataSource } from '../database/data-source'
import { Specialty } from '../entities/Specialty'

const specialtyRepository = AppDataSource.getRepository(Specialty)

export const specialtyRepositoryMethods = {
    findAll(): Promise<Specialty[]> {
        return specialtyRepository.find({ order: { name: 'ASC' } })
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
