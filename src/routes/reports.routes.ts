import { Router } from 'express'
import { ReportController } from '../controllers/ReportController'
import { UserRole } from '../entities/User'
import { authMiddleware } from '../middlewares/authMiddleware'
import { requireRole } from '../middlewares/roleMiddleware'

const reportsRoutes = Router()
const reportController = new ReportController()

reportsRoutes.use(authMiddleware, requireRole(UserRole.ADMIN))

reportsRoutes.get('/consultas-por-status', (req, res) =>
    reportController.appointmentsByStatus(req, res)
)
reportsRoutes.get('/consultas-por-medico', (req, res) =>
    reportController.appointmentsByDoctor(req, res)
)
reportsRoutes.get('/medicos-por-especialidade', (req, res) =>
    reportController.doctorsBySpecialty(req, res)
)
reportsRoutes.get('/pacientes-com-consultas-agendadas', (req, res) =>
    reportController.patientsWithScheduledAppointments(req, res)
)

export { reportsRoutes }
