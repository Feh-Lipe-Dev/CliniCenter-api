import { Router } from 'express'
import { adminRoutes } from './admin.routes'
import { authRoutes } from './auth.routes'
import { usersRoutes } from './users.routes'
import { specialtiesRoutes } from './specialties.routes'

const routes = Router()

routes.use('/auth', authRoutes)
routes.use('/users', usersRoutes)
routes.use('/especialidades', specialtiesRoutes)
routes.use('/admin', adminRoutes)

export { routes }