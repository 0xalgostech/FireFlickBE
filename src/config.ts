import "dotenv/config";

export const config = {
  PORT: process.env.PORT || 3020,
  NODE_ENV: process.env.NODE_ENV,
  COOKIE_SECRET: process.env.COOKIE_SECRET,
  API_KEY: process.env.API_KEY,
  DEPOSIT_WALLET: process.env.DEPOSIT_WALLET,
  TOKEN_ADDRESS: process.env.TOKEN_ADDRESS,
  TOKEN_AMOUNT: process.env.TOKEN_AMOUNT as string,
  PATH: 'src/data'
};
