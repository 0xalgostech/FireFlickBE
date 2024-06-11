import * as express from "express";
import { Admin, adminRoles } from '../models/Admin'
import { Setting } from '../models/Setting'

export const adminRouter = express.Router();
adminRouter.use(express.json());

adminRouter.post("/add", async (req, res) => {
    const { address } = req.body;
    try {
        const admin = await Admin.findOne({wallet: address});
        if(admin) {
           return res.status(200).send({ message: "Already this admin exist." });
        }
        const newCol = new Admin({
            wallet: address,
            role: adminRoles.Normal

        })
        await newCol.save();
        res.status(200).send({ message: "Success" });
    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});

adminRouter.post("/del", async (req, res) => {
    const { address } = req.body;
    try {
        const admin = await Admin.findOne({wallet: address});
        if(admin && admin.role == adminRoles.Normal) {
            await Admin.deleteOne({wallet: address});
            res.status(200).send({ message: "Success" });
        } else {
            res.status(400).send({ message: "You can't remove super admin" });
        }
    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});

adminRouter.post("/price", async (req, res) => {
    const { price } = req.body;
    try {
        const settings = await Setting.find({});
        if(settings.length > 0) {
            await Setting.updateMany({}, {price});
            res.status(200).send({ message: "Success" });
        } else {
            const newCol = new Setting({
                price
            })
            await newCol.save();
            res.status(200).send({ message: "Success" });
        }
    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});