# eksamensproketet
Farm tracker

## Run locally

Run `node server/server.js` with Node.js 22 or newer. The [local page](http://127.0.0.1:3000/) serves the current frontend. Login, signup, and farm reads are available through the API. The server creates `server/.sofarm-data.json` on first run. New farms use the sample barn and pen layout and start empty. Use `node server/server.js --demo` to include the sample sows when creating a new farm. [API contract](./api-contract.md)

To try employee signup, create an owner through the signup endpoint, stop the server, and run `node server/server.js invite owner@example.com` with the owner's email. Start the server again and use the printed code in the employee signup request. The code works once and expires after 24 hours.

Run the backend smoke test with `node --test server/server.test.js`. The local server uses one process to write the data file. Sign in again after a restart.
