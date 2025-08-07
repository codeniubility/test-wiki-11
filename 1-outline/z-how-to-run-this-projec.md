## docker 拉取 redis/pg

参考 make file

```sh
make dev
```

访问: http://localhost:3000

## 帐号

通过下面的方式创建主帐号

```sh
yarn db:reset # 如果你已经创建过
yarn build:server && node build/server/scripts/seed.js yorkchan6228@gmail.com
```

在侧边栏的下面找到`invite people`，邀请其他人加入, 留意控制台的信息, 因为不会真的发邮件

````

## server 是怎么跑的

3000 端口

[backend] [api] info: [lifecycle] Listening on https://localhost:3000 / https://local.outline.dev:3000

访问会返回 index.html, 跟 idea-forge 相同的做法

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <title>Outline</title>
    <meta name="theme-color" content="#FFF" />
    <meta name="slack-app-id" content="A0XXXXXXX" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1.0, interactive-widget=resizes-content"
    />
    <meta name="color-scheme" content="light dark" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta
      name="description"
      content="A modern team knowledge base for your internal documentation, product specs, support answers, meeting notes, onboarding, &amp;amp; more…"
    />
    <meta name="darkreader-lock" />

    <link rel="manifest" href="/static/manifest.webmanifest" />
    <link rel="canonical" href="" data-react-helmet="true" />
    <link rel="preconnect" href="http://s3:4569" data-reactroot="" />
    <link
      rel="shortcut icon"
      type="image/png"
      href="/images/favicon-32.png"
      sizes="32x32"
    />
    <link
      rel="apple-touch-icon"
      type="image/png"
      href="/static/images/apple-touch-icon.png"
      sizes="192x192"
    />
    <link
      rel="search"
      type="application/opensearchdescription+xml"
      href="/opensearch.xml"
      title="Outline"
    />
    <style>
      @font-face {
        font-family: "Inter";
        font-display: swap;
        font-feature-settings: "ss03", "cv05";
        src: url("/fonts/Inter.var.woff2") format("woff2");
      }

      @font-face {
        font-family: "Inter";
        font-display: swap;
        font-feature-settings: "ss03", "cv05";
        font-style: italic;
        src: url("/fonts/Inter-italic.var.woff2") format("woff2");
      }

      body,
      html {
        margin: 0;
        padding: 0;
      }

      body {
        display: flex;
        width: 100%;
        height: 100%;
      }

      #root {
        flex: 1;
        min-height: 100%;
        width: 100%;
      }
    </style>
  </head>

  <body>
    <div id="root"></div>

    <script nonce="de9f36d6bde0afb4a6dee19f8cd0566d">
      window.env = {
        analytics: [],
        ENVIRONMENT: "development",
        URL: "http://localhost:3000",
        COLLABORATION_URL: "ws://localhost:3000",
        DEFAULT_LANGUAGE: "en_US",
        EMAIL_ENABLED: true,
        AWS_S3_ACCELERATE_URL: "",
        AWS_S3_UPLOAD_BUCKET_URL: "http://s3:4569",
        FILE_STORAGE_IMPORT_MAX_SIZE: 262144000,
        APP_NAME: "Outline",
        SLACK_CLIENT_ID: "get_a_key_from_slack",
        SLACK_APP_ID: "A0XXXXXXX",
      };
    </script>

    <script nonce="de9f36d6bde0afb4a6dee19f8cd0566d">
      if (
        window.localStorage &&
        window.localStorage.getItem("theme") === "dark"
      ) {
        var color = "#111319";
        document.querySelector("#root").style.background = color;
        document
          .querySelector('meta[name="theme-color"]')
          .setAttribute("content", color);
      }
    </script>
    <script type="module" nonce="de9f36d6bde0afb4a6dee19f8cd0566d">
      import RefreshRuntime from "http://localhost:3001/static/@react-refresh";
      RefreshRuntime.injectIntoGlobalHook(window);
      window.$RefreshReg$ = () => {};
      window.$RefreshSig$ = () => (type) => type;
      window.__vite_plugin_react_preamble_installed__ = true;
    </script>
    <script
      type="module"
      nonce="de9f36d6bde0afb4a6dee19f8cd0566d"
      src="http://localhost:3001/static/@vite/client"
    ></script>
    <script
      type="module"
      nonce="de9f36d6bde0afb4a6dee19f8cd0566d"
      src="http://localhost:3001/static/app/index.tsx"
    ></script>
  </body>
</html>
````

## app 是怎么跑的

vite, 3001 端口

参考[vite.config.ts](./vite.config.ts)

## 数据库表 + 模型定义

在`server/models`目录下, 每个文件是一个模型, 文件名是模型名, 文件内容是模型定义

```

## 官方文档

https://docs.getoutline.com/s/hosting/doc/local-development-5hEhFRXow7
```
