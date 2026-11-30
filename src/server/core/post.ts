import { reddit } from '@devvit/web/server';
import { todayDate } from '../routes/gameStore';

const date = todayDate();

export const createPost = async () => {
  return await reddit.submitCustomPost({
    title: `naturejs ${date}`,
    postData: { date }
  });
};
