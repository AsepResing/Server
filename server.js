const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;
const wss = new WebSocket.Server({ port: PORT });

let users = {};
let price = 50000;

// Harga bergerak realtime
setInterval(() => {
    price += (Math.random() - 0.5) * 50;

    broadcast({
        type: "price_update",
        price: price.toFixed(2)
    });

}, 1000);

function broadcast(data) {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
}

wss.on("connection", (ws) => {

    ws.on("message", (message) => {
        const data = JSON.parse(message);

        // LOGIN
        if (data.type === "login") {

            if (!users[data.username]) {
                users[data.username] = {
                    balance: 10000,
                    position: null
                };
            }

            ws.username = data.username;

            ws.send(JSON.stringify({
                type: "login_success",
                balance: users[data.username].balance
            }));
        }

        // BUY
        if (data.type === "buy") {
            const user = users[ws.username];
            user.position = {
                type: "buy",
                entry: price
            };
        }

        // SELL
        if (data.type === "sell") {
            const user = users[ws.username];
            user.position = {
                type: "sell",
                entry: price
            };
        }

        // CLOSE
        if (data.type === "close") {
            const user = users[ws.username];

            if (user.position) {
                let profit = 0;

                if (user.position.type === "buy") {
                    profit = price - user.position.entry;
                } else {
                    profit = user.position.entry - price;
                }

                user.balance += profit;
                user.position = null;

                ws.send(JSON.stringify({
                    type: "balance_update",
                    balance: user.balance.toFixed(2)
                }));
            }
        }

        // ADMIN UPDATE SALDO
        if (data.type === "admin_update" && data.adminKey === "12345") {
            if (users[data.target]) {
                users[data.target].balance = data.newBalance;

                broadcast({
                    type: "admin_notice",
                    message: "Balance updated"
                });
            }
        }

    });

});

console.log("Server running on port " + PORT);