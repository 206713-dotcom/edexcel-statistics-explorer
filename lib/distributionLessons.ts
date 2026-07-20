export interface WorkedMarkPoint {
  code: "B1" | "M1" | "A1";
  text: string;
  maths?: string;
}

export interface DistributionLessonDefinition {
  title: string;
  scenario: string;
  defineVariable: string;
  model: string;
  prediction: string;
  question: string;
  markScheme: WorkedMarkPoint[];
  interpretation: string;
  assumptions: string[];
  commonErrors: string[];
}

export const distributionLessons: Record<string, DistributionLessonDefinition> = {
  "general-continuous": {
    title: "Finding a normalising constant",
    scenario: "A lifetime model has density f(x)=kx on 0≤x≤2 and zero elsewhere.",
    defineVariable: "Let X be the scaled lifetime of a randomly chosen component.",
    model: "f(x)=kx,\quad 0\le x\le2",
    prediction: "The density rises with x, so values above 1 should contain more than half the probability.",
    question: "Find k and hence P(X>1).",
    markScheme: [
      { code: "M1", text: "Use the total-area condition", maths: "\int_0^2kx\,dx=1" },
      { code: "A1", text: "Solve for the normalising constant", maths: "2k=1\Rightarrow k=\frac12" },
      { code: "M1", text: "Integrate over the required region", maths: "P(X>1)=\int_1^2\frac{x}{2}\,dx" },
      { code: "A1", text: "Evaluate the probability", maths: "P(X>1)=\frac34" },
    ],
    interpretation: "Three quarters of components have a scaled lifetime greater than one under this model.",
    assumptions: ["The density is non-negative throughout its support.", "The constant k makes the total area exactly one."],
    commonErrors: ["Finding a probability before normalising the PDF.", "Using f(1) as P(X=1) for a continuous variable."],
  },
  "discrete-uniform": {
    title: "Fair die movement",
    scenario: "A fair six-sided die determines how many spaces a player moves.",
    defineVariable: "Let X be the number of spaces moved.",
    model: "X\\sim DU(1,6)",
    prediction: "Only outcomes 5 and 6 qualify, so the answer should be near one third.",
    question: "Find P(X ≥ 5).",
    markScheme: [
      { code: "B1", text: "Identify the equally likely outcomes", maths: "X\\in\\{1,2,3,4,5,6\\}" },
      { code: "M1", text: "Count favourable outcomes over total outcomes", maths: "P(X\\ge5)=\\frac{2}{6}" },
      { code: "A1", text: "Give the simplified probability", maths: "P(X\\ge5)=\\frac13" },
    ],
    interpretation: "The player moves at least five spaces on one third of turns in the long run.",
    assumptions: ["All six integer outcomes are equally likely.", "Both endpoints are included."],
    commonErrors: ["Using b−a instead of b−a+1.", "Treating the model as continuous."],
  },
  binomial: {
    title: "Faulty components",
    scenario: "Ten independent components each have probability 0.2 of being faulty.",
    defineVariable: "Let X be the number of faulty components among the ten.",
    model: "X\\sim B(10,0.2)",
    prediction: "The mean is np=2, so exactly two faults should be quite plausible.",
    question: "Find P(X = 2).",
    markScheme: [
      { code: "B1", text: "State the Binomial model and parameters", maths: "X\\sim B(10,0.2)" },
      { code: "M1", text: "Substitute into the Binomial PMF", maths: "P(X=2)=\\binom{10}{2}(0.2)^2(0.8)^8" },
      { code: "A1", text: "Calculate accurately", maths: "P(X=2)=0.30199" },
    ],
    interpretation: "About 30.2% of comparable batches contain exactly two faulty components.",
    assumptions: ["There are a fixed ten trials.", "Fault status is independent with constant probability 0.2.", "Each component has two relevant outcomes."],
    commonErrors: ["Using a cumulative probability for an exact event.", "Forgetting the combination term.", "Using different p values between trials."],
  },
  poisson: {
    title: "Quiet help-desk interval",
    scenario: "A help desk receives an average of three calls per ten-minute interval.",
    defineVariable: "Let X be the number of calls in the next ten minutes.",
    model: "X\\sim Po(3)",
    prediction: "Zero calls is possible but uncommon because the expected count is three.",
    question: "Find P(X = 0).",
    markScheme: [
      { code: "B1", text: "Use the rate for the matching interval", maths: "\\lambda=3" },
      { code: "M1", text: "Apply the Poisson PMF", maths: "P(X=0)=e^{-3}\\frac{3^0}{0!}" },
      { code: "A1", text: "Calculate accurately", maths: "P(X=0)=0.04979" },
    ],
    interpretation: "Roughly 5% of ten-minute intervals contain no calls.",
    assumptions: ["Calls occur independently.", "The average rate is constant.", "Two events cannot occur at exactly the same instant in the model."],
    commonErrors: ["Failing to rescale λ when the interval changes.", "Using λ² as the variance."],
  },
  geometric: {
    title: "Waiting for a successful login",
    scenario: "Each independent login attempt succeeds with probability 0.25.",
    defineVariable: "Let X be the trial number of the first successful login.",
    model: "X\\sim Geo(0.25)",
    prediction: "Needing more than four attempts means the first four all fail.",
    question: "Find P(X > 4).",
    markScheme: [
      { code: "B1", text: "Translate the event into four failures", maths: "P(X>4)=P(FFFF)" },
      { code: "M1", text: "Use independence", maths: "P(X>4)=(1-0.25)^4" },
      { code: "A1", text: "Calculate accurately", maths: "P(X>4)=0.31641" },
    ],
    interpretation: "About 31.6% of users still have no successful login after four attempts.",
    assumptions: ["Attempts are independent.", "The success probability stays at 0.25.", "Trial counting starts at one."],
    commonErrors: ["Starting the support at zero.", "Using exponent x instead of x−1 for P(X=x)."],
  },
  "negative-binomial": {
    title: "Third successful sale",
    scenario: "Each independent customer contact produces a sale with probability 0.4.",
    defineVariable: "Let T be the contact number on which the third sale occurs.",
    model: "T\\sim NB(3,0.4)",
    prediction: "For T=5, the fifth contact must be a sale and exactly two of the first four must be sales.",
    question: "Find P(T = 5).",
    markScheme: [
      { code: "B1", text: "Fix the final trial as the third success", maths: "\\binom{4}{2}" },
      { code: "M1", text: "Apply the Negative Binomial PMF", maths: "P(T=5)=\\binom42(0.4)^3(0.6)^2" },
      { code: "A1", text: "Calculate accurately", maths: "P(T=5)=0.13824" },
    ],
    interpretation: "About 13.8% of sequences reach their third sale on contact five.",
    assumptions: ["Contacts are independent.", "The sale probability is constant.", "T counts total trials, not failures."],
    commonErrors: ["Using 5 choose 3 instead of 4 choose 2.", "Mixing trial-count and failure-count conventions."],
  },
  "continuous-uniform": {
    title: "Delivery arrival window",
    scenario: "A delivery time is equally likely anywhere from 2 to 10 minutes.",
    defineVariable: "Let X be the delivery time in minutes.",
    model: "X\\sim U(2,10)",
    prediction: "The interval from 4 to 7 has length three out of a total length eight.",
    question: "Find P(4 < X < 7).",
    markScheme: [
      { code: "B1", text: "Find the full interval width", maths: "10-2=8" },
      { code: "M1", text: "Use favourable length over total length", maths: "P(4<X<7)=\\frac{7-4}{10-2}" },
      { code: "A1", text: "Calculate accurately", maths: "P(4<X<7)=0.375" },
    ],
    interpretation: "The delivery falls in that three-minute window 37.5% of the time.",
    assumptions: ["Equal-length subintervals are equally likely.", "The measurement is continuous."],
    commonErrors: ["Counting endpoints as separate outcomes.", "Using interval midpoint instead of length."],
  },
  normal: {
    title: "Fish mass threshold",
    scenario: "Fish masses are Normal with mean 100 g and standard deviation 15 g.",
    defineVariable: "Let X be the mass of a randomly selected fish in grams.",
    model: "X\\sim N(100,15^2)",
    prediction: "A mass of 115 g is one standard deviation above the mean, so the left-tail probability should exceed 0.5.",
    question: "Find P(X < 115).",
    markScheme: [
      { code: "B1", text: "Use the standard deviation, not the variance", maths: "\\sigma=15" },
      { code: "M1", text: "Standardise", maths: "z=\\frac{115-100}{15}=1" },
      { code: "A1", text: "Read the Standard Normal probability", maths: "P(X<115)=\\Phi(1)=0.84134" },
      { code: "B1", text: "Interpret in context", maths: "84.1\\%" },
    ],
    interpretation: "Approximately 84.1% of fish weigh below 115 g.",
    assumptions: ["Fish masses are adequately modelled by a Normal distribution.", "The stated 15 g is the population standard deviation."],
    commonErrors: ["Dividing by 225 instead of 15.", "Taking the wrong Normal tail.", "Omitting units or context."],
  },
  "standard-normal": {
    title: "Unusually high z-score",
    scenario: "A standardised measurement has z=1.96.",
    defineVariable: "Let Z be signed distance from the mean in standard-deviation units.",
    model: "Z\\sim N(0,1)",
    prediction: "1.96 is a familiar upper-tail boundary, leaving about 2.5% above it.",
    question: "Find P(Z > 1.96).",
    markScheme: [
      { code: "M1", text: "Use the complement of the left-tail CDF", maths: "P(Z>1.96)=1-\\Phi(1.96)" },
      { code: "A1", text: "Calculate the upper-tail probability", maths: "P(Z>1.96)=0.0250" },
    ],
    interpretation: "Only about 2.5% of standardised observations exceed 1.96.",
    assumptions: ["The original quantity has been standardised correctly.", "The required event is the upper tail."],
    commonErrors: ["Reporting 0.975 instead of its complement.", "Standardising with variance rather than standard deviation."],
  },
  "chi-squared": {
    title: "Large discrepancy statistic",
    scenario: "A goodness-of-fit statistic has six degrees of freedom and observed value 12.592.",
    defineVariable: "Let X be the chi-squared discrepancy statistic under H₀.",
    model: "X\\sim\\chi^2(6)",
    prediction: "Chi-squared tests use the right tail because larger discrepancies are less compatible with H₀.",
    question: "Find P(X > 12.592).",
    markScheme: [
      { code: "B1", text: "Use the correct degrees of freedom", maths: "v=6" },
      { code: "M1", text: "Select the right tail", maths: "P(\\chi^2_6>12.592)" },
      { code: "A1", text: "Read the critical-tail probability", maths: "P(X>12.592)\\approx0.05" },
    ],
    interpretation: "A statistic this large occurs in roughly 5% of samples when H₀ is true.",
    assumptions: ["Expected-frequency conditions are satisfied when used for goodness of fit.", "Degrees of freedom account for constraints and estimated parameters."],
    commonErrors: ["Using the left tail.", "Forgetting to subtract estimated parameters from the degrees of freedom."],
  },
  t: {
    title: "Small-sample mean test",
    scenario: "A one-sample t statistic equals 1.833 with nine degrees of freedom.",
    defineVariable: "Let T measure the sample-mean difference in estimated standard-error units.",
    model: "T\\sim t(9)\\text{ under }H_0",
    prediction: "The t distribution has heavier tails than Z, so the upper-tail probability is about 5%.",
    question: "Find P(T > 1.833).",
    markScheme: [
      { code: "B1", text: "Use n−1 degrees of freedom", maths: "v=9" },
      { code: "M1", text: "Select the upper t tail", maths: "P(t_9>1.833)" },
      { code: "A1", text: "Read the probability", maths: "P(T>1.833)\\approx0.05" },
    ],
    interpretation: "A t statistic at least this large occurs in about 5% of samples under H₀.",
    assumptions: ["The sample is independent and comes from a Normal population for a small-sample exact test.", "Population variance is unknown and estimated by s²."],
    commonErrors: ["Using a z critical value.", "Using n rather than n−1 degrees of freedom."],
  },
  f: {
    title: "Comparing two process variances",
    scenario: "A variance ratio is compared with an F distribution having 5 and 10 degrees of freedom.",
    defineVariable: "Let F be the numerator sample variance divided by the denominator sample variance.",
    model: "F\\sim F(5,10)\\text{ under }H_0",
    prediction: "F is positive and right-skewed; a value around 3.33 is in the upper 5% tail.",
    question: "Estimate P(F > 3.326).",
    markScheme: [
      { code: "B1", text: "Keep the variance order matched to the df order", maths: "F=\\frac{S_1^2}{S_2^2}\\sim F(5,10)" },
      { code: "M1", text: "Use the upper tail", maths: "P(F_{5,10}>3.326)" },
      { code: "A1", text: "Read the probability", maths: "P(F>3.326)\\approx0.05" },
    ],
    interpretation: "A ratio at least this large occurs in about 5% of samples when the population variances are equal.",
    assumptions: ["The two samples are independent.", "Both populations are Normal.", "The numerator and denominator match v₁ and v₂."],
    commonErrors: ["Reversing the variance ratio without swapping degrees of freedom.", "Assuming the F distribution is symmetric."],
  },
};

