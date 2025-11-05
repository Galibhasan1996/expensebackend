import dotenv from "dotenv";
dotenv.config();
import os from "node:os";
import datauri from "datauri/parser.js";
import path from "path";
import multer from "multer";
import { stringify } from 'flatted';


const _config = {
    PORT: process.env.PORT || 5000,
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    NODE_ENV: process.env.NODE_ENV,
    NodeEmail_Email: process.env.NodeEmail_Email,
    nodeEmailPassword: process.env.nodeEmailPassword,
    api_key: process.env.api_key,
    api_secret: process.env.api_secret,
    cloud_name: process.env.cloud_name,
    giphyKey: process.env.giphyKey,
    OTP: process.env.OTP,

}


export const config = {
    get(key) {
        const value = _config[key]
        if (!value) {
            console.log(`${key} not found in config file`)
        }
        return value
    }

}


export const currentIPAddress = () => {
    // Get network interfaces
    const networkInterfaces = os.networkInterfaces();

    // Filter for IPv4 addresses
    const addresses = [];
    Object.values(networkInterfaces).forEach((interfaces) => {
        interfaces.forEach((iface) => {
            if (iface.family === 'IPv4' && !iface.internal) {
                addresses.push(iface.address);
            }
        });
    });

    // Extract the last number from each IPv4 address
    // const lastNumbers = addresses.map((address) => {
    //     const parts = address.split('.');
    //     return parts[parts.length - 1];
    // });

    return addresses[0]
};

export const styleConsole = (message, ...data) => {
    const now = new Date().toLocaleTimeString();

    const formattedData = typeof data === 'object'
        ? JSON.stringify(data, null, 4)
        : data;

    console.log(
        `\x1b[33m--- ${message} \x1b[31m\n--- ${now} ---\x1b[0m\n` +
        `\x1b[1m\x1b[31m<---------------------------------------------------\x1b[0m\n${formattedData}\n\x1b[1m\x1b[31m--------------------------------------------------->\x1b[0m`
    );
};

export const currentTime = new Date().toLocaleTimeString()



export function parseBoolean(value) {
    const trimmed = value ? value.trim().toLowerCase() : null;
    if (trimmed === "true" || trimmed === "True") return true;
    if (trimmed === "false" || trimmed === "False") return false;
    return trimmed;
}


export const getDataUri = (file) => {

    try {
        const parser = new datauri();
        const extname = path.extname(file.originalname).substring(1).toLowerCase();
        return parser.format(extname, file.buffer)

    } catch (error) {
        styleConsole("🚀 ~ helper.js:81 ~ getDataUri ~ error:", "getDataUri", error)
    }
}

export const singleUpload = multer({ storage: multer.memoryStorage() }).single("file");