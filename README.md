# React Aria Demos

Interfaces built with [React Aria](https://react-aria.adobe.com/) hooks. Browse all demos at [reidbarber.github.io/react-aria-demos](https://reidbarber.github.io/react-aria-demos/).

## Demos

### Library of Interactions

[![The Library of Interactions bookshelf with four illustrated book covers and a React Aria plaque](library/public/og.png)](https://reidbarber.github.io/react-aria-demos/library/)

[Open the demo](https://reidbarber.github.io/react-aria-demos/library/) · [Browse the source](library/src)

### Museum of Interactions

[![The Museum of Interactions gallery with eight objects on white plinths and a light switch by the door](museum/public/og.png)](https://reidbarber.github.io/react-aria-demos/museum/)

An exhibition hall of UI components made from the physical objects they were named after: toasts that pop out of a toaster, radio buttons on a 1950s car radio, an accordion whose folds open with a chord, breadcrumbs that a bird eats, tabs on the folders in a file drawer, a tree that grows when you expand it, a menu that brings you lunch, a meter that runs out of time, and, if you can spot it, a switch that works the gallery lights.

[Open the demo](https://reidbarber.github.io/react-aria-demos/museum/) · [Browse the source](museum/src)

## Run locally

Use Node.js 22.12 or newer with npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:5180](http://localhost:5180) to browse both demos from the index, or run a single demo on its own with `npm run dev:library` ([localhost:5181](http://localhost:5181)) or `npm run dev:museum` ([localhost:5183](http://localhost:5183)).

## Contribute

Each demo is an npm workspace in its own folder.

```sh
npm run lint
npm run build
npm test
```

The build type-checks each demo and writes static files to its `dist` folder. Run `npm run build:site` and `npm run preview` to inspect the assembled site locally. The Playwright tests use an installed copy of Google Chrome and start their own server, so stop `npm run dev` first.

## License

The project is available under the [MIT License](LICENSE). The letter handles and sculpture geometry were generated from Roboto Flex and Archivo Black, which are under the SIL Open Font License. The Museum car radio uses public-domain and CC0 audio excerpts from Wikimedia Commons: *Blues for Mundy* and *Uno Mas* by the U.S. Air Force Band Airmen of Note (public domain, U.S. federal work), *Strauss Waltz Medley* by the U.S. Air Force Strings (public domain, U.S. federal work), *Secret Agent Rock* by John Bartmann (CC0 1.0), and *X-15 Aloft* (1959, Universal Newsreel, public domain).
