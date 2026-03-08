import * as poseDetection from "@tensorflow-models/pose-detection";
import "@tensorflow/tfjs-backend-webgl";
import * as tf from "@tensorflow/tfjs";

// ── Keypoint indices ────────────────────────────────────────────────────────
const KP = {
  NOSE: 0,
  LEFT_EYE: 1,  RIGHT_EYE: 2,
  LEFT_EAR: 3,  RIGHT_EAR: 4,
  LEFT_SHOULDER: 5,  RIGHT_SHOULDER: 6,
  LEFT_ELBOW: 7,     RIGHT_ELBOW: 8,
  LEFT_WRIST: 9,     RIGHT_WRIST: 10,
  LEFT_HIP: 11,      RIGHT_HIP: 12,
  LEFT_KNEE: 13,     RIGHT_KNEE: 14,
  LEFT_ANKLE: 15,    RIGHT_ANKLE: 16,
};

// ── Skeleton connections [from, to, color] ──────────────────────────────────
export const SKELETON_CONNECTIONS: [number, number, string][] = [
  // Face
  [0, 1, "#facc15"], [0, 2, "#facc15"],
  [1, 3, "#facc15"], [2, 4, "#facc15"],
  // Torso
  [5, 6, "#e2e8f0"], [5, 11, "#e2e8f0"], [6, 12, "#e2e8f0"], [11, 12, "#e2e8f0"],
  // Left arm (blue)
  [5, 7, "#60a5fa"], [7, 9, "#60a5fa"],
  // Right arm (green)
  [6, 8, "#34d399"], [8, 10, "#34d399"],
  // Left leg (purple)
  [11, 13, "#a78bfa"], [13, 15, "#a78bfa"],
  // Right leg (orange)
  [12, 14, "#fb923c"], [14, 16, "#fb923c"],
];

