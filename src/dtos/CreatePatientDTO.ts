import { Transform } from 'class-transformer'
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
} from 'class-validator'
import { IsCpf, IsValidBirthDate } from './PatientValidators'

export class CreatePatientDTO {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'nome deve ser um texto.' })
    @IsNotEmpty({ message: 'nome é obrigatório.' })
    name!: string

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsCpf({ message: 'CPF inválido.' })
    cpf!: string

    @IsValidBirthDate({
        message: 'data de nascimento deve ser válida e não pode ser futura.',
    })
    birthDate!: string

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsEmail({}, { message: 'e-mail em formato inválido.' })
    email!: string

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'telefone deve ser um texto.' })
    phone?: string | null
}
