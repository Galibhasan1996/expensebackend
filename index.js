import express from 'express'
import morgan from 'morgan'
import cors from 'cors'
import bodyParser from 'body-parser'
import helmet from 'helmet'
import dotenv from 'dotenv'
import retelimit from 'express-rate-limit'
import { config, currentIPAddress, currentTime, styleConsole } from './util/helper.js'
import cloudinary from 'cloudinary'
import chalk from 'chalk'
import { Server } from 'socket.io'
import { connectDB } from './db.js'
import { SocketServer } from './util/socket/socketHandle/SocketHandle.js'
import auth from "../backend/route/Auth/AuthRoute.js"
import wallet from "../backend/route/wallet/WalletRoute.js"
import transaction from "../backend/route/Transaction/TransactionRoute.js"
dotenv.config({ debug: false, quiet: true })



connectDB()

// cloudinary config

cloudinary.config({
    cloud_name: config.get("cloud_name"),
    api_key: config.get("api_key"),
    api_secret: config.get("api_secret"),
    secure: true
});

const App = express()



App.use(express.json())
App.use(express.urlencoded({ extended: true }))
App.use(morgan('dev'))
App.use(cors({ origin: "*", allowedHeaders: "*", credentials: true, methods: ["GET", "POST", "PUT", "DELETE"] }))
App.use(bodyParser.json())
App.use(helmet())
App.use(retelimit({
    windowMs: 15 * 60 * 1000,
    max: 100
}))



App.use("/api/v1/auth", auth)
App.use("/api/v1/wallet", wallet)
App.use("/api/v1/transaction", transaction)


App.get("/", (req, res) => {
    res.json({ message: "Welcome to the fakebook API" })
})



let server



server = App.listen(config.get("PORT"), () => {
    console.log(`Server run ( ${chalk.bold.red(currentIPAddress())}:${chalk.bold.red(config.get("PORT"))} ${chalk.bold.red(currentTime)} )`);
})


const io = new Server(server, {
    pingTimeout: 60000,
    cors: {
        origin: "*",
    }
})


io.on("connection", (socket) => {
    console.log("🚀 ~ index.js:76 ~ io.on ~ socket__Id:", socket.id)

    SocketServer(socket, io)
})
