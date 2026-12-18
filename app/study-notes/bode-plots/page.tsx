import type { Metadata } from "next";
import NotePage from "../note-page";

export const metadata: Metadata = { title: "Bode Plot Notes | CircuitBench" };

export default function BodeNotes() {
  return (
    <NotePage topicId="bode-plots">
      <section aria-labelledby="exam-method">
        <h2 id="exam-method">How to sketch a Bode plot in an exam</h2>
        <p>Use this method when the question asks for a straight-line sketch. If it asks for exact values at particular frequencies, substitute <math><mi>s</mi><mo>=</mo><mi>j</mi><mi>ω</mi></math> into the original transfer function and calculate those values separately.</p>
        <ol className="study-steps">
          <li><strong>Write and factor the transfer function.</strong> Pull out the constant gain <math><mi>K</mi></math> and any powers of <math><mi>s</mi></math> at the origin. For a real left-half-plane pole or zero, write <math><mrow><mi>s</mi><mo>+</mo><mi>a</mi></mrow><mo>=</mo><mi>a</mi><mrow><mo>(</mo><mn>1</mn><mo>+</mo><mfrac><mi>s</mi><mi>a</mi></mfrac><mo>)</mo></mrow></math>, where <math><mi>a</mi><mo>&gt;</mo><mn>0</mn></math>. Include the extracted constants in <math><mi>K</mi></math>.</li>
          <li><strong>List the factors and corners.</strong> Put the finite corner frequencies in ascending order. The factor above has a corner at <math><mi>ω</mi><mo>=</mo><mi>a</mi></math> rad/s. Record repeated factors with their multiplicity. Powers of <math><mi>s</mi></math> at the origin contribute from the start of the plot. A complex-conjugate pair has a corner at its natural frequency and changes the magnitude slope by 40 dB/decade per pair.</li>
          <li><strong>Draw two aligned logarithmic axes.</strong> Use the same frequency ticks in rad/s on both. Equal horizontal distances represent equal ratios, so 1 to 10 occupies the same width as 10 to 100. Label the vertical axes in dB and degrees.</li>
          <li><strong>Anchor the magnitude and build the slope table.</strong> Below the first finite corner, combine the constant contribution <math><mn>20</mn><msub><mi>log</mi><mn>10</mn></msub><mo>|</mo><mi>K</mi><mo>|</mo></math> with the origin terms. At each corner add the new slope change to the existing slope and continue the straight line from its current height.</li>
          <li><strong>Build the phase plot.</strong> Start with the phase from the sign of <math><mi>K</mi></math> and the origin terms. For each first-order left-half-plane factor, mark a straight ramp from one decade below its corner to one decade above it. At the corner it is halfway through its phase change. Add the phase contributions at each frequency.</li>
          <li><strong>Label your answer.</strong> Show individual factors with dotted lines and the combined result with a solid line. Mark the corners, indicate the magnitude slopes in dB/decade, and check the low- and high-frequency behavior.</li>
        </ol>
      </section>
      <section aria-labelledby="factor-rules">
        <h2 id="factor-rules">First-order rules to remember</h2>
        <div className="study-table"><table>
          <thead><tr><th scope="col">Factor</th><th scope="col">Magnitude contribution</th><th scope="col">Phase contribution</th></tr></thead>
          <tbody>
            <tr><th scope="row">Constant gain</th><td>Flat at 20 log₁₀|K| dB</td><td>0° for positive K, 180° for negative K</td></tr>
            <tr><th scope="row">Zero at the origin</th><td>+20 dB/decade throughout, crossing 0 dB at 1 rad/s</td><td>+90° throughout</td></tr>
            <tr><th scope="row">Pole at the origin</th><td>−20 dB/decade throughout, crossing 0 dB at 1 rad/s</td><td>−90° throughout</td></tr>
            <tr><th scope="row">Finite left-half-plane zero</th><td>Flat at 0 dB, then +20 dB/decade after the corner</td><td>0° → +45° at the corner → +90°</td></tr>
            <tr><th scope="row">Finite left-half-plane pole</th><td>Flat at 0 dB, then −20 dB/decade after the corner</td><td>0° → −45° at the corner → −90°</td></tr>
          </tbody>
        </table></div>
        <p>Multiply the contribution of a repeated factor by its multiplicity. A right-half-plane first-order factor has the same magnitude contribution as its left-half-plane counterpart, with the phase contribution reversed. Keep any constant sign in K.</p>
      </section>
      <section aria-labelledby="worked-bode">
        <h2 id="worked-bode">Worked sketch from pages 35–36</h2>
        <div className="study-equation">
          <math display="block"><mrow><mi>H</mi><mo>(</mo><mi>s</mi><mo>)</mo></mrow><mo>=</mo><mfrac>
            <mrow><mn>50</mn><mi>s</mi></mrow>
            <mrow><mrow><mo>(</mo><mi>s</mi><mo>+</mo><mn>4</mn><mo>)</mo></mrow><msup><mrow><mo>(</mo><mi>s</mi><mo>+</mo><mn>10</mn><mo>)</mo></mrow><mn>2</mn></msup></mrow>
          </mfrac><mo>,</mo><mi>K</mi><mo>=</mo><mfrac><mn>1</mn><mn>8</mn></mfrac></math>
        </div>
        <p>Factoring 4 and two copies of 10 from the denominator gives a gain of 50 divided by 400. The numerator gives one origin zero. The denominator gives one pole at 4 rad/s and two at 10 rad/s.</p>
        <div className="study-table"><table>
          <thead><tr><th scope="col">Frequency range</th><th scope="col">Magnitude slope</th><th scope="col">What to draw</th></tr></thead>
          <tbody>
            <tr><th scope="row">Below 4 rad/s</th><td>+20 dB/decade</td><td>Pass through −18.06 dB at 1 rad/s and rise to about −6.02 dB at 4 rad/s.</td></tr>
            <tr><th scope="row">4 to 10 rad/s</th><td>0 dB/decade</td><td>Continue horizontally at −6.02 dB.</td></tr>
            <tr><th scope="row">Above 10 rad/s</th><td>−40 dB/decade</td><td>Fall to about −46.02 dB at 100 rad/s.</td></tr>
          </tbody>
        </table></div>
        <p>Phase starts at <strong>+90°</strong>. The 4 rad/s pole ramps down by 90° from 0.4 to 40 rad/s. The double pole ramps down by 180° from 1 to 100 rad/s. Add both ramps to the starting phase to reach <strong>−180°</strong> at 100 rad/s.</p>
        <p className="study-callout"><strong>Exam check.</strong> Magnitude slopes accumulate at each corner. The phase ramps begin a decade earlier, so their start points differ from the magnitude corners.</p>
        <p className="study-reference">Course reference · Makerere University ELE2111 Frequency Response notes, pp. 17–36.</p>
      </section>
    </NotePage>
  );
}
