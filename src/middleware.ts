import jwt from "jsonwebtoken";
import express from "express";
import dotenv from "dotenv";
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

export const authMiddleware: express.RequestHandler = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    console.log("midd 1");
    return res.status(401).json({ error: "Authorization token is required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET!) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch (error) {
    console.log(error);
    console.log("midd 2");
    return res.status(401).json({ error: "Invalid authorization token" });
  }
};
