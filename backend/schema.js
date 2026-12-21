const { sqliteTable, text, integer } = require('drizzle-orm/sqlite-core')
const spaces = sqliteTable('thread_spaces', {
 id: text('id').primaryKey(),
 revision: integer('revision').notNull(),
 state: text('state').notNull(),
 updated: integer('updated').notNull()
})
module.exports={spaces}
