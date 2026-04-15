import geopandas as gpd
import numpy as np
import pandas as pd
import pyarrow as pa
import pyarrow.feather as feather
from lonboard._geoarrow.geopandas_interop import geopandas_to_geoarrow
from lonboard.colormap import apply_continuous_cmap
from palettable.colorbrewer.diverging import PRGn_11


def main():
    gdf = gpd.read_file("ne_10m_admin_0_countries.zip", engine="pyogrio")

    # Downcast because the NE_ID defaulted to int64, which the default arrow js json
    # serializer doesn't know how to handle
    for col in gdf.select_dtypes(np.signedinteger).columns:
        gdf[col] = pd.to_numeric(gdf[col], downcast="signed")
    for col in gdf.select_dtypes(np.unsignedinteger).columns:
        gdf[col] = pd.to_numeric(gdf[col], downcast="unsigned")
    for col in gdf.select_dtypes(np.floating).columns:
        gdf[col] = pd.to_numeric(gdf[col], downcast="float")

    table = pa.table(geopandas_to_geoarrow(gdf))

    pop = gdf["POP_EST"].to_numpy(dtype=float)
    log_pop_est = np.zeros_like(pop)
    nonzero = pop > 0
    log_pop_est[nonzero] = np.log10(pop[nonzero])

    min_pop = np.min(log_pop_est)
    max_pop = np.max(log_pop_est)
    normalized = (log_pop_est - min_pop) / (max_pop - min_pop)
    colors = apply_continuous_cmap(normalized, PRGn_11, alpha=0.5)

    table = table.append_column(
        "pop_colors",
        pa.FixedSizeListArray.from_arrays(colors.flatten("C"), colors.shape[-1]),
    )

    feather.write_feather(
        table, "ne_10m_admin_0_countries.feather", compression="uncompressed"
    )


if __name__ == "__main__":
    main()
