## Example: Use `@geoarrow/deck.gl-layers` with GeoArrow polygon data

## Data for example

Requires Python 3.10+.

```bash
poetry install
poetry run python generate_data.py
```

This writes `nybb.feather` using GeoPandas’ bundled NYC boroughs dataset (no extra download).

If you have your own polygon GeoJSON/ZIP, you can adapt `generate_data.py` to read it with `geopandas.read_file(...)` and write Feather the same way.

## Serve data

```bash
npx http-server --cors
```

## Usage

To install dependencies, run `npm install` at the top level of this workspace, not in this directory.

Commands:

* `npm start` is the development target, to serve the app and hot reload.
* `npm run build` is the production target, to create the final bundle and write to disk.
