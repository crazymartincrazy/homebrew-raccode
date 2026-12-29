class Raccode < Formula
  desc "Local security checks and MCP server for Next.js, Supabase and Python"
  homepage "https://raccode.dev"
  version "0.1.1"

  on_macos do
    depends_on macos: :ventura

    on_arm do
      url "https://github.com/crazymartincrazy/raccode-cli/releases/download/v0.1.1/raccode-cli-macos-aarch64.tar.gz"
      sha256 "aeeebc2f765c7d29d3c7c50f487c3f473ad4e13f887e66fe205692c674e63533"
    end
    on_intel do
      url "https://github.com/crazymartincrazy/raccode-cli/releases/download/v0.1.1/raccode-cli-macos-x86_64.tar.gz"
      sha256 "393bbb4038ff9c7f633acb9dd08951d6ab593593b1cb4931c668981f7fcbd8b2"
    end
  end

  on_linux do
    on_arm do
      url "https://github.com/crazymartincrazy/raccode-cli/releases/download/v0.1.1/raccode-cli-linux-aarch64.tar.gz"
      sha256 "6b2a772fa50bd22076a5971d2467c9b73745a916495cdd83f385a224e367902f"
    end
    on_intel do
      url "https://github.com/crazymartincrazy/raccode-cli/releases/download/v0.1.1/raccode-cli-linux-x86_64.tar.gz"
      sha256 "944f5182e81b7d435c16c04d26a5cdeda6085b87b8cf5dd2c40ae36c80200210"
    end
  end

  def install
    bin.install "raccode-cli"
    bin.install_symlink "raccode-cli" => "raccode"
  end

  test do
    assert_match(/^raccode \d+\.\d+\.\d+/, shell_output("#{bin}/raccode --version"))
    assert_match "raccode-cli check", shell_output("#{bin}/raccode-cli --help")
  end
end
