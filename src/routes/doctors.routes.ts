import { Router } from 'express'
import { DoctorController } from '../controllers/DoctorController'
import { UserRole } from '../entities/User'
import { authMiddleware } from '../middlewares/authMiddleware'
import { requireRole } from '../middlewares/roleMiddleware'

const doctorsRoutes = Router()
const doctorController = new DoctorController()

doctorsRoutes.use(authMiddleware)

doctorsRoutes.get(
    '/',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => doctorController.list(req, res)
)
doctorsRoutes.get(
    '/:id',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => doctorController.getById(req, res)
)
doctorsRoutes.post(
    '/',
    requireRole(UserRole.ADMIN),
    (req, res) => doctorController.create(req, res)
)
doctorsRoutes.put(
    '/:id',
    requireRole(UserRole.ADMIN),
    (req, res) => doctorController.update(req, res)
)
doctorsRoutes.delete(
    '/:id',
    requireRole(UserRole.ADMIN),
    (req, res) => doctorController.remove(req, res)
)

export { doctorsRoutes }
