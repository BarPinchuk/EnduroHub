import "dotenv/config";
import mongoose from "mongoose";
import { pathToFileURL } from "node:url";
import connectDB from "../config/db.js";
import Activity from "../models/Activity.js";

export const activityTemplates = [
  {
    title: "Zone 2 Aerobic Base Run",
    sport: "run",
    description:
      "Steady, conversational-pace run to build aerobic efficiency and capillary density.",
    isTemplate: true,
    steps: [
      {
        type: "warmup",
        durationSec: 600,
        targetZone: 1,
        notes: "Easy jog to loosen legs and raise heart rate gradually",
      },
      {
        type: "active",
        durationSec: 1800,
        targetZone: 2,
        notes: "Steady aerobic pace, focus on relaxed cadence",
      },
      {
        type: "cooldown",
        durationSec: 300,
        targetZone: 1,
        notes: "Easy jog or brisk walk to bring heart rate down",
      },
    ],
  },
  {
    title: "VO2 Max 4x4m Intervals",
    sport: "run",
    description:
      "Classic Norwegian 4x4 high-intensity intervals to raise maximal aerobic capacity.",
    isTemplate: true,
    steps: [
      {
        type: "warmup",
        durationSec: 900,
        targetZone: 2,
        notes: "Easy jog finishing with 3-4 short strides",
      },
      {
        type: "interval",
        notes: "Keep effort hard but repeatable across all 4 reps",
        interval: {
          reps: 4,
          work: {
            durationSec: 240,
            targetZone: 5,
            notes: "Hard 3K-5K effort, strong upright posture",
          },
          rest: {
            durationSec: 180,
            targetZone: 1,
            notes: "Light jog recovery between reps",
          },
        },
      },
      {
        type: "cooldown",
        durationSec: 300,
        targetZone: 1,
        notes: "Easy jog and light leg shakeout",
      },
    ],
  },
  {
    title: "Lactate Threshold Tempo Run",
    sport: "run",
    description:
      "Sustained comfortably hard block to push up lactate threshold pace.",
    isTemplate: true,
    steps: [
      {
        type: "warmup",
        durationSec: 600,
        targetZone: 2,
        notes: "Progressive easy jog to settle into rhythm",
      },
      {
        type: "active",
        durationSec: 1200,
        targetZone: 4,
        notes: "Steady threshold pace (~1-hour race effort), controlled breathing",
      },
      {
        type: "recovery",
        durationSec: 300,
        targetZone: 1,
        notes: "Very easy jog to clear lactate",
      },
      {
        type: "cooldown",
        durationSec: 600,
        targetZone: 1,
        notes: "Relaxed easy jog to finish",
      },
    ],
  },
  {
    title: "Sweet Spot 3x10m Bike",
    sport: "bike",
    description:
      "Sub-threshold cycling intervals (88-94% FTP) for high aerobic stimulus with manageable fatigue.",
    isTemplate: true,
    steps: [
      {
        type: "warmup",
        durationSec: 600,
        targetZone: 2,
        notes: "High-cadence spin (90+ rpm) with gradual resistance build",
      },
      {
        type: "interval",
        notes: "Stay seated and hold smooth power throughout each block",
        interval: {
          reps: 3,
          work: {
            durationSec: 600,
            targetZone: 4,
            notes: "Steady 88-94% FTP, 85-95 rpm cadence",
          },
          rest: {
            durationSec: 300,
            targetZone: 1,
            notes: "Easy spinning in a light gear, hydrate",
          },
        },
      },
      {
        type: "cooldown",
        durationSec: 600,
        targetZone: 1,
        notes: "Light gear spin down",
      },
    ],
  },
  {
    title: "Endurance Zone 2 Long Ride",
    sport: "bike",
    description:
      "Long steady aerobic ride to develop fat oxidation, muscular endurance, and nutrition habits.",
    isTemplate: true,
    steps: [
      {
        type: "warmup",
        durationSec: 600,
        targetZone: 1,
        notes: "Easy spin to warm up knees and hips",
      },
      {
        type: "active",
        durationSec: 4200,
        targetZone: 2,
        notes: "Steady aerobic effort; avoid surging on climbs, fuel every 30 min",
      },
      {
        type: "cooldown",
        durationSec: 600,
        targetZone: 1,
        notes: "Easy spin to flush legs",
      },
    ],
  },
  {
    title: "Over-Under Threshold Intervals",
    sport: "bike",
    description:
      "Alternating slightly above and below threshold to train lactate clearance under load.",
    isTemplate: true,
    steps: [
      {
        type: "warmup",
        durationSec: 720,
        targetZone: 2,
        notes: "Easy spin including two 30s cadence builds",
      },
      {
        type: "interval",
        notes: "Within each 6-min rep, alternate 2 min at 95% FTP and 1 min at 105% FTP",
        interval: {
          reps: 4,
          work: {
            durationSec: 360,
            targetZone: 4,
            notes: "Controlled over-unders, keep upper body relaxed",
          },
          rest: {
            durationSec: 180,
            targetZone: 1,
            notes: "Easy spin recovery between sets",
          },
        },
      },
      {
        type: "cooldown",
        durationSec: 480,
        targetZone: 1,
        notes: "Easy spin to bring heart rate down",
      },
    ],
  },
  {
    title: "Freestyle Aerobic 10x100m Swim",
    sport: "swim",
    description:
      "Structured 100m repeats to build aerobic swim consistency and clean stroke mechanics.",
    isTemplate: true,
    steps: [
      {
        type: "warmup",
        durationSec: 600,
        targetZone: 1,
        notes: "Easy freestyle mixed with pull buoy and catch-up drills",
      },
      {
        type: "interval",
        notes: "Hold even splits from rep 1 to rep 10",
        interval: {
          reps: 10,
          work: {
            durationSec: 105,
            targetZone: 3,
            notes: "100m steady aerobic freestyle, focus on high-elbow catch",
          },
          rest: {
            durationSec: 15,
            targetZone: 1,
            notes: "Brief wall rest, check pace clock",
          },
        },
      },
      {
        type: "cooldown",
        durationSec: 600,
        targetZone: 1,
        notes: "Easy backstroke and relaxed freestyle",
      },
    ],
  },
  {
    title: "Threshold Cruise 4x400m Swim",
    sport: "swim",
    description:
      "Critical Swim Speed (CSS) 400m repeats for race-pace endurance in the pool or open water.",
    isTemplate: true,
    steps: [
      {
        type: "warmup",
        durationSec: 600,
        targetZone: 2,
        notes: "Easy freestyle plus 4x50m build lengths",
      },
      {
        type: "interval",
        notes: "Aim for negative or even splits across the 400m blocks",
        interval: {
          reps: 4,
          work: {
            durationSec: 420,
            targetZone: 4,
            notes: "400m at CSS/threshold pace, steady bilateral breathing",
          },
          rest: {
            durationSec: 60,
            targetZone: 1,
            notes: "Relaxed wall recovery",
          },
        },
      },
      {
        type: "cooldown",
        durationSec: 480,
        targetZone: 1,
        notes: "Easy loose freestyle and sculling",
      },
    ],
  },
  {
    title: "Lower Body & Core Runner Strength",
    sport: "strength",
    description:
      "Unilateral leg and core strength session to improve running economy and prevent injury.",
    isTemplate: true,
    steps: [
      {
        type: "warmup",
        durationSec: 480,
        targetZone: 1,
        notes: "Dynamic hip mobility, leg swings, and glute bridges",
      },
      {
        type: "interval",
        notes: "Move with controlled tempo rather than rushing reps",
        interval: {
          reps: 4,
          work: {
            durationSec: 180,
            targetZone: 3,
            notes: "Single-leg RDLs, Bulgarian split squats, calf raises, plank",
          },
          rest: {
            durationSec: 60,
            targetZone: 1,
            notes: "Rest and shake out legs between rounds",
          },
        },
      },
      {
        type: "active",
        durationSec: 600,
        targetZone: 2,
        notes: "Core stability circuit: dead bugs, side planks, bird-dogs",
      },
      {
        type: "cooldown",
        durationSec: 360,
        targetZone: 1,
        notes: "Static stretching for hip flexors, hamstrings, and calves",
      },
    ],
  },
  {
    title: "Full Body Endurance Maintenance Strength",
    sport: "strength",
    description:
      "Balanced compound strength circuit to maintain power and posture during heavy training blocks.",
    isTemplate: true,
    steps: [
      {
        type: "warmup",
        durationSec: 600,
        targetZone: 1,
        notes: "Band pull-aparts, thoracic rotations, bodyweight squats",
      },
      {
        type: "interval",
        notes: "Use moderate weights leaving 2-3 reps in reserve",
        interval: {
          reps: 3,
          work: {
            durationSec: 360,
            targetZone: 3,
            notes: "Goblet squats, push-ups, dumbbell rows, weighted step-ups",
          },
          rest: {
            durationSec: 120,
            targetZone: 1,
            notes: "Full recovery between rounds",
          },
        },
      },
      {
        type: "recovery",
        durationSec: 300,
        targetZone: 1,
        notes: "Easy mobility walk and controlled nasal breathing",
      },
      {
        type: "cooldown",
        durationSec: 360,
        targetZone: 1,
        notes: "Full-body stretching and light foam rolling",
      },
    ],
  },
];

export async function seedActivityTemplates() {
  await connectDB();

  try {
    let created = 0;
    let updated = 0;

    for (const template of activityTemplates) {
      // Save through Mongoose documents so pre("validate") checks run and plannedDurationSec is computed
      const existing = await Activity.findOne({
        isTemplate: true,
        title: template.title,
      });

      if (existing) {
        existing.set(template);
        await existing.save();
        updated += 1;
      } else {
        await Activity.create(template);
        created += 1;
      }
    }

    console.log(
      `Seeded ${activityTemplates.length} activity templates (${created} created, ${updated} updated)`,
    );
  } finally {
    await mongoose.connection.close();
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  seedActivityTemplates().catch((error) => {
    console.error("Failed to seed activity templates:", error.message);
    process.exit(1);
  });
}
