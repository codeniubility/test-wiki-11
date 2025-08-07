## server 目录结构概述

> https://deepwiki.com/search/server-presenter-routes_a9b8dc50-a73c-4b3b-8f77-9ee7ac4631e7

1. routes 文件夹
   routes 文件夹负责处理所有 HTTP 路由和请求处理逻辑，是应用的主要入口点。它包含以下子文件夹：

api: 处理所有 API 请求，按资源类型组织（如 documents、collections、shares 等） index.ts:45-49

auth: 处理所有身份验证相关的路由，如 OAuth 提供商路由、身份验证重定向等 index.ts:24-27

routes 文件夹中的主要文件：

index.ts: 配置主要路由，包括静态资源、共享文档和应用程序入口点 index.ts:29-33

app.ts: 处理应用程序渲染，包括服务器端渲染和共享文档渲染 app.ts:46-59

embeds.ts: 处理嵌入式内容的渲染，如 GitHub、GitLab 等外部服务的嵌入 index.ts:130-133

2. presenters 文件夹
   presenters 文件夹包含用于格式化和准备数据以供 API 响应的函数。这些函数将内部数据模型转换为适合客户端使用的格式。

主要的 presenter 函数包括：

presentDocument: 格式化文档数据以供 API 响应 documents.ts:58-60

presentCollection: 格式化集合数据 collections.ts:32-38

presentShare: 格式化共享数据 shares.ts:10

presentUser: 格式化用户数据 documents.ts:63

presentPolicies: 格式化权限策略数据 documents.ts:59-60

3. models 文件夹
   models 文件夹包含数据库模型定义，使用 Sequelize ORM。这些模型定义了数据结构和关系。

主要模型包括：

Document: 文档模型，包含文档内容、元数据和关系 documents.ts:38-41

Collection: 集合模型，用于组织文档 documents.ts:39-40

User: 用户模型 documents.ts:44-45

Share: 共享模型，用于文档共享 shares.ts:8

models 文件夹还包含 helpers 子文件夹，提供模型相关的辅助功能：

DocumentHelper: 提供文档相关的辅助方法 documents.ts:53

SearchHelper: 提供搜索相关的辅助方法 documents.ts:55

4. middlewares 文件夹
   middlewares 文件夹包含 Koa 中间件，用于处理请求和响应。

主要中间件包括：

authentication: 处理用户身份验证 documents.ts:32

pagination: 处理分页请求 documents.ts:77

validate: 验证请求数据 documents.ts:36

transaction: 处理数据库事务 documents.ts:35

rateLimiter: 限制请求频率 documents.ts:34

5. services 文件夹
   services 文件夹包含核心服务，这些服务可以通过配置启用或禁用。

主要服务包括：

web: 处理 Web 应用程序服务，包括内容安全策略、静态资源和服务器渲染 web.ts:52-54

api: 处理 API 服务 web.ts:77-78

6. commands 文件夹
   commands 文件夹包含业务逻辑命令，遵循命令模式。这些命令封装了复杂的业务操作。

主要命令包括：

documentCreator: 创建文档 documents.ts:18

documentUpdater: 更新文档 documents.ts:23

documentMover: 移动文档 documents.ts:21

documentPermanentDeleter: 永久删除文档 documents.ts:22

7. utils 文件夹
   utils 文件夹包含各种实用工具函数和辅助类。

主要工具包括：

authentication.ts: 身份验证相关工具

opensearch.ts: OpenSearch 相关工具 index.ts:16

startup.ts: 启动相关工具 index.ts:17

passport.ts: Passport 身份验证相关工具 documents.ts:75

8. policies 文件夹
   policies 文件夹包含授权策略，用于确定用户是否有权执行特定操作。

主要功能包括：

authorize: 检查用户是否有权执行操作 documents.ts:57

can/cannot: 检查用户权限 documents.ts:57

9. static 文件夹
   static 文件夹包含静态资源，如 HTML 模板。

主要文件包括：

index.html: 应用程序的 HTML 模板 10. typings 文件夹
typings 文件夹包含 TypeScript 类型定义。

