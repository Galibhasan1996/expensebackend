import mongoose from "mongoose";

const walletschema = new mongoose.Schema({

    name: {
        type: String,
        required: [true, "name is required"],
        set: (value) => {
            return value.trim().toLowerCase()
        }
    },

    amount: {
        type: Number,
        default: 0,
    },
    totalIncome: {
        type: Number,
        default: 0
    },
    totalExpense: {
        type: Number,
        default: 0,
        validate: {
            validator: function (v) {
                return v <= this.totalIncome
            },
            error: "Expense should not be greater than totalIncome"
        }
    },
    category: {
        type: String,
        default: ""
    },
    description: {
        type: String,
        default: ""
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
    }

}, { timestamps: true })


const walletModel = mongoose.model("Wallet", walletschema)


export default walletModel
