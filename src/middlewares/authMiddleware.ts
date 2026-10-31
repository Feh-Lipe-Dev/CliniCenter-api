import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../utils/jwt'
import { ApiError } from './errorHandler'
import { logger } from '../config/logger'

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const header = req.headers.authorization

    if (!header) {
        logger.warn('Authentication denied', {
            event: 'auth.denied',
            reason: 'missing_token',
            method: req.method,
            route: req.baseUrl || 'unmatched',
        })
        throw new ApiError(401, 'Token não informado.')
    }

    const [type, token] = header.split(' ')

    if (type !== 'Bearer' || !token) {
        logger.warn('Authentication denied', {
            event: 'auth.denied',
            reason: 'invalid_authorization_header',
            method: req.method,
            route: req.baseUrl || 'unmatched',
        })
        throw new ApiError(401, 'Token não informado.')
    }

    try {
        const payload = verifyToken(token)
        req.user = payload
        next()
    } catch {
        logger.warn('Authentication denied', {
            event: 'auth.denied',
            reason: 'invalid_or_expired_token',
            method: req.method,
            route: req.baseUrl || 'unmatched',
        })
        throw new ApiError(401, 'Token inválido ou expirado.')
    }
}
