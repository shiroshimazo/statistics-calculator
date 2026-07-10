import type { Metadata } from "next";
import { CalculatorRouteIntro } from "@/components/calculator-route-intro";

export const metadata: Metadata = {
  title: "Grouped Data Calculator",
  description:
    "Calculate and learn estimated descriptive statistics from continuous class intervals and frequencies.",
};

export default function GroupedDataPage() {
  return (
    <CalculatorRouteIntro
      index="02"
      title="Grouped data"
      description="Use continuous class intervals with their frequencies. The calculator will build the midpoint and cumulative-frequency columns before estimating each statistic."
      inputDescription="Enter class boundaries and frequencies"
      example="0–10: 3  /  10–20: 7  /  20–30: 5"
      learningPoints={[
        "Find each class midpoint and multiply it by frequency.",
        "Use cumulative frequency to locate median and quartile classes.",
        "Understand why grouped-data results are estimates.",
      ]}
    />
  );
}
