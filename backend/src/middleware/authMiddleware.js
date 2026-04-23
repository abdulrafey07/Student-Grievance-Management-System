import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import Student from "../models/Student.js";

export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401);
    throw new Error("Not authorized, token missing.");
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const student = await Student.findById(decoded.id).select("-password");

    if (!student) {
      res.status(401);
      throw new Error("Not authorized, user not found.");
    }

    req.user = student;
    next();
  } catch (error) {
    res.status(401);
    throw new Error("Not authorized, token invalid.");
  }
});

export default protect;
