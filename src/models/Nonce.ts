import { Schema, model } from 'mongoose'

export interface INonce {
    wallet: string,
    nonce: string
}


const nonceSchema = new Schema<INonce>({
    wallet: {
        type: String,
        required: true,
    },
    nonce: {
        type: String,
        required: true,
    },
})

export const Nonce = model<INonce>('nonces', nonceSchema)