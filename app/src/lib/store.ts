import Peer from "peerjs";
import { writable, type Writable } from "svelte/store";

export const cells: Writable<Array<Cell>> = writable<Array<Cell>>([
    {
        id: '1',
        pod: { id: '1' },
        row: 3,
        column: 3,
        host: true,
        user: {
            id: "1",
            firstname: "Santinal",
            lastname: "Browns",
            email: "santinalbrowns@gmail.com",
            color: "#d783ff",
        }
    },
    {
        id: '2',
        pod: { id: '1' },
        row: 3,
        column: 4,
        host: false,
        user: {
            id: "1",
            firstname: "Asantie",
            lastname: "Kuseka",
            email: "asantikuseka@gmail.com",
            color: "#ED696F",
        }
    },
    {
        id: '3',
        pod: { id: '3' },
        row: 5,
        column: 4,
        host: false,
        user: {
            id: "1",
            firstname: "Jayne",
            lastname: "Malako",
            email: "jaynemalako@gmail.com",
            color: "#F39200",
        }
    },
    {
        id: '4',
        pod: { id: '3' },
        row: 6,
        column: 4,
        host: false,
        user: {
            id: "1",
            firstname: "Kendra",
            lastname: "Browns",
            email: "kendrabrowns@gmail.com",
            color: "#CA9E67",
        }
    },
    {
        id: '5',
        pod: { id: '4' },
        row: 1,
        column: 1,
        host: false,
        user: {
            id: "1",
            firstname: "Jane",
            lastname: "Doe",
            email: "janedoe@gmail.com",
            color: "#419cff",
        }
    },
    {
        id: '6',
        pod: { id: '3' },
        row: 7,
        column: 4,
        host: false,
        user: {
            id: "1",
            firstname: "Tadala",
            lastname: "Nchembe",
            email: "tadala@gmail.com",
            color: "#28cd41",
        }
    },
    {
        id: '7',
        pod: { id: '3' },
        row: 6,
        column: 5,
        host: true,
        user: {
            id: "1",
            firstname: "Molly",
            lastname: "Bills",
            email: "tadala@gmail.com",
            color: "#55bef0",
        }
    },
    {
        id: '7',
        pod: { id: '3' },
        row: 6,
        column: 5,
        host: true,
        user: {
            id: "1",
            firstname: "Molly",
            lastname: "Bills",
            email: "tadala@gmail.com",
            color: "#55bef0",
        }
    },
]);