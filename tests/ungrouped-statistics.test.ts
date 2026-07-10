import { describe, expect, it } from "vitest";
import {
  analyzeUngroupedData,
  calculateUngroupedStatistics,
  parseUngroupedNumbers,
  type ParseUngroupedNumbersResult,
  type UngroupedAnalysisResult,
  type UngroupedStatisticsResult,
} from "@/lib/statistics";

type ParsedOk = Extract<ParseUngroupedNumbersResult, { ok: true }>;
type StatisticsOk = Extract<UngroupedStatisticsResult, { ok: true }>;
type AnalysisOk = Extract<UngroupedAnalysisResult, { ok: true }>;

function expectParseOk(result: ParseUngroupedNumbersResult): ParsedOk {
  expect(result.ok).toBe(true);

  if (!result.ok) {
    throw new Error(result.errors.map((error) => error.message).join("; "));
  }

  return result;
}

function expectStatisticsOk(result: UngroupedStatisticsResult): StatisticsOk {
  expect(result.ok).toBe(true);

  if (!result.ok) {
    throw new Error(result.errors.map((error) => error.message).join("; "));
  }

  return result;
}

function expectAnalysisOk(result: UngroupedAnalysisResult): AnalysisOk {
  expect(result.ok).toBe(true);

  if (!result.ok) {
    throw new Error(result.errors.map((error) => error.message).join("; "));
  }

  return result;
}

describe("parseUngroupedNumbers", () => {
  it("parses comma, whitespace, and newline-separated finite numbers", () => {
    const result = expectParseOk(parseUngroupedNumbers("4, 7\n7 9, 13"));

    expect(result.values).toEqual([4, 7, 7, 9, 13]);
  });

  it("parses negative numbers, decimals, signed values, and compact decimal notation", () => {
    const result = expectParseOk(parseUngroupedNumbers("-2.5, -1.5\n.5 +3"));

    expect(result.values).toEqual([-2.5, -1.5, 0.5, 3]);
  });

  it("returns beginner-friendly validation errors for empty and invalid values", () => {
    const result = parseUngroupedNumbers("1,, two, 1e309");

    expect(result.ok).toBe(false);

    if (result.ok) {
      throw new Error("Expected invalid input to fail.");
    }

    expect(result.errors.map((error) => error.code)).toEqual([
      "empty-token",
      "invalid-number",
      "non-finite-number",
    ]);
    expect(result.errors[1].message).toContain("not a valid number");
  });

  it("requires at least one number", () => {
    const result = parseUngroupedNumbers(" \n\t ");

    expect(result.ok).toBe(false);

    if (result.ok) {
      throw new Error("Expected empty input to fail.");
    }

    expect(result.errors).toEqual([
      {
        code: "empty-input",
        message: "Enter at least one number.",
      },
    ]);
  });
});

