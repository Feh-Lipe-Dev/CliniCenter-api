import 'reflect-metadata'
import { DataSource } from 'typeorm'
import dotenv from 'dotenv'
import { User } from '../entities/User'
import { Specialty } from '../entities/Specialty'
import { Doctor } from '../entities/Doctor'
import { Patient } from '../entities/Patient'
import { Appointment } from '../entities/Appointment'

dotenv.config()

export const AppDataSource = new DataSource({
    type: "postgres",
    url: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    synchronize: false,
    logging: false,
    migrations: [`${__dirname}/migrations/*{.ts,.js}`],
    migrationsTableName: "migrations_history",

    entities: [User, Specialty, Doctor, Patient, Appointment]
})