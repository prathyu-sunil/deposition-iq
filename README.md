# DepositionIQ

### Evidence-first deposition contradiction analysis

DepositionIQ is an AI-assisted legal analysis workspace that compares two depositions from the same witness, identifies potential contradictions, verifies supporting quotations, and calculates explainable confidence scores using deterministic application logic.

The application is designed to support legal professionals by prioritizing meaningful inconsistencies while separating false positives and ambiguous findings.

## Quick Start

### Prerequisites

- Node.js 24 recommended
- npm
- Git
- Internet connection for initial dependency installation

### Clone the repository

```bash
git clone https://github.com/prathyu-sunil/deposition-iq.git
cd deposition-iq
```

### Launch with one command

```bash
npm run launch
```

Open http://localhost:3000 in your browser.

Demo mode is available immediately without an API key.

## Analysis Modes

### Demo Mode

- No API key required.
- Uses the original Marcus Webb deposition transcripts.
- Uses prepared candidate findings.
- Runs candidates through the actual evidence verification, classification and confidence scoring pipeline.
- Produces reproducible results.
- Does not support custom transcript analysis.

### Live Mode

Live mode uses the Claude API to analyze custom deposition transcripts.

Create a `.env.local` file in the project root:

```env
ANTHROPIC_API_KEY=your_api_key_here
ANTHROPIC_MODEL=claude-sonnet-5-5
```

Restart the application after configuring the environment variables.

A valid Anthropic API key with available credits is required.

## Key Features

- Side-by-side deposition comparison
- Editable transcripts in live mode
- Direct and inferential contradiction classification
- False-positive filtering
- Exact quotation verification after text normalization
- Deterministic confidence scoring
- Expandable confidence breakdowns
- Human-review category for ambiguous findings
- Input and AI-response validation
- Duplicate evidence-pair removal
- Server-side API integration
- User-friendly API error handling
- Responsive legal analysis dashboard

## Architecture

```text
User Interface
      |
      v
Next.js API Route
      |
      v
Request Validation
      |
      v
Claude API / Demo Candidates
      |
      v
Response Schema Validation (Live Mode)
      |
      v
Duplicate Evidence-Pair Removal
      |
      v
Evidence Verification
      |
      v
Rule-Based Classification
      |
      v
Deterministic Confidence Scoring
      |
      v
Results Dashboard
```

The AI model proposes candidate findings and semantic relationships. Application-side rules verify evidence, determine the final classification from those relationships, and calculate confidence independently of any AI-generated score.

## Contradiction Classification

| Classification | Description |
|---|---|
| DIRECT | Statements explicitly conflict about the same subject and relevant time period. |
| INFERENTIAL | Statements appear incompatible through logical reasoning or assumptions. |
| FALSE_POSITIVE | Statements can reasonably coexist or concern different subjects or time periods. |
| NEEDS_REVIEW | Available context is insufficient for a reliable classification. |
| REJECTED | Supporting quotations cannot be verified against the supplied transcripts. |

False positives and rejected findings are separated from the primary contradiction results.

## Confidence Scoring

Confidence scores are calculated by deterministic JavaScript logic rather than requested from the language model.

| Scoring factor | Maximum points |
|---|---:|
| Evidence verification | 20 |
| Context alignment | 15 |
| Conflict strength | 25 |
| Statement certainty | 30 |
| Temporal alignment | 10 |
| Total | 100 |

Additional rules:

- Direct conflicts receive 25 conflict-strength points.
- Inferential conflicts receive 15 conflict-strength points.
- Detected uncertainty markers reduce statement-certainty points by 8 each, with a minimum of zero.
- Each required assumption reduces the score by 5 points.
- Final scores are restricted to the range of 0–100.
- Dismissed, rejected and ambiguous findings do not receive contradiction confidence scores.

### Confidence Levels

| Score | Level |
|---|---|
| 80–100 | High |
| 60–79 | Medium |
| 0–59 | Low |