11. queues 文件夹
    queues 文件夹包含后台任务队列定义，用于处理异步操作。

主要任务包括：

DocumentImportTask: 处理文档导入 documents.ts:67-69

EmptyTrashTask: 清空垃圾箱 documents.ts:70

12. storage 文件夹
    storage 文件夹包含文件存储相关的代码。

主要组件包括：

FileStorage: 处理文件存储 documents.ts:71
总结
Outline 的服务器端架构采用了模块化设计，将不同功能分散到专门的文件夹中。这种组织方式使代码更易于维护和扩展。主要组件包括路由处理（routes）、数据表示（presenters）、数据模型（models）、中间件（middlewares）、服务（services）和业务逻辑命令（commands）。

## Model 层

> 先从 model 层开始分析, 作者是如何基于 koa + pg + sequelize 进行设计的, 如果我有一个 nestjs + prisma + pg 的项目, 如何设计 model 层

参考: https://deepwiki.com/search/server-presenter-routes_a9b8dc50-a73c-4b3b-8f77-9ee7ac4631e7#2

PS: prisma 已经把 outline 中 model 文件夹的本来要实现的功能抽象好了, 不再需要写那么多的内容了

参考: https://deepwiki.com/search/server-presenter-routes_a9b8dc50-a73c-4b3b-8f77-9ee7ac4631e7#3

## Presenter

> 分析下 presenter 层的作用, 同样, 我用 nestjs + prisma + zod-prisma-types(prisma generator) + pg + zod + nestjs-zod 实现, 还需要这层吗, 请用中文分析?

个人答案: 暂时不需要, 等复杂了再说

参考: https://deepwiki.com/search/server-presenter-routes_a9b8dc50-a73c-4b3b-8f77-9ee7ac4631e7#5

## Commands

> 分析下 commands 文件夹, 与 model, presenter 的关系是什么? 同样, 我用 nestjs + prisma + zod-prisma-types(prisma generator) + pg + zod + nestjs-zod 实现, 该如何实现?

参考: https://deepwiki.com/search/server-presenter-routes_a9b8dc50-a73c-4b3b-8f77-9ee7ac4631e7#6

> 在当前项目中， server/commands 文件夹中的文件可以看作是类似于 NestJS 中的 services 。这些文件定义了特定的业务逻辑，例如文档的移动、创建、更新等操作。这些逻辑通常会与数据库进行交互，并且可能会被其他模块或控制器调用。

### Commands 层与 Presenter 层的关系

Commands 执行业务逻辑后返回模型实例，然后 Presenter 层负责将这些模型实例转换为适合 API 响应的格式。

在 Outline 的路由处理中，通常的流程是：
路由处理函数接收请求
调用相应的 Command 执行业务逻辑
使用 Presenter 格式化 Command 返回的结果
返回格式化后的响应

```ts
router.post('documents.create', async (ctx) => {
  const document = await documentCreator({ ... });
  ctx.body = {
    data: presentDocument(ctx, document),
    policies: presentPolicies(user, [document])
  };
});
```

#### documentCreator

https://deepwiki.com/search/server-presenter-routes_a9b8dc50-a73c-4b3b-8f77-9ee7ac4631e7#8

## Routers

有趣的发现: outline 只用 post, get, 而且没那么 restful, 比如 "teams.requestDelete", 不会有/workspace/:id/teams/requestDelete 这种路由

> 原来这种风格叫 “ RPC (Remote Procedure Call) 风格的 API 设计”

see: https://deepwiki.com/search/server-presenter-routes_a9b8dc50-a73c-4b3b-8f77-9ee7ac4631e7#10

https://deepwiki.com/search/outlinepost-request-url-httplo_c8bdfd03-e514-44d8-a385-3ba6e2ca4523

### 业务逻辑

- 简单的逻辑, 直接写在 router 下, 比如 document.create
- 复杂的逻辑, 放到 commands 下, 比如 documentMover

> 启示: 简单的逻辑写在 document.service 中, 复杂的逻辑比如移动, 写到 move-document.service.ts 中
