import { useState } from "react";
import { motion } from "framer-motion";
import { useStore } from "~/stores";

interface Place {
  id: string;
  name: string;
  type: string;
  region: string;
  lat: number;
  lng: number;
  color: string;
  x: number;
  y: number;
}

const PLACES: Place[] = [
  { id: "1", name: "Shibin El Kom", type: "Capital", region: "Monufia, Egypt", lat: 30.5503, lng: 31.0106, color: "#007AFF", x: 195, y: 135 },
  { id: "2", name: "Monufia University", type: "University", region: "Shibin El Kom, Monufia", lat: 30.5656, lng: 31.0128, color: "#FF9500", x: 225, y: 95 },
  { id: "3", name: "Menouf", type: "City", region: "Monufia, Egypt", lat: 30.4660, lng: 30.9317, color: "#FF3B30", x: 140, y: 170 },
  { id: "4", name: "Sadat City", type: "City", region: "Monufia, Egypt", lat: 30.3652, lng: 30.5269, color: "#AF52DE", x: 90, y: 215 },
];

interface MapViewProps {
  places: Place[];
  activePlace: Place;
  onSelectPlace: (place: Place) => void;
  mapStyle: "standard" | "satellite" | "transit";
  onChangeStyle: (style: "standard" | "satellite" | "transit") => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  dark: boolean;
}

