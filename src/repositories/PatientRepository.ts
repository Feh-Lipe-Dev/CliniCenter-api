import { AppDataSource } from '../database/data-source'
import { Patient } from '../entities/Patient'

const patientRepository = AppDataSource.getRepository(Patient)

export const patientRepositoryMethods = {
    findAll(): Promise<Patient[]> {
        return patientRepository.find({ order: { name: 'ASC' } })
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
