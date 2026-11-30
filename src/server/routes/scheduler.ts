import { Hono } from "hono";
import { createPost } from "../core/post";
import { TaskResponse } from "@devvit/web/server";

export const scheduler = new Hono();

scheduler.post('/daily-post', async(c) => {
  try {
    await createPost();
    return c.json<TaskResponse>({}, 200)
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<TaskResponse>({}, 400)
  }
})