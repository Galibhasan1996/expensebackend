import TransactionModel from "../../model/transaction/TransactionModel.js";
import walletModel from "../../model/wallet/WalletModel.js";
import userModel from "../../model/Auth/AuthModel.js";
import { getDataUri, styleConsole } from "../../util/helper.js";
import cloudinary from 'cloudinary'
import mongoose from "mongoose";



export const createTransaction = async (req, res) => {
    try {

        const { _id } = req.user

        const { type, walletId, amount, description, category, date } = req.body

        let numericAmount = Number(amount)

        if (!mongoose.isValidObjectId(_id)) {
            return res.status(400).json({
                status: false,
                error: "Invalid user ID"
            })
        }

        if (!walletId) {
            return res.status(400).json({
                status: false,
                error: "wallet ID is required"
            })
        }

        if (!mongoose.isValidObjectId(walletId)) {
            return res.status(400).json({
                status: false,
                error: "Invalid wallet ID"
            })
        }

        if (!type) {
            return res.status(400).json({
                status: false,
                error: "Type is required"
            })
        }

        if (!amount) {
            return res.status(400).json({
                status: false,
                error: "Amount is required"
            })
        }

        if (isNaN(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({
                status: false,
                error: "Amount must be a positive number",
            });
        }

        const user = await userModel.findById(_id)

        if (!user) {
            return res.status(404).json({
                status: false,
                error: "User not found"
            })
        }

        const wallet = await walletModel.findById(walletId)

        if (!wallet) {
            return res.status(404).json({
                status: false,
                error: "you cannot make transaction to this wallet"
            })
        }

        if (!["income", "expense"].includes(type)) {
            return res.status(400).json({
                status: false,
                error: "Invalid transaction type"
            });
        }

        let uploadImage = {};

        if (req.file) {
            const file = getDataUri(req.file);

            try {
                const image = await cloudinary.v2.uploader.upload(file.content, {
                    folder: "expense",
                    transformation: [
                        { width: 500, height: 500, crop: "limit" },
                        { fetch_format: "auto", quality: "auto" }
                    ]
                });

                uploadImage = {
                    url: image.secure_url,
                    public_id: image.public_id
                };
            } catch (error) {
                // console.error("🚀 ~ Image upload failed:", error.message);
                return res.status(500).json({
                    status: false,
                    error: "Image upload failed",
                })
            }
        }

        if (wallet.totalExpense > wallet.totalIncome) {
            return res.status(400).json({
                status: false,
                error: "Expense should not be greater than totalIncome"
            })
        }
        // 🔹 Update wallet
        if (type === "income") {
            wallet.totalIncome += numericAmount
        }
        else {
            wallet.totalExpense += numericAmount
        }

        await wallet.save();

        const transaction = await TransactionModel.create({
            type: type,
            amount: numericAmount,
            walletId: walletId,
            profilepic: uploadImage,
            userId: user._id,
            description,
            category,
            date
        });


        user.transactionId.push(transaction._id)
        await user.save()

        return res.status(200).json({
            status: true,
            message: "Transaction created successfully",
            transaction,
        });

    } catch (error) {
        // styleConsole("🚀 ~ TransactionController.js:141 ~ createTransaction ~ error:", error);

        if (error.name === "CastError" && error.kind === "ObjectId") {
            return res.status(400).json({
                status: false,
                error: `Invalid ID format for ${error.path}`,
            });
        }

        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map(
                (err) => err.properties?.error
            );

            return res.status(400).json({
                status: false,
                error: messages,
            });
        }

        return res.status(500).json({
            status: false,
            error: "Internal server error. Please try again later.",
        });
    }
};


export const allTransaction = async (req, res) => {
    try {
        const transactions = await TransactionModel.find({}).sort({ createdAt: -1 });

        if (!transactions.length) {
            return res.status(404).json({
                status: false,
                error: "No transactions found",
            });
        }

        return res.status(200).json({
            status: true,
            message: "Transactions fetched successfully",
            count: transactions.length,
            transactions,
        });
    } catch (error) {
        console.error("🚀 ~ allTransaction error:", error);
        return res.status(500).json({
            status: false,
            error: "Internal server error. Please try again later.",
        });
    }
};


export const deleteTransaction = async (req, res) => {
    try {

        const { id } = req.params

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                status: false,
                error: "Invalid transaction ID"
            })
        }

        const transaction = await TransactionModel.findByIdAndDelete(id)

        if (!transaction) {
            return res.status(404).json({
                status: false,
                error: "Transaction not found"
            })
        }

        return res.status(200).json({
            status: true,
            message: "Transaction deleted successfully",
            transaction
        })

    } catch (error) {
        console.log("🚀 ~ TransactionController.js:196 ~ deleteTransaction ~ error:", error);
        return res.status(500).json({
            status: false,
            error: "Internal server error. Please try again later.",
        });
    }
};


