"use client";

import { Editor } from "@tinymce/tinymce-react";
import { useRef } from "react";

interface TinyEditorProps {
  value?: string;
  onChange?: (value: string) => void;
}

export default function TinyEditor({
  value,
  onChange,
}: TinyEditorProps) {
  const editorRef = useRef<unknown>(null);

  return (
    <Editor
      apiKey="no-api-key"
      value={value}
      onEditorChange={onChange}
      init={{
        height: 450,
        menubar: false,
        skin: false,
        content_css: false,
        plugins: [
          "advlist autolink lists link image charmap preview anchor",
          "searchreplace visualblocks code fullscreen",
          "insertdatetime media table help wordcount",
        ],
        toolbar:
          "undo redo | bold italic underline | alignleft aligncenter alignright | " +
          "bullist numlist | link image media | code",
      }}
      onInit={(_event: unknown, editor: unknown) => {
        editorRef.current = editor;
      }}
    />
  );
}
