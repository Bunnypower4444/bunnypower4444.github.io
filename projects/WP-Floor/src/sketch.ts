
//#region Imports

import Vector2 = p5Utils.Vector2;

//#endregion

//#region Globals

enum FloorType { Restaurant, Kitchen }

let floorType = FloorType.Restaurant;
let flowerImg: any;

//#endregion

//#region Canvas

// offset x, y; colors (diff color for rings?);
// (num rings; ring to gap ratio; pattern (square rings, square dots, dots, flower rings (hard to make tho)))
//  => different for light and dark
// occasionally have special tiles that we hand draw

/**
 * TODO:
 *  - large grid
 *  - instead of using ID for which settings (also applies to the settings containers),
 *      use another attribute
 *      - sliders and text inputs can update each with IDs
 *  - Large grid
 *      - Grid size determines the range for x and y slider
 *      - Upload image for custom tiles?
 */

enum TilePattern { None, Square/* , SquareDots, Dots, Flower */ }

const FloorSettings =
{
    [FloorType.Restaurant]:
    {
        tileDiagonal: 5,
        bgA: "#6B3524",
        bgB: "#8B4831",
        ringColorA: "#8B4831",
        ringColorB: "#6B3524",
        ringToGapRatioA: 0.25,
        ringToGapRatioB: 0.5,
        numRingsA: 3,
        numRingsB: 5,
        skipRingsA: 0,
        skipRingsB: 0,
        patternA: TilePattern.Square,
        patternB: TilePattern.Square,
        transparent: false,

        largeGridSize: 5,
        largeGridOffsetX: 1,
        largeGridOffsetY: 0
    },

    [FloorType.Kitchen]:
    {
        lineColor: "#000000",
        tileSize: 1,
        strokeWeight: 0.03
    }
}

const WindowAspect = 7 / 5;
const WindowWidth = 7000;
const ViewingWindowWidth = 1000;

let realCanvasSize = p5Utils.CanvasUtils.aspectToSize(WindowAspect, WindowWidth);
const ViewingCanvasSize = p5Utils.CanvasUtils.aspectToSize(WindowAspect, ViewingWindowWidth);

let viewingPixelDensity: number;

function preload()
{
    flowerImg = loadImage("flower3.png");
}

function setup()
{
    createCanvas(ViewingCanvasSize.x, ViewingCanvasSize.y, document.getElementById("defaultCanvas0") as HTMLCanvasElement);
    
    noLoop();
    viewingPixelDensity = pixelDensity();
    angleMode(RADIANS);

    redraw();
}

function draw()
{
    switch (floorType)
    {
        case FloorType.Restaurant:
            drawRestaurant();
            break;
        
        case FloorType.Kitchen:
            drawKitchen();
            break;
    }
}

