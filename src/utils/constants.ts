import { Connection, Keypair, clusterApiUrl } from "@solana/web3.js";

export const MAX_SWIP = 10;
export const FIRE_NFT_COUNT = 3;

export const solConnection = new Connection(
    process.env.RPC_URL || clusterApiUrl("devnet")
);
