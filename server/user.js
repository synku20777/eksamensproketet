class User {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.email = data.email;
    this.password = data.password ?? data.passwordHash;
    this.role = data.role;
    this.farmId = data.farmId;
  }
}

module.exports = User;
