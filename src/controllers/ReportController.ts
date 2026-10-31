import { Request, Response } from 'express'
import { ReportService } from '../services/ReportService'

const reportService = new ReportService()

export class ReportController {
    async appointmentsByStatus(_req: Request, res: Response) {
        const data = await reportService.appointmentsByStatus()
        return res.status(200).json({ data })
    }

    async appointmentsByDoctor(_req: Request, res: Response) {
        const data = await reportService.appointmentsByDoctor()
        return res.status(200).json({ data })
    }

    async doctorsBySpecialty(_req: Request, res: Response) {
        const data = await reportService.doctorsBySpecialty()
        return res.status(200).json({ data })
    }

    async patientsWithScheduledAppointments(_req: Request, res: Response) {
        const data = await reportService.patientsWithScheduledAppointments()
        return res.status(200).json({ data })
    }
}
