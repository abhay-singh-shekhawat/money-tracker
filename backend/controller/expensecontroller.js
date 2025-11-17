import Expense from "../models/expense.js"
import { asyncHandeler } from "../utils/asynchandeler.js"
import { api_error } from "../utils/errorhandler.js"
import xlsx from "xlsx"

const addexpense = asyncHandeler(async(req,res)=>{
    const userid = req.user._id

    if(!userid){
        throw new api_error(404,"user not found")
    }

    const { category ,amount ,date } = req.body

    if(!date || !category || !amount ){
        throw new api_error(400,"plz fill all the cridential")
    }
    const expense = await Expense.create({
        userid,
        category,
        amount : Number(amount),
        date : new Date(date)
    })
    res.status(200)
    .json({
        message : "expense added successfully",
        expense
    })

})

const getallexpense = asyncHandeler(async(req,res)=>{
    const userid = req.user._id

    if(!userid){
        throw new api_error(404,"user not found")
    }
    const getexpense = await Expense.find({userid}).sort({date: -1})

    res.status(201)
    .json({
        message : "expense data fetched successfully",
        getexpense
    })
})

const deleteexpense = asyncHandeler(async(req,res)=>{
    
    await Expense.findByIdAndDelete(req.params.id)
    res.json({
        message : "expense deleted successfully"
    })
})

const downloadexpenseexcel = asyncHandeler(async(req,res)=>{
    const userid = req.user._id

    if(!userid){
        throw new api_error(404,"user not found")
    }

    const expense = await Expense.find({userid}).sort(-1)
    if(!expense){
        throw new api_error(401,"incomes not found")
    }

    const data =  expense.map((items)=>(
        {
            category : items.category,
            Amount : items.amount,
            Date : items.date
        }
    ))

    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet(data);
    xlsx.utils.book_append_sheet(workbook , worksheet , "expensesheet")
    xlsx.writeFile(workbook , "/expense_details.xlsx")
    res.download(`expense_details.xlsx`)
})

export {addexpense , getallexpense , deleteexpense , downloadexpenseexcel }