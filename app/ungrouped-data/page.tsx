import type { Metadata } from "next";
import { CalculatorRouteIntro } from "@/components/calculator-route-intro";
import { UngroupedCalculator } from "@/components/ungrouped-calculator";

export const metadata: Metadata = {
  title: "Ungrouped Data Calculator",
  description:
    "Calculate and learn mean, median, mode, quartiles, variance, and standard deviation from raw values.",
};

export default function UngroupedDataPage() {
  return (
    <CalculatorRouteIntro
      index="01"
      title="Ungrouped data"
      description="Use individual observations exactly as they were collected. The calculator will organize the values, calculate every measure, and show why each step works."
      inputDescription="Enter a raw list of numbers"
      example="4, 7, 7, 9, 13"
      learningPoints={[
        "Sort the values before finding the median and quartiles.",
        "Count repeated values to identify one or more modes.",
        "Compare population and sample variance calculations.",
      ]}
    >
      <UngroupedCalculator initialExample="4, 7, 7, 9, 13" />
    </CalculatorRouteIntro>
  );
}
