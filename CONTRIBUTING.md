# Contributing to QuantityKit

Use a current patch of Node.js 22, 24, or 26 and the bundled npm. Run `npm ci` to install dependencies from the lockfile and `npm run check` before submitting a change. Run `npm run test:coverage` when changing runtime behavior and `npm run build` before running the distribution test on its own.

Keep runtime modules browser-compatible and free of framework dependencies. Favor functions, explicit inputs, and per-instance state. Preserve public behavior with tests, and update the README and architecture document when a public contract changes. See [Architecture](docs/architecture.md) for module boundaries and design decisions.

Test observable behavior, including invalid input and relevant edge cases. Keep proposed capabilities in the architecture document until the corresponding implementation is usable. When updating a development dependency, update `package-lock.json` with npm and run the quality gate.
