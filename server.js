const WebSocket = require('ws');
const server = new WebSocket.Server({ port: process.env.PORT || 8080 });

console.log("Server WebSocket jalan di port 8080...");

server.on('connection', (ws) => {
    console.log("Ada user konek!");

    ws.on('message', (message) => {
        const data = JSON.parse(message);

        // Logika Login Sederhana
        if (data.type === "login") {
            ws.send(JSON.stringify({
                type: "login_success",
                accountid: data.accountid,
                balance: 10000 // Kasih saldo demo $10,000
            }));
        }

        // Logika Request Data Chart (Simulasi)
        if (data.type === "getcandledata") {
            let fakeCandles = [];
            for (let i = 0; i < data.length; i++) {
                fakeCandles.push({
                    open: 100 + Math.random(),
                    high: 102 + Math.random(),
                    low: 98 + Math.random(),
                    close: 101 + Math.random(),
                    volume: Math.random() * 100
                });
            }
            ws.send(JSON.stringify({
                type: "updatecandledata",
                candledatastart: data.start,
                data: fakeCandles,
                currentsessionopenprice: 100
            }));
        }
    });

    // Kirim "Tick" Harga setiap 1 detik agar chart bergerak
    setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
                type: "tick",
                price: 100 + (Math.random() * 2 - 1),
                time: Date.now()
            }));
        }
    }, 1000);
});
