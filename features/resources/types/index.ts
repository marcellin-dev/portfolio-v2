import type {
  Resource,
  ResourceFile,
  Category,
  Tag,
  ResourceStatus,
  ResourceVisibility,
  ResourceType,
} from "@prisma/client";

export type { ResourceStatus, ResourceVisibility, ResourceType };

export type ResourceWithRelations = Resource & {
  category: Category | null;
  files: ResourceFile[];
  tags: { tag: Tag }[];
};

export type ResourceListItem = Pick<
  Resource,
  | "id"
  | "slug"
  | "title"
  | "shortDescription"
  | "coverImageUrl"
  | "type"
  | "status"
  | "visibility"
  | "featured"
  | "language"
  | "publishedAt"
  | "createdAt"
> & {
  category: Pick<Category, "id" | "name" | "slug"> | null;
  tags: { tag: Pick<Tag, "id" | "name" | "slug"> }[];
};

export interface ResourceFilters {
  status?: ResourceStatus;
  visibility?: ResourceVisibility;
  categorySlug?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}
