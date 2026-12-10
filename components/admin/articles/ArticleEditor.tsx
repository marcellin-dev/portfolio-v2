"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Link from "@tiptap/extension-link";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { useEffect, useCallback } from "react";

interface Props {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

// ── Icon helpers ──────────────────────────────────────────────────────────────

function Icon({ d, size = 14 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

// ── Toolbar button ────────────────────────────────────────────────────────────

function Btn({
  onClick, active, disabled, title, children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      className={[
        "inline-flex items-center justify-center w-7 h-7 rounded text-xs font-medium transition-colors",
        active
          ? "bg-forest/15 text-forest"
          : "text-forest-dark/60 hover:bg-forest-dark/8 hover:text-forest-dark",
        disabled ? "opacity-30 pointer-events-none" : "",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="w-px h-5 bg-forest-dark/15 mx-0.5 self-center" />;
}

// ── Paragraph style dropdown ──────────────────────────────────────────────────

type BlockStyle = "paragraph" | "h1" | "h2" | "h3" | "blockquote" | "codeBlock";

function getActiveStyle(editor: ReturnType<typeof useEditor>): BlockStyle {
  if (!editor) return "paragraph";
  if (editor.isActive("heading", { level: 1 })) return "h1";
  if (editor.isActive("heading", { level: 2 })) return "h2";
  if (editor.isActive("heading", { level: 3 })) return "h3";
  if (editor.isActive("blockquote")) return "blockquote";
  if (editor.isActive("codeBlock")) return "codeBlock";
  return "paragraph";
}

const STYLE_LABELS: Record<BlockStyle, string> = {
  paragraph: "Normal",
  h1: "Titre 1",
  h2: "Titre 2",
  h3: "Titre 3",
  blockquote: "Citation",
  codeBlock: "Code",
};

function StyleSelect({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null;
  const active = getActiveStyle(editor);

  function apply(val: BlockStyle) {
    if (val === "paragraph") editor.chain().focus().setParagraph().run();
    else if (val === "h1") editor.chain().focus().toggleHeading({ level: 1 }).run();
    else if (val === "h2") editor.chain().focus().toggleHeading({ level: 2 }).run();
    else if (val === "h3") editor.chain().focus().toggleHeading({ level: 3 }).run();
    else if (val === "blockquote") editor.chain().focus().toggleBlockquote().run();
    else if (val === "codeBlock") editor.chain().focus().toggleCodeBlock().run();
  }

  return (
    <select
      value={active}
      onChange={(e) => apply(e.target.value as BlockStyle)}
      onMouseDown={(e) => e.stopPropagation()}
      className="h-7 text-xs font-medium border border-forest-dark/20 rounded px-1.5 bg-white text-forest-dark/70 focus:outline-none focus:ring-1 focus:ring-forest/30 cursor-pointer"
    >
      {(Object.entries(STYLE_LABELS) as [BlockStyle, string][]).map(([val, label]) => (
        <option key={val} value={val}>{label}</option>
      ))}
    </select>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function ArticleEditor({ value, onChange, placeholder }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ strike: {}, code: {}, codeBlock: {} }),
      Placeholder.configure({ placeholder: placeholder ?? "Rédigez votre article…" }),
      Underline,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Link.configure({ openOnClick: false, HTMLAttributes: { class: "text-forest underline" } }),
      Subscript,
      Superscript,
    ],
    content: value,
    onUpdate({ editor }) {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none min-h-[400px] p-5 focus:outline-none text-forest-dark leading-relaxed",
      },
    },
  });

  useEffect(() => {
    if (editor && value === "") editor.commands.clearContent();
  }, [editor, value]);

  const setLink = useCallback(() => {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("URL du lien", prev ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
  }, [editor]);

  if (!editor) return null;

  return (
    <div className="border border-forest-dark/20 rounded-xl overflow-hidden bg-white">
      {/* ── Toolbar ── */}
      <div className="bg-gray-50 border-b border-forest-dark/10 px-3 py-2 space-y-1">

        {/* Row 1: style + inline marks */}
        <div className="flex flex-wrap items-center gap-1">
          <StyleSelect editor={editor} />
          <Divider />

          <Btn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Gras (Ctrl+B)">
            <strong>B</strong>
          </Btn>
          <Btn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Italique (Ctrl+I)">
            <em>I</em>
          </Btn>
          <Btn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Souligné (Ctrl+U)">
            <span className="underline">U</span>
          </Btn>
          <Btn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} title="Barré">
            <span className="line-through">S</span>
          </Btn>

          <Divider />

          <Btn onClick={() => editor.chain().focus().toggleSuperscript().run()} active={editor.isActive("superscript")} title="Exposant">
            x<sup className="text-[9px]">2</sup>
          </Btn>
          <Btn onClick={() => editor.chain().focus().toggleSubscript().run()} active={editor.isActive("subscript")} title="Indice">
            x<sub className="text-[9px]">2</sub>
          </Btn>

          <Divider />

          <Btn onClick={setLink} active={editor.isActive("link")} title="Lien">
            <Icon d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          </Btn>
          <Btn
            onClick={() => editor.chain().focus().unsetAllMarks().run()}
            title="Effacer la mise en forme"
          >
            <Icon d="M17 11l-5-5-5 5m10 6l-5-5-5 5" />
          </Btn>
        </div>

        {/* Row 2: headings + lists + alignment + blocks */}
        <div className="flex flex-wrap items-center gap-1">
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive("heading", { level: 1 })} title="Titre 1">
            <span className="text-xs font-bold">H1</span>
          </Btn>
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })} title="Titre 2">
            <span className="text-xs font-bold">H2</span>
          </Btn>
          <Btn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} title="Citation">
            <span className="font-serif text-base leading-none">"</span>
          </Btn>
          <Btn onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive("codeBlock")} title="Bloc de code">
            <span className="font-mono text-xs">{`</>`}</span>
          </Btn>
          <Btn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive("code")} title="Code inline">
            <span className="font-mono text-xs">`_`</span>
          </Btn>

          <Divider />

          <Btn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Liste numérotée">
            <Icon d="M9 7h11M9 12h11M9 17h11M4 7h1M4 12h1M4 17h1" />
          </Btn>
          <Btn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="Liste à puces">
            <Icon d="M9 6h11M9 12h11M9 18h11M5 6h.01M5 12h.01M5 18h.01" />
          </Btn>
          <Btn onClick={() => editor.chain().focus().liftListItem("listItem").run()} title="Désindenter">
            <Icon d="M21 10H7M21 6H3M21 14H3M21 18H7" />
          </Btn>
          <Btn onClick={() => editor.chain().focus().sinkListItem("listItem").run()} title="Indenter">
            <Icon d="M21 10H7M21 6H3M21 14H3M21 18H7" />
          </Btn>

          <Divider />

          <Btn onClick={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })} title="Aligner à gauche">
            <Icon d="M21 10H3M21 6H3M21 14H3M17 18H3" />
          </Btn>
          <Btn onClick={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })} title="Centrer">
            <Icon d="M21 10H3M21 6H3M21 14H3M19 18H5" />
          </Btn>
          <Btn onClick={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })} title="Aligner à droite">
            <Icon d="M21 10H3M21 6H3M21 14H3M21 18H7" />
          </Btn>

          <Divider />

          <Btn onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Annuler (Ctrl+Z)">
            <Icon d="M3 7v6h6M3 13c1.5-5 6.5-8 11-8a9 9 0 0 1 0 18c-4 0-8-2-10-5" />
          </Btn>
          <Btn onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Refaire (Ctrl+Y)">
            <Icon d="M21 7v6h-6M21 13c-1.5-5-6.5-8-11-8a9 9 0 0 0 0 18c4 0 8-2 10-5" />
          </Btn>
        </div>
      </div>

      {/* Editor area */}
      <EditorContent editor={editor} />
    </div>
  );
}
