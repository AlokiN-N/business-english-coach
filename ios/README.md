# Emma English Coach — iOS shell

This is the native iPhone entry point for the same Emma coach used on the website. It hosts the HTTPS app in `WKWebView`, so both platforms share the existing Emma portrait, photo-based mouth animation, lessons, progress, and settings instead of maintaining two drifting copies of her face.

## Generate and open the Xcode project

On a Mac with Xcode 15 or newer:

```sh
brew install xcodegen
cd ios
xcodegen generate
open EmmaCoach.xcodeproj
```

Select the `EmmaCoach` target, set your Apple Development Team in Signing & Capabilities, then run on an iPhone. The first launch needs internet access to load the hosted coach. iOS will ask for microphone permission when the learner starts speaking.

## Identity and animation constraints

- Emma's appearance must continue to come from `public/avatar/emma.jpg` plus the matching real-photo assets in the web app. Don't replace her face with a newly generated portrait; that can change identity between frames.
- This wrapper does not contain Loora's proprietary real-time diffusion model. It reuses the currently deployed photo-based WebGL avatar and is a native iOS host, not a native diffusion renderer.
- The current environment is Linux and has no Xcode toolchain, so this target must be compiled and permission-tested on macOS/iPhone before distribution. The PWA remains the tested production client until that validation is complete.
