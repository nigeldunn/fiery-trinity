declare global {
  namespace App {
    interface Locals {
      auth: {
        actorType: string;
        authMethod: string;
        sessionId?: string;
        apiKeyId?: string;
        scopes: string[];
        user: {
          id: string;
          email: string;
          displayName: string;
          status: string;
          createdAt: string;
          updatedAt: string;
        };
      } | null;
      user: Locals["auth"] extends { user: infer TUser } ? TUser : never;
    }
    interface PageData {
      user: App.Locals["user"];
    }
  }
}

export {};
