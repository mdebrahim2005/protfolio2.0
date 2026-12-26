"use client";

import Image from "next/image";
import { useId } from "react";
import { mediaUrl } from "@/lib/media";
import { useAdminData } from "@/lib/use-admin-data";
import { ControlGroup } from "./control-group";

const tile =
  "relative grid aspect-4/3 cursor-pointer place-items-center overflow-hidden rounded-control border-2 border-border bg-raised text-small has-checked:border-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";

// Chooses one uploaded image. The value is its id, or "" for none.
export function MediaControl({ field, label, value, error, onChange }) {
  const groupName = useId();
  const { data: images, error: loadError } = useAdminData("/media");

  return (
    <ControlGroup label={label} error={error ?? loadError?.message} hint={field.hint ?? "Upload new images on the Media page"}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className={tile}>
          <input type="radio" name={groupName} checked={!value} onChange={() => onChange("")} className="sr-only" />
          No image
        </label>
        {images?.map((image) => (
          <label key={image.id} className={tile}>
            <input
              type="radio"
              name={groupName}
              checked={value === image.id}
              onChange={() => onChange(image.id)}
              className="sr-only"
            />
            <Image src={mediaUrl(image.id)} alt={image.alt} fill sizes="200px" className="object-cover" />
          </label>
        ))}
      </div>
    </ControlGroup>
  );
}
