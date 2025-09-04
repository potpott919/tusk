// Load Tester with Live Chart
// Usage: node loadtest.js <url> <time_seconds> <threads>

const request = require("request");
const randomstring = require("randomstring");
const Chart = require("cli-chart");

if (process.argv.length < 5) {
    console.log("Usage: node loadtest.js <url> <time_seconds> <threads>");
    process.exit(0);
}

const url = process.argv[2];
const duration = parseInt(process.argv[3]);
const threads = parseInt(process.argv[4]);

let count = 0;
let lastCount = 0;
let start = Date.now();

function randomIp() {
    return `${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
}

function sendRequest() {
    const rand = randomstring.generate({ length: 10, charset: "abcdefghijklmnopqrstuvwxyz0123456789" });
    const ip = randomIp();

    const options = {
        url: url,
        headers: {
            "User-Agent": `LoadTester/${rand}`,
            "Accept": "*/*",
            "X-Forwarded-For": ip,
            "Origin": `http://${rand}.com`,
            "Referer": `http://test.com/${rand}`
        },
        timeout: 3000
    };

    request(options, (err, res, body) => {
        if (!err) {
            count++;
        }
    });
}

// Run threads
for (let i = 0; i < threads; i++) {
    const int = setInterval(sendRequest, 0);
    setTimeout(() => clearInterval(int), duration * 1000);
}

// Chart display
const chart = new Chart({
    xlabel: 'Time (s)',
    ylabel: 'Req/s',
    direction: 'y',
    height: 20,
    width: 50,
    lmargin: 10
});

const statInterval = setInterval(() => {
    let elapsed = (Date.now() - start) / 1000;
    let rps = count - lastCount;
    lastCount = count;

    console.clear();
    console.log(`URL: ${url}`);
    console.log(`Threads: ${threads}, Duration: ${duration}s`);
    console.log(`Total Sent: ${count}, Elapsed: ${elapsed.toFixed(1)}s`);
    chart.addBar(rps, 'green');
    chart.draw();
}, 1000);

setTimeout(() => {
    clearInterval(statInterval);
    console.log("\nLoad test finished!");
    console.log(`Total requests sent: ${count}`);
    process.exit(0);
}, duration * 1000 + 1500);
