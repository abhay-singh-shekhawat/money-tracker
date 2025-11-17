import {User} from "../models/user.js"
import jwt from "jsonwebtoken"
import {asyncHandeler} from "../utils/asynchandeler.js"
import { api_error } from "../utils/errorhandler.js"
import bcrypt from "bcryptjs"
import { sendOtp } from "../utils/sendOtp.js";
import { generateOtp } from "../utils/generateOtp.js"

const generateAccessTokensandRefreshTokens = async(_id)=>{
    try {
        const user = await User.findById(_id);
    
        if(!user){
            throw new api_error(400,"user not found")
        }
    
        const AccessToken = user.generateAccessTokens()
        const RefreshToken = user.generateRefreshTokens()
        
        user.refreshToken  = RefreshToken;
        await user.save({validateBeforeSave : false})
    
        return{AccessToken,RefreshToken}
    } catch (error) {
        throw new api_error(500, "Token generation failed");
    }
}

const signup = asyncHandeler(async(req,res)=>{
    const {fullName , password , email} = req.body;
    if(!fullName || !password || !email){
        throw new api_error(404,"plz fill the full details 1st")
    }
    const alreadyExist = await User.findOne({email});
    if(alreadyExist){
        if(alreadyExist?.isVarrified){
            throw new api_error(404,"user with same email already exist")
        }

        const OTP = await sendOtp(email); 
        const hashedOtp = await bcrypt.hash(OTP, 12);

        const expiry = new Date(Date.now() + 2 * 60 * 1000);

        const hashedPassword = await bcrypt.hash(password, 10);
        alreadyExist.fullName = fullName;
        alreadyExist.email = email;
        alreadyExist.password = hashedPassword;
        alreadyExist.Otp = hashedOtp;
        alreadyExist.otpExpires = expiry

        await alreadyExist.save({ validateModifiedOnly: true });
        const Response = await User.findById(alreadyExist._id).select('-password');

        return res.status(200)
        .json({
        message : "user regisrted successfully",
        Response
        })
    }
    else{
        const OTP = await sendOtp(email); 
        const hashedOtp = await bcrypt.hash(OTP, 12);

        const expiry = new Date(Date.now() + 2 * 60 * 1000);

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            fullName,
            email,
            password : hashedPassword,
            Otp : hashedOtp,
            otpExpires : expiry
        })


        const userResponse = await User.findById(user._id).select('-password');

        return res.status(200)
        .json({
            message : "user regisrted successfully",
            userResponse
        })
    }
})

const login = asyncHandeler(async(req,res)=>{
    const {email , password} = req.body;
    if(!email || !password){
        throw new api_error(400,"plz enter email and password both")
    }

    const user = await User.findOne({email})
    if(!user){
        throw api_error(401,"user not found")
    } 
    user.isVarrified = true;

    const correctpass = await user.isPasswordCorrect(password);

    if(!correctpass){
        throw  new api_error(400,"password is incorrect")
    }
    const {AccessToken , RefreshToken} = await generateAccessTokensandRefreshTokens(user._id)

    const safeuser = await User.findById(user._id).select("-password")
    
    const option = {
        httpOnly : true,
        secure : true
    }
    res.status(200)
    .cookie("RefreshToken",RefreshToken,option)
    .json({
        message : "user logged in successfully",
        user : safeuser,
        AccessToken
    })
})

const getinfo = asyncHandeler(async(req,res)=>{
    const user = await User.findById(req.user._id).select("-password")

    if(!user){
        throw new api_error(401,"user not found")
    }
    res.status(200)
    .json({
        message : "user info fetched successfully",
        user
    })
})


const otpVerify = asyncHandeler(async (req, res) => {
    const { Otp, email } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
        throw new api_error(404, "User not found");
    }

    if (!user.Otp || !user.otpExpires) {
        throw new api_error(400, "No OTP found. Please request a new one.");
    }

    if (new Date() > user.otpExpires) {
        user.Otp = undefined;
        user.otpExpires = undefined;
        await user.save();
        throw new api_error(400, "OTP has expired");
    }

    const isMatch = await bcrypt.compare(Otp, user.Otp);

    if (isMatch && user.otpExpires && new Date() <= user.otpExpires) {
        user.Otp = undefined;
        user.otpExpires = undefined;
        user.isVarrified = true; 

        const {AccessToken , refreshToken} = await generateAccessTokensandRefreshTokens(user._id)

        await user.save({ validateModifiedOnly: true });

        return res.status(200).json({
            success: true,
            message: "Verification successful",
            AccessToken
        });
    }

    if (!isMatch) {
        throw new api_error(401, "Invalid OTP");
    } else {
        throw new api_error(401, "OTP has expired");
    }
});

const resendOtp = asyncHandeler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
        throw new api_error(400, "Email is required");
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
        throw new api_error(404, "No user found with this email");
    }

    if (user.otpExpires && new Date() < user.otpExpires) {
        const remainingTime = Math.ceil((user.otpExpires - new Date()) / 1000);
        throw new api_error(429, `Please wait ${remainingTime} seconds before requesting a new OTP`);
    }

    const OTP = await sendOtp(email); 
    const hashedOtp = await bcrypt.hash(OTP, 12);

    const expiry = new Date(Date.now() + 1 * 60 * 1000);

    user.Otp = hashedOtp;
    user.otpExpires = expiry;

    await user.save({ validateModifiedOnly: true });

    res.status(200).json({
        success: true,
        message: "OTP sent successfully",
    });
});

const forgotPassword = asyncHandeler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
        throw new api_error(400, "Email is required");
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
        throw new api_error(404, "No user found with this email");
    }

    if (!user.isVarrified) {
        throw new api_error(403, "Please verify your email first");
    }

    const OTP = await sendOtp(email);
    const hashedOtp = await bcrypt.hash(OTP, 12);
    const expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 min

    user.Otp = hashedOtp;
    user.otpExpires = expiry;
    await user.save({ validateModifiedOnly: true });

    res.status(200).json({
        success: true,
        message: "Login OTP sent to your email",
    });
});

const otpLogin = asyncHandeler(async (req, res) => {
    const { email, Otp } = req.body;

    if (!email || !Otp) {
        throw new api_error(400, "Email and OTP are required");
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
        throw new api_error(404, "User not found");
    }

    if (!user.isVarrified) {
        throw new api_error(403, "Account not verified");
    }
    if (!user.Otp || !user.otpExpires) {
        throw new api_error(400, "No OTP found. Please request a new one.");
    }

    if (new Date() > user.otpExpires) {
        user.Otp = undefined;
        user.otpExpires = undefined;
        await user.save();
        throw new api_error(400, "OTP has expired");
    }

    const isMatch = await bcrypt.compare(Otp, user.Otp);

    if (!isMatch) {
        throw new api_error(401, "Invalid OTP");
    }

    if (!user.otpExpires || new Date() > user.otpExpires) {
        throw new api_error(401, "OTP has expired");
    }

    user.Otp = undefined;
    user.otpExpires = undefined;
    await user.save({ validateModifiedOnly: true });

    const { AccessToken, RefreshToken } = await generateAccessTokensandRefreshTokens(user._id);

    const safeUser = await User.findById(user._id).select("-password -Otp -otpExpires");

    return res
        .status(200)
        .json({
            success: true,
            message: "Logged in successfully with OTP",
            user: safeUser,
            AccessToken
        });
});


export { signup , login , getinfo , forgotPassword , otpLogin  , otpVerify, resendOtp }