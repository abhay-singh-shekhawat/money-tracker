import express from "express"
import protect from "../middlewares/authMiddleware.js"
import {getdashboarddata} from "../controller/dashboardcontroller.js"

const route = express.Router();

route.get("/",protect,getdashboarddata)

export default route;