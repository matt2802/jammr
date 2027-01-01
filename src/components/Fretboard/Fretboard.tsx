import { useId } from 'react';
import {
  DOT_RADIUS,
  DOT_REACH,
  fretLineX,
  fretNumberX,
  inlayFrets,
  noteX,
  RING_RADIUS,
  ROOT_RADIUS,
  ROOT_STROKE,
  stringExtentX,
  stringLabelX,
  stringY,
  viewBox,
} from './geometry';
import { DEFAULT_TUNING, type FretboardProps, type FretPosition } from './types';

/** Extra viewBox height above the neck, so zone labels clear dots on the top string. */
const ZONE_LABEL_HEADROOM = 14;
/** How far a zone's shading reaches past the outer strings: as far as a dot does. */
const ZONE_OVERHANG = DOT_REACH;
const ARROW_COLOR = '#334155';
const ARROWHEAD_LENGTH = 10;
/** Gap between the arrowhead's tip and the note it points at, so a dot there leaves it visible. */
const ARROW_TIP_INSET = DOT_REACH + 1;

/**
 * The shared SVG fretboard primitive — reused identically for chord-strip mini grips
 * and the large solo neck (only `fretWindow`, size, and what is drawn on it differ).
 *
 * Orientation (keep identical everywhere this is used):
 * - Horizontal neck, headstock to the LEFT: `fretWindow[0]` is the leftmost fret wire.
 * - A note at fret `f` is drawn in the space to the LEFT of wire `f`, so a window
 *   `[start, end]` shows playable frets `start + 1 .. end` — pass `start` one fret below
 *   the lowest note you need to show (or `0` for the nut / open strings).
 * - String 1 (high E) is drawn at the TOP, string 6 (low E) at the BOTTOM.
 * - `tuning` is ordered low → high (default EADGBE), so `tuning[0]` is the low E
 *   (string 6) and `tuning[5]` is the high E (string 1).
 */
