// Sandboxels mod: Realistic Prefabs
// Adds a house, a small city, and a car as drawing tools.

(() => {
const prefabCategory = "solids";

const prefabElements = {
    rp_brick: {
        color: ["#9d503d", "#ab604a", "#8c4636"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 1800
    },
    rp_concrete: {
        color: ["#9f9f98", "#b1b1aa", "#8d8d87"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 2200
    },
    rp_roof: {
        color: ["#4b4b4b", "#595959", "#3d3d3d"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 1500
    },
    rp_glass: {
        color: ["#78aebb", "#8bc2cf", "#669ba8"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 2500,
        alpha: 170
    },
    rp_wood: {
        color: ["#70452a", "#855637", "#5f3a24"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 700
    },
    rp_door: {
        color: ["#40301f", "#4a3824", "#352718"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 800
    },
    rp_tire: {
        color: ["#202020", "#303030", "#171717"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 1100
    },
    rp_hubcap: {
        color: ["#bfc4c5", "#d8dcdc", "#9da4a5"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 2700
    },
    rp_blue_paint: {
        color: ["#1e5d88", "#276f9e", "#174768"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 2700
    },
    rp_red_paint: {
        color: ["#9c2d2d", "#b43d3d", "#7e2424"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 2700
    },
    rp_asphalt: {
        color: ["#303236", "#383a3d", "#292b2e"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 2400
    },
    rp_grass: {
        color: ["#4f812f", "#5a9237", "#427428"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 1300
    },
    rp_white_line: {
        color: ["#ece7d8", "#f5f1df", "#d8d3c4"],
        behavior: behaviors.WALL,
        category: prefabCategory,
        state: "solid",
        density: 2400
    },
    rp_shower_off: {
        color: ["#777f83", "#929a9e", "#62696d"],
        behavior: behaviors.WALL,
        category: "machines",
        state: "solid",
        density: 2400,
        name: "Shower (off)"
    },
    rp_shower_on: {
        color: ["#50c9e8", "#8ce7f5", "#37a9ce"],
        behavior: behaviors.WALL,
        category: "machines",
        state: "solid",
        density: 2400,
        name: "Shower (on)",
        tick: function(pixel) {
            if (Math.random() < 0.6 && isEmpty(pixel.x, pixel.y + 1)) {
                createPixel("water", pixel.x, pixel.y + 1);
            }
        }
    }
};

function addPrefabElement(name, definition) {
    const colors = Array.isArray(definition.color) ? definition.color : [definition.color];
    const rgbColors = colors.map(color => {
        const hex = color.slice(1);
        const value = Number.parseInt(hex, 16);
        return {
            css: `rgb(${(value >> 16) & 255},${(value >> 8) & 255},${value & 255})`,
            object: {
                r: (value >> 16) & 255,
                g: (value >> 8) & 255,
                b: value & 255
            }
        };
    });

    definition.color = Array.isArray(definition.color)
        ? rgbColors.map(color => color.css)
        : rgbColors[0].css;
    definition.colorObject = Array.isArray(definition.color)
        ? rgbColors.map(color => color.object)
        : rgbColors[0].object;
    elements[name] = definition;
}

for (const [name, definition] of Object.entries(prefabElements)) {
    addPrefabElement(name, definition);
}

function clearRect(x, y, width, height) {
    for (let iy = y; iy < y + height; iy++) {
        for (let ix = x; ix < x + width; ix++) {
            if (pixelMap[ix] && pixelMap[ix][iy]) {
                deletePixel(ix, iy);
            }
        }
    }
}

function fillRect(type, x, y, width, height) {
    for (let iy = y; iy < y + height; iy++) {
        for (let ix = x; ix < x + width; ix++) {
            if (pixelMap[ix] && pixelMap[ix][iy]) {
                deletePixel(ix, iy);
            }
            createPixel(type, ix, iy);
        }
    }
}

function ensurePrefabPixelCapacity(requiredPixels) {
    if (typeof maxPixelCount === "number" && Array.isArray(currentPixels)) {
        maxPixelCount = Math.max(maxPixelCount, currentPixels.length + requiredPixels);
    }
}

function drawLine(type, x1, y1, x2, y2) {
    const dx = Math.abs(x2 - x1);
    const sx = x1 < x2 ? 1 : -1;
    const dy = -Math.abs(y2 - y1);
    const sy = y1 < y2 ? 1 : -1;
    let error = dx + dy;

    while (true) {
        if (!(pixelMap[x1] && pixelMap[x1][y1])) {
            createPixel(type, x1, y1);
        }
        if (x1 === x2 && y1 === y2) break;
        const twiceError = 2 * error;
        if (twiceError >= dy) {
            error += dy;
            x1 += sx;
        }
        if (twiceError <= dx) {
            error += dx;
            y1 += sy;
        }
    }
}

function placeHouse(x, y) {
    clearRect(x - 8, y - 10, 17, 11);

    fillRect("rp_grass", x - 9, y, 19, 2);
    fillRect("rp_brick", x - 7, y - 8, 15, 8);
    fillRect("rp_concrete", x - 8, y - 9, 17, 1);

    // Sloped roof made from concrete and dark roof tiles.
    for (let offset = 0; offset < 9; offset++) {
        drawLine("rp_roof", x - offset, y - 9 - offset, x + offset, y - 9 - offset);
    }
    fillRect("rp_roof", x - 1, y - 10, 3, 1);

    // Windows and door.
    fillRect("rp_glass", x - 5, y - 6, 3, 3);
    fillRect("rp_wood", x - 5, y - 5, 3, 1);
    fillRect("rp_glass", x + 3, y - 6, 3, 3);
    fillRect("rp_wood", x + 3, y - 5, 3, 1);
    fillRect("rp_door", x - 1, y - 5, 3, 5);
    fillRect("rp_hubcap", x + 1, y - 3, 1, 1);
}

function placeCar(x, y) {
    clearRect(x - 8, y - 5, 17, 6);

    fillRect("rp_blue_paint", x - 7, y - 3, 14, 3);
    fillRect("rp_blue_paint", x - 5, y - 5, 10, 2);
    fillRect("rp_glass", x - 4, y - 5, 3, 2);
    fillRect("rp_glass", x + 1, y - 5, 4, 2);

    fillRect("rp_tire", x - 5, y - 1, 3, 2);
    fillRect("rp_tire", x + 3, y - 1, 3, 2);
    fillRect("rp_hubcap", x - 4, y - 1, 1, 1);
    fillRect("rp_hubcap", x + 4, y - 1, 1, 1);

    fillRect("rp_white_line", x - 7, y - 2, 1, 1);
    fillRect("rp_red_paint", x + 7, y - 2, 1, 1);
}

function placeCity(x, y) {
    clearRect(x - 16, y - 13, 33, 14);

    // Road and sidewalk.
    fillRect("rp_asphalt", x - 16, y - 2, 33, 3);
    fillRect("rp_concrete", x - 16, y - 5, 33, 3);
    for (let ix = x - 15; ix < x + 16; ix += 4) {
        fillRect("rp_white_line", ix, y - 1, 2, 1);
    }

    // Three houses along the street.
    placeHouse(x - 11, y - 5);
    placeHouse(x, y - 5);
    placeHouse(x + 11, y - 5);

    // Add cars as street details.
    placeCar(x - 9, y);
    placeCar(x + 9, y);
}

function placeBigHouse(x, y) {
    ensurePrefabPixelCapacity(1500);
    clearRect(x - 26, y - 43, 53, 45);

    // Five-story shell, roof, and floors.
    fillRect("rp_roof", x - 25, y - 43, 51, 2);
    fillRect("rp_brick", x - 25, y - 41, 2, 42);
    fillRect("rp_brick", x + 24, y - 41, 2, 42);
    fillRect("rp_concrete", x - 25, y, 51, 2);

    for (let floor = 1; floor < 5; floor++) {
        const floorY = y - floor * 8;
        fillRect("rp_concrete", x - 23, floorY, 47, 1);
    }

    // Two shower stalls on each floor.
    for (let floor = 0; floor < 5; floor++) {
        const floorY = y - floor * 8;
        for (const showerX of [x - 18, x + 18]) {
            fillRect("rp_concrete", showerX - 3, floorY - 6, 1, 6);
            fillRect("rp_concrete", showerX + 3, floorY - 6, 1, 6);
            fillRect("rp_glass", showerX - 2, floorY - 6, 1, 4);
            fillRect("rp_glass", showerX + 2, floorY - 6, 1, 4);
            fillRect("rp_wood", showerX - 1, floorY - 6, 3, 1);
            createPixel("rp_shower_off", showerX, floorY - 5);
            fillRect("rp_hubcap", showerX + 1, floorY - 4, 1, 1);
        }
    }

    // Front windows and a centered entrance.
    for (let floor = 0; floor < 5; floor++) {
        const floorY = y - floor * 8;
        fillRect("rp_glass", x - 11, floorY - 5, 5, 3);
        fillRect("rp_wood", x - 11, floorY - 4, 5, 1);
        fillRect("rp_glass", x + 7, floorY - 5, 5, 3);
        fillRect("rp_wood", x + 7, floorY - 4, 5, 1);
    }
    fillRect("rp_door", x - 2, y - 3, 5, 3);
}

addPrefabElement("rp_house_tool", {
    color: "#9d503d",
    name: "Realistic House",
    tool: function(pixel) {
        placeHouse(pixel.x, pixel.y);
    },
    onPlace: function(pixel) {
        placeHouse(pixel.x, pixel.y);
    },
    category: "tools",
    canPlace: true,
    insulate: true
});

addPrefabElement("rp_city_tool", {
    color: "#6e8e55",
    name: "Realistic City",
    tool: function(pixel) {
        placeCity(pixel.x, pixel.y);
    },
    onPlace: function(pixel) {
        placeCity(pixel.x, pixel.y);
    },
    category: "tools",
    canPlace: true,
    insulate: true
});

addPrefabElement("rp_car_tool", {
    color: "#1e5d88",
    name: "Realistic Car",
    tool: function(pixel) {
        placeCar(pixel.x, pixel.y);
    },
    onPlace: function(pixel) {
        placeCar(pixel.x, pixel.y);
    },
    category: "tools",
    canPlace: true,
    insulate: true
});

addPrefabElement("rp_big_house_tool", {
    color: "#7b5140",
    name: "Big House (10 Showers)",
    tool: function(pixel) {
        placeBigHouse(pixel.x, pixel.y);
    },
    onPlace: function(pixel) {
        placeBigHouse(pixel.x, pixel.y);
    },
    category: "tools",
    canPlace: true,
    insulate: true
});

addPrefabElement("rp_shower_toggle", {
    color: "#55b8d0",
    name: "Shower Switch",
    tool: function(pixel) {
        if (pixel.element === "rp_shower_off") {
            changePixel(pixel, "rp_shower_on");
        } else if (pixel.element === "rp_shower_on") {
            changePixel(pixel, "rp_shower_off");
        }
    },
    category: "tools",
    canPlace: false,
    insulate: true
});
})();
