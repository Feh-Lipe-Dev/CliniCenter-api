import { Router } from 'express'
import { AuthController } from '../controllers/AuthController'
import { authRateLimit } from '../middlewares/rateLimit'

const authRoutes = Router()
const authController = new AuthController()

authRoutes.post(
    '/register',
    authRateLimit,
    (req, res) => authController.register(req, res)
)

authRoutes.post(
    '/login',
    authRateLimit,
    (req, res) => authController.login(req, res)
)

export { authRoutes }
