// Import Node.js tools to create the server and read files
// Load Node's web server tools so we can answer browser requests.
const http = require("node:http");
// Load the file tools so the server can read pages and pictures.
const fs = require("node:fs");
// Load the path tools so we can put folder and file names together.
const path = require("node:path");
// Load the tool we use to give each new farm a unique ID.
const crypto = require("node:crypto");

// Import backend classes
// Load the code that keeps track of accounts, farms, and invitations.
const UserManager = require("./user-manager");
// Load the code that checks passwords and remembers who is logged in.
const Authentication = require("./authentication");
// Load the example farm so we can copy its layout for new owners.
const farmSample = require("../farm-sample-data.json");

// Define the server port
const port = 3000;
const host = "127.0.0.1";
const dataFile = path.join(__dirname, ".sofarm-data.json");
const publicFolder = path.join(__dirname, "..");

// Define content types can be sent to the browser
// Match file endings to the labels browsers use to understand files.
const contentTypes = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

// ##TODO: serve only the current frontend files, use a dedicated public folder once it grows.
const publicFiles = new Set(["/index.html", "/style.css", "/img/green-wheat-field-sunrise.jpg"]);

// Use this function whenever the server needs to send a JSON reply.
function json(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

// Use one format for errors so the page always knows where to find the message.
function fail(res, status, code, message, fieldErrors) {
  json(res, status, { error: { code, message, fieldErrors } });
}

// Read the data the browser sends with a form.
async function readJson(req) {
  // Keep the pieces of the request here until we have the whole message.
  const chunks = [];
  // Start counting the size of the message at zero bytes.
  let length = 0;
  // Wait for each piece because the message can arrive a little at a time.
  for await (const chunk of req) {
    // Add the size of this piece to the running total.
    length += chunk.length;
    if (length <= 16_384) chunks.push(chunk);
  }
  if (length > 16_384) return undefined;

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return undefined;
  }
}

// Clean text fields before we use them.
function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Pick the account information the browser needs.
function accountDetails(user) {
  const { id, name, email, role, farmId } = user;
  return { id, name, email, role, farmId };
}

// Make a server. Use the usual data file and an empty farm unless the caller asks for something else.
function createServer(usersFile = dataFile, seedMockSows = false) {
  let userManager;
  let authentication;

  // Run this code for each request. req is what the browser asks for. res is our reply.
  const server = http.createServer(async (req, res) => {
    // Keep the part of the address before the question mark, which tells us what was requested.
    const [pathname] = req.url.split("?");
    // Treat anything outside /api/ as a request for a frontend file.
    if (!pathname.startsWith("/api/")) {
      // Open index.html for the home address. For other addresses, use the path given.
      const publicPath = pathname === "/" ? "/index.html" : pathname;
      // Only let the browser read files from our list, using GET.
      if (req.method !== "GET" || !publicFiles.has(publicPath)) {
        // Send 404 so the browser knows this file is unavailable.
        res.writeHead(404);
        // Give the browser a short message to show.
        res.end("File not found");
        // Stop here because this request already has a reply.
        return;
      }

      // Put the frontend folder and the requested file name together.
      const filePath = path.join(publicFolder, publicPath);
      // Start reading the file. The code inside runs when the reading finishes.
      fs.readFile(filePath, (err, data) => {
        // Check whether reading the file failed.
        if (err) {
          // Use 404 if the file is missing and 500 for another reading problem.
          res.writeHead(err.code === "ENOENT" ? 404 : 500);
          // Send a short message instead of the file when reading fails.
          res.end("File not found");
          // Stop this part because the browser already received an error.
          return;
        }

        // Get the ending of the file name, such as .css.
        const fileExtension = path.extname(filePath);
        // Use that ending to choose a label the browser understands.
        const contentType =
          // If the ending is unknown, send it as generic file data.
          contentTypes[fileExtension] || "application/octet-stream";

        // Send 200 to say the file was read successfully.
        res.writeHead(200, {
          // Include the file type so the browser knows what to do with it.
          "Content-Type": contentType,
        });
        // Send the file itself and finish the reply.
        res.end(data);
      });
      // Leave the rest of the request alone because the file reader will answer it.
      return;
    }

    // Tell the browser to ask again next time so it gets current farm or account data.
    if (req.method === "GET") res.setHeader("Cache-Control", "no-store");
    // Look in the browser's cookies for the 64-character code saved when the user logged in.
    const token = req.headers.cookie?.match(/(?:^|;\s*)session=([a-f0-9]{64})(?:;|$)/)?.[1];
    // Ask the login manager which user ID belongs to that code.
    const userId = authentication.getUserId(token);
    // Look up the account if there is a user ID. Otherwise the person is signed out.
    const user = userId ? userManager.findById(userId) : undefined;

    // Handle API requests inside try so a problem can get an error reply.
    try {
      // Check whether the page is asking who is signed in.
      if (req.method === "GET" && pathname === "/api/auth/session") {
        // Send the account details, or send null to say nobody is signed in.
        return json(res, 200, { user: user ? accountDetails(user) : null });
      }

      // Check whether the person clicked logout.
      if (req.method === "POST" && pathname === "/api/auth/logout") {
        // Remove this login from the server so its code stops working.
        authentication.logout(token);
        // Send 204 for an empty reply and tell the browser to erase the login cookie.
        res.writeHead(204, { "Set-Cookie": authentication.cookie() });
        // Finish the reply because logout has no extra information to send.
        return res.end();
      }

      // Check whether the page is asking for the farm.
      if (req.method === "GET" && pathname === "/api/farm") {
        // Send 401 if nobody is signed in because a login is needed to see the farm.
        if (!user) return fail(res, 401, "AUTH_REQUIRED", "Log ind for at se gården.");
        // Find the farm ID saved on this person's account and look up that farm.
        const farm = userManager.findFarmById(user.farmId);
        // Send 403 if the account has no farm it can open.
        if (!farm) return fail(res, 403, "FORBIDDEN", "Du har ikke adgang til gården.");
        // Send the farm data so the page can show its barns, pens, and sows.
        return json(res, 200, farm);
      }

      // Remember whether this request is for opening a new account.
      const signup = pathname === "/api/auth/signup";
      // At this point, only a POST for signup or login makes sense.
      if (req.method !== "POST" || (!signup && pathname !== "/api/auth/login")) {
        // Send 404 for any other API request because the server has no action for it.
        return fail(res, 404, "NOT_FOUND", "Siden blev ikke fundet.");
      }

      // Read the kind of data the browser sent and keep just the main label.
      const contentType = req.headers["content-type"]?.split(";")[0].trim().toLowerCase();
      // Read the form only if the browser says it is sending JSON.
      const body = contentType === "application/json" ? await readJson(req) : undefined;
      // Send 400 if the form could not be read and explain that to the page.
      if (body === undefined) return fail(res, 400, "INVALID_JSON", "Anmodningen kunne ikke læses.");
      // Check that the form is a group of named fields so we can read each box by name.
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        // Send 422 so the page can ask the person to fix the form.
        return fail(res, 422, "VALIDATION_ERROR", "Kontrollér oplysningerne.");
      }

      // Trim the email and make it lowercase so different letter cases match one account.
      const email = text(body.email).toLowerCase();
      // Use the password exactly as typed when it is text. Otherwise use empty text.
      const password = typeof body.password === "string" ? body.password : "";
      // Make a place to save messages for any form boxes that need fixing.
      const fieldErrors = {};
      // Check that the email looks like an address with an @ and a dot after it.
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        // Write down a message the page can show next to the email box.
        fieldErrors.email = "Indtast en gyldig e-mailadresse.";
      }
      // Check whether the password is missing.
      if (!password) {
        // Write down a message the page can show next to the password box.
        fieldErrors.password = "Indtast din adgangskode.";
      }

      
      // Remove any old login code from this browser before signing in the new account.
      authentication.logout(token);
      // Make a login code for the new account and tell the browser to save it.
      res.setHeader("Set-Cookie", authentication.cookie(authentication.createToken(created.id)));
      // Send 201 to say the account was created and include its details for the page.
      return json(res, 201, { user: accountDetails(created) });
    } catch (error) {
      // Print unexpected problems in the server terminal so a developer can look at them.
      console.error(error);
      // Send a general 500 error if we can still choose the reply's status.
      if (!res.headersSent) return fail(res, 500, "INTERNAL_ERROR", "Handlingen kunne ikke gennemføres.");
      // Finish the reply if the server had already started sending it.
      res.end();
    }
  });

  // Wait until the server has its port before opening the data file.
  server.on("listening", () => {
    // Read the saved accounts and farms so the server can use them.
    userManager = UserManager.load(usersFile);
    // Set up the login manager so it can check passwords against those accounts.
    authentication = new Authentication(userManager);
  });

  // Hand the server back so the caller can tell it to start listening.
  return server;
}

