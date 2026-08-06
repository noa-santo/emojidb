{
  description = "emojidb; a Vicinae extension for searching emojidb.org";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    vicinae.url = "github:vicinaehq/vicinae";
  };

  outputs = { self, nixpkgs, vicinae }:
    let
      forAllSystems = nixpkgs.lib.genAttrs [ "x86_64-linux" "aarch64-linux" ];
    in
    {
      packages = forAllSystems (system:
        let
          pkgs = import nixpkgs {
            inherit system;
            overlays = [ vicinae.overlays.default ];
          };
        in
        {
          default = pkgs.mkVicinaeExtension {
            pname = "emojidb";
            version = "1.0.0";
            src = ./.;
          };
        });

      devShells = forAllSystems (system:
        let
          pkgs = import nixpkgs { inherit system; };
        in
        {
          default = pkgs.mkShell {
            packages = with pkgs; [
              nodejs_22
              pnpm
            ];

            shellHook = ''
              echo "emojidb dev shell: run 'pnpm install' once, then 'pnpm run dev' to develop against a running Vicinae instance."
            '';
          };
        });
    };
}
