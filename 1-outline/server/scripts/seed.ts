console.log("seeding---");

import "./bootstrap";
import { UserRole } from "@shared/types";
import { parseEmail } from "@shared/utils/email";
import teamCreator from "@server/commands/teamCreator";
import env from "@server/env";
import { Team, User } from "@server/models";
import { sequelize } from "@server/storage/database";

const email = process.argv[2];

export default async function main(exit = false) {
  try {
    console.log("Checking team count...");

    const teamCount = await Team.count();
    if (teamCount === 0) {
      const name = parseEmail(email).local;
      const result = await sequelize.transaction(async (transaction) => {
        const team = await teamCreator({
          name: "Wiki",
          subdomain: "wiki",
          authenticationProviders: [],
          transaction,
          ip: "127.0.0.1",
        });

        console.log("team created---");

        // 创建管理员用户
        const adminUser = await User.create(
          {
            teamId: team.id,
            name,
            email,
            role: UserRole.Admin,
          },
          {
            transaction,
          }
        );

        console.log("admin user created---");

        // 批量创建用户 1@qq.com 到 10@qq.com
        const users = [];
        for (let i = 1; i <= 10; i++) {
          const user = await User.create(
            {
              teamId: team.id,
              name: `User ${i}`,
              email: `${i}@qq.com`,
              role: UserRole.Member,
            },
            {
              transaction,
            }
          );
          users.push(user);
        }
        console.log("users created---");

        return { adminUser, users };
      });

      console.log(
        "✅ Seed done – Admin sign-in link:",
        `${
          env.URL
        }/auth/email.callback?token=${result.adminUser.getEmailSigninToken()}`
      );
      console.log(
        `✅ Created ${result.users.length} additional users (1@qq.com - 10@qq.com)`
      );
    } else {
      console.log("Team already exists, aborting");
    }
  } catch (error) {
    console.error("Error seeding:", error);
  } finally {
    console.log("finally---");
    if (exit) {
      process.exit(0);
    }
  }
}

if (process.env.NODE_ENV !== "test") {
  void main(true);
}
