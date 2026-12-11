// Lifestyle Guidance rules (pure module, unit-tested).

/**
 * Adult BMI (weight in kg ÷ height in metres squared). Under 18s get no number: their BMI is read on age- and
 * sex-specific growth charts by a health professional. Out-of-range entries are treated as typing mistakes.
 */
export function adultBmi(heightCm: number, weightKg: number, age: number):
  { kind: "ok"; bmi: number } | { kind: "child" } | { kind: "invalid" } {
  if (!Number.isFinite(age) || age <= 0 || age > 120) return { kind: "invalid" };
  if (age < 18) return { kind: "child" };
  if (!(heightCm >= 100 && heightCm <= 250) || !(weightKg >= 20 && weightKg <= 350)) return { kind: "invalid" };
  const m = heightCm / 100;
  return { kind: "ok", bmi: Math.round((weightKg / (m * m)) * 10) / 10 };
}

/** WHO adult BMI categories (international classification). Labels are explained alongside their limits. */
export function bmiBand(bmi: number): "under" | "healthy" | "over" | "obese" {
  if (bmi < 18.5) return "under";
  if (bmi < 25) return "healthy";
  if (bmi < 30) return "over";
  return "obese";
}
