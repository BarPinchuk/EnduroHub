import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    idNumber: {
      type: String,
      required: [true, "ID number is required"],
      unique: true,
      trim: true,
      validate: {
        validator: function (id) {
          if (typeof id !== "string" || !/^\d{9}$/.test(id)) return false;

          const digits = id.split("").map(Number);
          let sum = 0;

          for (let i = 0; i < 8; i++) {
            let step = digits[i] * ((i % 2) + 1);
            if (step > 9) {
              step -= 9;
            }
            sum += step;
          }

          const expectedCheckDigit = (10 - (sum % 10)) % 10;
          return expectedCheckDigit === digits[8];
        },
        message: "Israeli ID is not valid",
      },
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [
        /^05\d-?\d{7}$/,
        "Please provide a valid Israeli phone number (05X-XXXXXXX)",
      ],
    },
    birthDate: {
      type: Date,
      required: [true, "Birth date is required"],
      validate: {
        validator: function (value) {
          return value <= new Date();
        },
        message: "Birth date cannot be in the future.",
      },
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    trainingZones: {
      ftp: { type: Number, min: 0, default: null },
      maxHr: { type: Number, min: 0, default: null },
      thresholdHr: { type: Number, min: 0, default: null },
      thresholdPaceSecPerKm: { type: Number, min: 0, default: null },
    },
  },
  { timestamps: true },
);

// Hash password before saving only if it was created or changed
userSchema.pre("save", async function() {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Compare a plain-text password with the stored bcrypt hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
