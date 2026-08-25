const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userRepository = require("../users/user.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { jwtSecret, jwtExpiresIn } = require("../../config/env");
const { ROLES } = require("../../config/constants");

function toPublicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, jwtSecret, {
    expiresIn: jwtExpiresIn,
  });
}

async function register({ name, email, password }, meta = {}) {
  const existing = await userRepository.findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 400);
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await userRepository.create({
    name,
    email,
    passwordHash,
    role: ROLES.CUSTOMER,
  });
  await auditService.log({
    actorId: user._id,
    action: "USER_REGISTER",
    entity: "User",
    entityId: user._id,
    after: toPublicUser(user),
    ip: meta.ip,
  });
  const token = signToken(user);
  return { user: toPublicUser(user), token };
}

async function login({ email, password }, meta = {}) {
  const user = await userRepository.findByEmailWithPassword(email);
  if (!user || !user.isActive) {
    throw new AppError("Invalid email or password", 401);
  }
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    throw new AppError("Invalid email or password", 401);
  }
  await auditService.log({
    actorId: user._id,
    action: "USER_LOGIN",
    entity: "User",
    entityId: user._id,
    ip: meta.ip,
  });
  return { user: toPublicUser(user), token: signToken(user) };
}

async function me(userId) {
  const user = await userRepository.findById(userId);
  if (!user) throw new AppError("User not found", 404);
  return toPublicUser(user);
}

module.exports = { register, login, me, toPublicUser };
