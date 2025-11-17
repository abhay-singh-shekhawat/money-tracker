import { User } from "../models/user.js"
import jwt from  "jsonwebtoken"
import { asyncHandeler } from "../utils/asynchandeler.js"
import { api_error } from "../utils/errorhandler.js";

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    console.log("🔑 AUTH HEADER:", authHeader); 

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new api_error(401, "No token provided");
    }

    const token = authHeader.split(" ")[1];
    console.log("🔑 TOKEN:", token); 

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    console.log("✅ DECODED:", decoded); 

    req.user = { _id: decoded._id };
    next();
  } catch (err) {
    console.log("JWT ERROR:", err.message); 
    throw new api_error(401, "Invalid or expired token");
  }
};

export default protect