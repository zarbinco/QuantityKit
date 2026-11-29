# QuantityKit playground

From the repository root, install the locked development dependencies and start the local server.

```sh
npm ci
npm run playground
```

Open `http://127.0.0.1:4173/`. Choose a preset or enter a value. Use canonical input syntax for values such as `1/3` and `1e75`. Choose Persian input for localized forms such as `۱۲٬۳۴۵٫۶۷`. Input and output locales are independent.

The catalog search filters source and destination choices by canonical ID, symbol, family, and localized unit names. Select a unit explicitly. For mixed mode, enter a comma-separated chain from the largest unit to the smallest, or append units from the source group. An empty chain uses the formatter's family preference.

Open **Precision and presentation** to choose rounding, digit shapes, or fraction wording. An explicit precision requires an explicit rounding mode whenever the value cannot fit exactly. **Structured result** shows the library's complete exact result, including conversion provenance. **Copy code** copies the current library call as plain text. If the browser denies clipboard access, the playground selects the snippet for manual copying.

The packaging preset takes a caller-supplied number of pieces per carton. The exchange preset applies the caller's USD-to-EUR quote and records its provenance. It uses the same quote in reverse when converting EUR to USD. The density preset requires both a caller-supplied density and its unit. These examples use relationships registered through public APIs. The Iranian monetary presets explicitly opt into the ten-rials-per-toman profile and its legacy `IRR` alias. The database preset provides a numeric external unit ID as an example of application configuration.

`npm run build:playground` builds static files in `.playground/`. The playground uses bundled Alpine.js and the built QuantityKit package exports. The build output and frontend dependencies stay outside the npm package. The server binds to loopback and serves the three local files. It uses no remote runtime assets or backend services.
