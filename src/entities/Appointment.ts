import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm'
import { Doctor } from './Doctor'
import { Patient } from './Patient'

export enum AppointmentStatus {
    AGENDADA = 'agendada',
    REALIZADA = 'realizada',
    CANCELADA = 'cancelada',
}

@Entity('consultas')
export class Appointment {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ type: 'uuid', name: 'medicoId' })
    doctorId!: string

    @ManyToOne(() => Doctor, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'medicoId' })
    doctor!: Doctor

    @Column({ type: 'uuid', name: 'pacienteId' })
    patientId!: string

    @ManyToOne(() => Patient, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'pacienteId' })
    patient!: Patient

    @Column({ type: 'timestamp', name: 'dataHora' })
    dateTime!: Date

    @Column({
        type: 'enum',
        enum: AppointmentStatus,
        enumName: 'consultas_status_enum',
        default: AppointmentStatus.AGENDADA,
    })
    status!: AppointmentStatus

    @Column({ type: 'varchar', name: 'observacoes', nullable: true })
    observations!: string | null
}
