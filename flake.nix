{
  description = "Igor's deck: personal site development environment";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
  };

  outputs =
    { nixpkgs, ... }:
    let
      systems = [
        "aarch64-darwin"
        "x86_64-darwin"
        "aarch64-linux"
        "x86_64-linux"
      ];
      forAllSystems = nixpkgs.lib.genAttrs systems;
    in
    {
      devShells = forAllSystems (
        system:
        let
          pkgs = import nixpkgs { inherit system; };
        in
        {
          default = pkgs.mkShell {
            packages = with pkgs; [
              bun
              nodejs_24
              wrangler
              git
              nixfmt
            ];

            shellHook = ''
              echo "igor.deck dev shell"
              echo "  bun install          install dependencies"
              echo "  bun run dev          local dev server"
              echo "  bun run dev:preview  dev server with hidden blog/projects shown"
              echo "  bun run build        build the static site into dist/"
              echo "  bun run deploy       build and deploy to Cloudflare"
            '';
          };
        }
      );

      formatter = forAllSystems (system: nixpkgs.legacyPackages.${system}.nixfmt);
    };
}
