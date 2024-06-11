
import { config } from "../config";
import { Collection } from '../models/Collection'
import { Nft } from '../models/Nft'
import fs from "fs"

export const getHolders = async function (address: string) {
    try {
        let traitStructure: any = {};
        let totalItems = 0;
        const url = "https://mainnet.helius-rpc.com/?api-key=" + config.API_KEY;

        let page = 1;
        let ownerList: any = [];
        let traitList: any = [];

        while (page) {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    jsonrpc: "2.0",
                    id: "my-id",
                    method: "getAssetsByGroup",
                    params: {
                        groupKey: "collection",
                        groupValue: address,
                        page: page,
                        limit: 1000,
                    },
                }),
            });
            const res: any = await response.json();

            let owners: any = [];

            res.result.items.forEach((item: any) => {
                totalItems++;
                if (owners.indexOf(item.ownership.owner) == -1)
                    owners.push(item.ownership.owner);
            });

            let traits: any = [];

            res.result.items.forEach((item: any, index: number) => {
                const attributes = item.content.metadata.attributes;
                let traitKeyArray: any = [];
                if (Array.isArray(attributes)) {
                    attributes.forEach((attr: any) => {
                        if (typeof attr.value == "string") {
                            const traitKey = attr.trait_type + ":" + attr.value;
                            traitKeyArray.push(traitKey);
    
                            if (typeof traitStructure[attr.trait_type] == 'undefined') {
                                traitStructure[attr.trait_type] = [];
                            }
    
                            if (traitStructure[attr.trait_type].indexOf(attr.value) == -1) {
                                traitStructure[attr.trait_type].push(attr.value);
                            }
                        }
                    });
                }    
                
                traits.push({
                    id: index,
                    address: item.id,
                    name: item.content.metadata.name,
                    image: item.content.links.image,
                    traits: traitKeyArray
                });
            });


            ownerList.push(...owners);
            traitList.push(...traits);
            if (res.result.total !== 1000) {
                page = 0;
            } else {
                page++;
            }
        }

        fs.writeFile(config.PATH + "/holders/" + address + ".json", JSON.stringify(ownerList, null, 2), (err) => {
            if (err) throw err;
            console.log("Holders written to file");
        });
        fs.writeFile(config.PATH + "/nfts/" + address + ".json", JSON.stringify(traitList, null, 2), (err) => {
            if (err) throw err;
            console.log("Nfts written to file");
        });

        return { traitStructure, totalItems };

    } catch (_error) {
        console.log('Get holders error')
    }

}

export const getTraits = async function (address: string) {
    try {
        const url = "https://mainnet.helius-rpc.com/?api-key=" + config.API_KEY;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                jsonrpc: '2.0',
                id: 'my-id',
                method: 'getAssetsByGroup',
                params: {
                    groupKey: 'collection',
                    groupValue: address,
                    page: 1, // Starts at 1
                    limit: 1,
                },
            }),
        });
        const data: any = await response.json();

        if (data.result.items.length > 0) {
            const attributes = data.result.items[0].content.metadata.attributes;
            //const triats = attributes.map((item: any) => (item.trait_type));
            const triats: any = [];
            attributes.forEach((item: any) => {
                if (typeof item.value == "string") {
                    triats[item.trait_type] = [];
                }

            });

            return triats;
        } else {
            return null;
        }


    } catch (_error) {
        return null;
    }

}

export const getMetaData = async function (address: string) {
    try {
        const url = "https://api.helius.xyz/v0/token-metadata?api-key=" + config.API_KEY;
        const nftAddresses = [
            address,
        ]; // Monkes

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                mintAccounts: nftAddresses,
                includeOffChain: true,
                disableCache: false,
            }),
        });

        const data: any = await response.json();


        if (data.length > 0) {
            const metadata = data[0].offChainMetadata.metadata;
            return metadata;

        } else {
            return null;
        }


    } catch (_error) {
        return null;
    }
}


export const getCollectionsByIndex = async () => {
    const result = await Nft.aggregate([
        {
            $group: {
                _id : "$contractAddress",
                sum: { $sum: "$score" }
            }
        },
        {
            $sort: {
                'sum': -1
            }
        },
        { $limit: 8 },
        {
            $lookup: {
                from: 'collections', // The name of the Sport model collection
                localField: '_id',
                foreignField: 'address',
                as: 'collection'
            }
        },
        {
            $unwind: '$collection'
        },
        {
            $project: {      
                _id: 0,       
                name: '$collection.name',
                url: '$collection.url',
                address: '$collection.address'
            }
        },

    ]);
    return result;
}

export const updateCollectionIndex = async () => {
    //console.log('updateCollectionIndex....');
    const result = await getCollectionsByIndex();
    const collectionCount = result.length;

    // Calculate the number of collections in each category
    let fireCount = Math.round(collectionCount * 0.05);
    let hotCount = Math.round(collectionCount * 0.20);
    let freshCount = Math.round(collectionCount * 0.50);
    let coldCount = Math.round(collectionCount * 0.20);
    let iceCount = Math.round(collectionCount * 0.05);

    // Ensure the total count matches the collection count by adjusting the fresh count
    const totalAssigned = fireCount + hotCount + freshCount + coldCount + iceCount;
    if (totalAssigned !== collectionCount) {
        freshCount += collectionCount - totalAssigned;
    }
    // Slice the result array into segments for each category
    const fireCollections = result.slice(0, fireCount);
    const hotCollections = result.slice(fireCount, fireCount + hotCount);
    const freshCollections = result.slice(fireCount + hotCount, fireCount + hotCount + freshCount);
    const coldCollections = result.slice(fireCount + hotCount + freshCount, fireCount + hotCount + freshCount + coldCount);
    const iceCollections = result.slice(fireCount + hotCount + freshCount + coldCount);

    // Function to update the type field
    const updateType = async (collections: any, type: number) => {
        const updatePromises = collections.map(async (collection: any) => {
            await Collection.updateOne(
                { address: collection.address },
                { $set: { type } }
            );
        });
        await Promise.all(updatePromises);
    };

    // Update the type field for each category
    await updateType(fireCollections, 1);
    await updateType(hotCollections, 2);
    await updateType(freshCollections, 3);
    await updateType(coldCollections, 4);
    await updateType(iceCollections, 5);
};
