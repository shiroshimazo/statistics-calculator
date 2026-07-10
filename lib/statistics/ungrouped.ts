export type ValidationIssueCode =
  | "empty-input"
  | "empty-token"
  | "invalid-number"
  | "non-finite-number";

export type ValidationIssue = {
  code: ValidationIssueCode;
  message: string;
  token?: string;
  index?: number;
};

export type ParseUngroupedNumbersResult =
  | {
      ok: true;
      values: number[];
    }
  | {
      ok: false;
      errors: ValidationIssue[];
    };

export type CalculationStep = {
  id: string;
  label: string;
  explanation: string;
  formula: string;
  substitution: string;
  result: string;
};

export type NumericCalculation = {
  value: number;
  steps: CalculationStep[];
};

export type NullableNumericCalculation = {
  value: number | null;
  steps: CalculationStep[];
  unavailableReason?: string;
};

export type ModeCalculation = {
  values: number[];
  frequency: number;
  hasMode: boolean;
  steps: CalculationStep[];
};

export type QuartileCalculation = {
  q1: number;
  q2: number;
  q3: number;
  method: "median-of-halves";
  steps: CalculationStep[];
};

export type UngroupedStatistics = {
  values: number[];
  sortedValues: number[];
  count: number;
  sum: number;
  min: number;
  max: number;
  mean: NumericCalculation;
  median: NumericCalculation;
  mode: ModeCalculation;
  range: NumericCalculation;
  quartiles: QuartileCalculation;
  variance: {
    population: NumericCalculation;
    sample: NullableNumericCalculation;
  };
  standardDeviation: {
    population: NumericCalculation;
    sample: NullableNumericCalculation;
  };
};

export type UngroupedStatisticsResult =
  | {
      ok: true;
      statistics: UngroupedStatistics;
    }
  | {
      ok: false;
      errors: ValidationIssue[];
    };

export type UngroupedAnalysisResult =
  | {
      ok: true;
      values: number[];
      statistics: UngroupedStatistics;
    }
  | {
      ok: false;
      errors: ValidationIssue[];
    };

const NUMBER_PATTERN = /^[+-]?(?:(?:\d+(?:\.\d*)?)|(?:\.\d+))(?:e[+-]?\d+)?$/i;

export function parseUngroupedNumbers(input: string): ParseUngroupedNumbersResult {
  const trimmedInput = input.trim();

  if (trimmedInput.length === 0) {
    return {
      ok: false,
      errors: [
        {
          code: "empty-input",
          message: "Enter at least one number.",
        },
      ],
    };
  }

  const commaSections = trimmedInput.split(",");
  const tokens: string[] = [];
  const errors: ValidationIssue[] = [];

  commaSections.forEach((section, sectionIndex) => {
    const trimmedSection = section.trim();

    if (trimmedSection.length === 0) {
      errors.push({
        code: "empty-token",
        index: sectionIndex,
        message: "Remove the extra comma; every separator needs a number on both sides.",
      });
      return;
    }

    tokens.push(...trimmedSection.split(/\s+/));
  });

  const values = tokens.flatMap((token, tokenIndex) => {
    if (!NUMBER_PATTERN.test(token)) {
      errors.push({
        code: "invalid-number",
        index: tokenIndex,
        token,
        message: `“${token}” is not a valid number. Use digits like -2, 4.5, or 7.`,
      });
      return [];
    }

    const value = Number(token);

    if (!Number.isFinite(value)) {
      errors.push({
        code: "non-finite-number",
        index: tokenIndex,
        token,
        message: `“${token}” is too large or too small to calculate safely. Use a finite number.`,
      });
      return [];
    }

    return [value];
  });

  if (errors.length > 0) {
    return {
      ok: false,
      errors,
    };
  }

  return {
    ok: true,
    values,
  };
}

export function analyzeUngroupedData(input: string): UngroupedAnalysisResult {
  const parsed = parseUngroupedNumbers(input);

  if (!parsed.ok) {
    return parsed;
  }

  const calculated = calculateUngroupedStatistics(parsed.values);

  if (!calculated.ok) {
    return calculated;
  }

  return {
    ok: true,
    values: parsed.values,
    statistics: calculated.statistics,
  };
}

