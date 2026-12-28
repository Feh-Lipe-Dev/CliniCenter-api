import 'reflect-metadata'
import 'dotenv/config'
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import { AppDataSource } from './database/data-source'
import { routes } from './routes'
import { notFound } from './middlewares/notFound'
import { errorHandler } from './middlewares/errorHandler'
import { createCorsMiddleware } from './middlewares/cors'
import { globalRateLimit } from './middlewares/rateLimit'
import { requestLogger } from './middlewares/requestLogger'
import { logger } from './config/logger'
import { openApiSpec } from './config/swagger'

const app = express()
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0)

if (!Number.isSafeInteger(trustProxyHops) || trustProxyHops < 0) {
    throw new Error('TRUST_PROXY_HOPS deve ser um número inteiro não negativo.')
}

app.set('trust proxy', trustProxyHops)
app.use(requestLogger)
app.use(createCorsMiddleware())
app.get('/health', async (_req, res) => {
    try {
        await AppDataSource.query('SELECT 1')
        return res.status(200).json({ status: 'ok', database: 'connected' })
    } catch {
        return res.status(503).json({ status: 'error', database: 'disconnected' })
    }
})
app.get('/api-docs.json', (_req, res) => res.json(openApiSpec))
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
        customSiteTitle: 'CliniCenter API - Documentação',
    })
)
app.use(globalRateLimit)
app.use(express.json())
app.use(routes)

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 3000

AppDataSource.initialize()
    .then(() => {
        logger.info('Database connection established')
        app.listen(PORT, () => {
            logger.info('CliniCenter API started', { port: PORT })
        })
    })
    .catch((error: unknown) => {
        logger.error('Database initialization failed', {
            errorType:
                error instanceof Error ? error.constructor.name : 'UnknownError',
        })
    })