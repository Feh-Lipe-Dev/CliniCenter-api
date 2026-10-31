import { NextFunction, Request, Response } from 'express'
import { logger } from '../config/logger'

export function requestLogger(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const startedAt = process.hrtime.bigint()

    res.on('finish', () => {
        const durationMs =
            Number(process.hrtime.bigint() - startedAt) / 1_000_000
        const route = getSafeRoute(req)

        logger.http('HTTP request completed', {
            method: req.method,
            route,
            statusCode: res.statusCode,
            durationMs: Number(durationMs.toFixed(2)),
        })
    })

    next()
}

function getSafeRoute(req: Request): string {
    if (req.route?.path) {
        return `${req.baseUrl}${req.route.path}`
    }

    return req.baseUrl || 'unmatched'
}
