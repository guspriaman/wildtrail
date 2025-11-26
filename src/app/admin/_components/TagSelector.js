import { useEffect, useState } from "react";
import Select from "react-select";

export default function TagSelector({ postId, onChange }) {
  const [tags, setTags] = useState([]);
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    fetch("/api/tags")
      .then(res => res.json())
      .then(data => setTags(data.map(t => ({ value: t.id, label: `${t.name} (${t.type})` }))));
    fetch(`/api/posts/${postId}/tags`)
      .then(res => res.json())
      .then(data => setSelected(data.map(t => ({ value: t.id, label: t.name }))));
  }, [postId]);

  const handleChange = selectedOptions => {
    setSelected(selectedOptions);
    onChange(selectedOptions.map(o => o.value));
  };

  return <Select isMulti options={tags} value={selected} onChange={handleChange} />;
}
