import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core';

export const inquiries=sqliteTable('inquiries',{
  requestId:text('request_id').primaryKey(),
  receivedAt:integer('received_at').notNull(),
  status:text('status').notNull().default('new'),
  locale:text('locale').notNull(),
  intent:text('intent').notNull(),
  solution:text('solution'),
  plan:text('plan'),
  company:text('company').notNull(),
  teamSize:text('team_size').notNull(),
  name:text('name').notNull(),
  email:text('email').notNull(),
  message:text('message').notNull(),
  campaign:text('campaign').notNull(),
  consent:integer('consent').notNull(),
  digest:text('digest').notNull()
});