These scores are transparent prioritization heuristics, not statistically calibrated probabilities or evidence of dishonesty.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework and server-side API |
| React | Interactive user interface |
| JavaScript | Application and scoring logic |
| Tailwind CSS | Responsive interface styling |
| Anthropic Claude API | Semantic candidate extraction |
| Zod | Schema validation |
| Vitest | Automated testing |
| Lucide React | Interface icons |
| ESLint | Static code quality checks |

## Project Structure

```text
deposition-iq/
├── src/
│   ├── app/
│   │   ├── api/analyze/route.js
│   │   ├── page.js
│   │   ├── layout.js
│   │   └── globals.css
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── TranscriptPanel.jsx
│   │   ├── ResultsDashboard.jsx
│   │   ├── ContradictionCard.jsx
│   │   └── ConfidenceBreakdown.jsx
│   └── lib/
│       ├── claude.js
│       ├── classifier.js
│       ├── confidence.js
│       ├── evidence.js
│       ├── schemas.js
│       ├── sampleData.js
│       └── demo.js
├── tests/
├── .env.example
├── package.json
├── package-lock.json
└── README.md
```

## Available Commands

| Command | Description |
|---|---|
| `npm run launch` | Install dependencies and start the application |
| `npm run dev` | Start the development server |
| `npm run build` | Create an optimized production build |
| `npm start` | Start the production server after building |
| `npm test` | Run automated tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Run static code checks |

## Testing and Verification

The project includes 64 automated tests across five test files.

| Test suite | Tests |
|---|---:|
| Evidence verification | 9 |
| Classification | 10 |
| Confidence scoring | 20 |
| Demo pipeline | 10 |
| Advanced scenarios | 15 |
| Total | 64 |

Additional manual verification includes:

- Original sample transcript analysis using the live API.
- Custom synthetic deposition analysis.
- Production build and production demo execution.
- One-command startup.
- Invalid input and missing API key handling.

## Security and Privacy

- API credentials are accessed only on the server.
- Local environment files are excluded from version control.
- Incoming requests and AI-generated responses are validated.
- Transcript content is treated as untrusted evidence in the AI prompt.
- Supporting quotations are checked against the original transcripts.
- Raw provider error messages are not returned to users.
- Live mode sends transcript content to the configured AI provider.

Do not submit confidential or privileged legal documents without appropriate authorization and data-handling safeguards.

## Engineering Decisions

### Hybrid AI and deterministic logic

Language models are useful for interpreting natural language, but their confidence estimates may be inconsistent. Separating semantic extraction from scoring makes the prioritization logic transparent and testable.

### Evidence-first verification

Candidate findings must contain quotations that can be located in the supplied transcripts after normalization. This reduces the risk of presenting fabricated evidence.

### False-positive separation

Compatible statements are separated from actionable findings to reduce unnecessary review work.

### Human review

Ambiguous findings are not forced into a contradiction category when the available context is insufficient.

### Credential-free demonstration

Demo mode allows evaluators to inspect the application without purchasing API credits or configuring external services.

## Known Limitations

- Semantic interpretation depends on the language model in live mode.
- Verified quotations do not guarantee correct contextual interpretation.
- Confidence weights are manually designed heuristics and have not been statistically calibrated.
- Approximate times and ambiguous statements may produce debatable classifications.
- Live results can vary between requests.
- Demo mode uses prepared candidates rather than performing offline semantic analysis.
- Long or complex transcripts may exceed the configured AI output limit.
- The application does not include authentication, persistent storage or multi-user access controls.
- Prompt instructions reduce prompt-injection risk but cannot eliminate it.
- Public deployment would require additional security, privacy and rate-limiting controls.

## Disclaimer

DepositionIQ is an AI-assisted review tool, not a replacement for professional legal judgment. Findings should be independently reviewed against the original evidence.

Built as a technical demonstration of evidence-grounded AI analysis and explainable decision-making.