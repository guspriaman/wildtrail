'use client';

import { Editor } from '@tinymce/tinymce-react';
import { useRef } from 'react';

export default function TinyEditor({ value, onChange }) {
  const editorRef = useRef(null);

  return (
    <Editor
      apiKey="no-api-key"
      value={value}
      onEditorChange={onChange}
      init={{
        height: 450,
        menubar: false,
        skin: false,          // FIX agar editor bisa dipakai
        content_css: false,   // FIX agar editor bisa dipakai
        plugins: [
          'advlist autolink lists link image charmap preview anchor',
          'searchreplace visualblocks code fullscreen',
          'insertdatetime media table help wordcount'
        ],
        toolbar:
          'undo redo | bold italic underline | alignleft aligncenter alignright | ' +
          'bullist numlist | link image media | code'
      }}
    />
  );
}
