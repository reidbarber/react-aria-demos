type Point = [number, number];

/** A smooth closed shape through every point (a Catmull-Rom spline). */
function smooth(points: Point[]) {
  let at = (i: number) => points[(i + points.length) % points.length];
  let curves = points.map((_, i) => {
    let [before, from, to, after] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    let near = (axis: 0 | 1) => (from[axis] + (to[axis] - before[axis]) / 6).toFixed(3);
    let far = (axis: 0 | 1) => (to[axis] - (after[axis] - from[axis]) / 6).toFixed(3);
    return `C${near(0)} ${near(1)} ${far(0)} ${far(1)} ${to[0]} ${to[1]}`;
  });
  return `M${points[0].join(' ')}${curves.join('')}Z`;
}

/** The seas on the side we see, traced roughly. The moon's middle is at 0 0, and its radius is 1. */
const SEAS = (
  [
    // Rains, Storms, Islands, Clouds and Moisture, on the left.
    [[-0.1, -0.76], [0.02, -0.62], [-0.02, -0.44], [-0.13, -0.31], [-0.1, -0.16], [-0.17, -0.02], [-0.06, 0.1], [-0.1, 0.27], [-0.16, 0.42], [-0.3, 0.5], [-0.4, 0.4], [-0.5, 0.34], [-0.52, 0.48], [-0.64, 0.5], [-0.7, 0.38], [-0.66, 0.24], [-0.78, 0.14], [-0.88, -0.04], [-0.88, -0.24], [-0.78, -0.34], [-0.76, -0.5], [-0.62, -0.58], [-0.52, -0.56], [-0.46, -0.7], [-0.28, -0.79]],
    // Serenity, Tranquility, Fertility and Nectar, on the right.
    [[0.16, -0.62], [0.33, -0.63], [0.43, -0.5], [0.42, -0.36], [0.56, -0.34], [0.68, -0.2], [0.68, -0.06], [0.8, 0], [0.84, 0.14], [0.76, 0.3], [0.66, 0.26], [0.63, 0.1], [0.54, 0.1], [0.6, 0.24], [0.53, 0.35], [0.42, 0.3], [0.42, 0.14], [0.3, 0.04], [0.22, -0.1], [0.24, -0.26], [0.1, -0.36], [0.07, -0.5]],
    // Crises, by itself.
    [[0.76, -0.4], [0.84, -0.38], [0.89, -0.27], [0.85, -0.18], [0.77, -0.19], [0.72, -0.29]],
    // Cold, along the top.
    [[-0.38, -0.88], [-0.1, -0.87], [0.12, -0.83], [0.28, -0.76], [0.1, -0.77], [-0.14, -0.82]]
  ] as Point[][]
)
  .map(smooth)
  .join('');
/** Where they're darkest. */
const DEPTHS = (
  [
    [[-0.24, -0.68], [-0.1, -0.6], [-0.12, -0.45], [-0.26, -0.38], [-0.4, -0.46], [-0.4, -0.6]],
    [[-0.76, -0.2], [-0.64, -0.16], [-0.6, 0], [-0.68, 0.1], [-0.78, 0.02]],
    [[0.38, -0.24], [0.5, -0.26], [0.61, -0.14], [0.55, 0], [0.42, 0], [0.33, -0.1]],
    [[-0.3, 0.24], [-0.2, 0.28], [-0.22, 0.4], [-0.32, 0.38]]
  ] as Point[][]
)
  .map(smooth)
  .join('');

/** Splashes of pale dust around the youngest craters in the seas: [x, y, size, rays]. */
const RAYS = [[-0.34, -0.17, 0.17, 13], [-0.62, -0.14, 0.11, 11], [-0.67, -0.4, 0.09, 9]]
  .map(([x, y, size, count]) => {
    let points = Array.from({length: count * 2}, (_, i) => {
      let angle = (i / count) * Math.PI + 0.35;
      // Long and short ones take turns, more or less.
      let reach = i % 2 ? size * 0.45 : size * (0.62 + 0.38 * Math.sin(i * 2.4));
      return `${(x + reach * Math.cos(angle)).toFixed(3)} ${(y + reach * Math.sin(angle)).toFixed(3)}`;
    });
    return `M${points.join('L')}Z`;
  })
  .join('');

/** [x, y, radius]. The well-known ones first, then some more for the rough ground at the bottom. */
const CRATERS = [
  [-0.14, 0.66, 0.062], [-0.34, -0.17, 0.056], [-0.62, -0.14, 0.032], [-0.67, -0.4, 0.028], [-0.1, -0.79, 0.04],
  [-0.12, 0.85, 0.085], [0.02, 0.16, 0.052], [0.01, 0.27, 0.04], [0.35, 0.44, 0.05], [0.34, 0.3, 0.034], [0.17, 0.52, 0.06], [0.06, 0.4, 0.042], [0.33, 0.64, 0.066], [0.12, 0.74, 0.05], [0.53, 0.52, 0.058], [0.52, 0.72, 0.045], [0.72, 0.48, 0.05], [0.9, 0.12, 0.05], [0.28, 0.83, 0.04],
  [-0.36, 0.68, 0.055], [-0.32, 0.86, 0.034], [-0.5, 0.64, 0.045], [-0.64, 0.62, 0.036], [-0.82, 0.32, 0.045], [-0.02, 0.56, 0.03], [0.24, 0.16, 0.026], [0.14, 0.05, 0.03], [0.44, -0.74, 0.045], [0.6, -0.58, 0.04], [0.61, -0.44, 0.026], [0.3, -0.87, 0.03], [-0.22, -0.55, 0.018], [0.52, 0.02, 0.016], [-0.46, 0.12, 0.022], [-0.3, 0.02, 0.016], [0.68, 0.64, 0.024], [0.42, 0.56, 0.02], [0.03, 0.66, 0.02], [-0.24, 0.57, 0.022]
];

const DAY = {sea: '#dccdb0', depth: '#cfbe9e', ray: '#fff6e5', rim: '#fffdf7', wall: '#bba885', floor: '#e8dabd'};
const NIGHT: typeof DAY = {sea: '#273060', depth: '#232b59', ray: '#2f3870', rim: '#323c74', wall: '#222a57', floor: '#2a3366'};

/**
 * Everything on the moon's face, over a circle with a radius of 1. The light comes from the side, by
 * as much as --sun: 1 is from the right, -1 from the left and 0 from straight ahead, without shadows.
 */
export function MoonSurface({isLit}: {isLit: boolean}) {
  let colors = isLit ? DAY : NIGHT;
  return (
    <>
      <path d={SEAS} fill={colors.sea} />
      <path d={DEPTHS} fill={colors.depth} />
      <path d={RAYS} fill={colors.ray} opacity="0.5" />
      {CRATERS.map(([x, y, r], i) => {
        // They look narrower toward the edge, where the ground turns away.
        let [rx, ry] = [r * Math.sqrt(1 - x * x), r * Math.sqrt(1 - y * y)];
        let shift = (by: number) => ({transform: `translateX(calc(var(--sun) * ${(rx * by).toFixed(4)}px))`});
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            {/* The far side of its rim catches the light, and the near wall is in its own shadow. */}
            <ellipse rx={rx * 1.12} ry={ry * 1.12} fill={colors.rim} style={shift(-0.12)} />
            <ellipse rx={rx} ry={ry} fill={colors.wall} />
            <ellipse rx={rx * 0.8} ry={ry * 0.84} fill={colors.floor} style={shift(-0.2)} />
          </g>
        );
      })}
    </>
  );
}
