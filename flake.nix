{
  description = "vicinae-emojidb; a Vicinae extension for searching emojidb.org";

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
            pname = "vicinae-emojidb";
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
            ];

            shellHook = ''
              echo "emojidb dev shell: run 'npm install' once, then 'npm run dev' to develop against a running Vicinae instance."
            '';
          };
        });
    };
}
