import { createUploadthing, type FileRouter } from "uploadthing/next";
import { auth } from "@/lib/auth/auth";

const f = createUploadthing();

// Middleware to check if user is authenticated
const authMiddleware = async () => {
  const session = await auth.api.getSession({
    headers: new Headers(),
  });

  if (!session) throw new Error("Unauthorized");

  return { userId: session.user.id };
};

export const ourFileRouter = {
  // Upload category images
  categoryImage: f({
    image: {
      maxFileSize: "2MB",
      maxFileCount: 1,
    },
  })
    .middleware(authMiddleware)
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Category image uploaded", { userId: metadata.userId, url: file.url });
      return { uploadedBy: metadata.userId, url: file.url };
    }),

  // Upload menu item images
  menuItemImage: f({
    image: {
      maxFileSize: "2MB",
      maxFileCount: 1,
    },
  })
    .middleware(authMiddleware)
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Menu item image uploaded", { userId: metadata.userId, url: file.url });
      return { uploadedBy: metadata.userId, url: file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;