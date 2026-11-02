import cors from 'cors'
import { NextFunction, Request, Response } from 'express'
import { ApiError } from './errorHandler'

const allowedMethods = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE']
const allowedHeaders = ['Content-Type', 'Authorization']

export function createCorsMiddleware() {
    const configuredOrigins =
        process.env.CORS_ORIGINS ?? 'http://localhost:5173'
    const allowedOrigins = configuredOrigins
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)

    if (allowedOrigins.length === 0 || allowedOrigins.includes('*')) {
        throw new Error(
            'CORS_ORIGINS deve conter uma lista explícita de origens permitidas.'
        )
    }

    return (req: Request, res: Response, next: NextFunction) => {
        const apiOrigin = `${req.protocol}://${req.get('host')}`

        return cors({
            origin(origin, callback) {
                if (
                    !origin ||
                    origin === apiOrigin ||
                    allowedOrigins.includes(origin)
                ) {
                    return callback(null, true)
                }

                return callback(
                    new ApiError(403, 'Origem não autorizada pelo CORS.')
                )
            },
            methods: allowedMethods,
            allowedHeaders,
        })(req, res, next)
    }
}