describe("calculateUngroupedStatistics", () => {
  it("calculates odd-sized datasets with duplicates", () => {
    const { statistics } = expectStatisticsOk(calculateUngroupedStatistics([4, 7, 7, 9, 13]));

    expect(statistics.sortedValues).toEqual([4, 7, 7, 9, 13]);
    expect(statistics.count).toBe(5);
    expect(statistics.sum).toBe(40);
    expect(statistics.mean.value).toBe(8);
    expect(statistics.median.value).toBe(7);
    expect(statistics.mode).toMatchObject({
      values: [7],
      frequency: 2,
      hasMode: true,
    });
    expect(statistics.range.value).toBe(9);
    expect(statistics.quartiles).toMatchObject({
      q1: 5.5,
      q2: 7,
      q3: 11,
      method: "median-of-halves",
    });
    expect(statistics.variance.population.value).toBeCloseTo(8.8);
    expect(statistics.variance.sample.value).toBeCloseTo(11);
    expect(statistics.standardDeviation.population.value).toBeCloseTo(Math.sqrt(8.8));
    expect(statistics.standardDeviation.sample.value).toBeCloseTo(Math.sqrt(11));
    expect(statistics.mean.steps[0]).toMatchObject({
      explanation: "Add every value, then divide by how many values there are.",
      formula: "mean = sum of values ÷ n",
      result: "mean = 8",
    });
    expect(statistics.mean.steps[0].substitution).toContain("40 ÷ 5");
  });

  it("calculates even-sized datasets and reports no mode when every value is unique", () => {
    const { statistics } = expectStatisticsOk(calculateUngroupedStatistics([1, 2, 3, 4]));

    expect(statistics.mean.value).toBe(2.5);
    expect(statistics.median.value).toBe(2.5);
    expect(statistics.mode.values).toEqual([]);
    expect(statistics.mode.hasMode).toBe(false);
    expect(statistics.mode.steps[0].result).toBe("no mode because every value appears once");
    expect(statistics.range.value).toBe(3);
    expect(statistics.quartiles.q1).toBe(1.5);
    expect(statistics.quartiles.q2).toBe(2.5);
    expect(statistics.quartiles.q3).toBe(3.5);
    expect(statistics.variance.population.value).toBeCloseTo(1.25);
    expect(statistics.variance.sample.value).toBeCloseTo(5 / 3);
  });

  it("returns all tied modes", () => {
    const { statistics } = expectStatisticsOk(calculateUngroupedStatistics([1, 1, 2, 2, 3]));

    expect(statistics.mode.values).toEqual([1, 2]);
    expect(statistics.mode.frequency).toBe(2);
    expect(statistics.mode.hasMode).toBe(true);
  });

  it("handles negative values and decimals without rounding internal results", () => {
    const { statistics } = expectStatisticsOk(
      calculateUngroupedStatistics([-2.5, -1.5, 0.5, 1.5]),
    );

    expect(statistics.mean.value).toBe(-0.5);
    expect(statistics.median.value).toBe(-0.5);
    expect(statistics.range.value).toBe(4);
    expect(statistics.quartiles.q1).toBe(-2);
    expect(statistics.quartiles.q3).toBe(1);
    expect(statistics.variance.population.value).toBe(2.5);
    expect(statistics.variance.sample.value).toBeCloseTo(10 / 3);
  });

  it("handles single-value datasets and marks sample calculations unavailable", () => {
    const { statistics } = expectStatisticsOk(calculateUngroupedStatistics([8]));

    expect(statistics.mean.value).toBe(8);
    expect(statistics.median.value).toBe(8);
    expect(statistics.mode.hasMode).toBe(false);
    expect(statistics.range.value).toBe(0);
    expect(statistics.quartiles.q1).toBe(8);
    expect(statistics.quartiles.q2).toBe(8);
    expect(statistics.quartiles.q3).toBe(8);
    expect(statistics.variance.population.value).toBe(0);
    expect(statistics.standardDeviation.population.value).toBe(0);
    expect(statistics.variance.sample.value).toBeNull();
    expect(statistics.standardDeviation.sample.value).toBeNull();
    expect(statistics.variance.sample.unavailableReason).toContain("at least two values");
  });

  it("rejects direct calculation input with non-finite values", () => {
    const result = calculateUngroupedStatistics([1, Number.NaN]);

    expect(result.ok).toBe(false);

    if (result.ok) {
      throw new Error("Expected non-finite calculation input to fail.");
    }

    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].code).toBe("non-finite-number");
  });
});

describe("analyzeUngroupedData", () => {
  it("parses input and returns structured calculation steps in one call", () => {
    const result = expectAnalysisOk(analyzeUngroupedData("2, 4, 6, 8"));

    expect(result.values).toEqual([2, 4, 6, 8]);
    expect(result.statistics.mean.value).toBe(5);
    expect(result.statistics.variance.population.steps[0]).toMatchObject({
      formula: "σ² = Σ(x − μ)² ÷ N",
      result: "population variance = 5",
    });
  });

  it("passes parser validation errors through without calculating", () => {
    const result = analyzeUngroupedData("1, nope, 2");

    expect(result.ok).toBe(false);

    if (result.ok) {
      throw new Error("Expected invalid analysis input to fail.");
    }

    expect(result.errors[0]).toMatchObject({
      code: "invalid-number",
      token: "nope",
    });
  });
});
