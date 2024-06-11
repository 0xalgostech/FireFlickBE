import { Schema, model } from 'mongoose'

export interface ICollection {
    name: string,
    address: string,
    url: string,
    trait: object,
    totalItems: number,
    type: number
}


const collectionSchema = new Schema<ICollection>({
    name: {
        type: String,
        required: true,
    },
    address: {
        type: String,
        required: true,
    },
    url: {
        type: String,
        required: true,
    },
    trait: {
        type: Object,
    },
    type: {
        type: Number,
        default: 1,
    }
})

export const Collection = model<ICollection>('collections', collectionSchema)