import React from "react";
import { AbsoluteFill } from "remotion";

interface NewsHeaderProps {
  date: string;
  label?: string;
}

export const NewsHeader: React.FC<NewsHeaderProps> = ({
  date,
  label = "速報",
}) => {
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          background: "rgba(0,0,0,0.85)",
          borderBottom: "4px solid #e94560",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "14px 20px",
          zIndex: 100,
        }}
      >
        <span
          style={{
            color: "#fff",
            fontSize: 36,
            fontWeight: 800,
            letterSpacing: 2,
          }}
        >
          【ニュース速報】{date}（{label}）
        </span>
      </div>
    </AbsoluteFill>
  );
};
