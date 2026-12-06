import fs from "node:fs";
import path from "node:path";
import { ROOT, write } from "./util.mjs";

const paths = {
  home: "M3 11 L12 3 L21 11 M5 10 V21 H10 V15 H14 V21 H19 V10",
  calendar: "M4 6 H20 V21 H4 Z M4 10 H20 M8 3 V8 M16 3 V8",
  list: "M8 6 H20 M8 12 H20 M8 18 H20 M4 6 H4.5 M4 12 H4.5 M4 18 H4.5",
  person: "M22 12 A10 10 0 1 1 2 12 A10 10 0 1 1 22 12 M15 9 A3 3 0 1 1 9 9 A3 3 0 1 1 15 9 M5 19 C6 13 18 13 19 19",
  bag: "M5 8 H19 L21 21 H3 Z M8 9 V7 C8 1 16 1 16 7 V9",
  star: "M12 2 L15 9 L22 10 L17 15 L18 22 L12 18 L6 22 L7 15 L2 10 L9 9 Z",
  bell: "M9 20 C10 23 14 23 15 20 M4 17 H20 L18 14 V9 C18 1 6 1 6 9 V14 Z",
  check: "M22 12 A10 10 0 1 1 2 12 A10 10 0 1 1 22 12 M7 12 L10 15 L17 8",
  heart: "M12 21 L4 13 C-1 8 6 1 12 7 C18 1 25 8 20 13 Z",
  mail: "M3 5 H21 V19 H3 Z M3 6 L12 13 L21 6",
  info: "M22 12 A10 10 0 1 1 2 12 A10 10 0 1 1 22 12 M12 11 V17 M12 7 H12.2",
  place: "M12 22 L6 15 C0 8 5 2 12 2 C19 2 24 8 18 15 Z M15 9 A3 3 0 1 1 9 9 A3 3 0 1 1 15 9",
  lock: "M5 11 H19 V21 H5 Z M8 11 V7 C8 2 16 2 16 7 V11 M12 15 V17",
  settings: "M3 6 H21 M3 12 H21 M3 18 H21 M8 3 V9 M16 9 V15 M10 15 V21",
  phone: "M7 3 L3 5 C3 14 10 21 19 21 L21 17 L16 14 L13 17 C10 16 8 14 7 11 L10 8 Z",
  build: "M4 20 L13 11 C11 7 14 3 18 3 L15 6 L18 9 L21 6 C21 10 17 13 13 11 M4 20 L3 17 L10 10",
  next: "M9 5 L16 12 L9 19",
  back: "M15 5 L8 12 L15 19",
  search: "M16 10 A6 6 0 1 1 4 10 A6 6 0 1 1 16 10 M14.5 14.5 L21 21",
};

const fontWeights = ["Regular", "SemiBold", "Bold"];

export function writeIOSVisuals(ios) {
  const assets = path.join(ios, "Sources/Icons.xcassets");
  write(path.join(assets, "Contents.json"), JSON.stringify({ info: { author: "xcode", version: 1 } }, null, 2));
  for (const [name, d] of Object.entries(paths)) {
    const dir = path.join(assets, `parity_${name}.imageset`);
    write(path.join(dir, "icon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="${d}" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>\n`);
    write(path.join(dir, "Contents.json"), JSON.stringify({
      images: [{ filename: "icon.svg", idiom: "universal" }],
      info: { author: "xcode", version: 1 },
      properties: { "preserves-vector-representation": true, "template-rendering-intent": "template" },
    }, null, 2));
  }
  for (const name of [...fontWeights.map((w) => `NotoSans-${w}.ttf`), "OFL.txt"]) {
    write(path.join(ios, "Resources", name), fs.readFileSync(path.join(ROOT, "templates/fonts", name)));
  }
}

export function writeAndroidVisuals(android) {
  const main = path.join(android, "app/src/main");
  for (const [name, d] of Object.entries(paths)) {
    write(path.join(main, `res/drawable/parity_${name}.xml`), `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:pathData="${d}" android:strokeColor="#000000"
        android:strokeWidth="1.8" android:strokeLineCap="round" android:strokeLineJoin="round"/>
</vector>\n`);
  }
  for (const weight of fontWeights) {
    write(path.join(main, `res/font/noto_${weight.toLowerCase()}.ttf`), fs.readFileSync(path.join(ROOT, `templates/fonts/NotoSans-${weight}.ttf`)));
  }
  write(path.join(main, "assets/noto-ofl.txt"), fs.readFileSync(path.join(ROOT, "templates/fonts/OFL.txt")));
}
