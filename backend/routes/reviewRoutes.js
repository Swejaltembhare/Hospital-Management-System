import express from "express";
import * as patientController from "../controllers/patientController.js";

const router = express.Router();

router.get("/", patientController.getAllReviews);

export default router;