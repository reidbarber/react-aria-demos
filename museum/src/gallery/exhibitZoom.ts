const DURATION = 760;

/** Move the live exhibit from its gallery position while the room recedes more slowly. */
export function createZoomAnimations(gallery: HTMLElement, open: HTMLElement, exhibitLink: Element, isClosing: boolean) {
  let timing = {duration: DURATION, easing: 'cubic-bezier(0.45, 0, 0.15, 1)', fill: 'both'} as const;
  let farScene = exhibitLink.querySelector('.exhibit-scene');
  let nearScene = open.querySelector<HTMLElement>('.exhibit-scene');
  let far = farScene?.getBoundingClientRect();
  let near = nearScene?.getBoundingClientRect();
  let stage = open.querySelector<HTMLElement>('.exhibit-stage');

  // Element.animate() starts at frame zero, which would hide the open exhibit
  // on Back. Seek each idle animation to its starting frame before playback.
  function prepare(element: Element, frames: Keyframe[]) {
    let animation = new Animation(new KeyframeEffect(element, frames, timing), document.timeline);
    animation.currentTime = isClosing ? DURATION : 0;
    return animation;
  }

  let animations = [
    prepare(gallery, [
      {scale: '1', translate: '0% 0%', filter: 'blur(0px)'},
      {scale: 'var(--room-scale)', translate: 'var(--room-shift)', filter: 'var(--room-focus)'}
    ]),
    prepare(open.querySelector<HTMLElement>('.back-link')!, [
      {opacity: 0}, {opacity: 0, offset: 0.65}, {opacity: 1}
    ])
  ];
  if (farScene && nearScene && far && near && stage) {
    let scale = far.width / near.width;
    let origin = stage.getBoundingClientRect();
    let x = far.left - origin.left - (near.left - origin.left) * scale;
    let y = far.top - origin.top - (near.top - origin.top) * scale;
    stage.style.transformOrigin = '0 0';
    animations.push(prepare(stage, [
      {transform: `translate(${x}px, ${y}px) scale(${scale})`},
      {transform: 'translate(0, 0) scale(1)'}
    ]));

    // Stands to the side are seen at an angle, and turn to face you on the way in. You also stop looking down on them.
    let farStyle = getComputedStyle(farScene);
    nearScene.style.setProperty('--facing', farStyle.getPropertyValue('--facing') || '1');
    for (let name of ['--slant', '--climb']) nearScene.style.setProperty(name, farStyle.getPropertyValue(name));
    animations.push(prepare(nearScene, [
      {'--turn': farStyle.getPropertyValue('--turn'), '--depth': farStyle.getPropertyValue('--depth')},
      {'--turn': 0, '--depth': 44}
    ]));

    // You walk up closer to the small ones, but their placards end up the same size as the rest.
    animations.push(prepare(nearScene, [{'--label-scale': 'var(--closeness)'}, {'--label-scale': 1}]));

    // With the gallery lights off, an exhibit's own light comes up as you reach it.
    let [farLight, nearLight] = [farStyle.filter, getComputedStyle(nearScene).filter];
    if (farLight !== nearLight) animations.push(prepare(nearScene, [{filter: farLight}, {filter: nearLight}]));

    // The close-up pedestal continues below the screen.
    let plinth = nearScene.querySelector('.scene-plinth');
    if (plinth) animations.push(prepare(plinth, [{height: 'var(--plinth-height)'}, {height: getComputedStyle(plinth).height}]));
  }

  return animations;
}
