import * as express from "express";
import { config } from "../config";
import { Collection } from '../models/Collection'
import * as CollectionCtrl from "../controllers/CollectionCtrl"
import { checkAdmin } from "../middlewares/authJWT";
import { Nft } from '../models/Nft'
import fs from "fs"

export const collectionRouter = express.Router();
collectionRouter.use(express.json());

collectionRouter.post("/add", checkAdmin, async (req, res) => {
    const { address } = req.body;

    const collection = await Collection.findOne({ address });
    if (collection)
        return res.status(400).send({ message: "Already collection exist" });
    try {
        const metadata = await CollectionCtrl.getMetaData(address);

        if (metadata) {
            const name = metadata.name;
            const url = metadata.image;
            //const traitStructure = await CollectionCtrl.getTraits(address);

            const result: any = await CollectionCtrl.getHolders(address);
            if (result.traitStructure) {
                const newCol = new Collection({
                    name,
                    address,
                    url,
                    trait: result.traitStructure,
                    totalItems: result.totalItems
                })
                await newCol.save()


                res.status(200).send({ message: "Success" });
            } else {
                res.status(400).send({ message: "Error!" });
            }
        } else {
            res.status(400).send({ message: "Invaild Contract Address!" });
        }
    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }


});

collectionRouter.post("/del", checkAdmin, async (req, res) => {
    const { address } = req.body;

    try {
        await Collection.deleteOne({ address });

        fs.unlink(config.PATH + "/holders/" + address + ".json", (err) => {
            if (err) throw err;
            console.log(config.PATH + "/holders/" + address + ".json" + ' was deleted');
        });
        fs.unlink(config.PATH + "/nfts/" + address + ".json", (err) => {
            if (err) throw err;
            console.log(config.PATH + "/nfts/" + address + ".json" + ' was deleted');
        });

        res.status(200).send({ message: "Success" });

    } catch (error) {
        res.status(400).send({ message: "Error!" });
    }


});

collectionRouter.get("/search", async (req, res) => {
    const { name } = req.query;
    let collections: any = [];
    collections = await Collection.find({ $or: [{ name: { $regex: '^' + name + '', $options: 'i' } }, { address: name }] }, { _id: 1, name: 1, address: 1, url: 1 }).limit(8);
    if (collections.length == 0) {
        try {
            let address = name as string;
            const metadata = await CollectionCtrl.getMetaData(address);

            if (metadata) {
                const name = metadata.name;
                const url = metadata.image;
                //const traitStructure = await CollectionCtrl.getTraits(address);

                const result: any = await CollectionCtrl.getHolders(address);
                if (result.traitStructure) {
                    const newCol = new Collection({
                        name,
                        address,
                        url,
                        trait: result.traitStructure,
                        totalItems: result.totalItems
                    })
                    await newCol.save()
                    collections.push({
                        _id: newCol._id,
                        name,
                        address,
                        url
                    });
                } 
            } 
        } catch (error) {
            console.log('add collection error');
        }
    }
    res.status(200).send(collections);
})

collectionRouter.post("/getDetail", async (req, res) => {
    const { address } = req.body;
    const collection = await Collection.findOne({ address }, { _id: 0 });
    res.status(200).send(collection);
})


collectionRouter.get("/getByIndex", async (req, res) => {
    const result = await CollectionCtrl.getCollectionsByIndex();
    res.status(200).send(result);
})


collectionRouter.post("/getFireNfts", async (req, res) => {
    const { type } = req.body;
    const result = await Nft.aggregate([
        {
            $sort: {
                'score': -1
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
            $match: type != 0 ? {
                "collection.type": type
            } : {}
        },
        { $limit: 25 },
        {
            $project: {
                _id: 0,
                name: '$metadata.name',
                url: '$metadata.image',
                type: '$collection.type'
            }
        },
    ]);

    res.status(200).send(result);
})










