import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { config } from "../../util/helper.js";
import bcrypt from 'bcrypt';
const userschema = new mongoose.Schema({

    name: {
        type: String,
        required: [true, "name is required"],
        set: (value) => {
            return value.trim().toLowerCase()
        }
    },
    email: {
        type: String,
        unique: true,
        required: [true, "email is required"],
        set: (value) => {
            return value.trim().toLowerCase()
        }
    },
    password: {
        type: String,
        trim: true,
        required: [true, "password is required"]
    },
    mobile: {
        type: String,
        trim: true,
        required: [true, "mobile is required || length should be 10"],
        minlength: 10,
        maxlength: 10
    },
    dateOfBirth: {
        type: String,
        trim: true,
        required: [true, "dateOfBirth is required"]
    },
    address: {
        type: String,
        required: [true, "address is required"],
        set: (value) => {
            return value.trim().toLowerCase()
        }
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

    walletId: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Wallet"
        }
    ],
    transactionId: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Transaction"
        }
    ]


}, { timestamps: true })

userschema.pre("save", async function (next) {
    if (!this.isModified("password")) {
        return next()
    }
    this.password = await bcrypt.hash(this.password, 12)
})

userschema.methods.generateToken = function () {
    return jwt.sign({ _id: this._id, name: this.name, email: this.email }, config.get("JWT_SECRET"), { expiresIn: "7d" })
}

userschema.methods.generateRefreshToken = function () {
    return jwt.sign({ _id: this._id, name: this.name, email: this.email }, config.get("JWT_SECRET"), { expiresIn: "10d" })
}


const userModel = mongoose.model("User", userschema)


export default userModel