export function Fretboard({
  tuning = DEFAULT_TUNING,
  fretWindow,
  positions = [],
  color,
  overlays = [],
  zones = [],
  arrows = [],
  showStringLabels = true,
  className,
  label,
}: FretboardProps) {
  const [start, end] = fretWindow;
  const { width, height } = viewBox(fretWindow);
  const [leftEdge, rightEdge] = stringExtentX(fretWindow);
  const headroom = zones.length > 0 ? ZONE_LABEL_HEADROOM : 0;
  const arrowheadId = useId();

  const renderPosition = (position: FretPosition, key: string, layerColor?: string) => {
    const variant = position.variant ?? 'dot';
    const isRoot = variant === 'root';
    const isRing = variant === 'ring';
    const cx = noteX(position.fret, fretWindow);
    const cy = stringY(position.string);
    const fill = position.color ?? layerColor ?? '#64748b';

    return (
      <g key={key}>
        <circle
          data-testid={`position-${variant}`}
          cx={cx}
          cy={cy}
          r={isRoot ? ROOT_RADIUS : isRing ? RING_RADIUS : DOT_RADIUS}
          fill={isRing ? 'white' : fill}
          stroke={isRing ? fill : isRoot ? 'white' : 'none'}
          strokeWidth={isRing || isRoot ? ROOT_STROKE : 0}
        />
        {position.label && (
          <text
            x={cx}
            y={cy}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={17}
            fontWeight={700}
            fill={isRing ? fill : 'white'}
          >
            {position.label}
          </text>
        )}
      </g>
    );
  };

  return (
    <svg
      data-testid="fretboard"
      role="img"
      aria-label={label ?? `Fretboard, frets ${start} to ${end}`}
      viewBox={`0 ${0 - headroom} ${width} ${height + headroom}`}
      width="100%"
      className={className}
    >
      {zones.map(({ startFret, endFret, label }, i) => {
        const x = fretLineX(startFret - 1, fretWindow);
        const zoneWidth = fretLineX(endFret, fretWindow) - x;
        return (
          <g key={i}>
            <rect
              data-testid="fret-zone"
              x={x}
              y={stringY(1) - ZONE_OVERHANG}
              width={zoneWidth}
              height={stringY(6) - stringY(1) + 2 * ZONE_OVERHANG}
              rx={8}
              fill="#f59e0b"
              fillOpacity={0.14}
            />
            <text
              x={x + zoneWidth / 2}
              y={stringY(1) - 23}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={14}
              fontWeight={700}
              fill="#92400e"
            >
              {label}
            </text>
          </g>
        );
      })}

      {inlayFrets(fretWindow).map(({ fret, dots }) => {
        // Inlays sit centred in their fret space — the same x a fretted note dot would use.
        const cx = noteX(fret, fretWindow);
        const midY = (stringY(1) + stringY(6)) / 2;
        return dots === 1 ? (
          <circle key={fret} data-testid="inlay" cx={cx} cy={midY} r={5} fill="#0000004a" />
        ) : (
          <g key={fret} data-testid="inlay">
            <circle cx={cx} cy={stringY(2)} r={5} fill="#0000004a" />
            <circle cx={cx} cy={stringY(5)} r={5} fill="#0000004a" />
          </g>
        );
      })}

      {Array.from({ length: end - start + 1 }, (_, i) => start + i).map((fret) => (
        <line
          key={fret}
          data-testid="fret-line"
          x1={fretLineX(fret, fretWindow)}
          x2={fretLineX(fret, fretWindow)}
          y1={stringY(1)}
          y2={stringY(6)}
          stroke="#333"
          strokeWidth={fret === 0 && start === 0 ? 5 : 1}
        />
      ))}

      {start !== 0 && (
        <text
          data-testid="fret-number"
          x={fretNumberX(fretWindow)}
          y={stringY(6) + 27}
          textAnchor="start"
          fontSize={19}
          fontWeight={700}
          fill="#444"
        >
          {start + 1}fr
        </text>
      )}

      {[1, 2, 3, 4, 5, 6].map((string) => (
        <line
          key={string}
          data-testid="string-line"
          x1={leftEdge}
          x2={rightEdge}
          y1={stringY(string)}
          y2={stringY(string)}
          stroke="#666"
          strokeWidth={1}
        />
      ))}

      {showStringLabels &&
        [1, 2, 3, 4, 5, 6].map((string) => (
          <text
            key={string}
            x={stringLabelX(fretWindow)}
            y={stringY(string)}
            textAnchor="end"
            dominantBaseline="central"
            fontSize={15}
            fill="#555"
          >
            {tuning[6 - string]}
          </text>
        ))}

      {arrows.length > 0 && (
        <marker
          id={arrowheadId}
          markerUnits="userSpaceOnUse"
          markerWidth={ARROWHEAD_LENGTH}
          markerHeight={8}
          refX={ARROWHEAD_LENGTH + ARROW_TIP_INSET}
          refY={4}
          orient="auto"
        >
          <path d={`M0,0 L${ARROWHEAD_LENGTH},4 L0,8 Z`} fill={ARROW_COLOR} />
        </marker>
      )}
      {arrows.map(({ from, to }, i) => {
        const x1 = noteX(from.fret, fretWindow);
        const y1 = stringY(from.string);
        const x2 = noteX(to.fret, fretWindow);
        const y2 = stringY(to.string);
        const length = Math.hypot(x2 - x1, y2 - y1);
        // The line ends inside the arrowhead rather than running on past its tip.
        const drawn = Math.max(length - ARROW_TIP_INSET - ARROWHEAD_LENGTH / 2, 0);
        return (
          <line
            key={i}
            data-testid="fret-arrow"
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={ARROW_COLOR}
            strokeWidth={2}
            strokeDasharray={`${drawn} ${length}`}
            markerEnd={`url(#${arrowheadId})`}
          />
        );
      })}

      {positions.map((position, i) => renderPosition(position, `base-${i}`, color))}

      {overlays.map((layer, layerIndex) => (
        <g key={layerIndex} opacity={layer.opacity ?? 1}>
          {layer.positions.map((position, i) =>
            renderPosition(position, `overlay-${layerIndex}-${i}`, layer.color),
          )}
        </g>
      ))}
    </svg>
  );
}
