import { Transform } from 'class-transformer'
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    ValidateIf,
} from 'class-validator'
import { IsCpf, IsValidBirthDate } from './PatientValidators'

export class UpdatePatientDTO {
    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'nome deve ser um texto.' })
    @IsNotEmpty({ message: 'nome não pode ser vazio.' })
    name?: string

    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsCpf({ message: 'CPF inválido.' })
    cpf?: string

    @ValidateIf((_object, value) => value !== undefined)
    @IsValidBirthDate({
        message: 'data de nascimento deve ser válida e não pode ser futura.',
    })
    birthDate?: string

    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsEmail({}, { message: 'e-mail em formato inválido.' })
    email?: string

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'telefone deve ser um texto.' })
    phone?: string | null
}
