import { AppointmentStatus } from '../entities/Appointment'
import { reportRepository } from '../repositories/ReportRepository'

export class ReportService {
    async appointmentsByStatus() {
        const rows = await reportRepository.appointmentsByStatus()
        const counts = new Map(rows.map((row) => [row.status, Number(row.count)]))

        return Object.values(AppointmentStatus).map((status) => ({
            status,
            count: counts.get(status) ?? 0,
        }))
    }

    async appointmentsByDoctor() {
        const rows = await reportRepository.appointmentsByDoctor()

        return rows.map((row) => ({
            doctorId: row.doctorId,
            doctorName: row.doctorName,
            crm: row.crm,
            appointmentCount: Number(row.appointmentCount),
        }))
    }

    async doctorsBySpecialty() {
        const rows = await reportRepository.doctorsBySpecialty()

        return rows.map((row) => ({
            specialtyId: row.specialtyId,
            specialtyName: row.specialtyName,
            doctorCount: Number(row.doctorCount),
        }))
    }

    async patientsWithScheduledAppointments() {
        const rows = await reportRepository.patientsWithScheduledAppointments()

        return rows.map((row) => ({
            patientId: row.patientId,
            patientName: row.patientName,
            scheduledAppointmentCount: Number(row.scheduledAppointmentCount),
        }))
    }
}
