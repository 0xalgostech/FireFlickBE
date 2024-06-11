import * as express from "express";
import { generateNonce, SiweMessage } from "siwe";
import jwt from "jsonwebtoken"
import { config } from "../config";
import { PublicKey } from "@solana/web3.js";
import base58 from "bs58";
import nacl from 'tweetnacl'
import { Nonce } from '../models/Nonce'

export const authRouter = express.Router();
authRouter.use(express.json());

// Nonce generate for FE Wallet Signin
authRouter.post("/nonce", async (req, res) => {
    const { wallet } = req.body;
    try {
        const nonce = generateNonce();
        const row = await Nonce.findOne({ wallet })
        if (row) {
            await Nonce.updateOne({ wallet }, { nonce })
        } else {
            const newCol = new Nonce({
                wallet,
                nonce
            })
            await newCol.save()
        }

        res.send({ nonce });
    } catch (_error) {
        res.status(400).send({ message: "Error!" });
    }
});

// Verify FE Wallet login
authRouter.post("/verify", async (req, res) => {
    try {
        const { signature, wallet } = req.body;

        // const row = await Nonce.findOne({ wallet });

        // if (!row) {
        //     return res.status(400).send({ message: "Invalid nonce" });
        // }

        // const signatureUint8 = base58.decode(signature);
        // const nonceUint8 = new TextEncoder().encode(row.nonce);
        // const pubKeyUint8 = base58.decode(wallet);

        // const verified = nacl.sign.detached.verify(nonceUint8, signatureUint8, pubKeyUint8)

        // if (!verified)
        //     return res.status(400).send({ message: "Invalid nonce." });

        // await Nonce.deleteOne({ wallet });
        const secret = config.COOKIE_SECRET as string;

        var token = jwt.sign({ wallet }, secret as string, {
            expiresIn: 86400, // 24 hours
        });

        res.status(200).send({
            accessToken: token
        });
    } catch (_error) {
        res.status(400).send({ message: "Error!" });
    }
});




