import type { BlogPost } from './blog';
import { PORTFOLIO_POSTS_PART_1 } from './portfolioPostsPart1';
import { PORTFOLIO_POSTS_PART_2 } from './portfolioPostsPart2';
import { PORTFOLIO_POSTS_PART_3 } from './portfolioPostsPart3';

export const PORTFOLIO_BLOG_POSTS: BlogPost[] = [
  ...PORTFOLIO_POSTS_PART_1,
  ...PORTFOLIO_POSTS_PART_2,
  ...PORTFOLIO_POSTS_PART_3,
];
