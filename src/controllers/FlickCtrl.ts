
import { config } from "../config";
import { Collection } from '../models/Collection'
import fs from "fs"

export const generateNFTs = async function (flick: any) {
    const fileString = await fs.promises.readFile(config.PATH + "/nfts/" + flick.contractAddress + ".json", "utf8");

    const nfts = JSON.parse(fileString);
    let checkedNfts: any = [];
   
    nfts.forEach((nft: any) => {
        let traitLength = 0;
        nft.traits.forEach((trait: any) => {
            const type = trait.trait_type;
            const value = trait.value;           
            if (flick.trait.indexOf(type) >= 0 && value != 'No Trait') {
                traitLength++;
            }
                
        });
        if(flick.trait.length == traitLength)
            checkedNfts.push({
                address: nft.address,
                name: nft.name,
                image: nft.image
            });

    });
    
    let generateNfts: any = [];
    let genreateNum = 5;
    while(genreateNum > 0) {
        var item = checkedNfts[Math.floor(Math.random()*checkedNfts.length)];
        generateNfts.push(item);
        genreateNum--;
    }

    return generateNfts;
}

export const getHolders = async function (flick: any) {
    const fileString = await fs.promises.readFile(config.PATH + "/holders/" + flick.contractAddress + ".json", "utf8");

    const hoders = JSON.parse(fileString);
    return hoders;
}