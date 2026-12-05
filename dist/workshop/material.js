const images = new Map();
export function materialState(name) {
  const image = images.get(name);
  if (!image || !image.complete) return "loading";
  return image.naturalWidth ? "ready" : "fallback";
}
export function inlay(c, name, x, y, w, h, r = 0) {
  let im = images.get(name);
  if (!im) {
    im = new Image();
    im.onload = () => window.dispatchEvent(new Event("workshop-material"));
    im.onerror = im.onload;
    im.src = new URL("../assets/" + name + ".webp", import.meta.url);
    images.set(name, im);
  }
  if (!im.complete || !im.naturalWidth) return false;
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.clip();
  c.drawImage(im, x, y, w, h);
  c.restore();
  return true;
}
