import { Transform } from 'class-transformer'
import {
    IsDateString,
    IsUUID,
    registerDecorator,
    ValidationOptions,
} from 'class-validator'

function isDateTime(value: unknown): boolean {
    if (
        typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?$/.test(
            value
        )
    ) {
        return false
    }

    const [, year, month, day] = value.match(/^(\d{4})-(\d{2})-(\d{2})T/) ?? []
    const calendarDate = new Date(
        Date.UTC(Number(year), Number(month) - 1, Number(day))
    )

    return (
        calendarDate.getUTCFullYear() === Number(year) &&
        calendarDate.getUTCMonth() === Number(month) - 1 &&
        calendarDate.getUTCDate() === Number(day) &&
        !Number.isNaN(Date.parse(value))
    )
}

function IsDateTime(validationOptions?: ValidationOptions): PropertyDecorator {
    return (object, propertyName) => {
        registerDecorator({
            name: 'isDateTime',
            target: object.constructor,
            propertyName: propertyName.toString(),
            options: validationOptions,
            validator: {
                validate: isDateTime,
            },
        })
    }
}

export class CreateAppointmentDTO {
    @IsUUID('4', { message: 'medicoId deve ser um UUID válido.' })
    doctorId!: string

    @IsUUID('4', { message: 'pacienteId deve ser um UUID válido.' })
    patientId!: string

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsDateString({}, { message: 'dataHora deve ser uma data válida.' })
    @IsDateTime({
        message: 'dataHora deve incluir data e horário em formato ISO 8601.',
    })
    dateTime!: string
}
