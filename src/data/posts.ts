// Community posts from Ask the Community feature.
// Later this can come from Supabase instead.

// Topics a post can have. Used for the filter chips on a community page and
// the topic picker on New Post, so the two always match.
export const POST_TOPICS = ["Logistics", "Paperwork", "Serving", "Fees", "Other"];

export type Post = {
  id: string;
  authorId: string;
  authorName: string;
  groupId: string;
  groupName: string;
  content: string;
  topic: string;
  timestamp: Date;
  likes: number;
  comments: number;
  liked?: boolean;
  saved?: boolean;
};

const SAMPLE_POSTS: Post[] = [
  {
    id: "post-1",
    authorId: "user-flower64",
    authorName: "flower64",
    groupId: "california-divorce",
    groupName: "California Divorce",
    content:
      "Make sure to bring a copy of your paperwork. The clerk checks it at the window before you get a number.",
    topic: "Logistics",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    likes: 12,
    comments: 4,
  },
  {
    id: "post-2",
    authorId: "user-flower65",
    authorName: "flower65",
    groupId: "california-divorce",
    groupName: "California Divorce",
    content:
      "Has anyone requested a fee waiver in San Francisco County? Looking for tips on the process and what documents to include.",
    topic: "Logistics",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    likes: 12,
    comments: 4,
  },
  {
    id: "post-3",
    authorId: "user-flower66",
    authorName: "flower66",
    groupId: "california-divorce",
    groupName: "California Divorce",
    content:
      "Make sure to bring a copy of your paperwork. The clerk checks it at the window before you get a number.",
    topic: "Paperwork",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    likes: 12,
    comments: 4,
  },
];

export function getPost(id: string | undefined): Post | undefined {
  return SAMPLE_POSTS.find((post) => post.id === id);
}

export function getPostsByGroup(groupId: string): Post[] {
  return SAMPLE_POSTS.filter((post) => post.groupId === groupId);
}

export function addPost(post: Post): void {
  SAMPLE_POSTS.unshift(post);
}
