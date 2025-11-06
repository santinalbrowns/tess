import { App, DEDICATED_COMPRESSOR_3KB, WebSocket } from "uWebSockets.js";
import { v4 as uuidv4 } from 'uuid';
import { signin, signup } from "./controlers/auth";
import Auth from "./auth";
import { createCluster, getClusters, inviteWorker, joinWorker } from "./controlers/cluster";


var connections: { id: string; username?: string }[] = [];
var nextID = Date.now();
var appendToMakeUnique = 1;

export type User = {
    id: string;
    username: string;
    email: string;
    color: string;
}

function log(text: string) {
    var time = new Date();
    console.log("[" + time.toLocaleTimeString() + "] " + text);
}

function originIsAllowed(origin: any) {
    return true;    // We will accept all connections
}

const app = App();

app.post("/signup", signup);
app.post("/signin", signin);

app.post('/cluster', createCluster);
app.get('/cluster', getClusters);

app.post('/join', joinWorker);
app.post('/invite', inviteWorker);

app.get('/test', async (res, req) => {

    const token = req.getHeader("authorization");

    const id = req.getParameter(0);

    res.onAborted(() => {
        res.aborted = true;
    });

    try {

        const user = await Auth.profile({ authorization: token });

        if (!res.aborted) {
            res.writeHeader("content-type", "application/json");
            res.end("Test response");
        }

    } catch (error: any) {
        res.end(error.message);
    }
});

app.ws<User>('/*', {
    idleTimeout: 32,
    maxBackpressure: 1024,
    maxPayloadLength: 512,
    compression: DEDICATED_COMPRESSOR_3KB,

    upgrade: (res, req, ctx) => {
        console.log('An Http connection wants to become WebSocket, URL: ' + req.getUrl() + '!');
        
        /* Keep track of abortions */
        const upgradeAborted = { aborted: false };

        res.onAborted(() => {
            upgradeAborted.aborted = true;
        });

        /* You MUST copy data out of req here, as req is only valid within this immediate callback */
        const secWebSocketKey = req.getHeader('sec-websocket-key');
        const secWebSocketProtocol = req.getHeader('sec-websocket-protocol');
        const secWebSocketExtensions = req.getHeader('sec-websocket-extensions');

        const cookie = req.getHeader('cookie')
        const authorization = req.getHeader('authorization')

        Auth.profile({ cookie, authorization })
            .then(user => {
                res.cork(() => {
                    res.upgrade(
                        user,
                        secWebSocketKey,
                        secWebSocketProtocol,
                        secWebSocketExtensions,
                        ctx
                    );
                });
            })
            .catch(error => {
                console.log(error.message);

                res.writeStatus("400");
                res.end("Forbiden");
            })
            .finally(() => {
                if (upgradeAborted.aborted) {
                    console.log("Client disconnected before we could upgrade it!");
                    return;
                }
            });



    },

    open: async (ws) => {

        const user = ws.getUserData();

        const buf = Buffer.from(ws.getRemoteAddressAsText());
        const ip = buf.toString();

        log("Connection accepted for " + user.id);

        ws.subscribe('users');

        const message = {
            type: "id",
            id: user.id
        }

        ws.ping("Hllo")

        /* connections.push({
            id: message.id
        }); */

        //ws.send(JSON.stringify(message));
    },

    message(ws, message, isBinary) {

        const event = JSON.parse(Buffer.from(message).toString());

        const user = connections.find(con => con.id == event.id);

        switch (event.type) {
            case "connect":
                const payload = {
                    type: "userlist",
                    users: connections
                };

                for (let i = 0; i < connections.length; i++) {
                    if (connections[i].id == event.id) {
                        connections[i].username = event.username
                    }
                }

                console.log(event, user)

                ws.send(JSON.stringify(payload), isBinary, true);
                ws.publish('users', JSON.stringify(payload), isBinary, true);
                break;

            default:
                break;
        }

        //let ok = ws.send(message, isBinary, true);
    },

    close(ws, code, message) {

        const user = ws.getUserData();

        console.log(user.email, " disconnected");

        log("connection closed");
    },
});

app.listen(6503, (socket) => {
    if (socket) {
        log("Listening to port 6503");
    }
});