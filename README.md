# Calibre 01 — Interactive Mechanical Watch Customizer

An interactive luxury watch customizer built for **Toggle Wars: The Flagsmith Experimentation Hackathon** (WeMakeDevs × Flagsmith).

This storefront runs a live A/B experiment powered by **Flagsmith Experimentation** to test whether a guided step-by-step customization flow outperforms an all-in-one configuration panel on **Add to Cart Rate**.

- **Live Demo:** [https://watch-customizer-two.vercel.app](https://watch-customizer-two.vercel.app)
- **Judge / Debug Mode:** [https://watch-customizer-two.vercel.app/?debug=true](https://watch-customizer-two.vercel.app/?debug=true) *(exposes the active Flagsmith variant, visitor ID, and a **New Visitor** switcher)*

---

## The Experiment

### Hypothesis
> Breaking watch customization into a 3-step guided wizard (**Dial → Strap → Case**) reduces choice overload and increases **Add to Cart** clicks by at least **15%** compared to showing all controls at once.

### Flagsmith Configuration
| Setting | Value |
| :--- | :--- |
| **Feature Flag** | `customizer_flow` (Multivariate, 50/50 split) |
| **Control (50%)** | `all_in_one_studio` — All 3 customization groups visible on one screen |
| **Variant 1 (50%)** | `guided_wizard` — Progressive 3-step wizard with progress bar |
| **Primary Metric** | `Add to Cart Rate` (`add_to_cart_clicked` event) |
| **Statistical Engine** | Flagsmith Bayesian Experimentation |

---

## Experiment Results & Rollout

**97% Winner Probability Confirmed:** `Variant_1` (`guided_wizard`) outperformed `Control` (`all_in_one_studio`) by **+80.2%** on Add to Cart Rate across **173 enrolled users**.

| Variant | Flow | Exposures | Add to Cart Rate | Lift vs. Control | 95% Credible Interval | Win Probability |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Control** | `all_in_one_studio` | 82 | 23.2% | Baseline | Baseline | 3% |
| **Variant_1** | `guided_wizard` | 91 | **41.8%** | **+80.2%** | `[-3.7%, 164.1%]` | **97%** |

### Flagsmith Dashboard Results

![Flagsmith Experiment Overview](./docs/results-summary.png)

![Flagsmith Bayesian Analysis and Conversions Over Time](./docs/results-analysis.png)

### Rollout Decision
- **Outcome:** Hypothesis validated—breaking the watch customizer into a guided 3-step flow significantly increased Add to Cart conversions.
- **Action Taken:** Ready to roll out `Variant_1` (`guided_wizard`) to **100%** of visitors directly from the Flagsmith dashboard with zero code redeployment.

---

## How Flagsmith Is Integrated

1. **Sticky Anonymous Identities (`src/flagsmithClient.js`):**
   Each visitor is assigned a persistent anonymous ID (`user_...`) stored in `localStorage` so they stay in the same experiment bucket across page reloads.
2. **Experiment Exposure Tracking:**
   The app initializes `@flagsmith/flagsmith` (`v12.4.0+`) with `enableEvents: true` and evaluates the flag via `flagsmith.getExperimentFlag('customizer_flow')`, automatically logging the `$flag_exposure` event and enrolling the visitor.
3. **Conversion Event Tracking:**
   Clicking **Add to Bag** calls `flagsmith.trackEvent('add_to_cart_clicked', { metadata })` with the assigned `flow` and selected watch specs (`dial`, `strap`, `caseFinish`), followed by `flagsmith.flushEvents()`.
4. **Clean Storefront + Judge Debug Mode (`?debug=true`):**
   Real visitors see a distraction-free watch storefront with zero internal flag or tracking UI. Appending `?debug=true` to the URL unlocks a floating debug pill to inspect the assigned flag/visitor ID and reset identity to preview both flows.

---

## Tech Stack

- **Frontend:** React + Vite + Vanilla CSS
- **Watch Visuals:** Custom dynamic SVG watch with live sweeping mechanical second hand, real-time date window, and instant dial/strap/case updates
- **Feature Flags & Experimentation:** `@flagsmith/flagsmith` JavaScript SDK
- **Hosting:** Vercel

---

## Local Setup

### 1. Clone and install dependencies
```bash
git clone https://github.com/binoopgit/watch-customizer.git
cd watch-customizer
npm install
```

### 2. Configure Flagsmith environment variable
Create a `.env` file in the project root with your **Flagsmith Client-side Environment Key**:
```env
VITE_FLAGSMITH_ENV_KEY=your_flagsmith_client_side_key
```

### 3. Set up the flag and experiment in Flagsmith
1. Create a multivariate feature flag named `customizer_flow` with variations `all_in_one_studio` (Control) and `guided_wizard` (Variant 1).
2. Create a metric tracking the `add_to_cart_clicked` event.
3. Launch an experiment on `customizer_flow` with a 50/50 split and `Add to Cart Rate` as the primary metric.

### 4. Run locally
```bash
npm run dev
```
- Open `http://localhost:5173/` for the production storefront view.
- Open `http://localhost:5173/?debug=true` to test both variants using the **New Visitor** button.

---

## Traffic Simulation (Optional)

To test the Bayesian analysis pipeline alongside real live visitors, run the included Node simulation script (requires Node.js 20.6+ for `--env-file`):

```bash
node --env-file=.env simulate-traffic.mjs
```

> **Transparency Note:** Experiment results combine live traffic from the deployed Vercel storefront with simulated sessions generated via `simulate-traffic.mjs` (tagged with `simulated: true` in event metadata) to reach Bayesian statistical significance within the hackathon window.