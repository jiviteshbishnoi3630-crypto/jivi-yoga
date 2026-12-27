require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const nodemailer = require("nodemailer");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: false
}));
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN ? process.env.ALLOWED_ORIGIN.split(",").map(s => s.trim()) : true
}));
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many enquiries. Please try again later." }
});

function clean(value, max = 500) {
  return String(value || "").trim().slice(0, max);
}

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Yoga enquiry backend is running." });
});

app.post("/api/enquiries", enquiryLimiter, async (req, res) => {
  const name = clean(req.body.name, 100);
  const email = clean(req.body.email, 160);
  const classChoice = clean(req.body.classChoice, 100);
  const message = clean(req.body.message, 1500);

  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: "Please enter a valid name and email address." });
  }

  const destination = process.env.ENQUIRY_EMAIL;
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (!destination || !smtpHost || !smtpUser || !smtpPass) {
    return res.status(503).json({
      success: false,
      message: "Email is not configured yet. Please add SMTP settings to the hosting environment."
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || "false") === "true",
      auth: { user: smtpUser, pass: smtpPass }
    });

    await transporter.sendMail({
      from: process.env.MAIL_FROM || smtpUser,
      to: destination,
      replyTo: email,
      subject: `New yoga class enquiry from ${name}`,
      text: [
        "New enquiry received from your yoga website.",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Interested class: ${classChoice || "Not specified"}`,
        `Message: ${message || "No message provided"}`
      ].join("\n")
    });

    res.json({ success: true, message: "Enquiry sent successfully." });
  } catch (error) {
    console.error("Email delivery error:", error.message);
    res.status(500).json({ success: false, message: "Could not send the enquiry right now. Please try again." });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Yoga website server running on port ${PORT}`);
});
