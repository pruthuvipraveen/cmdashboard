import { pgTable, serial, integer, text, timestamp, boolean, unique } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const contentSamples = pgTable('content_samples', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  type: text('type').notNull().default('story'),
  content: text('content').notNull(),
  genre: text('genre'),
  tags: text('tags'),
  source: text('source'),
  imagePath: text('image_path'),
  imagePrompt: text('image_prompt'),
  brandId: integer('brand_id').references(() => brands.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const brands = pgTable('brands', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  color: text('color').notNull().default('#ef4c4a'),
  tone: text('tone'),
  audience: text('audience'),
  brandDos: text('brand_dos'),
  brandDonts: text('brand_donts'),
  defaultLanguage: text('default_language').default('en'),
  defaultImageStyleId: text('default_image_style_id'),
  defaultVideoStyleId: text('default_video_style_id'),
  createdBy: integer('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const brandMembers = pgTable('brand_members', {
  id: serial('id').primaryKey(),
  brandId: integer('brand_id').notNull().references(() => brands.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  unique().on(table.brandId, table.userId),
])

export const generatedContent = pgTable('generated_content', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  brandId: integer('brand_id').references(() => brands.id),
  type: text('type').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  promptUsed: text('prompt_used'),
  model: text('model'),
  settings: text('settings'),
  tokensUsed: integer('tokens_used'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const userSettings = pgTable('user_settings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().unique().references(() => users.id),
  openaiApiKey: text('openai_api_key'),
  deepseekApiKey: text('deepseek_api_key'),
  anthropicApiKey: text('anthropic_api_key'),
  geminiApiKey: text('gemini_api_key'),
  ollamaBaseUrl: text('ollama_base_url').default('http://localhost:11434'),
  ollamaModel: text('ollama_model'),
  useLocalModel: boolean('use_local_model').notNull().default(false),
  defaultModel: text('default_model').default('gpt-4o-mini'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const customStyles = pgTable('custom_styles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  name: text('name').notNull(),
  type: text('type').notNull(), // 'image' | 'video'
  category: text('category').notNull(),
  description: text('description').notNull().default(''),
  prompt: text('prompt'),
  bibleHint: text('bible_hint'),
  keywords: text('keywords'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
