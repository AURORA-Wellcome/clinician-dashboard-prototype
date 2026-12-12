# Mock data

The v3 mockup's data, all fictional: 12 patients, their example check-ins, one clinician's notes and one site.

- **`mock-data.json`** holds the data. Edit it here.
- **`mock-data.schema.json`** describes each field, in JSON Schema (2020-12). It describes what the dashboard is designed to show, so it is a starting point for the data the production dashboard will need. Where the mockup keeps a display string, such as a visit's "Thu, Aug 13, 09:00" or a check-in rate's "10/12", the field's description says what production would send instead. Fields that only the mockup needs, such as `ciPattern` and `phqItemWeights`, say "Mock only".
- **`../mock-data.js`** carries the JSON to the page as `window.AURORA_MOCK`, because a page opened from disk can't fetch a JSON file. It is generated: after editing the JSON, run `python3 tools/stamp.py`, which rebuilds it and stamps the pages, then commit all three. The pre-commit hook and `npm test` both refuse a `mock-data.js` that doesn't match the JSON.

## What the page computes

The page doesn't take a patient's status from the data. It works the status out with the rules in `../status-rules.js`, from the estimate, the PHQ-9 and the check-in rate, as production would. Each patient's `expectedStatus` is the status they were written to show. The tests check that the rules give that status, so a change to a rule or to a patient that moves someone to another group fails the tests until `expectedStatus` is updated on purpose.

Three things are still typed in rather than computed, and need a real source and rule in production:
- **Safety flags** (`safety`, `flag`), which in the study come from the study team's review of AI-detected risk and from PHQ-9 item 9.
- **Earlier days' check-ins**, which the page makes up from each patient's rate; only the last 14 days can be fixed with `ciPattern`.
- **The patient-page text**: what changed, goals and events, which in production come from the check-ins (AI), the sensors and the PHQ-9.

## Tests

`npm install` once, then `npm test`. That runs `tests/status-rules.test.js` (the rules, on the mock patients and at each threshold) and `tests/mock-data.test.js` (the JSON against its schema, `mock-data.js` against the JSON, and the cross-checks the schema can't make, such as each weekly series having one value per week), then `python3 tools/stamp.py --check`. Node 20 or later; the only dependency is Ajv, for the schema.

## The timeline

Weeks run Monday to Monday from `timeline.day0` (May 25, 2026), and "today" is `timeline.today` (Wed, Aug 12). Day numbers in the data, such as a safety review's `at`, count from `day0`. Text throughout the data names dates in this calendar, so moving it means rewriting that text too.
