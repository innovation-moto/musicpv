import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

interface NewsInfoCardProps {
  title: string;
  subtitle?: string;
  highlight?: string;
  rows: [string, string][];
  headerRow?: [string, string];
}

export const NewsInfoCard: React.FC<NewsInfoCardProps> = ({
  title,
  subtitle,
  highlight,
  rows,
  headerRow = ["宿泊料金", "税額"],
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "linear-gradient(180deg, #f5f0e0 0%, #e8e0c8 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "90px 40px 120px",
          opacity,
        }}
      >
        {/* Title */}
        <div
          style={{
            background: "#fff",
            border: "4px solid #e94560",
            borderRadius: 12,
            padding: "10px 40px",
            marginBottom: 16,
          }}
        >
          <span
            style={{
              color: "#e94560",
              fontSize: 52,
              fontWeight: 900,
            }}
          >
            {title}
          </span>
        </div>

        {/* Subtitle */}
        {subtitle && (
          <div style={{ marginBottom: 12 }}>
            <span
              style={{
                color: "#333",
                fontSize: 36,
                fontWeight: 700,
                textAlign: "center",
              }}
            >
              {subtitle}
            </span>
          </div>
        )}

        {/* Highlight */}
        {highlight && (
          <div
            style={{
              background: "#e94560",
              borderRadius: 8,
              padding: "8px 32px",
              marginBottom: 20,
            }}
          >
            <span
              style={{
                color: "#fff",
                fontSize: 44,
                fontWeight: 900,
              }}
            >
              {highlight}
            </span>
          </div>
        )}

        {/* Table */}
        <div
          style={{
            width: "90%",
            background: "#fff",
            borderRadius: 12,
            overflow: "hidden",
            border: "3px solid #ccc",
          }}
        >
          {/* Table Header */}
          <div
            style={{
              display: "flex",
              background: "#4a4a4a",
              padding: "12px 20px",
            }}
          >
            <div
              style={{
                flex: 1,
                color: "#fff",
                fontSize: 32,
                fontWeight: 800,
              }}
            >
              {headerRow[0]}
            </div>
            <div
              style={{
                width: 200,
                color: "#fff",
                fontSize: 32,
                fontWeight: 800,
                textAlign: "right",
              }}
            >
              {headerRow[1]}
            </div>
          </div>
          {/* Table Rows */}
          {rows.map(([label, value], i) => (
            <div
              key={i}
              style={{
                display: "flex",
                padding: "14px 20px",
                borderBottom:
                  i < rows.length - 1 ? "2px solid #eee" : "none",
                background: i % 2 === 0 ? "#fff" : "#f8f8f8",
              }}
            >
              <div
                style={{
                  flex: 1,
                  color: "#333",
                  fontSize: 32,
                  fontWeight: 600,
                }}
              >
                {label}
              </div>
              <div
                style={{
                  width: 200,
                  color: "#e94560",
                  fontSize: 34,
                  fontWeight: 800,
                  textAlign: "right",
                }}
              >
                {value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
