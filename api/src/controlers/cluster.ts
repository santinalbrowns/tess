import { HttpRequest, HttpResponse } from "uWebSockets.js";
import { ValidationError, number, object, string } from "yup";

import resolve from "../parser";
import Auth, { Role } from "../auth";
import prisma from "../prisma";
import Color from "../color";

export async function createCluster(res: HttpResponse, req: HttpRequest) {

    const authorization = req.getHeader("authorization");

    const schema = object({
        name: string().required()
    });

    resolve(res, async (data) => {

        try {

            const body = await schema.validate(data);

            const user = await Auth.profile({ authorization });

            const color = new Color();

            const cluster = await prisma.cluster.create({
                data: {
                    name: body.name,
                    color: color.gen()
                }
            });

            const worker = await prisma.worker.create({
                data: {
                    userId: user.id,
                    clusterId: cluster.id,
                    role: Role.ADMIN,
                }
            });

            res.cork(() => {
                res.writeHeader('content-type', 'application/json');
                res.end(JSON.stringify(cluster));
            });

        } catch (error) {

            res.cork(() => {

                if (error instanceof ValidationError) {
                    return res.writeStatus("400").end(error.message);
                }

                if (error instanceof Error) {
                    return res.writeStatus("409").end(error.message);
                }

                return res.writeStatus("500").end(JSON.stringify(error));

            })

        }

    }, () => {
        console.log('Invalid JSON or no data at all!');
    })
}

export async function getClusters(res: HttpResponse, req: HttpRequest) {

    res.onAborted(() => {
        res.aborted = true;
    });

    const authorization = req.getHeader("authorization");

    try {
        const user = await Auth.profile({ authorization })

        const workers = await prisma.worker.findMany({
            where: {
                userId: user.id
            }
        })

        const clusters = await prisma.cluster.findMany({
            where: {
                id: {
                    in: workers.map(worker => worker.clusterId)
                }
            }
        });

        res.cork(() => {
            res.writeHeader("content-type", "application/json");
            res.end(JSON.stringify(clusters));
        })
    } catch (error) {

        res.cork(() => {
            res.writeStatus("401").end("you must first login");
        })
    }

}