// Run the commands below only when someone starts this file directly.
if (require.main === module) {
  // Check whether the word invite was typed after the file name.
  const issuingInvite = process.argv[2] === "invite";
  // Use a simple temporary server for invite mode. Otherwise start the app and check for demo mode.
  const server = issuingInvite ? http.createServer() : createServer(dataFile, process.argv.includes("--demo"));
  // Listen for a startup error once so we can explain why the command could not start.
  server.once("error", (error) => {
    // Choose the special message only when invite mode cannot use the port.
    console.error(issuingInvite && error.code === "EADDRINUSE"
      // Tell the person to stop the running server so the invite command can use the data file.
      ? "Stop the server before creating an invitation."
      // For other problems, show the error Node already gave us.
      : error.message);
    // Tell the terminal the command failed by using an exit code of 1.
    process.exitCode = 1;
  });

  // Use the same port for both commands so only one process can open the data file.
  // Open the port on this computer and run the next steps once it is ready.
  server.listen(port, host, () => {
    // Check whether this is a normal server start.
    if (!issuingInvite) {
      // Show the address to open in the browser.
      console.log(`Server running at http://${host}:${port}`);
      // Stop this startup function here so normal startup leaves the server running.
      return;
    }

    // Do the invite work inside try so we can close the temporary server even if something fails.
    try {
      // Read the saved accounts to find who owns the farm.
      const userManager = UserManager.load(dataFile);
      // Use the email typed after invite to look up that person.
      const owner = userManager.findByEmail(text(process.argv[3]));
      // Check that the email belongs to an owner who can invite someone.
      if (owner?.role !== "owner") {
        // Tell the person which email the invite command needs.
        console.error("Supply the email address of an existing farm owner.");
        // Tell the terminal that the invite command could not finish.
        process.exitCode = 1;
      } else {
        // Create a code for that owner's farm and print it so it can be shared.
        console.log(userManager.addInvite(owner.farmId));
      }
    } finally {
      // Close the temporary server so the normal server can use the port again.
      server.close();
    }
  });
}

// Let other files use createServer, such as a script that checks the API.
module.exports = createServer;
