import type { Metadata } from "next";
import NotePage from "../note-page";

export const metadata: Metadata = { title: "Frequency Response | CircuitBench" };

export default function FrequencyResponse() {
  return (
    <NotePage topicId="frequency-response">
      <section aria-labelledby="meaning">
        <h2 id="meaning">What frequency response measures</h2>
        <p>Apply a sinusoid and let the transients settle. For a stable linear time-invariant circuit, the output has the same frequency as the input, with a possibly different amplitude and phase. Keep the input amplitude fixed and repeat at different frequencies to see which signals the circuit passes or attenuates.</p>
        <div className="study-equation">
          <math display="block"><mrow><mi>H</mi><mo>(</mo><mi>j</mi><mi>ω</mi><mo>)</mo></mrow><mo>=</mo>
            <mfrac><mrow><mi>Y</mi><mo>(</mo><mi>j</mi><mi>ω</mi><mo>)</mo></mrow><mrow><mi>X</mi><mo>(</mo><mi>j</mi><mi>ω</mi><mo>)</mo></mrow></mfrac>
          </math>
        </div>
        <dl className="study-definitions">
          <div><dt>Magnitude</dt><dd>The output amplitude divided by the input amplitude. A magnitude of 0.5 means the output has half the input amplitude. For an amplitude ratio, use 20 log₁₀|H(jω)| to express gain in dB.</dd></div>
          <div><dt>Phase</dt><dd>The output angle minus the input angle. A negative phase means the output lags. At a given frequency, −90° means the output is a quarter cycle behind.</dd></div>
          <div><dt>Frequency</dt><dd>Use <math><mi>ω</mi><mo>=</mo><mn>2</mn><mi>π</mi><mi>f</mi></math> to convert frequency in hertz to angular frequency in rad/s. A Bode plot shows gain and phase on logarithmic frequency axes.</dd></div>
        </dl>
      </section>
      <section aria-labelledby="rc-example">
        <h2 id="rc-example">Worked example · RC low-pass</h2>
        <p>Take the output across the capacitor. At low frequency the capacitor impedance is large, so most of the input voltage appears across it. As frequency increases, that impedance falls and a smaller fraction of the voltage appears at the output.</p>
        <div className="study-equation">
          <math display="block"><mrow><mi>H</mi><mo>(</mo><mi>j</mi><mi>ω</mi><mo>)</mo></mrow><mo>=</mo>
            <mfrac><mn>1</mn><mrow><mn>1</mn><mo>+</mo><mi>j</mi><mi>ω</mi><mi>R</mi><mi>C</mi></mrow></mfrac>
            <mo>,</mo><msub><mi>ω</mi><mi>c</mi></msub><mo>=</mo><mfrac><mn>1</mn><mrow><mi>R</mi><mi>C</mi></mrow></mfrac>
          </math>
        </div>
        <p>For <strong>4.7 kΩ</strong> and <strong>100 nF</strong>, the time constant is <strong>0.470 ms</strong>. The cutoff is about <strong>2,128 rad/s</strong>, or <strong>339 Hz</strong>. At cutoff, ωRC equals 1, so the denominator is 1 + j. Its magnitude is √2 and its angle is +45°. Taking the reciprocal gives a magnitude of about 0.707 and a phase of −45°.</p>
        <div className="study-table"><table>
          <thead><tr><th scope="col">Frequency</th><th scope="col">Magnitude</th><th scope="col">Phase</th></tr></thead>
          <tbody>
            <tr><th scope="row">Well below cutoff</th><td>Nearly 1 (0 dB)</td><td>Near 0°</td></tr>
            <tr><th scope="row">At cutoff</th><td>About 0.707 (−3.01 dB)</td><td>−45°</td></tr>
            <tr><th scope="row">Well above cutoff</th><td>Falls at about −20 dB/decade</td><td>Approaches −90°</td></tr>
          </tbody>
        </table></div>
        <p className="study-callout"><strong>Exact versus sketch.</strong> The exact first-order response is −3.01 dB at cutoff. The two straight-line magnitude asymptotes for this unity-gain filter meet at 0 dB there.</p>
      </section>
      <section aria-labelledby="filter-types">
        <h2 id="filter-types">Identify the response from the plot</h2>
        <ul className="study-filter-list">
          <li><strong>Low-pass</strong> passes low frequencies and attenuates high frequencies.</li>
          <li><strong>High-pass</strong> attenuates low frequencies and passes high frequencies.</li>
          <li><strong>Band-pass</strong> passes frequencies between lower and upper cutoffs.</li>
          <li><strong>Band-stop</strong> attenuates a band of frequencies and passes frequencies on either side.</li>
        </ul>
        <p className="study-reference">Course reference · Makerere University ELE2111 Frequency Response notes, pp. 2–18.</p>
      </section>
    </NotePage>
  );
}
