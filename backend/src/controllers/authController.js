import asyncHandler from "express-async-handler";
import Student from "../models/Student.js";
import generateToken from "../utils/generateToken.js";

const buildAuthResponse = (student) => ({
  _id: student._id,
  name: student.name,
  email: student.email,
  token: generateToken({ id: student._id })
});

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email, and password are required.");
  }

  const existingStudent = await Student.findOne({ email });

  if (existingStudent) {
    res.status(400);
    throw new Error("Student already exists.");
  }

  const student = await Student.create({ name, email, password });

  res.status(201).json(buildAuthResponse(student));
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required.");
  }

  const student = await Student.findOne({ email });

  if (!student || !(await student.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password.");
  }

  res.status(200).json(buildAuthResponse(student));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email
  });
});
