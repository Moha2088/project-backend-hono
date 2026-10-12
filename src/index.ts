import { Hono } from 'hono'
import { supabaseMiddleware } from './auth/supabase.middleware'
import { AppEnv } from './env'
import { secureHeaders } from 'hono/secure-headers'
import { Scalar } from '@scalar/hono-api-reference'

const app = new Hono<AppEnv>()

app.use("*", supabaseMiddleware())
app.use(secureHeaders())

app.get("/docs", Scalar({ url: "/docs"}))

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

export default app
