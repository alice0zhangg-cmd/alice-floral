# Alice Floral

A simple floral studio website.

## Edit Bouquet Names and Prices

Update this file:

```text
public/flower/works.json
```

Example:

```json
{
  "name": "5 Roses Bouquet",
  "price": "$36",
  "photos": [49, 50, 7, 8]
}
```

Change `name` and `price` when you need to update the website. The `photos` numbers match the renamed files in `flower/Flower1`.

## Add Flower Images

Place source images in:

```text
flower/
```

Then optimize them for the website:

```bash
node scripts/optimize-images.mjs
```

Optimized images and the gallery manifest are written to:

```text
public/flower/
```

## Preview

```bash
node server.mjs
```

Open:

```text
http://localhost:4173
```