function MapView({
  places,
  activePlace,
  onSelectPlace,
  mapStyle,
  onChangeStyle,
  zoom,
  onZoomIn,
  onZoomOut,
  dark,
}: MapViewProps) {
  const openDirections = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${activePlace.lat},${activePlace.lng}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      {/* Map background */}
      <div
        style={{
          width: "100%",
          height: "100%",
          background:
            mapStyle === "satellite"
              ? "linear-gradient(145deg, #1a2a1a, #0a1f0a, #152515)"
              : mapStyle === "transit"
              ? dark
                ? "linear-gradient(145deg, #1a2438, #141c2e, #101726)"
                : "linear-gradient(145deg, #e8f0fe, #d2e3fc, #c2d7f8)"
              : dark
              ? "linear-gradient(145deg, #232528, #1c1e22, #17191c)"
              : "linear-gradient(145deg, #e8e8e0, #d4d4c8, #c8c8b8)",
          position: "relative",
        }}
      >
        {/* Roads & Pins */}
        <svg
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            transform: `scale(${zoom})`,
            transformOrigin: "center center",
            transition: "transform 0.2s ease",
          }}
          viewBox="0 0 400 300"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Main roads */}
          <line
            x1="0"
            y1="150"
            x2="400"
            y2="150"
            stroke={mapStyle === "satellite" || dark ? "rgba(255,255,255,0.28)" : "white"}
            strokeWidth="6"
          />
          <line
            x1="200"
            y1="0"
            x2="200"
            y2="300"
            stroke={mapStyle === "satellite" || dark ? "rgba(255,255,255,0.28)" : "white"}
            strokeWidth="6"
          />
          <line
            x1="0"
            y1="80"
            x2="400"
            y2="220"
            stroke={mapStyle === "satellite" || dark ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.8)"}
            strokeWidth="3"
          />
          <line
            x1="0"
            y1="220"
            x2="400"
            y2="80"
            stroke={mapStyle === "satellite" || dark ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.8)"}
            strokeWidth="3"
          />
          {/* Blocks */}
          {[60, 130, 270, 340].map((x) =>
            [50, 110, 190, 250].map((y) => (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width={50}
                height={40}
                rx={4}
                fill={
                  mapStyle === "satellite"
                    ? "rgba(60,80,60,0.6)"
                    : mapStyle === "transit"
                    ? dark
                      ? "rgba(45,65,100,0.65)"
                      : "rgba(200,215,240,0.8)"
                    : dark
                    ? "rgba(55,58,64,0.75)"
                    : "rgba(210,205,185,0.9)"
                }
              />
            ))
          )}
          {/* Nile river curve */}
          <path
            d="M 185 0 C 170 90, 205 190, 180 300"
            fill="none"
            stroke={mapStyle === "satellite" ? "rgba(20,60,100,0.75)" : "rgba(120,180,230,0.75)"}
            strokeWidth="18"
            strokeLinecap="round"
          />

          {/* Place pins */}
          {places.map((place) => {
            const isActive = activePlace.id === place.id;
            return (
              <g key={place.id} onClick={() => onSelectPlace(place)} style={{ cursor: "pointer" }}>
                <circle
                  cx={place.x}
                  cy={place.y}
                  r={isActive ? 14 : 10}
                  fill={place.color}
                  opacity={isActive ? 1 : 0.8}
                />
                <circle cx={place.x} cy={place.y} r={isActive ? 7 : 5} fill="white" />
                {isActive && (
                  <circle cx={place.x} cy={place.y} r={22} fill="none" stroke={place.color} strokeWidth="2" opacity="0.4" />
                )}
              </g>
            );
          })}
        </svg>

        {/* Map style switcher */}
        <div
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            display: "flex",
            gap: "4px",
            background: dark ? "rgba(38,38,42,0.9)" : "rgba(255,255,255,0.9)",
            borderRadius: "10px",
            padding: "3px",
            backdropFilter: "blur(10px)",
            boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
          }}
        >
          {(["standard", "satellite", "transit"] as const).map((s) => (
            <button
              key={s}
              onClick={() => onChangeStyle(s)}
              style={{
                background: mapStyle === s ? "#007AFF" : "transparent",
                border: "none",
                borderRadius: "7px",
                padding: "4px 8px",
                fontSize: "10px",
                cursor: "pointer",
                color: mapStyle === s ? "white" : dark ? "#f5f5f7" : "#1c1c1e",
                fontWeight: mapStyle === s ? 600 : 400,
                textTransform: "capitalize",
                transition: "all 0.15s ease",
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Zoom controls */}
        <div
          style={{
            position: "absolute",
            bottom: 80,
            right: 12,
            display: "flex",
            flexDirection: "column",
            background: dark ? "rgba(38,38,42,0.9)" : "rgba(255,255,255,0.9)",
            borderRadius: "10px",
            overflow: "hidden",
            backdropFilter: "blur(10px)",
            boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
          }}
        >
          <button
            onClick={onZoomIn}
            aria-label="Zoom in"
            style={{
              background: "transparent",
              border: "none",
              width: 32,
              height: 32,
              cursor: "pointer",
              fontSize: "18px",
              color: dark ? "#f5f5f7" : "#1c1c1e",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderBottom: dark ? "0.5px solid rgba(255,255,255,0.12)" : "0.5px solid rgba(0,0,0,0.1)",
            }}
          >
            +
          </button>
          <button
            onClick={onZoomOut}
            aria-label="Zoom out"
            style={{
              background: "transparent",
              border: "none",
              width: 32,
              height: 32,
              cursor: "pointer",
              fontSize: "18px",
              color: dark ? "#f5f5f7" : "#1c1c1e",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            −
          </button>
        </div>

        {/* Active place card */}
        <motion.div
          key={activePlace.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            position: "absolute",
            bottom: 12,
            left: 12,
            right: 52,
            background: dark ? "rgba(36,36,40,0.95)" : "rgba(255,255,255,0.95)",
            backdropFilter: "blur(20px)",
            borderRadius: "14px",
            padding: "12px 14px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: activePlace.color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <span className="i-ph:map-pin" style={{ width: "18px", height: "18px", color: "white" }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: "14px", fontWeight: 600, color: dark ? "#f5f5f7" : "#1c1c1e" }}>
              {activePlace.name}
            </div>
            <div style={{ fontSize: "11px", color: dark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.5)" }}>
              {activePlace.type} · {activePlace.region}
            </div>
          </div>
          <button
            onClick={openDirections}
            style={{
              background: "#007AFF",
              border: "none",
              borderRadius: "8px",
              padding: "6px 12px",
              fontSize: "12px",
              color: "white",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            Directions
          </button>
        </motion.div>
      </div>
    </div>
  );
}

export default function Maps() {
  const dark = useStore((s) => s.dark);
  const [search, setSearch] = useState("");
  const [activePlace, setActivePlace] = useState(PLACES[0]);
  const [mapStyle, setMapStyle] = useState<"standard" | "satellite" | "transit">("standard");
  const [zoom, setZoom] = useState(1);

  const filtered = search.trim()
    ? PLACES.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.type.toLowerCase().includes(search.toLowerCase()) ||
          p.region.toLowerCase().includes(search.toLowerCase())
      )
    : PLACES;

  return (
    <div
      style={{
        display: "flex",
        height: "100%",
        background: dark ? "#1c1c1e" : "#e8e8e0",
        borderRadius: "0 0 14px 14px",
        overflow: "hidden",
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: "220px",
          flexShrink: 0,
          background: dark ? "rgba(28,28,30,0.98)" : "rgba(248,248,250,0.98)",
          borderRight: dark ? "0.5px solid rgba(255,255,255,0.1)" : "0.5px solid rgba(0,0,0,0.1)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Search */}
        <div style={{ padding: "10px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)",
              borderRadius: "10px",
              padding: "7px 10px",
            }}
          >
            <span className="i-ph:magnifying-glass" style={{ width: "12px", height: "12px", opacity: 0.5, color: dark ? "#f5f5f7" : "#1c1c1e" }} />
            <input
              placeholder="Search Maps"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                background: "none",
                border: "none",
                outline: "none",
                fontSize: "13px",
                width: "100%",
                color: dark ? "#f5f5f7" : "#1c1c1e",
              }}
            />
          </div>
        </div>

        {/* Favourites */}
        <div
          style={{
            fontSize: "10px",
            fontWeight: 700,
            color: dark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.35)",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            padding: "4px 14px 4px",
          }}
        >
          Favourites
        </div>
        {filtered.map((place) => (
          <button
            key={place.id}
            onClick={() => setActivePlace(place)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "8px 12px",
              background: activePlace.id === place.id ? "rgba(0,122,255,0.14)" : "transparent",
              border: "none",
              cursor: "pointer",
              borderRadius: "8px",
              margin: "1px 6px",
              width: "calc(100% - 12px)",
              transition: "background 0.15s ease",
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: place.color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <span className="i-ph:map-pin" style={{ width: "14px", height: "14px", color: "white" }} />
            </div>
            <div style={{ textAlign: "left", minWidth: 0 }}>
              <div
                style={{
                  fontSize: "13px",
                  color: activePlace.id === place.id ? "#007AFF" : dark ? "#f5f5f7" : "#1c1c1e",
                  fontWeight: activePlace.id === place.id ? 600 : 400,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {place.name}
              </div>
              <div style={{ fontSize: "11px", color: dark ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.4)" }}>{place.type}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Map */}
      <div style={{ flex: 1, position: "relative" }}>
        <MapView
          places={filtered}
          activePlace={activePlace}
          onSelectPlace={setActivePlace}
          mapStyle={mapStyle}
          onChangeStyle={setMapStyle}
          zoom={zoom}
          onZoomIn={() => setZoom((z) => Math.min(2, Number((z + 0.2).toFixed(1))))}
          onZoomOut={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))}
          dark={dark}
        />
      </div>
    </div>
  );
}
