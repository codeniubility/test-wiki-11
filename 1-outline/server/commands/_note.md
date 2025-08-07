> 在当前项目中， server/commands 文件夹中的文件可以看作是类似于 NestJS 中的 services 。这些文件定义了特定的业务逻辑，例如文档的移动、创建、更新等操作。这些逻辑通常会与数据库进行交互，并且可能会被其他模块或控制器调用。

在 server/commands 文件夹中，包含了一系列用于处理不同操作的命令文件。这些命令文件通常用于执行特定的业务逻辑或操作，例如创建、更新、删除文档或团队，处理用户订阅，导出集合等。以下是一些文件的用途概述：

1. teamCreator.ts : 用于创建团队。
2. revisionCreator.ts : 用于创建文档的修订版本。
3. documentCreator.ts : 用于创建新文档。
4. documentImporter.test.ts : 测试文档导入功能。
5. pinCreator.ts : 用于创建文档的固定。
6. teamProvisioner.ts : 用于团队的预配置。
7. documentUpdater.ts : 用于更新文档属性。
8. subscriptionCreator.ts : 用于创建用户对文档的订阅。
9. userSuspender.ts : 用于暂停用户。
10. teamDestroyer.ts : 用于删除团队。
11. accountProvisioner.ts : 用于账户的预配置。
12. documentMover.ts : 用于移动文档。
13. userUnsuspender.ts : 用于解除用户暂停。
14. collectionDestroyer.ts : 用于删除集合。
15. collectionExporter.ts : 用于导出集合。
16. teamUpdater.ts : 用于更新团队信息。
17. documentDuplicator.ts : 用于复制文档。
18. documentLoader.ts : 用于加载文档。
19. documentCollaborativeUpdater.ts : 用于更新协作文档。
    这些文件通过定义不同的函数和类型来实现特定的功能，并且通常会与数据库进行交互以存储和检索数据。
