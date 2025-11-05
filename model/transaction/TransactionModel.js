import mongoose from "mongoose";

const transactionschema = new mongoose.Schema({

    type: {
        type: String,
        required: [true, "type is required"],
        validate: {
            validator: (value) => {
                return ["income", "expense"].includes(value)
            },
            error: "type should be income or expense"
        }
    },
    amount: {
        type: Number,
        default: 0,
    },

    walletId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Wallet",
        required: true
    },

    profilepic: {
        public_id: {
            type: String,
            default: ""
        },
        url: {
            type: String,
            default: ""
        },
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    category: {
        type: String,
        default: ""
    },
    description: {
        type: String,
        default: ""
    },
    date: {
        type: String,
        default: "",
        validate: {
            validator: (value) => {
                const regex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/;
                return regex.test(value);
            },
            message: 'Date should be in YYYY-MM-DD or ISO 8601 format (e.g., 2025-10-17T11:43:18.214Z)'
        }

    }

}, { timestamps: true })


const TransactionModel = mongoose.model("Transaction", transactionschema)


export default TransactionModel
