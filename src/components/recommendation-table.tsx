import type { RecommendationOverview } from "../types/estimate";

interface RecommendationTableProps {
  recommendation: RecommendationOverview;
}

export function RecommendationTable({
  recommendation,
}: RecommendationTableProps) {
  const rows = [
    ["Recommended action", recommendation.recommendedAction],
    ["Why this path fits", recommendation.whyThisPathFits],
    ["Priority", recommendation.priority],
    ["Time horizon", recommendation.timeHorizon],
    ["First next step", recommendation.firstNextStep],
    ["Success signal", recommendation.successSignal],
  ];

  return (
    <div class="table-shell">
      <table class="recommendation-table">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

