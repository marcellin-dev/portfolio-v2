import { PrismaClient, ResourceType, ResourceStatus, ResourceVisibility } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Idempotent seed: upsert categories and tags

  const categories = [
    { slug: "automation", name: "Automatisation" },
    { slug: "ai", name: "Intelligence Artificielle" },
    { slug: "devops", name: "DevOps" },
    { slug: "templates", name: "Templates" },
    { slug: "guides", name: "Guides pratiques" },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: cat,
    });
  }

  const tags = [
    { slug: "n8n", name: "n8n" },
    { slug: "nodejs", name: "Node.js" },
    { slug: "typescript", name: "TypeScript" },
    { slug: "docker", name: "Docker" },
    { slug: "prompt", name: "Prompt" },
    { slug: "gratuit", name: "Gratuit" },
    { slug: "debutant", name: "Débutant" },
    { slug: "avance", name: "Avancé" },
  ];

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: { name: tag.name },
      create: tag,
    });
  }

  // Seed tool settings for existing tools
  const toolIds = ["automation-roi", "ai-readiness"];
  for (let i = 0; i < toolIds.length; i++) {
    await prisma.toolSetting.upsert({
      where: { toolId: toolIds[i] },
      update: {},
      create: {
        toolId: toolIds[i],
        enabled: true,
        featured: true,
        displayOrder: i,
      },
    });
  }

  console.log("✅ Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
