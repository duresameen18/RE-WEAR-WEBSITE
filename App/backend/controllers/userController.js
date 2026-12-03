import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import User from "../models/user.js";
import { signAccessToken } from "../utils/tokens.js";

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    shopName: user.shopName,
    role: user.role,
    status: user.status,
    moderationReason: user.moderationReason,
  };
}

export async function addUser(req, res) {
  try {
    const { name, email, password, phone = "", shopName = "", role } = req.body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.trim().length > 80 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128 ||
      !["buyer", "seller"].includes(role)
    ) {
      return res.status(400).json({ message: "Enter valid account details and choose a buyer or seller role." });
    }

    const user = await User.create({
      id: randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      phone: typeof phone === "string" ? phone.trim() : "",
      shopName: typeof shopName === "string" ? shopName.trim() : "",
      passwordHash: await bcrypt.hash(password, 12),
      role,
    });
    return res.status(201).json({
      message: "Account created successfully.",
      accessToken: signAccessToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    console.error("Could not save account:", error.message);
    return res.status(500).json({ message: "The account could not be saved." });
  }
}

export async function loginUser(req, res) {
  const normalizedEmail = typeof req.body.email === "string"
    ? req.body.email.trim().toLowerCase()
    : "";
  const password = req.body.password;
  if (!normalizedEmail || typeof password !== "string" || password.length > 128) {
    return res.status(400).json({ message: "Enter a valid email address and password." });
  }

  try {
    const user = await User.findOne({ email: normalizedEmail })
      .select("+passwordHash");
    if (!user || user.status !== "active") {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }
    if (req.body.role && user.role !== req.body.role) {
      return res.status(403).json({ message: `This account is not registered as a ${req.body.role}.` });
    }

    return res.json({
      message: "Signed in successfully.",
      accessToken: signAccessToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Could not sign in:", error.message);
    return res.status(500).json({ message: "The account could not be signed in." });
  }
}

export function getCurrentUser(req, res) {
  return res.json({ user: publicUser(req.user) });
}

export async function logoutUser(req, res) {
  try {
    if (req.user) {
      await User.updateOne({ id: req.user.id }, { $inc: { tokenVersion: 1 } });
    }
    return res.json({ message: "Signed out successfully." });
  } catch (error) {
    console.error("Could not sign out:", error.message);
    return res.status(500).json({ message: "The account could not be signed out." });
  }
}

export async function changePassword(req, res) {
  const currentPassword = req.body.currentPassword;
  const newPassword = req.body.newPassword;

  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    newPassword.length < 8 ||
    newPassword.length > 128
  ) {
    return res.status(400).json({
      message: "Enter your current password and a new password of 8 to 128 characters.",
    });
  }

  try {
    const user = await User.findOne({ id: req.user.id }).select("+passwordHash");
    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    const passwordMatches = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Your current password is incorrect." });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.tokenVersion += 1;
    await user.save();

    return res.json({
      message: "Password changed successfully. Please sign in again.",
    });
  } catch (error) {
    console.error("Could not change password:", error.message);
    return res.status(500).json({ message: "The password could not be changed." });
  }
}

export async function initializeAdminUser() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email && !password) return;
  if (!email || typeof password !== "string" || password.length < 12) {
    throw new Error("Set both ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("ADMIN_EMAIL must be a valid email address.");
  }

  const existingUser = await User.findOne({ email }).select("+passwordHash");
  if (existingUser && existingUser.role !== "admin") {
    throw new Error("ADMIN_EMAIL is already assigned to a non-admin account.");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  if (existingUser) {
    existingUser.passwordHash = passwordHash;
    existingUser.tokenVersion += 1;
    await existingUser.save();
    return;
  }
  await User.create({
    id: randomUUID(),
    name: process.env.ADMIN_NAME?.trim() || "RE-WEAR Admin",
    email,
    passwordHash,
    role: "admin",
  });
}

export async function getUsers(req, res) {
  try {
    const users = await User.find();
    return res.json(users);
  } catch (error) {
    console.error("Could not load accounts:", error.message);
    return res.status(500).json({ message: "Accounts could not be loaded." });
  }
}

export async function getUser(req, res) {
  try {
    const user = await User.findOne({ id: req.params.id });
    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }
    if (req.user.role !== "admin" && req.user.id !== user.id) {
      return res.status(403).json({ message: "You do not have permission to view this account." });
    }
    return res.json(publicUser(user));
  } catch (error) {
    console.error("Could not load account:", error.message);
    return res.status(500).json({ message: "The account could not be loaded." });
  }
}

export async function updateUser(req, res) {
  const isAdmin = req.user.role === "admin";
  if (!isAdmin && req.user.id !== req.params.id) {
    return res.status(403).json({ message: "You do not have permission to update this account." });
  }
  const updates = isAdmin
    ? {
        name: req.body.name,
        phone: req.body.phone,
        shopName: req.body.shopName,
        status: req.body.status,
        moderationReason: req.body.moderationReason,
      }
    : {
        name: req.body.name,
        phone: req.body.phone,
        shopName: req.body.shopName,
      };
  Object.keys(updates).forEach((key) => {
    if (updates[key] === undefined) delete updates[key];
  });

  try {
    const user = await User.findOneAndUpdate(
      { id: req.params.id },
      updates,
      { new: true, runValidators: true },
    );
    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }
    return res.json({ message: "Account updated successfully.", user: publicUser(user) });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: error.message });
    }
    console.error("Could not update account:", error.message);
    return res.status(500).json({ message: "The account could not be updated." });
  }
}

export async function deleteUser(req, res) {
  try {
    const user = await User.findOneAndDelete({ id: req.params.id });
    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }
    return res.json({ message: "Account deleted successfully." });
  } catch (error) {
    console.error("Could not delete account:", error.message);
    return res.status(500).json({ message: "The account could not be deleted." });
  }
}
