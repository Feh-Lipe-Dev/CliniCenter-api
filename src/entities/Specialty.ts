import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity('especialidades')
export class Specialty {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ type: 'varchar', name: 'nome', unique: true })
    name!: string

    @Column({ type: 'varchar', name: 'descricao', nullable: true })
    description!: string | null
}
