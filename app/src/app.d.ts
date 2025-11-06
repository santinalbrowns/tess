// See https://kit.svelte.dev/docs/types#app

import type { Hex } from "honeycomb-grid";

// for information about these interfaces
declare global {
    namespace App {
        // interface Error {}
        // interface Locals {}
        // interface PageData {}
        // interface Platform {}
    }

    interface Team {
        id: string;
        name: string;
        user: string;
    }

    interface Room {
        id: string;
        participants: Array<Participant>;
    }

    interface Box {
        width: number;
        height: number;
        top: number;
        left: number
    }

    interface Comb {
        id: string;
        label?: string;
        user: ObjectId,
        peer: string
    }

    interface Cell {
        id: string;
        user: User,
        pod: Pod,
        row: number;
        column: number;
        host: boolean;
    }

    interface User {
        id: string;
        firstname: string;
        lastname: string;
        email: string;
        color: string;
    }

    interface Workspace {
        id: string;
        name: string;
        color: string;
    }

    interface Project {
        id: string;
        name: string;
        color: string;
        pages?: Array<Task>;
    }

    interface Page {
        id: string;
        type: PageType;
        name: string;
    }

    type PageType = "tasks";

    interface Member {
        id: string;
        user: ObjectId;
        workspace: ObjectId;
        role: string;
    }

    interface ClientEventMessage<T = any> {
        token?: string;
        action: ClientEventAction;
        data: T;
    }

    interface ServerEventMessage<T = any> {
        action: ServerEventAction;
        data: T;
    }

    interface AudioInput {
        id: string;
        name: string;
    }

    interface Pod {
        id: string;
    }


    type ClientEventAction = "join" | "host" | "leave" | "collaborate";
    type ServerEventAction = "joined" | "error" | "status" | "left" | "comb-joined" | "comb-left";
}

export { };
