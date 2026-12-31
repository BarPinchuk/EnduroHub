import mongoose from "mongoose";

const targetZoneField = {
  type: Number,
  min: [1, "Target zone must be between 1 and 5"],
  max: [5, "Target zone must be between 1 and 5"],
  default: null,
  validate: {
    validator: (value) => value == null || Number.isInteger(value),
    message: "Target zone must be an integer between 1 and 5",
  },
};

const intervalSchema = new mongoose.Schema(
  {
    reps: {
      type: Number,
      required: [true, "Interval reps are required"],
      min: 1,
      validate: {
        validator: function (value) {
          return typeof value === "number" && Number.isInteger(value);
        },
        message: "Reps is not a valid number",
      },
    },
    work: {
      durationSec: {
        type: Number,
        required: [true, "Work duration is required"],
        min: [1, "Work duration must be at least 1 second"],
      },
      targetZone: targetZoneField,
      notes: { type: String, trim: true, default: "" },
    },
    rest: {
      durationSec: {
        type: Number,
        min: [0, "Rest duration cannot be negative"],
        default: 0,
      },
      targetZone: targetZoneField,
      notes: { type: String, trim: true, default: "" },
    },
  },
  { _id: false },
);

const stepSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["warmup", "interval", "active", "cooldown", "recovery"],
    required: [true, "Step type is required"],
  },
  durationSec: {
    type: Number,
    min: [1, "Step duration must be at least 1 second"],
  },
  targetZone: targetZoneField,
  notes: { type: String, trim: true, default: "" },
  interval: { type: intervalSchema, default: undefined },
});

// Enforce mutual exclusivity: interval steps use `interval` (not top-level duration/zone),
// while all other step types require `durationSec` and cannot include `interval`.
stepSchema.pre("validate", function () {
  if (this.type === "interval") {
    if (!this.interval) {
      this.invalidate(
        "interval",
        "Interval details are required for interval steps",
      );
    }
    if (this.durationSec != null) {
      this.invalidate(
        "durationSec",
        "Interval steps must not have a top-level durationSec",
      );
    }
    if (this.targetZone != null) {
      this.invalidate(
        "targetZone",
        "Set targetZone on interval work/rest instead of the step",
      );
    }
  } else {
    if (this.durationSec == null) {
      this.invalidate("durationSec", "Step duration is required");
    }
    if (this.interval != null) {
      this.invalidate(
        "interval",
        "Only interval steps can have interval details",
      );
    }
  }
});

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    title: {
      type: String,
      required: [true, "Activity title is required"],
      trim: true,
    },
    sport: {
      type: String,
      enum: ["run", "bike", "swim", "strength"],
      required: [true, "Sport is required"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    isTemplate: {
      type: Boolean,
      default: false,
    },
    scheduledDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["planned", "completed", "skipped"],
      default: "planned",
    },
    steps: {
      type: [stepSchema],
      default: [],
    },
    plannedDurationSec: {
      type: Number,
      min: [0, "Planned duration cannot be negative"],
      default: 0,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    actual: {
      durationSec: {
        type: Number,
        min: [0, "Actual duration cannot be negative"],
        default: null,
      },
      distanceMeters: {
        type: Number,
        min: [0, "Actual distance cannot be negative"],
        default: null,
      },
      avgHr: {
        type: Number,
        min: [0, "Average HR cannot be negative"],
        default: null,
      },
      avgPower: {
        type: Number,
        min: [0, "Average power cannot be negative"],
        default: null,
      },
      // 1-5 subjective feel scale (1 = Weak, 3 = Normal, 5 = Strong)
      feel: {
        type: Number,
        min: [1, "Feel must be between 1 and 5"],
        max: [5, "Feel must be between 1 and 5"],
        default: null,
        validate: {
          validator: (value) => value == null || Number.isInteger(value),
          message: "Feel must be an integer between 1 and 5",
        },
      },
      notes: {
        type: String,
        trim: true,
        default: "",
      },
    },
  },
  { timestamps: true },
);

activitySchema.pre("validate", function () {
  // Public templates are seeded globally (no owner, date, or logged results),
  // whereas personal activities always require both a user and a scheduledDate.
  if (this.isTemplate) {
    if (this.user != null) {
      this.invalidate("user", "Templates cannot belong to a specific user");
    }
    if (this.scheduledDate != null) {
      this.invalidate(
        "scheduledDate",
        "Templates cannot have a scheduled date",
      );
    }
    if (this.status !== "planned") {
      this.invalidate(
        "status",
        "Templates cannot be marked completed or skipped",
      );
    }
    if (this.completedAt != null) {
      this.invalidate(
        "completedAt",
        "Templates cannot have a completedAt date",
      );
    }

    const actual = this.actual;
    const hasActualResults =
      actual &&
      (actual.durationSec != null ||
        actual.distanceMeters != null ||
        actual.avgHr != null ||
        actual.avgPower != null ||
        actual.feel != null ||
        (typeof actual.notes === "string" && actual.notes.trim().length > 0));

    if (hasActualResults) {
      this.invalidate("actual", "Templates cannot have actual results");
    }
  } else {
    if (!this.user) {
      this.invalidate("user", "User is required for non-template activities");
    }
    if (!this.scheduledDate) {
      this.invalidate(
        "scheduledDate",
        "Scheduled date is required for non-template activities",
      );
    }
  }

  // Auto-calculate total planned duration from steps when steps exist.
  // Optional chaining guards against malformed subdocs because parent validation runs first.
  if (this.steps.length > 0) {
    let totalSec = 0;
    for (const step of this.steps) {
      if (step.type === "interval") {
        const reps = step.interval?.reps ?? 0;
        const workSec = step.interval?.work?.durationSec ?? 0;
        const restSec = step.interval?.rest?.durationSec ?? 0;
        totalSec += reps * (workSec + restSec);
      } else {
        totalSec += step.durationSec ?? 0;
      }
    }
    this.plannedDurationSec = totalSec;
  }
});

// Compound indexes for user calendar lookups and the public templates library
activitySchema.index({ user: 1, scheduledDate: 1 });
activitySchema.index({ isTemplate: 1, sport: 1 });

const Activity = mongoose.model("Activity", activitySchema);

export default Activity;
