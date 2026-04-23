import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import Grievance from "../models/Grievance.js";

const ensureValidObjectId = (id, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid grievance ID.");
  }
};

export const getGrievances = asyncHandler(async (req, res) => {
  const grievances = await Grievance.find({ user: req.user._id }).sort({ createdAt: -1 });

  res.status(200).json(grievances);
});

export const searchGrievances = asyncHandler(async (req, res) => {
  const { title = "" } = req.query;

  const grievances = await Grievance.find({
    user: req.user._id,
    title: { $regex: title, $options: "i" }
  }).sort({ createdAt: -1 });

  res.status(200).json(grievances);
});

export const getGrievanceById = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id, res);

  const grievance = await Grievance.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!grievance) {
    res.status(404);
    throw new Error("Grievance not found.");
  }

  res.status(200).json(grievance);
});

export const createGrievance = asyncHandler(async (req, res) => {
  const { title, description, category, date, status } = req.body;

  if (!title || !description || !category) {
    res.status(400);
    throw new Error("Title, description, and category are required.");
  }

  const grievance = await Grievance.create({
    title,
    description,
    category,
    date,
    status,
    user: req.user._id
  });

  res.status(201).json(grievance);
});

export const updateGrievance = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id, res);

  const grievance = await Grievance.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!grievance) {
    res.status(404);
    throw new Error("Grievance not found.");
  }

  const fields = ["title", "description", "category", "date", "status"];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      grievance[field] = req.body[field];
    }
  });

  const updatedGrievance = await grievance.save();

  res.status(200).json(updatedGrievance);
});

export const deleteGrievance = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id, res);

  const grievance = await Grievance.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!grievance) {
    res.status(404);
    throw new Error("Grievance not found.");
  }

  await grievance.deleteOne();

  res.status(200).json({ message: "Grievance deleted successfully." });
});
