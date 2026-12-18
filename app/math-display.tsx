export function MathNumber({ value }: { value: number }) {
  const [coefficient, exponent] = Number(value.toPrecision(8)).toString().split("e");
  if (exponent === undefined) return <mn>{coefficient.replace("-", "−")}</mn>;
  return <mrow><mn>{coefficient.replace("-", "−")}</mn><mo>×</mo><msup><mn>10</mn><mn>{Number(exponent).toString().replace("-", "−")}</mn></msup></mrow>;
}

export function Polynomial({ values }: { values: number[] }) {
  const terms = values.map((value, power) => ({ value, power })).filter(term => term.value !== 0).reverse();
  return <mrow>{terms.map(({ value, power }, i) => (
    <mrow key={power}>
      {(i > 0 || value < 0) && <mo>{value < 0 ? "−" : "+"}</mo>}
      {(Math.abs(value) !== 1 || power === 0) && <MathNumber value={Math.abs(value)}/>}
      {power === 1 ? <mi>s</mi> : power > 1 ? <msup><mi>s</mi><mn>{power}</mn></msup> : null}
    </mrow>
  ))}</mrow>;
}

