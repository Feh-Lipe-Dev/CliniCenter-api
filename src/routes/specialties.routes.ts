import { Router } from 'express'
import { SpecialtyController } from '../controllers/SpecialtyController'
import { authMiddleware } from '../middlewares/authMiddleware'
import { requireRole } from '../middlewares/roleMiddleware'
import { UserRole } from '../entities/User'

const specialtiesRoutes = Router()
const specialtyController = new SpecialtyController()

specialtiesRoutes.use(authMiddleware)

specialtiesRoutes.get(
    '/',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => specialtyController.list(req, res)
)
specialtiesRoutes.get(
    '/:id',
    requireRole(UserRole.ADMIN, UserRole.ATENDENTE),
    (req, res) => specialtyController.getById(req, res)
)
specialtiesRoutes.post(
    '/',
    requireRole(UserRole.ADMIN),
    (req, res) => specialtyController.create(req, res)
)
specialtiesRoutes.put(
    '/:id',
    requireRole(UserRole.ADMIN),
    (req, res) => specialtyController.update(req, res)
)
specialtiesRoutes.delete(
    '/:id',
    requireRole(UserRole.ADMIN),
    (req, res) => specialtyController.remove(req, res)
)

export { specialtiesRoutes }
