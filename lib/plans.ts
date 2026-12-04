export type PlanProfile = {
  trial_ends_at: string | null;
  subscription_status: string | null;
  subscription_ends_at: string | null;
};

export type EffectivePlan = "free" | "pro";

export function getEffectivePlan(profile: PlanProfile | null, now = Date.now()): EffectivePlan {
  if (!profile) return "free";

  const paidUntil = profile.subscription_ends_at
    ? new Date(profile.subscription_ends_at).getTime()
    : 0;

  if (profile.subscription_status === "active" && paidUntil > now) {
    return "pro";
  }

  const trialUntil = profile.trial_ends_at
    ? new Date(profile.trial_ends_at).getTime()
    : 0;

  return trialUntil > now ? "pro" : "free";
}

export function getPlanFeatures(plan: EffectivePlan) {
  return {
    bones: true,
    assembledMuscles: true,
    veins: true,
    leaderboard: true,
    individualMuscleIsolation: plan === "pro",
    muscleByMuscleAssembly: plan === "pro",
  };
}
