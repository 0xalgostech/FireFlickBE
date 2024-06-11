import { Schema, model } from 'mongoose'

export interface ISetting {
    price: number,
}


const settingchema = new Schema<ISetting>({
    price: {
        type: Number,
        required: true,
    }
})

export const Setting = model<ISetting>('settings', settingchema)