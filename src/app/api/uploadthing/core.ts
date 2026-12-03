import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/lib/auth/auth";

const f = createUploadthing();

const requireAdmin = async ({ req }: { req: Request }) => {
  const session = await auth.api.getSession({ headers: req.headers });

  if (!session || session.user.role !== "ADMIN") {
    throw new UploadThingError("Unauthorized");
  }

  return { userId: session.user.id };
};

export const ourFileRouter = {
  categoryImage: f({
    image: {
      maxFileSize: "2MB",
      maxFileCount: 1,
    },
  })
    .middleware(requireAdmin)
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, ufsUrl: file.ufsUrl };
    }),

  menuItemImage: f({
    image: {
      maxFileSize: "2MB",
      maxFileCount: 1,
    },
  })
    .middleware(requireAdmin)
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, ufsUrl: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
