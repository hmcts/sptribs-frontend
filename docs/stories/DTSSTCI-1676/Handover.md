## Edgecase Flow: New `language-preference` Screen — Handover

### 1. Task Summary

Add a new screen to the Edgecase journey:

- **Route:** `/language-preference`
- **Position in flow:** after `/upload-other-information`, before `/equality`
- **Purpose:** capture contact language preference for correspondence/documents
- **Important:** this is **separate from** (orthogonal to) the page language toggle (`?lng=en/cy`)

---

### 2. Functional Requirements (Agreed)

#### 2.1 Page content (English)

- **Heading:** `What language do you want us to use when we contact you?`
- **Body text:** `We’ll send you emails and documents as we progress your appeal. Choose which language you’d like these in.`
- **Mandatory radio options:**
  - `English only`
  - `English and Welsh`
- **Initial state:** no option pre-selected
- **Dynamic hint inset text:** when `English only` is selected, show:
  - `All documents will be in English.`
- **Button:** `Continue`

#### 2.2 Error content (English)

- **Error summary title:** `There is a problem`
- **Error summary item:** `Select which language you want us to use when we contact you`
- **Inline field error:** `Error: Select which language you want us to use when we contact you`

> Confirmed correction: use **“use when we contact you”** (not “use we contact you”).

#### 2.3 Page content (Welsh)

- **Heading:** `Pa iaith yr hoffech inni ei defnyddio wrth gysylltu efo chi?`
- **Body:** `Byddwn yn anfon ebyst a dogfennau atoch wrth i ni ddelio gyda’ch apêl. Dewisiwch pa iaith yr hoffech eu cael.`
- **Radio options:** `Saesneg yn unig`, `Cymraeg a Saesneg`
- **Hint text:** `Bydd yr holl ddogfennau yn Saesneg.`
- **Continue:** `Parhau`

#### 2.4 Error content (Welsh)

- `There is a problem` -> `Mae yna broblem`
- `Select which language you want us to use when we contact you` ->
  `Dewiswch pa iaith yr hoffech i ni ei defnyddio pan fyddwn yn cysylltu â chi`
- `Error: Select which language you want us to use when we contact you` ->
  `Gwall: Dewiswch pa iaith yr hoffech i ni ei defnyddio pan fyddwn yn cysylltu â chi`

---

### 3. Data & Mapping Requirements (Agreed)

- New form field is backed in `Case` (`case.ts`) as `languagePreference`.
- Field is sent to API via `toApiFormat` as:
  - `dssCaseDataLanguagePreference`
- UI values on new page:
  - `english-only`
  - `english-and-welsh`
- API mapping rule for now:
  - `english-only` -> `ENGLISH`
  - `english-and-welsh` -> `WELSH` (because backend currently only has `ENGLISH|WELSH`)

---

### 4. Critical Behavior Change (Explicitly Agreed)

Previously, submit logic derived `languagePreference` from the UI language toggle/session locale:

- In `checkYourAnswerPostController.ts`, current code sets:
  - `cy -> LanguagePreference.WELSH`
  - else `LanguagePreference.ENGLISH`

This must be removed/changed.

#### New rule:

- `languagePreference` must come **only** from `/language-preference` answer.
- Do **not** override from `req.session.lang` at submit.

---

### 5. Confirmed Existing-State Findings (for context)

- `languagePreference` is already mapped in `formFieldsToCaseMapping`:
  - `languagePreference: 'dssCaseDataLanguagePreference'` in `src/main/app/case/case.ts`
- Backend enum exists in `definition.ts`:
  - `LanguagePreference.ENGLISH`
  - `LanguagePreference.WELSH`
- `dssCaseDataLanguagePreference` field already exists in case definition interfaces.
- Current flow currently jumps:
  - `upload-other-information` -> `equality` (needs inserting new step between).

---

### 6. LLD (File-level Plan)

## New files

1. `src/main/steps/edge-case/language-preference/content.ts`

- Define form with mandatory radios bound to `languagePreference`.
- Values: `english-only`, `english-and-welsh`.
- No default selected.
- Use `isFieldFilledIn` validator.
- Include conditional hint text for `english-only` option.
- Continue button + translation loading via `ResourceReader`.

2. `src/main/steps/edge-case/language-preference/content.test.ts`

- Verify EN/CY translations loaded.
- Verify radios field shape/values/validator.
- Verify submit text.
- Verify conditional hint wiring.

3. `src/main/resources/language-preference/translation.json`

- Add EN/CY translations and EN/CY error messages exactly as agreed.

## Changed files

4. `src/main/steps/urls.ts`

- Add `LANGUAGE_PREFERENCE = '/language-preference'`.

5. `src/main/steps/edge-case/edgecaseSequence.ts`

- Insert step after `UPLOAD_OTHER_INFORMATION` and before `EQUALITY`.
- Update `getNextStep` chain.

6. `src/main/steps/edge-case/edgecaseSequence.test.ts`

- Update expected sequence length and step order assertions.

7. `src/main/app/case/case.ts`

- Ensure `languagePreference` is represented as UI form values type (or compatible type strategy) and remains mapped to `dssCaseDataLanguagePreference`.

8. `src/main/app/case/to-api-format.ts`

- Convert UI value -> API enum (`ENGLISH`/`WELSH`) for `dssCaseDataLanguagePreference`.

9. `src/main/app/case/to-api-format.test.ts`

- Add tests for both mapping outcomes.

10. `src/main/app/case/from-api-format.ts`

- Reverse map API enum -> UI values (for resume/edit flows).

11. `src/main/app/case/from-api-format.test.ts`

- Add reverse mapping tests.

12. `src/main/steps/edge-case/check-your-answers/checkYourAnswerPostController.ts`

- Remove `req.session.lang`-based assignment of `languagePreference`.

13. `src/main/steps/edge-case/check-your-answers/checkYourAnswerPostController.test.ts`

- Update tests to expect submitted value from session case data, not derived from locale.

14. `docs/journey.md`

- Update journey documentation to include new step between upload-other-information and equality.

---

### 7. Routing/Controller Notes

- No custom GET/POST controller appears necessary for the new step.
- Existing dynamic route registration in `src/main/routes.ts` should pick up:
  - GET via default `GetController`
  - POST via default `PostController`
  - as long as step is present in `edgecaseSequence` and has `content.ts` with `form`.

---

### 8. Acceptance Criteria (Practical)

- Navigating from `/upload-other-information` goes to `/language-preference`.
- Continue with no selection shows exact summary + inline errors in EN/CY.
- Selecting `English only` shows conditional hint text.
- Selecting either option saves to `userCase.languagePreference`.
- Submission payload contains correct `dssCaseDataLanguagePreference` mapped value.
- Submission no longer depends on page language toggle/session locale for this field.
- Journey docs and sequence tests updated.

---

### 9. Conversation Decisions Log

1. Confirmed prior behavior did derive language preference from `req.session.lang` at submit time.
2. Confirmed `languagePreference` is already mapped to `dssCaseDataLanguagePreference`.
3. Agreed future behavior: derive only from new `/language-preference` page.
4. Agreed copy fix: use `when we contact you` wording consistently.

---
