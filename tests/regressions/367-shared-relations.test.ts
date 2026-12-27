import { z } from 'zod'
import { Collection } from '#/src/collection.js'

it('preserves nested relations when two fields reference the same record', async () => {
  const profileSchema = z.object({ id: z.string() })
  const userSchema = z.object({ id: z.string(), profile: profileSchema })
  const postSchema = z.object({ author: userSchema, editor: userSchema })

  const profiles = new Collection({ schema: profileSchema })
  const users = new Collection({ schema: userSchema })
  const posts = new Collection({ schema: postSchema })

  users.defineRelations(({ one }) => ({ profile: one(profiles) }))
  posts.defineRelations(({ one }) => ({
    author: one(users),
    editor: one(users),
  }))

  const profile = await profiles.create({ id: '1' })
  const user = await users.create({ id: '1', profile })
  const post = await posts.create({ author: user, editor: user })

  expect(post.author.profile).toEqual(profile)
  expect(post.editor.profile).toEqual(profile)
})
