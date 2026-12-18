"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import Image from "@tiptap/extension-image";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  Unlink,
} from "lucide-react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from "@/components/ui";
import { FormError } from "@/components/shared/form-fields";
import { UploadProgress } from "@/components/uploads/file-upload";
import { uploadErrorMessage, uploadProductFile } from "@/lib/uploads";
import {
  descriptionContent,
  descriptionImageKey,
  descriptionImageUrl,
  descriptionLink,
} from "@/lib/products/description";

const StoredImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      storageKey: {
        default: null,
        parseHTML: (element) =>
          descriptionImageKey(element.getAttribute("data-storage-key")) ??
          descriptionImageKey(element.getAttribute("src")),
        renderHTML: (attributes) =>
          attributes.storageKey
            ? { "data-storage-key": attributes.storageKey }
            : {},
      },
    };
  },
  parseHTML() {
    return [
      {
        tag: "img",
        getAttrs: (element) => {
          const key =
            descriptionImageKey(element.getAttribute("data-storage-key")) ??
            descriptionImageKey(element.getAttribute("src"));
          return key
            ? { src: descriptionImageUrl(key), storageKey: key }
            : false;
        },
      },
    ];
  },
  renderHTML({ node }) {
    const key =
      descriptionImageKey(node.attrs.storageKey) ??
      descriptionImageKey(node.attrs.src);
    return [
      "img",
      {
        ...(key
          ? { src: descriptionImageUrl(key), "data-storage-key": key }
          : {}),
        alt: node.attrs.alt ?? "",
        ...(node.attrs.title ? { title: node.attrs.title } : {}),
      },
    ];
  },
});

