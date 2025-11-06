import { HttpRequest, HttpResponse } from "uWebSockets.js";
import { ValidationError, mixed, number, object, string } from "yup";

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
                    role: Role.OWNER,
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

export async function inviteWorker(res: HttpResponse, req: HttpRequest) {

    const authorization = req.getHeader("authorization");

    const schema = object({
        id: string().required(),
        email: string().email().required(),
        role: mixed().oneOf(["owner"] as const).defined().required()
    });

    resolve(res, async (data) => {

        try {

            const body = await schema.validate(data);

            const user = await Auth.profile({ authorization });

            const personel = await prisma.user.findUniqueOrThrow({ where: { email: body.email } })

            const cluster = await prisma.cluster.findFirstOrThrow({ where: { id: body.id } })

            const worker = await prisma.worker.findFirstOrThrow({ where: { userId: user.id, clusterId: cluster.id, role: Role.OWNER } })

            let invite = await prisma.invite.findFirst({ where: { userId: personel.id, clusterId: cluster.id } })

            if (!invite) {
                invite = await prisma.invite.create({
                    data: {
                        clusterId: cluster.id,
                        userId: personel.id,
                        role: body.role.toString(),
                        status: "pending"
                    }
                })
            }

            res.cork(() => {
                res.writeHeader('content-type', 'application/json');
                res.end(JSON.stringify(invite));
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

export async function joinWorker(res: HttpResponse, req: HttpRequest) {

    const authorization = req.getHeader("authorization");

    const schema = object({
        id: string().required()
    });

    resolve(res, async (data) => {

        try {

            const body = await schema.validate(data);

            const user = await Auth.profile({ authorization });

            const invite = await prisma.invite.findFirstOrThrow({ where: { id: body.id, userId: user.id } })

            const cluster = await prisma.cluster.findFirstOrThrow({ where: { id: invite.clusterId } })

            let worker = await prisma.worker.findFirst({ where: { userId: invite.userId, clusterId: invite.clusterId } })

            if (worker) {
                throw new Error("Already joined the cluster")
            }

            worker = await prisma.worker.create({
                data: {
                    userId: user.id,
                    clusterId: cluster.id,
                    role: invite.role,
                }
            });

            res.cork(() => {
                res.writeHeader('content-type', 'application/json');
                res.end(JSON.stringify(worker));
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