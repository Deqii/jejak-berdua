export const HEART_PATH =
  "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5";

export const SPARKLE_PATH =
  "M12 2c.7 5.2 4.8 9.3 10 10-5.2.7-9.3 4.8-10 10-.7-5.2-4.8-9.3-10-10 5.2-.7 9.3-4.8 10-10z";

export const PIN_PATH =
  "M0 0C-3 -6 -17 -17 -17 -31A17 17 0 1 1 17 -31C17 -17 3 -6 0 0Z";

export function LogoMark({
  className,
  width = 25,
  height = 34,
}: {
  className?: string;
  width?: number;
  height?: number;
}) {
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox="-21 -53 42 58"
      aria-hidden="true"
    >
      <path
        d={PIN_PATH}
        fill="var(--color-jb-rose-500)"
        stroke="var(--color-jb-cocoa-900)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <g transform="translate(-8 -39) scale(.667)">
        <path
          d={HEART_PATH}
          fill="var(--color-jb-white)"
          stroke="var(--color-jb-white)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export type MascotVariant = "pink" | "butter" | "sad";

export function MascotShape({ variant = "pink" }: { variant?: MascotVariant }) {
  const body = variant === "butter" ? "var(--color-jb-butter)" : "var(--color-jb-mascot-pink)";
  const eyeY = variant === "sad" ? 54 : 52;

  return (
    <>
      <ellipse cx="50" cy="95" rx="24" ry="4" fill="var(--color-jb-ground)" />
      <ellipse
        cx="36"
        cy="91"
        rx="9"
        ry="5"
        fill={body}
        stroke="var(--color-jb-cocoa-900)"
        strokeWidth="2.6"
      />
      <ellipse
        cx="64"
        cy="91"
        rx="9"
        ry="5"
        fill={body}
        stroke="var(--color-jb-cocoa-900)"
        strokeWidth="2.6"
      />
      <path
        d="M50 12C74 12 90 30 90 54C90 78 73 92 50 92C27 92 10 78 10 54C10 30 26 12 50 12Z"
        fill={body}
        stroke="var(--color-jb-cocoa-900)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {variant === "butter" ? (
        <path
          d="M50 13Q47 3 38 1Q45 9 50 13Q54 5 63 5Q56 9 50 13Z"
          fill="var(--color-jb-mascot-leaf)"
          stroke="var(--color-jb-cocoa-900)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M50 12c-1-6-9-6-9-1 0 3 5 6 9 8 4-2 9-5 9-8 0-5-8-5-9 1z"
          transform="translate(0 -5)"
          fill="var(--color-jb-rose-500)"
          stroke="var(--color-jb-cocoa-900)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      <ellipse
        cx="27"
        cy="62"
        rx="7"
        ry="4.5"
        fill="var(--color-jb-mascot-blush)"
        opacity=".8"
      />
      <ellipse
        cx="73"
        cy="62"
        rx="7"
        ry="4.5"
        fill="var(--color-jb-mascot-blush)"
        opacity=".8"
      />
      <circle cx="36" cy={eyeY} r="4.5" fill="var(--color-jb-cocoa-900)" />
      <circle cx="64" cy={eyeY} r="4.5" fill="var(--color-jb-cocoa-900)" />
      <circle cx="37.6" cy={eyeY - 1.6} r="1.4" fill="var(--color-jb-white)" />
      <circle cx="65.6" cy={eyeY - 1.6} r="1.4" fill="var(--color-jb-white)" />
      {variant === "sad" ? (
        <>
          <path
            d="M29 45L42 48M71 45L58 48"
            fill="none"
            stroke="var(--color-jb-cocoa-900)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M43 69Q50 62 57 69"
            fill="none"
            stroke="var(--color-jb-cocoa-900)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M27 62q-4.5 7 0 9.5q4.5-2.5 0-9.5z"
            fill="var(--color-jb-mascot-tear)"
            stroke="var(--color-jb-cocoa-900)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <path
          d="M43 61Q50 69 57 61"
          fill="none"
          stroke="var(--color-jb-cocoa-900)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      )}
      <ellipse
        cx="9"
        cy="63"
        rx="5"
        ry="8"
        transform="rotate(20 9 63)"
        fill={body}
        stroke="var(--color-jb-cocoa-900)"
        strokeWidth="2.6"
      />
      <g className="jb-mascot-arm">
        <ellipse
          cx="91"
          cy="63"
          rx="5"
          ry="8"
          transform="rotate(-20 91 63)"
          fill={body}
          stroke="var(--color-jb-cocoa-900)"
          strokeWidth="2.6"
        />
      </g>
    </>
  );
}

export function Mascot({
  className,
  variant = "pink",
  width = 100,
  height = 100,
}: {
  className?: string;
  variant?: MascotVariant;
  width?: number | string;
  height?: number | string;
}) {
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      <MascotShape variant={variant} />
    </svg>
  );
}

export function MascotPair({
  className,
  waving = false,
}: {
  className?: string;
  waving?: boolean;
}) {
  return (
    <svg
      className={className}
      width="190"
      height={waving ? 138 : 108}
      viewBox={waving ? "0 -30 190 138" : "0 0 190 108"}
      aria-hidden="true"
    >
      <svg
        x="4"
        y="4"
        width="100"
        height="100"
        viewBox="0 0 100 100"
        className="jb-mascot-pink"
      >
        <MascotShape variant="pink" />
      </svg>
      <svg x="86" y="4" width="100" height="100" viewBox="0 0 100 100">
        <MascotShape variant="butter" />
      </svg>
      <svg x="84" y="3" width="22" height="22" viewBox="0 0 24 24">
        <path
          d={HEART_PATH}
          fill="var(--color-jb-rose-500)"
          stroke="var(--color-jb-rose-500)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <path
        d="M172 13Q172 20 179 20Q172 20 172 27Q172 20 165 20Q172 20 172 13Z"
        fill="var(--color-jb-butter-deep)"
      />
      <path
        d="M14 3Q14 8 19 8Q14 8 14 13Q14 8 9 8Q14 8 14 3Z"
        fill="var(--color-jb-lavender-deep)"
      />
      {waving ? (
        <g className="jb-mascot-bubble" style={{ opacity: 0 }}>
          <rect
            x="104"
            y="-26"
            width="58"
            height="32"
            rx="16"
            fill="var(--color-jb-white)"
            stroke="var(--color-jb-cocoa-900)"
            strokeWidth="2.4"
          />
          <path
            d="M116 4L108 13L126 5Z"
            fill="var(--color-jb-white)"
            stroke="var(--color-jb-cocoa-900)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M115 3H128"
            stroke="var(--color-jb-white)"
            strokeWidth="4"
          />
          <text
            x="133"
            y="-4"
            textAnchor="middle"
            fontFamily="var(--font-hand)"
            fontWeight="700"
            fontSize="22"
            fill="var(--color-jb-cocoa-900)"
          >
            Hai!
          </text>
        </g>
      ) : null}
    </svg>
  );
}

export type PinVariant = "normal" | "selected" | "draft";

export function PinGlyph({
  variant = "normal",
  width,
  height,
  className,
}: {
  variant?: PinVariant;
  width?: number;
  height?: number;
  className?: string;
}) {
  const isNormal = variant === "normal";
  const isDraft = variant === "draft";
  const resolvedWidth = width ?? (isNormal ? 42 : 54);
  const resolvedHeight = height ?? (isNormal ? 58 : 74);
  const heartTransform = isNormal
    ? "translate(-8 -39) scale(.667)"
    : "translate(-10.5 -50) scale(.875)";
  const heartFill = "var(--color-jb-white)";
  const pinStroke = isDraft
    ? "var(--color-jb-cocoa-900)"
    : "var(--color-jb-white)";

  return (
    <svg
      className={className}
      width={resolvedWidth}
      height={resolvedHeight}
      viewBox="-21 -53 42 58"
      aria-hidden="true"
    >
      {isDraft ? (
        <circle
          cx="0"
          cy="-31"
          r="20.5"
          fill="none"
          stroke="var(--color-jb-cocoa-900)"
          strokeWidth="2"
          strokeDasharray="4 5"
        />
      ) : null}
      <path
        d={PIN_PATH}
        fill={isDraft ? "var(--color-jb-butter-deep)" : "var(--color-jb-rose-500)"}
        stroke={pinStroke}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <g transform={heartTransform}>
        <path
          d={HEART_PATH}
          fill={heartFill}
          stroke={heartFill}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function Sparkle({
  className,
  tone = "butter",
}: {
  className?: string;
  tone?: "butter" | "lavender";
}) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        d="M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2Z"
        fill={
          tone === "lavender"
            ? "var(--color-jb-lavender-deep)"
            : "var(--color-jb-butter-deep)"
        }
      />
    </svg>
  );
}

export function HeartDoodle({
  className,
  variant = "light",
}: {
  className?: string;
  variant?: "light" | "rose";
}) {
  const fill =
    variant === "rose"
      ? "var(--color-jb-rose-500)"
      : "var(--color-jb-rose-400)";
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        d={HEART_PATH}
        fill={fill}
        stroke={fill}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type SceneVariant = "bromo" | "duo" | "uluwatu" | "labuan";

export function PolaroidScene({ variant }: { variant: SceneVariant }) {
  if (variant === "bromo") {
    return (
      <svg width="180" height="144" viewBox="0 0 200 160" className="block rounded-[3px]">
        <rect width="200" height="160" fill="var(--color-jb-blush-200)" />
        <rect y="70" width="200" height="90" fill="var(--color-jb-scene-sand)" />
        <circle cx="96" cy="88" r="24" fill="var(--color-jb-butter)" />
        <path d="M0 118L38 84L64 106L96 70L128 104L158 80L200 116V160H0Z" fill="var(--color-jb-scene-hill)" />
        <path d="M0 132L50 104L84 124L112 96L150 122L200 106V160H0Z" fill="var(--color-jb-scene-hill-deep)" />
        <path d="M84 160L112 96L140 160Z" fill="var(--color-jb-scene-peak)" />
        <circle cx="112" cy="90" r="9" fill="var(--color-jb-white)" opacity=".9" />
        <circle cx="122" cy="82" r="7" fill="var(--color-jb-white)" opacity=".8" />
        <path d="M0 146Q60 128 110 142T200 138V160H0Z" fill="var(--color-jb-scene-dusk)" />
        <g transform="translate(150 146)" fill="var(--color-jb-cocoa-900)">
          <circle cx="-6" cy="-19" r="4.2" />
          <rect x="-10" y="-14" width="8" height="15" rx="4" />
          <circle cx="6" cy="-19" r="4.2" />
          <rect x="2" y="-14" width="8" height="15" rx="4" />
        </g>
        <svg x="143.5" y="101.5" width="13" height="13" viewBox="0 0 24 24">
          <path d={HEART_PATH} fill="var(--color-jb-rose-500)" />
        </svg>
      </svg>
    );
  }

  if (variant === "duo") {
    return (
      <svg width="180" height="144" viewBox="0 0 200 160" className="block rounded-[3px]">
        <rect width="200" height="160" fill="var(--color-jb-scene-blush)" />
        <path d="M30 28Q30 36 38 36Q30 36 30 44Q30 36 22 36Q30 36 30 28Z" fill="var(--color-jb-butter-deep)" />
        <path d="M176 22Q176 28 182 28Q176 28 176 34Q176 28 170 28Q176 28 176 22Z" fill="var(--color-jb-lavender-deep)" />
        <path d="M168 121Q168 128 175 128Q168 128 168 135Q168 128 161 128Q168 128 168 121Z" fill="var(--color-jb-butter-deep)" />
        <svg x="14" y="30" width="86" height="86" viewBox="0 0 100 100">
          <MascotShape variant="pink" />
        </svg>
        <svg x="86" y="30" width="86" height="86" viewBox="0 0 100 100">
          <MascotShape variant="butter" />
        </svg>
        <svg x="88" y="16" width="24" height="24" viewBox="0 0 24 24">
          <path d={HEART_PATH} fill="var(--color-jb-rose-500)" />
        </svg>
      </svg>
    );
  }

  if (variant === "uluwatu") {
    return (
      <svg width="180" height="144" viewBox="0 0 200 160" className="block rounded-[3px]">
        <rect width="200" height="160" fill="var(--color-jb-scene-coral)" />
        <rect y="60" width="200" height="40" fill="var(--color-jb-scene-peach)" />
        <circle cx="120" cy="98" r="22" fill="var(--color-jb-butter)" />
        <rect y="98" width="200" height="62" fill="var(--color-jb-mascot-tear)" />
        <rect x="106" y="104" width="28" height="3" rx="1.5" fill="var(--color-jb-butter)" />
        <rect x="112" y="112" width="16" height="3" rx="1.5" fill="var(--color-jb-butter)" />
        <path d="M0 160V90Q30 84 52 92L66 130L58 160Z" fill="var(--color-jb-scene-dusk)" />
        <path d="M14 90V74L24 66L34 74V90Z" fill="var(--color-jb-cocoa-900)" />
        <g transform="translate(44 92) scale(0.8)" fill="var(--color-jb-cocoa-900)">
          <circle cx="-6" cy="-19" r="4.2" />
          <rect x="-10" y="-14" width="8" height="15" rx="4" />
          <circle cx="6" cy="-19" r="4.2" />
          <rect x="2" y="-14" width="8" height="15" rx="4" />
        </g>
        <svg x="38.6" y="56.2" width="10.8" height="10.8" viewBox="0 0 24 24">
          <path d={HEART_PATH} fill="var(--color-jb-rose-500)" />
        </svg>
      </svg>
    );
  }

  return (
    <svg width="180" height="144" viewBox="0 0 200 160" className="block rounded-[3px]">
      <rect width="200" height="160" fill="var(--color-jb-scene-dawn)" />
      <circle cx="40" cy="34" r="14" fill="var(--color-jb-butter)" />
      <rect y="104" width="200" height="56" fill="var(--color-jb-scene-sea)" />
      <path d="M0 104Q30 70 70 104Z" fill="var(--color-jb-scene-leaf)" />
      <path d="M60 104Q110 56 170 104Z" fill="var(--color-jb-scene-leaf-deep)" />
      <path d="M130 104Q160 84 200 104Z" fill="var(--color-jb-scene-leaf)" />
      <path d="M70 128H124L116 144H78Z" fill="var(--color-jb-scene-boat)" />
      <rect x="95" y="94" width="2.5" height="36" fill="var(--color-jb-cocoa-700)" />
      <path d="M99 126V98L120 126Z" fill="var(--color-jb-paper)" />
      <path
        d="M14 140q5-5 10 0t10 0M140 150q5-5 10 0t10 0"
        fill="none"
        stroke="var(--color-jb-white)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
