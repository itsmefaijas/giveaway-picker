# Giveaway Picker

Pick giveaway winners fairly, and let your followers check the draw. Paste comments or usernames, remove duplicates and excluded accounts, then draw winners and alternates with a draw code. The same code and the same list always give the same result.

**Live demo:** https://itsmefaijas.github.io/giveaway-picker/

## Features

- Paste one entry per line (copied comments work: the first word is the entrant)
- One entry per person, case-insensitive, `@` optional
- Exclude your own or staff accounts
- Minimum number of @tags per entry (for "tag two friends" rules)
- Winners plus alternates in one draw
- **Must include a word** rule (for example "done")
- **Extra chances**: one extra chance per tagged friend, up to 5, and winners are still different people
- **List fingerprint**: a short code for the cleaned list, so followers can check they used the same list
- **Winner picture** (1080 × 1080 PNG) to post, and a **history** of past draws on this device
- Repeatable draw: a random code from `crypto.getRandomValues`, a seeded generator (xmur3 + sfc32), unbiased Fisher–Yates shuffle
- Import a CSV, copy the result to share
- Works offline; nothing is uploaded

## Check a draw in code

```js
const P = require('./picker.js');
const list = P.clean(P.parseEntries(text), { exclude: ['@myshop'] }).entries;
P.draw(list, 1, 1, 'draw-code');   // { winners: [...], alternates: [...] }
```

## Run locally

Open `index.html`. Tests: `node --test` (Node 18+).

## Note

Follow each platform's promotion rules and your local laws on giveaways.

## License

MIT © Faijas · AutoTechServe
