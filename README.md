# eksamensproketet
Farm tracker

## Run locally

Run `node server/server.js` with Node.js 22 or newer, then open the [local page](http://127.0.0.1:3000/). The first run creates `server/.sofarm-data.json` with empty lists for users, farms, and invitations.

Run `node server/server.js --demo` to add the sample farm, including its barns, pens, and sows. Later demo runs reuse the saved sample farm.

`GET /api/farm` reads the signed-in account's farm. For frontend work before browser login lands in [ticket #7](https://github.com/synku20777/eksamensproketet/issues/7), fetch the [sample farm JSON](http://127.0.0.1:3000/farm-sample-data.json) from the local server.
