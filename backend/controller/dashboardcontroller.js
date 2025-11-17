import Income from "../models/income.js"
import Expense from "../models/expense.js"
import { Types , isValidObjectId } from "mongoose"
import { asyncHandeler } from "../utils/asynchandeler.js"
import { api_error } from "../utils/errorhandler.js"

const getdashboarddata = asyncHandeler(async(req,res)=>{
    const userid = req.user._id;
    if(!userid){
        throw new api_error(400,"unauthorized request")
    }

    const userobjectid = new Types.ObjectId(String(userid))
    const totalincome = await Income.aggregate([
    {$match : {userid : userobjectid}},
    {$group : {_id : null , total : {$sum : "$amount"}}},
    ])
    console.log("total income" , { totalincome , userid : isValidObjectId(userid) })

    const totalexpense = await Expense.aggregate([
    {$match : {userid : userobjectid}},
    {$group : {_id : null , total : {$sum : "$amount"}}},
    ])    

    const last60DaysIncomeTransactions = await Income.find({
    userid,
    date: { $gte: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) },
    }).sort({ date: -1 });

    // Get total income for last 60 days
    const incomeLast60Days = last60DaysIncomeTransactions.reduce(
    (sum, transaction) => sum + transaction.amount,
    0
    );

    const last30DaysExpenseTransactions = await Expense.find({
    userid,
    date: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    }).sort({ date: -1 });

    // Get total expense for last 60 days
    const expenseLast30Days = last30DaysExpenseTransactions.reduce(
    (sum, transaction) => sum + transaction.amount,
    0
    );
    // fetch last 5 transactions (income / expense)
    const lasttransaction = [
        ...((await Income.find({userid}).sort({ date : -1}).limit(5)).map(
            (txn)=>({
                ...txn.toObject()
            })
        )),
        ...((await Expense.find({userid}).sort({ date : -1}).limit(5)).map(
            (txn)=>({
                ...txn.toObject()
            })
        ))
    ].sort((a,b)=>{b.date-a.date})

    res.status(200)
    .json({
        totalBalance : (totalincome[0]?.total || 0) - (totalexpense[0]?.total || 0),
        totalIncome : totalincome[0]?.total || 0 ,
        totalExpense : totalexpense[0]?.total || 0 ,
        last30DayExpense : {
            total : expenseLast30Days,
            transaction : last30DaysExpenseTransactions
        },
        last60DayIncome : {
            total : incomeLast60Days,
            transaction : last60DaysIncomeTransactions
        },
        recentTransaction : lasttransaction
    })
})

export {getdashboarddata}
    