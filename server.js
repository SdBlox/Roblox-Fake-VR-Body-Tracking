const http = require("http");

const PORT = process.env.PORT || 10000;
const API_KEY = process.env.API_KEY || 3f523f447f77a0a78238d7ef33a9a26049f369652f30ffddb04aba02b318d0bf;

if (!API_KEY) {
    throw new Error("MISSING A API KEY!");
}

let trackingData = null;

const server = http.createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");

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
                res.writeHead(413);
                res.end(JSON.stringify({
                    error: "Payload too large"
                }));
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

server.listen(PORT, "0.0.0.0", () => {
    console.log(`SD BodyTrack Relay running on port ${PORT}`);
});
