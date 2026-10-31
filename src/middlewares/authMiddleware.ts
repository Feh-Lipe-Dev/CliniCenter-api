import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../utils/jwt'
import { ApiError } from './errorHandler'

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const header = req.headers.authorization

    if (!header) {
        throw new ApiError(401, 'Token não informado.')
    }

    const [type, token] = header.split(' ')

    if (type !== 'Bearer' || !token) {
        throw new ApiError(401, 'Token não informado.')
    }

    try {
        const payload = verifyToken(token)
        req.user = payload
        next()
    } catch {
        throw new ApiError(401, 'Token inválido ou expirado.')
    }
}
