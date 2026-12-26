/* Program registry for the health system shell (Today, Library, restore).
   One entry per program folder. Adding a program = one entry here + its folder.
   `sync` is the workout-sync slug the program posts under; `storageKey` is its localStorage key.
   `family: true` marks a kid program (it may take a Family slot, outside the cap).
   `role` is the default role on first run; the user's choice lives in library_v1.
   `viewOnly: true` (Ryan, 2026-11-09): a program shown to follow, not to train. It sits in its own
   Library group with no role, never feeds Today, Gaps or Progress, has no `sync`, and its page
   logs nothing on this build (HS.owner). Used for Alicia's Women's Program; her logs stay on her phone. */
window.PROGRAMS = [
  { slug: "father-son", name: "Father & Son Strength", short: "Father & Son", mono: "F&S", color: "#4338CA",
    by: "With Porter", meta: "12 weeks · Mon upper · Wed lower", family: true, role: "family",
    storageKey: "father_son_v1", sync: "father-son", cat: "strength" },
  { slug: "daughter", name: "Her program", short: "Her program", mono: "HER", color: "#A21CAF",
    by: "Daughter", meta: "Not built yet", family: true, role: "family", placeholder: true, cat: "strength" },
  { slug: "tfm-1", name: "The Functional Method 1.0", short: "TFM 1.0", mono: "TF1", color: "#0E7490",
    by: "JTM Fit · John Madsen", meta: "8 weeks · 4 to 6 days · 60 to 75 min", role: "mine",
    storageKey: "tfm1_v1", sync: "tfm-1", cat: "strength" },
  { slug: "tfm-2", name: "The Functional Method 2.0", short: "TFM 2.0", mono: "TF2", color: "#B91C1C",
    by: "JTM Fit · John Madsen", meta: "8 weeks · 6 days", role: "pool",
    storageKey: "tfm2_v1", sync: "tfm-2", cat: "strength" },
  { slug: "ppl", name: "6-Day PPL", short: "PPL", mono: "PPL", color: "#BE185D",
    by: "Anyman Fitness · Jason Helmes", meta: "Open-ended · 6 days · 45 min", role: "pool",
    storageKey: "ppl_v1", sync: "ppl", cat: "strength" },
  { slug: "athletic-af", name: "Athletic AF", short: "Athletic AF", mono: "AAF", color: "#C2410C",
    by: "Strength and conditioning", meta: "5 phases + week 17 · PR tracking", role: "pool",
    storageKey: "athleticAF.v1", sync: "athletic-af", cat: "strength" },
  { slug: "kb-shred", name: "KB Shred", short: "KB Shred", mono: "KB", color: "#047857",
    by: "Adam Gooch", meta: "8 weeks · 4 days · kettlebell", role: "pool",
    storageKey: "kb_shred_v1", sync: "kb-shred", cat: "conditioning" },
  { slug: "kb-circuits", name: "KB Circuits", short: "KB Circuits", mono: "KBC", color: "#B4532A",
    by: "Adam Gooch", meta: "Open-ended · one-bell circuits from X · ~30 min", role: "pool", travel: true,
    storageKey: "kb_circuits_v1", sync: "kb-circuits", cat: "conditioning" },
  { slug: "hyrox", name: "Hyrox Home Engine", short: "Hyrox", mono: "HYX", color: "#A16207",
    by: "Home gym Hyrox build", meta: "12 weeks · 4 days", role: "pool",
    storageKey: "hyrox_home_v1", sync: "hyrox", cat: "conditioning" },
  { slug: "full-body-aesthetics", name: "Full Body Aesthetics - Chalk", short: "FBA", mono: "FBA", color: "#6D28D9",
    by: "Chalk · Ryan Fischer", meta: "4-week cycles · rep-max main lift, accessories, scored closer · lift Mon Tue Thu Fri", role: "pool",
    storageKey: "fba_v2", sync: "full-body-aesthetics", cat: "strength" },
  { slug: "dumbbells-only", name: "Dumbbells Only - Chalk", short: "Dumbbells", mono: "DBO", color: "#0F766E",
    by: "Chalk · Ryan Fischer", meta: "12 weeks · 56 sessions · A/B · 4010 tempo → supersets → tri-sets", role: "pool", travel: true,
    storageKey: "dbo_v1", sync: "dumbbells-only", cat: "strength" },
  { slug: "full-body-3-day", name: "Full Body (3 Day Split) - Chalk", short: "Full Body 3", mono: "FB3", color: "#475569",
    by: "Chalk · Ryan Fischer", meta: "8 weeks · 24 sessions · Day 1/2/3 · barbell, cable, machine", role: "pool",
    storageKey: "fb3_v1", sync: "full-body-3-day", cat: "strength" },
  { slug: "bodyweight", name: "Bodyweight - Chalk", short: "Bodyweight", mono: "BW", color: "#4338CA",
    by: "Chalk · Ryan Fischer", meta: "12 weeks · 3 to 6 days a week · no equipment · Round Races in block 3", role: "pool", travel: true,
    storageKey: "cbw_v1", sync: "bodyweight", cat: "strength" },
  { slug: "dumbbells-4-day", name: "Dumbbells 4 Day - Chalk", short: "Dumbbells 4", mono: "DB4", color: "#A21CAF",
    by: "Chalk · Ryan Fischer", meta: "12 weeks · 4 days · lower, upper, lower, upper · Round Races in block 3", role: "pool", travel: true,
    storageKey: "db4_v1", sync: "dumbbells-4-day", cat: "strength" },
  { slug: "chalk-engine", name: "The Engine - Chalk", short: "The Engine", mono: "ENG", color: "#0E7490",
    by: "Chalk · Ryan Fischer", meta: "50 conditioning workouts, any order · rower, bike, run or swim · guided timer", role: "pool",
    storageKey: "chalk_engine_v1", sync: "chalk-engine", cat: "conditioning" },
  { slug: "powerjacked", name: "POWERJACKED - Chalk", short: "PowerJacked", mono: "PJ", color: "#65A30D",
    by: "Chalk · Ryan Fischer", meta: "Hybrid strength + speed · Lower, Push, Sprint & Pull, Lower, Upper · 4-week blocks", role: "pool",
    storageKey: "pj_v1", sync: "powerjacked", cat: "strength" },
  { slug: "womens-program", name: "Women's Program - Chalk", short: "Women's Program", mono: "WP", color: "#BE185D",
    by: "Alicia's program · Chalk", meta: "View only · Lower, Upper, Lower, Upper · 4-week blocks", role: "pool", viewOnly: true,
    storageKey: "wp_v1", cat: "strength" },
  { slug: "hotel", name: "Hotel Workouts", short: "Hotel", mono: "HTL", color: "#1D4ED8",
    by: "Madsen upper and lower splits", meta: "Travel swap · DB and bodyweight", role: "pool", travel: true,
    storageKey: "madsen_split_v1", sync: "hotel", cat: "strength" },
  { slug: "achilles", name: "Achilles Rebuild", short: "Achilles", mono: "ACH", color: "#9A3412",
    by: "Tendon rehab", meta: "12 weeks · 3 days", role: "finished",
    storageKey: "achilles_program_v1", sync: "achilles", cat: "rehab" }
];

/* Stores that are not programs but sync and restore the same way. */
window.EXTRA_STORES = [
  { sync: "nutrition", storageKey: "nutrition_v1", name: "Fuel" },
  { sync: "library", storageKey: "library_v1", name: "Library settings" },
  { sync: "stack", storageKey: "stack_v1", name: "Stacks" }
];
