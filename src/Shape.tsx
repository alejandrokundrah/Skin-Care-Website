import { useId } from 'react';

type Point = [number, number];

/** SVG path for a polygon with every corner rounded, both outer corners and inner notches. */
export function roundedPath(points: Point[], radius: number): string {
  return points.map((p, i) => {
    const prev = points[(i + points.length - 1) % points.length]!;
    const next = points[(i + 1) % points.length]!;
    const toward = (q: Point) => {
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const d = Math.min(radius, len / 2);
      return `${p[0] + ((q[0] - p[0]) / len) * d} ${p[1] + ((q[1] - p[1]) / len) * d}`;
    };
    return `${i === 0 ? 'M' : 'L'}${toward(prev)} Q${p[0]} ${p[1]} ${toward(next)}`;
  }).join(' ') + 'Z';
}

type Props = { w: number; h: number; points: Point[]; radius?: number; fill?: string; image?: string; alt?: string; className?: string };

/** A notched block from the design: a flat colour, or a photo clipped to the outline. */
export function Shape({ w, h, points, radius = 28, fill, image, alt, className = '' }: Props) {
  const id = useId();
  const d = roundedPath(points, radius);
  return (
    <svg className={`shape ${className}`} viewBox={`0 0 ${w} ${h}`} role={alt ? 'img' : undefined} aria-label={alt} aria-hidden={alt ? undefined : true}>
      {image ? (
        <>
          <clipPath id={id}><path d={d} /></clipPath>
          <image href={image} width={w} height={h} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} />
        </>
      ) : (
        <path d={d} fill={fill} />
      )}
    </svg>
  );
}
