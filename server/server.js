// Load the tools for answering requests and reading files.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

// Use the existing data file format and sample farm.
const UserManager = require("./user-manager");
const farmSample = require("../farm-sample-data.json");
const Authentication = require("./authentication");
const sendFarm = require("./farm-route");
const changeSow = require("./sow-route");

const dataFile = path.join(__dirname, ".sofarm-data.json");
const projectFolder = path.join(__dirname, "..");

// List the frontend files a browser can ask for.
const publicFiles = new Map([
  ["/", "frontend/index.html"],
  ["/index.html", "frontend/index.html"],
  ["/style.css", "frontend/style.css"],
  ["/img/green-wheat-field-sunrise.jpg", "img/green-wheat-field-sunrise.jpg"],
  ["/farm-sample-data.json", "farm-sample-data.json"],
]);

function createServer(usersFile = dataFile, loadSampleFarm = false) {
  let store;
  let authentication;

  const server = http.createServer((req, res) => {
    // Drop anything after the question mark to get the path.
    const pathname = req.url.split("?")[0];
    if (req.method === "GET" && pathname === "/api/farm") {
      sendFarm(req, res, store, authentication);
      return;
    }
    if (req.method === "POST" && (pathname === "/api/sows" || pathname.startsWith("/api/sows/"))) {
      changeSow(req, res, pathname, store, authentication);
      return;
    }

    const filename = publicFiles.get(pathname);

    if (req.method !== "GET" || !filename) {
      res.writeHead(404);
      res.end("File not found");
      return;
    }

    // Read the file and send it with the label the browser needs.
    const filePath = path.join(projectFolder, filename);
    fs.readFile(filePath, (error, data) => {
      if (error) {
        res.writeHead(error.code === "ENOENT" ? 404 : 500);
        res.end("File not found");
        return;
      }

      if (filename === "farm-sample-data.json") {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
      }
      res.writeHead(200);
      res.end(data);
    });
  });

  // Open the data file after the server gets its port.
  server.on("listening", () => {
    store = UserManager.load(usersFile);
    authentication = new Authentication(store);

    // Add the example once so restarting the server keeps saved farm data.
    if (loadSampleFarm && !store.findFarmById(farmSample.farm.id)) {
      store.save({
        users: store.users,
        farms: [...store.farms, farmSample],
        invites: store.invites,
      });
    }
  });

  return server;
}

// Start the server when this file is run directly.
if (require.main === module) {
  const server = createServer(dataFile, process.argv.includes("--demo"));
  server.listen(3000, "127.0.0.1", () => {
    console.log("Server running at http://127.0.0.1:3000");
  });
}

module.exports = createServer;
