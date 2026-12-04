
const express = require("express");
const cors = require("cors");
const { spawn } = require("child_process");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 5000;

app.get("/", (req, res) => {
    res.json({
        message: "Dark Pattern Detector API is running!"
    });
});

app.post("/detect", (req, res) => {
    const { text } = req.body;

    if (!text || !text.trim()) {
        return res.status(400).json({
            error: "Please provide website text."
        });
    }

    const scriptPath = path.join(
        __dirname,
        "..",
        "Product_Price_authenticity",
        "predict_api.py"
    );

    const python = spawn("python", [scriptPath]);

    let output = "";
    let errorOutput = "";

    python.stdin.write(JSON.stringify({ text }));
    python.stdin.end();

    python.stdout.on("data", data => {
        output += data.toString();
    });

    python.stderr.on("data", data => {
        errorOutput += data.toString();
    });

    python.on("close", code => {
        if (code !== 0) {
            console.error(errorOutput);
            return res.status(500).json({
                error: "Model prediction failed."
            });
        }

        try {
            res.json(JSON.parse(output));
        } catch {
            res.status(500).json({
                error: "Invalid model response."
            });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`);
});