function drawRestaurant()
{
    const Settings = FloorSettings[FloorType.Restaurant];
    const TileDiagonal = Settings.tileDiagonal * feetToPixels();
    const TileSideLength = TileDiagonal / Math.SQRT2;
    
    if (Settings.transparent)
        clear();
    else
        background(Settings.bgA);
    
    if (TileDiagonal <= 0)
        return;

    // YO LINEAR ALGEBRA CLUTCH BROO
    function isLargeGrid(x: number, y: number)
    {
        if (Settings.largeGridSize <= 2)
            return true;

        // in terms of u and v coordinate system, which is diagonal (one unit = one side length)
        // (0.5, -0.5) bottom right
        let ihat = new Vector2(-1, 1);
        let jhat = new Vector2(1, 1);
        let translation = new Vector2(0.5, -0.5);

        let uv = ihat.mult(x).add(jhat.mult(y)).add(translation);

        return ((uv.x - Settings.largeGridOffsetX) % (Settings.largeGridSize - 1) == 0) !==
            ((uv.y - Settings.largeGridOffsetY) % (Settings.largeGridSize - 1) == 0);
    }

    function isLargeGridCenter(x: number, y: number)
    {
        if (Settings.largeGridSize <= 2 || Settings.largeGridSize % 2 == 0)
            return false;

        // in terms of u and v coordinate system, which is diagonal (one unit = one side length)
        // (0.5, -0.5) bottom right
        let ihat = new Vector2(-1, 1);
        let jhat = new Vector2(1, 1);
        let translation = new Vector2(0.5, -0.5);

        let uv = ihat.mult(x).add(jhat.mult(y)).add(translation);

        let s = Settings.largeGridSize - 1;
        return Math.abs(uv.x - Settings.largeGridOffsetX) % s == s / 2 &&
            Math.abs(uv.y - Settings.largeGridOffsetY) % s == s / 2;
    }

    function isLargeGridCorner(x: number, y: number)
    {
        if (Settings.largeGridSize <= 2 || Settings.largeGridSize % 2 == 0)
            return false;

        // in terms of u and v coordinate system, which is diagonal (one unit = one side length)
        // (0.5, -0.5) bottom right
        let ihat = new Vector2(-1, 1);
        let jhat = new Vector2(1, 1);
        let translation = new Vector2(0.5, -0.5);

        let uv = ihat.mult(x).add(jhat.mult(y)).add(translation);

        let s = Settings.largeGridSize - 1;
        return (uv.x - Settings.largeGridOffsetX) % s == 0 &&
            (uv.y - Settings.largeGridOffsetY) % s == 0;
    }
    
    push();
    rectMode(CENTER);

    // the diagonal of one tile is one unit for x and y; 0, 0 is bottom right corner
    let x = 0, y = 0.5;
    for (let screenY = height - TileDiagonal / 2; screenY > - TileDiagonal / 2; screenY -= TileDiagonal, y++)
    for (let screenX = width, x = 0; screenX > - TileDiagonal / 2; screenX -= TileDiagonal, x++)
    {
        push();
        
        translate(screenX, screenY);
        rotate(Math.PI / 4);

        if (!Settings.transparent)
        {
            fill(Settings.bgB);
            strokeWeight(0);
            square(0, 0, TileSideLength);
        }

        if (isLargeGrid(x, y) || isLargeGridCorner(x, y))
            drawTile(0, 0, TileSideLength, Settings.patternB,
                Settings.numRingsB, Settings.skipRingsB, Settings.ringToGapRatioB, Settings.ringColorB);
        else if (isLargeGridCenter(x, y))
            drawFlowerTile(0, 0, TileSideLength, Settings.ringColorB);

        pop();
    }

    x = 0.5; y = 0;
    for (let screenY = height; screenY > - TileDiagonal / 2; screenY -= TileDiagonal, y++)
    for (let screenX = width - TileDiagonal / 2, x = 0.5; screenX > - TileDiagonal / 2; screenX -= TileDiagonal, x++)
    {
        push();
        
        translate(screenX, screenY);
        rotate(Math.PI / 4);

        if (!Settings.transparent)
        {
            fill(Settings.bgA);
            strokeWeight(0);
            square(0, 0, TileSideLength);
        }        

        if (isLargeGrid(x, y) || isLargeGridCorner(x, y))
            drawTile(0, 0, TileSideLength, Settings.patternA,
                Settings.numRingsA, Settings.skipRingsA, Settings.ringToGapRatioA, Settings.ringColorA);
        else if (isLargeGridCenter(x, y))
            drawFlowerTile(0, 0, TileSideLength, Settings.ringColorA);

        pop();
    }
    
    pop();
}

let tileCanvas: Graphics;

