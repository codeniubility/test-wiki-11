# outline service 下面有 5 个文件夹

启动命令

```ts
"dev": "NODE_ENV=development yarn concurrently -n api,collaboration  -c \"blue,magenta\" \"node --inspect=127.0.0.1:9444 build/server/index.js --services=cron,collaboration,websockets,admin,web,worker\"",
```
