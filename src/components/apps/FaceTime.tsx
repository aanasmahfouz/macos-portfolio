import React, { useRef, useState } from "react";
import Webcam from "react-webcam";
import { format } from "date-fns";
import { useStore } from "~/stores";

interface SidebarProps {
  state: FaceTimeState;
  onTake: () => void;
  onSave: () => void;
  onSelect: (src: string) => void;
  onDelete: (date: string) => void;
}

interface SidebarItemProps {
  date: string;
  active: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

interface FaceTimeState {
  canSave: boolean;
  curImage: string | null;
}

const SidebarItem = ({ date, active, onSelect, onDelete }: SidebarItemProps) => {
  const [hover, setHover] = useState(false);

  const formattedTime = (() => {
    const ts = Number(date);
    return Number.isFinite(ts) ? format(ts, "hh:mm a") : "";
  })();

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => e.key === "Enter" && onSelect()}
      style={{
        display: "flex",
        alignItems: "center",
        height: "64px",
        padding: "0 10px",
        borderRadius: "8px",
        gap: "10px",
        background: active ? "rgba(255,255,255,0.16)" : "transparent",
        transition: "background 0.15s ease",
        position: "relative",
        cursor: "pointer"
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div
        style={{
          width: "44px",
          height: "44px",
          borderRadius: "50%",
          background: "rgba(0,0,0,0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0
        }}
      >
        <span className="i-ph:link-bold" style={{ fontSize: "20px", color: "rgba(255,255,255,0.8)" }} />
      </div>

      <div style={{ textAlign: "left", flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: "14px", color: "rgba(255,255,255,0.9)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          FaceTime Snapshot
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "4px", color: "rgba(255,255,255,0.6)", fontSize: "12px", marginTop: "2px" }}>
          <span className="i-ph:video-camera" />
          <span>FaceTime · {formattedTime}</span>
        </div>
      </div>

      <button
        type="button"
        aria-label="Delete snapshot"
        style={{
          position: "absolute",
          right: "10px",
          background: "none",
          border: "none",
          padding: 0,
          display: "flex",
          alignItems: "center",
          color: "rgba(255,255,255,0.4)",
          opacity: hover ? 1 : 0,
          transition: "all 0.15s ease",
          cursor: "pointer"
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.85)")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.4)")}
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
      >
        <span className="i-ph:x-circle-fill" style={{ fontSize: "18px" }} />
      </button>
    </div>
  );
};

const Sidebar = ({ state, onTake, onSave, onSelect, onDelete }: SidebarProps) => {
  const images = useStore((s) => s.faceTimeImages);

  return (
    <div
      style={{
        position: "absolute",
        width: "260px",
        height: "100%",
        zIndex: 10,
        left: 0,
        top: 0,
        display: "flex",
        flexDirection: "column",
        background: "rgba(30,30,32,0.6)",
        backdropFilter: "blur(40px) saturate(150%)",
        WebkitBackdropFilter: "blur(40px) saturate(150%)",
        borderRight: "1px solid rgba(255,255,255,0.1)"
      }}
    >
      <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "10px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <button
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            width: "100%",
            padding: "8px 0",
            color: "white",
            background: "rgba(52,199,89,0.9)",
            border: "none",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
          }}
          onClick={onTake}
        >
          <span className="i-ph:aperture" style={{ fontSize: "16px" }} />
          <span>{state.curImage ? "Retake" : "Take a Picture"}</span>
        </button>
        <button
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            width: "100%",
            padding: "8px 0",
            color: "white",
            background: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: 500,
            cursor: state.canSave ? "pointer" : "not-allowed",
            opacity: state.canSave ? 1 : 0.5
          }}
          disabled={!state.canSave}
          onClick={onSave}
        >
          <span className="i-ph:download-simple" style={{ fontSize: "16px" }} />
          <span>Save Picture</span>
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "16px 12px" }}>
        <div style={{ padding: "0 10px", color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px" }}>
          Recent
        </div>
        {Object.keys(images)
          .reverse()
          .map((date) => (
            <SidebarItem
              key={date}
              date={date}
              active={state.curImage === images[date]}
              onSelect={() => onSelect(images[date])}
              onDelete={() => onDelete(date)}
            />
          ))}
      </div>
    </div>
  );
};

const FaceTime = () => {
  const webcamRef = useRef<Webcam>(null);
  const addImage = useStore((s) => s.addFaceTimeImage);
  const deleteImage = useStore((s) => s.delFaceTimeImage);
  const images = useStore((s) => s.faceTimeImages);
  const [cameraError, setCameraError] = useState(false);
  const [state, setState] = useState<FaceTimeState>({
    canSave: false,
    curImage: null
  });

  return (
    <div style={{ position: "relative", height: "100%", width: "100%", backgroundColor: "#000" }}>
      <Sidebar
        state={state}
        onTake={() => {
          if (!state.curImage) {
            const src = webcamRef.current?.getScreenshot();
            if (src) {
              setState({ curImage: src, canSave: true });
            }
          } else {
            setState({ curImage: null, canSave: false });
          }
        }}
        onSave={() => {
          if (state.curImage) {
            addImage(state.curImage);
          }
          setState({ curImage: null, canSave: false });
        }}
        onSelect={(src) => {
          setState({ curImage: src, canSave: false });
        }}
        onDelete={(date) => {
          if (images[date] === state.curImage) {
            setState({ curImage: null, canSave: false });
          }
          deleteImage(date);
        }}
      />

      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {!state.curImage ? (
          cameraError ? (
            <div style={{ paddingLeft: 260, textAlign: "center", color: "rgba(255,255,255,0.6)", fontSize: 14 }}>
              <span className="i-ph:video-camera" style={{ width: 36, height: 36, marginBottom: 8, opacity: 0.5 }} />
              <div>Camera unavailable or permission denied.</div>
            </div>
          ) : (
            <Webcam
              mirrored={true}
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              onUserMediaError={() => setCameraError(true)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              videoConstraints={{
                facingMode: "user",
                aspectRatio: 16 / 9
              }}
            />
          )
        ) : (
          <img src={state.curImage} alt="Captured snapshot" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
      </div>
    </div>
  );
};

export default FaceTime;
