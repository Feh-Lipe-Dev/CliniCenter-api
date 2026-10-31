import { Transform } from 'class-transformer'
import { IsNotEmpty, IsOptional, IsString } from 'class-validator'

export class CompleteAppointmentDTO {
    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'observacoes deve ser um texto.' })
    @IsNotEmpty({ message: 'observacoes não pode ser vazio.' })
    observations?: string | null
}
