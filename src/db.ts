import mongoose, { Schema, model } from "mongoose";

mongoose
  .connect(
    "mongodb://sejalgupta145_db_user:MuuXsCtzfBR5XnUb@ac-szpctvs-shard-00-00.owvglc0.mongodb.net:27017,ac-szpctvs-shard-00-01.owvglc0.mongodb.net:27017,ac-szpctvs-shard-00-02.owvglc0.mongodb.net:27017/brainly-db?ssl=true&replicaSet=atlas-z9tab1-shard-0&authSource=admin&appName=Cluster0",
  )
  .then(() => console.log("DB connected"))
  .catch((err) => console.log(err));

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const contentSchema = new Schema(
  {
    link: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    tags: [
      {
        type: Schema.Types.ObjectId,
        ref: "Tag",
      },
    ],
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const tagSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

const linkSchema = new Schema(
  {
    hash: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const User = model("User", userSchema);
const Content = model("Content", contentSchema);
const Tag = model("Tag", tagSchema);
const Link = model("Link", linkSchema);

export { User, Content, Tag, Link };
