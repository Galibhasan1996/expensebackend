import express from "express"
import {
    addPostController,
    allUserController, deleteUserController, forgetPasswordController, logInController, otherUserController, refreshController, registerController, searchUserController,
    updateProfilePicController, userDetailController
} from "../../controller/AuthController/AuthController.js"
import { deleteUserValidation, forgetPasswordValidation, loginValidation, refreshTokenValidation, registerValidation, updateProfileValidation } from "../../util/validation/Validation.js"
import { isAuth } from "../../middleware/Auth/AuthMiddleware.js"
import { singleUpload } from "../../util/helper.js"


const router = express.Router()

// -----------------register------------------
router.post("/register", registerValidation, registerController)
// ----------------login-----------------
router.post("/login", loginValidation, logInController)
// ---------------------refresh token-----------------
router.post("/refreshToken", refreshTokenValidation, refreshController)
// ------------------forget password----------------
router.post("/forgetPassword", forgetPasswordValidation, forgetPasswordController)
// ---------------delete user---------------------
router.delete("/deleteuser", deleteUserValidation, deleteUserController)
// -------------all user-----------------
router.get("/alluser", allUserController)
// -------------user detail--------------------
router.get("/userdetail", isAuth, userDetailController)
// ---------------update profile pic---------------------
router.put("/updateprofilepic", isAuth, singleUpload, updateProfilePicController)
// -------------------add post--------------------------
router.post("/addpost", isAuth, singleUpload, addPostController)
// ------------search user route----------------------
router.get("/search", isAuth, searchUserController)
// ---------other user ------------------
router.post("/otheruser", otherUserController)

export default router
