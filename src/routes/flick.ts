import * as express from "express";
import { config } from "../config";
import { Flick } from '../models/Flick'
import { generateUrl, generateReferral, delay } from '../utils'
import { checkAdmin } from "../middlewares/authJWT";
import { generateNFTs, getHolders } from "../controllers/FlickCtrl"
import { Participation, Age, Continent } from '../models/Participation'
import { MAX_SWIP, FIRE_NFT_COUNT, solConnection } from '../utils/constants'
import fs from "fs"
import { LAMPORTS_PER_SOL, ParsedInstruction, ParsedAccountData, PublicKey } from "@solana/web3.js";
import { getAccount } from "@solana/spl-token"

export const flickRouter = express.Router();
flickRouter.use(express.json());

flickRouter.post("/add", async (req: any, res) => {

    try {
        let { address, name, trait, holders, continent, age, entries, max_entries, WLAddress, referralCode, tx } = req.body;

        const signature = tx.trim();
        await delay(1000);
        const result: any = await solConnection.getParsedConfirmedTransaction(
            signature,
            "confirmed"
        );

        let amount = 0;
        let userWallet = "";
        let receiveWallet = "";
        let tokenAddress = "";
        const ixs = await result.transaction.message.instructions;
        for (let i = 0; i < ixs.length; i++) {
            if (ixs[i]["parsed"]) {
                amount = (ixs[i] as ParsedInstruction).parsed.info.tokenAmount.uiAmount;
                userWallet = (ixs[i] as ParsedInstruction).parsed.info.authority;
                receiveWallet = (ixs[i] as ParsedInstruction).parsed.info.destination;
                tokenAddress = (ixs[i] as ParsedInstruction).parsed.info.mint;
                break;
            }
        }
        let tokenAccount = await getAccount(solConnection, new PublicKey(receiveWallet))
        receiveWallet = tokenAccount.owner.toBase58();

        if (userWallet != req.wallet || receiveWallet != config.DEPOSIT_WALLET || tokenAddress != config.TOKEN_ADDRESS || amount != Number(config.TOKEN_AMOUNT)) {
            return res.status(400).send({ message: "Transaction error!" });
        }
        if (holders)
            WLAddress = [];
        if (!entries)
            max_entries = 0;

        let traitsString: any = [];
        for (var key in trait) {
            trait[key].forEach((value: any) => {
                const traitKey = `${key}:${value}`;
                traitsString.push(traitKey);
            });
        }

        const newCol = new Flick({
            contractAddress: address,
            walletAddress: req.wallet,
            name,
            referralCode: referralCode ? referralCode : '',
            trait: traitsString,
            holders,
            max_entries,
            WLAddress,
            continent,
            age,
            entries,
            walletConfirmed: true,
            txId: tx
        })
        const flick = await newCol.save();
        res.status(200).send({ id: flick._id });

    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});

flickRouter.post("/generateUrl", async (req, res) => {
    const { id } = req.body;
    const flick = await Flick.findOne({ _id: id });
    if (flick)
        res.status(200).send(id);
    //res.status(200).send(flick.url);
    else res.status(400).send({ message: "Flick doesn't exist" });
});

flickRouter.get("/generateCode", async (req, res) => {
    let referralCode = await generateReferral();
    let checkCode = true;
    while (checkCode) {
        const flick = await Flick.findOne({ referralCode });
        if (!flick) {
            checkCode = false;
        }
    }
    res.status(200).send(referralCode);
});

flickRouter.post("/authorized", checkAdmin, async (req, res) => {
    const { id, authorized } = req.body;
    try {
        await Flick.updateOne({ _id: id }, { authorized })
        res.status(200).send({ message: "Success" });
    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});

flickRouter.post("/getByUrl", async (req: any, res) => {
    const { id } = req.body;
    try {
        const flick = await Flick.findOne({ _id: id }, { _id: 1, authorized: 1, age: 1, continent: 1 });
        const walletAddress = req.wallet;
        if (flick) {
            if (!flick.authorized)
                return res.status(400).send({ message: "Flick wasn't authorized." });

            if (flick.holders) {
                const hoders = await getHolders(flick);
                if (hoders.indexOf(walletAddress) < 0)
                    return res.status(400).send({ message: "You are not holder" });
            } else {
                const WLAddress = flick.WLAddress as string[];

                if (WLAddress.length > 0 && WLAddress.indexOf(walletAddress) < 0)
                    return res.status(400).send({ message: "You don't have WL address" });

                if (flick.entries && flick.max_entries == flick.participation)
                    return res.status(400).send({ message: "End Quiz" });
            }

            //const nfts = await generateNFTs(flick);
            res.status(200).send(flick);
        } else res.status(400).send({ message: "Flick doesn't exist" });
    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});

flickRouter.post("/getByCreator", async (req: any, res) => {
    try {


        const results = await Flick.aggregate([
            {
                $match: {
                    walletAddress: req.wallet
                }
            },
            {
                $lookup: {
                    from: 'collections', // The name of the Sport model collection
                    localField: 'contractAddress',
                    foreignField: 'address',
                    as: 'collection'
                }
            },
            {
                $unwind: '$collection'
            },
            {
                $project: {
                    id: 1,
                    url: 1,
                    participation: 1,
                    max_entries: 1,
                    walletConfirmed: 1,
                    authorized: 1,
                    collectionName: '$collection.name',
                    collectionSize: '$collection.totalItems',
                    collectionImage: '$collection.url'
                }
            },
            {
                $sort: {
                    'createdAt': -1
                }
            },

        ]);

        
        res.status(200).send(results);
    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});

flickRouter.post("/getAll", checkAdmin, async (req: any, res) => {
    try {
        const results = await Flick.aggregate([
            {
                $lookup: {
                    from: 'collections', // The name of the Sport model collection
                    localField: 'contractAddress',
                    foreignField: 'address',
                    as: 'collection'
                }
            },
            {
                $unwind: '$collection'
            },
            {
                $project: {
                    id: 1,
                    url: 1,
                    participation: 1,
                    max_entries: 1,
                    walletConfirmed: 1,
                    authorized: 1,
                    collectionName: '$collection.name',
                    collectionImage: '$collection.url'
                }
            },
            {
                $sort: {
                    'createdAt': -1
                }
            }
        ]);


        res.status(200).send(results);
    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});


flickRouter.post("/exportCSVData", async (req: any, res) => {

    const { id } = req.body;

    try {
        let participates: any = await Participation.find({ flickId: id });

        let exportData: any = [];
        if (participates) {
            for (let i = 0; i < participates.length; i++) {
                const fileString = await fs.promises.readFile(config.PATH + "/nfts/" + participates[i].contractAddress + ".json", "utf8");
                const nfts = JSON.parse(fileString);

                participates[i].fire.forEach(async (id: any) => {
                    const nft = nfts[Number(id)];
                    if (nft.traits) {
                        nft.traits.forEach(async (trait: any) => {
                            const traitArray = trait.split(":")
                            if (exportData[trait] == undefined) {
                                exportData[trait] = {
                                    "type": traitArray[0],
                                    "value": traitArray[1],
                                    "plus": 1,
                                    "minus": 0
                                }
                            } else {
                                exportData[trait].plus++;
                            }
                        })
                    }

                })

                participates[i].cold.forEach(async (id: any) => {
                    const nft = nfts[Number(id)];
                    if (nft.traits) {
                        nft.traits.forEach(async (trait: any) => {
                            const traitArray = trait.split(":")
                            if (exportData[trait] == undefined) {
                                exportData[trait] = {
                                    "type": traitArray[0],
                                    "value": traitArray[1],
                                    "plus": 0,
                                    "minus": -1
                                }
                            } else {
                                exportData[trait].minus--;
                            }
                        })
                    }

                })

            }

            exportData.sort();

        }
        let traits: any = [];
        for (var key in exportData) {
            traits.push(exportData[key])
        }
        console.log(traits);

        res.status(200).send(traits);
    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});


flickRouter.post("/setAuthorized", async (req: any, res) => {
    const { id } = req.body;
    try {
        const flick = await Flick.updateOne({ _id: id }, { authorized: true });
        res.status(200).send(flick);
  
    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});







