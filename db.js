import mongoose from "mongoose";
import chalk from "chalk";
import { config, currentIPAddress, currentTime, styleConsole } from "./util/helper.js";

export const connectDB = async () => {
    try {
        mongoose.connect(config.get("MONGO_URI"),)
            .then(() => {
                console.log(`DB Connected ( ${chalk.bold.red(currentIPAddress())}:${chalk.bold.red(config.get("PORT"))} ${chalk.bold.red(currentTime)} )`);
            })
            .catch((error) => {
                styleConsole("🚀 ~ file: db.js:16 ~ connectDB ~ error:", "error", error.message)
            })
    } catch (error) {
        styleConsole("🚀 ~ file: db.js:19 ~ connectDB ~ error:", "error", error.message)
    }
}




