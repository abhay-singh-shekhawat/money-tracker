import mongoose from "mongoose"

const incomeSchema = new mongoose.Schema({
    userid : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : true
    },
    source : {
        type : String,
        required : true
    },
    amount : {
        type : Number,
        required : true
    },
    date : {
        type : Date,
        default : Date.now()
    }
},{timestamps : true})

incomeSchema.index({ user: 1, date: -1 });

const Income = mongoose.model("Income",incomeSchema)

export default Income;