import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import multer from "multer";
import path from "path";

dotenv.config({ path: "./.env" });

const app = express();

app.use(express.urlencoded({ extended: true }));

import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: "dwhw3wu3w",
  api_key: "594794499814331",
  api_secret: "eVmSVfLo1S9kYSfZfFR0bNeJanE",
});

const PORT = process.env.PORT || 2000;

mongoose
  .connect(process.env.DB_URL, {
    dbName: "Login_Users",
  })
  .then(() => console.log(`Database is connected successfully...`))
  .catch((err) => console.log(`Error : ${err}`));

const userSchema = new mongoose.Schema({
  // file_name: { type: String, required: true },
  // public_id: { type: String, required: true },
  // img_url: { type: String, required: true },
  // createdAt: { type: Date, default: Date.now },
  name: String,
  email: String,
  password: String,
  file_name: String,
  public_id: String,
  img_url: String,
});
const User = mongoose.model("user", userSchema);

app.get("/", (req, res) => {
  res.render("login.ejs", { url: null });
});

app.get("/register", (req, res) => {
  res.render("register.ejs", { url: null });
});

const storage = multer.diskStorage({
  // destination: "./public/uploads",
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix);
  },
});

const upload = multer({ storage: storage });

app.post("/register", upload.single("file"), async (req, res) => {
  const file = req.file.path;
  const { name, email, password } = req.body;
  const cloudinaryRes = await cloudinary.uploader.upload(file, {
    folder: "User_Pics",
  });

  const db = await User.create({
    name,
    email,
    password,
    file_name: file.originalname,
    public_id: cloudinaryRes.public_id,
    img_url: cloudinaryRes.secure_url,
  });

  res.redirect("/");

  // res.render("register.ejs");

  // res.json({ message: "File Uploaded Successfully", cloudinaryRes });
  // req.file is the `avatar` file
  // req.body will hold the text fields, if there were any
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    res.render("login.ejs");
  } else if (user.password != password) {
    res.render("login.ejs");
  } else if (user.email != email) {
    res.render("login.ejs");
  } else {
    res.render("profile.ejs", { user });
  }
});

app.listen(PORT, () => {
  console.log(`server is running on port : http://localhost:${PORT}`);
});
