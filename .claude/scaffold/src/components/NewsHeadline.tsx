import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

interface NewsHeadlineProps {
  text: string;
  color?: string;
}

export const NewsHeadline: React.FC<NewsHeadlineProps> = ({
  text,
  color = "#ff4444",
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "10px 20px",
          opacity,
          zIndex: 90,
        }}
      >
        <span
          style={{
            color,
            fontSize: 48,
            fontWeight: 900,
            textAlign: "center",
            textShadow:
              "3px 3px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000",
            whiteSpace: "pre-line",
          }}
        >
          {text}
        </span>
      </div>
    </AbsoluteFill>
  );
};
