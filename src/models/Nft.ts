import { Schema, model } from 'mongoose'

export interface INft {
    contractAddress: string,
    nftId: number,
    score: number,
    metadata: object
}


const NftSchema = new Schema<INft>({
    contractAddress: {
        type: String,
        required: true,
    },
    nftId: {
        type: Number,
        required: true,
    },
    score: {
        type: Number,
        default: 0,
        required: true,
    }
})
NftSchema
export const Nft = model<INft>('nfts', NftSchema)