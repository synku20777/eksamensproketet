# Sofarm API contract

For [ticket #2](https://github.com/synku20777/eksamensproketet/issues/2). Each reply shows the actual field names. Names and IDs are examples.

**How the farm request knows who you are.** When you log in or create an account, the browser saves a login cookie and sends it automatically to the API on the same website. The server uses it to find your account and farm. That’s why `GET /api/farm` has an empty body. The server requires a valid login before it shares farm data or accepts changes.
`GET /api/farm` sends an empty body because the browser automatically includes the login cookie. The server uses that cookie to identify the account and its farm. Without a valid login, it returns `401`.

**What `user` means.** It’s the signed-in person’s account information. `"user": null` means nobody is signed in.

| Screen or action | What it does | Request | What comes back |
| --- | --- | --- | --- |
| Open or reload the app | Check whether someone is already logged in. Open the farm if they are, or show login if they aren’t. | `GET /api/auth/session`<br>Empty body. | **200 · Signed in**<br>`{"user":{"id":"user-2","name":"Morten","email":"morten@example.com","role":"employee","farmId":"farm-1"}}`<br>**200 · Signed out**<br>`{"user":null}` |
| [Login](https://www.figma.com/design/fN53LlxrubdYBM2U3tdiN9/Untitled?node-id=20-3061) | Check the email and password. If they match, log in and load the farm. | `POST /api/auth/login`<br>`{"email":"morten@example.com","password":"example-password"}` | **200 · Logged in**<br>`{"user":{"id":"user-2","name":"Morten","email":"morten@example.com","role":"employee","farmId":"farm-1"}}`<br>**401 · Login failed**<br>`{"error":{"code":"INVALID_CREDENTIALS","message":"E-mail eller adgangskode er forkert."}}` |
| [Opret bruger · owner](https://www.figma.com/design/fN53LlxrubdYBM2U3tdiN9/Untitled?node-id=34-799) | Create an owner account and a farm with the four default barns and their pens. Then load the farm. | `POST /api/auth/signup`<br>`{"accountType":"owner","name":"Jens Jensen","email":"jens@example.com","password":"example-password","farmName":"Sofarm Nord"}` | **201 · Account created**<br>`{"user":{"id":"user-1","name":"Jens Jensen","email":"jens@example.com","role":"owner","farmId":"farm-1"}}` |
| [Opret bruger · employee](https://www.figma.com/design/fN53LlxrubdYBM2U3tdiN9/Untitled?node-id=34-799) | Create an employee account. A valid one-time invitation decides which farm the employee joins. Then load the farm. | `POST /api/auth/signup`<br>`{"accountType":"employee","name":"Morten","email":"morten@example.com","password":"example-password","inviteCode":"example-invite"}` | **201 · Account created**<br>`{"user":{"id":"user-2","name":"Morten","email":"morten@example.com","role":"employee","farmId":"farm-1"}}` |
| [Mobile gårdoverblik](https://www.figma.com/design/fN53LlxrubdYBM2U3tdiN9/Untitled?node-id=20-2241) or [desktop gårdoverblik](https://www.figma.com/design/fN53LlxrubdYBM2U3tdiN9/Untitled?node-id=20-2033) | Get the farm name, barns, pens, and active sows. Enable changes when this data loads. | `GET /api/farm`<br>Empty body. Uses the login cookie. | **200 · Farm loaded**<br>[Open the exact farm reply in farm-sample-data.json](./farm-sample-data.json).<br>**401 · Login required**<br>`{"error":{"code":"AUTH_REQUIRED","message":"Log ind for at se gården."}}` |
| Search, [open a barn](https://www.figma.com/design/fN53LlxrubdYBM2U3tdiN9/Untitled?node-id=20-2285), or select a sow | Use the farm data already on the screen. Find sows by tag or name. For pen counts, include all sows in the pen, even when search hides some. | No request. | The screen updates using the data it already has. |
| [Tilføj so](https://www.figma.com/design/fN53LlxrubdYBM2U3tdiN9/Untitled?node-id=34-649) | Register a new sow. All four fields are required. The tag must be unique on the farm, age must be a whole number of years, zero or greater, and the pen must have room. | `POST /api/sows`<br>`{"tag":"232","name":"Rosa","ageYears":2,"penId":"pen-g01"}` | **201 · Sow added**<br>`{"sow":{"id":"sow-232","tag":"232","name":"Rosa","ageYears":2,"penId":"pen-g01"}}`<br>Add Rosa to the list and update the pen count. |
| [Flyt so](https://www.figma.com/design/fN53LlxrubdYBM2U3tdiN9/Untitled?node-id=20-2376) or [drop a sow on desktop](https://www.figma.com/design/fN53LlxrubdYBM2U3tdiN9/Untitled?node-id=20-2033) | Move Bella from L01 to CO2. The server checks your permission, that Bella is still in L01, that the move is allowed, and that CO2 has room. | `POST /api/sows/sow-231/move`<br>`{"fromPenId":"pen-l01","toPenId":"pen-co2"}` | **200 · Sow moved**<br>`{"sow":{"id":"sow-231","tag":"231","name":"Bella","ageYears":2,"penId":"pen-co2"}}`<br>Replace Bella’s entry and update both pen counts. |
| [Slet / record a departure](https://www.figma.com/design/fN53LlxrubdYBM2U3tdiN9/Untitled?node-id=20-2376) | Confirm why the sow left. The server records the departure. The choices are `died`, `sold`, and `other`. | `POST /api/sows/sow-231/depart`<br>`{"reason":"died"}` | **200 · Departure recorded**<br>`{"sowId":"sow-231"}`<br>Remove Bella from the active list and update the pen count. |
| Logout | End the login and show the login screen. | `POST /api/auth/logout`<br>Empty body. | **204 · Empty reply.** Clear the displayed account and farm data. |

In the move and departure URLs, `sow-231` is Bella’s ID. `231` is her displayed tag. In the move request, `pen-co2` is the ID of the pen shown as CO2. Tags are text so a tag such as `0231` keeps its first zero.

## If a request fails

Show the Danish `message`. If the reply also has `fieldErrors`, show those next to the named inputs. For example, a full pen returns **409** with this reply:

```json
{"error":{"code":"PEN_FULL","message":"Sti CO2 er fuld.","fieldErrors":{"toPenId":"Vælg en sti med ledig plads."}}}
```

If you get `AUTH_REQUIRED`, show login. If a sow or pen has changed or disappeared, a pen has filled up, or the connection drops during a change, load `GET /api/farm` again before retrying. Keep the last confirmed placement until the server confirms the move.

<details>
<summary>Error codes and checks for implementation</summary>

- **400** `INVALID_JSON` means the request data could not be read.
- **401** `AUTH_REQUIRED` means the login has expired or is missing. `INVALID_CREDENTIALS` means the login details were rejected.
- **403** `FORBIDDEN` means the signed-in account lacks permission. Both owners and invited employees can update their own farm.
- **404** `SOW_NOT_FOUND` or `PEN_NOT_FOUND` means the ID could not be found in that farm.
- **409** `PEN_FULL`, `SOW_MOVED`, or `SOW_DEPARTED` means the current farm state prevents the change. `TAG_IN_USE` or `EMAIL_IN_USE` means the value is already registered.
- **422** `VALIDATION_ERROR` identifies missing or invalid fields. `INVALID_INVITE` covers expired, used, or invalid employee invites. `MOVE_NOT_ALLOWED` covers a forbidden barn transition, and `SAME_PEN` covers moving back into the same pen.
- **500** `INTERNAL_ERROR` means the server could not complete the request.

Login and signup set an HTTP-only cookie. Send `Content-Type: application/json` with a JSON body. Logout has no response body to parse. The server checks available space and saves the change together so two people cannot take the last place at once. The movement rules are tracked in [ticket #3](https://github.com/synku20777/eksamensproketet/issues/3). The desktop **redact** placeholder and the custom farm setup controls are outside this contract.

</details>
