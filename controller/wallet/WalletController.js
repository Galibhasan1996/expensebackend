import mongoose from "mongoose";
import { getDataUri } from "../../util/helper.js";
import cloudinary from "cloudinary"
import walletModel from "../../model/wallet/WalletModel.js";
import userModel from './../../model/Auth/AuthModel.js';

export const createWallet = async (req, res) => {
    try {

        const { name, amount, totalIncome, totalExpense, salary, } = req.body

        const id = req.user._id

        const file = getDataUri(req.file)

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "Invalid user ID" });
        }

        if (!name) {
            return res.status(400).json({ message: "Name is required" });
        }

        if (!file) {
            return res.status(400).json({ message: "file is required" });
        }

        let fileUpload;
        try {
            fileUpload = await cloudinary.v2.uploader.upload(file.content, {
                folder: "expense",
                transformation: [
                    { width: 500, height: 500, crop: "limit" },
                    { fetch_format: "auto", quality: "auto" }
                ]
            });
        } catch (uploadError) {
            console.error("Cloudinary upload failed:", uploadError);
            return res.status(500).json({
                status: false,
                message: "Failed to upload file. Please try again later.",
                error: uploadError.message
            });
        }

        const newWallet = new walletModel({
            name,
            userId: id,
            amount,
            totalIncome,
            totalExpense,
            salary,
            profilepic: {
                public_id: fileUpload.public_id,
                url: fileUpload.secure_url
            }
        })

        await newWallet.save()

        const user = await userModel.findById(id);
        if (!user) {
            return res.status(404).json({
                status: false,
                message: "User not found"
            });
        }

        user.walletId.push(newWallet._id)
        await user.save();

        return res.status(200).json({
            status: true,
            message: "wallet create successfully",
            newWallet
        });

    } catch (error) {
        console.log("🚀 ~ WalletController.js:79 ~ createWallet ~ error:", error);
        return res.status(500).json({
            status: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};

export const getWallet = async (req, res) => {
    try {

        const allWallets = await walletModel.find({}).sort({ createdAt: -1 });

        if (!allWallets) {
            return res.status(404).json({ message: "No wallets found" });
        }

        return res.status(200).json({
            status: true,
            message: "All wallets",
            length: allWallets.length,
            allWallets
        });

    } catch (error) {
        console.log("🚀 ~ WalletController.js:105 ~ getWallet ~ error:", error);
        return res.status(500).json({
            status: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};

export const getWalletsByUser = async (req, res) => {
    try {
        const id = req.user._id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                status: false,
                error: "Invalid user ID"
            });
        }

        const user = await walletModel.find({ userId: id })
        // const user = await walletModel.find({ userId: id }).populate("walletId");

        if (!user) {
            return res.status(404).json({
                status: false,
                error: "User not found",
            });
        }

        return res.status(200).json({
            status: true,
            message: "User wallets fetched successfully",
            length: user.length,
            wallets: user,
        });
    } catch (error) {
        console.log("🚀 ~ WalletController.js:142 ~ getWalletsByUser ~ error:", error)

        return res.status(500).json({
            status: false,
            message: "Something went wrong",
            error: error.message,
        });
    }
};

export const deleteWallets = async (req, res) => {
    try {

        const id = req.params.id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                status: false,
                error: "Invalid user ID"
            });
        }

        const wallets = await walletModel.findByIdAndDelete(id)

        if (!wallets) {
            return res.status(404).json({
                status: false,
                error: "Wallet not found"
            });
        }

        return res.status(200).json({
            status: true,
            message: "Wallet deleted successfully",
            wallets
        })

    } catch (error) {
        console.log("🚀 ~ WalletController.js:152 ~ deleteWallets ~ error:", error);
        return res.status(500).json({
            status: false,
            message: "Something went wrong",
            error: error.message
        })
    }
};

export const updateWallets = async (req, res) => {
    try {
        const { name, amount, totalIncome, totalExpense, salary } = req.body || {};
        const { id } = req.params;
        const file = getDataUri(req.file);

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                status: false,
                error: "Invalid wallet ID"
            });
        }

        if (!name) {
            return res.status(400).json({
                status: false,
                error: "Name is required"
            });
        }

        if (!file) {
            return res.status(400).json({
                status: false,
                error: "File is required"
            });
        }

        const wallet = await walletModel.findById({ _id: id });

        if (!wallet) {
            return res.status(404).json({
                status: false,
                error: "Wallet not found"
            });
        }

        // Delete old image from Cloudinary if exists
        if (wallet.profilepic?.public_id) {
            try {
                await cloudinary.v2.uploader.destroy(wallet.profilepic.public_id);
            } catch (error) {
                console.log("🚀 ~ WalletController.js:230 ~ updateWallets ~ error:", error)
                return res.status(500).json({
                    success: false,
                    message: "Error while deleting image from Cloudinary",
                    error: error.message,
                });
            }
        }

        // Upload new image
        const uploadImage = await cloudinary.v2.uploader.upload(file.content, {
            folder: "expense",
            transformation: [
                { width: 500, height: 500, crop: "limit" },
                { fetch_format: "auto", quality: "auto" }
            ]
        });

        // Prepare update data
        const updateData = {
            name,
            amount,
            totalIncome,
            totalExpense,
            salary,
            profilepic: {
                public_id: uploadImage.public_id,
                url: uploadImage.secure_url
            }
        };

        // Update wallet
        const updatedWallet = await walletModel.findByIdAndUpdate({ _id: id }, updateData, {
            new: true,
            runValidators: true,
        });

        return res.status(200).json({
            success: true,
            message: "Wallet updated successfully",
            updatedWallet
        });

    } catch (error) {
        console.log("🚀 ~ WalletController.js:274 ~ updateWallets ~ error:", error.message)
        return res.status(500).json({
            status: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};
