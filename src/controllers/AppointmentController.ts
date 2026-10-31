import { Request, Response } from 'express'
import { ApiError } from '../middlewares/errorHandler'
import { AppointmentService } from '../services/AppointmentService'
import { parsePaginationQuery } from '../utils/listQuery'

const appointmentService = new AppointmentService()

export class AppointmentController {
    async list(req: Request, res: Response) {
        const pagination = parsePaginationQuery(req.query)
        const appointments = await appointmentService.list(req.query, pagination)
        return res.status(200).json(appointments)
    }

    async getById(req: Request, res: Response) {
        const appointment = await appointmentService.getById(this.getId(req))
        return res.status(200).json(appointment)
    }

    async schedule(req: Request, res: Response) {
        const appointment = await appointmentService.schedule(req.body)
        return res.status(201).json(appointment)
    }

    async complete(req: Request, res: Response) {
        const appointment = await appointmentService.complete(
            this.getId(req),
            req.body
        )
        return res.status(200).json(appointment)
    }

    async cancel(req: Request, res: Response) {
        const appointment = await appointmentService.cancel(this.getId(req))
        return res.status(200).json(appointment)
    }

    private getId(req: Request): string {
        const id = req.params.id

        if (typeof id !== 'string') {
            throw new ApiError(400, 'Identificador de consulta inválido.')
        }

        return id
    }
}
