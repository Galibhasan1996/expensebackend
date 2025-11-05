import userModel from "../../model/Auth/AuthModel.js"
import jwt from "jsonwebtoken"
import { config, styleConsole } from "../../util/helper.js"
import mongoose from "mongoose";

export const isAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                status: false,
                error: "Authorization header missing or malformed",
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, config.get("JWT_SECRET"));

        if (!mongoose.isValidObjectId(decoded._id)) {
            return res.status(404).json({
                status: false,
                error: "id is not valid",
            });
        }

        const user = await userModel.findById(decoded._id);

        if (!user) {
            return res.status(404).json({
                status: false,
                error: "User not found",
            });
        }

        req.user = user._id;
        next();

    } catch (error) {
        styleConsole("🚀 ~ AuthMiddleware.js:41 ~ isAuth ~ error:", "error", error)
        return res.status(500).json({
            status: false,
            error: "Internal server error -- " + error.message,
        });
    }
};



export const checkIdParam = (req, res, next) => {
    if (!req.params.id) {
        return res.status(400).json({
            status: false,
            error: "Transaction ID is required in the URL."
        });
    }
    next();
};