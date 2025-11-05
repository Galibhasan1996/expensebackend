import { validationResult } from "express-validator"
import userModel from "../../model/Auth/AuthModel.js"
import bcrypt from "bcrypt"
import jwt from 'jsonwebtoken'
import { config, styleConsole } from "../../util/helper.js"
import mongoose from "mongoose"
import cloudinary from "cloudinary"
import { getDataUri } from "../../util/helper.js"
// ----------------register----------------------
export const registerController = async (req, res) => {
    try {
        // ----------------validation---------------------
        const errors = validationResult(req)
        if (!errors.isEmpty()) {
            const list = errors.array().map((item) => item.path);

            return res.status(400).json({
                status: false,
                list,
                errors: errors.array(),
            })
        }

        const { name, email, password, mobile, dateOfBirth, address } = req.body

        const user = await userModel.findOne({ email })

        if (user) {
            return res.status(400).json({
                status: false,
                error: "User already exist"
            })
        }

        const newUser = await userModel.create({
            name,
            email,
            password,
            mobile,
            dateOfBirth,
            address
        })

        const token = await newUser.generateToken()
        const refreshToken = await newUser.generateRefreshToken()


        const deletePassword = newUser.toObject()
        delete deletePassword.password


        return res.status(200).json({
            status: true,
            message: "User created successfully",
            token,
            refreshToken,
            user: deletePassword
        })

    } catch (error) {
        styleConsole("🚀 ~ AuthController.js:61 ~ registerController ~ error:", "registerController", error)
        return res.status(500).json({
            status: false,
            error: `Internal server error ------- ${error}`
        })
    }
}

// ----------------login--------------------------

export const logInController = async (req, res) => {
    try {
        const errors = validationResult(req)
        if (!errors.isEmpty()) {
            return res.status(400).json({
                status: false,
                errors: errors.array(),
            })
        }

        const { email, password } = req.body

        const user = await userModel.findOne({ email })

        if (!user) {
            return res.status(400).json({
                status: false,
                error: "User not found"
            })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.status(400).json({
                status: false,
                error: "Invalid credentials"
            })
        }

        const token = await user.generateToken()
        const refreshToken = await user.generateRefreshToken()

        const deletePassword = user.toObject()
        delete deletePassword.password

        return res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            sameSite: "none",
        }).status(200).json({
            status: true,
            message: "User login successfully",
            token,
            refreshToken,
            user: deletePassword
        })

    } catch (error) {
        styleConsole("🚀 ~ AuthController.js:121 ~ logInController ~ error:", "logInController", error)
        return res.status(500).json({
            status: false,
            error: `Internal server error ------- ${error}`
        })

    }
}

export const refreshController = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                status: false,
                errors: errors.array(),
            });
        }

        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({
                status: false,
                error: "Refresh token is required"
            });
        }
        let payload;

        try {
            payload = jwt.verify(refreshToken, config.get("JWT_SECRET"));
        } catch (err) {
            return res.status(401).json({
                status: false,
                error: "Invalid or expired refresh token"
            });
        }

        const user = await userModel.findById(payload._id);

        if (!user) {
            return res.status(404).json({
                status: false,
                error: "User not found"
            });
        }

        const token = await user.generateToken();
        const newRefreshToken = await user.generateRefreshToken();

        return res.status(200).json({
            status: true,
            message: "Token refreshed successfully",
            token,
            refreshToken: newRefreshToken
        });

    } catch (error) {
        styleConsole("🚀 ~ AuthController.js:179 ~ refreshController ~ error:", "refreshController", error)
        return res.status(500).json({
            status: false,
            error: "Internal server error"
        });
    }
};
// -------------forgot password------------------

export const forgetPasswordController = async (req, res) => {
    try {


        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                status: false,
                errors: errors.array(),
            });
        }

        const { email, oldPassword, newPassword } = req.body

        const user = await userModel.findOne({ email })

        if (!user) {
            return res.status(400).json({
                status: false,
                error: "User not found"
            })
        }

        const isMatch = await bcrypt.compare(oldPassword, user.password)

        if (!isMatch) {
            return res.status(400).json({
                status: false,
                error: "Invalid credentials"
            })
        }

        if (oldPassword === newPassword) {
            return res.status(400).json({
                status: false,
                error: "New password must be different from old password"
            })
        }

        user.password = newPassword
        await user.save()

        return res.status(200).json({
            status: true,
            message: "User password changed successfully",
            user
        })

    } catch (error) {
        styleConsole("🚀 ~ AuthController.js:237 ~ forgetPasswordController ~ error:", "forgetPasswordController", error)
        return res.status(500).json({
            status: false,
            error: "Internal server error -- " + error
        })

    }
}

// -------------delete user controller---------------------

export const deleteUserController = async (req, res) => {
    try {

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                status: false,
                errors: errors.array(),
            });
        }

        const { email } = req.body

        if (!email) {
            return res.status(400).json({
                status: false,
                error: "Email is required"
            })
        }

        const user = await userModel.findOneAndDelete({ email: email.trim().toLowerCase() });

        if (!user) {
            return res.status(400).json({
                status: false,
                error: "User not found"
            })
        }

        return res.status(200).json({
            status: true,
            message: "User deleted successfully",
            user
        })

    } catch (error) {
        styleConsole("🚀 ~ AuthController.js:284 ~ deleteUserController ~ error:", "deleteUserController", error)
        return res.status(500).json({
            status: false,
            error: "Internal server error -- " + error
        })
    }
}

