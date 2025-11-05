import { body, check, param, validationResult } from "express-validator";
import { styleConsole } from "../helper.js";




export const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            status: false,
            errors: errors.array(),
        });
    }
    next();
};


export const registerValidation = [
    check("name", "Name is required").trim().not().isEmpty(),
    check("email", "Email is required").trim().not().isEmpty().isEmail().normalizeEmail({ gmail_remove_dots: true }).custom((value) => {
        const allowedDomains = ["gmail.com", "yahoo.com", "outlook.com"];
        const domain = value.split("@")[1];
        if (!allowedDomains.includes(domain)) {
            throw new Error("Only Gmail, Yahoo, or Outlook emails are allowed");
        }
        return true;
    }),
    check("password", "Password length should be minimum 6").not().isEmpty().isLength({ min: 6, max: 100 }),
    check("mobile", "mobile length should be 10").trim().not().isEmpty().isLength({ min: 10, max: 10 }),
    check("dateOfBirth", "format should be DD/MM/YYYY").trim().not().isEmpty().matches(/^([0-2][0-9]|3[0-1])\/(0[1-9]|1[0-2])\/\d{4}$/, "i"),
    check("address", "Address is required").trim().not().isEmpty()
]


export const loginValidation = [
    check("email", "Email is required").trim().not().isEmpty().isEmail().normalizeEmail({ gmail_remove_dots: true }).custom((value) => {
        const allowedDomains = ["gmail.com", "yahoo.com", "outlook.com"];
        const domain = value.split("@")[1];
        if (!allowedDomains.includes(domain)) {
            throw new Error("Only Gmail, Yahoo, or Outlook emails are allowed");
        }
        return true;
    }),
    check("password", "Password is required").not().isEmpty(),

]


export const refreshTokenValidation = [
    check("refreshToken", "refreshToken is required").trim().not().isEmpty(),
]


export const forgetPasswordValidation = [
    check("email", "email is required").trim().not().isEmpty().normalizeEmail({ gmail_remove_dots: true }).custom((value) => {
        const allowedDomains = ["gmail.com", "yahoo.com", "outlook.com"];
        const domain = value.split("@")[1];
        if (!allowedDomains.includes(domain)) {
            throw new Error("Only Gmail, Yahoo, or Outlook emails are allowed");
        }
        return true;
    }),
    check("oldPassword", "oldPassword is required").trim().not().isEmpty(),
    check("newPassword", "newPassword is required").trim().not().isEmpty(),
]



export const deleteUserValidation = [
    check("email", "email is required").trim().not().isEmpty().normalizeEmail({ gmail_remove_dots: true })
]


export const messageValidation = [
    check("roomId", "roomId is required").trim().notEmpty(),
    check("senderId", "senderId is required").trim().notEmpty(),
    check("recieverId", "recieverId is required").trim().notEmpty(),
    check("message", "message is required").trim().notEmpty(),

    // body("file").custom((value, { req }) => {
    //     styleConsole("🚀 ~ Validation.js:63 ~ body ~ value:", "Validation file get error", value)

    //     if (!req.file && (!req.files || req.files.length === 0)) {
    //         throw new Error("file is required");
    //     }
    //     return true;
    // })
];


export const updateProfileValidation = [
    check("name", "Name is required").trim().not().isEmpty(),
]


// type, amount, walletId


export const updateTransactionValidation = [
    param("id")
        .trim()
        .notEmpty().withMessage("Transaction ID is required.")
        .isMongoId().withMessage("Invalid transaction ID format."),

    body("type")
        .trim()
        .notEmpty().withMessage("Type is required.")
        .isIn(["income", "expense"]).withMessage("Type must be either 'income' or 'expense'."),

    body("amount")
        .trim()
        .notEmpty().withMessage("Amount is required.")
        .isNumeric().withMessage("Amount must be a number.")
        .custom((value) => value > 0).withMessage("Amount must be greater than zero."),

    body("walletId")
        .trim()
        .notEmpty().withMessage("Wallet ID is required.")
        .isMongoId().withMessage("Invalid wallet ID format."),
];