export const updateTransaction = async (req, res) => {
    try {

        const { id } = req.params;
        const { type, amount, walletId, date, description, category } = req.body;
        const file = req.file ? getDataUri(req.file) : null;

        if (!type) {
            return res.status(400).json({
                status: false,
                error: "Transaction type is required",
            })
        }

        if (type) {
            const isValidType = ["income", "expense"].includes(type);
            if (!isValidType) {
                return res.status(400).json({
                    status: false,
                    error: "Invalid transaction type (income or expense)",
                });
            }
        }

        if (!amount) {
            return res.status(400).json({
                status: false,
                error: "Transaction amount is required",
            })
        }

        if (Number(amount) <= 0) {
            return res.status(400).json({
                status: false,
                error: "Transaction amount should be greater than 0",
            })
        }

        if (!walletId) {
            return res.status(400).json({
                status: false,
                error: "Wallet ID is required",
            })
        }

        const wallet = await walletModel.findById(walletId);

        if (!wallet) {
            return res.status(404).json({
                status: false,
                error: "Wallet not found. Transaction not updated.",
            });
        }

        const transaction = await TransactionModel.findById(id);

        if (!transaction) {
            return res.status(404).json({
                status: false,
                error: "Transaction not found.",
            });
        }

        transaction.type = type || transaction.type;
        transaction.amount = Number(amount) || transaction.amount;
        transaction.walletId = walletId || transaction.walletId;
        transaction.date = date || transaction.date;
        transaction.description = description || transaction.description;
        transaction.category = category || transaction.category;

        if (file) {
            try {
                if (transaction.profilepic?.public_id) {
                    await cloudinary.v2.uploader.destroy(transaction.profilepic.public_id);
                }

                const fileUpload = await cloudinary.v2.uploader.upload(file.content, {
                    folder: "expense",
                    transformation: [
                        { width: 500, height: 500, crop: "limit" },
                        { fetch_format: "auto", quality: "auto" }
                    ]
                });

                transaction.profilepic = {
                    url: fileUpload.secure_url,
                    public_id: fileUpload.public_id,
                };

            } catch (err) {
                console.log("🚀 ~ TransactionController.js:322 ~ updateTransaction ~ uploadError:", err)
                return res.status(500).json({
                    status: false,
                    error: "Image upload failed. Please try again.",
                });
            }
        }

        const updatedTransaction = await transaction.save();

        return res.status(200).json({
            status: true,
            message: "Transaction updated successfully.",
            transaction: updatedTransaction,
        });
    } catch (error) {
        console.log("🚀 ~ TransactionController.js:338 ~ updateTransaction ~ error:", error)

        if (error.name === "CastError" && error.kind === "ObjectId") {
            return res.status(400).json({
                status: false,
                error: `Invalid ID format for ${error.path}`,
            });
        }

        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map(
                (err) => err.properties?.message || err.message
            );
            return res.status(400).json({
                status: false,
                error: messages,
            });
        }

        return res.status(500).json({
            status: false,
            error: "Internal server error. Please try again later.",
        });
    }
};


export const currentUserAllTransaction = async (req, res) => {
    try {
        const { _id } = req.user;

        if (!mongoose.isValidObjectId(_id)) {
            return res.status(400).json({
                status: false,
                error: "Invalid user ID"
            })
        }

        // let limit = 5;
        // let page = 1;

        // if (req.query.limit) {
        //     limit = Number(req.query.limit);
        // }

        // if (req.query.page) {
        //     page = Number(req.query.page);
        // }

        // const skip = (page - 1) * limit;

        // const transactions = await TransactionModel.find({ userId: _id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean()



        const transactions = await TransactionModel.find({ userId: _id }).sort({ createdAt: -1 }).lean()

        if (!transactions || transactions.length === 0) {
            return res.status(404).json({
                status: false,
                error: "Transactions not found"
            })
        }

        return res.status(200).json({
            status: true,
            message: "Transactions fetched successfully",
            count: transactions.length,
            transactions,
        });

    } catch (error) {
        console.log("🚀 ~ TransactionController.js:396 ~ currentUserAllTransaction ~ error:", error);
        return res.status(500).json({
            status: false,
            error: "Internal server error. Please try again later.",
        })
    }
};


export const getTransactionsByDays = async (req, res) => {
    try {
        const { _id } = req.user;

        if (!mongoose.isValidObjectId(_id)) {
            return res.status(400).json({
                status: false,
                error: "Invalid user ID"
            })
        }

        const validDays = !isNaN(Number(req.query.days)) && Number(req.query.days) > 0 ? Number(req.query.days) : Number(7);

        const currentDate = new Date();

        const pastDate = new Date();
        pastDate.setDate(currentDate.getDate() - validDays)
        pastDate.setHours(0, 0, 0, 0);
        currentDate.setHours(23, 59, 59, 999);

        const transactions = await TransactionModel.aggregate([
            {
                $match: {
                    userId: _id,
                }
            },
            {
                $addFields: {
                    dateObj: { $toDate: "$date" }
                }
            },
            {
                $match: {
                    dateObj: { $gte: pastDate, $lte: currentDate }
                }
            },
            {
                $sort: { dateObj: 1 }
            }
        ]);

        if (!transactions || transactions.length === 0) {
            return res.status(404).json({
                status: false,
                error: `No transactions found in the past ${req.query.days || 7} days.`,
            });
        }

        return res.status(200).json({
            status: true,
            message: `Transactions from the past ${req.query.days || 7} days fetched successfully.`,
            count: transactions.length,
            transactions,
        });

    } catch (error) {
        console.log("🚀 ~ TransactionController.js:486 ~ getTransactionsByDays ~ error:", error)

        return res.status(500).json({
            status: false,
            error: "Internal server error. Please try again later.",
            getError: error.message,
        });
    }
};