export interface DiagnosticFeedback {
  tone: "good" | "warning" | "missing";
  text: string;
}

export function diagnoseDistributionWorking(distributionId: string, working: string): DiagnosticFeedback[] {
  const text = working.toLowerCase().replace(/\s+/g, " ");
  const lesson = distributionLessons[distributionId];
  if (!text.trim()) return [{ tone: "missing", text: "Enter your model, calculation and conclusion so the checker has something to inspect." }];

  const feedback: DiagnosticFeedback[] = [];
  const hasModel = /~|sim|distribution|binomial|poisson|geometric|normal|chi|t\s*\(|f\s*\(/.test(text);
  feedback.push(hasModel ? { tone: "good", text: "A probability model or distribution appears to be stated." } : { tone: "missing", text: "State the distribution and its parameters before calculating." });

  if (["normal", "standard-normal"].includes(distributionId)) {
    if (/divide.{0,20}(variance|σ\^?2|sigma\^?2|225)/.test(text)) feedback.push({ tone: "warning", text: "Standardise using the standard deviation σ, not the variance σ²." });
    else feedback.push({ tone: "good", text: "No obvious variance-for-standard-deviation mix-up was detected." });
  }
  if (distributionId === "binomial" && /p\s*\(\s*x\s*<\s*\d+\s*\)/.test(text) && !/-\s*1|x\s*≤|x\s*<=/.test(text)) feedback.push({ tone: "warning", text: "For an integer variable, convert P(X<k) to P(X≤k−1)." });
  if (distributionId === "poisson" && /minute|hour|day/.test(text) && !/scale|×|\*|\/|lambda|λ/.test(text)) feedback.push({ tone: "warning", text: "Check that λ has been rescaled to the time interval in the question." });
  if (distributionId === "geometric" && /x\s*=\s*0|starts? at 0/.test(text)) feedback.push({ tone: "warning", text: "This course convention counts the trial of first success, so X starts at 1." });
  if (distributionId === "negative-binomial" && /choose|c\s*\(/.test(text) && !/x\s*-\s*1|r\s*-\s*1/.test(text)) feedback.push({ tone: "warning", text: "For the rth success on trial x, arrange r−1 successes in the first x−1 trials." });
  if (distributionId === "chi-squared" && !/df|degree|v\s*=|ν\s*=/.test(text)) feedback.push({ tone: "missing", text: "Show how the chi-squared degrees of freedom were obtained." });
  if (distributionId === "t" && /df\s*=\s*n(?!\s*-)|degree.{0,12}=\s*n(?!\s*-)/.test(text)) feedback.push({ tone: "warning", text: "A one-sample t test normally uses n−1 degrees of freedom." });
  if (distributionId === "f" && !/s\s*[₁1]\s*\^?2|variance|ratio/.test(text)) feedback.push({ tone: "missing", text: "Write the variance ratio explicitly and keep its order matched to v₁ and v₂." });

  const hasAnswer = /=\s*-?\d|probability|p\s*\(/.test(text);
  feedback.push(hasAnswer ? { tone: "good", text: "A numerical or probability result appears in the working." } : { tone: "missing", text: "Finish with a numerical probability or statistic." });
  const hasContext = /therefore|so |hence|chance|probability|evidence|means|interpret|of (fish|calls|trials|components|samples)/.test(text);
  feedback.push(hasContext ? { tone: "good", text: "The answer appears to include some interpretation." } : { tone: "missing", text: `Add a conclusion in context. For example: ${lesson?.interpretation ?? "interpret the result in the original situation."}` });
  return feedback;
}
