import { Request, Response, NextFunction } from 'express'
import { QueryFailedError } from 'typeorm'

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
    _req: Request,
    res: Response,
    _next: NextFunction
) {
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({ error: err.message })
    }

    if (isMalformedJsonError(err)) {
        return res.status(400).json({
            error: 'O corpo da requisição contém um JSON inválido.',
        })
    }

    if (err instanceof QueryFailedError) {
        const statusCode = getDatabaseErrorStatus(err)

        if (statusCode !== undefined) {
            return res.status(statusCode).json({
                error:
                    statusCode === 409
                        ? 'Não foi possível concluir a operação devido a um conflito com os dados existentes.'
                        : 'Os dados informados são inválidos.',
            })
        }
    }

    if (getStatusCode(err) === 429) {
        return res.status(429).json({
            error: 'Muitas requisições. Tente novamente mais tarde.',
        })
    }

    console.error(err)
    return res.status(500).json({ error: 'Erro interno do servidor.' })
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
    const driverError: unknown = error.driverError

    if (
        typeof driverError !== 'object' ||
        driverError === null ||
        !('code' in driverError) ||
        typeof driverError.code !== 'string'
    ) {
        return undefined
    }

    if (
        driverError.code === '23505' ||
        driverError.code === '23503' ||
        driverError.code === '23001'
    ) {
        return 409
    }

    if (
        driverError.code === '23502' ||
        driverError.code === '23514' ||
        driverError.code === '22P02' ||
        driverError.code === '22007' ||
        driverError.code === '22008'
    ) {
        return 400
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