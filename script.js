
const canvas = document.getElementById('artCanvas');
const ctx = canvas.getContext('2d');

const size = document.getElementById('size');
const colours = document.getElementById('colours');
const form = document.getElementById('art-form');
const status = document.getElementById('art-status');

const SIZES = [
    [1024, 1024],
    [1536, 1536],
    [1024, 1536],
    [1080, 1350],
    [1080, 1920],
    [1536, 1024],
    [1350, 1080],
    [1920, 1080]
];

const PALETTE_SIZE = 4096;

function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
}

function hslToRgb(h, s, l) {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;

    let r = 0;
    let g = 0;
    let b = 0;

    if (h < 60) {
        r = c;
        g = x;
    } else if (h < 120) {
        r = x;
        g = c;
    } else if (h < 180) {
        g = c;
        b = x;
    } else if (h < 240) {
        g = x;
        b = c;
    } else if (h < 300) {
        r = x;
        b = c;
    } else {
        r = c;
        b = x;
    }

    const red = Math.round((r + m) * 255);
    const green = Math.round((g + m) * 255);
    const blue = Math.round((b + m) * 255);

    return (red << 16) | (green << 8) | blue;
}

function getRandomColor(palette, baseHue) {
    let hue;
    let saturation;
    let lightness;

    switch (palette) {
        case 'random':
            return (
                (Math.random() * 256 << 16) |
                (Math.random() * 256 << 8) |
                (Math.random() * 256)
            );

        case 'grayscale': {
            const shade = Math.random() * 256 | 0;
            return (shade << 16) | (shade << 8) | shade;
        }

        case 'monochrome':
            return Math.random() < 0.5 ? 0 : 0xFFFFFF;

        case 'red':
            hue = 0;
            break;

        case 'orange':
            hue = 30;
            break;

        case 'yellow':
            hue = 55;
            break;

        case 'green':
            hue = 120;
            break;

        case 'blue':
            hue = 220;
            break;

        case 'purple':
            hue = 275;
            break;

        case 'pink':
            hue = 330;
            break;

        case 'complementary':
            hue = Math.random() < 0.5
                ? baseHue
                : (baseHue + 180) % 360;
            break;

        case 'analogous':
            hue = (baseHue + randomBetween(-30, 30) + 360) % 360;
            break;

        case 'pastel':
            hue = randomBetween(0, 360);
            saturation = randomBetween(0.35, 0.65);
            lightness = randomBetween(0.75, 0.9);
            break;

        case 'neon':
            hue = randomBetween(0, 360);
            saturation = randomBetween(0.95, 1);
            lightness = randomBetween(0.45, 0.6);
            break;

        case 'earthy':
            hue = randomBetween(20, 140);
            saturation = randomBetween(0.2, 0.55);
            lightness = randomBetween(0.25, 0.55);
            break;

        case 'multi':
            hue = randomBetween(0, 360);
            saturation = randomBetween(0.65, 1);
            lightness = randomBetween(0.35, 0.65);
            break;

        case 'warm':
            hue = randomBetween(0, 60);
            break;

        case 'cool':
            hue = randomBetween(160, 280);
            break;

        default:
            hue = randomBetween(0, 360);
    }

    if (saturation === undefined) {
        saturation = randomBetween(0.6, 1);
    }

    if (lightness === undefined) {
        lightness = randomBetween(0.3, 0.65);
    }

    return hslToRgb(hue, saturation, lightness);
}

function createPalette(palette, baseHue) {
    const paletteColors = new Uint8Array(PALETTE_SIZE * 3);

    for (let i = 0; i < PALETTE_SIZE; i++) {
        const color = getRandomColor(palette, baseHue);
        const index = i * 3;

        paletteColors[index] = color >> 16 & 255;
        paletteColors[index + 1] = color >> 8 & 255;
        paletteColors[index + 2] = color & 255;
    }

    return paletteColors;
}

form.addEventListener('submit', (event) => {
    event.preventDefault();

    const selectedSize = size.value === 'random'
        ? SIZES[Math.floor(Math.random() * SIZES.length)]
        : size.value.split('x').map(Number);

    const [width, height] = selectedSize;

    canvas.width = width;
    canvas.height = height;

    const imageData = ctx.createImageData(width, height);
    const pixels = imageData.data;

    const baseHue = Math.floor(randomBetween(0, 360));
    const palette = createPalette(colours.value, baseHue);

    for (let i = 0; i < pixels.length; i += 4) {
        const colorIndex = (Math.random() * PALETTE_SIZE | 0) * 3;

        pixels[i] = palette[colorIndex];
        pixels[i + 1] = palette[colorIndex + 1];
        pixels[i + 2] = palette[colorIndex + 2];
        pixels[i + 3] = 255;
    }

    ctx.putImageData(imageData, 0, 0);

    status.textContent =
        `Generated ${width} × ${height} artwork using ${colours.options[colours.selectedIndex].text}.`;
});
