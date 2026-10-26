import {
    registerDecorator,
    ValidationOptions,
} from 'class-validator'

function hasValidCpfChecksum(cpf: string): boolean {
    const digits = cpf.replace(/\D/g, '')

    if (!/^\d{11}$/.test(digits) || /^(\d)\1{10}$/.test(digits)) {
        return false
    }

    const calculateDigit = (length: number): number => {
        const sum = digits
            .slice(0, length)
            .split('')
            .reduce(
                (total, digit, index) =>
                    total + Number(digit) * (length + 1 - index),
                0
            )
        const remainder = (sum * 10) % 11
        return remainder === 10 ? 0 : remainder
    }

    return (
        calculateDigit(9) === Number(digits[9]) &&
        calculateDigit(10) === Number(digits[10])
    )
}

export function IsCpf(validationOptions?: ValidationOptions): PropertyDecorator {
    return (object, propertyName) => {
        registerDecorator({
            name: 'isCpf',
            target: object.constructor,
            propertyName: propertyName.toString(),
            options: validationOptions,
            validator: {
                validate(value: unknown): boolean {
                    if (typeof value !== 'string') {
                        return false
                    }

                    const validFormat =
                        /^\d{11}$/.test(value) ||
                        /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(value)

                    return validFormat && hasValidCpfChecksum(value)
                },
            },
        })
    }
}

function isValidBirthDate(value: unknown): boolean {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false
    }

    const date = new Date(`${value}T00:00:00.000Z`)

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value &&
        value <= new Date().toISOString().slice(0, 10)
    )
}

export function IsValidBirthDate(
    validationOptions?: ValidationOptions
): PropertyDecorator {
    return (object, propertyName) => {
        registerDecorator({
            name: 'isValidBirthDate',
            target: object.constructor,
            propertyName: propertyName.toString(),
            options: validationOptions,
            validator: {
                validate: isValidBirthDate,
            },
        })
    }
}
