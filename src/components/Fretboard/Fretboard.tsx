import {
  fretLineX,
  inlayFrets,
  noteX,
  stringExtentX,
  stringY,
  viewBox,
  wedgePath,
} from './geometry';
import { DEFAULT_TUNING, type FretboardProps, type FretPosition } from './types';

/**
 * The shared SVG fretboard primitive — reused identically for chord-strip mini grips
 * and the large pentatonic board (only `fretWindow`, size, and `positions` differ).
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
  showStringLabels = true,
  className,
}: FretboardProps) {
  const [start, end] = fretWindow;
  const { width, height } = viewBox(fretWindow);
  const [leftEdge, rightEdge] = stringExtentX(fretWindow);

  const renderPosition = (position: FretPosition, key: string, layerColor?: string) => {
    const isRoot = position.variant === 'root';
    const cx = noteX(position.fret, fretWindow);
    const cy = stringY(position.string);
    const fill = position.color ?? layerColor ?? '#64748b';

    // Chord-tone highlight (Phase 5): a pie of colours in the scale, hollow rings outside it.
    const HIGHLIGHT_R = 10;
    if (position.wedges && position.wedges.length > 0) {
      const colors = position.wedges;
      return (
        <g key={key} data-testid="position-chord-tone">
          {colors.length === 1 ? (
            <circle cx={cx} cy={cy} r={HIGHLIGHT_R} fill={colors[0]} />
          ) : (
            colors.map((c, i) => (
              <path key={i} d={wedgePath(cx, cy, HIGHLIGHT_R, i, colors.length)} fill={c} />
            ))
          )}
        </g>
      );
    }
    if (position.rings && position.rings.length > 0) {
      return (
        <g key={key} data-testid="position-chord-tone-outline">
          {position.rings.map((c, i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={HIGHLIGHT_R - i * 3}
              fill="none"
              stroke={c}
              strokeWidth={2}
            />
          ))}
        </g>
      );
    }

    return (
      <g key={key}>
        <circle
          data-testid={isRoot ? 'position-root' : 'position-dot'}
          cx={cx}
          cy={cy}
          r={isRoot ? 11 : 9}
          fill={fill}
          stroke={isRoot ? 'white' : 'none'}
          strokeWidth={isRoot ? 2 : 0}
        />
        {position.label && (
          <text
            x={cx}
            y={cy}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={11}
            fontWeight={700}
            fill="white"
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
      aria-label={`Fretboard, frets ${start} to ${end}`}
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      className={className}
    >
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
          x={leftEdge}
          y={stringY(6) + 17}
          textAnchor="start"
          fontSize={13}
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
            x={leftEdge - 10}
            y={stringY(string)}
            textAnchor="end"
            dominantBaseline="central"
            fontSize={11}
            fill="#555"
          >
            {tuning[6 - string]}
          </text>
        ))}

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
