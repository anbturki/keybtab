# Keybtab (الكيبتاب)

Open source touch typing lessons for the Arabic keyboard. They run in the browser: 140 lessons from the home row to full sentences, two drawn hands that show the finger for every letter, balloon games and speed tests. Menus are in Arabic or English.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/anbturki/keybtab/main/site/components/home/screens/lesson-dark.webp">
  <img alt="A lesson: a line of Arabic letters, and under it a keyboard with two hands. The next key and its finger are lit." src="https://raw.githubusercontent.com/anbturki/keybtab/main/site/components/home/screens/lesson-light.webp">
</picture>

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npx @aliturki/keybtab          # open the course on your computer
npx @aliturki/keybtab setup    # make your own copy: name, colours, lessons, goals, hosting
```

Progress stays in your browser. There are no accounts, and visit counting is off unless you turn it on.

Read more at [keybtab.aliturki.com](https://keybtab.aliturki.com): [every setting](https://keybtab.aliturki.com/docs/configuration), [hosting](https://keybtab.aliturki.com/docs/hosting) and [limits](https://keybtab.aliturki.com/docs#what-it-leaves-out). A copy with the default settings runs at [typing.aliturki.com](https://typing.aliturki.com).

## Develop

You need [Bun](https://bun.sh) 1.4 or newer.

```bash
bun install
bun run dev      # http://localhost:3570
```

[Development](https://keybtab.aliturki.com/docs/development) shows where things are. See [CONTRIBUTING.md](CONTRIBUTING.md) before you send a change.

## Licence

[Apache-2.0](LICENSE). [NOTICE](NOTICE) names the fonts and libraries inside. The optional video tools in `src/video` use [Remotion](https://www.remotion.dev/license), which has its own licence: some companies need a paid one.
