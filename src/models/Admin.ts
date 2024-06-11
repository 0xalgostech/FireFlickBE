import { Schema, model } from 'mongoose'

export enum adminRoles {
    Super,
    Normal,
}

export interface IAdmin {
    wallet: string,
    role: adminRoles
}


const adminSchema = new Schema<IAdmin>({
    wallet: {
        type: String,
        required: true,
    },
    role: {
        type: Number,
        required: true,
    },
})

export const Admin = model<IAdmin>('admins', adminSchema)