
const JAVA_VERSION = 17;
const GAME_VERSION = "1.1.0";
const JAR_LOCATION = "/app/projects/electric-field-hockey-web/ElectricFieldHockey-v" + GAME_VERSION + ".jar";

const UPDATE_FPS = 200;
const RENDER_FPS = 15;

(
    async function ()
    {
        await cheerpjInit(
            {
                version : JAVA_VERSION
            }
        );
        cheerpjCreateDisplay(window.innerWidth, window.innerHeight);
        await cheerpjRunJar(JAR_LOCATION, UPDATE_FPS, RENDER_FPS, "web");
    }
)();