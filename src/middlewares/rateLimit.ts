import rateLimit from 'express-rate-limit'
import { Request, Response } from 'express'
import { logger } from '../config/logger'

function readPositiveInteger(name: string, defaultValue: number): number {
    const configuredValue = process.env[name]

    if (configuredValue === undefined) {
        return defaultValue
    }

    const value = Number(configuredValue)
    if (!Number.isSafeInteger(value) || value <= 0) {
        throw new Error(`${name} deve ser um número inteiro positivo.`)
    }

    return value
}

function createLimiter(windowMs: number, limit: number, routeLabel: string) {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: true,
        legacyHeaders: false,
        handler(_req: Request, res: Response) {
            const retryAfterMinutes = Math.ceil(windowMs / 60000)
            const timeUnit = retryAfterMinutes === 1 ? 'minuto' : 'minutos'

            logger.warn('Rate limit exceeded', {
                route: routeLabel,
                limit,
                windowMs,
            })

            return res.status(429).json({
                error: `Você atingiu o limite de ${limit} requisições. Tente novamente em ${retryAfterMinutes} ${timeUnit}.`,
                limit,
                windowMs,
            })
        },
    })
}

const globalWindowMs = readPositiveInteger(
    'RATE_LIMIT_WINDOW_MS',
    15 * 60 * 1000
)
const globalLimit = readPositiveInteger('RATE_LIMIT_MAX', 100)
const authWindowMs = readPositiveInteger(
    'AUTH_RATE_LIMIT_WINDOW_MS',
    15 * 60 * 1000
)
const authLimit = readPositiveInteger('AUTH_RATE_LIMIT_MAX', 5)

export const globalRateLimit = createLimiter(
    globalWindowMs,
    globalLimit,
    'todas as rotas'
)

export const authRateLimit = createLimiter(
    authWindowMs,
    authLimit,
    'rotas de autenticação'
)
