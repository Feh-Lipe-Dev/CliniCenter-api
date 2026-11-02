import path from 'node:path'
import winston from 'winston'

const logLevel = process.env.LOG_LEVEL ?? 'info'
const supportedLevels = ['error', 'warn', 'info', 'http', 'debug']

if (!supportedLevels.includes(logLevel)) {
    throw new Error(
        `LOG_LEVEL deve ser um destes valores: ${supportedLevels.join(', ')}.`
    )
}

const logDirectory = path.join(process.cwd(), 'logs')
const jsonFormat = winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
)

export const logger = winston.createLogger({
    levels: {
        error: 0,
        warn: 1,
        http: 2,
        info: 3,
        debug: 4,
    },
    level: logLevel,
    defaultMeta: { service: 'clinicenter-api' },
    format: jsonFormat,
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({
            filename: path.join(logDirectory, 'combined.log'),
        }),
        new winston.transports.File({
            filename: path.join(logDirectory, 'error.log'),
            level: 'error',
        }),
    ],
})
