export interface BlogComment {
  author: string;
  text: string;
  date: string;
}

export interface Post {
  title: string;
  date: string;
  author: string;
  body: string;
  slug?: string;
  comments?: BlogComment[];
}
