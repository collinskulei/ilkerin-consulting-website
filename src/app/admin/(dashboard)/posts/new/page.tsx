import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/page-title";
import { PostForm } from "@/components/admin/post-form";
import { requireStaff } from "@/lib/admin/auth";
import { emptyPost, getPostEditorOptions } from "@/lib/admin/posts";

export const metadata: Metadata = { title: "New article" };

export default async function NewPostPage() {
  await requireStaff();
  const { categories, authors } = await getPostEditorOptions();
  return (
    <>
      <PageTitle title="New article" back={{ href: "/admin/posts", label: "All articles" }} />
      <PostForm post={emptyPost} categories={categories} authors={authors} />
    </>
  );
}
