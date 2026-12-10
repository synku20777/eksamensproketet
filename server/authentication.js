const crypto = require("node:crypto");

const sessionSeconds = 8 * 60 * 60;

class Authentication {
  constructor(userManager) {
    this.userManager = userManager;
    // shortcut: sessions end on restart, persist them if the app needs uninterrupted sessions.
    this.activeTokens = new Map();
  }

  hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    return salt + ":" + hash;
  }

  // Log in a user
  login(email, password) {
    const user = this.userManager.findByEmail(email);
    if (!user) return null;

    const [salt, hash] = user.password.split(":");
    const actual = crypto.scryptSync(password, salt, 64);
    if (!crypto.timingSafeEqual(actual, Buffer.from(hash, "hex"))) return null;

    return this.createToken(user.id);
  }

  createToken(userId) {
    const now = Date.now();
    for (const [token, session] of this.activeTokens) {
      if (session.expiresAt <= now) this.activeTokens.delete(token);
    }

    // Generate a login token
    const token = crypto.randomBytes(32).toString("hex");

    this.activeTokens.set(token, { userId, expiresAt: now + sessionSeconds * 1_000 });
    return token;
  }

  // Get the user ID associated with a login token
  getUserId(token) {
    const session = this.activeTokens.get(token);
    if (session && session.expiresAt > Date.now()) return session.userId;
    this.activeTokens.delete(token);
  }

  // Use the browser's session cookie to find the signed-in account.
  getRequestUser(req) {
    const cookies = (req.headers.cookie || "").split(";");
    for (const cookie of cookies) {
      const part = cookie.trim();
      if (part.startsWith("session=")) {
        const token = part.slice("session=".length);
        const userId = this.getUserId(token);
        if (userId) return this.userManager.findById(userId);
        return;
      }
    }
  }

  logout(token) {
    this.activeTokens.delete(token);
  }

  cookie(token) {
    const maxAge = token ? sessionSeconds : 0;
    return `session=${token ?? ""}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
  }
}

module.exports = Authentication;
