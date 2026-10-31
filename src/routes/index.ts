import { Router } from 'express'
import { adminRoutes } from './admin.routes'
import { authRoutes } from './auth.routes'
import { usersRoutes } from './users.routes'
import { specialtiesRoutes } from './specialties.routes'
import { doctorsRoutes } from './doctors.routes'
import { patientsRoutes } from './patients.routes'
import { appointmentsRoutes } from './appointments.routes'
import { reportsRoutes } from './reports.routes'

const routes = Router()

routes.use('/auth', authRoutes)
routes.use('/users', usersRoutes)
routes.use('/especialidades', specialtiesRoutes)
routes.use('/medicos', doctorsRoutes)
routes.use('/pacientes', patientsRoutes)
routes.use('/consultas', appointmentsRoutes)
routes.use('/relatorios', reportsRoutes)
routes.use('/admin', adminRoutes)

export { routes }