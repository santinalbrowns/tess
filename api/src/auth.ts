import Color from "./color";
import JWT from "./jwt";
import prisma from "./prisma";
import * as bcrypt from 'bcrypt';
import { V4 as paseto } from "paseto";

export enum Role {
    OWNER = "owner"
}

class Auth {
    public static async signin(email: string, password: string): Promise<string> {
        const user = await prisma.user.findUnique({
            where: { email: email }
        })

        if (!user) {
            throw Error("Your email is invalid");
        }

        const valid = await bcrypt.compare(password, user.password);

        if (!valid) {
            throw Error("Your password is invalid");
        }

        const token = JWT.sign(
            { sub: user.id },
            { expiresIn: process.env.ATLT }
        );

        //const token = paseto.sign({ sub: user.id }, process.env.PRIVATE_KEY1 as string);

        return token;
    }

    public static async signup(email: string, password: string, username?: string) {

        const salt = await bcrypt.genSalt(10);

        const hash = await bcrypt.hash(password, salt);

        const result = await prisma.user.findUnique({
            where: { email: email }
        });

        if (result) {
            throw Error("Email already exists");
        }

        const color = new Color();

        const user = await prisma.user.create({
            data: {
                email: email,
                username: username,
                password: hash,
                color: color.gen()
            }
        });

        return this.signin(user.email, password)
    }

    public static async profile({ cookie, authorization }: { cookie?: string, authorization?: string }) {
        try {

            const token = cookie?.replace(/^token=/i, "") ?? authorization?.replace(/^bearer/i, "").trim();

            if (!token) {
                throw new Error("Token not available")
            }

            const { payload } = JWT.verify(token) as any;

            //const payload: any = paseto.verify(token, process.env.PUBLIC_KEY1 as string)

            const user = await prisma.user.findFirstOrThrow({
                where: { id: payload.sub },
                select: { id: true, color: true, email: true, username: true }
            });

            return user;
        } catch (error) {

            console.log(error)
            throw new Error("Forbiden");
        }

    }

    public static async guard(authorization: string, ...roles: Role[]) {

        const titles = new Set(roles);


        /* const user = await this.profile(authorization);

        const worker = await prisma.worker.findFirstOrThrow({
            where: { userId: user.id }
        }) */

        /* if (titles.has(Role.ADMIN)) {
            if (user.role === 'admin') {
                return;
            }

        }

        if (titles.has(Role.STUDENT)) {
            if (user.role === "student") {
                return;
            }

        } */

        throw Error("Forbiden");

    }
}

export default Auth;