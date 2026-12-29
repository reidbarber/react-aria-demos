const DURATION = 1250;
const COVER_HOLD = 150;

/**
 * Moves in on a book until its cover fills the window, while the cover swings open on the page
 * inside. The shelf and the open book are scaled about the same point, so they stay lined up.
 *
 * Returns paused animations parked at their starting pose so the caller can let React layout and
 * GPU layer promotion settle for a frame before starting playback. Playing backward puts the book back.
 */
export function createZoomAnimations(shelf: HTMLElement, open: HTMLElement, book: Element, isClosing: boolean) {
  // On close the book is already upright. On open it can straighten while the zoom starts,
  // as long as it's upright by the time the cover swings open.
  let uprightTime = isClosing
    ? 0
    : Math.max(
        0,
        ...(book.querySelector('.book-body')?.getAnimations() ?? []).map(
          a => Number(a.effect!.getComputedTiming().endTime) - Number(a.currentTime ?? 0)
        )
      );
  let delay = Math.max(0, uprightTime - COVER_HOLD);

  let {left, top, width, height} = book.getBoundingClientRect();
  let [w, h] = [open.clientWidth, open.clientHeight];
  let zoom = Math.max(w / width, h / height);
  let fixed = (from: number, to: number) => (from * zoom - to) / (zoom - 1);
  let origin = `${fixed(left + width / 2, w / 2)}px ${fixed(top + height / 2, h / 2)}px`;
  shelf.style.transformOrigin = open.style.transformOrigin = origin;

  // The open book at full size. It's the shape of its cover, so it sticks out of the window one way.
  for (let [name, size] of [
    ['left', (w - width * zoom) / 2],
    ['top', (h - height * zoom) / 2],
    ['width', width * zoom],
    ['height', height * zoom]
  ] as const) {
    open.style.setProperty(`--${name}`, `${size}px`);
  }

  let hinge = `perspective(${width * zoom * 2.4}px)`;
  let options = {delay, duration: DURATION, easing: 'cubic-bezier(0.6, 0, 0.15, 1)', fill: 'both'} as const;
  let animations = [
    shelf.animate({transform: ['translateZ(0) scale(1)', `translateZ(0) scale(${zoom})`]}, options),
    open.animate({transform: [`translateZ(0) scale(${1 / zoom})`, 'translateZ(0) scale(1)']}, options),
    open.querySelector('.open-cover')!.animate(
      [
        {transform: `${hinge} rotateY(0deg)`},
        {transform: `${hinge} rotateY(0deg)`, offset: COVER_HOLD / DURATION, easing: 'cubic-bezier(0.5, 0, 0.3, 1)'},
        {transform: `${hinge} rotateY(-170deg)`}
      ],
      {delay, duration: DURATION, fill: 'both'}
    )
  ];

  if (uprightTime > 0) {
    let ready = uprightTime / (delay + DURATION);
    // Out of sight until the book on the shelf is standing where this one will take over.
    animations.push(open.animate({opacity: [0, 0, 1, 1], offset: [0, ready, ready, 1]}, {duration: delay + DURATION, fill: 'both'}));
  }

  let end = delay + DURATION;
  for (let animation of animations) {
    animation.pause();
    animation.currentTime = isClosing ? end : 0;
  }
  return animations;
}
