import { useEffect } from "react";
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

const sriLanka = [7.8731, 80.7718];

function PickOnClick({ onPick }) {
  useMapEvents({
    click: ({ latlng }) => onPick(latlng.lat.toFixed(5), latlng.lng.toFixed(5)),
  });

  return null;
}

// Typed coordinates can be off screen, so bring them into view.
function ShowPosition({ lat, lng }) {
  const map = useMap();

  useEffect(() => {
    if (!map.getBounds().contains([lat, lng])) map.setView([lat, lng]);
  }, [map, lat, lng]);

  return (
    <CircleMarker
      center={[lat, lng]}
      radius={10}
      pathOptions={{
        color: "#ffffff",
        weight: 3,
        fillColor: "#293d64",
        fillOpacity: 1,
      }}
    />
  );
}

export default function LocationPicker({ lat, lng, onPick }) {
  const latitude = Number(lat);
  const longitude = Number(lng);

  const hasPosition =
    lat !== "" &&
    lng !== "" &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180;

  return (
    <MapContainer
      center={sriLanka}
      zoom={7}
      className="h-[320px] w-full rounded-lg"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <PickOnClick onPick={onPick} />

      {hasPosition && <ShowPosition lat={latitude} lng={longitude} />}
    </MapContainer>
  );
}