export function ProductDescriptionEditor({ id, value, onChange, disabled = false, allowImages = true, onLoadingChange }: {
  id?: string;
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  allowImages?: boolean;
  onLoadingChange?: (loading: boolean) => void;
}) {
  const callbacks = useRef({ onChange, onLoadingChange });
  useEffect(() => {
    callbacks.current = { onChange, onLoadingChange };
  }, [onChange, onLoadingChange]);
  const lastValue = useRef(value);
  const uploadLock = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const linkSelection = useRef<{ from: number; to: number } | null>(null);
  const mounted = useRef(true);
  const [upload, setUpload] = useState<{
    fileName: string;
    progress: number;
  } | null>(null);
  const [error, setError] = useState("");
  const [linkOpen, setLinkOpen] = useState(false);
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState("");
  const busy = disabled || upload !== null;

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        link: {
          openOnClick: false,
          isAllowedUri: (url, context) =>
            context.defaultValidate(url) &&
            /^(https?:|mailto:|tel:)/i.test(url),
          HTMLAttributes: {
            target: "_blank",
            rel: "noopener noreferrer nofollow",
          },
        },
      }),
      Highlight,
      TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right"] }),
      ...(allowImages ? [StoredImage.configure({ allowBase64: false })] : []),
    ],
    content: descriptionContent(value),
    editorProps: {
      attributes: {
        id: id ?? "product-description",
        role: "textbox",
        "aria-label": "Description",
        "aria-multiline": "true",
        class: "product-description-content min-h-56 px-4 py-3 outline-none",
      },
    },
    onUpdate: ({ editor: current }) => {
      const next = current.isEmpty ? null : current.getHTML();
      lastValue.current = next;
      callbacks.current.onChange(next);
    },
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current
        ? {
            bold: current.isActive("bold"),
            italic: current.isActive("italic"),
            strike: current.isActive("strike"),
            underline: current.isActive("underline"),
            highlight: current.isActive("highlight"),
            link: current.isActive("link"),
            bullet: current.isActive("bulletList"),
            ordered: current.isActive("orderedList"),
            heading: current.getAttributes("heading").level as
              | number
              | undefined,
            left:
              current.isActive({ textAlign: "left" }) ||
              (!current.getAttributes("paragraph").textAlign &&
                !current.getAttributes("heading").textAlign),
            center: current.isActive({ textAlign: "center" }),
            right: current.isActive({ textAlign: "right" }),
            undo: current.can().undo(),
            redo: current.can().redo(),
          }
        : null,
  });

  useEffect(() => {
    if (editor && value !== lastValue.current) {
      editor.commands.setContent(descriptionContent(value), {
        emitUpdate: false,
      });
      lastValue.current = value;
    }
  }, [editor, value]);
  useEffect(() => {
    editor?.setEditable(!busy, false);
  }, [editor, busy]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  function control(
    label: string,
    icon: ReactNode,
    action: () => void,
    active?: boolean,
    unavailable = false,
  ) {
    return (
      <Button
        type="button"
        variant={active ? "secondary" : "ghost"}
        size="icon-sm"
        aria-label={label}
        title={label}
        aria-pressed={active}
        disabled={!editor || busy || unavailable}
        onMouseDown={(event) => event.preventDefault()}
        onClick={action}
      >
        {icon}
      </Button>
    );
  }

  function saveLink() {
    const href = descriptionLink(link);
    if (!href) {
      setLinkError("Enter a valid website, email, or telephone link.");
      return;
    }
    if (!editor) return;
    const selection = linkSelection.current ?? editor.state.selection;
    editor
      .chain()
      .focus()
      .setTextSelection({ from: selection.from, to: selection.to })
      .extendMarkRange("link")
      .setLink({ href })
      .run();
    setLinkOpen(false);
  }

  async function addImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!allowImages || !file || !editor || uploadLock.current || busy) return;
    setError("");
    if (
      !/\.(png|jpe?g|webp|gif|avif)$/i.test(file.name) ||
      file.size === 0 ||
      file.size > 20 * 1024 * 1024
    ) {
      setError("Choose a PNG, JPG, WebP, GIF, or AVIF image up to 20 MB.");
      return;
    }
    uploadLock.current = true;
    setUpload({ fileName: file.name, progress: 0 });
    callbacks.current.onLoadingChange?.(true);
    try {
      const uploaded = await uploadProductFile(file, "images", (progress) => {
        if (mounted.current) setUpload({ fileName: file.name, progress });
      });
      if (!mounted.current || editor.isDestroyed) return;
      editor
        .chain()
        .focus()
        .insertContent({
          type: "image",
          attrs: {
            src: descriptionImageUrl(uploaded.key),
            storageKey: uploaded.key,
            alt: file.name.replace(/\.[^.]+$/, ""),
          },
        })
        .run();
    } catch (cause) {
      if (mounted.current) setError(uploadErrorMessage(cause));
    } finally {
      uploadLock.current = false;
      if (mounted.current) { setUpload(null); callbacks.current.onLoadingChange?.(false); }
    }
  }

  return <div className="space-y-2">
    <div className="overflow-hidden rounded-lg border border-input bg-background focus-within:ring-2 focus-within:ring-ring/50" aria-busy={upload !== null}>
      <div role="toolbar" aria-label="Description formatting" className="flex flex-wrap items-center gap-1 border-b bg-muted/30 p-2">
        <select aria-label="Text style" disabled={!editor || busy} value={state?.heading ?? "paragraph"}
          className="h-7 rounded-md border border-input bg-background px-2 text-xs"
          onChange={(event) => {
            if (event.target.value === "paragraph") editor?.chain().focus().setParagraph().run();
            else editor?.chain().focus().setHeading({ level: Number(event.target.value) as 1 | 2 | 3 | 4 | 5 | 6 }).run();
          }}>
          <option value="paragraph">Paragraph</option>
          {[1, 2, 3, 4, 5, 6].map((level) => <option key={level} value={level}>Heading {level}</option>)}
        </select>
        {control("Bold", <Bold />, () => { editor?.chain().focus().toggleBold().run(); }, state?.bold)}
        {control("Italic", <Italic />, () => { editor?.chain().focus().toggleItalic().run(); }, state?.italic)}
        {control("Strikethrough", <Strikethrough />, () => { editor?.chain().focus().toggleStrike().run(); }, state?.strike)}
        {control("Underline", <Underline />, () => { editor?.chain().focus().toggleUnderline().run(); }, state?.underline)}
        {control("Highlight", <Highlighter />, () => { editor?.chain().focus().toggleHighlight().run(); }, state?.highlight)}
        <span className="mx-1 h-5 border-l" aria-hidden="true" />
        {control("Bullet list", <List />, () => { editor?.chain().focus().toggleBulletList().run(); }, state?.bullet)}
        {control("Numbered list", <ListOrdered />, () => { editor?.chain().focus().toggleOrderedList().run(); }, state?.ordered)}
        {control("Align left", <AlignLeft />, () => { editor?.chain().focus().setTextAlign("left").run(); }, state?.left)}
        {control("Align center", <AlignCenter />, () => { editor?.chain().focus().setTextAlign("center").run(); }, state?.center)}
        {control("Align right", <AlignRight />, () => { editor?.chain().focus().setTextAlign("right").run(); }, state?.right)}
        <span className="mx-1 h-5 border-l" aria-hidden="true" />
        <Button type="button" variant={state?.link ? "secondary" : "ghost"} size="icon-sm" aria-label="Add or edit link" title="Add or edit link" aria-pressed={state?.link}
          disabled={!editor || busy} onMouseDown={(event) => event.preventDefault()} onClick={() => {
          if (!editor) return;
          linkSelection.current = { from: editor.state.selection.from, to: editor.state.selection.to };
          setLink(editor.getAttributes("link").href ?? ""); setLinkError(""); setLinkOpen(true);
        }}><Link2 /></Button>
        {control("Remove link", <Unlink />, () => { editor?.chain().focus().extendMarkRange("link").unsetLink().run(); }, undefined, !state?.link)}
        {allowImages && <Button type="button" variant="ghost" size="icon-sm" aria-label="Upload image" title="Upload image" disabled={!editor || busy} onMouseDown={(event) => event.preventDefault()} onClick={() => input.current?.click()}><ImagePlus /></Button>}
        {control("Undo", <Undo2 />, () => { editor?.chain().focus().undo().run(); }, undefined, !state?.undo)}
        {control("Redo", <Redo2 />, () => { editor?.chain().focus().redo().run(); }, undefined, !state?.redo)}
      </div>
      <EditorContent editor={editor} />
    </div>
    {allowImages && <input ref={input} type="file" className="sr-only" tabIndex={-1} aria-label="Description image" accept=".png,.jpg,.jpeg,.webp,.gif,.avif" disabled={busy} onChange={(event) => void addImage(event)} />}
    {allowImages && <p className="text-xs text-muted-foreground">Images up to 20 MB. Save the product details to keep your description changes.</p>}
    {upload && <UploadProgress {...upload} />}
    {error && <FormError message={error} />}
    <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
      <DialogContent>
        <DialogHeader><DialogTitle>Add or edit link</DialogTitle><DialogDescription>Apply a link to the selected text.</DialogDescription></DialogHeader>
        <div className="space-y-2"><Label htmlFor={`${id}-link`}>Link URL</Label><Input id={`${id}-link`} value={link} placeholder="https://example.com" onChange={(event) => setLink(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); event.stopPropagation(); saveLink(); } }} /></div>
        {linkError && <FormError message={linkError} />}
        <DialogFooter><Button type="button" variant="outline" onClick={() => setLinkOpen(false)}>Cancel</Button><Button type="button" onClick={saveLink}>Apply link</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  </div>;
}
