import mongoose from "mongoose"
import { asyncHandeler } from "../utils/asynchandeler.js"

const connectDB = async()=>{
    try {
        await mongoose.connect(process.env.MONGODB_URI,{})
        console.log("db is connected")
    } catch (error) {
        console.log(error)
    }
}

export {connectDB}