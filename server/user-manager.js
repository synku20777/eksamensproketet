const fs = require("node:fs");
const crypto = require("node:crypto");
const User = require("./user");

function hashInvite(code) {
  return crypto.createHash("sha256").update(code).digest("hex");
}

class UserManager {
  constructor(data, usersFile) {
    this.users = data.users.map((record) => new User(record));
    this.farms = data.farms;
    this.invites = data.invites;
    this.usersFile = usersFile;
  }

  static load(usersFile) {
    try {
      const data = JSON.parse(fs.readFileSync(usersFile, "utf8"));
      if (![data.users, data.farms, data.invites].every(Array.isArray)) {
        throw new Error("Invalid Sofarm data file");
      }
      return new UserManager(data, usersFile);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;

      const data = { users: [], farms: [], invites: [] };
      const manager = new UserManager(data, usersFile);
      manager.save(data);
      return manager;
    }
  }

  addUser(userData, farm, invite) {
    const user = new User({ ...userData, id: crypto.randomUUID() });
    this.save({
      users: [...this.users, user],
      farms: farm ? [...this.farms, farm] : this.farms,
      invites: invite ? this.invites.filter((entry) => entry !== invite) : this.invites,
    });
    return user;
  }

  // Find a user by email
  findByEmail(email) {
    return this.users.find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    );
  }

  // Find a user by ID
  findById(userId) {
    return this.users.find((user) => user.id === userId);
  }

  findFarmById(farmId) {
    return this.farms.find((data) => data.farm.id === farmId);
  }

  findInvite(code) {
    const hash = hashInvite(code);
    return this.invites.find((invite) => invite.hash === hash && invite.expiresAt > Date.now());
  }

  addInvite(farmId) {
    const code = crypto.randomBytes(16).toString("hex");
    const invite = { hash: hashInvite(code), farmId, expiresAt: Date.now() + 86_400_000 };
    this.save({ users: this.users, farms: this.farms, invites: [...this.invites, invite] });
    return code;
  }

  save(data) {
    // Replace the file before updating memory so a failed write leaves the old state intact.
    const tempFile = this.usersFile + ".tmp";
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), { mode: 0o600 });
    fs.renameSync(tempFile, this.usersFile);
    this.users = data.users;
    this.farms = data.farms;
    this.invites = data.invites;
  }
}

module.exports = UserManager;
