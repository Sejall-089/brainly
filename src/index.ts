import express from "express";
import jwt from "jsonwebtoken";
import z from "zod";
import bcrypt from "bcrypt";
import { User, Content, Tag, Link } from "./db.js";
import { authMiddleware } from "./middleware.js";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const JWT_SECRET = process.env.JWT_SECRET;

const signupSchema = z.object({
  username: z.string().trim().min(3).max(30),
  password: z.string().min(4).max(100),
});

export const contentZodSchema = z.object({
  link: z.string().trim().min(1, "Link is required"),
  type: z.enum(["video", "article", "podcast", "image"]),
  title: z.string().trim().min(1, "Title is required"),
  tags: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId")),
});

app.post("/api/v1/signup", async (req, res) => {
  const result = signupSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({ error: "Invalid input" });
  }

  try {
    const { username, password } = req.body;
    const existingUser = await User.findOne({ username });

    if (existingUser) {
      return res.status(400).json({ error: "Username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({ username, password: hashedPassword });

    return res.status(201).json({ message: "Signup successful" });
  } catch (error) {
    console.log(error);
    return res.status(411).json({ error: "User already exists" });
  }
});

app.post("/api/v1/signin", async (req, res) => {
  const result = signupSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({ error: "Invalid input" });
  }

  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });

    if (!user) {
      return res.status(400).json({ error: "Invalid username" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).json({ error: "Invalid password" });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET!);
    return res.status(200).json({ message: "Signin successful", token });
  } catch (error) {
    return res.status(403).json({ error: "Incorrect credentials" });
  }
});

app.post("/api/v1/content", authMiddleware, async (req, res) => {
  //const result = contentZodSchema.safeParse(req.body);

  // if (!result.success) {
  //   return res.status(400).json({ error: "Invalid input" });
  // }

  try {
    const content = await Content.create({
      link: req.body.link,
      type: req.body.type,
      title: req.body.title,
      tags: [],
      userId: req.userId!,
    });

    return res
      .status(201)
      .json({ message: "Content created successfully", content });
  } catch (error) {
    console.log("content posttttt");
    return res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/api/v1/content", authMiddleware, async (req, res) => {
  const userId = req.userId;

  if (!userId) {
    console.log("content get userrr");
    return res.status(400).json({ error: "Invalid username" });
  }

  try {
    const contents = await Content.find({ userId }).populate(
      "userId",
      "username",
    );
    return res.status(200).json({ contents });
  } catch (error) {
    console.log("content getttt");
    console.log(error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

app.delete("/api/v1/content/:id ", authMiddleware, async (req, res) => {
  const contentId = req.params.id;

  try {
    const content = await Content.deleteMany({
      _id: contentId,
      userId: req.userId!,
    });

    return res.status(200).json({ message: "Content deleted successfully" });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

// app.post("/api/v1/brain/share", authMiddleware, async (req, res) => {
//   const { share } = req.body;
//   const userId = req.userId;

//   try {
//     if (share) {
//       const existing = await Link.findOne({ userId: userId });

//       if (existing) {
//         return res.json({ hash: existing.hash });
//       }

//       // generate new hash
//       const hash = uuidv4();
//       await LinkModel.create({ hash, userId });

//       return res.json({ hash });
//     } else {
//       // revoke share link
//       await LinkModel.deleteOne({ userId });
//       return res.json({ message: "Link revoked" });
//     }
//   } catch (err) {
//     return res.status(500).json({ message: "Internal server error" });
//   }
// });

const PORT = 3000;

app.listen(PORT, () => {
  console.log("Server is running on port 3000");
});
