import { AppDataSource } from '../database/data-source'
import { Doctor } from '../entities/Doctor'
import { PaginationOptions } from '../utils/listQuery'

export interface DoctorFilters {
    name?: string
    specialtyId?: string
    specialty?: string
}

const doctorRepository = AppDataSource.getRepository(Doctor)

export const doctorRepositoryMethods = {
    findAll(
        filters: DoctorFilters,
        pagination: PaginationOptions
    ): Promise<[Doctor[], number]> {
        const query = doctorRepository
            .createQueryBuilder('doctor')
            .leftJoinAndSelect('doctor.specialty', 'specialty')
            .orderBy('doctor.name', 'ASC')
            .skip((pagination.page - 1) * pagination.limit)
            .take(pagination.limit)

        if (filters.name) {
            query.andWhere('doctor.name ILIKE :name', {
                name: `%${filters.name}%`,
            })
        }

        if (filters.specialtyId) {
            query.andWhere('specialty.id = :specialtyId', {
                specialtyId: filters.specialtyId,
            })
        }

        if (filters.specialty) {
            query.andWhere('specialty.name ILIKE :specialty', {
                specialty: `%${filters.specialty}%`,
            })
        }

        return query.getManyAndCount()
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
