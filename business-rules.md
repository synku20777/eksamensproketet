# Sofarm business rules

The browser loads the farm before enabling changes. Owners and invited employees can change sows on their own farm. The browser counts active sows in each pen and uses the table below to disable invalid destinations. The server checks the same rules against current data and checks capacity and updates the placement together.

## Moving a sow

Read from the sow’s current barn to the destination barn. **Allowed** means the destination is a different pen with room. The two blocked moves come from the exam brief, *Opgave 1: Sofarm*, page 2. The wireframes illustrate how a disabled option looks. This table determines which options to disable.

| From / to | Gyltestald | Løbsstald | Drægtighedsstald | Farestald |
| --- | --- | --- | --- | --- |
| Gyltestald | ✓ | ✓ | ✓ | **X** |
| Løbsstald | ✓ | ✓ | ✓ | ✓ |
| Drægtighedsstald | ✓ | ✓ | ✓ | ✓ |
| Farestald | ✓ | **X** | ✓ | ✓ |

After checking login and access, look up the sow and pens on the user's farm. A departed sow returns `SOW_DEPARTED`. Then check the move in this order:

1. The sow must still be in the pen sent as `fromPenId` (`SOW_MOVED`).
2. The destination must be a different pen (`SAME_PEN`).
3. The barn-to-barn move must be allowed (`MOVE_NOT_ALLOWED`).
4. The destination must have a free place (`PEN_FULL`).

## Registering and departing

- **Register:** Enter a name, a tag, an age in whole years of zero or more, and a pen with room. The tag is text and must be unique on the farm, including tags of departed sows. A new sow can start in any of the four barns. A full pen returns `PEN_FULL` for the `penId` field.
- **Depart:** Record why an active sow left using `died`, `sold`, or `other`. Keep the reason and time, clear its pen assignment, and free the place. A second departure or move returns `SOW_DEPARTED`.
