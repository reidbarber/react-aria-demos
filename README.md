# React Aria Demos

Interfaces built with [React Aria](https://react-aria.adobe.com/) hooks.

## Demos

### Library of Interactions

[![The Library of Interactions bookshelf with four illustrated book covers and a React Aria plaque](library/public/og.png)](https://reidbarber.github.io/react-aria-demos/)

[Open the demo](https://reidbarber.github.io/react-aria-demos/) · [Browse the source](library/src)

## Run locally

Use Node.js 22.12 or newer with npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:5181](http://localhost:5181) to see the Library of Interactions.

## Contribute

Each demo is an npm workspace in its own folder.

```sh
npm run lint
npm run build
npm test
```

The build type-checks each demo and writes static files to its `dist` folder. Run `npm run preview` to inspect the build. The Playwright tests use an installed copy of Google Chrome and start their own server, so stop `npm run dev` first.

## License

The project is available under the [MIT License](LICENSE). The letter handles and sculpture geometry were generated from Roboto Flex and Archivo Black, which are under the SIL Open Font License.
