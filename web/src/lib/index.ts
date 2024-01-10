// place files you want to import through the `$lib` alias in this folder.
export const URL = "localhost:6503";
export const API_URL = `http://${URL}`;
export const WS_URL = `ws://${URL}`;

export function websocket() {
    let timer: number;

    const ws = new WebSocket(WS_URL, "json");

    ws.addEventListener("close", (e) => {
        timer = setTimeout(() => {
            websocket();

            console.log("Connecting to socket...")
        }, 3000);
    });

    ws.addEventListener("open" , () => {
        clearTimeout(timer);

        console.log("Socket connected")
    })

    return ws;
}