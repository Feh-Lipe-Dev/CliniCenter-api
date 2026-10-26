import { Router } from 'express'
import { PatientController } from '../controllers/PatientController'
import { UserRole } from '../entities/User'
import { authMiddleware } from '../middlewares/authMiddleware'
import { requireRole } from '../middlewares/roleMiddleware'

const patientsRoutes = Router()
const patientController = new PatientController()

patientsRoutes.use(authMiddleware)

patientsRoutes.get(
    '/',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => patientController.list(req, res)
)
patientsRoutes.get(
    '/:id',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => patientController.getById(req, res)
)
patientsRoutes.post(
    '/',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => patientController.create(req, res)
)
patientsRoutes.put(
    '/:id',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => patientController.update(req, res)
)
patientsRoutes.delete(
    '/:id',
    requireRole(UserRole.ADMIN),
    (req, res) => patientController.remove(req, res)
)

export { patientsRoutes }
