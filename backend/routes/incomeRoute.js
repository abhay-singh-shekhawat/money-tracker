import express from "express"
import protect from "../middlewares/authMiddleware.js"
import { addincome , getallincome , deleteincome , downloadincomeexcel } from "../controller/incomecontroller.js"

const router = express.Router()

router.post("/add",protect , addincome)
router.get("/get",protect , getallincome)
router.delete("/:id",protect , deleteincome)
router.post("/download-excel",protect , downloadincomeexcel)

export default router