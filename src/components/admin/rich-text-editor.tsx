"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Quote,
  Redo2,
  Undo2,
  Unlink,
} from "lucide-react";
import { ACCEPT_ATTR, uploadImage, type MediaFolder } from "@/lib/admin/upload";
import { cn } from "@/lib/cn";

type ToolProps = { label: string; onClick: () => void; active?: boolean; disabled?: boolean; children: React.ReactNode };

function Tool({ label, onClick, active, disabled, children }: ToolProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // keep the text selection
      onClick={onClick}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-md text-ink hover:bg-surface-alt disabled:opacity-40",
        active && "bg-ink text-white hover:bg-ink",
      )}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor, folder }: { editor: Editor; folder: MediaFolder }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const chain = () => editor.chain().focus();

  function setLink() {
    const previous = editor.getAttributes("link").href as string | undefined;
    const input = window.prompt("Link address (e.g. https://kra.go.ke)", previous ?? "https://");
    if (input === null) return;
    const href = input.trim();
    if (!href || href === "https://") {
      chain().extendMarkRange("link").unsetLink().run();
      return;
    }
    const safe = /^(https?:|mailto:|tel:|\/)/i.test(href) ? href : `https://${href}`;
    chain().extendMarkRange("link").setLink({ href: safe }).run();
  }

  async function onImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    const result = await uploadImage(file, folder);
    setUploading(false);
    if ("error" in result) {
      window.alert(result.error);
      return;
    }
    const alt = window.prompt("Describe the image for people who can't see it (alt text):", "") ?? "";
    chain().setImage({ src: result.url, alt }).run();
  }

  return (
    <div role="toolbar" aria-label="Formatting" className="sticky top-14 z-10 flex flex-wrap gap-0.5 border-b border-line bg-surface p-1.5 lg:top-0">
      <Tool label="Heading" active={state.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
        <Heading2 aria-hidden className="size-4.5" />
      </Tool>
      <Tool label="Subheading" active={state.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
        <Heading3 aria-hidden className="size-4.5" />
      </Tool>
      <span aria-hidden className="mx-1 w-px bg-line" />
      <Tool label="Bold" active={state.bold} onClick={() => chain().toggleBold().run()}>
        <Bold aria-hidden className="size-4.5" />
      </Tool>
      <Tool label="Italic" active={state.italic} onClick={() => chain().toggleItalic().run()}>
        <Italic aria-hidden className="size-4.5" />
      </Tool>
      <Tool label={state.link ? "Edit link" : "Add link"} active={state.link} onClick={setLink}>
        <LinkIcon aria-hidden className="size-4.5" />
      </Tool>
      {state.link && (
        <Tool label="Remove link" onClick={() => chain().extendMarkRange("link").unsetLink().run()}>
          <Unlink aria-hidden className="size-4.5" />
        </Tool>
      )}
      <span aria-hidden className="mx-1 w-px bg-line" />
      <Tool label="Bulleted list" active={state.bullet} onClick={() => chain().toggleBulletList().run()}>
        <List aria-hidden className="size-4.5" />
      </Tool>
      <Tool label="Numbered list" active={state.ordered} onClick={() => chain().toggleOrderedList().run()}>
        <ListOrdered aria-hidden className="size-4.5" />
      </Tool>
      <Tool label="Quote" active={state.quote} onClick={() => chain().toggleBlockquote().run()}>
        <Quote aria-hidden className="size-4.5" />
      </Tool>
      <Tool label="Divider line" onClick={() => chain().setHorizontalRule().run()}>
        <Minus aria-hidden className="size-4.5" />
      </Tool>
      <Tool label="Insert image" disabled={uploading} onClick={() => fileRef.current?.click()}>
        {uploading ? <Loader2 aria-hidden className="size-4.5 motion-safe:animate-spin" /> : <ImagePlus aria-hidden className="size-4.5" />}
      </Tool>
      <input ref={fileRef} type="file" accept={ACCEPT_ATTR} className="hidden" onChange={onImage} tabIndex={-1} />
      <span aria-hidden className="mx-1 w-px bg-line" />
      <Tool label="Undo" disabled={!state.canUndo} onClick={() => chain().undo().run()}>
        <Undo2 aria-hidden className="size-4.5" />
      </Tool>
      <Tool label="Redo" disabled={!state.canRedo} onClick={() => chain().redo().run()}>
        <Redo2 aria-hidden className="size-4.5" />
      </Tool>
    </div>
  );
}

/**
 * Article editor. Produces the same limited HTML the public site renders
 * (headings, paragraphs, lists, links, quotes, images); the server sanitises it again on save.
 */
export function RichTextEditor({
  name,
  label,
  defaultValue,
  folder = "insights",
  error,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  folder?: MediaFolder;
  error?: string;
}) {
  const [html, setHtml] = useState(defaultValue ?? "");
  const editor = useEditor({
    immediatelyRender: false, // avoid SSR hydration mismatches
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image.configure({ inline: false }),
    ],
    content: defaultValue ?? "",
    editorProps: {
      attributes: {
        class: "article-body min-h-96 max-w-none px-4 py-4 focus:outline-none sm:px-6",
        "aria-label": label,
        "aria-multiline": "true",
        role: "textbox",
        ...(error ? { "aria-invalid": "true", "aria-describedby": `${name}-error` } : {}),
      },
    },
    onUpdate: ({ editor: e }) => setHtml(e.isEmpty ? "" : e.getHTML()),
  });

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-semibold text-ink">
        {label}
        <span className="text-brand-dark" aria-hidden>
          {" "}*
        </span>
      </p>
      <input type="hidden" name={name} value={html} />
      <div
        className={cn(
          "rounded-lg border bg-surface focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/25",
          error ? "border-red-600" : "border-line",
        )}
      >
        {editor ? <Toolbar editor={editor} folder={folder} /> : <div className="h-12 border-b border-line" />}
        <EditorContent editor={editor} />
      </div>
      {error && (
        <p id={`${name}-error`} className="text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
