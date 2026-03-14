"use client";

import { useEffect, useState } from "react";
import Select from "react-select";
import type { Tag } from "@/src/types/content";

type SelectOption = {
  value: number;
  label: string;
};

interface TagSelectorProps {
  postId: number | string;
  onChange: (tagIds: number[]) => void;
}

export default function TagSelector({ postId, onChange }: TagSelectorProps) {
  const [tags, setTags] = useState<SelectOption[]>([]);
  const [selected, setSelected] = useState<SelectOption[]>([]);

  useEffect(() => {
    async function loadTags() {
      const tagsRes = await fetch("/api/tags");
      const tagsData = await tagsRes.json();
      const tagList = Array.isArray(tagsData?.data)
        ? tagsData.data
        : Array.isArray(tagsData)
          ? tagsData
          : [];

      setTags(
        tagList.map((tag: Tag) => ({
          value: tag.id,
          label: `${tag.name} (${tag.type})`,
        }))
      );

      const selectedRes = await fetch(`/api/posts/${postId}/tags`);
      const selectedData = await selectedRes.json();
      const selectedList = Array.isArray(selectedData) ? selectedData : [];

      setSelected(
        selectedList.map((tag: Tag) => ({
          value: tag.id,
          label: tag.name,
        }))
      );
    }

    void loadTags();
  }, [postId]);

  function handleChange(selectedOptions: SelectOption | readonly SelectOption[] | null) {
    const nextSelected =
      Array.isArray(selectedOptions)
        ? [...selectedOptions]
        : selectedOptions
          ? [selectedOptions]
          : [];
    setSelected(nextSelected);
    onChange(nextSelected.map((option) => option.value));
  }

  return (
    <Select
      isMulti
      options={tags}
      value={selected}
      onChange={handleChange}
    />
  );
}
