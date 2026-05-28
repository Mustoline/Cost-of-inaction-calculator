import type { EstimateInput, EstimateResult } from "../types/estimate";

export function calculateEstimate(input: EstimateInput): EstimateResult {
  const affectedUsers = input.usersExposed * (input.pctAffected / 100);
  const lostConversions = affectedUsers * (input.conversionRate / 100);
  const monthlyLoss = lostConversions * input.revenuePerConversion;
  const annualLoss = monthlyLoss * 12;

  return {
    affectedUsers,
    lostConversions,
    monthlyLoss,
    annualLoss,
  };
}

