import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Width of an element. The first value is immediate; later ones wait for a
 * resize to settle, so a moving sidebar never redraws a chart on every frame.
 */
export const useWidth = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    setWidth(Math.floor(ref.current?.clientWidth || 0));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setWidth(Math.floor(el.clientWidth)), 90);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return { ref, width };
};

/** Round axis values that cover the range, such as 0, 20K, 40K. */
export const niceTicks = (min: number, max: number, count = 4) => {
  const span = max - min || Math.abs(max) || 1;
  const rough = span / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough) || power * 10;
  const ticks: number[] = [];
  const end = Math.ceil(max / step - 1e-9) * step;
  for (let t = Math.floor(min / step + 1e-9) * step; t <= end + step / 1000; t += step) ticks.push(Number(t.toFixed(6)));
  return ticks.length > 1 ? ticks : [ticks[0], ticks[0] + step];
};

export const AXIS_WIDTH = 52;
export const LABEL_HEIGHT = 26;

export const GridLines: React.FC<{ ticks: number[]; y: (v: number) => number; width: number; format: (n: number) => string }> = ({
  ticks, y, width, format
}) => (
  <g>
    {ticks.map((t) => (
      <g key={t}>
        <line x1={AXIS_WIDTH} x2={width} y1={Math.round(y(t)) + 0.5} y2={Math.round(y(t)) + 0.5} stroke="rgba(255,255,255,0.06)" />
        <text x={AXIS_WIDTH - 10} y={y(t) + 4} textAnchor="end" fontSize="11.5" fill="#7F8695" className="app-num">{format(t)}</text>
      </g>
    ))}
  </g>
);

interface HoverLayerProps {
  count: number;
  width: number;
  height: number;
  /** Horizontal position of a data point. */
  x: (index: number) => number;
  /** Marks drawn at the point, such as a crosshair. */
  mark?: (index: number) => React.ReactNode;
  tooltip: (index: number) => React.ReactNode;
  label: string;
}

/**
 * Pointer and keyboard reading of a chart. The hovered index lives here, so
 * moving the pointer redraws only this layer and never the chart itself.
 */
export const HoverLayer: React.FC<HoverLayerProps> = ({ count, width, height, x, mark, tooltip, label }) => {
  const [index, setIndex] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);

  // After the data gets shorter an old index may point at nothing.
  const at = index !== null && index < count ? index : null;

  const nearest = (clientX: number) => {
    const px = clientX - box.current!.getBoundingClientRect().left;
    let low = 0;
    let high = count - 1;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (x(mid) < px) low = mid;
      else high = mid;
    }
    return Math.abs(x(low) - px) <= Math.abs(x(high) - px) ? low : high;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (move) {
      e.preventDefault();
      setIndex(Math.max(0, Math.min(count - 1, (at ?? count - 1) + (at === null ? 0 : move))));
    } else if (e.key === 'Escape') setIndex(null);
  };

  const left = at === null ? 0 : x(at);
  return (
    <div
      ref={box}
      tabIndex={0}
      role="group"
      aria-label={`${label}. Use the left and right arrow keys to read values.`}
      className="absolute inset-0 rounded-lg"
      style={{ touchAction: 'pan-y' }}
      onPointerMove={(e) => {
        const next = nearest(e.clientX);
        if (next !== at) setIndex(next);
      }}
      onPointerDown={(e) => setIndex(nearest(e.clientX))}
      onPointerLeave={() => setIndex(null)}
      onBlur={() => setIndex(null)}
      onKeyDown={onKeyDown}
    >
      {at !== null && (
        <>
          {mark && (
            <svg width={width} height={height} className="pointer-events-none absolute inset-0" aria-hidden="true">{mark(at)}</svg>
          )}
          <div
            aria-live="polite"
            className="app-popover pointer-events-none absolute top-0 z-10 w-max max-w-[220px] px-3 py-2.5 text-[12.5px]"
            style={{ transform: `translateX(${left > width / 2 ? `calc(${left - 12}px - 100%)` : `${left + 12}px`})` }}
          >
            {tooltip(at)}
          </div>
        </>
      )}
    </div>
  );
};

export const TooltipRow: React.FC<{ color?: string; label: string; value: string }> = ({ color, label, value }) => (
  <div className="flex items-center gap-2 leading-6">
    {color && <span className="h-2 w-2 rounded-full" style={{ background: color }} />}
    <span className="text-mid">{label}</span>
    <span className="app-num ml-auto pl-4 font-medium text-hi">{value}</span>
  </div>
);
