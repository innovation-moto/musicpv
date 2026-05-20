import React from "react";
import { AbsoluteFill } from "remotion";

interface DisclaimerBarProps {
  text?: string;
}

export const DisclaimerBar: React.FC<DisclaimerBarProps> = ({
  text = "※本動画は公的報道・公共資料を基にニュースを若民解説する目的で制作し、報道者の名利益保全を含みます。安全な文書から流通しない著作権侵害に繋がるコピーや誹謗中傷はしないようお願いします。",
}) => {
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          background: "rgba(0,0,0,0.85)",
          padding: "12px 24px",
          zIndex: 100,
        }}
      >
        <span
          style={{
            color: "#888",
            fontSize: 18,
            lineHeight: 1.4,
          }}
        >
          {text}
        </span>
      </div>
    </AbsoluteFill>
  );
};
