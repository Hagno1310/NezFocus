import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { formatCount } from '../../format/number';
import styles from './chart.module.css';

// Plot geometry of board C-52: tick labels in a 44 column, the plot from 52, 48 free on the right
// for the last value's label.
const LABEL_W = 44;
const X0 = 52;
const RIGHT = 48;
const PAD_TOP = 9; // the top tick label sits half a line above the plot
const AXIS_H = 25; // 8 + a label line under the plot
const RADIUS = 2;

export type ChartKind = 'line' | 'column' | 'stacked';

export type TooltipRow = {
  name: string;
  value: number;
  unit: string;
  swatch?: 'solid' | 'hollow';
};

export type ChartProps = {
  kind: ChartKind;
  // One series (line, column) or [solid bottom, hollow top] (stacked), oldest first.
  series: number[][];
  ticks: number[]; // from 0, in axis units
  perTick?: number; // series units per axis unit (minutes per hour: 60)
  height: number; // of the plot, without the axis labels
  xLabels?: [number, string][];
  endLabel?: boolean;
  label: string; // `role="img"` summary
  tooltip: (i: number) => { title: string; rows: TooltipRow[] };
};

function useWidth(fallback: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

// A rectangle with its top corners rounded.
function topRounded(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, h, w / 2);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

// C-52 LineChart / ColumnChart / StackedColumnChart: one value axis from 0, no colour mixing
// (DESIGN.md › Biểu đồ). Hover is for the mouse only; keyboards read "Xem dạng bảng".
export function Chart({
  kind,
  series,
  ticks,
  perTick = 1,
  height: H,
  xLabels,
  endLabel = false,
  label,
  tooltip,
}: ChartProps) {
  const [ref, width] = useWidth(744);
  const [hover, setHover] = useState<number | null>(null);
  const count = series[0]?.length ?? 0;
  const plotW = Math.max(width - X0 - RIGHT, 1);
  const slot = plotW / Math.max(count, 1);
  const cx = (i: number) => X0 + slot * (i + 0.5);
  const top = (ticks.at(-1) ?? 1) * perTick;
  const y = (v: number) => H - (Math.min(v, top) / top) * H;
  const colW = Math.min(24, Math.max(6, slot - Math.max(2, slot * 0.35)));
  const total = (i: number) => series.reduce((n, s) => n + (s[i] ?? 0), 0);
  const svgH = PAD_TOP + H + (xLabels ? AXIS_H : 0);
  const last = count - 1;
  const fade = (i: number) =>
    hover !== null && hover !== i ? styles.faded : undefined;

  const marks = () => {
    if (kind === 'line') {
      const values = series[0] ?? [];
      const points = values.map((v, i) => `${cx(i)},${y(v)}`).join(' ');
      return (
        <>
          {hover !== null && (
            <line
              className={styles.guide}
              x1={cx(hover)}
              x2={cx(hover)}
              y1={0}
              y2={H}
            />
          )}
          <polyline className={styles.line} points={points} />
          {hover !== null && hover !== last && (
            <circle
              className={styles.dot}
              cx={cx(hover)}
              cy={y(values[hover] ?? 0)}
              r={4}
            />
          )}
          {count > 0 && (
            <circle
              className={styles.endDot}
              cx={cx(last)}
              cy={y(values[last] ?? 0)}
              r={4}
            />
          )}
        </>
      );
    }
    return series[0]!.map((_, i) => {
      const x = cx(i) - colW / 2;
      if (kind === 'column') {
        const v = series[0]![i] ?? 0;
        if (!v) return null; // C-52: a 0 day has no column, not a 0-high mark
        return (
          <path
            key={i}
            className={`${styles.solid} ${fade(i) ?? ''}`}
            d={topRounded(x, y(v), colW, H - y(v), RADIUS)}
          />
        );
      }
      const solid = series[0]![i] ?? 0;
      const hollow = series[1]?.[i] ?? 0;
      if (!solid && !hollow) return null;
      const solidTop = y(solid);
      const hollowBottom = solid ? solidTop - 2 : H; // a 2 gap of background between the parts
      const hollowTop = Math.min(y(solid + hollow), hollowBottom);
      return (
        <g key={i} className={fade(i)}>
          {solid > 0 && (
            <path
              className={styles.solid}
              d={
                hollow
                  ? `M${x},${H}V${solidTop}H${x + colW}V${H}Z`
                  : topRounded(x, solidTop, colW, H - solidTop, RADIUS)
              }
            />
          )}
          {hollow > 0 && hollowBottom - hollowTop > 0 && (
            // The 2 stroke sits inside the part, so it is as tall as its share.
            <path
              className={styles.hollow}
              d={topRounded(
                x + 1,
                hollowTop + 1,
                colW - 2,
                Math.max(hollowBottom - hollowTop - 1, 0),
                RADIUS,
              )}
            />
          )}
        </g>
      );
    });
  };

  const lastTop =
    count > 0 ? y(kind === 'line' ? (series[0]![last] ?? 0) : total(last)) : 0;
  const tip = hover === null ? null : tooltip(hover);
  const tipTop =
    PAD_TOP +
    (kind === 'line' ? y(series[0]![hover ?? 0] ?? 0) : y(total(hover ?? 0)));
  const flip = hover !== null && cx(hover) + 120 > width;

  return (
    <div ref={ref} className={styles.chart} role="img" aria-label={label}>
      <svg
        width={width}
        height={svgH}
        aria-hidden
        onMouseLeave={() => setHover(null)}
      >
        <g transform={`translate(0 ${PAD_TOP})`}>
          {ticks.map((t) => (
            <g key={t}>
              <line
                className={styles.grid}
                x1={X0}
                x2={X0 + plotW}
                y1={y(t * perTick)}
                y2={y(t * perTick)}
              />
              <text
                className={styles.tick}
                x={LABEL_W}
                y={y(t * perTick)}
                dy="0.35em"
                textAnchor="end"
              >
                {formatCount(t)}
              </text>
            </g>
          ))}
          {marks()}
          {endLabel && count > 0 && (
            <text
              className={styles.endLabel}
              x={cx(last) + (kind === 'line' ? 10 : colW / 2 + 4)}
              y={lastTop}
              dy="0.35em"
            >
              {formatCount(
                kind === 'line' ? (series[0]![last] ?? 0) : total(last),
              )}
            </text>
          )}
          {xLabels?.map(([i, text]) => (
            <text
              key={i}
              className={styles.tick}
              x={cx(i)}
              y={H + 8}
              dy="0.9em"
              textAnchor="middle"
            >
              {text}
            </text>
          ))}
          {Array.from({ length: count }, (_, i) => (
            <rect
              key={i}
              className={styles.hit}
              x={X0 + slot * i}
              y={0}
              width={slot}
              height={H}
              onMouseEnter={() => setHover(i)}
            />
          ))}
        </g>
      </svg>
      {tip && hover !== null && (
        <ChartTooltip
          {...tip}
          style={{
            left: cx(hover) + (flip ? -12 : 0),
            top: tipTop - 8,
            transform: flip
              ? 'translate(-100%, -100%)'
              : 'translate(-50%, -100%)',
          }}
        />
      )}
    </div>
  );
}

// C-52 ChartTooltip: the day, one row per series, "Tổng" under a stack.
export function ChartTooltip({
  title,
  rows,
  style,
}: {
  title: string;
  rows: TooltipRow[];
  style?: CSSProperties;
}) {
  const sum = rows.reduce((n, r) => n + r.value, 0);
  const all =
    rows.length > 1
      ? [...rows, { name: 'Tổng', value: sum, unit: rows[0]!.unit }]
      : rows;
  return (
    <div className={styles.tooltip} style={style} aria-hidden>
      <p className={styles.tipTitle}>{title}</p>
      {all.map((r) => (
        <p key={r.name} className={styles.tipRow}>
          {'swatch' in r && r.swatch ? (
            <span
              className={
                r.swatch === 'solid' ? styles.swatchSolid : styles.swatchHollow
              }
            />
          ) : (
            <span className={styles.swatchNone} />
          )}
          <span className={styles.tipName}>{r.name}</span>
          <span className={styles.tipValue}>{formatCount(r.value)}</span>
          <span className={styles.tipUnit}>{r.unit}</span>
        </p>
      ))}
    </div>
  );
}
