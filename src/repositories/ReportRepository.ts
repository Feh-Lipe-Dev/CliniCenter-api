import { AppDataSource } from '../database/data-source'
import { Appointment } from '../entities/Appointment'
import { Doctor } from '../entities/Doctor'
import { Patient } from '../entities/Patient'
import { Specialty } from '../entities/Specialty'

export interface CountByStatusRow {
    status: string
    count: string
}

export interface AppointmentCountByDoctorRow {
    doctorId: string
    doctorName: string
    crm: string
    appointmentCount: string
}

export interface DoctorCountBySpecialtyRow {
    specialtyId: string
    specialtyName: string
    doctorCount: string
}

export interface PatientWithScheduledAppointmentsRow {
    patientId: string
    patientName: string
    scheduledAppointmentCount: string
}

const appointmentRepository = AppDataSource.getRepository(Appointment)
const doctorRepository = AppDataSource.getRepository(Doctor)
const specialtyRepository = AppDataSource.getRepository(Specialty)
const patientRepository = AppDataSource.getRepository(Patient)

export const reportRepository = {
    appointmentsByStatus(): Promise<CountByStatusRow[]> {
        return appointmentRepository
            .createQueryBuilder('appointment')
            .select('appointment.status', 'status')
            .addSelect('COUNT(appointment.id)', 'count')
            .groupBy('appointment.status')
            .orderBy('appointment.status', 'ASC')
            .getRawMany<CountByStatusRow>()
    },

    appointmentsByDoctor(): Promise<AppointmentCountByDoctorRow[]> {
        return doctorRepository
            .createQueryBuilder('doctor')
            .leftJoin('doctor.appointments', 'appointment')
            .select('doctor.id', 'doctorId')
            .addSelect('doctor.name', 'doctorName')
            .addSelect('doctor.crm', 'crm')
            .addSelect('COUNT(appointment.id)', 'appointmentCount')
            .groupBy('doctor.id')
            .addGroupBy('doctor.name')
            .addGroupBy('doctor.crm')
            .orderBy('COUNT(appointment.id)', 'DESC')
            .addOrderBy('doctor.name', 'ASC')
            .getRawMany<AppointmentCountByDoctorRow>()
    },

    doctorsBySpecialty(): Promise<DoctorCountBySpecialtyRow[]> {
        return specialtyRepository
            .createQueryBuilder('specialty')
            .leftJoin('specialty.doctors', 'doctor')
            .select('specialty.id', 'specialtyId')
            .addSelect('specialty.name', 'specialtyName')
            .addSelect('COUNT(doctor.id)', 'doctorCount')
            .groupBy('specialty.id')
            .addGroupBy('specialty.name')
            .orderBy('specialty.name', 'ASC')
            .getRawMany<DoctorCountBySpecialtyRow>()
    },

    patientsWithScheduledAppointments(): Promise<
        PatientWithScheduledAppointmentsRow[]
    > {
        return patientRepository
            .createQueryBuilder('patient')
            .innerJoin(
                'patient.appointments',
                'appointment',
                'appointment.status = :status',
                { status: 'agendada' }
            )
            .select('patient.id', 'patientId')
            .addSelect('patient.name', 'patientName')
            .addSelect('COUNT(appointment.id)', 'scheduledAppointmentCount')
            .groupBy('patient.id')
            .addGroupBy('patient.name')
            .orderBy('COUNT(appointment.id)', 'DESC')
            .addOrderBy('patient.name', 'ASC')
            .getRawMany<PatientWithScheduledAppointmentsRow>()
    },
}
