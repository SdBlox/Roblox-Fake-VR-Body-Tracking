const http = require("http");

const PORT = 3000;
const API_KEY = "change-this-to-a-private-key";

let trackingData = null;

const server = http.createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Access-Control-Allow-Origin", "*");

    // Authentication
    if (req.headers["x-api-key"] !== API_KEY) {
        res.writeHead(401);
        return res.end(JSON.stringify({
            error: "Unauthorized"
        }));
    }

    // Receive tracking data from Python
    if (req.method === "POST" && req.url === "/track") {
        let body = "";

        req.on("data", chunk => {
            body += chunk;

            if (body.length > 10000) {
                req.destroy();
            }
        });

        req.on("end", () => {
            try {
                trackingData = JSON.parse(body);

                res.writeHead(200);
                res.end(JSON.stringify({
                    success: true
                }));

            } catch {
                res.writeHead(400);
                res.end(JSON.stringify({
                    error: "Invalid JSON"
                }));
            }
        });

        return;
    }

    // Send latest tracking data
    if (req.method === "GET" && req.url === "/track") {
        res.writeHead(200);

        return res.end(JSON.stringify({
            tracking: trackingData
        }));
    }

    res.writeHead(404);
    res.end(JSON.stringify({
        error: "Not Found"
    }));
});

server.listen(PORT, "127.0.0.1", () => {
    console.log(`SD BodyTrack Relay running on port ${PORT}`);
});