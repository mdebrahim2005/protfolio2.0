"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { ApiError } from "@/lib/api";
import { adminApi, changeContent } from "@/lib/admin-api";
import { mediaUrl } from "@/lib/media";
import { useAdminData } from "@/lib/use-admin-data";
import { DeleteButton } from "./delete-button";
import { LoadState } from "./load-state";
import { RecordForm } from "./record-form";

const MAX_BYTES = 4 * 1024 * 1024;
const altField = { name: "alt", label: "Description", hint: "Read aloud to people who cannot see the image" };

function UploadForm({ onUploaded }) {
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = form.elements.file.files[0];
    setError(null);
    setStatus("");
    try {
      if (!file) throw new ApiError("Choose an image", { fields: { file: "Choose an image" } });
      if (file.size > MAX_BYTES) throw new ApiError("Too large", { fields: { file: "Choose an image smaller than 4 MB" } });
      setStatus("Uploading");
      const query = new URLSearchParams({ filename: file.name, alt: form.elements.alt.value });
      await adminApi("POST", `/media?${query}`, file);
      form.reset();
      await onUploaded();
      setStatus("The image was uploaded.");
    } catch (caught) {
      setStatus("");
      setError(caught);
    }
  }

  const fields = error?.fields ?? {};
  return (
    <form onSubmit={handleSubmit} noValidate className="grid max-w-2xl gap-6">
      <Field label="Image" name="file" type="file" accept="image/jpeg,image/png,image/webp" hint="JPEG, PNG or WebP, up to 4 MB" error={fields.file} />
      <Field {...altField} error={fields.alt} />
      {error && Object.keys(fields).length === 0 && (
        <p role="alert" className="text-danger">
          {error.message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={status === "Uploading"}>
          Upload image
        </Button>
        <p role="status" className="text-success">
          {status}
        </p>
      </div>
    </form>
  );
}

export function MediaLibrary() {
  const { data: images, error, reload } = useAdminData("/media");
  const [editingId, setEditingId] = useState(null);

  async function saveAlt(id, values) {
    await changeContent("PUT", `/media/${id}`, values);
    await reload();
    setEditingId(null);
  }

  async function remove(id) {
    await changeContent("DELETE", `/media/${id}`);
    await reload();
  }

  return (
    <>
      <UploadForm onUploaded={reload} />
      {(error || !images) && <LoadState error={error} onRetry={reload} />}
      {!error && images?.length === 0 && (
        <EmptyState title="No images yet">
          <p>Images you upload can be used as covers, photos and share images.</p>
        </EmptyState>
      )}
      {!error && images?.length > 0 && (
        <ul className="grid gap-8 sm:grid-cols-2">
          {images.map((image) => (
            <li key={image.id}>
              <div className="relative aspect-4/3 overflow-hidden rounded-card border border-border bg-raised">
                <Image src={mediaUrl(image.id)} alt={image.alt} fill sizes="(min-width: 640px) 440px, 100vw" className="object-contain" />
              </div>
              <p className="mt-3 truncate font-medium">{image.filename}</p>
              {editingId === image.id ? (
                <div className="mt-3">
                  <RecordForm
                    fields={[altField]}
                    item={image}
                    onSave={(values) => saveAlt(image.id, values)}
                    onCancel={() => setEditingId(null)}
                  />
                </div>
              ) : (
                <>
                  <p className="text-small text-muted">
                    {image.alt} ({Math.ceil(image.size / 1024)} KB)
                  </p>
                  <div className="-ml-5 flex">
                    <Button variant="ghost" aria-label={`Edit the description of ${image.filename}`} onClick={() => setEditingId(image.id)}>
                      Edit description
                    </Button>
                    <DeleteButton name={image.filename} onDelete={() => remove(image.id)} />
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
