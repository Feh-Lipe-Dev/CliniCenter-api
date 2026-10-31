import { Request, Response, NextFunction } from 'express'
import { QueryFailedError } from 'typeorm'
import { logger } from '../config/logger'

export class ApiError extends Error {
    statusCode: number

    constructor(statusCode: number, message: string) {
        super(message)
        this.statusCode = statusCode
        this.name = 'ApiError'
    }
}

export function errorHandler(
    err: unknown,
    req: Request,
    res: Response,
    _next: NextFunction
) {
    if (err instanceof ApiError) {
        logger.warn('Request rejected', {
            method: req.method,
            route: getSafeRoute(req),
            statusCode: err.statusCode,
            message: err.message,
        })
        return res.status(err.statusCode).json({ error: err.message })
    }

    if (isMalformedJsonError(err)) {
        logger.warn('Request rejected', {
            method: req.method,
            route: getSafeRoute(req),
            statusCode: 400,
            reason: 'malformed_json',
        })
        return res.status(400).json({
            error: 'O corpo da requisição contém um JSON inválido.',
        })
    }

    if (err instanceof QueryFailedError) {
        const statusCode = getDatabaseErrorStatus(err)

        if (statusCode !== undefined) {
            logger.warn('Database request rejected', {
                method: req.method,
                route: getSafeRoute(req),
                statusCode,
                databaseErrorCode: getDatabaseErrorCode(err),
            })
            return res.status(statusCode).json({
                error:
                    statusCode === 409
                        ? 'Não foi possível concluir a operação devido a um conflito com os dados existentes.'
                        : 'Os dados informados são inválidos.',
            })
        }
    }

    if (getStatusCode(err) === 429) {
        logger.warn('Request rejected', {
            method: req.method,
            route: getSafeRoute(req),
            statusCode: 429,
            reason: 'rate_limit',
        })
        return res.status(429).json({
            error: 'Muitas requisições. Tente novamente mais tarde.',
        })
    }

    logger.error('Unhandled request error', {
        method: req.method,
        route: getSafeRoute(req),
        statusCode: 500,
        errorType: err instanceof Error ? err.constructor.name : 'UnknownError',
    })
    return res.status(500).json({ error: 'Erro interno do servidor.' })
}

function getSafeRoute(req: Request): string {
    if (req.route?.path) {
        return `${req.baseUrl}${req.route.path}`
    }

    return req.baseUrl || 'unmatched'
}

function isMalformedJsonError(error: unknown): boolean {
    return (
        typeof error === 'object' &&
        error !== null &&
        'type' in error &&
        error.type === 'entity.parse.failed'
    )
}

function getDatabaseErrorStatus(error: QueryFailedError): number | undefined {
    const code = getDatabaseErrorCode(error)

    if (code === '23505' || code === '23503' || code === '23001') {
        return 409
    }

    if (
        code === '23502' ||
        code === '23514' ||
        code === '22P02' ||
        code === '22007' ||
        code === '22008'
    ) {
        return 400
    }

    return undefined
}

function getDatabaseErrorCode(error: QueryFailedError): string | undefined {
    const driverError: unknown = error.driverError

    if (
        typeof driverError === 'object' &&
        driverError !== null &&
        'code' in driverError &&
        typeof driverError.code === 'string'
    ) {
        return driverError.code
    }

    return undefined
}

function getStatusCode(error: unknown): number | undefined {
    if (typeof error !== 'object' || error === null) {
        return undefined
    }

    if ('statusCode' in error && error.statusCode === 429) {
        return 429
    }

    if ('status' in error && error.status === 429) {
        return 429
    }

    return undefined
}