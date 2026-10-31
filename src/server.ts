import 'reflect-metadata'
import 'dotenv/config'
import express from 'express'
import { AppDataSource } from './database/data-source'
import { routes } from './routes'
import { notFound } from './middlewares/notFound'
import { errorHandler } from './middlewares/errorHandler'
import { createCorsMiddleware } from './middlewares/cors'
import { globalRateLimit } from './middlewares/rateLimit'

const app = express()
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0)

if (!Number.isSafeInteger(trustProxyHops) || trustProxyHops < 0) {
    throw new Error('TRUST_PROXY_HOPS deve ser um número inteiro não negativo.')
}

app.set('trust proxy', trustProxyHops)
app.use(createCorsMiddleware())
app.use(globalRateLimit)
app.use(express.json())
app.use(routes)

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 3000

AppDataSource.initialize()
    .then(() => {
        console.log("Database connection (PostgreSQL/Neon) established.")
        app.listen(PORT, () => {
            console.log(`CliniCenter API running at http://localhost:${PORT}`)
        })
    })
    .catch((err) => {
        console.log("Error connecting to the database: ", err)
    })