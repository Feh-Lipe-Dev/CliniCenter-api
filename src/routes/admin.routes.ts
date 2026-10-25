import { Router } from 'express'
import { AdminController } from '../controllers/AdminController'
import { UserRole } from '../entities/User'
import { authMiddleware } from '../middlewares/authMiddleware'
import { requireRole } from '../middlewares/roleMiddleware'

const adminRoutes = Router()
const adminController = new AdminController()

adminRoutes.get(
    '/ping',
    authMiddleware,
    requireRole(UserRole.ADMIN),
    (req, res) => adminController.ping(req, res)
)

export { adminRoutes }