// Draw skeleton on an existing canvas context.
// keypoints are in srcW × srcH space; ctx.canvas is the destination.
export function drawPoseOnCanvas(
  ctx: CanvasRenderingContext2D,
  keypoints: poseDetection.Keypoint[],
  srcW: number,
  srcH: number
): void {
  const scaleX = ctx.canvas.width / srcW;
  const scaleY = ctx.canvas.height / srcH;

  // Lines
  for (const [a, b, color] of SKELETON_CONNECTIONS) {
    const kpA = keypoints[a];
    const kpB = keypoints[b];
    if (!kpA || !kpB || (kpA.score ?? 0) < 0.25 || (kpB.score ?? 0) < 0.25) continue;
    ctx.beginPath();
    ctx.moveTo(kpA.x * scaleX, kpA.y * scaleY);
    ctx.lineTo(kpB.x * scaleX, kpB.y * scaleY);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // Dots
  for (const kp of keypoints) {
    if ((kp.score ?? 0) < 0.25) continue;
    ctx.beginPath();
    ctx.arc(kp.x * scaleX, kp.y * scaleY, 5, 0, 2 * Math.PI);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#a78bfa";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// ── Types ───────────────────────────────────────────────────────────────────
export type ExerciseType =
  | "squat" | "deadlift" | "bench_press" | "overhead_press"
  | "lunges" | "barbell_row" | "pull_ups" | "push_ups"
  | "leg_press" | "romanian_deadlift" | "other";

export interface AnalysisResult {
  repCount: number;
  formScore: number;
  rangeOfMotionRating: "Poor" | "Fair" | "Good" | "Excellent";
  stabilityScore: number;
  symmetryScore: number;
  safetyWarnings: string[];
  correctionTips: string[];
  metrics: Record<string, number>;
}

// ── Model singleton ─────────────────────────────────────────────────────────
let detector: poseDetection.PoseDetector | null = null;

export async function loadMoveNet(): Promise<poseDetection.PoseDetector> {
  if (detector) return detector;
  await tf.ready();
  detector = await poseDetection.createDetector(
    poseDetection.SupportedModels.MoveNet,
    { modelType: poseDetection.movenet.modelType.SINGLEPOSE_THUNDER }
  );
  return detector;
}

// ── Math helpers ─────────────────────────────────────────────────────────────
function calcAngle(
  a: poseDetection.Keypoint,
  b: poseDetection.Keypoint,
  c: poseDetection.Keypoint
): number {
  const rad =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let deg = Math.abs(rad * (180 / Math.PI));
  if (deg > 180) deg = 360 - deg;
  return deg;
}

function vis(kps: poseDetection.Keypoint[], ...ids: number[]): boolean {
  return ids.every((i) => kps[i] && (kps[i].score ?? 0) > 0.38);
}

function clamp(v: number, lo = 0, hi = 100): number {
  return Math.round(Math.max(lo, Math.min(hi, v)));
}

// ── Per-frame extractors ─────────────────────────────────────────────────────
function squatFrame(kps: poseDetection.Keypoint[]): Record<string, number> {
  const m: Record<string, number> = {};
  if (vis(kps, KP.LEFT_HIP, KP.LEFT_KNEE, KP.LEFT_ANKLE))
    m.leftKneeAngle = calcAngle(kps[KP.LEFT_HIP], kps[KP.LEFT_KNEE], kps[KP.LEFT_ANKLE]);
  if (vis(kps, KP.RIGHT_HIP, KP.RIGHT_KNEE, KP.RIGHT_ANKLE))
    m.rightKneeAngle = calcAngle(kps[KP.RIGHT_HIP], kps[KP.RIGHT_KNEE], kps[KP.RIGHT_ANKLE]);
  if (vis(kps, KP.LEFT_SHOULDER, KP.LEFT_HIP, KP.LEFT_KNEE))
    m.leftHipAngle = calcAngle(kps[KP.LEFT_SHOULDER], kps[KP.LEFT_HIP], kps[KP.LEFT_KNEE]);
  if (vis(kps, KP.LEFT_SHOULDER, KP.LEFT_HIP)) {
    const dx = kps[KP.LEFT_SHOULDER].x - kps[KP.LEFT_HIP].x;
    const dy = kps[KP.LEFT_SHOULDER].y - kps[KP.LEFT_HIP].y;
    m.torsoLean = Math.abs(Math.atan2(dx, -dy) * (180 / Math.PI));
  }
  return m;
}

function deadliftFrame(kps: poseDetection.Keypoint[]): Record<string, number> {
  const m: Record<string, number> = {};
  if (vis(kps, KP.LEFT_SHOULDER, KP.LEFT_HIP, KP.LEFT_KNEE))
    m.leftHipAngle = calcAngle(kps[KP.LEFT_SHOULDER], kps[KP.LEFT_HIP], kps[KP.LEFT_KNEE]);
  if (vis(kps, KP.RIGHT_SHOULDER, KP.RIGHT_HIP, KP.RIGHT_KNEE))
    m.rightHipAngle = calcAngle(kps[KP.RIGHT_SHOULDER], kps[KP.RIGHT_HIP], kps[KP.RIGHT_KNEE]);
  if (vis(kps, KP.LEFT_HIP, KP.LEFT_KNEE, KP.LEFT_ANKLE))
    m.leftKneeAngle = calcAngle(kps[KP.LEFT_HIP], kps[KP.LEFT_KNEE], kps[KP.LEFT_ANKLE]);
  if (vis(kps, KP.LEFT_SHOULDER, KP.LEFT_HIP)) {
    const dx = kps[KP.LEFT_SHOULDER].x - kps[KP.LEFT_HIP].x;
    const dy = kps[KP.LEFT_SHOULDER].y - kps[KP.LEFT_HIP].y;
    m.spineAngle = Math.abs(Math.atan2(dx, -dy) * (180 / Math.PI));
  }
  return m;
}

function benchFrame(kps: poseDetection.Keypoint[]): Record<string, number> {
  const m: Record<string, number> = {};
  if (vis(kps, KP.LEFT_SHOULDER, KP.LEFT_ELBOW, KP.LEFT_WRIST))
    m.leftElbowAngle = calcAngle(kps[KP.LEFT_SHOULDER], kps[KP.LEFT_ELBOW], kps[KP.LEFT_WRIST]);
  if (vis(kps, KP.RIGHT_SHOULDER, KP.RIGHT_ELBOW, KP.RIGHT_WRIST))
    m.rightElbowAngle = calcAngle(kps[KP.RIGHT_SHOULDER], kps[KP.RIGHT_ELBOW], kps[KP.RIGHT_WRIST]);
  if (vis(kps, KP.LEFT_ELBOW, KP.LEFT_SHOULDER, KP.LEFT_HIP))
    m.leftElbowFlare = calcAngle(kps[KP.LEFT_ELBOW], kps[KP.LEFT_SHOULDER], kps[KP.LEFT_HIP]);
  return m;
}

function ohpFrame(kps: poseDetection.Keypoint[]): Record<string, number> {
  const m: Record<string, number> = {};
  if (vis(kps, KP.LEFT_SHOULDER, KP.LEFT_ELBOW, KP.LEFT_WRIST))
    m.leftElbowAngle = calcAngle(kps[KP.LEFT_SHOULDER], kps[KP.LEFT_ELBOW], kps[KP.LEFT_WRIST]);
  if (vis(kps, KP.RIGHT_SHOULDER, KP.RIGHT_ELBOW, KP.RIGHT_WRIST))
    m.rightElbowAngle = calcAngle(kps[KP.RIGHT_SHOULDER], kps[KP.RIGHT_ELBOW], kps[KP.RIGHT_WRIST]);
  if (vis(kps, KP.LEFT_SHOULDER, KP.LEFT_HIP, KP.LEFT_KNEE))
    m.spineAlignment = calcAngle(kps[KP.LEFT_SHOULDER], kps[KP.LEFT_HIP], kps[KP.LEFT_KNEE]);
  return m;
}

// ── Metric aggregation ───────────────────────────────────────────────────────
function aggregate(frames: Record<string, number>[]): Record<string, number> {
  if (frames.length === 0) return {};
  const allKeys = new Set(frames.flatMap((f) => Object.keys(f)));
  const result: Record<string, number> = {};
  for (const key of allKeys) {
    const vals = frames.map((f) => f[key]).filter((v) => v !== undefined) as number[];
    if (!vals.length) continue;
    result[key] = vals.reduce((a, b) => a + b, 0) / vals.length;
    result[`${key}_min`] = Math.min(...vals);
    result[`${key}_max`] = Math.max(...vals);
  }
  return result;
}

// ── Live rep counter (percentile-based, immune to outlier frames) ─────────────
class LiveRepCounter {
  private angles: number[] = [];
  private inBottom = false;
  private reps = 0;

  push(angle: number): number {
    this.angles.push(angle);
    const n = this.angles.length;
    if (n < 16) return this.reps;

    // Smooth last 9 frames for current position
    const window = this.angles.slice(-9);
    const current = window.reduce((a, b) => a + b, 0) / window.length;

    // Percentile thresholds from full history — robust to outlier frames
    const sorted = [...this.angles].sort((a, b) => a - b);
    const lo = sorted[Math.max(0, Math.floor(n * 0.10))]; // ~deepest position
    const hi = sorted[Math.min(n - 1, Math.floor(n * 0.90))]; // ~standing position
    const range = hi - lo;

    if (range < 28) return this.reps; // not enough ROM for a real rep

    // Separate enter/exit thresholds = proper hysteresis, no false reps
    const enterThreshold = lo + range * 0.40;
    const exitThreshold  = lo + range * 0.58;

    if (!this.inBottom && current < enterThreshold) {
      this.inBottom = true;
    } else if (this.inBottom && current > exitThreshold) {
      this.reps++;
      this.inBottom = false;
    }
    return this.reps;
  }

  getAngles() { return this.angles; }
  getCount() { return this.reps; }
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function pct(arr: number[], p: number): number {
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.max(0, Math.min(s.length - 1, Math.floor(s.length * p)))];
}

function deg(v: number): string { return `${Math.round(v)}°`; }

// ── Feedback generators — weighted sub-score system ───────────────────────────
// Each dimension is scored independently (0–N pts), summed to 100 total.
// A bad quarter squat cannot hide behind good scores in other categories.

function squatFeedback(m: Record<string, number>): Omit<AnalysisResult, "repCount"> {
  const warnings: string[] = [];
  const tips: string[] = [];

  // Pull key metrics — use min for depth (worst case = actual deepest point)
  const minKnee   = Math.min(m.leftKneeAngle_min ?? 180, m.rightKneeAngle_min ?? 180);
  const maxKnee   = Math.max(m.leftKneeAngle_max ?? 0,   m.rightKneeAngle_max ?? 0);
  const kneeRange = maxKnee - minKnee; // total ROM during the set
  const maxTorso  = m.torsoLean_max ?? m.torsoLean ?? 0; // worst lean during set
  const avgTorso  = m.torsoLean ?? 0;
  const leftKnee  = m.leftKneeAngle ?? -1;
  const rightKnee = m.rightKneeAngle ?? -1;
  const symDiff   = leftKnee > 0 && rightKnee > 0 ? Math.abs(leftKnee - rightKnee) : 0;

  // ── Depth score (0–35 pts) ───────────────────────────────────────────────
  let depthPts: number;
  if (minKnee === 180) {
    depthPts = 0;
    tips.push("Could not detect knee depth — ensure your full body is visible and the camera is at hip height from the side.");
  } else if (minKnee < 70) {
    depthPts = 35;
  } else if (minKnee < 80) {
    depthPts = 30;
    tips.push(`Good depth — ${deg(minKnee)} at bottom. Aim for sub-80° for elite depth.`);
  } else if (minKnee < 90) {
    depthPts = 22;
    tips.push(`Depth at ${deg(minKnee)} — you're hitting parallel but not breaking it. Push your hips a few inches lower.`);
  } else if (minKnee < 105) {
    depthPts = 10;
    tips.push(`Squat depth is above parallel at ${deg(minKnee)}. Thighs need to break horizontal — you're ${Math.round(minKnee - 90)}° short.`);
  } else if (minKnee < 120) {
    depthPts = 3;
    warnings.push(`Quarter squat detected — knee angle only reached ${deg(minKnee)}, parallel requires 90°. This is not a full squat.`);
    tips.push("You need to descend significantly further. Focus on sitting back and down, not just bending your knees.");
  } else {
    depthPts = 0;
    warnings.push(`Minimal knee bend detected (${deg(minKnee)}). This does not constitute a squat — no depth reached.`);
    tips.push("Start the movement by sending your hips back and down simultaneously. Drive your knees over your toes as you descend.");
  }

  // ── Range of motion score (0–20 pts) ────────────────────────────────────
  let rangePts: number;
  if (kneeRange > 80) {
    rangePts = 20;
  } else if (kneeRange > 60) {
    rangePts = 15;
  } else if (kneeRange > 40) {
    rangePts = 9;
    tips.push(`Knee angle only changed ${deg(kneeRange)} during the set. More full-range reps needed.`);
  } else if (kneeRange > 20) {
    rangePts = 3;
    tips.push(`Very limited knee travel (${deg(kneeRange)}). You're barely moving through any range of motion.`);
  } else {
    rangePts = 0;
    tips.push("No significant knee movement detected — the system may not have captured a full rep, or the range of motion is extremely limited.");
  }

  // ── Back / torso score (0–25 pts) ────────────────────────────────────────
  let backPts: number;
  if (maxTorso < 35) {
    backPts = 25;
  } else if (maxTorso < 45) {
    backPts = 20;
  } else if (maxTorso < 55) {
    backPts = 13;
    tips.push(`Forward lean reached ${deg(maxTorso)} at its worst. Work on ankle mobility and keep your chest up.`);
  } else if (maxTorso < 65) {
    backPts = 5;
    warnings.push(`Excessive forward lean of ${deg(maxTorso)} — at heavy loads this shifts stress dangerously onto the lower back.`);
    tips.push("Widen your stance, elevate your heels on a plate, or address ankle/hip mobility limitations.");
  } else {
    backPts = 0;
    warnings.push(`Severe forward lean (${deg(maxTorso)}) — torso nearly horizontal. High lumbar injury risk under any appreciable load.`);
    tips.push("You cannot safely add load with this forward lean. Address ankle mobility and hip flexor tightness before progressing.");
  }

  // ── Symmetry score (0–20 pts) ────────────────────────────────────────────
  let symPts: number;
  if (symDiff === 0) {
    symPts = 14; // can't assess if only one side visible
  } else if (symDiff < 4) {
    symPts = 20;
  } else if (symDiff < 8) {
    symPts = 15;
    tips.push(`Slight left-right knee imbalance (${deg(symDiff)} difference). Drive both knees out equally.`);
  } else if (symDiff < 13) {
    symPts = 8;
    warnings.push(`Knee asymmetry of ${deg(symDiff)} — one side is loading significantly more than the other.`);
    tips.push("Use a resistance band around knees to practice symmetrical outward drive. Check for hip mobility differences.");
  } else {
    symPts = 0;
    warnings.push(`Severe knee asymmetry (${deg(symDiff)}) — significant injury risk with this imbalance under load.`);
    tips.push("Stop adding weight until this asymmetry is corrected. Work single-leg exercises to address the imbalance.");
  }

  const formScore = depthPts + rangePts + backPts + symPts;

  const romRating: AnalysisResult["rangeOfMotionRating"] =
    minKnee < 80  && kneeRange > 70 ? "Excellent" :
    minKnee < 92  && kneeRange > 55 ? "Good" :
    minKnee < 108 && kneeRange > 35 ? "Fair" : "Poor";

  if (tips.length === 0 && warnings.length === 0) {
    tips.push("Excellent squat — depth, posture, and symmetry are all solid. Keep it consistent.");
  }

  const stabilityScore = clamp(100 - avgTorso * 1.2);
  const symmetryScore  = clamp((symPts / 20) * 100);

  return { formScore: clamp(formScore), rangeOfMotionRating: romRating, stabilityScore, symmetryScore, safetyWarnings: warnings, correctionTips: tips, metrics: m };
}

function deadliftFeedback(m: Record<string, number>): Omit<AnalysisResult, "repCount"> {
  const warnings: string[] = [];
  const tips: string[] = [];

  const maxSpine  = m.spineAngle_max ?? m.spineAngle ?? 0;
  const avgSpine  = m.spineAngle ?? 0;
  const minHip    = Math.min(m.leftHipAngle_min ?? 180, m.rightHipAngle_min ?? 180);
  const maxHip    = Math.max(m.leftHipAngle_max ?? 0,   m.rightHipAngle_max ?? 0);
  const hipRange  = maxHip - minHip;
  const leftHip   = m.leftHipAngle ?? -1;
  const rightHip  = m.rightHipAngle ?? -1;
  const symDiff   = leftHip > 0 && rightHip > 0 ? Math.abs(leftHip - rightHip) : 0;

  // ── Spine score (0–40 pts) ───────────────────────────────────────────────
  let spinePts: number;
  if (maxSpine < 10) {
    spinePts = 40;
  } else if (maxSpine < 18) {
    spinePts = 32;
  } else if (maxSpine < 28) {
    spinePts = 20;
    warnings.push(`Spine rounding to ${deg(maxSpine)} — acceptable as a training cue but avoid at max effort.`);
    tips.push("Brace your core maximally before the pull. Think 'big chest' and 'proud ribcage'.");
  } else if (maxSpine < 40) {
    spinePts = 8;
    warnings.push(`Significant spinal flexion of ${deg(maxSpine)} — serious lower back injury risk under load.`);
    tips.push("Reduce weight immediately. Drill Romanian deadlifts with a dowel on your back to groove neutral spine.");
  } else {
    spinePts = 0;
    warnings.push(`Severe spinal flexion (${deg(maxSpine)}) — stop loading this pattern until spine neutrality is fixed.`);
    tips.push("Your back is rounding excessively. Strip the bar, build core strength, and re-learn the hip hinge with a kettlebell.");
  }

  // ── Hip hinge range score (0–30 pts) ────────────────────────────────────
  let hipPts: number;
  if (hipRange > 70) { hipPts = 30; }
  else if (hipRange > 50) { hipPts = 22; }
  else if (hipRange > 30) {
    hipPts = 12;
    tips.push(`Limited hip hinge range (${deg(hipRange)}). You may not be starting with full hip flexion or locking out at the top.`);
  } else {
    hipPts = 3;
    tips.push(`Very little hip travel detected (${deg(hipRange)}). Ensure you're hinging at the hip and reaching full lockout.`);
  }

  // ── Symmetry score (0–30 pts) ────────────────────────────────────────────
  let symPts: number;
  if (symDiff === 0) { symPts = 20; }
  else if (symDiff < 8) { symPts = 30; }
  else if (symDiff < 15) {
    symPts = 15;
    warnings.push(`Hip asymmetry of ${deg(symDiff)} — one hip is rising faster, creating rotational shear on the spine.`);
    tips.push("Film from behind to assess. Address glute/hamstring imbalance with single-leg work.");
  } else {
    symPts = 0;
    warnings.push(`Severe hip asymmetry (${deg(symDiff)}) — do not load this pattern further.`);
    tips.push("Significant side-to-side imbalance. Consult a coach or physio before continuing.");
  }

  const formScore = spinePts + hipPts + symPts;
  const romRating: AnalysisResult["rangeOfMotionRating"] =
    formScore >= 85 ? "Excellent" : formScore >= 68 ? "Good" : formScore >= 48 ? "Fair" : "Poor";

  if (tips.length === 0 && warnings.length === 0) {
    tips.push("Strong deadlift — neutral spine, good hip hinge, and symmetry all look solid.");
  }

  return {
    formScore: clamp(formScore), rangeOfMotionRating: romRating,
    stabilityScore: clamp(100 - avgSpine * 2.5),
    symmetryScore: clamp((symPts / 30) * 100),
    safetyWarnings: warnings, correctionTips: tips, metrics: m,
  };
}

function benchFeedback(m: Record<string, number>): Omit<AnalysisResult, "repCount"> {
  const warnings: string[] = [];
  const tips: string[] = [];

  const minElbow  = Math.min(m.leftElbowAngle_min ?? 180, m.rightElbowAngle_min ?? 180);
  const maxElbow  = Math.max(m.leftElbowAngle_max ?? 0,   m.rightElbowAngle_max ?? 0);
  const elbowRange = maxElbow - minElbow;
  const avgFlare  = m.leftElbowFlare ?? 0;
  const leftElbow = m.leftElbowAngle ?? -1;
  const rightElbow = m.rightElbowAngle ?? -1;
  const symDiff   = leftElbow > 0 && rightElbow > 0 ? Math.abs(leftElbow - rightElbow) : 0;

  // ── ROM score (0–40 pts) ─────────────────────────────────────────────────
  let romPts: number;
  let romRating: AnalysisResult["rangeOfMotionRating"];
  if (elbowRange > 80 && minElbow < 80) {
    romPts = 40; romRating = "Excellent";
  } else if (elbowRange > 60) {
    romPts = 30; romRating = "Good";
  } else if (elbowRange > 40) {
    romPts = 18; romRating = "Fair";
    tips.push(`ROM of ${deg(elbowRange)} is limited. Lower the bar to touch your chest for full pec activation.`);
  } else {
    romPts = 5; romRating = "Poor";
    tips.push(`Very short ROM (${deg(elbowRange)}). You are barely pressing through any range — lower the bar fully to your chest.`);
  }

  // ── Elbow flare score (0–35 pts) ────────────────────────────────────────
  let flarePts: number;
  if (avgFlare < 40) { flarePts = 35; }
  else if (avgFlare < 50) { flarePts = 28; }
  else if (avgFlare < 60) {
    flarePts = 16;
    warnings.push(`Elbow flare of ${deg(avgFlare)} — moderate shoulder stress. Keep elbows tucked closer to your torso.`);
    tips.push("Think '45° tuck' — elbows at 45° from your body, not flared out to the sides.");
  } else if (avgFlare < 75) {
    flarePts = 6;
    warnings.push(`Significant elbow flare (${deg(avgFlare)}) — anterior shoulder is taking excessive load. Reduce weight.`);
    tips.push("Grip the bar as if trying to 'snap it apart' — this naturally pulls elbows in and recruits lats for stability.");
  } else {
    flarePts = 0;
    warnings.push(`Severe elbow flare (${deg(avgFlare)}) — extremely high shoulder impingement risk. Stop immediately if you feel shoulder pain.`);
    tips.push("Completely retrain your bar path with an empty bar before adding any load.");
  }

  // ── Symmetry score (0–25 pts) ────────────────────────────────────────────
  let symPts: number;
  if (symDiff === 0) { symPts = 18; }
  else if (symDiff < 6) { symPts = 25; }
  else if (symDiff < 12) {
    symPts = 14; tips.push(`${deg(symDiff)} elbow asymmetry — one arm is dominant. Consciously initiate with your weaker side.`);
  } else {
    symPts = 3;
    warnings.push(`Large pressing asymmetry (${deg(symDiff)}) — the bar is not tracking straight. Risk of shoulder/elbow imbalance over time.`);
  }

  const formScore = romPts + flarePts + symPts;
  if (tips.length === 0 && warnings.length === 0) {
    tips.push("Solid bench form — good ROM, controlled elbow path, and even pressing.");
  }

  return {
    formScore: clamp(formScore), rangeOfMotionRating: romRating,
    stabilityScore: clamp(100 - avgFlare * 0.9),
    symmetryScore: clamp((symPts / 25) * 100),
    safetyWarnings: warnings, correctionTips: tips, metrics: m,
  };
}

function ohpFeedback(m: Record<string, number>): Omit<AnalysisResult, "repCount"> {
  const warnings: string[] = [];
  const tips: string[] = [];

  const minSpine  = m.spineAlignment_min ?? m.spineAlignment ?? 180;
  const avgSpine  = m.spineAlignment ?? 180;
  const minElbow  = Math.min(m.leftElbowAngle_min ?? 180, m.rightElbowAngle_min ?? 180);
  const maxElbow  = Math.max(m.leftElbowAngle_max ?? 0,   m.rightElbowAngle_max ?? 0);
  const elbowRange = maxElbow - minElbow;
  const leftElbow = m.leftElbowAngle ?? -1;
  const rightElbow = m.rightElbowAngle ?? -1;
  const symDiff   = leftElbow > 0 && rightElbow > 0 ? Math.abs(leftElbow - rightElbow) : 0;

  // ── Spine / core score (0–40 pts) ────────────────────────────────────────
  let spinePts: number;
  if (minSpine > 165) { spinePts = 40; }
  else if (minSpine > 155) { spinePts = 30; }
  else if (minSpine > 145) {
    spinePts = 18;
    warnings.push(`Lumbar hyperextension detected — spine alignment dropped to ${deg(minSpine)}.`);
    tips.push("Actively tuck your ribs down and squeeze glutes throughout every rep.");
  } else if (minSpine > 135) {
    spinePts = 6;
    warnings.push(`Significant back arch (${deg(minSpine)}) — serious lumbar compression under overhead load.`);
    tips.push("Reduce weight. Drill the brace pattern: inhale, brace, press. You lose core stability before you lose strength.");
  } else {
    spinePts = 0;
    warnings.push(`Severe lumbar hyperextension (${deg(minSpine)}) — dangerous pattern overhead. Reduce load immediately.`);
    tips.push("You're using your lower back to compensate for shoulder mobility. Address thoracic and shoulder mobility first.");
  }

  // ── ROM score (0–35 pts) ─────────────────────────────────────────────────
  let romPts: number;
  let romRating: AnalysisResult["rangeOfMotionRating"];
  if (elbowRange > 80 && maxElbow > 165) {
    romPts = 35; romRating = "Excellent";
  } else if (elbowRange > 60) {
    romPts = 26; romRating = "Good";
  } else if (elbowRange > 40) {
    romPts = 14; romRating = "Fair";
    tips.push(`Limited press range (${deg(elbowRange)}). Lock out fully overhead and lower to chin height.`);
  } else {
    romPts = 4; romRating = "Poor";
    tips.push(`Very poor ROM (${deg(elbowRange)}). Full overhead press requires start at chin, finish with locked-out arms.`);
  }

  // ── Symmetry score (0–25 pts) ────────────────────────────────────────────
  let symPts: number;
  if (symDiff === 0) { symPts = 18; }
  else if (symDiff < 8) { symPts = 25; }
  else if (symDiff < 15) {
    symPts = 12; tips.push(`${deg(symDiff)} asymmetry in press path — check for shoulder mobility or rotator cuff differences.`);
  } else {
    symPts = 2;
    warnings.push(`Severe pressing asymmetry (${deg(symDiff)}) — one shoulder is far less mobile or stable.`);
  }

  const formScore = spinePts + romPts + symPts;
  if (tips.length === 0 && warnings.length === 0) {
    tips.push("Excellent overhead press — neutral spine, full ROM, and even pressing mechanics.");
  }

  return {
    formScore: clamp(formScore), rangeOfMotionRating: romRating,
    stabilityScore: clamp(100 - Math.abs(avgSpine - 180) * 2),
    symmetryScore: clamp((symPts / 25) * 100),
    safetyWarnings: warnings, correctionTips: tips, metrics: m,
  };
}

function genericFeedback(m: Record<string, number>): Omit<AnalysisResult, "repCount"> {
  return {
    formScore: 50,
    rangeOfMotionRating: "Fair",
    stabilityScore: 60,
    symmetryScore: 70,
    safetyWarnings: [],
    correctionTips: ["Select a specific exercise type for detailed form analysis."],
    metrics: m,
  };
}

// suppress unused import warning for pct helper used inline
void pct;

// ── Replay with live skeleton overlay ────────────────────────────────────────
export interface ReplayController {
  toggle: () => void;
  stop: () => void;
  isPaused: () => boolean;
}

export async function startVideoReplay(
  file: File,
  displayCanvas: HTMLCanvasElement,
  options?: {
    onEnded?: () => void;
    onTimeUpdate?: (currentTime: number, duration: number) => void;
    onPauseChange?: (paused: boolean) => void;
  }
): Promise<ReplayController> {
  const det = await loadMoveNet();

  const video = document.createElement("video");
  video.src = URL.createObjectURL(file);
  video.muted = true;
  video.playsInline = true;

  await new Promise<void>((resolve) => {
    video.onloadedmetadata = () => resolve();
  });

  const analysisCanvas = document.createElement("canvas");
  analysisCanvas.width = 256;
  analysisCanvas.height = 256;
  const actx = analysisCanvas.getContext("2d")!;
  const dctx = displayCanvas.getContext("2d")!;

  let lastKeypoints: poseDetection.Keypoint[] | null = null;
  let isInferring = false;
  let rafId: number;
  let stopped = false;

  // Draw loop — smooth video + last known skeleton
  const drawLoop = () => {
    if (stopped) return;
    if (!video.paused && !video.ended) {
      dctx.drawImage(video, 0, 0, displayCanvas.width, displayCanvas.height);
      if (lastKeypoints) drawPoseOnCanvas(dctx, lastKeypoints, 256, 256);
      options?.onTimeUpdate?.(video.currentTime, video.duration);
    }
    rafId = requestAnimationFrame(drawLoop);
  };

  // Inference loop — throttled MoveNet calls (every 120 ms)
  const inferTimer = setInterval(async () => {
    if (isInferring || video.paused || video.ended || stopped) return;
    isInferring = true;
    try {
      actx.drawImage(video, 0, 0, 256, 256);
      const poses = await det.estimatePoses(analysisCanvas);
      if (poses.length > 0) lastKeypoints = poses[0].keypoints;
    } finally {
      isInferring = false;
    }
  }, 120);

  video.onended = () => {
    cancelAnimationFrame(rafId);
    clearInterval(inferTimer);
    options?.onEnded?.();
  };

  video.onpause = () => options?.onPauseChange?.(true);
  video.onplay  = () => options?.onPauseChange?.(false);

  video.play();
  drawLoop();

  return {
    toggle: () => {
      if (video.paused) { video.play(); }
      else              { video.pause(); }
    },
    stop: () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      clearInterval(inferTimer);
      video.pause();
      URL.revokeObjectURL(video.src);
    },
    isPaused: () => video.paused,
  };
}

// ── Main entry ───────────────────────────────────────────────────────────────
export async function analyzeVideo(
  video: HTMLVideoElement,
  exercise: ExerciseType,
  options?: {
    onProgress?: (pct: number) => void;
    onRepCount?: (reps: number) => void;
    onFrame?: (keypoints: poseDetection.Keypoint[], frameCanvas: HTMLCanvasElement) => void;
  }
): Promise<AnalysisResult> {
  const det = await loadMoveNet();

  const frameInterval = 0.12; // sample every 120ms
  const totalFrames = Math.max(1, Math.floor(video.duration / frameInterval));

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const frameMetrics: Record<string, number>[] = [];
  const repCounter = new LiveRepCounter();

  for (let i = 0; i < totalFrames; i++) {
    await new Promise<void>((resolve) => {
      video.currentTime = i * frameInterval;
      video.onseeked = () => resolve();
    });

    ctx.drawImage(video, 0, 0, 256, 256);
    const poses = await det.estimatePoses(canvas);
    if (poses.length === 0) {
      options?.onProgress?.(((i + 1) / totalFrames) * 100);
      continue;
    }

    const kps = poses[0].keypoints;
    let fm: Record<string, number> = {};
    let primary: number | undefined;

    switch (exercise) {
      case "squat": case "lunges": case "leg_press":
        fm = squatFrame(kps);
        primary = fm.leftKneeAngle ?? fm.rightKneeAngle;
        break;
      case "deadlift": case "romanian_deadlift": case "barbell_row":
        fm = deadliftFrame(kps);
        primary = fm.leftHipAngle ?? fm.rightHipAngle;
        break;
      case "bench_press": case "push_ups":
        fm = benchFrame(kps);
        primary = fm.leftElbowAngle ?? fm.rightElbowAngle;
        break;
      case "overhead_press": case "pull_ups":
        fm = ohpFrame(kps);
        primary = fm.leftElbowAngle ?? fm.rightElbowAngle;
        break;
      default: fm = {};
    }

    if (primary !== undefined) {
      const reps = repCounter.push(primary);
      options?.onRepCount?.(reps);
    }

    if (Object.keys(fm).length > 0) frameMetrics.push(fm);
    options?.onFrame?.(kps, canvas);
    options?.onProgress?.(((i + 1) / totalFrames) * 100);
  }

  const agg = aggregate(frameMetrics);

  let partial: Omit<AnalysisResult, "repCount">;
  switch (exercise) {
    case "squat": case "lunges": case "leg_press":
      partial = squatFeedback(agg); break;
    case "deadlift": case "romanian_deadlift": case "barbell_row":
      partial = deadliftFeedback(agg); break;
    case "bench_press": case "push_ups":
      partial = benchFeedback(agg); break;
    case "overhead_press": case "pull_ups":
      partial = ohpFeedback(agg); break;
    default:
      partial = genericFeedback(agg);
  }

  return { ...partial, repCount: repCounter.getCount() };
}
