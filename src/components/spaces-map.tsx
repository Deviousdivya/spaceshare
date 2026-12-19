"use client";

import L from "leaflet";
import Link from "next/link";
import { useEffect } from "react";
import { INDIA_BOUNDS, INDIA_CENTER } from "@/lib/india";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";

type Pin = { id: string; slug: string; title: string; lat: number; lng: number; price?: string };

const icon = (label?: string) =>
  L.divIcon({
    className: "",
    html: `<div style="background:#0a7e7a;color:#fff;font:600 12px Inter,sans-serif;padding:4px 8px;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.25);white-space:nowrap;border:2px solid #fff">${label ?? "●"}</div>`,
    iconSize: [0, 0],
    iconAnchor: [24, 14],
  });

function Fit({ pins, center }: { pins: Pin[]; center?: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (pins.length > 1) map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number])), { padding: [40, 40], maxZoom: 14 });
    else if (pins.length === 1) map.setView([pins[0].lat, pins[0].lng], 14);
    else if (center) map.setView(center, 11);
  }, [pins, center, map]);
  return null;
}

export default function SpacesMap({ pins, height = 520, interactive = true, center }: { pins: Pin[]; height?: number; interactive?: boolean; center?: [number, number] }) {
  return (
    <MapContainer
      center={center ?? INDIA_CENTER}
      zoom={5}
      minZoom={4}
      maxBounds={[[INDIA_BOUNDS.minLat - 4, INDIA_BOUNDS.minLng - 8], [INDIA_BOUNDS.maxLat + 4, INDIA_BOUNDS.maxLng + 8]]}
      scrollWheelZoom={interactive}
      dragging={interactive}
      style={{ height, width: "100%", borderRadius: "1rem" }}
    >
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Fit pins={pins} center={center} />
      {pins.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={icon(p.price)}>
          {interactive && (
            <Popup>
              <Link href={`/spaces/${p.slug}`} className="font-semibold text-brand-700">{p.title}</Link>
            </Popup>
          )}
        </Marker>
      ))}
    </MapContainer>
  );
}