export function calculateUngroupedStatistics(
  values: readonly number[],
): UngroupedStatisticsResult {
  const errors = validateFiniteValues(values);

  if (errors.length > 0) {
    return {
      ok: false,
      errors,
    };
  }

  const inputValues = [...values];
  const sortedValues = [...values].sort((first, second) => first - second);
  const count = inputValues.length;
  const sum = inputValues.reduce((total, value) => total + value, 0);
  const min = sortedValues[0];
  const max = sortedValues[count - 1];
  const meanValue = sum / count;
  const medianValue = medianOfSorted(sortedValues);
  const mode = calculateMode(sortedValues);
  const quartiles = calculateQuartiles(sortedValues);
  const rangeValue = max - min;
  const squaredDeviationSum = inputValues.reduce(
    (total, value) => total + (value - meanValue) ** 2,
    0,
  );
  const populationVarianceValue = squaredDeviationSum / count;
  const populationStandardDeviationValue = Math.sqrt(populationVarianceValue);
  const sampleVarianceValue = count > 1 ? squaredDeviationSum / (count - 1) : null;
  const sampleStandardDeviationValue =
    sampleVarianceValue === null ? null : Math.sqrt(sampleVarianceValue);

  const mean = createMeanCalculation(inputValues, sum, count, meanValue);
  const median = createMedianCalculation(sortedValues, medianValue);
  const range = createRangeCalculation(min, max, rangeValue);
  const populationVariance = createPopulationVarianceCalculation(
    inputValues,
    meanValue,
    squaredDeviationSum,
    count,
    populationVarianceValue,
  );
  const sampleVariance = createSampleVarianceCalculation(
    inputValues,
    meanValue,
    squaredDeviationSum,
    count,
    sampleVarianceValue,
  );
  const populationStandardDeviation = createPopulationStandardDeviationCalculation(
    populationVarianceValue,
    populationStandardDeviationValue,
  );
  const sampleStandardDeviation = createSampleStandardDeviationCalculation(
    sampleVarianceValue,
    sampleStandardDeviationValue,
    count,
  );

  return {
    ok: true,
    statistics: {
      values: inputValues,
      sortedValues,
      count,
      sum,
      min,
      max,
      mean,
      median,
      mode,
      range,
      quartiles,
      variance: {
        population: populationVariance,
        sample: sampleVariance,
      },
      standardDeviation: {
        population: populationStandardDeviation,
        sample: sampleStandardDeviation,
      },
    },
  };
}

function validateFiniteValues(values: readonly number[]): ValidationIssue[] {
  if (values.length === 0) {
    return [
      {
        code: "empty-input",
        message: "Enter at least one number.",
      },
    ];
  }

  return values.flatMap((value, index) => {
    if (Number.isFinite(value)) {
      return [];
    }

    return [
      {
        code: "non-finite-number",
        index,
        token: String(value),
        message: `Value ${index + 1} is not finite. Use finite numbers only.`,
      },
    ];
  });
}

function calculateMode(sortedValues: readonly number[]): ModeCalculation {
  const frequencies = new Map<number, number>();

  sortedValues.forEach((value) => {
    frequencies.set(value, (frequencies.get(value) ?? 0) + 1);
  });

  const maxFrequency = Math.max(...frequencies.values());
  const modeValues =
    maxFrequency > 1
      ? [...frequencies.entries()]
          .filter(([, frequency]) => frequency === maxFrequency)
          .map(([value]) => value)
      : [];

  const hasMode = modeValues.length > 0;
  const frequencyTable = [...frequencies.entries()]
    .map(([value, frequency]) => `${formatNumber(value)} occurs ${frequency} time${frequency === 1 ? "" : "s"}`)
    .join("; ");

  return {
    values: modeValues,
    frequency: maxFrequency,
    hasMode,
    steps: [
      {
        id: "mode-frequency",
        label: "Find the mode",
        explanation: "The mode is the value, or values, that occur most often.",
        formula: "mode = value(s) with the highest frequency",
        substitution: frequencyTable,
        result: hasMode
          ? `mode = ${formatList(modeValues)} because each appears ${maxFrequency} times`
          : "no mode because every value appears once",
      },
    ],
  };
}

