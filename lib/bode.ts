type Polynomial = number[];
export type Transfer = { numerator: Polynomial; denominator: Polynomial };
const degreeLimit = 16;

function trim(poly: Polynomial): Polynomial {
  while (poly.length > 1 && poly.at(-1) === 0) poly.pop();
  if (poly.some(value => !Number.isFinite(value) || Math.abs(value) > 1e100)) {
    throw new Error("The coefficients are too large. Rescale the expression and try again.");
  }
  return poly;
}

function add(a: Polynomial, b: Polynomial, sign: number) {
  return trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? 0) + sign * (b[i] ?? 0)));
}

function multiply(a: Polynomial, b: Polynomial) {
  if (a.length + b.length - 2 > degreeLimit) throw new Error("Use polynomials of degree 16 or less.");
  const result = Array<number>(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) result[i + j] += a[i] * b[j];
  }
  return trim(result);
}

function constant(value: number): Transfer {
  return { numerator: [value], denominator: [1] };
}

export function divide(a: Transfer, b: Transfer): Transfer {
  if (b.numerator.every(value => value === 0)) throw new Error("The divisor must be nonzero.");
  return {
    numerator: multiply(a.numerator, b.denominator),
    denominator: multiply(a.denominator, b.numerator),
  };
}

function product(a: Transfer, b: Transfer): Transfer {
  return { numerator: multiply(a.numerator, b.numerator), denominator: multiply(a.denominator, b.denominator) };
}

export function parseTransfer(source: string): Transfer {
  const input = source.replaceAll("−", "-").replaceAll("×", "*").replaceAll("·", "*").replaceAll("²", "^2").replaceAll("³", "^3").trim();
  if (!input || input.length > 240) throw new Error("Enter an expression between 1 and 240 characters.");
  const tokens = input.match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|s|[+*/^()-]|\S/gi) ?? [];
  let position = 0;
  const peek = () => tokens[position]?.toLowerCase();
  const take = () => tokens[position++]?.toLowerCase();
  const number = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;

  function atom(): Transfer {
    const token = take();
    if (token === "(") {
      const result = sum();
      if (take() !== ")") throw new Error("Check the matching parentheses.");
      return result;
    }
    if (token === "s") return { numerator: [0, 1], denominator: [1] };
    if (token && number.test(token)) return constant(trim([Number(token)])[0]);
    throw new Error(token ? `Unexpected “${token}”. Use numbers, s, parentheses and + − * / ^.` : "The expression is incomplete.");
  }

  function power(): Transfer {
    const base = atom();
    if (peek() !== "^") return base;
    take();
    const negative = peek() === "-";
    if (negative || peek() === "+") take();
    const token = take() ?? "";
    const exponent = Number(token);
    if (!/^\d+$/.test(token) || exponent > degreeLimit) throw new Error("Use integer powers from −16 to 16.");
    if (exponent === 0) return constant(1);
    const factor = negative ? divide(constant(1), base) : base;
    let result = constant(1);
    for (let i = 0; i < exponent; i++) result = product(result, factor);
    return result;
  }

  function signed(): Transfer {
    if (peek() === "+") {
      take();
      return signed();
    }
    if (peek() === "-") {
      take();
      return product(constant(-1), signed());
    }
    return power();
  }

  function term(): Transfer {
    let result = signed();
    while (peek() === "*" || peek() === "/" || peek() === "(" || peek() === "s") {
      const operator = peek();
      if (operator === "*" || operator === "/") take();
      const right = signed();
      result = operator === "/" ? divide(result, right) : product(result, right);
    }
    return result;
  }

  function sum(): Transfer {
    let result = term();
    while (peek() === "+" || peek() === "-") {
      const operator = take();
      const right = term();
      result = {
        numerator: add(multiply(result.numerator, right.denominator), multiply(right.numerator, result.denominator), operator === "+" ? 1 : -1),
        denominator: multiply(result.denominator, right.denominator),
      };
    }
    return result;
  }

  const result = sum();
  if (position < tokens.length) throw new Error(`Unexpected “${peek()}”. Check the operators and parentheses.`);
  return result;
}
