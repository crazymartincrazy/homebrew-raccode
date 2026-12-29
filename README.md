# Raccode Homebrew tap

[Raccode](https://raccode.dev) is a local security scanner and MCP server for Next.js, Supabase and Python apps.

## Install

macOS (Apple Silicon and Intel, macOS 13 or later) and Linux (x86_64 and arm64):

```sh
brew install crazymartincrazy/raccode/raccode
raccode-cli check .
```

Homebrew installs the prebuilt binary and verifies its SHA-256 checksum. It installs two commands for the same program: `raccode` and `raccode-cli`. The second name is the one used in the [Raccode CLI documentation](https://github.com/crazymartincrazy/raccode-cli) and in MCP configurations.

## Update and remove

```sh
brew update
brew upgrade crazymartincrazy/raccode/raccode

brew uninstall raccode
brew untap crazymartincrazy/raccode
```

## Maintenance

The [Update formula workflow](https://github.com/crazymartincrazy/homebrew-raccode/actions/workflows/update-formula.yml) checks the latest stable [Raccode CLI release](https://github.com/crazymartincrazy/raccode-cli/releases) every hour. It downloads all four archives, verifies them against `SHA256SUMS.txt`, tests the Linux installation and commits the new formula with this repository's built-in `GITHUB_TOKEN`. No extra secret is needed. GitHub may delay scheduled runs, and it disables scheduled workflows in public repositories after 60 days without repository activity; re-enable the workflow on that page if this happens.

To update immediately, choose **Run workflow** on the same page, or run locally with Node.js 18 or later:

```sh
git clone https://github.com/crazymartincrazy/homebrew-raccode.git
cd homebrew-raccode
node scripts/update-formula.cjs
git diff
git commit -am "Update raccode"
git push
```

An optional `HOMEBREW_TAP_TOKEN` secret in the `raccode-cli` repository makes that repository notify this tap as soon as a release is published. Without it, the hourly check still works.
