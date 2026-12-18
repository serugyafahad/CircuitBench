export const studyTopics = [
{id:"course",title:"Course notebook · six documents",category:"LECTURE COMPANION",summary:"Original diagrams, solved circuits, proofs and tests with bracketed answers."},
  {
    id: "bode-plots",
    title: "Bode Plot Notes",
    category: "EXAM METHOD",
    summary: "Factor the transfer function, build the slope table, and sketch magnitude and phase by hand.",
  },
  {
    id: "frequency-response",
    title: "Frequency Response",
    category: "CORE CONCEPTS",
    summary: "Understand gain, phase, cutoff, and what a circuit does when you change the input frequency.",
  },
{id:"phasors",title:"Phasors",category:"ENGINEERING FOUNDATIONS",summary:"Represent sinusoidal steady state with complex amplitudes."},
{id:"laplace",title:"Laplace Transforms",category:"ENGINEERING FOUNDATIONS",summary:"Move differential equations into the s domain."},
{id:"transients",title:"Transient Response",category:"ENGINEERING FOUNDATIONS",summary:"Understand initial values, final values and time constants."},
{id:"resonance",title:"Resonance",category:"ENGINEERING FOUNDATIONS",summary:"Connect natural frequency, damping and response peaks."},
{id:"filters",title:"Filters",category:"ENGINEERING FOUNDATIONS",summary:"Recognize passbands, stopbands and cutoff behavior."},
{id:"two-ports",title:"Two-Port Networks",category:"ENGINEERING FOUNDATIONS",summary:"Describe an electrical network through its terminals."},
{id:"fourier",title:"Fourier Series & Harmonics",category:"SIGNALS & CIRCUITS",summary:"Derive coefficients, solve each harmonic, and calculate RMS and power using the JSS examples."},
{id:"coupling",title:"Magnetic Coupling",category:"COUPLED CIRCUITS",summary:"Use dot conventions, mesh equations and stored energy with the original lecture circuit."},
] as const;