function calculateQuartiles(sortedValues: readonly number[]): QuartileCalculation {
  if (sortedValues.length === 1) {
    const onlyValue = sortedValues[0];

    return {
      q1: onlyValue,
      q2: onlyValue,
      q3: onlyValue,
      method: "median-of-halves",
      steps: [
        {
          id: "quartiles-single-value",
          label: "Find quartiles",
          explanation:
            "With one value, the lower quartile, median, and upper quartile are all the same value.",
          formula: "Q1 = Q2 = Q3 = the only value",
          substitution: formatNumber(onlyValue),
          result: `Q1 = ${formatNumber(onlyValue)}, Q2 = ${formatNumber(
            onlyValue,
          )}, Q3 = ${formatNumber(onlyValue)}`,
        },
      ],
    };
  }

  const midpoint = Math.floor(sortedValues.length / 2);
  const lowerHalf =
    sortedValues.length % 2 === 0
      ? sortedValues.slice(0, midpoint)
      : sortedValues.slice(0, midpoint);
  const upperHalf =
    sortedValues.length % 2 === 0
      ? sortedValues.slice(midpoint)
      : sortedValues.slice(midpoint + 1);
  const q1 = medianOfSorted(lowerHalf);
  const q2 = medianOfSorted(sortedValues);
  const q3 = medianOfSorted(upperHalf);

  return {
    q1,
    q2,
    q3,
    method: "median-of-halves",
    steps: [
      {
        id: "quartiles-median-of-halves",
        label: "Find quartiles",
        explanation:
          "Use the median-of-halves method: Q1 is the median of the lower half, Q2 is the median, and Q3 is the median of the upper half.",
        formula: "Q1 = median(lower half), Q2 = median(all values), Q3 = median(upper half)",
        substitution: `sorted values: ${formatList(sortedValues)}; lower half: ${formatList(
          lowerHalf,
        )}; upper half: ${formatList(upperHalf)}`,
        result: `Q1 = ${formatNumber(q1)}, Q2 = ${formatNumber(q2)}, Q3 = ${formatNumber(q3)}`,
      },
    ],
  };
}

function createMeanCalculation(
  values: readonly number[],
  sum: number,
  count: number,
  mean: number,
): NumericCalculation {
  return {
    value: mean,
    steps: [
      {
        id: "mean-sum-divide",
        label: "Find the mean",
        explanation: "Add every value, then divide by how many values there are.",
        formula: "mean = sum of values ÷ n",
        substitution: `(${formatList(values)}) gives ${formatNumber(sum)} ÷ ${count}`,
        result: `mean = ${formatNumber(mean)}`,
      },
    ],
  };
}

function createMedianCalculation(
  sortedValues: readonly number[],
  median: number,
): NumericCalculation {
  const middleIndex = Math.floor(sortedValues.length / 2);
  const isEven = sortedValues.length % 2 === 0;
  const substitution = isEven
    ? `(${formatNumber(sortedValues[middleIndex - 1])} + ${formatNumber(
        sortedValues[middleIndex],
      )}) ÷ 2`
    : `middle value of ${formatList(sortedValues)}`;

  return {
    value: median,
    steps: [
      {
        id: "median-middle-value",
        label: "Find the median",
        explanation:
          "Sort the values first. If there are two middle values, average those two values.",
        formula: isEven ? "median = (lower middle + upper middle) ÷ 2" : "median = middle value",
        substitution,
        result: `median = ${formatNumber(median)}`,
      },
    ],
  };
}

function createRangeCalculation(min: number, max: number, range: number): NumericCalculation {
  return {
    value: range,
    steps: [
      {
        id: "range-maximum-minus-minimum",
        label: "Find the range",
        explanation: "Subtract the smallest value from the largest value.",
        formula: "range = maximum − minimum",
        substitution: `${formatNumber(max)} − ${formatNumber(min)}`,
        result: `range = ${formatNumber(range)}`,
      },
    ],
  };
}

