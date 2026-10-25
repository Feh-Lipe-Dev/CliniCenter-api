import { Router } from 'express'
import { adminRoutes } from './admin.routes'
import { authRoutes } from './auth.routes'
import { usersRoutes } from './users.routes'
import { specialtiesRoutes } from './specialties.routes'
import { doctorsRoutes } from './doctors.routes'

const routes = Router()

routes.use('/auth', authRoutes)
routes.use('/users', usersRoutes)
routes.use('/especialidades', specialtiesRoutes)
routes.use('/medicos', doctorsRoutes)
routes.use('/admin', adminRoutes)

export { routes }