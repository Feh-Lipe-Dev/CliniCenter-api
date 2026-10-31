import { Request, Response, NextFunction } from 'express'
import { UserRole } from '../entities/User'
import { ApiError } from './errorHandler'

export function requireRole(...roles: UserRole[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        const { role } = req.user ?? {}

        if (!role) {
            throw new ApiError(401, 'Token não informado.')
        }

        if (!roles.includes(role)) {
            throw new ApiError(403, 'Acesso negado. Você não tem permissão para acessar este recurso.')
        }

        next()
    }
}
