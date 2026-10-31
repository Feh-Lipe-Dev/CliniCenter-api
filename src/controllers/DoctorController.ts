import { Request, Response } from 'express'
import { ApiError } from '../middlewares/errorHandler'
import { DoctorService } from '../services/DoctorService'
import { parsePaginationQuery } from '../utils/listQuery'

const doctorService = new DoctorService()

export class DoctorController {
    async list(req: Request, res: Response) {
        const pagination = parsePaginationQuery(req.query)
        const doctors = await doctorService.list(req.query, pagination)
        return res.status(200).json(doctors)
    }

    async getById(req: Request, res: Response) {
        const doctor = await doctorService.getById(this.getId(req))
        return res.status(200).json(doctor)
    }

    async create(req: Request, res: Response) {
        const doctor = await doctorService.create(req.body)
        return res.status(201).json(doctor)
    }

    async update(req: Request, res: Response) {
        const doctor = await doctorService.update(this.getId(req), req.body)
        return res.status(200).json(doctor)
    }

    async remove(req: Request, res: Response) {
        await doctorService.remove(this.getId(req))
        return res.status(204).send()
    }

    private getId(req: Request): string {
        const id = req.params.id

        if (typeof id !== 'string') {
            throw new ApiError(400, 'Identificador de médico inválido.')
        }

        return id
    }
}
