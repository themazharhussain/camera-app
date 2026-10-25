# Camera App

A React Native camera app built with Expo SDK 58. It takes photos with the front or back camera, with flash modes and zoom, previews each shot before you save it to the gallery, and opens photos from the device album.

## Screenshots

<p align="center">
  <img src="docs/screenshots/camera.png" width="240" alt="Camera with flash on and 5.5x zoom" />
  <img src="docs/screenshots/preview.png" width="240" alt="Photo preview with Retake and Save" />
  <img src="docs/screenshots/permission.png" width="240" alt="Camera permission screen" />
</p>
<p align="center"><sub>Camera (flash on, 5.5× zoom) · Preview · Permission screen, captured on an Android phone</sub></p>

## Features

- **Front and back camera** with a one-tap switch. The front camera is mirrored like a selfie camera.
- **Flash modes:** Off, On and Auto.
- **Zoom** from 1× to 10× with a slider and live readout. Tap **1×** to reset.
- **Shutter** with a capturing state, so a double tap can't take two photos.
- **Preview** each photo, then **Retake** or **Save** it to the gallery. A thumbnail of the last saved photo appears on the album button.
- **Album:** opens the system photo picker to view any photo from the device.
- **Permissions:** a clear screen explains why camera access is needed, with **Allow** or **Open Settings** if access was denied. Photo-library access is requested only when you save.
- Safe-area aware layout, and accessible labels on every control.

## Tech stack

Expo SDK 58 · React Native 0.88 · React 19 · TypeScript · expo-camera (`CameraView`) · expo-media-library · expo-image-picker · @react-native-community/slider

## Run locally

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go**. Camera, flash, zoom, preview and album all work in Expo Go.

> **Saving to the gallery on Android** needs a development or release build, because Expo Go on Android can't get write access to the media library:
>
> ```bash
> npx expo run:android          # local development build
> eas build -p android --profile preview   # installable APK
> ```

## Project structure

```
App.tsx                   camera, preview and permission screens
src/components/Button.tsx shared icon/text button
app.json                  permissions and config plugins (camera, media library, image picker)
eas.json                  EAS build profiles
```
