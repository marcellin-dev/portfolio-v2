import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySession } from "@/lib/admin/auth";
import AdminShell from "@/components/admin/AdminShell";
import { createResourceAction } from "@/features/resources/actions";

const RESOURCE_TYPES = [
  "PDF", "DOCUMENT", "ZIP", "TEMPLATE", "WORKFLOW_N8N",
  "PROMPT", "JSON", "GITHUB_REPO", "EXTERNAL_LINK", "ARTICLE", "TEXT",
];

export default async function NewResourcePage() {
  const token = cookies().get("admin_session")?.value;
  if (!verifySession(token)) redirect("/admin");

  return (
    <AdminShell>
      <div className="max-w-2xl">
        <h1 className="text-xl font-heading font-bold text-forest-dark mb-6">
          Nouvelle ressource
        </h1>

        <form action={createResourceAction} className="space-y-5 bg-white rounded-xl border border-gray-200 p-6">
          <div className="grid grid-cols-2 gap-4">
            <Field name="title" label="Titre *" placeholder="Ma ressource" />
            <Field name="slug" label="Slug *" placeholder="ma-ressource" />
          </div>

          <div>
            <label className="block text-sm font-medium text-forest-dark/80 mb-1">
              Type *
            </label>
            <select
              name="type"
              required
              className="w-full border border-gray-200 rounded px-3 py-2 text-sm text-forest-dark"
            >
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>{t.replace("_", " ")}</option>
              ))}
            </select>
          </div>

          <Field
            name="shortDescription"
            label="Description courte"
            placeholder="En une phrase..."
          />
          <Field name="externalUrl" label="URL externe" placeholder="https://..." type="url" />
          <Field name="coverImageUrl" label="Image de couverture (URL)" placeholder="https://..." type="url" />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-forest-dark/80 mb-1">
                Visibilité
              </label>
              <select
                name="visibility"
                className="w-full border border-gray-200 rounded px-3 py-2 text-sm text-forest-dark"
              >
                <option value="PRIVATE">Privé</option>
                <option value="UNLISTED">Non répertorié</option>
                <option value="PUBLIC">Public</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-forest-dark/80 mb-1">
                Statut
              </label>
              <select
                name="status"
                className="w-full border border-gray-200 rounded px-3 py-2 text-sm text-forest-dark"
              >
                <option value="DRAFT">Brouillon</option>
                <option value="PUBLISHED">Publié</option>
                <option value="ARCHIVED">Archivé</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="bg-forest text-ivory text-sm font-medium px-5 py-2.5 rounded hover:bg-forest-light transition-colors"
            >
              Créer la ressource
            </button>
            <a
              href="/admin/resources"
              className="border border-gray-200 text-forest-dark/60 text-sm font-medium px-5 py-2.5 rounded hover:border-gray-300 transition-colors"
            >
              Annuler
            </a>
          </div>
        </form>
      </div>
    </AdminShell>
  );
}

function Field({
  name,
  label,
  placeholder,
  type = "text",
}: {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-forest-dark/80 mb-1">{label}</label>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded px-3 py-2 text-sm text-forest-dark placeholder:text-forest-dark/30 focus:outline-none focus:ring-2 focus:ring-forest/30"
      />
    </div>
  );
}
