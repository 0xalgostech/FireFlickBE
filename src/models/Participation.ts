import { Schema, model } from 'mongoose'

export enum Age {
    None,
    Child,
    Young,
    Middle,
    Old
}

export enum Continent {
    None,
    Asia,
    Africa,
    Europe,
    North_America,
    South_America,
    Australia,
    Antarctica
}


export interface IParticipation {
    walletAddress: string,
    flickId: string,
    contractAddress: string,
    age: Age,
    continent: Continent,
    fire: object,
    cold: object,
    createdAt: Date
}


const participationSchema = new Schema<IParticipation>({
    walletAddress: {
        type: String
    },
    flickId: {
        type: String
    },
    contractAddress: {
        type: String
    },
    age: {
        type: Number,
        required: true,
        default: Age.None
    },
    continent: {
        type: Number,
        required: true,
        default: Continent.None
    },
    fire: {
        type: Object
    },
    cold: {
        type: Object
    },
    createdAt: {
        type: Date,
        required: true,
        default: Date.now()
    },
})

export const Participation = model<IParticipation>('participations', participationSchema)