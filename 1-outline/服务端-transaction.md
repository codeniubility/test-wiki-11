## transaction: 数据库事务

- transaction 的作用?
- outline 中有哪些用到了 transaction?
- nestjs + prisma 有哪些现成的实现包?

https://deepwiki.com/search/apitransaction_721ae1a8-dc58-46e9-a959-068dfcac704a

## Update

这种渐进式实现方法在实际开发中很常见，特别是在团队资源有限的情况下。关键是在设计阶段就考虑到事务需求，使代码结构便于后期添加事务支持。在 Outline 项目中，事务机制是通过中间件实现的，这种方式可以在不大幅修改业务逻辑的情况下添加事务支持。

## 什么是数据库事务？

数据库事务是一组操作，它们要么全部成功执行，要么全部不执行。事务具有 ACID 特性：

原子性(Atomicity) - 事务中的所有操作要么全部完成，要么全部失败
一致性(Consistency) - 事务将数据库从一个一致状态转变为另一个一致状态
隔离性(Isolation) - 并发执行的事务之间不会互相影响
持久性(Durability) - 一旦事务提交，其结果将永久保存

## Outline 中使用事务的功能

Outline 项目中有许多功能使用了数据库事务，以确保数据一致性。以下是主要的功能：

文档操作
文档归档：当归档文档时，需要从集合结构中移除文档并更新文档状态 documents.ts:1374-1395

文档发布：将草稿文档发布为正式文档，包括更新文档状态和添加到集合结构中 Document.ts:923-975

文档取消发布：将文档从已发布状态转为草稿状态 Document.ts:1000-1035

文档删除：删除文档及其相关数据 Document.ts:1112-1140

文档移动：在集合间或集合内移动文档 documentMover.ts:38-68

集合操作
集合移动：调整集合的顺序

更新集合中的文档结构：当文档结构变化时更新集合 Collection.ts:724-760

用户和权限管理
用户通知设置：更新用户的通知偏好

组和用户成员管理：添加/移除用户或组的权限 UserMembership.ts:384-410 GroupMembership.ts:404-430

评论操作
评论解决：将评论标记为已解决 comments.ts:297-329
数据导入/迁移
数据库迁移：在数据库架构更新时使用事务

数据导入：导入外部数据时使用事务 ImportTask.ts:312-367

文档复制
文档复制：复制文档及其内容 documentDuplicator.test.ts:14-21
通知和订阅管理
通知退订：处理用户退订通知

## Nestjs + prisma 有哪些现成的?

article

- https://dev.to/kenfdev/cross-module-transaction-with-prisma-5d08

papckages

- https://www.npmjs.com/package/@nestjs-cls/transactional

  - 下载量比较多, 周 20000 多的下载量
  - https://docs.callgent.com/blog/nestjs+prisma-transaction-propagation-and-test-rollback-and-tenancy

- https://github.com/takeny1998/nestjs-prisma-transactional
  - 周下载量 4