function drawTile(x: number, y: number, tileSize: number, tilePattern: TilePattern, numRings: number, skipRings: number, ringToGapRatio: number, colorRings: ColorLike)
{
    // const StrokeWeight = tileSize / (2 * (2 * numRings + 1));
    const StrokeWeight = tileSize * ringToGapRatio / (2 * (ringToGapRatio * numRings + numRings + 1));
    const GapWidth = StrokeWeight / ringToGapRatio;

    push();

    rectMode(CENTER);

    // createGraphics(tileSize, tileSize);

    switch (tilePattern)
    {
        case TilePattern.None:
            break;
            
        case TilePattern.Square:
            noFill();
            strokeWeight(StrokeWeight);
            stroke(colorRings);
    
            for (let i = skipRings; i < numRings; i++)
            {
                square(x, y, (2 * i + 1) * StrokeWeight + (2 * i + 2) * GapWidth);
            }
            break;
    }

    pop();
}

function drawFlowerTile(x: number, y: number, tileSize: number, colorRings: ColorLike)
{
    push();

    imageMode(CENTER);
    tint(colorRings as string);

    image(flowerImg, x, y, tileSize, tileSize);

    pop();
}

function drawKitchen()
{
    const Settings = FloorSettings[FloorType.Kitchen];
    const TileSideLength = Settings.tileSize * feetToPixels();
    const StrokeWeight = Settings.strokeWeight * feetToPixels();

    clear();

    if (TileSideLength <= 0)
        return;

    push();

    stroke(Settings.lineColor);
    strokeWeight(StrokeWeight);

    for (let x = 0; x <= width; x += TileSideLength)
    {
        line(x, 0, x, height);
    }

    for (let y = 0; y <= height; y += TileSideLength)
    {
        line(0, y, width, y);
    }

    pop();
}

function feetToPixels()
{
    return width / 70;
}

//#endregion

//#region I/O

function exportCanvas()
{
    resizeCanvas(realCanvasSize.x, realCanvasSize.y);
    pixelDensity(1);

    redraw();

    saveCanvas("floor_" + getDateStr(new Date()), "png");

    pixelDensity(viewingPixelDensity);
    resizeCanvas(ViewingCanvasSize.x, ViewingCanvasSize.y);

    redraw();
}

function getDateStr(date: Date)
{
    let dayString = `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear() % 100}`;
    // always show hour and minute to two digits
    let timeString = `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;

    return dayString + " " + timeString;
}

function floorTypeChanged(newType: FloorType)
{
    if (floorType != newType)
    {
        document.getElementById(FloorType[floorType])?.classList.add("hidden");
        document.getElementById(FloorType[newType])?.classList.remove("hidden");
        floorType = newType;

        redraw();
    }
}

// Adds the options to enum selects and sets the appropriate selected element
document.querySelectorAll("select.enum").forEach(
    element =>
    {
        let select = element as HTMLSelectElement;
        console.log(select);

        let enumType: { [x: string | number]: number | string } = eval(select.getAttribute("enum") ?? "null");
        if (!enumType)
            return;

        console.log(enumType);

        let selected = Number.parseInt(select.getAttribute("selected") ?? "0");
        console.log(selected);

        let i = 0;
        Object.entries(enumType).forEach(
            ([enumName, enumValue]) =>
            {
                console.log(enumName, enumValue);
                if ((typeof enumValue) != "number")
                    return;

                let option = document.createElement("option");
                option.value = enumValue.toString();
                option.text = enumName;
                if (i == selected)
                    option.selected = true;

                console.log(i, option.selected);
                i++;

                select.appendChild(option);
            }
        );
    }
);

const INPUT_SETTING_ATTR = "setting";

function getSettingForInput(element: HTMLInputElement | HTMLSelectElement)
{
    return element.getAttribute(INPUT_SETTING_ATTR) ?? element.id;
}

// Hides all floor settings containers and adds event listeners to all settings inside them
document.querySelectorAll(".floorSettings").forEach(
    element =>
    {
        element.classList.add("hidden");
        
        let id = element.id as keyof typeof FloorType;
        document.querySelectorAll(`#${id} input, #${id} select`).forEach(
            childElement =>
            {
                let inputElement = childElement as HTMLInputElement | HTMLSelectElement;

                inputElement.addEventListener("input", () => settingChanged(inputElement));

                let settingName = getSettingForInput(inputElement);
                
                if (inputElement instanceof HTMLInputElement && inputElement.type == "checkbox")
                {
                    //@ts-expect-error
                    inputElement.checked = FloorSettings[FloorType[id]][settingName] as boolean;
                }
                else
                    //@ts-expect-error
                    inputElement.value = FloorSettings[FloorType[id]][settingName];
            }
        );
    }
);

