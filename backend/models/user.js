import mongoose from "mongoose"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const UserSChema = mongoose.Schema({
    fullName : {
        type : String,
        required : true,
        lowercase : true,
        trim : true,
        index : true
    },
    email : {
        type : String,
        required : true,
        unique : true,
        lowercase : true,
        trim : true
    },
    password : {
        type : String,
        required : (true,`password is required`)
    },
    Otp : {
        type : String,
        dafault : null
    },
    otpExpires: {
        type: Date, 
        dafault : null
    },
    isVarrified : {
        type : Boolean,
        default : false
    }
},{timestamps : true})

// UserSChema.pre(`save`,async function (next){
//     if(!this.isModified(`password`)) return next()
//    try {
//      this.password = await bcrypt.hash(this.password , 10)
//      next()
//    } catch (error) {
//     console.log(error)
//    }
// })
UserSChema.methods.isPasswordCorrect = async function (candidatePassword){
    return await bcrypt.compare(candidatePassword , this.password);
}
UserSChema.methods.generateAccessTokens = function (){
    return jwt.sign({
            _id : this._id,
            email : this.email,
            fullName : this.fullname
            },
            process.env.ACCESS_TOKEN_SECRET,
            {
                expiresIn : "1d"
            }
            )
}
UserSChema.methods.generateRefreshTokens = function (){
    return jwt.sign({
            _id : this._id,
            },
            process.env.REFRESH_TOKEN_SECRET,
            {
            expiresIn : "10d"
            }
            )
}

const User = mongoose.model("User",UserSChema)

export { User }