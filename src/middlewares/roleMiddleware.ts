import { Request, Response, NextFunction } from 'express'
import { UserRole } from '../entities/User'
import { ApiError } from './errorHandler'
import { logger } from '../config/logger'

export function requireRole(...roles: UserRole[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        const { role } = req.user ?? {}

        if (!role) {
            logger.warn('Authorization denied', {
                event: 'authz.denied',
                reason: 'missing_role',
                method: req.method,
                route: req.baseUrl || 'unmatched',
            })
            throw new ApiError(401, 'Token não informado.')
        }

        if (!roles.includes(role)) {
            logger.warn('Authorization denied', {
                event: 'authz.denied',
                reason: 'insufficient_role',
                method: req.method,
                route: req.baseUrl || 'unmatched',
                role,
                requiredRoles: roles,
            })
            throw new ApiError(403, 'Acesso negado. Você não tem permissão para acessar este recurso.')
        }

        next()
    }
}
