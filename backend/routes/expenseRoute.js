import express from "express"
import protect from "../middlewares/authMiddleware.js"
import { addexpense , getallexpense , deleteexpense , downloadexpenseexcel } from "../controller/expensecontroller.js"

const router = express.Router()

router.post("/add",protect , addexpense)
router.get("/get",protect , getallexpense)
router.delete("/:id",protect , deleteexpense)
router.post("/download-excel",protect , downloadexpenseexcel)

export default router