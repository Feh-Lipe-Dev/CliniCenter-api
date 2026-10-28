import { AppDataSource } from '../database/data-source'
import { Patient } from '../entities/Patient'
import { PaginationOptions } from '../utils/listQuery'

const patientRepository = AppDataSource.getRepository(Patient)

export const patientRepositoryMethods = {
    findAll(
        name: string | undefined,
        pagination: PaginationOptions
    ): Promise<[Patient[], number]> {
        const query = patientRepository
            .createQueryBuilder('patient')
            .orderBy('patient.name', 'ASC')
            .skip((pagination.page - 1) * pagination.limit)
            .take(pagination.limit)

        if (name) {
            query.where('patient.name ILIKE :name', { name: `%${name}%` })
        }

        return query.getManyAndCount()
    },

    findById(id: string): Promise<Patient | null> {
        return patientRepository.findOneBy({ id })
    },

    findByCpf(cpf: string): Promise<Patient | null> {
        return patientRepository.findOneBy({ cpf })
    },

    hasAppointments(id: string): Promise<boolean> {
        return AppDataSource.query(
            'SELECT EXISTS (SELECT 1 FROM consultas WHERE "pacienteId" = $1) AS exists',
            [id]
        ).then((rows: { exists: boolean }[]) => rows[0].exists)
    },

    create(data: Partial<Patient>): Patient {
        return patientRepository.create(data)
    },

    save(patient: Patient): Promise<Patient> {
        return patientRepository.save(patient)
    },

    async delete(id: string): Promise<void> {
        await patientRepository.delete(id)
    },
}
