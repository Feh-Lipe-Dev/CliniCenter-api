import { ApiError } from '../middlewares/errorHandler'

export const DEFAULT_PAGE = 1
export const DEFAULT_LIMIT = 10
export const MAX_LIMIT = 100

export interface PaginationOptions {
    page: number
    limit: number
}

export interface PaginationMetadata {
    totalRecords: number
    currentPage: number
    limit: number
    totalPages: number
}

export interface PaginatedResult<T> {
    data: T[]
    meta: PaginationMetadata
}

export function parsePaginationQuery(
    query: Record<string, unknown>
): PaginationOptions {
    const page = parsePositiveInteger(query.page, 'page', DEFAULT_PAGE)
    const limit = parsePositiveInteger(query.limit, 'limit', DEFAULT_LIMIT)

    if (limit > MAX_LIMIT) {
        throw new ApiError(400, `limit não pode ser maior que ${MAX_LIMIT}.`)
    }

    if ((page - 1) * limit > Number.MAX_SAFE_INTEGER) {
        throw new ApiError(400, 'page e limit excedem o intervalo permitido.')
    }

    return { page, limit }
}

export function parseOptionalQueryString(
    query: Record<string, unknown>,
    key: string
): string | undefined {
    const value = query[key]

    if (value === undefined) {
        return undefined
    }

    if (typeof value !== 'string' || value.trim().length === 0) {
        throw new ApiError(400, `${key} deve conter um único valor não vazio.`)
    }

    return value.trim()
}

export function parseOptionalUuidQuery(
    query: Record<string, unknown>,
    key: string
): string | undefined {
    const value = parseOptionalQueryString(query, key)

    if (value !== undefined && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
        throw new ApiError(400, `${key} deve ser um UUID válido.`)
    }

    return value
}

export function parseOptionalDateQuery(
    query: Record<string, unknown>,
    key: string
): Date | undefined {
    const value = parseOptionalQueryString(query, key)

    if (value === undefined) {
        return undefined
    }

    const match = value.match(
        /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/
    )
    if (!match) {
        throw new ApiError(400, `${key} deve ser uma data ISO 8601 válida.`)
    }

    const [, year, month, day, hour, minute, second, timezone] = match
    const calendarDate = new Date(
        Date.UTC(Number(year), Number(month) - 1, Number(day))
    )
    const dateIsValid =
        calendarDate.getUTCFullYear() === Number(year) &&
        calendarDate.getUTCMonth() === Number(month) - 1 &&
        calendarDate.getUTCDate() === Number(day)
    const timeIsValid =
        hour === undefined ||
        (Number(hour) <= 23 &&
            Number(minute) <= 59 &&
            (second === undefined || Number(second) <= 59))
    const timezoneIsValid =
        timezone === undefined ||
        timezone === 'Z' ||
        (Number(timezone.slice(1, 3)) <= 14 &&
            Number(timezone.slice(4, 6)) <= 59 &&
            (Number(timezone.slice(1, 3)) < 14 ||
                Number(timezone.slice(4, 6)) === 0))

    if (!dateIsValid || !timeIsValid || !timezoneIsValid) {
        throw new ApiError(400, `${key} deve ser uma data ISO 8601 válida.`)
    }

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
        throw new ApiError(400, `${key} deve ser uma data ISO 8601 válida.`)
    }

    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
    if (dateOnly && key === 'to') {
        date.setUTCHours(23, 59, 59, 999)
    }

    return date
}

export function buildPaginatedResult<T>(
    [data, totalRecords]: [T[], number],
    pagination: PaginationOptions
): PaginatedResult<T> {
    return {
        data,
        meta: {
            totalRecords,
            currentPage: pagination.page,
            limit: pagination.limit,
            totalPages: Math.ceil(totalRecords / pagination.limit),
        },
    }
}

function parsePositiveInteger(
    value: unknown,
    key: string,
    defaultValue: number
): number {
    if (value === undefined) {
        return defaultValue
    }

    if (
        typeof value !== 'string' ||
        !/^[1-9]\d*$/.test(value) ||
        !Number.isSafeInteger(Number(value))
    ) {
        throw new ApiError(400, `${key} deve ser um número inteiro positivo.`)
    }

    return Number(value)
}
