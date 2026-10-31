import { Router } from 'express'
import { AppointmentController } from '../controllers/AppointmentController'
import { UserRole } from '../entities/User'
import { authMiddleware } from '../middlewares/authMiddleware'
import { requireRole } from '../middlewares/roleMiddleware'

const appointmentsRoutes = Router()
const appointmentController = new AppointmentController()
const clinicRoles = [UserRole.ADMIN, UserRole.ATENDENTE]

appointmentsRoutes.use(authMiddleware)

appointmentsRoutes.get(
    '/',
    requireRole(...clinicRoles),
    (req, res) => appointmentController.list(req, res)
)
appointmentsRoutes.get(
    '/:id',
    requireRole(...clinicRoles),
    (req, res) => appointmentController.getById(req, res)
)
appointmentsRoutes.post(
    '/',
    requireRole(...clinicRoles),
    (req, res) => appointmentController.schedule(req, res)
)
appointmentsRoutes.patch(
    '/:id/atendimento',
    requireRole(...clinicRoles),
    (req, res) => appointmentController.complete(req, res)
)
appointmentsRoutes.patch(
    '/:id/cancelamento',
    requireRole(...clinicRoles),
    (req, res) => appointmentController.cancel(req, res)
)

export { appointmentsRoutes }
