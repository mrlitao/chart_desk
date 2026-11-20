const http = require('http');
const {random, randomHexColor} = require("./utils");

const PORT = 30001;

const genData = (count = 1) => {
    const data = Array.from({length: 5}, (_, index) => {
        return {
            id: `${count}-${index}`,
            code: `code_${index}`,
            status: Boolean(random(2)),
            voltage: "voltage1" + random(100),
            property_text: "propertyText" + random(10),
            property_bool: Boolean(random(2)),
            property_color: randomHexColor(),
            property_textColor: randomHexColor(),
            property_backdrop: randomHexColor(),
            property_rotate: random(360),
            property_disabled: Boolean(random(2)),
            property_visible: Boolean(random(2))
        }
    });
    const lines = Array.from({length: 5}, (_, index) => {
        const status = Boolean(random(2));
        return {
            id: `${count}-${index}`,
            line: `line_${index}`,
            open: status,
            openText: status ? "开启" : "关闭",
        }
    })
    data.push(...lines);
    console.log({data, lines})
    return data;
}

const APIS = {
    "/"(req, res) {
        res.writeHead(200, {'Content-Type': 'application/json'});
        res.write(JSON.stringify({data: {a: 1}}));
        res.end();
    },
    "/events"(req, res) {
        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Access-Control-Allow-Origin': '*',
        })

        // 立即发送一个注释，保持连接活跃
        res.write(':connected\n\n');
        let count = 0;
        const intervalId = setInterval(() => {
            count++;
            const data = genData(count);

            res.write(`data: ${JSON.stringify(data)}\n\n`, "utf-8");
            if (count > 100) {
                clearInterval(intervalId);
                res.write(`event: close \n data: {"message": "stream ended"}\n\n`);
                res.end();
            }
        }, 3000)

        req.on('close', () => {
            clearInterval(intervalId);
            console.log('Client disconnected');
        });
    },
    "/data"(req, res) {
        res.writeHead(200, {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Access-Control-Allow-Origin': '*',
        });
        res.write(JSON.stringify(genData(1)));
        res.end();
    }
}

const server = http.createServer((req, res) => {
    const {url} = req;
    const api = APIS[url]
    if (!api) {
        res.writeHead(404, {'Content-Type': 'text/plain'});
        res.end('404 Not Found');
        return
    }
    console.log({api, url});
    api(req, res);
});

server.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
})