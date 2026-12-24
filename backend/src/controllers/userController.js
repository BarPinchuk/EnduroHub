import User from "../models/User.js";

export async function getMe(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User found", user});
  } catch (error) {
    res.status(500).json({ message: "Couldn't get User" });
  }
}
