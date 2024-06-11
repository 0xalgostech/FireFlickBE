import crypto from "crypto"

export const generateUrl = () => {
    const randomString = generateRandomString(6); // Specify the desired length of the random string
    const timestamp = Date.now().toString();
    const hash = crypto.createHash('sha256').update(randomString + timestamp).digest('hex');
    const url = hash.substring(0, 10); // Specify the desired length of the referral code

    return url;
}

export const generateReferral = () => {
    const randomString = generateRandomString(6); // Specify the desired length of the random string
    const timestamp = Date.now().toString();
    const hash = crypto.createHash('sha256').update(randomString + timestamp).digest('hex');
    const code = hash.substring(0, 10); // Specify the desired length of the referral code

    return code;
}

const generateRandomString = (length: number) => {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let randomString = '';

    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        randomString += characters.charAt(randomIndex);
    }

    return randomString;
}

export const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));