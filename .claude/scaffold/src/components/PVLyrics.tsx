import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface PVLyricsProps {
  text: string;
  position?: "bottom" | "top" | "center";
  fontSize?: number;
}

export const PVLyrics: React.FC<PVLyricsProps> = ({
  text,
  position = "bottom",
  fontSize = 48,
}) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const positionStyle: React.CSSProperties =
    position === "bottom"
      ? { bottom: "8%" }
      : position === "top"
      ? { top: "10%" }
      : { top: "50%", transform: "translateY(-50%)" };

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        textAlign: "center",
        opacity,
        padding: "0 60px",
        ...positionStyle,
      }}
    >
      <p
        style={{
          color: "white",
          fontSize,
          fontWeight: "bold",
          textShadow:
            "0 2px 12px rgba(0,0,0,0.95), 0 0 30px rgba(0,0,0,0.7)",
          lineHeight: 1.5,
          whiteSpace: "pre-wrap",
          margin: 0,
          letterSpacing: "0.05em",
        }}
      >
        {text}
      </p>
    </div>
  );
};
