import User from "../models/User.js";
import { verifyGoogleCredential } from "../services/google.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/token.js";

function authResponse(user) {
  return {
    token: signToken(user),
    user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar, authProvider: user.authProvider, progress: user.progress }
  };
}

export const signup = asyncHandler(async (req, res) => {
  const existing = await User.findOne({ email: req.body.email });
  if (existing) return res.status(409).json({ message: "Email is already registered" });
  const user = await User.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    authProvider: "local"
  });
  res.status(201).json(authResponse(user));
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select("+password");
  if (user?.authProvider === "google" && !user.password) {
    return res.status(400).json({ message: "Use Google login for this account" });
  }
  if (!user || !(await user.matchPassword(req.body.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  res.json(authResponse(user));
});

export const googleLogin = asyncHandler(async (req, res) => {
  const profile = await verifyGoogleCredential(req.body.credential);
  let user = await User.findOne({ email: profile.email });

  if (!user) {
    user = await User.create({
      name: profile.name,
      email: profile.email,
      googleId: profile.googleId,
      avatar: profile.avatar,
      authProvider: "google"
    });
  } else {
    user = await User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          googleId: user.googleId || profile.googleId,
          avatar: profile.avatar || user.avatar,
          authProvider: user.authProvider === "local" ? "local" : "google"
        }
      },
      { new: true, runValidators: false }
    );
  }

  res.json(authResponse(user));
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
