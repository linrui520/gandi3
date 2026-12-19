#!/bin/zsh
set -eu
cd "${0:A:h}"
# Build with standard tools. On this macOS 27 installation, Apple's linker can
# produce proc-macro dylibs with an unaligned LINKEDIT. Use rust-lld with the
# installed macOS 26 SDK when both are available.
sdk=/Library/Developer/CommandLineTools/SDKs/MacOSX26.5.sdk
lld="$(rustc --print sysroot)/lib/rustlib/$(rustc -vV | awk '/host:/ {print $2}')/bin/gcc-ld/ld64.lld"
if [[ -d "$sdk" && -x "$lld" && "$(sw_vers -productVersion | cut -d. -f1)" == 27 ]]; then
    export SDKROOT="$sdk"
    export RUSTFLAGS="-C link-arg=-fuse-ld=$lld -C link-arg=-isysroot -C link-arg=$SDKROOT"
fi
export GANDI_NO_SOURCEMAPS=1
pnpm install --frozen-lockfile --ignore-scripts
pnpm --filter @gandi3/desktop icons:generate
pnpm build:desktop
app="packages/desktop/src-tauri/target/release/bundle/macos/Gandi 3 Motion.app"
codesign --force --sign - "$app"
codesign --verify --strict --deep "$app"
printf '已生成 %s\n' "$PWD/$app"
