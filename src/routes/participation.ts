import * as express from "express";
import { config } from "../config";
import { Flick } from '../models/Flick'
import { Nft } from '../models/Nft'
import { Participation, Age, Continent } from '../models/Participation'
import { MAX_SWIP, FIRE_NFT_COUNT } from '../utils/constants'
import fs from "fs"


export const participationRouter = express.Router();
participationRouter.use(express.json());


participationRouter.post("/getByCreator", async (req: any, res) => {
    try {

        const flicks = await Flick.aggregate([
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
                    contractAddress: 1,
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

        for (let i = 0; i < flicks.length; i++) {
            const fileString = await fs.promises.readFile(config.PATH + "/nfts/" + flicks[i].contractAddress + ".json", "utf8");
            const nfts = JSON.parse(fileString);
            let participates: any = await Participation.find({ flickId: flicks[i].id });
            let nftIds: any = [];
            participates.forEach(async (participate: any) => {
                participate.fire.forEach(async (id: any) => {
                    const nftId = Number(id);
                    nftIds.push(nftId);
                })
            })
            let frequencyMap = nftIds.reduce((acc: any, item: any) => {
                acc[item] = (acc[item] || 0) + 1;
                return acc;
            }, {});

            let sortedItems = Object.keys(frequencyMap)
                .sort((a, b) => frequencyMap[b] - frequencyMap[a]);

            let resultNftIds = sortedItems.slice(0, 3).map(Number);

            let resultNfts: any = [];
            resultNftIds.forEach(async (id: any) => {
                const nft = nfts[id];
                resultNfts.push(resultNfts);
            })

            flicks[i].fire = resultNfts;

        }

        res.status(200).send(flicks);
    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});


participationRouter.post("/getAll", async (req: any, res) => {
    try {

        const flicks = await Flick.aggregate([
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
                    contractAddress: 1,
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

        for (let i = 0; i < flicks.length; i++) {
            const fileString = await fs.promises.readFile(config.PATH + "/nfts/" + flicks[i].contractAddress + ".json", "utf8");
            const nfts = JSON.parse(fileString);
            let participates: any = await Participation.find({ flickId: flicks[i].id });
            let nftIds: any = [];
            participates.forEach(async (participate: any) => {
                participate.fire.forEach(async (id: any) => {
                    const nftId = Number(id);
                    nftIds.push(nftId);
                })
            })
            let frequencyMap = nftIds.reduce((acc: any, item: any) => {
                acc[item] = (acc[item] || 0) + 1;
                return acc;
            }, {});

            let sortedItems = Object.keys(frequencyMap)
                .sort((a, b) => frequencyMap[b] - frequencyMap[a]);

            let resultNftIds = sortedItems.slice(0, 3).map(Number);

            let resultNfts: any = [];
            resultNftIds.forEach(async (id: any) => {
                const nft = nfts[id];
                resultNfts.push(resultNfts);
            })

            flicks[i].fire = resultNfts;

        }

        res.status(200).send(flicks);
    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});

participationRouter.post("/add", async (req: any, res) => {
    const { flick_id, age, continent } = req.body;

    try {
        const flick: any = await Flick.findOne({ _id: flick_id });
        const traits = flick.trait;
        const fileString = await fs.promises.readFile(config.PATH + "/nfts/" + flick.contractAddress + ".json", "utf8");
        const nfts = JSON.parse(fileString);
        let nftIds: number[] = [];
        const walletAddress = req.wallet;

        let participate: any = await Participation.findOne({ flickId: flick_id, walletAddress });

        if (!participate) {
            const newCol = new Participation({
                contractAddress: flick.contractAddress,
                walletAddress: walletAddress,
                flickId: flick._id,
                age: age ? age : Age.None,
                continent: continent ? continent : Continent.None,
            })
            participate = await newCol.save();
            await Flick.updateMany(
                { url: flick.url },
                {
                    $inc: { participation: 1 }
                })
        }

        nfts.forEach((nft: any, index: number) => {
            const matchTrait = nft.traits.filter((el: string) => traits.indexOf(el) != -1)
            if (matchTrait.length > 0) nftIds.push(index);
        })
        let selectedNFT: any = [];

        for (let i = 0; i < 2; i++) {
            const random = Math.floor(Math.random() * nftIds.length);
            const nftId = nftIds[random];
            selectedNFT.push(nfts[nftId]);
        }

        res.status(200).send({ status: true, participate_id: participate._id, selectedNFT });


    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }
});


participationRouter.post("/swipe", async (req: any, res) => {
    const { participate_id, type, nft_id } = req.body;
    const walletAddress = req.wallet;
    // try {
    let participate: any = await Participation.findOne({ id: participate_id, walletAddress });

    const flick: any = await Flick.findOne({ _id: participate.flickId });
    const traits = flick.trait;
    const fileString = await fs.promises.readFile(config.PATH + "/nfts/" + flick.contractAddress + ".json", "utf8");
    const nfts = JSON.parse(fileString);
    let nftIds: number[] = [];

    let fire: any = participate.fire ? participate.fire : [];
    let cold: any = participate.cold ? participate.cold : [];
    const swip_count = fire.length + cold.length;
    if (MAX_SWIP == swip_count || fire.length == FIRE_NFT_COUNT) {
        let fireNFTs: any = [];
        fire.forEach((el: number) => {
            fireNFTs.push(nfts[el]);
        });

        return res.status(200).send({ status: false, result: fireNFTs });
    }
    const nft = await Nft.findOne({ contractAddress: flick.contractAddress, nftId: nft_id });
    if (type == 1) {
        if (nft)
            await Nft.updateOne({ contractAddress: flick.contractAddress, nftId: nft_id }, { $inc: { score: 1 } });
        else {
            const newNft = new Nft({
                contractAddress: flick.contractAddress,
                nftId: nft_id,
                metadata: nfts[nft_id],
                score: 1
            })

            await newNft.save();
        }
        if (fire.indexOf(nft_id) == -1) fire.push(nft_id);
    } else {
        if (nft)
            await Nft.updateOne({ contractAddress: flick.contractAddress, nftId: nft_id }, { $inc: { score: -1 } });
        else {
            const newNft = new Nft({
                contractAddress: flick.contractAddress,
                nftId: nft_id,
                metadata: nfts[nft_id],
                score: -1
            })

            await newNft.save();
        }
        if (cold.indexOf(nft_id) == -1) cold.push(nft_id);
    }
    let coldTraits: any = [];

    nfts.forEach((nft: any, index: number) => {
        if (cold.indexOf(index) !== -1) {
            nft.traits.forEach((trait: any) => {
                if (coldTraits.indexOf(trait) == -1)
                    coldTraits.push(trait);
            });
        }
    })

    nfts.forEach((nft: any, index: number) => {
        const matchTrait = nft.traits.filter((el: string) => (traits.indexOf(el) != -1 && coldTraits.indexOf(el) == -1))
        if (matchTrait.length > 0) nftIds.push(index);
    })
    await Participation.updateOne({ id: participate_id }, { fire, cold });

    let selectedNFT: any = [];
    const random = Math.floor(Math.random() * nftIds.length);
    const nftId = nftIds[random];
    selectedNFT.push(nfts[nftId]);
    res.status(200).send({ status: true, result: selectedNFT });


    // } catch (error) {
    //     res.status(400).send({ message: "Error!" });
    // }
});

participationRouter.post("/result", async (req: any, res) => {
    const { id } = req.body;
    const participt: any = await Participation.findOne({ _id: id });

    const fileString = await fs.promises.readFile(config.PATH + "/nfts/" + participt.contractAddress + ".json", "utf8");
    const nfts = JSON.parse(fileString);

    let fireNFTs: any = [];
    participt.fire.forEach((el: number) => {
        fireNFTs.push(nfts[el]);
    });
    return res.status(200).send(fireNFTs);

});
