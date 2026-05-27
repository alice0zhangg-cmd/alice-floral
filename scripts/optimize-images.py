from pathlib import Path
import json
import re

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "flower"
OUTPUT_DIR = ROOT / "public" / "flower"
SUPPORTED = {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".heic", ".heif"}


def slugify(value):
    stem = Path(value).stem.lower()
    stem = re.sub(r"[^a-z0-9]+", "-", stem)
    return stem.strip("-") or "flower"


def collect_images(directory):
    if not directory.exists():
        return []

    files = [
        path
        for path in directory.rglob("*")
        if path.is_file() and path.suffix.lower() in SUPPORTED
    ]
    return sorted(files, key=lambda path: str(path).lower())


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    for old_file in OUTPUT_DIR.glob("*.jpg"):
        old_file.unlink()
    for old_file in OUTPUT_DIR.glob("*.webp"):
        old_file.unlink()

    manifest = []

    for index, file_path in enumerate(collect_images(SOURCE_DIR), start=1):
        output_name = f"{index:02d}-{slugify(file_path)}.jpg"
        output_path = OUTPUT_DIR / output_name

        with Image.open(file_path) as source:
            image = ImageOps.exif_transpose(source)
            image.thumbnail((1800, 1800), Image.Resampling.LANCZOS)
            image = image.convert("RGB")
            image.save(output_path, "JPEG", quality=86, optimize=True, progressive=True)

        with Image.open(output_path) as optimized:
            width, height = optimized.size

        manifest.append(
            {
                "src": f"./public/flower/{output_name}",
                "alt": f"Alice Floral composition {index}",
                "width": width,
                "height": height,
                "tone": "Seasonal study",
            }
        )

    (OUTPUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Optimized {len(manifest)} image{'s' if len(manifest) != 1 else ''}.")


if __name__ == "__main__":
    main()