function createPopulationVarianceCalculation(
  values: readonly number[],
  mean: number,
  squaredDeviationSum: number,
  count: number,
  variance: number,
): NumericCalculation {
  return {
    value: variance,
    steps: [
      {
        id: "population-variance-average-squared-distance",
        label: "Find the population variance",
        explanation:
          "Population variance averages each squared distance from the mean across all values.",
        formula: "σ² = Σ(x − μ)² ÷ N",
        substitution: `${formatSquaredDeviationTerms(values, mean)} = ${formatNumber(
          squaredDeviationSum,
        )}; ${formatNumber(squaredDeviationSum)} ÷ ${count}`,
        result: `population variance = ${formatNumber(variance)}`,
      },
    ],
  };
}

function createSampleVarianceCalculation(
  values: readonly number[],
  mean: number,
  squaredDeviationSum: number,
  count: number,
  variance: number | null,
): NullableNumericCalculation {
  if (variance === null) {
    return {
      value: null,
      unavailableReason:
        "Sample variance needs at least two values because it divides by n − 1.",
      steps: [
        {
          id: "sample-variance-not-enough-values",
          label: "Find the sample variance",
          explanation: "Sample variance needs at least two values because it divides by n − 1.",
          formula: "s² = Σ(x − x̄)² ÷ (n − 1)",
          substitution: "n = 1, so n − 1 = 0",
          result: "sample variance is unavailable",
        },
      ],
    };
  }

  return {
    value: variance,
    steps: [
      {
        id: "sample-variance-average-squared-distance",
        label: "Find the sample variance",
        explanation:
          "Sample variance divides by n − 1 to estimate spread from a sample.",
        formula: "s² = Σ(x − x̄)² ÷ (n − 1)",
        substitution: `${formatSquaredDeviationTerms(values, mean)} = ${formatNumber(
          squaredDeviationSum,
        )}; ${formatNumber(squaredDeviationSum)} ÷ (${count} − 1)`,
        result: `sample variance = ${formatNumber(variance)}`,
      },
    ],
  };
}

function createPopulationStandardDeviationCalculation(
  variance: number,
  standardDeviation: number,
): NumericCalculation {
  return {
    value: standardDeviation,
    steps: [
      {
        id: "population-standard-deviation-square-root",
        label: "Find the population standard deviation",
        explanation: "Standard deviation is the square root of the variance.",
        formula: "σ = √σ²",
        substitution: `√${formatNumber(variance)}`,
        result: `population standard deviation = ${formatNumber(standardDeviation)}`,
      },
    ],
  };
}

function createSampleStandardDeviationCalculation(
  variance: number | null,
  standardDeviation: number | null,
  count: number,
): NullableNumericCalculation {
  if (variance === null || standardDeviation === null) {
    return {
      value: null,
      unavailableReason:
        "Sample standard deviation needs sample variance, which needs at least two values.",
      steps: [
        {
          id: "sample-standard-deviation-not-enough-values",
          label: "Find the sample standard deviation",
          explanation:
            "Sample standard deviation cannot be calculated when sample variance is unavailable.",
          formula: "s = √s²",
          substitution: `n = ${count}, so sample variance is unavailable`,
          result: "sample standard deviation is unavailable",
        },
      ],
    };
  }

  return {
    value: standardDeviation,
    steps: [
      {
        id: "sample-standard-deviation-square-root",
        label: "Find the sample standard deviation",
        explanation: "Sample standard deviation is the square root of the sample variance.",
        formula: "s = √s²",
        substitution: `√${formatNumber(variance)}`,
        result: `sample standard deviation = ${formatNumber(standardDeviation)}`,
      },
    ],
  };
}

function medianOfSorted(sortedValues: readonly number[]): number {
  const middleIndex = Math.floor(sortedValues.length / 2);

  if (sortedValues.length % 2 === 1) {
    return sortedValues[middleIndex];
  }

  return (sortedValues[middleIndex - 1] + sortedValues[middleIndex]) / 2;
}

function formatSquaredDeviationTerms(values: readonly number[], mean: number): string {
  return values.map((value) => `(${formatNumber(value)} − ${formatNumber(mean)})²`).join(" + ");
}

function formatList(values: readonly number[]): string {
  return values.map(formatNumber).join(", ");
}

function formatNumber(value: number): string {
  const normalizedValue = Object.is(value, -0) ? 0 : value;

  if (Number.isInteger(normalizedValue)) {
    return String(normalizedValue);
  }

  return Number(normalizedValue.toPrecision(12)).toString();
}
