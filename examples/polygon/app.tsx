import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { StaticMap, MapContext, NavigationControl } from "react-map-gl";
import DeckGL, { Layer, PickingInfo } from "deck.gl";
import { GeoArrowPolygonLayer } from "@geoarrow/deck.gl-layers";
import * as arrow from "apache-arrow";

const GEOARROW_POLYGON_DATA = "http://localhost:8080/nybb.feather";

const INITIAL_VIEW_STATE = {
  latitude: 40.71,
  longitude: -74.0,
  zoom: 9,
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
      console.log(info.object["BoroName"]);
    }
  };

  const [table, setTable] = useState<arrow.Table | null>(null);

  useEffect(() => {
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

  // GeoArrowPolygonLayer expects a RecordBatch per layer (not a Table).
  if (table && table.batches.length > 0) {
    for (let i = 0; i < table.batches.length; i++) {
      const batch = table.batches[i];
      if (!batch) continue;
      layers.push(
        new GeoArrowPolygonLayer({
          id: `geoarrow-polygons-${i}`,
          stroked: true,
          filled: true,
          data: batch,
          getFillColor: [0, 100, 60, 160],
          getLineColor: [255, 0, 0],
          lineWidthMinPixels: 1,
          extruded: false,
          wireframe: true,
          pickable: true,
          positionFormat: "XY",
          _normalize: false,
          autoHighlight: false,
        }),
      );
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
