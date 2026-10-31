import { Request, Response } from 'express'
import { ApiError } from '../middlewares/errorHandler'
import { PatientService } from '../services/PatientService'
import { parsePaginationQuery } from '../utils/listQuery'

const patientService = new PatientService()

export class PatientController {
    async list(req: Request, res: Response) {
        const pagination = parsePaginationQuery(req.query)
        const patients = await patientService.list(req.query, pagination)
        return res.status(200).json(patients)
    }

    async getById(req: Request, res: Response) {
        const patient = await patientService.getById(this.getId(req))
        return res.status(200).json(patient)
    }

    async create(req: Request, res: Response) {
        const patient = await patientService.create(req.body)
        return res.status(201).json(patient)
    }

    async update(req: Request, res: Response) {
        const patient = await patientService.update(this.getId(req), req.body)
        return res.status(200).json(patient)
    }

    async remove(req: Request, res: Response) {
        await patientService.remove(this.getId(req))
        return res.status(204).send()
    }

    private getId(req: Request): string {
        const id = req.params.id

        if (typeof id !== 'string') {
            throw new ApiError(400, 'Identificador de paciente inválido.')
        }

        return id
    }
}
