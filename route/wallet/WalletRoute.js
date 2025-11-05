import express from "express"
import { createWallet, deleteWallets, getWallet, getWalletsByUser, updateWallets } from "../../controller/wallet/WalletController.js"
import { isAuth } from "../../middleware/Auth/AuthMiddleware.js"
import { singleUpload } from "../../util/helper.js"



const router = express.Router()

// -----------------create wallets------------------
router.post("/create", isAuth, singleUpload, createWallet)
// -----------------get all wallets ------------------------
router.get("/get-all-wallets", getWallet)
// ------------get wallet by user ---------------------
router.get("/get-wallet-by-user", isAuth, getWalletsByUser)
// ----------delete wallets ----------------------
router.delete("/delete-wallets/:id", deleteWallets)
// ---------------update wallets---------------
router.put("/update-wallets/:id", isAuth, singleUpload, updateWallets)




export default router
