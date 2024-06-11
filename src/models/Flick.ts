import { Schema, model } from 'mongoose'

export interface IFlick {
    walletAddress: string,
    contractAddress: string,
    name: string,
    referralCode: string,
    trait: object,
    holders: boolean,
    continent: boolean,
    age: boolean,
    entries: boolean,
    max_entries: number,
    WLAddress: Object,
    participation: number,
    walletConfirmed: boolean,
    txId: string,
    authorized: boolean,
    createdAt: Date
}


const flickSchema = new Schema<IFlick>({
    walletAddress: {
        type: String,
        required: true,
    },
    contractAddress: {
        type: String,
        required: true,
    },
    name: {
        type: String,
    },
    referralCode: {
        type: String,
    },
    trait: {
        type: Object,
    },
    holders: {
        type: Boolean,
        required: true,
        default: false
    },
    continent: {
        type: Boolean,
        required: true,
        default: false
    },
    age: {
        type: Boolean,
        required: true,
        default: false
    },
    entries: {
        type: Boolean,
        required: true,
        default: false
    },
    max_entries: {
        type: Number,
    },
    WLAddress: {
        type: Object,
    },
    participation: {
        type: Number,
        required: true,
        default: 0
    },
    walletConfirmed: {
        type: Boolean,
        required: true,
        default: false
    },
    authorized: {
        type: Boolean,
        required: true,
        default: false
    },
    createdAt: {
        type: Date,
        required: true,
        default: Date.now()
    },
})

export const Flick = model<IFlick>('flicks', flickSchema)