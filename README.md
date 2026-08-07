# vicinae-emojidb

Search [emojidb.org](https://emojidb.org/) from Vicinae, copy results to your
clipboard, and keep a separate favorites list you can search through too.

## Commands

- **Search EmojiDB**: type a query, get emoji results scraped live from
  emojidb.org. `Enter`/`⏎` copies the emoji. `Shift`+`Enter`/`⏎` 
  toggles it as a favorite.
- **Search Favorite Emojis**: browse and search the emojis you've favorited.
  `Shift`+`Enter`/`⏎` removes one from favorites.

## How the search works

emojidb.org doesn't expose a public API, so `src/lib/emojidb.ts` fetches the
rendered page at `https://emojidb.org/<query>` and scrapes it, in order
of preference:

1. The Next.js `__NEXT_DATA__` hydration payload embedded in the page, if
   present it looks for an array of emoji-like strings anywhere in it.
2. A generic DOM heuristic: group leaf elements by tag+class, take the
   largest group of "emoji-like" text.
3. A last-resort regex pull of pictographic clusters from the page text.

This is inherently a bit fragile since it depends on markup I don't control.
If results ever come back empty or wrong, that's the first place to look
inspect the page in a browser's devtools and adjust the selectors/heuristics
in `extractViaDom`/`extractFromNextData`.

## Development

This repo ships a Nix flake with a devShell (Node.js + pnpm) everything else
(TypeScript, `@vicinae/api`, `cheerio`) comes from `pnpm install`.

```bash
nix develop            # or: direnv allow, if you use direnv (.envrc is included)
pnpm install
pnpm run lint            # validates package.json against the Vicinae manifest schema
pnpm run dev              # hot-reloads against a running Vicinae instance
pnpm run build             # bundles the extension to ~/.local/share/vicinae/extensions/emojidb
```

`npm run dev` requires Vicinae itself to be running (`vicinae` or the
systemd/home-manager service).

## Installing into your NixOS / home-manager config

The flake also exposes `packages.default`, built with Vicinae's own
`mkVicinaeExtension` helper (from `vicinaehq/vicinae`'s overlay), so you can
add this extension the same way you'd add any store extension via the
`programs.vicinae.extensions` (or `services.vicinae.extensions`, if you use
the NixOS module rather than home-manager) list.

### 1. Add it as a flake input

```nix
# flake.nix
{
  inputs = {
    # ... your existing inputs ...
    vicinae.url = "github:vicinaehq/vicinae";
    emojidb-extension = {
      url = "github:noa-santo/vicinae-emojidb"; 
      inputs.nixpkgs.follows = "nixpkgs"; 
    };
  };
}
```

### 2. Reference the built package in your home-manager config

```nix
# home.nix
{ inputs, pkgs, ... }:
{
  programs.vicinae = {
    enable = true;
    systemd.enable = true;
    systemd.autoStart = true;

    extensions = [
      inputs.emojidb-extension.packages.${pkgs.stdenv.hostPlatform.system}.default
      # ... your other extensions ...
    ];
  };
}
```
