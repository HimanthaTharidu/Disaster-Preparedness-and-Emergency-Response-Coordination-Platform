# Verification

- TypeScript strict type check and Vite production build passed.
- DOM interaction checks passed for required fields, invalid-field focus, login preview, password visibility, registration navigation, password mismatch, registration preview, and English/Sinhala/Tamil switching.
- Verified preview mode makes no authentication network calls. API-mode access and refresh tokens are HttpOnly cookies; the frontend restores the signed-in user through `/auth/me` and clears cookies on logout.
- API adapter checks passed for login/register payloads, cookie credentials, HTTP 204 success, 401/403/409/500 failures, network failure and timeout. These checks used mocked responses; no real backend was available.
- A real-browser screenshot/layout check was not completed because a browser executable was unavailable in the build environment. Check desktop and mobile rendering after running locally, especially Sinhala/Tamil text.
- Staff account approval and endpoint names are proposed integration choices that require confirmation from the backend teammate.