// -----------------all user controller-------------------
export const allUserController = async (req, res) => {
    try {

        const user = await userModel.find({}, '-password')

        if (!user || user.length === 0) {
            return res.status(404).json({
                status: false,
                error: "No users found"
            })
        }

        return res.status(200).json({
            status: true,
            message: "All users fetched successfully",
            length: user.length,
            user
        })


    } catch (error) {
        styleConsole("🚀 ~ AuthController.js:314 ~ allUserController ~ error:", "allUserController", error)

        return res.status(500).json({
            status: false,
            error: "Internal server error -- " + error
        })

    }
}

// ----------------user detail controller-------------------

export const userDetailController = async (req, res) => {
    try {

        const userId = req.user._id;

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                status: false,
                error: "User ID is required"
            });
        }

        const user = await userModel.findById(userId, '-password');

        if (!user) {
            return res.status(404).json({
                status: false,
                error: "User not found"
            });
        }

        return res.status(200).json({
            status: true,
            message: "User details fetched successfully",
            user
        });


    } catch (error) {
        styleConsole("🚀 ~ AuthController.js:369 ~ userDetailController ~ error:", "userDetailController", error)
        return res.status(500).json({
            status: false,
            error: "Internal server error -- " + error
        })
    }
}

export const updateProfilePicController = async (req, res) => {
    try {

        const userId = req.user._id;
        const { name } = req.body || {}

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                status: false,
                error: "User ID is required"
            });
        }

        if (!name || name.trim() === "") {
            return res.status(400).json({
                status: false,
                error: "Name is required"
            });
        }

        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                status: false,
                error: "User not found"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                status: false,
                error: "no image file selected"
            });
        }

        const file = getDataUri(req.file)

        if (user?.profilepic?.public_id) {
            try {
                await cloudinary.v2.uploader.destroy(user?.profilepic?.public_id);
            } catch (error) {
                styleConsole("🚀 ~ AuthController.js:404 ~ updateProfilePicController ~ error:", "updateProfilePicController", error)
            }
        }

        const fileUpload = await cloudinary.v2.uploader.upload(file?.content, {
            folder: "expense",
            transformation: [
                { width: 500, height: 500, crop: "limit", },
                { fetch_format: "auto", quality: "auto" },
                // { width: 500, height: 500, crop: "fill", gravity: "face" },
            ]
        })

        user.profilepic = {
            public_id: fileUpload.public_id,
            url: fileUpload.secure_url
        }

        user.name = name

        await user.save();

        return res.status(200).json({
            status: true,
            message: "Profile picture updated successfully",
            user
        });

    } catch (error) {
        styleConsole("🚀 ~ AuthController.js:433 ~ updateProfilePicController ~ error:", "updateProfilePicController", error)
        return res.status(500).json({
            status: false,
            error: "Internal server error -- " + error
        })
    }
}


// ------------------------add post----------------------
export const addPostController = async (req, res) => {
    try {
        const userid = req.user._id

        if (!mongoose.isValidObjectId(userid)) {
            return res.status(400).json({
                status: false,
                error: "User ID is required"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                status: false,
                error: "No image file selected"
            });
        }

        const user = await userModel.findById(userid)

        if (!user) {
            return res.status(404).json({
                status: false,
                error: "User not found"
            });
        }

        const file = getDataUri(req.file)

        const fileUpload = await cloudinary.v2.uploader.upload(file?.content, {
            folder: "expense",
            transformation: [
                { width: 500, height: 500, crop: "limit", },
                { fetch_format: "auto", quality: "auto" },
                // { width: 500, height: 500, crop: "fill", gravity: "face" },
            ]
        })

        user.post.push({
            public_id: fileUpload.public_id,
            url: fileUpload.secure_url,
        });

        await user.save();

        return res.status(200).json({
            status: true,
            message: "Post added successfully",
            user
        });

    } catch (error) {
        styleConsole("🚀 ~ AuthController.js:541 ~ addPostController ~ error:", "addPostController", error)
        return res.status(500).json({
            status: false,
            error: "Internal server error -- " + error
        })

    }
}
// -------------------search controller----------------------
export const searchUserController = async (req, res) => {
    try {
        let searchQuery = req.query.search
        const userId = req.user._id;

        if (!searchQuery) {
            return res.status(400).json({
                status: false,
                error: "Search query is required"
            });
        }

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                status: false,
                error: "User ID is required"
            });
        }

        searchQuery = searchQuery.trim().toLowerCase();

        const users = await userModel.find({ name: { $regex: searchQuery, $options: "i" }, _id: { $ne: userId } }, "-password");

        if (!users || users.length === 0) {
            return res.status(404).json({
                status: false,
                error: "No users found"
            });
        }

        return res.status(200).json({
            status: true,
            message: "Search results fetched successfully",
            length: users.length,
            users
        })

    } catch (error) {
        styleConsole("🚀 ~ AuthController.js:588 ~ searchUserController ~ error:", "searchUserController", error)
        return res.status(500).json({
            status: false,
            error: "Internal server error -- " + error
        })
    }
}


// ----------other user detail----------------
export const otherUserController = async (req, res) => {
    try {
        const { email } = req.body

        if (!email) {
            return res.status(400).json({
                status: false,
                error: "Email is required"
            });
        }

        const user = await userModel.findOne({ email })

        if (!user) {
            return res.status(404).json({
                status: false,
                error: "User not found"
            });
        }

        return res.status(200).json({
            status: true,
            message: "User details fetched successfully",
            user
        })

    } catch (error) {
        styleConsole("🚀 ~ AuthController.js:625 ~ otherUserController ~ error:", "otherUserController", error)
        return res.status(500).json({
            status: false,
            error: "Internal server error -- " + error
        })
    }
}

