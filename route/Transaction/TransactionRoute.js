import express from "express"
import { allTransaction, createTransaction, currentUserAllTransaction, deleteTransaction, getTransactionsByDays, getTransactionsByMonth, getTransactionsBySearch, getTransactionsByYear, updateTransaction } from "../../controller/Transaction/TransactionController.js"
import { isAuth } from "../../middleware/Auth/AuthMiddleware.js"
import { singleUpload } from "../../util/helper.js"

const router = express.Router()



// ------------------create Transaction------------------
router.post("/create", isAuth, singleUpload, createTransaction)
// --------------get all transation---------------
router.get("/get-all-transaction", allTransaction)
// --------------delete transation--------------------
router.delete("/delete-transaction/:id", deleteTransaction)
// ----------------update by id-----------------
router.put("/update-transaction/:id", singleUpload, updateTransaction)
// --------------current user transation-------------------
router.get("/get-current-user-transaction", isAuth, currentUserAllTransaction)
// ----------------get transation seven day----------------------
router.get("/get-saven-day-transaction", isAuth, getTransactionsByDays)
router.get("/get-one-month-transaction", isAuth, getTransactionsByMonth)
router.get("/get-yearly-transaction", isAuth, getTransactionsByYear)
router.get("/search-transaction", isAuth, getTransactionsBySearch)

router.put("/update-transaction/", (req, res) => {
    return res.status(400).json({
        status: false,
        error: "Transaction ID is required in the URL (e.g. /update-transaction/:id)",
    });
});


export default router
