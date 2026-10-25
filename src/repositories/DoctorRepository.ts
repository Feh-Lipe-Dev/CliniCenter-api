import { AppDataSource } from '../database/data-source'
import { Doctor } from '../entities/Doctor'

const doctorRepository = AppDataSource.getRepository(Doctor)

export const doctorRepositoryMethods = {
    findAll(): Promise<Doctor[]> {
        return doctorRepository.find({
            relations: { specialty: true },
            order: { name: 'ASC' },
        })
    },

    findById(id: string): Promise<Doctor | null> {
        return doctorRepository.findOne({
            where: { id },
            relations: { specialty: true },
        })
    },

    findByCrm(crm: string): Promise<Doctor | null> {
        return doctorRepository.findOneBy({ crm })
    },

    create(data: Partial<Doctor>): Doctor {
        return doctorRepository.create(data)
    },

    save(doctor: Doctor): Promise<Doctor> {
        return doctorRepository.save(doctor)
    },

    async delete(id: string): Promise<void> {
        await doctorRepository.delete(id)
    },
}
