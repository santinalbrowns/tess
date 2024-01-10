import { HttpRequest, HttpResponse } from "uWebSockets.js";
import { ValidationError, number, object, string } from "yup";

import resolve from "../parser";
import Auth from "../auth";

export function signup(res: HttpResponse, req: HttpRequest) {

    

    const schema = object({
        password: string().required(),
        email: string().email().required()
    });

    resolve(res, async (data) => {

        try {

            const body = await schema.validate(data);

            const token = await Auth.signup(body.email, body.password);

            res.cork(() => {
                res.writeHeader('content-type', 'application/json');
                res.end(JSON.stringify({ token }))
            })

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

export function signin(res: HttpResponse, req: HttpRequest) {
    const schema = object({
        email: string().email().required(),
        password: string().required()
    });

    resolve(res, async (data) => {

        try {
            const body = await schema.validate(data);

            const token = await Auth.signin(body.email, body.password);

            res.cork(() => {
                res.writeHeader('content-type', 'application/json');
                res.end(JSON.stringify({ token }))
            })

        } catch (error) {
            res.cork(() => {
                if (error instanceof ValidationError) {
                    return res.writeStatus("400").end(error.message);
                }

                if (error instanceof Error) {
                    return res.writeStatus("401").end(error.message);
                }

                return res.writeStatus("500").end(JSON.stringify(error));
            })
        }

    }, () => {

    })
}