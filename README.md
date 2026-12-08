# SignalLab

SignalLab is an A/B testing workbench. Choose whether to launch B, keep testing, or stay with A before revealing the analysis. The three example experiments cover a clear winner, an uncertain difference, and a statistically detectable change below the practical threshold.

## Run locally

Open `SignalLab.html` in a browser for the standalone version.

Serve the app with `python3 -m http.server 8000 --directory dist` and open http://localhost:8000. No installation or build step is needed. Run `node --test` with Node 20 or later to check the statistical engine.

## Method

The app uses a pooled two-sided two-proportion z-test and a separate unpooled 95% normal interval for the difference. The decision uses that interval and compares the observed lift to the scenario’s minimum practical lift. Sparse groups trigger a warning and a Keep Testing recommendation. The annual impact is a projection based on the scenario assumptions.

The calculations assume independent, randomly assigned visitors, consistent tracking, and a predetermined stopping point. They do not account for multiple comparisons or repeated checking. The sample-size slider illustrates how uncertainty changes when the same observed counts are scaled up.

The static interface lives in `dist/`. The pure statistics module is `dist/stats.mjs`. Reference fixtures use Python’s standard-library square root and complementary error function. Tests cover the three examples, a negative effect, a tie, sparse counts, invalid inputs, and extreme sample sizes.

## Custom experiments

Choose **Custom experiment** to edit the name, observed visitor and conversion
counts, minimum worthwhile lift, annual traffic, and USD value per conversion.
Minimum lift is entered in **percentage points**: `0.5` means moving from 8% to
8.5%, not a 50% increase. Annual impact is a projection using your assumptions.
Choose a decision, then analyze; changing experiment inputs hides the analysis
until you submit again. Switching scenarios or resetting restores that scenario's
defaults (custom inputs are not saved).

The sample multiplier explores hypothetical larger samples at the observed rates.
It leaves the observed input fields unchanged and labels the results as
hypothetical. Editing any experiment input resets the multiplier to 1×.

`dist/` is the source of truth for both entry points. After changing it, regenerate
the self-contained `SignalLab.html` with `node scripts/build-standalone.mjs`.
Run `node --test` to check the calculations, validation, scaling, and standalone
consistency. No installation or build dependencies are needed.
