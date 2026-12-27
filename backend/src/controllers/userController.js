import User from "../models/User.js";

// GET /api/users/me
export async function getMe(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User found", user });
  } catch (error) {
    res.status(500).json({ message: "Couldn't get User" });
  }
}

// PATCH /api/users/me
export async function updateMe(req, res) {
  try {
    // Allowlist only editable profile fields to prevent mass assignment
    const updates = {};
    const fields = ["name", "phone"];
    const zones = ["ftp", "maxHr", "thresholdHr", "thresholdPaceSecPerKm"];

    for (const field of fields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    if (req.body["trainingZones"] !== undefined && req.body["trainingZones"] !== null){
      for (const zone of zones){
        if (req.body["trainingZones"][zone] !== undefined) updates[`trainingZones.${zone}`] = req.body["trainingZones"][zone];
      }
    }

    if (Object.keys(updates).length === 0)
      return res.status(400).json({ message: "No fields to update" });

    const updatedUser = await User.findByIdAndUpdate(req.user.id, updates, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!updatedUser)
      return res.status(404).json({ message: "User not found" });

    res
      .status(200)
      .json({ message: "Successfully updated user", user: updatedUser });
  } catch (error) {
    // Mongoose schema validation error
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }

    res.status(500).json({ message: "Couldn't update User" });
  }
}

// DELETE /api/users/me
export async function deleteMe(req, res) {
  try {
    const user = await User.findByIdAndDelete(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User deleted successfully", user });
  } catch (error) {
    res.status(500).json({ message: "Couldn't delete User" });
  }
}