document.getElementById(FloorType[floorType])?.classList.remove("hidden");

// for select elements, a number format can be specified by adding the attribute "number" to the select element
function settingChanged(inputElement: HTMLInputElement | HTMLSelectElement)
{
    let settingsContainer: HTMLElement = inputElement;
    while (settingsContainer.parentElement)
    {
        settingsContainer = settingsContainer.parentElement;
        if (settingsContainer.classList.contains("floorSettings"))
            break;
    }

    if (!settingsContainer.parentElement)
        throw new Error("Could not find parent settings container");

    let value: number | string | boolean;

    if (inputElement instanceof HTMLInputElement)
    {
        switch (inputElement.type)
        {
            case "number":
            case "range":
                value = Number.parseFloat(inputElement.value);
                break;
            
            case "checkbox":
                value = inputElement.checked;
                break;
            
            default:
                value = inputElement.value;
                break;
        }
    }
    else
    {
        value = inputElement.hasAttribute("number") || inputElement.classList.contains("enum")
            ? Number.parseFloat(inputElement.value) : inputElement.value;
    }

    //@ts-expect-error
    FloorSettings[
        FloorType[settingsContainer.id as keyof typeof FloorType]
    ][getSettingForInput(inputElement)] = value;

    redraw();
}

function swapRestaurantTiles()
{
    const Settings = FloorSettings[FloorType.Restaurant];
    let a =
    {
        ringToGapRatio: Settings.ringToGapRatioA,
        numRings: Settings.numRingsA,
        skipRings: Settings.skipRingsA,
        pattern: Settings.patternA
    };

    Settings.ringToGapRatioA = Settings.ringToGapRatioB;
    Settings.numRingsA = Settings.numRingsB;
    Settings.skipRingsA = Settings.skipRingsB;
    Settings.patternA = Settings.patternB;

    Settings.ringToGapRatioB = a.ringToGapRatio;
    Settings.numRingsB = a.numRings;
    Settings.skipRingsB = a.skipRings;
    Settings.patternB = a.pattern;

    document.querySelectorAll(`#Restaurant input, #Restaurant select`).forEach(
        childElement =>
        {
            let inputElement = childElement as HTMLInputElement | HTMLSelectElement;

            let settingName = getSettingForInput(inputElement);
            
            if (inputElement instanceof HTMLInputElement && inputElement.type == "checkbox")
            {
                //@ts-expect-error
                inputElement.checked = FloorSettings[FloorType.Restaurant][settingName] as boolean;
            }
            else
                //@ts-expect-error
                inputElement.value = FloorSettings[FloorType.Restaurant][settingName];
        }
    );

    redraw();
}

const ImageWidthInputs = document.getElementsByClassName("imageWidthInput");
for (let e of ImageWidthInputs)
{
    let input = e as HTMLInputElement;
    input.defaultValue = (input.value = realCanvasSize.x.toString());
    input.addEventListener("input", () => changeImageSize(Number.parseInt(input.value)));
}

const ImageHeightDisplay = document.getElementById("imageHeightDisplay") as HTMLSpanElement;
ImageHeightDisplay.textContent = realCanvasSize.y.toString();

function changeImageSize(newWidth: number)
{
    realCanvasSize = p5Utils.CanvasUtils.aspectToSize(WindowAspect, newWidth);
    
    ImageHeightDisplay.textContent = Math.floor(realCanvasSize.y).toString();
}

//#endregion