export const getTransactionsByMonth = async (req, res) => {
    try {
        const { _id } = req.user;

        if (!mongoose.isValidObjectId(_id)) {
            return res.status(400).json({
                status: false,
                error: "Invalid user ID"
            })
        }

        const validMonths = !isNaN(Number(req.query.months)) && Number(req.query.months) > 0 ? Number(req.query.months) : 12;

        const currentDate = new Date();
        currentDate.setHours(23, 59, 59, 999);

        const pastDate = new Date(currentDate);
        pastDate.setMonth(currentDate.getMonth() - validMonths);
        pastDate.setHours(0, 0, 0, 0);

        const transactions = await TransactionModel.aggregate([
            {
                $match: {
                    userId: _id,
                }
            },
            {
                $addFields: {
                    dateObj: { $toDate: "$date" }
                }
            },
            {
                $match: {
                    dateObj: { $gte: pastDate, $lte: currentDate }
                }
            },
            {
                $sort: { dateObj: 1 }
            }
        ]);

        if (!transactions || transactions.length === 0) {
            return res.status(404).json({
                status: false,
                error: `No transactions found in the past month.`,
            });
        }

        return res.status(200).json({
            status: true,
            message: `Transactions from the past  month fetched successfully.`,
            count: transactions.length,
            transactions,
        });

    } catch (error) {
        console.log("🚀 ~ TransactionController.js:552 ~ getTransactionsByMonth ~ error:", error)

        return res.status(500).json({
            status: false,
            error: "Internal server error. Please try again later.",
            getError: error.message,
        });
    }
};




export const getTransactionsByYear = async (req, res) => {
    try {
        const { _id } = req.user;

        if (!mongoose.isValidObjectId(_id)) {
            return res.status(400).json({
                status: false,
                error: "Invalid user ID"
            })
        }

        const transactions = await TransactionModel.aggregate([
            {
                $match: { userId: _id },
            },
            {
                $group: {
                    _id: { $year: { $toDate: "$date" } },
                    totalIncome: {
                        $sum: {
                            $cond: [{ $eq: ["$type", "income"] }, "$amount", 0],
                        },
                    },
                    totalExpense: {
                        $sum: {
                            $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0],
                        },
                    },
                },
            },
            { $sort: { "_id": 1 } },
        ]);

        // Combine into a single array of bar data
        const stats = transactions.flatMap((item) => [
            {
                label: item._id.toString(),
                value: item.totalIncome,
                frontColor: "#3DDC84",
                type: "income",
                labelWidth: 25,
                spacing: 5,
            },
            {
                // label: item._id.toString(),
                value: item.totalExpense,
                frontColor: "#ff3110",
                type: "expense",
                labelWidth: 25,
                spacing: 5,
            },
        ]);


        const allTransactions = await TransactionModel.find({ userId: _id }).sort({ date: -1, });


        if (!transactions || transactions.length === 0) {
            return res.status(404).json({
                status: false,
                error: `No transactions found in the past month.`,
            });
        }

        return res.status(200).json({
            status: true,
            message: `Transactions yearly fetched successfully.`,
            count: stats.length,
            stats,
            length: allTransactions.length,
            transactions: allTransactions
        });

    } catch (error) {
        console.log(" ➡️ ~ TransactionController.js:601 ~ getTransactionsByYear ~ error:--", error);
        return res.status(500).json({
            status: false,
            error: "Internal server error. Please try again later.",
            getError: error.message,
        });
    }
};


export const getTransactionsBySearch = async (req, res) => {
    try {

        const { _id } = req.user;
        const { search } = req.query

        if (!mongoose.isValidObjectId(_id)) {
            return res.status(400).json({
                status: false,
                error: "Invalid user ID"
            })
        }

        if (!search) {
            const ress = await TransactionModel.find({ userId: _id }).sort({ createdAt: -1 }).lean()
            return res.status(200).json({
                status: true,
                message: "Transactions fetched successfully",
                count: ress.length,
                transactions: ress
            })
        }

        if (search) {
            const ress = await TransactionModel.find({
                userId: _id,
                $or: [
                    { type: { $regex: search, $options: "i" } },
                    { category: { $regex: search, $options: "i" } },
                    { description: { $regex: search, $options: "i" } },
                ]
            })
                .sort({ createdAt: -1 }).lean()

            return res.status(200).json({
                status: true,
                message: "Transactions fetched successfully",
                count: ress.length,
                transactions: ress
            })
        }

    } catch (error) {
        console.log("🚀 ~ TransactionController.js:692 ~ getTransactionsBySearch ~ error:", error);
        return res.status(500).json({
            status: false,
            error: "Internal server error. Please try again later.",
            getError: error.message,
        })
    }
};