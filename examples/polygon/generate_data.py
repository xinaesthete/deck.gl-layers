import geopandas as gpd
import pyarrow as pa
import pyarrow.feather as feather
from lonboard import SolidPolygonLayer


def main():
    # Built-in GeoPandas sample (NYC boroughs). No external download required.
    gdf = gpd.read_file(gpd.datasets.get_path("nybb"))
    layer = SolidPolygonLayer.from_geopandas(gdf)
    feather.write_feather(
        pa.table(layer.table), "nybb.feather", compression="uncompressed"
    )


if __name__ == "__main__":
    main()
