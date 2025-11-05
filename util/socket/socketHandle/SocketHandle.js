import { styleConsole } from "../../helper.js";

// export const SocketServer = async (socket, io) => {
//     let online = []


//     socket.on("disconnect", () => {
//         console.log("USER DISCONNECTED - ", socket.id);
//     });

//     socket.on("join_room", (data) => {
//         // styleConsole("🚀 ~ SocketHandle.js:11 ~ socket.on ~ data:", "data", data)


//         socket.join(data);

//         online.push({
//             userId: data.userId,
//             name: data.name,
//             roomId: data.roomId,
//             socketId: socket.id
//         })
//     });

//     console.log("🚀 ~ SocketHandle.js:5 ~ SocketServer ~ online:", online)


//     socket.on("send_message", (data) => {
//         console.log("MESSAGE RECEIVED - ", data);
//         io.emit("receive_message", data);
//     });

// }




let online = [];

export const SocketServer = async (socket, io) => {
    socket.on("disconnect", () => {
        console.log("USER DISCONNECTED - ", socket.id);
        // Optional: remove disconnected user from online list
        online = online.filter(user => user.socketId !== socket.id);
    });

    socket.on("join_room", (data) => {
        socket.join(data.roomId);

        const alreadyExists = online.find(user => user.userId === data.userId);
        if (!alreadyExists) {
            online.push({
                userId: data?.userId,
                name: data?.name,
                roomId: data?.roomId,
                socketId: socket.id
            });
        }

        // console.log("🚀 ~ Updated Online List:", online);

        socket.emit("all_Online_user", online);

    });

    socket.on("send_message", (data) => {
        console.log("MESSAGE RECEIVED - ", data);
        io.emit("receive_message", data);
    });
};
