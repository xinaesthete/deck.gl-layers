import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { StaticMap, MapContext, NavigationControl } from "react-map-gl";
import DeckGL, { Layer, PickingInfo } from "deck.gl";
import { GeoArrowSolidPolygonLayer } from "@geoarrow/deck.gl-layers";
import * as arrow from "apache-arrow";

const GEOARROW_POLYGON_DATA =
  "http://localhost:8080/ne_10m_admin_0_countries.feather";

const INITIAL_VIEW_STATE = {
  latitude: 25,
  longitude: 0,
  zoom: 1.5,
  bearing: 0,
  pitch: 0,
};

const MAP_STYLE =
  "https://basemaps.cartocdn.com/gl/positron-nolabels-gl-style/style.json";
const NAV_CONTROL_STYLE = {
  position: "absolute",
  top: 10,
  left: 10,
};

function Root() {
  const onClick = (info: PickingInfo) => {
    if (info.object) {
      console.log(JSON.stringify(info.object.toJSON()));
    }
  };

  const [table, setTable] = useState<arrow.Table | null>(null);

  useEffect(() => {
    // declare the data fetching function
    const fetchData = async () => {
      const data = await fetch(GEOARROW_POLYGON_DATA);
      const buffer = await data.arrayBuffer();
      const table = arrow.tableFromIPC(buffer);
      setTable(table);
    };

    if (!table) {
      fetchData().catch(console.error);
    }
  });

  const layers: Layer[] = [];

  // GeoArrowSolidPolygonLayer expects a RecordBatch and arrow.Data columns (not
  // Table / Vector). Same pattern as examples/point/app.tsx.
  if (table && table.batches.length > 0) {
    const batch = table.batches[0];
    if (batch) {
      const geometryData = batch.getChild("geometry")?.data[0];
      const popColorsData = batch.getChild("pop_colors")?.data[0];
      if (geometryData !== undefined && popColorsData !== undefined) {
        layers.push(
          new GeoArrowSolidPolygonLayer({
            id: "geoarrow-polygons",
            data: batch,
            getPolygon: geometryData,
            getFillColor: popColorsData,
            pickable: true,
            autoHighlight: true,
          }),
        );
      }
    }
  }

  return (
    <DeckGL
      initialViewState={INITIAL_VIEW_STATE}
      controller={true}
      layers={layers}
      //@ts-expect-error ContextProvider props
      ContextProvider={MapContext.Provider}
      onClick={onClick}
    >
      <StaticMap mapStyle={MAP_STYLE} />
      <NavigationControl style={NAV_CONTROL_STYLE} />
    </DeckGL>
  );
}

/* global document */
const container = document.body.appendChild(document.createElement("div"));
createRoot(container).render(<Root />);
