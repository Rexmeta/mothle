import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core';

export const inquiries=sqliteTable('inquiries',{
  requestId:text('request_id').primaryKey(),
  receivedAt:integer('received_at').notNull(),
  status:text('status').notNull().default('new'),
  followUp:text('follow_up'),
  preferredAt:integer('preferred_at'),
  timezone:text('timezone'),
  meetingAt:integer('meeting_at'),
  note:text('note'),
  revision:integer('revision').notNull().default(0),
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
