
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");

const app = express();
const PORT = process.env.PORT || 5000;

// Check required environment variables
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) {
  console.error("Missing Supabase environment variables. Check backend/.env");
  process.exit(1);
}

// Supabase connection using the Publishable Key
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_PUBLISHABLE_KEY
);

// Allowed website origins
const allowedOrigins = [
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "https://harihxxa.github.io",
  "https://iyappahomedecors.com",
  "https://www.iyappahomedecors.com"
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests without an Origin header (for local API testing)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("This origin is not allowed by CORS"));
  }
}));

app.use(express.json({ limit: "10kb" }));

// Basic health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Iyappa Home Decors API is running"
  });
});

/**
 * @swagger
 * components:
 *   schemas:
 *     Enquiry:
 *       type: object
 *       required:
 *         - name
 *         - phone
 *         - service
 *       properties:
 *         name:
 *           type: string
 *           example: Customer Name
 *         phone:
 *           type: string
 *           example: "9442837017"
 *         email:
 *           type: string
 *           example: customer@example.com
 *         service:
 *           type: string
 *           example: Home Interior
 *         message:
 *           type: string
 *           example: I need an interior consultation.
 */

/**
 * @swagger
 * /api/enquiries:
 *   post:
 *     summary: Submit a customer enquiry
 *     tags: [Enquiries]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Enquiry'
 *     responses:
 *       201:
 *         description: Enquiry saved successfully
 *       400:
 *         description: Invalid enquiry details
 *       500:
 *         description: Database error
 */
app.post("/api/enquiries", async (req, res) => {
  try {
    const { name, phone, email, service, message } = req.body || {};

    // Validate required fields
    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      typeof phone !== "string" ||
      !/^[0-9+\-\s()]{10,20}$/.test(phone.trim()) ||
      typeof service !== "string" ||
      !service.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid name, phone number and service."
      });
    }

    if (
      (email !== undefined &&
        email !== null &&
        email !== "" &&
        (typeof email !== "string" ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) ||
      (message !== undefined &&
        message !== null &&
        typeof message !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Please check your email address and message."
      });
    }

    const enquiry = {
      name: name.trim(),
      phone: phone.trim(),
      email: email ? email.trim() : null,
      service: service.trim(),
      message: message ? message.trim() : null
    };

    const { error } = await supabase
      .from("enquiries")
      .insert(enquiry);

    if (error) {
      console.error("Supabase insert error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Unable to save your enquiry right now."
      });
    }

    return res.status(201).json({
      success: true,
      message: "Thank you! Your enquiry has been received."
    });

  } catch (error) {
    console.error("Enquiry API error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again."
    });
  }
});

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Iyappa Home Decors API",
      version: "1.0.0",
      description: "Backend API documentation for Iyappa Home Decors"
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: "Local development server"
      }
    ]
  },
  apis: [__filename]
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Handle invalid JSON
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request."
    });
  }

  if (error.message === "This origin is not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed."
    });
  }

  next(error);
});

// Start server
app.listen(PORT, () => {
  console.log("--------------------------------------");
  console.log("Iyappa Home Decors Backend Started");
  console.log(`API: http://localhost:${PORT}`);
  console.log(`Swagger: http://localhost:${PORT}/api-docs`);
  console.log("--------------------------------------");
});
