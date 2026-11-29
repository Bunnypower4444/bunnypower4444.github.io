
//#region Imports

import Vector2 = p5Utils.Vector2;

//#endregion

//#region Globals

enum FloorType { Restaurant, Kitchen }

let floorType = FloorType.Restaurant;

//#endregion

//#region Canvas

// offset x, y; colors (diff color for rings?);
// (num rings; ring to gap ratio; pattern (square rings, square dots, dots, flower rings (hard to make tho)))
//  => different for light and dark
// occasionally have special tiles that we hand draw

enum TilePattern { None, Square/* , SquareDots, Dots, Flower */ }

type FloorSettings =
{
    readonly [FloorType.Restaurant]:
    {
        offset: Vector2;
        tileDiagonal: number;
        bgDark: ColorLike;
        bgLight: ColorLike;
        ringColorDark: ColorLike;
        ringColorLight: ColorLike;
        ringToGapRatioDark: number;
        ringToGapRatioLight: number;
        numRingsDark: number;
        numRingsLight: number;
        patternDark: TilePattern;
        patternLight: TilePattern;
    }

    readonly [FloorType.Kitchen]:
    {
        lineColor: ColorLike;
        tileSize: number;
        strokeWeight: number;
    }
}

const FloorSettings: FloorSettings =
{
    [FloorType.Restaurant]:
    {
        offset: Vector2.zero,
        tileDiagonal: 5,
        bgDark: "#6B3524",
        bgLight: "#8B4831",
        ringColorDark: "#6B3524",
        ringColorLight: "#8B4831",
        ringToGapRatioDark: 0.5,
        ringToGapRatioLight: 0.5,
        numRingsDark: 5,
        numRingsLight: 5,
        patternDark: TilePattern.Square,
        patternLight: TilePattern.Square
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
    background(0);
    
    push();

    const Settings = FloorSettings[FloorType.Restaurant];
    const TileDiagonal = Settings.tileDiagonal * feetToPixels();
    const TileSideLength = TileDiagonal / Math.SQRT2;

    for (let y = height - TileDiagonal / 2; y > - TileDiagonal / 2; y -= TileDiagonal)
    for (let x = width; x > - TileDiagonal / 2; x -= TileDiagonal)
    {
        push();
        
        translate(x, y);
        rotate(Math.PI / 4);
        drawTile(0, 0, TileSideLength, Settings.patternLight, Settings.numRingsDark, Settings.ringToGapRatioDark, Settings.ringColorDark, Settings.bgLight);

        pop();
    }

    for (let y = height; y > - TileDiagonal / 2; y -= TileDiagonal)
    for (let x = width - TileDiagonal / 2; x > - TileDiagonal / 2; x -= TileDiagonal)
    {
        push();
        
        translate(x, y);
        rotate(Math.PI / 4);
        drawTile(0, 0, TileSideLength, Settings.patternDark, Settings.numRingsLight, Settings.ringToGapRatioLight, Settings.ringColorLight, Settings.bgDark);

        pop();
    }
    
    pop();
}

let tileCanvas: Graphics;

function drawTile(x: number, y: number, tileSize: number, tilePattern: TilePattern, numRings: number, ringToGapRatio: number, colorRings: ColorLike, colorBg: ColorLike)
{
    // const StrokeWeight = tileSize / (2 * (2 * numRings + 1));
    const StrokeWeight = tileSize * ringToGapRatio / (2 * (ringToGapRatio * numRings + numRings + 1));
    const GapWidth = StrokeWeight / ringToGapRatio;

    push();

    fill(colorBg);
    rectMode(CENTER);
    strokeWeight(0);
    square(x, y, tileSize);

    // createGraphics(tileSize, tileSize);

    switch (tilePattern)
    {
        case TilePattern.None:
            break;
            
        case TilePattern.Square:
            noFill();
            strokeWeight(StrokeWeight);
            stroke(colorRings);
    
            for (let i = 0; i < numRings; i++)
            {
                square(x, y, (2 * i + 1) * StrokeWeight + (2 * i + 2) * GapWidth);
            }
            break;
    }

    pop();
}

function drawKitchen()
{
    const Settings = FloorSettings[FloorType.Kitchen];
    const TileSideLength = Settings.tileSize * feetToPixels();
    const StrokeWeight = Settings.strokeWeight * feetToPixels();
    
    erase();
    rect(0, 0, width, height);
    noErase();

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

//#region Input

function keyPressed()
{
    if (keyCode == ENTER)
    {
        resizeCanvas(realCanvasSize.x, realCanvasSize.y);
        pixelDensity(1);

        redraw();

        saveCanvas("floor_" + getDateStr(new Date()), "png");

        pixelDensity(viewingPixelDensity);
        resizeCanvas(ViewingCanvasSize.x, ViewingCanvasSize.y);

        redraw();
    }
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

document.querySelectorAll(".floorSettings").forEach(
    element =>
    {
        element.classList.add("hidden");
        
        let id = element.id as keyof typeof FloorType;
        document.querySelectorAll(`#${id} input, #${id} select`).forEach(
            childElement =>
            {
                let inputElement = childElement as HTMLInputElement | HTMLSelectElement;
                inputElement.oninput = () => settingChanged(inputElement);
                //@ts-expect-error
                inputElement.value = FloorSettings[FloorType[id]][inputElement.id];
            }
        );
    }
);

document.getElementById(FloorType[floorType])?.classList.remove("hidden");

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

    let value: number | string;

    if (inputElement instanceof HTMLInputElement)
    {
        value = inputElement.type == "number"
            ? Number.parseFloat(inputElement.value) : inputElement.value;
    }
    else
    {
        value = inputElement.hasAttribute("number") || inputElement.classList.contains("enum")
            ? Number.parseFloat(inputElement.value) : inputElement.value;
    }

    //@ts-expect-error
    FloorSettings[
        FloorType[settingsContainer.id as keyof typeof FloorType]
    ][inputElement.id] = value;

    redraw();
}

const ImageWidthInput = document.getElementById("imageWidthInput") as HTMLInputElement;
ImageWidthInput.defaultValue = (ImageWidthInput.value = realCanvasSize.x.toString());
ImageWidthInput.oninput = () => changeImageSize(Number.parseInt(ImageWidthInput.value));

const ImageHeightDisplay = document.getElementById("imageHeightDisplay") as HTMLSpanElement;
ImageHeightDisplay.textContent = realCanvasSize.y.toString();

function changeImageSize(newWidth: number)
{
    realCanvasSize = p5Utils.CanvasUtils.aspectToSize(WindowAspect, newWidth);
    
    ImageHeightDisplay.textContent = Math.floor(realCanvasSize.y).toString();
}

//#endregion