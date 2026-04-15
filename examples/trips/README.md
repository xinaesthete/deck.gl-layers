## Example: `@geoarrow/deck.gl-layers` trips layer

## Data

Requires Python 3.10+.

`generate_data.py` downloads trip JSON from `deck.gl-data` on GitHub and writes `trips.feather`.

```bash
poetry install
poetry run python generate_data.py
```

## Serve files

```bash
npx http-server --cors
```

## Usage

Install JS dependencies from the **repository root** (`npm install`), then from this directory:

* `npm start` — dev server with hot reload  
* `npm run build` — production bundle  
