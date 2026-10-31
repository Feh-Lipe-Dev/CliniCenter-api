import { Request, Response } from 'express'
import { ApiError } from '../middlewares/errorHandler'
import { SpecialtyService } from '../services/SpecialtyService'
import { parsePaginationQuery } from '../utils/listQuery'

const specialtyService = new SpecialtyService()

export class SpecialtyController {
    async list(req: Request, res: Response) {
        const pagination = parsePaginationQuery(req.query)
        const specialties = await specialtyService.list(pagination)
        return res.status(200).json(specialties)
    }

    async getById(req: Request, res: Response) {
        const specialty = await specialtyService.getById(this.getId(req))
        return res.status(200).json(specialty)
    }

    async create(req: Request, res: Response) {
        const specialty = await specialtyService.create(req.body)
        return res.status(201).json(specialty)
    }

    async update(req: Request, res: Response) {
        const specialty = await specialtyService.update(this.getId(req), req.body)
        return res.status(200).json(specialty)
    }

    async remove(req: Request, res: Response) {
        await specialtyService.remove(this.getId(req))
        return res.status(204).send()
    }

    private getId(req: Request): string {
        const id = req.params.id

        if (typeof id !== 'string') {
            throw new ApiError(400, 'Identificador de especialidade inválido.')
        }

        return id
    }
}
