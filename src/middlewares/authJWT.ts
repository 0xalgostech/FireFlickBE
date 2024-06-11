
import jwt from "jsonwebtoken"
import { config } from "../config";
import { Admin } from '../models/Admin'

export function verifyToken(req: any, res: any, next: any) {

    let token = req.headers['x-access-token'] || req.headers['authorization'];

    // Remove Bearer from string
    token = token?.replace(/^Bearer\s+/, "");

    if (!token) {
        return res.status(403).send({ message: "No token provided!" });
    }

    const secret = config.COOKIE_SECRET as string;

    jwt.verify(token, secret, (err: any, decoded: any) => {
        if (err) {
            return res.status(401).send({ message: "Unauthorized!" });
        }
        req.wallet = decoded.wallet;
        next();
    });
}

export async function checkAdmin(req: any, res: any, next: any) {
    const wallet = req.wallet;
    if(!wallet)
        return res.status(403).send({ message: "No token provided!" });
    const admin = await Admin.findOne({wallet});
    if(!admin)
        return res.status(403).send({ message: "No Permission" });
    else next();
}



