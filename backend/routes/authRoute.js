import { signup , login , getinfo , forgotPassword , otpLogin  , otpVerify, resendOtp } from "../controller/authcontrollers.js"
import express from "express"
import protect from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/signup",signup)
router.post("/login",login)
router.get("/getinfo", protect , getinfo)
router.post("/forgot-password" , forgotPassword)
router.post("/otp-login",otpLogin)
router.post("/otp-verify",otpVerify)
router.post("/resendotp",resendOtp)

export default router
