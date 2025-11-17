import Income from "../models/income.js"
import {User} from "../models/user.js"
import { asyncHandeler } from "../utils/asynchandeler.js"
import { api_error } from "../utils/errorhandler.js"
import xlsx from "xlsx"

const addincome = asyncHandeler(async(req,res)=>{
    const userid = req.user._id

    if(!userid){
        throw new api_error(404,"user not found")
    }

    const { source ,amount ,date } = req.body

    if(!date || !source || !amount ){
        throw new api_error(400,"plz fill all the cridential")
    }
    const income = await Income.create({
        userid,
        source,
        amount : Number(amount),
        date : new Date(date)
    })
    res.status(200)
    .json({
        message : "income added successfully",
        income
    })

})

const getallincome = asyncHandeler(async(req,res)=>{
    const userid = req.user._id

    if(!userid){
        throw new api_error(404,"user not found")
    }
    const getincome = await Income.find({userid}).sort({date: -1})

    res.status(201)
    .json({
        message : "income data fetched successfully",
        getincome
    })
})

const deleteincome = asyncHandeler(async(req,res)=>{
    
    await Income.findByIdAndDelete(req.params.id)
    res.json({
        message : "income deleted successfully"
    })
})

const downloadincomeexcel = asyncHandeler(async(req,res)=>{
    const userid = req.user._id

    if(!userid){
        throw new api_error(404,"user not found")
    }

    const income = await Income.find({userid}).sort(-1)
    if(!income){
        throw new api_error(401,"incomes not found")
    }

    const data =  income.map((items)=>(
        {
            Source : items.source,
            Amount : items.amount,
            Date : items.date
        }
    ))

    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet(data);
    xlsx.utils.book_append_sheet(workbook , worksheet , "incomesheet")
    xlsx.writeFile(workbook , "/income_details.xlsx")
    res.download(`income_details.xlsx`)
})

export {addincome , getallincome , deleteincome , downloadincomeexcel }