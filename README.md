# RxConcile

**RxConcile** is a modern, SMART on FHIR web application designed to assist healthcare providers in the medication reconciliation process. By integrating directly with Electronic Health Record (EHR) systems via FHIR standards, it provides a streamlined interface for identifying therapeutic duplications, managing active prescriptions, and reviewing patient conditions.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Status](https://img.shields.io/badge/status-Active-success.svg)

> **Demo, not clinical advice.** RxConcile runs on test data and must not be used for real patients.

![Two medicines from the same class trigger a warning](docs/duplicate-warning.png)

_Screenshots use a made-up patient._

## 🌐 Live Demo

Try out the application connected to a public EHR sandbox: **[Launch Demo](https://bit.ly/rxconcile)**

To see a warning, open any patient and use **Add Medication** to prescribe **Ibuprofen 600mg**, then **Naproxen sodium 220 MG**. Both belong to the class "Propionic acid derivatives", so RxConcile flags them.

> **Disclaimer**: The live demo connects to the public **SMART HealthIT FHIR Sandbox**. Service availability depends on their server status and may experience occasional downtime.

## 🚀 Key Features

-   **SMART on FHIR Integration**: Seamlessly authenticates and retrieves patient data (Demographics, Medications, Conditions) from FHIR-compliant EHRs (tested with Logica/Meld Sandbox).
-   **Therapeutic Duplication Detection**: Leverages the **NLM RxNav API** to analyze drug classes (ATC, VA, MOA) and automatically flag potential therapeutic duplications (e.g., ibuprofen and naproxen prescribed together).
-   **Honest about gaps**: If a drug class cannot be found, or the lookup fails, RxConcile names the medicines it could not check instead of staying silent.
-   **Real-Time Write-Back**:
    -   **Discontinue**: Allows providers to stop duplicate or unnecessary medications directly from the dashboard.
    -   **Prescribe**: Interface to prescribe new medications with dosage instructions, writing `MedicationRequest` resources back to the server.
-   **Patient Context**: Displays key patient demographics (Name, DOB, Sex) and a list of active conditions/diagnoses.
-   **Modern UI/UX**: Built with **Shadcn UI** and **Tailwind CSS** for a clean, accessible, and responsive professional healthcare interface.

## 🛠️ Technology Stack

-   **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **Components**: [Shadcn UI](https://ui.shadcn.com/)
-   **FHIR Client**: `fhirclient` (SMART on FHIR JS Client)
-   **Icons**: `lucide-react`
-   **External APIs**: National Library of Medicine (NLM) RxNav API

## 📋 Prerequisites

Before running the application, ensure you have the following:

1.  **Node.js**: Version 20.9 or later (22.18 or later to run the tests).
2.  **SMART on FHIR Sandbox**: An account with a FHIR sandbox provider like [Logica (Meld)](https://meld.interop.community/) or the [Epic on FHIR Sandbox](https://fhir.epic.com/).
3.  **Client ID**: You must register an app in your sandbox to obtain a `Client ID`.
    -   **Launch URL**: `http://localhost:3000/launch`
    -   **Redirect URL**: `http://localhost:3000`
    -   **Scopes**: `launch patient/MedicationRequest.read patient/MedicationRequest.write patient/Patient.read patient/Condition.read online_access openid profile`

## ⚙️ Installation & Setup

1.  **Clone the repository**

    ```bash
    git clone https://github.com/Xelem/Rx-Concile.git
    cd Rx-Concile
    ```

2.  **Install dependencies**

    ```bash
    npm install
    ```

3.  **Configure Environment Variables**
    Create a `.env.local` file in the root directory and add your SMART Client ID:
    ```env
    NEXT_PUBLIC_BASE_URL=http://localhost:3000
    NEXT_PUBLIC_MELD_CLIENT_ID=your_client_id_here
    ```

## 🏃‍♂️ Running the Application

### Development Server

Start the Next.js development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Launching with SMART Context

Since this is a SMART on FHIR app, it expects to be launched by an EHR. You cannot simply visit `http://localhost:3000` directly without a launch context (unless testing specific standalone components).

1.  **Go to your FHIR Sandbox** (e.g., Logica).
2.  **Select a Patient** from the sandbox interface.
3.  **Launch the App**: Find your registered "RxConcile" app and click **Launch**.
4.  The sandbox will redirect to `http://localhost:3000/launch`, perform the OAuth2 handshake, and then land on the main dashboard.

## 📖 Usage Guide

### 1. Medication Dashboard

Upon login, you will see the **Active Medications** list.

-   **Review**: See all active prescriptions for the patient.
-   **Alerts**: Red warning boxes appear at the top if therapeutic duplications are detected (e.g., "Multiple active medications found in class: Propionic acid derivatives").
-   **Duplicate check incomplete**: A yellow box lists any medicine whose drug class is unknown, and why.

![The yellow box shown when a lookup fails](docs/lookup-failed.png)

### 2. Handling Alerts

-   **Dismiss**: Click "Dismiss Warning" to hide an alert for the current session.
-   **Resolve**: Click the **Stop** button next to a specific medication inside the alert box to discontinue that drug. This sends a request to the FHIR server to update the status to `stopped`.

### 3. Prescribing New Medications

1.  Click the **Add Medication** button in the header.
2.  Select a medication from the preset list (e.g., "Lisinopril").
3.  Enter **Dosage Instructions** (e.g., "10mg daily").
4.  Click **Confirm Prescription**.
5.  The app will write the new order to the EHR and refresh the list.

### 4. Viewing Conditions

Toggle the view using the **View Conditions** button to see a list of the patient's active diagnoses and problems.

## 🧪 Tests

```bash
npm test
```

The tests cover the duplicate check and the drug class lookup, including what happens when the lookup fails. They do not need a network connection.

## ⚠️ Known Limits

-   Each medicine is compared by one drug class only. Aspirin 81mg is classed as a platelet aggregation inhibitor, so aspirin with ibuprofen does not give a warning.
-   It only looks for duplicates. It does not check interactions, allergies or doses.

## 📂 Project Structure

```
rx-concile/
├── app/
│   ├── context/        # SmartContext (FHIR client & state)
│   ├── launch/         # SMART Launch handler (/launch)
│   ├── page.tsx        # Main Dashboard
│   └── layout.tsx      # Root layout
├── components/
│   ├── ui/             # Shadcn UI primitives (Button, Dialog, etc.)
│   ├── AlertBox.tsx    # Feedback alerts
│   ├── AlertSection.tsx# Clinical warnings
│   ├── MedicationList.tsx
│   ├── UncheckedMedsNotice.tsx # Medicines that could not be checked
│   └── ConditionList.tsx
├── lib/
│   ├── rxnav.ts        # Service for NLM RxNav API interactions
│   ├── utils.ts        # Tailwind class merger
│   └── medication-utils.ts # Logic for finding duplicates
├── docs/               # Screenshots
└── public/
```

## 🔮 Roadmap and Scope

This section is the working guide for the project: what gets built, in what order, what stays out, and what each step is meant to teach.

**The problem:** when patients move between care settings, their medication lists disagree. Stopped medicines are still listed, doses differ, and the same medicine appears twice. Reconciling the lists by hand is slow, and mistakes harm patients.

| Phase | What it delivers | Target | Status |
| :-- | :-- | :-- | :-- |
| 1. Reliable demo | A labelled, tested duplicate check that admits what it could not check | 10 Jan 2027 | Merged, two checks left |
| 2. One AI step | Medicine-name matching, measured against known answers | 15 Mar to 7 Apr 2027 | Not started |
| 3. Cloud and medicine identity | AWS deployment, video, IDMP-style product matching | After phase 2, dates not set | Not started |
| 4. Evaluated agent | A larger, evaluated AI agent that grows out of phase 2 | By 31 Dec 2027 | Planned |

### Phase 1: Reliable demo

-   [x] "Demo, not clinical advice" label on every page
-   [x] Clear message when a drug class lookup fails or finds nothing
-   [x] Automatic tests for the duplicate check and the class lookup
-   [x] README with screenshots and steps that trigger a warning
-   [x] Fix: the check crashed when the same medicine was listed twice and its lookup failed
-   [x] Fix: some medicines were given the class of a combination product
-   [x] Fix: wrong label for acetaminophen and misspelt atorvastatin in the medicine list
-   [ ] Try the ibuprofen and naproxen warning on the live app
-   [ ] Add 10 pharmacist-chosen medicine pairs as test cases

**Not in this phase:** AI, new checks, or a redesign.

### Phase 2: One AI step

The suggested step is **matching medicine names**: linking free-text or differently written names to the right medicine. Build in this order:

1.  [ ] Confirm which AI step to build
2.  [ ] Build the test set with known answers **before** any AI code (about 30 cases if time is short)
3.  [ ] Build the AI step in TypeScript
4.  [ ] Score it in Python
5.  [ ] Publish an error report, with dangerous errors listed first
6.  [ ] Require a human check before any AI result is accepted
7.  [ ] Keep a log of what the AI changed
8.  [ ] Store products with IDMP-style details: substance, strength, dose form and manufacturer
9.  [ ] Write one page on the problem, what was built and the measured result

**How the AI should behave**

-   [ ] Refuse to answer when the data cannot support an answer
-   [ ] Pass every AI output through fixed rules before a person sees it
-   [ ] Label AI output and record where it came from: which model and which records (FHIR `Provenance`)

**How it should be measured**

-   [ ] Compare results with and without a terminology ancestor table (a lookup of parent and child drug concepts)
-   [ ] Ask each question three times to see whether the answer stays the same

**Test cases to include**

-   [ ] Hard edge cases, not only typical ones (model: the EdgeCase-EHR benchmark)
-   [ ] A medicine stopped and then restarted
-   [ ] A dose corrected after the fact
-   [ ] Unit and dose conversions
-   [ ] Cases with no valid answer, where the right response is to refuse

### Phase 3: Cloud and medicine identity

-   [ ] Run RxConcile on AWS with a live demo
-   [ ] Record a 3-minute walkthrough video
-   [ ] Version 2: full medicine identity matching, IDMP-style

### Phase 4: Evaluated agent

This may become its own repository.

-   [ ] Questions about medicines using RxNorm: brand, generic and combination products
-   [ ] Show each step for a person to review and redo: question, codes chosen, query, answer
-   [ ] Grow to about 30 questions, with every mistake given a named error type
-   [ ] Use SQL on FHIR views instead of hand-written SQL
-   [ ] Grow to 100 or more questions, with a published technical report
-   [ ] Run the same questions over openEHR or OMOP data and compare
-   [ ] Let other AI tools connect through MCP (Model Context Protocol)

### 💡 Idea bank

Good ideas with no phase yet. Nothing here gets built until it is moved into a phase.

| Idea | Why it matters |
| :-- | :-- |
| **Side-effect follow-up**: when a medicine is stopped for a side effect, record whether the effect went away (dechallenge) and whether it came back on restart (rechallenge) | A pharmacist's detail that most medication lists leave out |
| **Restart Logic**: workflows for restarting medicines that were discontinued | Pairs naturally with side-effect follow-up |
| **Reading lists from different sources**: stop dates, reasons for stopping and corrections must survive the import | This is the core of real reconciliation |
| **More than one class per medicine** | Would catch aspirin with ibuprofen, which is missed today |
| **Interaction checks** | The NLM interaction API was discontinued, so this needs another source, such as DrugBank or openFDA |
| **Polypharmacy and side-effect flags** | Useful for patients on many medicines |
| **Patient-Friendly Summaries**: AI-written "Plain English" explanations of complex regimens | Helps patients, but only after phase 2 shows how to measure and check AI output |

### 🚫 Out of scope

-   Real patients or real patient data. RxConcile uses test data only.
-   Clinical advice, or any claim that the app is safe for clinical use.
-   AI results accepted without a human check.
-   More than one AI step in phase 2.
-   The discontinued NLM interaction API.
-   Allergy and dose checks. Nothing is planned for these.
-   Publishing SNOMED CT files here before checking the licence terms.

### 📏 Rules that keep the scope small

1.  New ideas go into the idea bank first, never straight into the build.
2.  Phase 2 closes to new ideas on 1 March 2027. After that, adding one means removing one.
3.  If time runs short, shrink phase 2 to one AI step, about 30 test cases and one page of results.
4.  Code written with AI help is not published until I can explain it without help.
5.  A phase is done only when I can explain it, not just when it runs.

### 🎓 What each phase should teach

| Phase | Learn | Learned when I can explain |
| :-- | :-- | :-- |
| 1 | Unit testing, test data, reviewing AI-written code, deployment | What each test protects against, how the app is deployed, and why it is not clinical advice |
| 2 | LLM engineering in TypeScript, evaluation design, Python for scoring, basic statistics (confidence intervals, sensitivity and specificity) | How the AI was measured, which errors are dangerous and why, and what a human must check |
| 3 | AWS deployment, medicine identification standards (ISO IDMP), RDF and SPARQL basics | To be set when the phase is planned |
| 4 | MCP servers, error taxonomies, larger evaluations | To be set when the phase is planned |

**Before phase 2:** two separate projects come first, SQL over FHIR (by 14 Feb 2027) and a Python data pipeline (by 14 Mar 2027). They build the SQL and Python skills that phase 2 relies on.

**Reading and courses for phase 2**

-   MedHELM (part of [Stanford HELM](https://github.com/stanford-crfm/helm)) and FHIR-AgentBench: how others test language models on clinical tasks and on FHIR
-   [AI Transparency on FHIR](https://build.fhir.org/ig/HL7/aitransparency-ig/en/): how to label AI output. Still changing, so check the exact fields when building
-   [Databricks on agents and SNOMED CT](https://www.databricks.com/blog/power-genie-agents-snomed-ct-and-other-industry-ontologies): the source of the ancestor table comparison
-   [openEHR discussion on adverse events](https://discourse.openehr.org/t/17513): the source of the side-effect follow-up idea
-   Coursera: "Evaluate LLMs: Test and Prove Significance" and "Safeguard LLM Outputs: Test and Evaluate"

## 🤝 Contributing

1.  Fork the project
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request
