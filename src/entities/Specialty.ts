import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm'
import { Doctor } from './Doctor'

@Entity('especialidades')
export class Specialty {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ type: 'varchar', name: 'nome', unique: true })
    name!: string

    @Column({ type: 'varchar', name: 'descricao', nullable: true })
    description!: string | null

    @OneToMany(() => Doctor, (doctor) => doctor.specialty)
    doctors!: Doctor[]
}
